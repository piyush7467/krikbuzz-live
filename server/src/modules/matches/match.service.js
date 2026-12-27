const Match = require('./match.model');
const { Player } = require('../teams/player.model');
const AppError = require('../../shared/errors/AppError');

async function listMatches() {
  return Match.find({}).sort({ matchId: 1 }).lean();
}

async function getMatchById(matchId) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }
  return match;
}

async function getMatchSquads(matchId) {
  const match = await getMatchById(matchId);
  const teamACode = match.teamACode || 'IND';
  const teamBCode = match.teamBCode || 'AUS';

  const [allA, allB] = await Promise.all([
    Player.find({ teamCode: teamACode }).sort({ _id: 1 }).lean(),
    Player.find({ teamCode: teamBCode }).sort({ _id: 1 }).lean(),
  ]);

  const xiA = match.playingXI?.teamA || [];
  const xiB = match.playingXI?.teamB || [];

  const filterByXI = (players, xi) => {
    if (!xi || xi.length === 0) return players.slice(0, 11);
    const set = new Set(xi);
    return players.filter((p) => set.has(p.fullName));
  };

  return {
    matchId: match.matchId,
    teamA: match.teamA,
    teamB: match.teamB,
    teamACode,
    teamBCode,
    teamAPlayers: filterByXI(allA, xiA),
    teamBPlayers: filterByXI(allB, xiB),
  };
}

module.exports = { listMatches, getMatchById, getMatchSquads };

