const Match = require('./match.model');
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

module.exports = { listMatches, getMatchById };

