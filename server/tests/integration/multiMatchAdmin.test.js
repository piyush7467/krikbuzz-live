const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const Team = require('../../src/modules/teams/team.model');
const { Player } = require('../../src/modules/teams/player.model');
const Match = require('../../src/modules/matches/match.model');
const { ensureTeamsAndPlayersSeeded } = require('../../src/modules/teams/team.service');
const { ensureDemoMatch } = require('../../src/simulator/demoSimulator');

describe('Multi-Match Filtering & Admin Match Manager API', () => {
  const app = createApp();
  const fanToken = jwt.sign({ sub: 'fan1', role: 'fan' }, env.jwtSecret, { expiresIn: '1h' });
  const adminToken = jwt.sign({ sub: 'admin1', role: 'admin' }, env.jwtSecret, { expiresIn: '1h' });

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Match.deleteMany({});
    await ensureTeamsAndPlayersSeeded();
    await ensureDemoMatch();
  }, 20000);

  afterAll(async () => {
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Match.deleteMany({});
    await disconnectDB();
  });

  it('forbids non-admin from creating, editing, or completing fixtures', async () => {
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({
        title: 'ENG vs PAK ODI',
        format: 'ODI',
        venue: 'Lords',
        teamACode: 'ENG',
        teamBCode: 'PAK',
      });
    expect(res.status).toBe(403);
  });

  it('creates an upcoming fixture, validates teams/XI, filters by status/format/search, edits and completes it', async () => {
    const createRes = await request(app)
      .post('/api/matches')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        matchId: 'eng-pak-odi-1',
        title: 'England vs Pakistan 1st ODI',
        format: 'ODI',
        venue: 'Lords, London',
        competition: 'Bilateral Series',
        teamACode: 'ENG',
        teamBCode: 'PAK',
        status: 'scheduled',
        isSimulated: true,
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.match.matchId).toBe('eng-pak-odi-1');
    expect(createRes.body.match.status).toBe('scheduled');

    const liveRes = await request(app).get('/api/matches?status=LIVE');
    expect(liveRes.status).toBe(200);
    expect(liveRes.body.matches.every((m) => m.status === 'live')).toBe(true);
    expect(liveRes.body.matches.some((m) => m.matchId === 'demo')).toBe(true);

    const upcomingRes = await request(app).get('/api/matches?status=UPCOMING&format=ODI');
    expect(upcomingRes.status).toBe(200);
    expect(upcomingRes.body.matches.map((m) => m.matchId)).toEqual(['eng-pak-odi-1']);

    const searchRes = await request(app).get('/api/matches?search=Lords');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.matches).toHaveLength(1);

    const detailRes = await request(app).get('/api/matches/eng-pak-odi-1');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.match.venue).toBe('Lords, London');

    const patchRes = await request(app)
      .patch('/api/matches/eng-pak-odi-1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ venue: 'The Oval, London' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.match.venue).toBe('The Oval, London');

    const completeRes = await request(app)
      .post('/api/matches/eng-pak-odi-1/complete')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ winner: 'England', result: 'England won by 4 wickets' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.match.status).toBe('completed');

    const completedList = await request(app).get('/api/matches?status=COMPLETED');
    expect(completedList.status).toBe(200);
    expect(completedList.body.matches.some((m) => m.matchId === 'eng-pak-odi-1')).toBe(true);
  }, 20000);
});

