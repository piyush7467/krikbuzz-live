const express = require('express');
const rateLimit = require('express-rate-limit');
const aiController = require('./ai.controller');
const { env } = require('../../config/env');

const router = express.Router({ mergeParams: true });

const askLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.nodeEnv === 'test' ? 1000 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many Ask AI requests, please wait a moment.' },
});

router.post('/ask', askLimiter, aiController.handleAskMatch);

module.exports = router;

