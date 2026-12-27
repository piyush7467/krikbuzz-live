const request = require('supertest');
const { createApp } = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const User = require('../../src/modules/auth/user.model');
const Match = require('../../src/modules/matches/match.model');
const Ball = require('../../src/modules/balls/ball.model');
const ChatMessage = require('../../src/modules/chat/chat.model');
const { ensureDemoMatch } = require('../../src/simulator/demoSimulator');
const { recordDelivery } = require('../../src/modules/balls/ball.service');
const { resetChatRateLimits } = require('../../src/modules/chat/chat.service');
const { REFUSAL_MESSAGE } = require('../../src/modules/ai/ask.service');
const groqClient = require('../../src/modules/ai/groq.client');
const AppError = require('../../src/shared/errors/AppError');

describe('Chat Moderation, Rate Limit & Grounded Ask-the-Match', () => {
  const app = createApp();
  let fanToken;

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await User.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await ChatMessage.deleteMany({});
    await ensureDemoMatch();

    const signup = await request(app).post('/api/auth/signup').send({
      email: 'chatfan@example.com',
      password: 'Password123!',
      name: 'Chat Fan',
    });
    fanToken = signup.body.token;
  }, 20000);

  beforeEach(() => {
    resetChatRateLimits();
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await ChatMessage.deleteMany({});
    await disconnectDB();
  }, 20000);

  it('persists allowed chat and rejects blocked chat with HTTP 422 without persisting', async () => {
    jest
      .spyOn(groqClient, 'createChatCompletion')
      .mockResolvedValueOnce('{"allowed": true, "reason": "ok"}')
      .mockResolvedValueOnce('{"allowed": false, "reason": "abusive language"}');

    const okRes = await request(app)
      .post('/api/matches/demo/chat')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ text: 'Great boundary!' });
    expect(okRes.status).toBe(201);
    expect(okRes.body.message.text).toBe('Great boundary!');

    const blockedRes = await request(app)
      .post('/api/matches/demo/chat')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ text: 'Offensive message' });
    expect(blockedRes.status).toBe(422);

    const savedCount = await ChatMessage.countDocuments({ matchId: 'demo' });
    expect(savedCount).toBe(1);
  });

  it('enforces 5 messages per rolling 10 seconds rate limit', async () => {
    jest
      .spyOn(groqClient, 'createChatCompletion')
      .mockResolvedValue('{"allowed": true, "reason": "ok"}');

    for (let i = 1; i <= 5; i += 1) {
      const res = await request(app)
        .post('/api/matches/demo/chat')
        .set('Authorization', `Bearer ${fanToken}`)
        .send({ text: `Message ${i}` });
      expect(res.status).toBe(201);
    }

    const sixthRes = await request(app)
      .post('/api/matches/demo/chat')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ text: 'Message 6' });
    expect(sixthRes.status).toBe(429);
  });

  it('fails conservatively with 503 if moderation provider times out', async () => {
    jest
      .spyOn(groqClient, 'createChatCompletion')
      .mockRejectedValueOnce(new AppError('AI provider request timed out', 504, 'AI_TIMEOUT'));

    const res = await request(app)
      .post('/api/matches/demo/chat')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ text: 'Hello!' });
    expect(res.status).toBe(504);
  });

  it('refuses Ask-the-Match when no match balls exist, then answers with grounded facts and handles AI timeout', async () => {
    // 0 deliveries -> refuses without calling Groq
    const emptyRes = await request(app)
      .post('/api/matches/demo/ask')
      .send({ question: 'Who is the top scorer?' });
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.answer).toBe(REFUSAL_MESSAGE);

    // Record 1 delivery
    await recordDelivery('demo', {
      batterRuns: 4,
      extraType: 'none',
      batter: 'V. Kohli',
      bowler: 'M. Starc',
      isSimulated: true,
    });

    const groqSpy = jest
      .spyOn(groqClient, 'createChatCompletion')
      .mockResolvedValueOnce('V. Kohli has scored 4 runs off 1 ball.')
      .mockRejectedValueOnce(new AppError('AI provider request timed out', 504, 'AI_TIMEOUT'));

    const groundedRes = await request(app)
      .post('/api/matches/demo/ask')
      .send({ question: 'Who is the top scorer?' });
    expect(groundedRes.status).toBe(200);
    expect(groundedRes.body.answer).toContain('V. Kohli');
    expect(groqSpy).toHaveBeenCalledTimes(1);
    expect(groqSpy.mock.calls[0][0].messages[1].content).toContain('"batter":"V. Kohli"');

    const timeoutRes = await request(app)
      .post('/api/matches/demo/ask')
      .send({ question: 'What is the run rate?' });
    expect(timeoutRes.status).toBe(504);
  });
});

