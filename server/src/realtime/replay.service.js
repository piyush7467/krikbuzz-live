const WebSocket = require('ws');
const Match = require('../modules/matches/match.model');
const { getBallsSince } = require('../modules/balls/ball.service');

function formatBallMessage(ballDoc, matchDoc = null) {
  const payload = {
    type: 'ball',
    matchId: ballDoc.matchId,
    seq: ballDoc.seq,
    innings: ballDoc.innings,
    over: ballDoc.over,
    ball: ballDoc.ball,
    runs: ballDoc.runs,
    batterRuns: ballDoc.batterRuns ?? 0,
    extras: ballDoc.extras ?? 0,
    extraType: ballDoc.extraType || 'none',
    isLegal: ballDoc.isLegal,
    wicket: Boolean(ballDoc.wicket),
    dismissalType: ballDoc.dismissalType || 'none',
    batter: ballDoc.batter || '',
    bowler: ballDoc.bowler || '',
    commentary: ballDoc.commentary || '',
    isSimulated: Boolean(ballDoc.isSimulated),
  };

  if (matchDoc && matchDoc.score) {
    payload.score = matchDoc.score;
    payload.currentInnings = matchDoc.currentInnings;
  }

  return payload;
}

function sendJson(ws, payload) {
  if (ws.readyState !== WebSocket.OPEN) return false;
  ws.send(JSON.stringify(payload));
  return true;
}

/**
 * Executes the synchronization barrier for a newly connected client:
 * 1. Client is already registered in 'synchronizing' state.
 * 2. Capture committed high-water mark H = match.lastSeq.
 * 3. Read persisted balls where since < seq <= H ascending.
 * 4. Send persisted balls in order.
 * 5. Drain buffered live events with seq > H, sorted & deduplicated.
 * 6. Transition to 'live' mode.
 */
async function synchronizeClient(client, sinceSeq, connectionManager) {
  const match = await Match.findOne({ matchId: client.matchId }).lean();
  if (!match) {
    throw new Error(`Match '${client.matchId}' not found`);
  }

  const highWaterSeq = match.lastSeq || 0;
  client.lastSentSeq = sinceSeq;

  if (highWaterSeq > sinceSeq) {
    const historicalBalls = await getBallsSince(client.matchId, sinceSeq, highWaterSeq);
    for (const ball of historicalBalls) {
      if (client.ws.readyState !== WebSocket.OPEN) return;
      if (ball.seq <= client.lastSentSeq) continue;
      sendJson(client.ws, formatBallMessage(ball));
      client.lastSentSeq = ball.seq;
    }
  }

  // Drain any live events buffered while historical replay was running.
  // Loop in case new events arrived while draining.
  while (client.buffer.length > 0 && client.ws.readyState === WebSocket.OPEN) {
    const pending = client.buffer.splice(0, client.buffer.length);
    const filtered = pending
      .filter((ev) => ev.seq > highWaterSeq && ev.seq > client.lastSentSeq)
      .sort((a, b) => a.seq - b.seq);

    const seen = new Set();
    for (const ev of filtered) {
      if (seen.has(ev.seq) || ev.seq <= client.lastSentSeq) continue;
      seen.add(ev.seq);

      if (ev.seq > client.lastSentSeq + 1) {
        // Gap detected between replay and buffered event; recover from DB.
        const missing = await getBallsSince(client.matchId, client.lastSentSeq, ev.seq - 1);
        for (const mBall of missing) {
          if (mBall.seq > client.lastSentSeq) {
            sendJson(client.ws, formatBallMessage(mBall));
            client.lastSentSeq = mBall.seq;
          }
        }
      }

      if (ev.seq > client.lastSentSeq) {
        sendJson(client.ws, ev);
        client.lastSentSeq = ev.seq;
      }
    }
  }

  if (client.ws.readyState === WebSocket.OPEN) {
    client.mode = 'live';
  } else {
    connectionManager.removeClient(client);
  }
}

/**
 * Delivers a live ball event to a single client with gap detection & recovery.
 */
async function deliverLiveEvent(client, event, connectionManager) {
  if (client.ws.readyState !== WebSocket.OPEN) {
    connectionManager.removeClient(client);
    return;
  }

  if (client.mode === 'synchronizing' || client.mode === 'recovering') {
    connectionManager.bufferEvent(client, event);
    return;
  }

  if (event.seq <= client.lastSentSeq) {
    return; // Deduplicate stale/duplicate event
  }

  if (event.seq > client.lastSentSeq + 1) {
    // Gap detected: pause live delivery, recover missing events from MongoDB.
    client.mode = 'recovering';
    connectionManager.bufferEvent(client, event);
    try {
      const missing = await getBallsSince(client.matchId, client.lastSentSeq, event.seq);
      for (const mBall of missing) {
        if (client.ws.readyState !== WebSocket.OPEN) break;
        if (mBall.seq > client.lastSentSeq) {
          sendJson(client.ws, formatBallMessage(mBall));
          client.lastSentSeq = mBall.seq;
        }
      }

      while (client.buffer.length > 0 && client.ws.readyState === WebSocket.OPEN) {
        const queued = client.buffer.splice(0, client.buffer.length).sort((a, b) => a.seq - b.seq);
        for (const qEv of queued) {
          if (qEv.seq > client.lastSentSeq) {
            sendJson(client.ws, qEv);
            client.lastSentSeq = qEv.seq;
          }
        }
      }
      client.mode = 'live';
    } catch (err) {
      console.error('[WS Gap Recovery Error]', err.message);
      client.mode = 'live';
    }
    return;
  }

  sendJson(client.ws, event);
  client.lastSentSeq = event.seq;
}

module.exports = {
  formatBallMessage,
  sendJson,
  synchronizeClient,
  deliverLiveEvent,
};

