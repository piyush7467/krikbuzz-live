const matchService = require('./match.service');
const ballService = require('../balls/ball.service');
const { parseMatchId, parseSinceQuery, parseSimulateBody } = require('./match.validation');
const demoSimulator = require('../../simulator/demoSimulator');

async function listMatches(_req, res, next) {
  try {
    const matches = await matchService.listMatches();
    res.status(200).json({ matches });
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
      const stopped = demoSimulator.stopSimulator();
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

module.exports = { listMatches, getBalls, getSquads, simulateMatch };

