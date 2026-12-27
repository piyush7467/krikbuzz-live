const Team = require('./team.model');
const { Player } = require('./player.model');
const { TEAMS_DATA, SQUADS_BY_TEAM } = require('./teams.seed');
const AppError = require('../../shared/errors/AppError');

async function ensureTeamsAndPlayersSeeded() {
  const existingTeamCount = await Team.countDocuments();
  if (existingTeamCount < TEAMS_DATA.length) {
    for (const t of TEAMS_DATA) {
      await Team.updateOne({ shortCode: t.shortCode }, { $setOnInsert: t }, { upsert: true });
    }
  }

  const existingPlayerCount = await Player.countDocuments();
  if (existingPlayerCount === 0) {
    const bulkPlayers = [];
    for (const team of TEAMS_DATA) {
      const squad = SQUADS_BY_TEAM[team.shortCode] || [];
      for (const [fullName, role, battingStyle, bowlingStyle] of squad) {
        bulkPlayers.push({
          fullName,
          teamCode: team.shortCode,
          country: team.name,
          imageUrl: '',
          role,
          battingStyle,
          bowlingStyle,
        });
      }
    }
    if (bulkPlayers.length > 0) {
      await Player.insertMany(bulkPlayers, { ordered: false }).catch(() => {});
    }
  }
}

async function listTeams() {
  return Team.find({}).sort({ name: 1 }).lean();
}

async function getTeamWithPlayers(shortCode) {
  const code = String(shortCode || '').trim().toUpperCase();
  const team = await Team.findOne({ shortCode: code }).lean();
  if (!team) {
    throw new AppError(`Team '${code}' not found`, 404, 'TEAM_NOT_FOUND');
  }
  const players = await Player.find({ teamCode: code }).sort({ _id: 1 }).lean();
  return { team, players };
}

module.exports = {
  ensureTeamsAndPlayersSeeded,
  listTeams,
  getTeamWithPlayers,
};

