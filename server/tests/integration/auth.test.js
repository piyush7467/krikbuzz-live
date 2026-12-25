const request = require('supertest');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const User = require('../../src/modules/auth/user.model');
const Ball = require('../../src/modules/balls/ball.model');

describe('Auth API & Core Indexes', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await User.deleteMany({});
    await Ball.deleteMany({});
    await User.syncIndexes();
    await Ball.syncIndexes();
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Ball.deleteMany({});
    await disconnectDB();
  });

  it('signs up a fan, ignores any client-supplied role, and never returns passwordHash', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      email: '  Fan.One@Example.com ',
      password: 'StrongPassword123!',
      name: 'Cricket Fan',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Cricket Fan',
      email: 'fan.one@example.com',
      role: 'fan',
    });
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects duplicate email signup with 409', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      email: 'fan.one@example.com',
      password: 'StrongPassword123!',
      name: 'Duplicate Fan',
    });

    expect(res.status).toBe(409);
  });

  it('logs in with valid credentials and rejects invalid credentials with 401', async () => {
    const okRes = await request(app).post('/api/auth/login').send({
      email: 'FAN.ONE@EXAMPLE.COM',
      password: 'StrongPassword123!',
    });

    expect(okRes.status).toBe(200);
    expect(typeof okRes.body.token).toBe('string');
    expect(okRes.body.user.role).toBe('fan');
    expect(okRes.body.user.passwordHash).toBeUndefined();

    const badPass = await request(app).post('/api/auth/login').send({
      email: 'fan.one@example.com',
      password: 'WrongPassword!',
    });
    expect(badPass.status).toBe(401);

    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'StrongPassword123!',
    });
    expect(unknownEmail.status).toBe(401);
    expect(badPass.body.error).toBe(unknownEmail.body.error);
  });

  it('enforces unique { matchId, seq } index on Ball', async () => {
    await Ball.create({
      matchId: 'test-match',
      seq: 1,
      innings: 1,
      over: 0,
      ball: 1,
      runs: 4,
      isLegal: true,
      wicket: false,
    });

    await expect(
      Ball.create({
        matchId: 'test-match',
        seq: 1,
        innings: 1,
        over: 0,
        ball: 2,
        runs: 1,
        isLegal: true,
        wicket: false,
      })
    ).rejects.toMatchObject({ code: 11000 });
  });
});

