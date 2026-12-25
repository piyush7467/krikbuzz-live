const request = require('supertest');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const User = require('../../src/modules/auth/user.model');
const Match = require('../../src/modules/matches/match.model');
const Ball = require('../../src/modules/balls/ball.model');
const { Prediction } = require('../../src/modules/predictions/prediction.model');
const { ensureDemoMatch } = require('../../src/simulator/demoSimulator');
const { recordDelivery } = require('../../src/modules/balls/ball.service');
const { scoreOverPredictions } = require('../../src/modules/predictions/prediction.service');

describe('Predictions & Leaderboard Integration', () => {
  const app = createApp();
  let fanAToken;
  let fanBToken;

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await User.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await Prediction.deleteMany({});
    await Prediction.syncIndexes();
    await ensureDemoMatch();

    const resA = await request(app).post('/api/auth/signup').send({
      email: 'fana@example.com',
      password: 'Password123!',
      name: 'Fan Alpha',
    });
    fanAToken = resA.body.token;

    const resB = await request(app).post('/api/auth/signup').send({
      email: 'fanb@example.com',
      password: 'Password123!',
      name: 'Fan Beta',
    });
    fanBToken = resB.body.token;
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await Prediction.deleteMany({});
    await disconnectDB();
  });

  it('rejects predictions for already-started over (over 0) and accepts future over (over 1)', async () => {
    const lockedRes = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${fanAToken}`)
      .send({ innings: 1, over: 0, bucket: '6-10' });
    expect(lockedRes.status).toBe(409);

    const okA = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${fanAToken}`)
      .send({ innings: 1, over: 1, bucket: '6-10' });
    expect(okA.status).toBe(201);

    // Duplicate prediction by same user for same over rejected with 409
    const dupRes = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${fanAToken}`)
      .send({ innings: 1, over: 1, bucket: '0-5' });
    expect(dupRes.status).toBe(409);

    const okB = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${fanBToken}`)
      .send({ innings: 1, over: 1, bucket: '0-5' });
    expect(okB.status).toBe(201);
  });

  it('scores predictions idempotently when over completes and exposes safe leaderboard without emails', async () => {
    // Complete over 0 (6 legal balls)
    for (let i = 0; i < 6; i += 1) {
      await recordDelivery('demo', { batterRuns: 1, extraType: 'none', isSimulated: true });
    }

    // Complete over 1 (6 legal balls totaling 8 runs -> '6-10' bucket)
    const over1Runs = [1, 1, 4, 0, 2, 0]; // sum = 8
    for (const r of over1Runs) {
      await recordDelivery('demo', { batterRuns: r, extraType: 'none', isSimulated: true });
    }

    // Calling scoreOverPredictions again must be idempotent (scoredCount: 0)
    const secondRun = await scoreOverPredictions('demo', 1, 1);
    expect(secondRun.scoredCount).toBe(0);

    const lbRes = await request(app).get('/api/matches/demo/leaderboard');
    expect(lbRes.status).toBe(200);
    expect(lbRes.body.leaderboard).toEqual([
      { rank: 1, userId: expect.any(String), name: 'Fan Alpha', points: 10 },
      { rank: 2, userId: expect.any(String), name: 'Fan Beta', points: 3 },
    ]);
    // Ensure no email is exposed
    expect(JSON.stringify(lbRes.body.leaderboard)).not.toContain('@example.com');
  }, 15000);
});

