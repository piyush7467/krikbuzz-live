const { parseMatchId } = require('../matches/match.validation');
const { parsePredictionBody } = require('./prediction.validation');
const predictionService = require('./prediction.service');
const leaderboardService = require('../leaderboard/leaderboard.service');
const AppError = require('../../shared/errors/AppError');

async function createPrediction(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const input = parsePredictionBody(req.body);
    const prediction = await predictionService.submitPrediction(matchId, req.user.id, input);
    res.status(201).json({ prediction });
  } catch (err) {
    if (err.code === 11000) {
      return next(
        new AppError(
          'You have already submitted a prediction for this over',
          409,
          'DUPLICATE_PREDICTION'
        )
      );
    }
    next(err);
  }
}

async function listMyPredictions(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const predictions = await predictionService.getUserPredictions(matchId, req.user.id);
    res.status(200).json({ predictions });
  } catch (err) {
    next(err);
  }
}

async function getMatchLeaderboard(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const leaderboard = await leaderboardService.getLeaderboard(matchId);
    res.status(200).json({ leaderboard });
  } catch (err) {
    next(err);
  }
}

module.exports = { createPrediction, listMyPredictions, getMatchLeaderboard };

