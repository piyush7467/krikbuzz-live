const Match = require('./match.model');
const Team = require('../teams/team.model');
const { Player } = require('../teams/player.model');
const AppError = require('../../shared/errors/AppError');

const STATUS_ALIASES = {
  LIVE: 'live',
  UPCOMING: 'scheduled',
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  RESULTS: 'completed',
};

function normalizeStatusFilter(raw) {
  if (!raw) return null;
  const upper = String(raw).trim().toUpperCase();
  return STATUS_ALIASES[upper] || null;
}

async function listMatches(filters = {}) {
  const query = {};
  const mappedStatus = normalizeStatusFilter(filters.status);
  if (mappedStatus) {
    query.status = mappedStatus;
  }

  if (filters.format && ['T20', 'ODI', 'Test'].includes(String(filters.format).trim())) {
    query.format = String(filters.format).trim();
  }

  if (filters.team) {
    const code = String(filters.team).trim().toUpperCase();
    query.$or = [{ teamACode: code }, { teamBCode: code }];
  }

  if (filters.tournament || filters.competition) {
    const comp = String(filters.tournament || filters.competition).trim();
    if (comp) {
      query.competition = comp;
    }
  }

  if (filters.search) {
    const escaped = String(filters.search)
      .trim()
      .slice(0, 60)
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (escaped) {
      const regex = new RegExp(escaped, 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: regex },
          { teamA: regex },
          { teamB: regex },
          { venue: regex },
          { competition: regex },
        ],
      });
    }
  }

  return Match.find(query).sort({ status: 1, scheduledAt: 1, matchId: 1 }).lean();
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

async function validateTeamsAndXI(teamACode, teamBCode, teamAXI, teamBXI) {
  const codeA = String(teamACode || '').toUpperCase();
  const codeB = String(teamBCode || '').toUpperCase();

  if (!codeA || !codeB || codeA === codeB) {
    throw new AppError('Team A and Team B must be two different teams', 400, 'INVALID_TEAMS');
  }

  const [teamA, teamB] = await Promise.all([
    Team.findOne({ shortCode: codeA }).lean(),
    Team.findOne({ shortCode: codeB }).lean(),
  ]);

  if (!teamA || !teamB) {
    throw new AppError('One or both selected teams were not found', 404, 'TEAM_NOT_FOUND');
  }

  const [squadA, squadB] = await Promise.all([
    Player.find({ teamCode: codeA }).sort({ _id: 1 }).lean(),
    Player.find({ teamCode: codeB }).sort({ _id: 1 }).lean(),
  ]);

  const validA = new Set(squadA.map((p) => p.fullName));
  const validB = new Set(squadB.map((p) => p.fullName));

  const finalXIA =
    teamAXI && teamAXI.length > 0 ? Array.from(new Set(teamAXI)) : squadA.slice(0, 11).map((p) => p.fullName);
  const finalXIB =
    teamBXI && teamBXI.length > 0 ? Array.from(new Set(teamBXI)) : squadB.slice(0, 11).map((p) => p.fullName);

  for (const p of finalXIA) {
    if (!validA.has(p)) {
      throw new AppError(`Player '${p}' does not belong to ${teamA.name}`, 400, 'INVALID_PLAYER');
    }
  }
  for (const p of finalXIB) {
    if (!validB.has(p)) {
      throw new AppError(`Player '${p}' does not belong to ${teamB.name}`, 400, 'INVALID_PLAYER');
    }
  }

  const bowlersB = squadB.filter(
    (p) => finalXIB.includes(p.fullName) && (p.role === 'Bowler' || p.role === 'All-Rounder')
  );

  return {
    teamA,
    teamB,
    codeA,
    codeB,
    finalXIA,
    finalXIB,
    defaultStriker: finalXIA[0] || '',
    defaultNonStriker: finalXIA[1] || finalXIA[0] || '',
    defaultBowler: bowlersB[0]?.fullName || finalXIB[0] || '',
  };
}

async function createMatch(input) {
  const {
    teamA,
    teamB,
    codeA,
    codeB,
    finalXIA,
    finalXIB,
    defaultStriker,
    defaultNonStriker,
    defaultBowler,
  } = await validateTeamsAndXI(input.teamACode, input.teamBCode, input.teamAXI, input.teamBXI);

  const generatedId =
    input.matchId ||
    `${codeA.toLowerCase()}-${codeB.toLowerCase()}-${Date.now().toString(36)}`;

  const existing = await Match.exists({ matchId: generatedId });
  if (existing) {
    throw new AppError(`Match ID '${generatedId}' already exists`, 409, 'DUPLICATE_MATCH');
  }

  const doc = await Match.create({
    matchId: generatedId,
    title: input.title,
    format: input.format || 'T20',
    venue: input.venue || 'Krikbuzz Arena',
    competition: input.competition || 'International Series',
    teamA: teamA.name,
    teamB: teamB.name,
    teamACode: codeA,
    teamBCode: codeB,
    playingXI: { teamA: finalXIA, teamB: finalXIB },
    captainA: input.captainA || '',
    captainB: input.captainB || '',
    keeperA: input.keeperA || '',
    keeperB: input.keeperB || '',
    scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
    timezone: input.timezone || 'UTC',
    isSimulated: Boolean(input.isSimulated),
    status: input.status || 'scheduled',
    currentInnings: 1,
    lastSeq: 0,
    score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
    striker: defaultStriker,
    nonStriker: defaultNonStriker,
    bowler: defaultBowler,
  });

  return doc.toObject();
}

async function updateMatch(matchId, input) {
  const existing = await Match.findOne({ matchId });
  if (!existing) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  const nextCodeA = input.teamACode ? input.teamACode.toUpperCase() : existing.teamACode;
  const nextCodeB = input.teamBCode ? input.teamBCode.toUpperCase() : existing.teamBCode;

  if (input.teamACode || input.teamBCode || input.teamAXI || input.teamBXI) {
    const validated = await validateTeamsAndXI(
      nextCodeA,
      nextCodeB,
      input.teamAXI ?? existing.playingXI?.teamA,
      input.teamBXI ?? existing.playingXI?.teamB
    );
    existing.teamA = validated.teamA.name;
    existing.teamB = validated.teamB.name;
    existing.teamACode = validated.codeA;
    existing.teamBCode = validated.codeB;
    existing.playingXI = { teamA: validated.finalXIA, teamB: validated.finalXIB };
    if (!existing.striker) existing.striker = validated.defaultStriker;
    if (!existing.nonStriker) existing.nonStriker = validated.defaultNonStriker;
    if (!existing.bowler) existing.bowler = validated.defaultBowler;
  }

  const updatable = [
    'title',
    'format',
    'venue',
    'competition',
    'timezone',
    'captainA',
    'captainB',
    'keeperA',
    'keeperB',
    'isSimulated',
    'status',
    'result',
    'winner',
  ];
  for (const field of updatable) {
    if (input[field] !== undefined) {
      existing[field] = input[field];
    }
  }
  if (input.scheduledAt !== undefined) {
    existing.scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
  }

  await existing.save();
  return existing.toObject();
}

async function completeMatch(matchId, { winner = '', result = '' } = {}) {
  const existing = await Match.findOne({ matchId });
  if (!existing) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  existing.status = 'completed';
  if (winner) existing.winner = winner;
  if (result) {
    existing.result = result;
  } else if (!existing.result) {
    existing.result = `${existing.teamA} ${existing.score?.runs ?? 0}/${existing.score?.wickets ?? 0} (${existing.score?.overs ?? '0.0'} ov)`;
  }

  await existing.save();
  return existing.toObject();
}

module.exports = {
  listMatches,
  getMatchById,
  getMatchSquads,
  createMatch,
  updateMatch,
  completeMatch,
};
