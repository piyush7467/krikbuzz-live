const { URL } = require('url');
const WebSocket = require('ws');
const { ConnectionManager } = require('./connection.manager');
const {
  formatBallMessage,
  sendJson,
  synchronizeClient,
  deliverLiveEvent,
} = require('./replay.service');
const { parseMatchId, parseSinceQuery } = require('../modules/matches/match.validation');
const { onBallPersisted, onInningsEnded } = require('../modules/balls/ball.service');
const { onChatPersisted } = require('../modules/chat/chat.service');
const { generateCommentaryForBall } = require('../modules/ai/commentary.service');
const { generateInningsSummary } = require('../modules/ai/inningsSummary.service');
const Match = require('../modules/matches/match.model');

const HEARTBEAT_INTERVAL_MS = 30000;
const MAX_WS_PAYLOAD_BYTES = 16 * 1024;

function attachWebSocketServer(httpServer) {
  const connectionManager = new ConnectionManager();

  const wss = new WebSocket.Server({
    server: httpServer,
    path: '/ws',
    maxPayload: MAX_WS_PAYLOAD_BYTES,
  });

  const unsubscribeBall = onBallPersisted((ballDoc, matchDoc) => {
    const event = formatBallMessage(ballDoc, matchDoc);
    const clients = connectionManager.getClients(ballDoc.matchId);
    for (const client of clients) {
      deliverLiveEvent(client, event, connectionManager);
    }

    // Trigger AI commentary asynchronously; never blocks the live ball feed.
    setImmediate(() => {
      generateCommentaryForBall(ballDoc, matchDoc, (commentaryEvent) => {
        broadcastToMatch(ballDoc.matchId, commentaryEvent);
      });
    });
  });

  const unsubscribeChat = onChatPersisted((matchId, message) => {
    broadcastToMatch(matchId, { type: 'chat', matchId, message });
  });

  const unsubscribeInningsEnded = onInningsEnded((matchDoc, completedInnings) => {
    setImmediate(() => {
      generateInningsSummary(matchDoc, completedInnings, (summaryEvent) => {
        broadcastToMatch(matchDoc.matchId, summaryEvent);
      }).catch((err) => {
        console.error('[Innings Summary Error]', err.message);
      });
    });
  });

  function broadcastToMatch(matchId, payload) {
    const clients = connectionManager.getClients(matchId);
    for (const client of clients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        sendJson(client.ws, payload);
      }
    }
  }

  wss.on('connection', async (ws, req) => {
    let matchId;
    let sinceSeq;

    try {
      const parsedUrl = new URL(req.url, 'http://localhost');
      matchId = parseMatchId(parsedUrl.searchParams.get('matchId') || '');
      sinceSeq = parseSinceQuery(parsedUrl.searchParams.get('since') ?? undefined);
    } catch (err) {
      ws.close(1008, err.message || 'Invalid WebSocket parameters');
      return;
    }

    const matchExists = await Match.exists({ matchId });
    if (!matchExists) {
      ws.close(1008, `Match '${matchId}' not found`);
      return;
    }

    const client = connectionManager.addClient(matchId, ws);

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('close', () => {
      connectionManager.removeClient(client);
    });

    ws.on('error', () => {
      connectionManager.removeClient(client);
    });

    // Reject oversized or unexpected client messages cleanly; server is broadcast-driven.
    ws.on('message', () => {
      // Keep connection open; ignore unsolicited client frames.
    });

    try {
      await synchronizeClient(client, sinceSeq, connectionManager);
    } catch (err) {
      console.error('[WS Sync Error]', err.message);
      connectionManager.removeClient(client);
      if (ws.readyState === WebSocket.OPEN) {
        ws.close(1011, 'Synchronization failed');
      }
    }
  });

  const heartbeatTimer = setInterval(() => {
    for (const client of connectionManager.getAllClients()) {
      if (!client.isAlive) {
        connectionManager.removeClient(client);
        client.ws.terminate();
        continue;
      }
      client.isAlive = false;
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.ping();
      }
    }
  }, HEARTBEAT_INTERVAL_MS);
  if (heartbeatTimer.unref) heartbeatTimer.unref();

  wss.on('close', () => {
    clearInterval(heartbeatTimer);
    unsubscribeBall();
    unsubscribeChat();
    unsubscribeInningsEnded();
    for (const wsClient of wss.clients) {
      wsClient.terminate();
    }
  });

  return { wss, connectionManager, broadcastToMatch };
}

module.exports = { attachWebSocketServer };

