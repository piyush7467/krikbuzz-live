const {
  getBucketForRuns,
  calculatePredictionPoints,
  isOverLocked,
} = require('../../src/modules/predictions/prediction.service');

describe('Prediction Rules Unit Tests', () => {
  it('maps over runs to the correct bucket', () => {
    expect(getBucketForRuns(0)).toBe('0-5');
    expect(getBucketForRuns(5)).toBe('0-5');
    expect(getBucketForRuns(6)).toBe('6-10');
    expect(getBucketForRuns(10)).toBe('6-10');
    expect(getBucketForRuns(11)).toBe('11+');
    expect(getBucketForRuns(24)).toBe('11+');
  });

  it('awards 10 for exact, 3 for adjacent, and 0 otherwise', () => {
    expect(calculatePredictionPoints('0-5', '0-5')).toBe(10);
    expect(calculatePredictionPoints('0-5', '6-10')).toBe(3);
    expect(calculatePredictionPoints('0-5', '11+')).toBe(0);

    expect(calculatePredictionPoints('6-10', '0-5')).toBe(3);
    expect(calculatePredictionPoints('6-10', '6-10')).toBe(10);
    expect(calculatePredictionPoints('6-10', '11+')).toBe(3);

    expect(calculatePredictionPoints('11+', '11+')).toBe(10);
    expect(calculatePredictionPoints('11+', '6-10')).toBe(3);
    expect(calculatePredictionPoints('11+', '0-5')).toBe(0);
  });

  it('locks predictions once the target over has started', () => {
    const match = { currentInnings: 1, score: { legalBalls: 6 } }; // currentOver = 1
    expect(isOverLocked(match, 1, 0)).toBe(true);
    expect(isOverLocked(match, 1, 1)).toBe(true);
    expect(isOverLocked(match, 1, 2)).toBe(false);
    expect(isOverLocked(match, 2, 0)).toBe(false);
  });
});

