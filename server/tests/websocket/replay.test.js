const http = require('http');
const WebSocket = require('ws');
const commentaryService = require('../../src/modules/ai/commentary.service');

jest.spyOn(commentaryService, 'generateCommentaryForBall').mockResolvedValue(undefined);
const { createApp } = require('../../src/app');
const { attachWebSocketServer } = require('../../src/realtime/websocket.server');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const Match = require('../../src/modules/matches/match.model');
const Ball = require('../../src/modules/balls/ball.model');
const { ensureDemoMatch, emitSimulatedDelivery } = require('../../src/simulator/demoSimulator');
const { onBallPersisted } = require('../../src/modules/balls/ball.service');

function waitForMessages(ws, count, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const received = [];
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for ${count} messages (got ${received.length})`));
    }, timeoutMs);

    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type !== 'ball') return;
      received.push(msg);
      if (received.length >= count) {
        clearTimeout(timer);
        resolve(received);
      }
    });

    ws.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

describe('Native WebSocket /ws Replay & Concurrency', () => {
  let server;
  let wss;
  let wsBaseUrl;

  beforeAll(async () => {
    await connectDB(env.mongoUri, { dbName: 'krikbuzz_live_test' });
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await ensureDemoMatch();

    const app = createApp();
    server = http.createServer(app);
    ({ wss } = attachWebSocketServer(server));

    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        wsBaseUrl = `ws://127.0.0.1:${port}/ws`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    for (const wsClient of wss.clients) {
      wsClient.terminate();
    }
    wss.close();
    if (server.closeAllConnections) server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await Match.deleteMany({});
    await Ball.deleteMany({});
    await disconnectDB();
  });

  it('rejects invalid query params or unknown matchId with close code 1008', async () => {
    const ws = new WebSocket(`${wsBaseUrl}?matchId=unknown_match&since=0`);
    const code = await new Promise((resolve) => {
      ws.on('close', (c) => resolve(c));
    });
    expect(code).toBe(1008);
  });

  it('replays missed balls in order without gaps or duplicates even when live events arrive during replay', async () => {
    // Seed 5 balls (seq 1..5)
    for (let i = 0; i < 5; i += 1) {
      await emitSimulatedDelivery('demo');
    }

    const ws = new WebSocket(`${wsBaseUrl}?matchId=demo&since=1`);
    const msgPromise = waitForMessages(ws, 6, 8000);

    // Trigger 2 live balls immediately after opening so they overlap with replay
    ws.on('open', () => {
      emitSimulatedDelivery('demo');
      emitSimulatedDelivery('demo');
    });

    const messages = await msgPromise;
    ws.close();

    expect(messages.every((m) => m.type === 'ball')).toBe(true);
    expect(messages.map((m) => m.seq)).toEqual([2, 3, 4, 5, 6, 7]);
  }, 15000);

  it('recovers missed events on reconnect using since=<lastSeq>', async () => {
    await emitSimulatedDelivery('demo'); // seq 8
    await emitSimulatedDelivery('demo'); // seq 9

    const ws = new WebSocket(`${wsBaseUrl}?matchId=demo&since=7`);
    const messages = await waitForMessages(ws, 2, 5000);
    ws.close();

    expect(messages.map((m) => m.seq)).toEqual([8, 9]);
  }, 15000);

  it('delivers live ball to 50 concurrent WebSocket clients within < 1000ms', async () => {
    const CLIENT_COUNT = 50;
    const clients = [];

    // Connect 50 clients starting at current lastSeq (9)
    await Promise.all(
      Array.from({ length: CLIENT_COUNT }, () => {
        return new Promise((resolve, reject) => {
          const client = new WebSocket(`${wsBaseUrl}?matchId=demo&since=9`);
          clients.push(client);
          client.on('open', resolve);
          client.on('error', reject);
        });
      })
    );

    // Small settle delay so all 50 clients finish synchronizing
    await new Promise((r) => setTimeout(r, 400));

    const receivePromises = clients.map((client) => waitForMessages(client, 1, 10000));
    let publishStartTime = 0;
    const unsubscribeMeasure = onBallPersisted(() => {
      publishStartTime = Date.now();
    });

    const totalStartTime = Date.now();
    const { ball } = await emitSimulatedDelivery('demo'); // seq 10
    const results = await Promise.all(receivePromises);
    const publishToSendMs = Date.now() - publishStartTime;
    const totalWithDbMs = Date.now() - totalStartTime;
    unsubscribeMeasure();

    for (const msgs of results) {
      expect(msgs).toHaveLength(1);
      expect(msgs[0].type).toBe('ball');
      expect(msgs[0].seq).toBe(ball.seq);
    }

    console.log(
      `[50-Client WS Test] seq=${ball.seq} publish-to-send=${publishToSendMs}ms (including Atlas persist=${totalWithDbMs}ms)`
    );
    expect(publishToSendMs).toBeLessThan(1000);

    for (const client of clients) {
      client.close();
    }
  }, 15000);
});

