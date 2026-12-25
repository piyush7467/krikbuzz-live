const { Prediction, PREDICTION_BUCKETS } = require('./prediction.model');
const Match = require('../matches/match.model');
const Ball = require('../balls/ball.model');
const AppError = require('../../shared/errors/AppError');

function getBucketForRuns(runs) {
  if (runs <= 5) return '0-5';
  if (runs <= 10) return '6-10';
  return '11+';
}

function calculatePredictionPoints(predictedBucket, actualBucket) {
  const predIdx = PREDICTION_BUCKETS.indexOf(predictedBucket);
  const actualIdx = PREDICTION_BUCKETS.indexOf(actualBucket);
  if (predIdx === -1 || actualIdx === -1) return 0;

  const diff = Math.abs(predIdx - actualIdx);
  if (diff === 0) return 10;
  if (diff === 1) return 3;
  return 0;
}

function isOverLocked(match, innings, over) {
  if (innings < match.currentInnings) return true;
  if (innings > match.currentInnings) return false;
  const currentOver = Math.floor((match.score?.legalBalls || 0) / 6);
  return over <= currentOver;
}

async function submitPrediction(matchId, userId, { innings, over, bucket }) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  if (isOverLocked(match, innings, over)) {
    throw new AppError(
      `Predictions for innings ${innings}, over ${over} are locked`,
      409,
      'PREDICTION_LOCKED'
    );
  }

  const existing = await Prediction.findOne({ matchId, userId, innings, over }).lean();
  if (existing) {
    throw new AppError(
      'You have already submitted a prediction for this over',
      409,
      'DUPLICATE_PREDICTION'
    );
  }

  const prediction = await Prediction.create({
    matchId,
    userId,
    innings,
    over,
    bucket,
  });

  return prediction.toObject();
}

/**
 * Idempotently scores all unscored predictions for a completed over.
 */
async function scoreOverPredictions(matchId, innings, over) {
  const unscored = await Prediction.find({
    matchId,
    innings,
    over,
    scoredAt: null,
  }).lean();

  if (unscored.length === 0) return { scoredCount: 0 };

  const overBalls = await Ball.find({ matchId, innings, over }).lean();
  const totalOverRuns = overBalls.reduce((sum, b) => sum + (b.runs || 0), 0);
  const actualBucket = getBucketForRuns(totalOverRuns);
  const now = new Date();

  let scoredCount = 0;
  for (const pred of unscored) {
    const points = calculatePredictionPoints(pred.bucket, actualBucket);
    const updated = await Prediction.findOneAndUpdate(
      { _id: pred._id, scoredAt: null },
      { $set: { pointsAwarded: points, scoredAt: now } },
      { new: true }
    );
    if (updated) scoredCount += 1;
  }

  return { scoredCount, actualBucket, totalOverRuns };
}

async function getUserPredictions(matchId, userId) {
  return Prediction.find({ matchId, userId }).sort({ innings: 1, over: 1 }).lean();
}

module.exports = {
  getBucketForRuns,
  calculatePredictionPoints,
  isOverLocked,
  submitPrediction,
  scoreOverPredictions,
  getUserPredictions,
};

