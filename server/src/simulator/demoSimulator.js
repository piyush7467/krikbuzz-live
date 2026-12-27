const Match = require('../modules/matches/match.model');
const Team = require('../modules/teams/team.model');
const { Player } = require('../modules/teams/player.model');
const { recordDelivery } = require('../modules/balls/ball.service');
const AppError = require('../shared/errors/AppError');

const DEMO_MATCH_ID = 'demo';
const DEMO_INTERVAL_MS = 2500;
const MAX_OVERS_PER_INNINGS = 20;
const MAX_WICKETS = 10;

const FALLBACK_BATTERS = [
  'Rohit Sharma',
  'Yashasvi Jaiswal',
  'Virat Kohli',
  'Suryakumar Yadav',
  'Rishabh Pant',
  'Hardik Pandya',
  'Ravindra Jadeja',
  'Axar Patel',
  'Kuldeep Yadav',
  'Jasprit Bumrah',
  'Mohammed Siraj',
];

const FALLBACK_BOWLERS = [
  'Pat Cummins',
  'Mitchell Starc',
  'Josh Hazlewood',
  'Adam Zampa',
  'Glenn Maxwell',
];

const DISMISSAL_TYPES = ['caught', 'bowled', 'lbw', 'run_out', 'stumped', 'hit_wicket'];

const DELIVERY_OUTCOMES = [
  { weight: 30, batterRuns: 0, extras: 0, extraType: 'none', wicket: false },
  { weight: 28, batterRuns: 1, extras: 0, extraType: 'none', wicket: false },
  { weight: 10, batterRuns: 2, extras: 0, extraType: 'none', wicket: false },
  { weight: 3, batterRuns: 3, extras: 0, extraType: 'none', wicket: false },
  { weight: 12, batterRuns: 4, extras: 0, extraType: 'none', wicket: false },
  { weight: 6, batterRuns: 6, extras: 0, extraType: 'none', wicket: false },
  { weight: 4, batterRuns: 0, extras: 1, extraType: 'wide', wicket: false },
  { weight: 2, batterRuns: 1, extras: 1, extraType: 'no_ball', wicket: false },
  { weight: 1, batterRuns: 0, extras: 1, extraType: 'bye', wicket: false },
  { weight: 1, batterRuns: 0, extras: 1, extraType: 'leg_bye', wicket: false },
  { weight: 5, batterRuns: 0, extras: 0, extraType: 'none', wicket: true },
];

// matchId -> { timer, isTickRunning }
const activeSimulators = new Map();

function pickWeightedOutcome() {
  const totalWeight = DELIVERY_OUTCOMES.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const outcome of DELIVERY_OUTCOMES) {
    roll -= outcome.weight;
    if (roll <= 0) return outcome;
  }
  return DELIVERY_OUTCOMES[0];
}

async function resolveDefaultXI(teamCode) {
  const players = await Player.find({ teamCode }).sort({ _id: 1 }).limit(11).lean();
  return players.map((p) => p.fullName);
}

async function pickBowlersFromXI(teamCode, xiNames) {
  if (!xiNames || xiNames.length === 0) return FALLBACK_BOWLERS;
  const players = await Player.find({
    teamCode,
    fullName: { $in: xiNames },
  }).lean();
  const preferred = players
    .filter((p) => p.role === 'Bowler' || p.role === 'All-Rounder')
    .map((p) => p.fullName);
  return preferred.length > 0 ? preferred : xiNames.slice(-5);
}

async function ensureDemoMatch() {
  let match = await Match.findOne({ matchId: DEMO_MATCH_ID });
  if (!match) {
    const teamAXI = await resolveDefaultXI('IND');
    const teamBXI = await resolveDefaultXI('AUS');
    const batters = teamAXI.length >= 2 ? teamAXI : FALLBACK_BATTERS;
    const bowlers = await pickBowlersFromXI('AUS', teamBXI);

    match = await Match.create({
      matchId: DEMO_MATCH_ID,
      title: 'Simulated T20: India vs Australia',
      teamA: 'India',
      teamB: 'Australia',
      teamACode: 'IND',
      teamBCode: 'AUS',
      playingXI: {
        teamA: teamAXI.length > 0 ? teamAXI : FALLBACK_BATTERS,
        teamB: teamBXI.length > 0 ? teamBXI : FALLBACK_BOWLERS,
      },
      status: 'live',
      isSimulated: true,
      currentInnings: 1,
      lastSeq: 0,
      score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
      striker: batters[0],
      nonStriker: batters[1],
      bowler: bowlers[0],
    });
  }
  return match;
}

async function configureSimulatedMatch(matchId, { teamACode, teamBCode, teamAXI, teamBXI }) {
  const codeA = (teamACode || 'IND').toUpperCase();
  const codeB = (teamBCode || 'AUS').toUpperCase();

  if (codeA === codeB) {
    throw new AppError('Team A and Team B must be different', 400, 'INVALID_TEAMS');
  }

  const [teamA, teamB] = await Promise.all([
    Team.findOne({ shortCode: codeA }).lean(),
    Team.findOne({ shortCode: codeB }).lean(),
  ]);
  if (!teamA || !teamB) {
    throw new AppError('Selected team not found', 404, 'TEAM_NOT_FOUND');
  }

  const [squadA, squadB] = await Promise.all([
    Player.find({ teamCode: codeA }).sort({ _id: 1 }).lean(),
    Player.find({ teamCode: codeB }).sort({ _id: 1 }).lean(),
  ]);

  const validSetA = new Set(squadA.map((p) => p.fullName));
  const validSetB = new Set(squadB.map((p) => p.fullName));

  const finalXIA =
    teamAXI && teamAXI.length > 0 ? teamAXI : squadA.slice(0, 11).map((p) => p.fullName);
  const finalXIB =
    teamBXI && teamBXI.length > 0 ? teamBXI : squadB.slice(0, 11).map((p) => p.fullName);

  for (const name of finalXIA) {
    if (!validSetA.has(name)) {
      throw new AppError(`Player '${name}' does not belong to ${teamA.name}`, 400, 'INVALID_PLAYER');
    }
  }
  for (const name of finalXIB) {
    if (!validSetB.has(name)) {
      throw new AppError(`Player '${name}' does not belong to ${teamB.name}`, 400, 'INVALID_PLAYER');
    }
  }

  const bowlers = await pickBowlersFromXI(codeB, finalXIB);

  const updated = await Match.findOneAndUpdate(
    { matchId },
    {
      $set: {
        title: `Simulated T20: ${teamA.name} vs ${teamB.name}`,
        teamA: teamA.name,
        teamB: teamB.name,
        teamACode: codeA,
        teamBCode: codeB,
        playingXI: { teamA: finalXIA, teamB: finalXIB },
        currentInnings: 1,
        score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
        striker: finalXIA[0] || '',
        nonStriker: finalXIA[1] || finalXIA[0] || '',
        bowler: bowlers[0] || '',
      },
    },
    { new: true }
  ).lean();

  return updated;
}

async function emitSimulatedDelivery(matchId = DEMO_MATCH_ID) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) {
    throw new Error(`Match '${matchId}' not found for simulation`);
  }

  const shouldLoopInnings =
    match.score.legalBalls >= MAX_OVERS_PER_INNINGS * 6 || match.score.wickets >= MAX_WICKETS;

  if (shouldLoopInnings) {
    const nextInnings = match.currentInnings === 1 ? 2 : 1;
    const battingXI =
      nextInnings === 1
        ? match.playingXI?.teamA?.length
          ? match.playingXI.teamA
          : FALLBACK_BATTERS
        : match.playingXI?.teamB?.length
          ? match.playingXI.teamB
          : FALLBACK_BATTERS;
    const bowlingCode = nextInnings === 1 ? match.teamBCode || 'AUS' : match.teamACode || 'IND';
    const bowlingXI =
      nextInnings === 1 ? match.playingXI?.teamB : match.playingXI?.teamA;
    const bowlers = await pickBowlersFromXI(bowlingCode, bowlingXI);

    await Match.updateOne(
      { matchId },
      {
        $set: {
          currentInnings: nextInnings,
          score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
          striker: battingXI[0],
          nonStriker: battingXI[1] || battingXI[0],
          bowler: bowlers[0],
        },
      }
    );
  }

  const refreshed = await Match.findOne({ matchId }).lean();
  const innings = refreshed.currentInnings || 1;
  const battingXI =
    innings === 1
      ? refreshed.playingXI?.teamA?.length
        ? refreshed.playingXI.teamA
        : FALLBACK_BATTERS
      : refreshed.playingXI?.teamB?.length
        ? refreshed.playingXI.teamB
        : FALLBACK_BATTERS;

  const bowlingCode = innings === 1 ? refreshed.teamBCode || 'AUS' : refreshed.teamACode || 'IND';
  const bowlingXI = innings === 1 ? refreshed.playingXI?.teamB : refreshed.playingXI?.teamA;
  const bowlers = await pickBowlersFromXI(bowlingCode, bowlingXI);

  const currentStriker = battingXI.includes(refreshed.striker)
    ? refreshed.striker
    : battingXI[0];
  const currentNonStriker = battingXI.includes(refreshed.nonStriker)
    ? refreshed.nonStriker
    : battingXI[1] || battingXI[0];

  const currentOverIdx = Math.floor((refreshed.score.legalBalls || 0) / 6);
  const currentBowler = bowlers[currentOverIdx % bowlers.length];

  const outcome = pickWeightedOutcome();
  const dismissalType = outcome.wicket
    ? DISMISSAL_TYPES[Math.floor(Math.random() * DISMISSAL_TYPES.length)]
    : 'none';

  const isLegal = outcome.extraType !== 'wide' && outcome.extraType !== 'no_ball';
  const nextLegalBalls = (refreshed.score.legalBalls || 0) + (isLegal ? 1 : 0);
  const overCompleted = isLegal && nextLegalBalls > 0 && nextLegalBalls % 6 === 0;

  let nextStriker = currentStriker;
  let nextNonStriker = currentNonStriker;

  if (outcome.wicket) {
    const nextBatterIdx = Math.min(battingXI.length - 1, (refreshed.score.wickets || 0) + 2);
    nextStriker = battingXI[nextBatterIdx];
  } else {
    const runningRuns = outcome.extraType === 'wide' ? 0 : outcome.batterRuns + outcome.extras;
    if (runningRuns % 2 === 1) {
      [nextStriker, nextNonStriker] = [nextNonStriker, nextStriker];
    }
  }

  if (overCompleted) {
    [nextStriker, nextNonStriker] = [nextNonStriker, nextStriker];
  }

  const nextOverIdx = Math.floor(nextLegalBalls / 6);
  const nextBowler = bowlers[nextOverIdx % bowlers.length];

  return recordDelivery(matchId, {
    innings,
    batterRuns: outcome.batterRuns,
    extras: outcome.extras,
    extraType: outcome.extraType,
    wicket: outcome.wicket,
    dismissalType,
    batter: currentStriker,
    bowler: currentBowler,
    striker: nextStriker,
    nonStriker: nextNonStriker,
    bowlerName: nextBowler,
    isSimulated: true,
  });
}

async function startSimulatorAsyncGuard(matchId) {
  await Match.updateOne(
    { matchId, status: 'scheduled' },
    { $set: { status: 'live' } }
  );
}

function startSimulator(matchId = DEMO_MATCH_ID, intervalMs = DEMO_INTERVAL_MS) {
  if (activeSimulators.has(matchId)) {
    return false;
  }

  const state = { timer: null, isTickRunning: false };
  startSimulatorAsyncGuard(matchId).catch(() => {});

  state.timer = setInterval(async () => {
    if (state.isTickRunning) return;
    state.isTickRunning = true;
    try {
      await emitSimulatedDelivery(matchId);
    } catch (err) {
      console.error(`[Simulator Error:${matchId}]`, err.message);
    } finally {
      state.isTickRunning = false;
    }
  }, intervalMs);

  activeSimulators.set(matchId, state);
  return true;
}

function stopSimulator(matchId = null) {
  if (matchId) {
    const state = activeSimulators.get(matchId);
    if (!state) return false;
    clearInterval(state.timer);
    activeSimulators.delete(matchId);
    return true;
  }

  if (activeSimulators.size === 0) return false;
  for (const state of activeSimulators.values()) {
    clearInterval(state.timer);
  }
  activeSimulators.clear();
  return true;
}

function isSimulatorRunning(matchId = DEMO_MATCH_ID) {
  return activeSimulators.has(matchId);
}

module.exports = {
  DEMO_MATCH_ID,
  DEMO_INTERVAL_MS,
  ensureDemoMatch,
  configureSimulatedMatch,
  emitSimulatedDelivery,
  startSimulator,
  stopSimulator,
  isSimulatorRunning,
};
