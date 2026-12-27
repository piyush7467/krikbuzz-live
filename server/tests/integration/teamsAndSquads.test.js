const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const Team = require('../../src/modules/teams/team.model');
const { Player } = require('../../src/modules/teams/player.model');
const Match = require('../../src/modules/matches/match.model');
const Ball = require('../../src/modules/balls/ball.model');
const { ensureTeamsAndPlayersSeeded } = require('../../src/modules/teams/team.service');
const { ensureDemoMatch, emitSimulatedDelivery } = require('../../src/simulator/demoSimulator');

describe('International Teams, Players & Playing XI Simulator', () => {
  const app = createApp();
  const adminToken = jwt.sign({ sub: 'admin1', role: 'admin' }, env.jwtSecret, { expiresIn: '1h' });

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await ensureTeamsAndPlayersSeeded();
    await ensureDemoMatch();
  });

  afterAll(async () => {
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await disconnectDB();
  });

  it('seeds all 10 international teams and exposes GET /api/teams and GET /api/teams/:code/players', async () => {
    const teamsRes = await request(app).get('/api/teams');
    expect(teamsRes.status).toBe(200);
    expect(teamsRes.body.teams).toHaveLength(10);

    const indRes = await request(app).get('/api/teams/IND/players');
    expect(indRes.status).toBe(200);
    expect(indRes.body.team.name).toBe('India');
    expect(indRes.body.players.length).toBeGreaterThanOrEqual(11);
  });

  it('rejects configuring a playing XI with a player from another team', async () => {
    const badRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        action: 'configure',
        teamACode: 'ENG',
        teamBCode: 'PAK',
        teamAXI: ['Virat Kohli'], // belongs to IND, not ENG
      });
    expect(badRes.status).toBe(400);
  });

  it('configures valid teams/XIs and only uses players from the selected XIs in simulated balls', async () => {
    const cfgRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        action: 'configure',
        teamACode: 'ENG',
        teamBCode: 'PAK',
      });
    expect(cfgRes.status).toBe(200);
    expect(cfgRes.body.match.teamA).toBe('England');
    expect(cfgRes.body.match.teamB).toBe('Pakistan');

    const squadsRes = await request(app).get('/api/matches/demo/squads');
    expect(squadsRes.status).toBe(200);
    const engNames = new Set(squadsRes.body.teamAPlayers.map((p) => p.fullName));
    const pakNames = new Set(squadsRes.body.teamBPlayers.map((p) => p.fullName));

    const { ball } = await emitSimulatedDelivery('demo');
    expect(engNames.has(ball.batter)).toBe(true);
    expect(pakNames.has(ball.bowler)).toBe(true);
  });
});

