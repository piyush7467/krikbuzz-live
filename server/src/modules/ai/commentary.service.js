const Ball = require('../balls/ball.model');
const groqClient = require('./groq.client');

const inFlightKeys = new Set();
let rateLimitCooldownUntil = 0;

function isHighlightDelivery(ballDoc) {
  return Boolean(ballDoc.wicket || (ballDoc.batterRuns || 0) >= 4 || ballDoc.ball === 6);
}

/**
 * Generates one-line cricket commentary asynchronously for a persisted ball.
 * Uses matchId + seq as an idempotency key and never blocks the live ball feed.
 */
async function generateCommentaryForBall(ballDoc, matchDoc, onCommentaryReady) {
  if (Date.now() < rateLimitCooldownUntil) return;
  if (ballDoc.isSimulated && !isHighlightDelivery(ballDoc)) return;

  const key = `${ballDoc.matchId}:${ballDoc.seq}`;
  if (inFlightKeys.has(key)) return;
  inFlightKeys.add(key);

  try {
    const existing = await Ball.findOne({ matchId: ballDoc.matchId, seq: ballDoc.seq })
      .select('commentary')
      .lean();
    if (!existing || existing.commentary) return;

    const facts = {
      teams: `${matchDoc.teamA} vs ${matchDoc.teamB}`,
      innings: ballDoc.innings,
      overBall: `${ballDoc.over}.${ballDoc.ball}`,
      batter: ballDoc.batter || 'Batter',
      bowler: ballDoc.bowler || 'Bowler',
      runs: ballDoc.runs,
      extraType: ballDoc.extraType,
      wicket: ballDoc.wicket,
      dismissalType: ballDoc.dismissalType,
      score: `${matchDoc.score?.runs ?? 0}/${matchDoc.score?.wickets ?? 0} (${matchDoc.score?.overs ?? '0.0'})`,
    };

    const commentary = await groqClient.createChatCompletion({
      model: 'openai/gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content:
            'You are a concise cricket commentator. Write exactly ONE short broadcast sentence (max 22 words) describing ONLY the verified ball facts provided. Do not invent players, shots, or scores.',
        },
        {
          role: 'user',
          content: JSON.stringify(facts),
        },
      ],
      temperature: 0.4,
      maxCompletionTokens: 200,
    });

    const sanitized = commentary.replace(/\s+/g, ' ').slice(0, 220);

    const updated = await Ball.findOneAndUpdate(
      { matchId: ballDoc.matchId, seq: ballDoc.seq, commentary: '' },
      { $set: { commentary: sanitized } },
      { new: true }
    ).lean();

    if (updated && typeof onCommentaryReady === 'function') {
      onCommentaryReady({
        type: 'commentary',
        matchId: updated.matchId,
        seq: updated.seq,
        commentary: updated.commentary,
      });
    }
  } catch (err) {
    if (err.statusCode === 429) {
      rateLimitCooldownUntil = Date.now() + 60 * 1000;
    }
    // AI failure or timeout must never disrupt the live ball feed.
    console.warn(`[Commentary Skipped] ${key}: ${err.message}`);
  } finally {
    inFlightKeys.delete(key);
  }
}

module.exports = { generateCommentaryForBall };
