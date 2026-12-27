/**
 * Computes deterministic batting, bowling, and match summary stats
 * strictly from persisted `match` and `balls` data.
 */
export function computeLiveMatchStats(match, balls = []) {
  const currentInnings = match?.currentInnings || 1;
  const inningsBalls = balls.filter((b) => (b.innings || 1) === currentInnings);

  const batterMap = new Map();
  const bowlerMap = new Map();

  let fours = 0;
  let sixes = 0;
  let extras = 0;
  let wickets = 0;

  for (const b of inningsBalls) {
    if (b.batterRuns === 4) fours += 1;
    if (b.batterRuns === 6) sixes += 1;
    extras += b.extras || 0;
    if (b.wicket) wickets += 1;

    if (b.batter) {
      const prev = batterMap.get(b.batter) || {
        name: b.batter,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false,
      };
      prev.runs += b.batterRuns || 0;
      if (b.isLegal) prev.balls += 1;
      if (b.batterRuns === 4) prev.fours += 1;
      if (b.batterRuns === 6) prev.sixes += 1;
      if (b.wicket) prev.out = true;
      batterMap.set(b.batter, prev);
    }

    if (b.bowler) {
      const prev = bowlerMap.get(b.bowler) || {
        name: b.bowler,
        legalBalls: 0,
        runs: 0,
        wickets: 0,
      };
      if (b.isLegal) prev.legalBalls += 1;
      // Byes and leg-byes do not count against bowler runs
      if (b.extraType !== 'bye' && b.extraType !== 'leg_bye') {
        prev.runs += b.runs || 0;
      }
      if (b.wicket && b.dismissalType !== 'run_out') {
        prev.wickets += 1;
      }
      bowlerMap.set(b.bowler, prev);
    }
  }

  const batters = Array.from(batterMap.values()).map((bat) => ({
    ...bat,
    strikeRate: bat.balls > 0 ? ((bat.runs / bat.balls) * 100).toFixed(1) : '0.0',
  }));

  const bowlers = Array.from(bowlerMap.values()).map((bowl) => ({
    ...bowl,
    overs: `${Math.floor(bowl.legalBalls / 6)}.${bowl.legalBalls % 6}`,
    economy:
      bowl.legalBalls > 0 ? (bowl.runs / (bowl.legalBalls / 6)).toFixed(2) : '0.00',
  }));

  // Active batters at crease
  const strikerName = match?.striker;
  const nonStrikerName = match?.nonStriker;
  const activeBatters = [];
  if (strikerName) {
    activeBatters.push(
      batters.find((b) => b.name === strikerName) || {
        name: strikerName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: '0.0',
      }
    );
  }
  if (nonStrikerName && nonStrikerName !== strikerName) {
    activeBatters.push(
      batters.find((b) => b.name === nonStrikerName) || {
        name: nonStrikerName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: '0.0',
      }
    );
  }

  const currentBowler = match?.bowler
    ? bowlers.find((b) => b.name === match.bowler) || {
        name: match.bowler,
        overs: '0.0',
        runs: 0,
        wickets: 0,
        economy: '0.00',
      }
    : bowlers[bowlers.length - 1] || null;

  // Required run rate when chasing (targetRuns set)
  let requiredRunRate = null;
  let runsNeeded = null;
  if (match?.targetRuns && match?.score) {
    runsNeeded = Math.max(0, match.targetRuns - (match.score.runs || 0));
    const ballsRemaining = Math.max(0, 120 - (match.score.legalBalls || 0));
    requiredRunRate =
      ballsRemaining > 0 ? (runsNeeded / (ballsRemaining / 6)).toFixed(2) : null;
  }

  return {
    batters,
    bowlers,
    activeBatters,
    currentBowler,
    fours,
    sixes,
    boundaries: fours + sixes,
    extras,
    wickets,
    runsNeeded,
    requiredRunRate,
  };
}

/**
 * Returns consistent color & accessible text label for a delivery outcome:
 * Six -> green, Four -> teal, Wicket -> red, Extras -> amber, Dot -> neutral.
 */
export function getDeliveryBadge(ball) {
  if (ball.wicket) {
    return {
      label: 'W',
      aria: 'Wicket',
      cls: 'bg-red-500/20 text-red-300 border-red-500/45',
    };
  }
  if (ball.extraType && ball.extraType !== 'none') {
    const suffix =
      ball.extraType === 'wide'
        ? 'wd'
        : ball.extraType === 'no_ball'
          ? 'nb'
          : ball.extraType === 'bye'
            ? 'b'
            : 'lb';
    return {
      label: `${ball.runs}${suffix}`,
      aria: `${ball.runs} ${ball.extraType.replace('_', ' ')}`,
      cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    };
  }
  if (ball.batterRuns === 6) {
    return {
      label: '6',
      aria: 'Six runs',
      cls: 'bg-emerald-500/25 text-emerald-300 border-emerald-500/50',
    };
  }
  if (ball.batterRuns === 4) {
    return {
      label: '4',
      aria: 'Four runs',
      cls: 'bg-teal-500/20 text-teal-300 border-teal-500/45',
    };
  }
  if (ball.runs === 0) {
    return {
      label: '•',
      aria: 'Dot ball',
      cls: 'bg-slate-800/90 text-slate-400 border-slate-700/70',
    };
  }
  return {
    label: String(ball.runs),
    aria: `${ball.runs} runs`,
    cls: 'bg-slate-800 text-slate-100 border-slate-700/80',
  };
}

