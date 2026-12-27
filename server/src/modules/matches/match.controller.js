const matchService = require('./match.service');
const ballService = require('../balls/ball.service');
const {
  parseMatchId,
  parseSinceQuery,
  parseSimulateBody,
  parseCreateMatchBody,
  parseUpdateMatchBody,
} = require('./match.validation');
const demoSimulator = require('../../simulator/demoSimulator');

async function listMatches(req, res, next) {
  try {
    const matches = await matchService.listMatches({
      status: req.query.status,
      format: req.query.format,
      team: req.query.team,
      tournament: req.query.tournament || req.query.competition,
      search: req.query.search,
    });
    res.status(200).json({ matches });
  } catch (err) {
    next(err);
  }
}

async function getMatch(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const match = await matchService.getMatchById(matchId);
    res.status(200).json({ match });
  } catch (err) {
    next(err);
  }
}

async function createMatch(req, res, next) {
  try {
    const input = parseCreateMatchBody(req.body);
    const match = await matchService.createMatch(input);
    res.status(201).json({ match });
  } catch (err) {
    next(err);
  }
}

async function updateMatch(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const input = parseUpdateMatchBody(req.body);
    const match = await matchService.updateMatch(matchId, input);
    res.status(200).json({ match });
  } catch (err) {
    next(err);
  }
}

async function completeMatch(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    demoSimulator.stopSimulator(matchId);
    const match = await matchService.completeMatch(matchId, req.body || {});
    res.status(200).json({ match });
  } catch (err) {
    next(err);
  }
}

async function getBalls(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const since = parseSinceQuery(req.query.since);
    const balls = await ballService.getBallsSince(matchId, since);
    res.status(200).json({ balls });
  } catch (err) {
    next(err);
  }
}

async function getSquads(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const squads = await matchService.getMatchSquads(matchId);
    res.status(200).json(squads);
  } catch (err) {
    next(err);
  }
}

async function simulateMatch(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const body = parseSimulateBody(req.body);
    const { action } = body;

    await matchService.getMatchById(matchId);

    if (action === 'configure') {
      const updated = await demoSimulator.configureSimulatedMatch(matchId, body);
      return res.status(200).json({ status: 'configured', match: updated });
    }

    if (action === 'start') {
      const started = demoSimulator.startSimulator(matchId);
      return res.status(200).json({ status: started ? 'started' : 'already_running', matchId });
    }

    if (action === 'stop') {
      const stopped = demoSimulator.stopSimulator(matchId);
      return res.status(200).json({ status: stopped ? 'stopped' : 'not_running', matchId });
    }

    const result = await demoSimulator.emitSimulatedDelivery(matchId);
    return res.status(201).json({
      status: 'simulated',
      ball: result.ball,
      match: result.match,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMatches,
  getMatch,
  createMatch,
  updateMatch,
  completeMatch,
  getBalls,
  getSquads,
  simulateMatch,
};

