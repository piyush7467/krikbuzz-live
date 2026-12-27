const Match = require('../matches/match.model');
const Ball = require('./ball.model');
const { scoreOverPredictions } = require('../predictions/prediction.service');
const {
  isLegalDelivery,
  applyDeliveryToScore,
  getOverAndBallForDelivery,
} = require('./score.service');
const AppError = require('../../shared/errors/AppError');

// Per-match in-process promise queue to serialize sequence allocation and score updates.
const matchQueues = new Map();
const ballListeners = new Set();
const inningsEndedListeners = new Set();

function enqueueForMatch(matchId, task) {
  const prev = matchQueues.get(matchId) || Promise.resolve();
  const next = prev.then(task, task);
  const cleanup = next
    .catch(() => {})
    .finally(() => {
      if (matchQueues.get(matchId) === cleanup) {
        matchQueues.delete(matchId);
      }
    });
  matchQueues.set(matchId, cleanup);
  return next;
}

function onBallPersisted(listener) {
  ballListeners.add(listener);
  return () => ballListeners.delete(listener);
}

function onInningsEnded(listener) {
  inningsEndedListeners.add(listener);
  return () => inningsEndedListeners.delete(listener);
}

function notifyBallListeners(ballDoc, matchDoc) {
  for (const listener of ballListeners) {
    try {
      listener(ballDoc, matchDoc);
    } catch (err) {
      console.error('[BallListener Error]', err.message);
    }
  }
}

function notifyInningsEnded(matchDoc, completedInnings) {
  for (const listener of inningsEndedListeners) {
    try {
      listener(matchDoc, completedInnings);
    } catch (err) {
      console.error('[InningsEndedListener Error]', err.message);
    }
  }
}

function getMaxLegalBallsForFormat(format) {
  if (format === 'ODI') return 300;
  return 120;
}

/**
 * Allocates the next strictly increasing sequence number, updates the match score,
 * persists the Ball document, and only then notifies realtime listeners.
 */
async function recordDelivery(matchId, deliveryInput) {
  return enqueueForMatch(matchId, async () => {
    const match = await Match.findOne({ matchId });
    if (!match) {
      throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
    }

    const extraType = deliveryInput.extraType || 'none';
    const isLegal =
      deliveryInput.isLegal !== undefined
        ? Boolean(deliveryInput.isLegal)
        : isLegalDelivery(extraType);

    const batterRuns = Math.max(0, Number(deliveryInput.batterRuns) || 0);
    const extras = Math.max(0, Number(deliveryInput.extras) || 0);
    const runs =
      deliveryInput.runs !== undefined
        ? Math.max(0, Number(deliveryInput.runs) || 0)
        : batterRuns + extras;

    const { over: derivedOver, ball: derivedBall } = getOverAndBallForDelivery(
      match.score.legalBalls,
      isLegal
    );

    const latestBall = await Ball.findOne({ matchId }).sort({ seq: -1 }).select('seq').lean();
    const highestSeq = Math.max(match.lastSeq || 0, latestBall?.seq || 0);
    const nextSeq = highestSeq + 1;
    const nextScore = applyDeliveryToScore(match.score, {
      runs,
      batterRuns,
      extras,
      extraType,
      isLegal,
      wicket: Boolean(deliveryInput.wicket),
    });

    const ballDoc = await Ball.create({
      matchId,
      seq: nextSeq,
      innings: deliveryInput.innings || match.currentInnings || 1,
      over: deliveryInput.over !== undefined ? deliveryInput.over : derivedOver,
      ball: deliveryInput.ball !== undefined ? deliveryInput.ball : derivedBall,
      runs,
      batterRuns,
      extras,
      extraType,
      isLegal,
      wicket: Boolean(deliveryInput.wicket),
      dismissalType: deliveryInput.wicket ? deliveryInput.dismissalType || 'caught' : 'none',
      batter: deliveryInput.batter || match.striker || '',
      bowler: deliveryInput.bowler || match.bowler || '',
      commentary: deliveryInput.commentary || '',
      isSimulated: Boolean(deliveryInput.isSimulated ?? match.isSimulated),
    });

    match.lastSeq = nextSeq;
    match.score = nextScore;
    if (deliveryInput.striker !== undefined) match.striker = deliveryInput.striker;
    if (deliveryInput.nonStriker !== undefined) match.nonStriker = deliveryInput.nonStriker;
    if (deliveryInput.bowler !== undefined) match.bowler = deliveryInput.bowler;
    if (deliveryInput.currentInnings !== undefined) {
      match.currentInnings = deliveryInput.currentInnings;
    }
    if (deliveryInput.resetScore) {
      match.score = { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 };
    }
    await match.save();

    const plainBall = ballDoc.toObject();
    const plainMatch = match.toObject();
    notifyBallListeners(plainBall, plainMatch);

    if (isLegal && nextScore.legalBalls > 0 && nextScore.legalBalls % 6 === 0) {
      const completedOver = Math.floor(nextScore.legalBalls / 6) - 1;
      try {
        await scoreOverPredictions(matchId, ballDoc.innings, completedOver);
      } catch (err) {
        console.error('[Prediction Scoring Error]', err.message);
      }
    }

    const maxLegalBalls = getMaxLegalBallsForFormat(match.format);
    if (
      match.format !== 'Test' &&
      (nextScore.legalBalls >= maxLegalBalls || nextScore.wickets >= 10)
    ) {
      notifyInningsEnded(plainMatch, ballDoc.innings);
    }

    return { ball: plainBall, match: plainMatch };
  });
}

async function getBallsSince(matchId, sinceSeq = 0, upToSeq = null) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  const seqFilter = { $gt: sinceSeq };
  if (upToSeq !== null) {
    seqFilter.$lte = upToSeq;
  }

  const balls = await Ball.find({ matchId, seq: seqFilter })
    .sort({ seq: 1 })
    .lean();

  return balls;
}

module.exports = {
  recordDelivery,
  getBallsSince,
  onBallPersisted,
  onInningsEnded,
  enqueueForMatch,
};

