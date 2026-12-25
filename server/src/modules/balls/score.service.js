const ILLEGAL_EXTRA_TYPES = new Set(['wide', 'no_ball']);

function isLegalDelivery(extraType = 'none') {
  return !ILLEGAL_EXTRA_TYPES.has(extraType);
}

function formatOvers(legalBalls) {
  const safeBalls = Math.max(0, Number(legalBalls) || 0);
  const completedOvers = Math.floor(safeBalls / 6);
  const remainingBalls = safeBalls % 6;
  return `${completedOvers}.${remainingBalls}`;
}

function calculateRunRate(runs, legalBalls) {
  const safeRuns = Math.max(0, Number(runs) || 0);
  const safeBalls = Math.max(0, Number(legalBalls) || 0);
  if (safeBalls === 0) return 0;
  return Number((safeRuns / (safeBalls / 6)).toFixed(2));
}

/**
 * Computes the next match score state after applying a delivery.
 */
function applyDeliveryToScore(currentScore = {}, delivery = {}) {
  const prevRuns = Math.max(0, Number(currentScore.runs) || 0);
  const prevWickets = Math.max(0, Number(currentScore.wickets) || 0);
  const prevLegalBalls = Math.max(0, Number(currentScore.legalBalls) || 0);

  const batterRuns = Math.max(0, Number(delivery.batterRuns) || 0);
  const extras = Math.max(0, Number(delivery.extras) || 0);
  const totalDeliveryRuns =
    delivery.runs !== undefined ? Math.max(0, Number(delivery.runs) || 0) : batterRuns + extras;

  const extraType = delivery.extraType || 'none';
  const legal =
    delivery.isLegal !== undefined ? Boolean(delivery.isLegal) : isLegalDelivery(extraType);

  const runs = prevRuns + totalDeliveryRuns;
  const wickets = Math.min(10, prevWickets + (delivery.wicket ? 1 : 0));
  const legalBalls = prevLegalBalls + (legal ? 1 : 0);

  return {
    runs,
    wickets,
    legalBalls,
    overs: formatOvers(legalBalls),
    runRate: calculateRunRate(runs, legalBalls),
  };
}

/**
 * Returns { over, ball } (0-indexed over, 1-indexed ball within over)
 * for the upcoming delivery given current legalBalls.
 */
function getOverAndBallForDelivery(currentLegalBalls, isLegal) {
  const safeBalls = Math.max(0, Number(currentLegalBalls) || 0);
  const over = Math.floor(safeBalls / 6);
  const ball = (safeBalls % 6) + (isLegal ? 1 : 1);
  return { over, ball };
}

module.exports = {
  isLegalDelivery,
  formatOvers,
  calculateRunRate,
  applyDeliveryToScore,
  getOverAndBallForDelivery,
};

