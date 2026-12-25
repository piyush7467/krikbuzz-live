const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const Match = require('../../src/modules/matches/match.model');
const Ball = require('../../src/modules/balls/ball.model');
const {
  ensureDemoMatch,
  emitSimulatedDelivery,
  startSimulator,
  stopSimulator,
} = require('../../src/simulator/demoSimulator');

describe('Matches, Balls History & Simulator API', () => {
  const app = createApp();
  const fanToken = jwt.sign({ sub: 'fan1', role: 'fan' }, env.jwtSecret, { expiresIn: '1h' });
  const adminToken = jwt.sign({ sub: 'admin1', role: 'admin' }, env.jwtSecret, { expiresIn: '1h' });

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await ensureDemoMatch();
  });

  afterAll(async () => {
    stopSimulator();
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await disconnectDB();
  });

  it('lists matches including demo', async () => {
    const res = await request(app).get('/api/matches');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.matches)).toBe(true);
    expect(res.body.matches.some((m) => m.matchId === 'demo' && m.isSimulated === true)).toBe(true);
  });

  it('rejects non-admin on POST /api/matches/demo/simulate and allows admin', async () => {
    const unauth = await request(app).post('/api/matches/demo/simulate').send({ action: 'step' });
    expect(unauth.status).toBe(401);

    const fanRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ action: 'step' });
    expect(fanRes.status).toBe(403);

    const adminRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'step' });
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.ball.seq).toBe(1);
    expect(adminRes.body.ball.isSimulated).toBe(true);
  });

  it('resumes sequence from DB after restart and returns balls since seq sorted ascending', async () => {
    await emitSimulatedDelivery('demo'); // seq 2
    await emitSimulatedDelivery('demo'); // seq 3

    // Simulate restart by calling ensureDemoMatch again (must not reset lastSeq)
    const resumed = await ensureDemoMatch();
    expect(resumed.lastSeq).toBe(3);

    await emitSimulatedDelivery('demo'); // seq 4

    const allRes = await request(app).get('/api/matches/demo/balls?since=0');
    expect(allRes.status).toBe(200);
    expect(allRes.body.balls.map((b) => b.seq)).toEqual([1, 2, 3, 4]);

    const since2Res = await request(app).get('/api/matches/demo/balls?since=2');
    expect(since2Res.status).toBe(200);
    expect(since2Res.body.balls.map((b) => b.seq)).toEqual([3, 4]);

    const invalidSince = await request(app).get('/api/matches/demo/balls?since=-5');
    expect(invalidSince.status).toBe(400);
  });

  it('prevents duplicate simulator timers in one process', () => {
    expect(startSimulator('demo', 2500)).toBe(true);
    expect(startSimulator('demo', 2500)).toBe(false);
    expect(stopSimulator()).toBe(true);
  });
});

