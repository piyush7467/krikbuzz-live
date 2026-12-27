const Match = require('../matches/match.model');
const Ball = require('../balls/ball.model');
const groqClient = require('./groq.client');
const { formatOvers, calculateRunRate } = require('../balls/score.service');

async function computeInningsFacts(matchDoc, innings) {
  const matchId = matchDoc.matchId;

  const [ballsAgg, topBatters, topBowlers] = await Promise.all([
    Ball.aggregate([
      { $match: { matchId, innings } },
      {
        $group: {
          _id: null,
          runs: { $sum: '$runs' },
          wickets: { $sum: { $cond: ['$wicket', 1, 0] } },
          legalBalls: { $sum: { $cond: ['$isLegal', 1, 0] } },
          fours: { $sum: { $cond: [{ $eq: ['$batterRuns', 4] }, 1, 0] } },
          sixes: { $sum: { $cond: [{ $eq: ['$batterRuns', 6] }, 1, 0] } },
          extras: { $sum: '$extras' },
        },
      },
    ]),
    Ball.aggregate([
      { $match: { matchId, innings, batter: { $ne: '' } } },
      {
        $group: {
          _id: '$batter',
          runs: { $sum: '$batterRuns' },
          balls: { $sum: { $cond: ['$isLegal', 1, 0] } },
        },
      },
      { $sort: { runs: -1, balls: 1 } },
      { $limit: 3 },
      { $project: { _id: 0, batter: '$_id', runs: 1, balls: 1 } },
    ]),
    Ball.aggregate([
      { $match: { matchId, innings, bowler: { $ne: '' }, wicket: true } },
      {
        $group: {
          _id: '$bowler',
          wickets: { $sum: 1 },
        },
      },
      { $sort: { wickets: -1 } },
      { $limit: 3 },
      { $project: { _id: 0, bowler: '$_id', wickets: 1 } },
    ]),
  ]);

  const totals = ballsAgg[0] || {
    runs: matchDoc.score?.runs || 0,
    wickets: matchDoc.score?.wickets || 0,
    legalBalls: matchDoc.score?.legalBalls || 0,
    fours: 0,
    sixes: 0,
    extras: 0,
  };

  const overs = formatOvers(totals.legalBalls);
  const runRate = calculateRunRate(totals.runs, totals.legalBalls);
  const battingTeam = innings === 1 ? matchDoc.teamA : matchDoc.teamB;

  return {
    matchId,
    innings,
    battingTeam,
    score: {
      runs: totals.runs,
      wickets: totals.wickets,
      overs,
      runRate,
    },
    fours: totals.fours,
    sixes: totals.sixes,
    extras: totals.extras,
    topBatters,
    topBowlers,
  };
}

function buildFallbackHighlights(facts) {
  const highlights = [
    `${facts.battingTeam} finished Innings ${facts.innings} on ${facts.score.runs}/${facts.score.wickets} in ${facts.score.overs} overs (RR ${facts.score.runRate.toFixed(2)}).`,
  ];

  if (facts.topBatters.length > 0) {
    const top = facts.topBatters[0];
    highlights.push(
      `${top.batter} led the batting with ${top.runs} runs off ${top.balls} legal deliveries.`
    );
  } else {
    highlights.push(
      `The innings featured ${facts.fours} fours, ${facts.sixes} sixes, and ${facts.extras} extras.`
    );
  }

  if (facts.topBowlers.length > 0) {
    const bowler = facts.topBowlers[0];
    highlights.push(
      `${bowler.bowler} topped the bowling effort with ${bowler.wickets} ${bowler.wickets === 1 ? 'wicket' : 'wickets'}.`
    );
  } else {
    highlights.push(
      `Boundary count closed at ${facts.fours} fours and ${facts.sixes} sixes with ${facts.extras} extras conceded.`
    );
  }

  return highlights;
}

function parseHighlightsFromAI(rawText) {
  if (!rawText) return null;
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
    if (Array.isArray(parsed?.highlights) && parsed.highlights.length >= 3) {
      return parsed.highlights
        .slice(0, 3)
        .map((line) => String(line).trim())
        .filter(Boolean);
    }
  } catch {
    // Fallback below if model returned non-JSON
  }
  return null;
}

async function generateInningsSummary(matchDoc, completedInnings, onGenerated) {
  const facts = await computeInningsFacts(matchDoc, completedInnings);

  let highlights = null;
  try {
    const raw = await groqClient.createChatCompletion({
      messages: [
        {
          role: 'system',
          content: [
            'You are a cricket broadcast analyst.',
            'Generate exactly 3 concise, grounded innings highlights using ONLY VERIFIED_INNINGS_FACTS.',
            'Never invent any statistic, player, or event not present in VERIFIED_INNINGS_FACTS.',
            'Reply ONLY with valid JSON: {"highlights":["...","...","..."]}.',
          ].join(' '),
        },
        {
          role: 'user',
          content: `VERIFIED_INNINGS_FACTS:\n${JSON.stringify(facts)}`,
        },
      ],
      temperature: 0.2,
      maxCompletionTokens: 256,
    });
    const parsed = parseHighlightsFromAI(raw);
    if (parsed && parsed.length === 3) {
      highlights = parsed;
    }
  } catch (err) {
    console.warn(`[Innings Summary Fallback] ${facts.matchId} inn=${completedInnings}: ${err.message}`);
  }

  if (!highlights) {
    highlights = buildFallbackHighlights(facts);
  }

  const summary = {
    innings: completedInnings,
    battingTeam: facts.battingTeam,
    score: facts.score,
    highlights,
    generatedAt: new Date(),
  };

  await Match.updateOne(
    { matchId: facts.matchId },
    { $pull: { inningsSummaries: { innings: completedInnings } } }
  );
  await Match.updateOne(
    { matchId: facts.matchId },
    { $push: { inningsSummaries: summary } }
  );

  if (typeof onGenerated === 'function') {
    onGenerated({
      type: 'innings_summary',
      matchId: facts.matchId,
      summary,
    });
  }

  return summary;
}

module.exports = {
  computeInningsFacts,
  buildFallbackHighlights,
  generateInningsSummary,
};

