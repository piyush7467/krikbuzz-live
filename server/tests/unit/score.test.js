const {
  isLegalDelivery,
  formatOvers,
  calculateRunRate,
  applyDeliveryToScore,
} = require('../../src/modules/balls/score.service');

describe('Cricket Scoring Service', () => {
  it('handles zero legal balls safely for overs and run rate', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(calculateRunRate(0, 0)).toBe(0);
    expect(calculateRunRate(5, 0)).toBe(0);
  });

  it('distinguishes legal vs illegal deliveries (wide, no_ball vs bye, leg_bye)', () => {
    expect(isLegalDelivery('none')).toBe(true);
    expect(isLegalDelivery('bye')).toBe(true);
    expect(isLegalDelivery('leg_bye')).toBe(true);
    expect(isLegalDelivery('wide')).toBe(false);
    expect(isLegalDelivery('no_ball')).toBe(false);
  });

  it('formats overs as completed.remaining and calculates run rate', () => {
    expect(formatOvers(6)).toBe('1.0');
    expect(formatOvers(75)).toBe('12.3');
    expect(calculateRunRate(90, 60)).toBe(9);
    expect(calculateRunRate(100, 75)).toBe(8);
  });

  it('applies legal, wide, no-ball, bye, and wicket deliveries accurately', () => {
    let score = { runs: 0, wickets: 0, legalBalls: 0, overs: '0.0', runRate: 0 };

    // Legal 4
    score = applyDeliveryToScore(score, { batterRuns: 4, extras: 0, extraType: 'none', wicket: false });
    expect(score).toEqual({ runs: 4, wickets: 0, legalBalls: 1, overs: '0.1', runRate: 24 });

    // Wide (1 extra, illegal -> legalBalls stays 1)
    score = applyDeliveryToScore(score, { batterRuns: 0, extras: 1, extraType: 'wide', wicket: false });
    expect(score).toEqual({ runs: 5, wickets: 0, legalBalls: 1, overs: '0.1', runRate: 30 });

    // No-ball + 2 batter runs (3 total, illegal -> legalBalls stays 1)
    score = applyDeliveryToScore(score, { batterRuns: 2, extras: 1, extraType: 'no_ball', wicket: false });
    expect(score).toEqual({ runs: 8, wickets: 0, legalBalls: 1, overs: '0.1', runRate: 48 });

    // Leg-bye 1 (legal -> legalBalls becomes 2)
    score = applyDeliveryToScore(score, { batterRuns: 0, extras: 1, extraType: 'leg_bye', wicket: false });
    expect(score).toEqual({ runs: 9, wickets: 0, legalBalls: 2, overs: '0.2', runRate: 27 });

    // Wicket on legal delivery
    score = applyDeliveryToScore(score, { batterRuns: 0, extras: 0, extraType: 'none', wicket: true });
    expect(score).toEqual({ runs: 9, wickets: 1, legalBalls: 3, overs: '0.3', runRate: 18 });
  });
});

