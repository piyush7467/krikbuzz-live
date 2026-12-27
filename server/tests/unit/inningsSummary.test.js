const { buildFallbackHighlights } = require('../../src/modules/ai/inningsSummary.service');

describe('Innings Summary Service (G2)', () => {
  it('builds 3 grounded fallback highlights from verified innings facts', () => {
    const facts = {
      matchId: 'demo',
      innings: 1,
      battingTeam: 'India',
      score: { runs: 184, wickets: 6, overs: '20.0', runRate: 9.2 },
      fours: 16,
      sixes: 7,
      extras: 8,
      topBatters: [{ batter: 'Virat Kohli', runs: 72, balls: 44 }],
      topBowlers: [{ bowler: 'Mitchell Starc', wickets: 3 }],
    };

    const highlights = buildFallbackHighlights(facts);
    expect(highlights).toHaveLength(3);
    expect(highlights[0]).toContain('184/6');
    expect(highlights[0]).toContain('20.0 overs');
    expect(highlights[1]).toContain('Virat Kohli');
    expect(highlights[1]).toContain('72 runs');
    expect(highlights[2]).toContain('Mitchell Starc');
    expect(highlights[2]).toContain('3 wickets');
  });
});

