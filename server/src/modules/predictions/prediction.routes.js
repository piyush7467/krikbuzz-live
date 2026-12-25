const express = require('express');
const predictionController = require('./prediction.controller');
const { requireAuth } = require('../../middleware/auth');

const router = express.Router({ mergeParams: true });

router.post('/predictions', requireAuth, predictionController.createPrediction);
router.get('/predictions/me', requireAuth, predictionController.listMyPredictions);
router.get('/leaderboard', predictionController.getMatchLeaderboard);

module.exports = router;

