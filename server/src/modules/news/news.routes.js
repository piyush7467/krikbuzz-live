const express = require('express');
const newsService = require('./news.service');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const data = await newsService.getLatestCricketNews();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

