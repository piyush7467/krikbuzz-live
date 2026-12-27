const express = require('express');
const teamService = require('./team.service');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const teams = await teamService.listTeams();
    res.status(200).json({ teams });
  } catch (err) {
    next(err);
  }
});

router.get('/:code/players', async (req, res, next) => {
  try {
    const data = await teamService.getTeamWithPlayers(req.params.code);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

