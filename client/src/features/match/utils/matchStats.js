/**
 * Computes deterministic batting, bowling, Manhattan over-by-over,
 * and scoring distribution stats strictly from persisted `match` and `balls`.
 */
export function computeLiveMatchStats(match, balls = []) {
  const currentInnings = match?.currentInnings || 1;
  const inningsBalls = balls.filter((b) => (b.innings || 1) === currentInnings);

  const batterMap = new Map();
  const bowlerMap = new Map();
  const overMap = new Map();

  let dots = 0;
  let onesTwosThrees = 0;
  let fours = 0;
  let sixes = 0;
  let extras = 0;
  let wickets = 0;

  for (const b of inningsBalls) {
    const overNum = b.over ?? 0;
    const prevOver = overMap.get(overNum) || { over: overNum, runs: 0, wickets: 0, legalBalls: 0 };
    prevOver.runs += b.runs || 0;
    if (b.wicket) prevOver.wickets += 1;
    if (b.isLegal) prevOver.legalBalls += 1;
    overMap.set(overNum, prevOver);

    if (b.runs === 0 && !b.wicket) dots += 1;
    else if (b.batterRuns === 4) fours += 1;
    else if (b.batterRuns === 6) sixes += 1;
    else if (b.batterRuns > 0) onesTwosThrees += 1;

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

  const oversSummary = Array.from(overMap.values()).sort((a, b) => a.over - b.over);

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
    oversSummary,
    dots,
    onesTwosThrees,
    fours,
    sixes,
    boundaries: fours + sixes,
    extras,
    wickets,
    totalDeliveriesInnings: inningsBalls.length,
    runsNeeded,
    requiredRunRate,
  };
}

export function getDeliveryBadge(ball) {
  if (ball.wicket) {
    return {
      label: 'W',
      aria: 'Wicket',
      style: {
        backgroundColor: 'var(--color-danger-bg)',
        color: 'var(--color-danger)',
        borderColor: 'rgba(198, 83, 83, 0.35)',
      },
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
      style: {
        backgroundColor: 'var(--color-warning-bg)',
        color: 'var(--color-warning)',
        borderColor: 'rgba(185, 130, 50, 0.35)',
      },
    };
  }
  if (ball.batterRuns === 6) {
    return {
      label: '6',
      aria: 'Six runs',
      style: {
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-text-inverse)',
        borderColor: 'var(--color-primary)',
      },
    };
  }
  if (ball.batterRuns === 4) {
    return {
      label: '4',
      aria: 'Four runs',
      style: {
        backgroundColor: 'var(--color-teal-bg)',
        color: 'var(--color-teal)',
        borderColor: 'rgba(29, 122, 116, 0.35)',
      },
    };
  }
  if (ball.runs === 0) {
    return {
      label: '•',
      aria: 'Dot ball',
      style: {
        backgroundColor: 'var(--color-surface-secondary)',
        color: 'var(--color-text-secondary)',
        borderColor: 'var(--color-border)',
      },
    };
  }
  return {
    label: String(ball.runs),
    aria: `${ball.runs} runs`,
    style: {
      backgroundColor: 'var(--color-surface)',
      color: 'var(--color-text-primary)',
      borderColor: 'var(--color-border-strong)',
    },
  };
}
