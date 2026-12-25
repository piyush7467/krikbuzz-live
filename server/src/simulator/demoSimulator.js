const Match = require('../modules/matches/match.model');
const { recordDelivery } = require('../modules/balls/ball.service');

const DEMO_MATCH_ID = 'demo';
const DEMO_INTERVAL_MS = 2500; // < 3000ms to guarantee >= 1 delivery every 3 seconds
const MAX_OVERS_PER_INNINGS = 20;
const MAX_WICKETS = 10;

const BATTERS = [
  'A. Sharma',
  'R. Gill',
  'V. Kohli',
  'S. Yadav',
  'H. Pandya',
  'R. Jadeja',
  'K. Rahul',
  'M. Siraj',
];

const BOWLERS = [
  'M. Starc',
  'P. Cummins',
  'J. Hazlewood',
  'A. Zampa',
  'G. Maxwell',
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

let simulatorTimer = null;
let isTickRunning = false;

function pickWeightedOutcome() {
  const totalWeight = DELIVERY_OUTCOMES.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const outcome of DELIVERY_OUTCOMES) {
    roll -= outcome.weight;
    if (roll <= 0) return outcome;
  }
  return DELIVERY_OUTCOMES[0];
}

async function ensureDemoMatch() {
  let match = await Match.findOne({ matchId: DEMO_MATCH_ID });
  if (!match) {
    match = await Match.create({
      matchId: DEMO_MATCH_ID,
      title: 'Simulated T20: India XI vs Australia XI',
      teamA: 'IND XI',
      teamB: 'AUS XI',
      status: 'live',
      isSimulated: true,
      currentInnings: 1,
      lastSeq: 0,
      score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
      striker: BATTERS[0],
      nonStriker: BATTERS[1],
      bowler: BOWLERS[0],
    });
  }
  return match;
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
    await Match.updateOne(
      { matchId },
      {
        $set: {
          currentInnings: nextInnings,
          score: { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 },
          striker: BATTERS[0],
          nonStriker: BATTERS[1],
          bowler: BOWLERS[0],
        },
      }
    );
  }

  const refreshed = await Match.findOne({ matchId }).lean();
  const outcome = pickWeightedOutcome();
  const dismissalType = outcome.wicket
    ? DISMISSAL_TYPES[Math.floor(Math.random() * DISMISSAL_TYPES.length)]
    : 'none';

  const nextBowler =
    BOWLERS[Math.floor((refreshed.score.legalBalls || 0) / 6) % BOWLERS.length];
  const nextStriker = outcome.wicket
    ? BATTERS[Math.min(BATTERS.length - 1, (refreshed.score.wickets || 0) + 2)]
    : refreshed.striker || BATTERS[0];

  return recordDelivery(matchId, {
    innings: refreshed.currentInnings,
    batterRuns: outcome.batterRuns,
    extras: outcome.extras,
    extraType: outcome.extraType,
    wicket: outcome.wicket,
    dismissalType,
    batter: refreshed.striker || BATTERS[0],
    bowler: nextBowler,
    striker: nextStriker,
    bowlerName: nextBowler,
    isSimulated: true,
  });
}

function startSimulator(matchId = DEMO_MATCH_ID, intervalMs = DEMO_INTERVAL_MS) {
  if (simulatorTimer) {
    return false;
  }

  simulatorTimer = setInterval(async () => {
    if (isTickRunning) return;
    isTickRunning = true;
    try {
      await emitSimulatedDelivery(matchId);
    } catch (err) {
      console.error('[Simulator Error]', err.message);
    } finally {
      isTickRunning = false;
    }
  }, intervalMs);

  // Allow Jest / Node process to exit cleanly if only timer is active when unref'd if needed,
  // while explicit stopSimulator() is used on shutdown.
  return true;
}

function stopSimulator() {
  if (!simulatorTimer) return false;
  clearInterval(simulatorTimer);
  simulatorTimer = null;
  isTickRunning = false;
  return true;
}

function isSimulatorRunning() {
  return simulatorTimer !== null;
}

module.exports = {
  DEMO_MATCH_ID,
  DEMO_INTERVAL_MS,
  ensureDemoMatch,
  emitSimulatedDelivery,
  startSimulator,
  stopSimulator,
  isSimulatorRunning,
};

