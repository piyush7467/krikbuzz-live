const MAX_CLIENT_BUFFER = 500;

class ConnectionManager {
  constructor() {
    // matchId -> Set<ClientState>
    this.rooms = new Map();
  }

  addClient(matchId, ws) {
    if (!this.rooms.has(matchId)) {
      this.rooms.set(matchId, new Set());
    }
    const client = {
      ws,
      matchId,
      mode: 'synchronizing', // 'synchronizing' | 'live' | 'recovering'
      lastSentSeq: 0,
      buffer: [],
      isAlive: true,
    };
    this.rooms.get(matchId).add(client);
    return client;
  }

  removeClient(client) {
    const room = this.rooms.get(client.matchId);
    if (!room) return;
    room.delete(client);
    if (room.size === 0) {
      this.rooms.delete(client.matchId);
    }
  }

  getClients(matchId) {
    return this.rooms.get(matchId) || new Set();
  }

  getAllClients() {
    const all = [];
    for (const room of this.rooms.values()) {
      for (const client of room) {
        all.push(client);
      }
    }
    return all;
  }

  bufferEvent(client, event) {
    if (client.buffer.length >= MAX_CLIENT_BUFFER) {
      try {
        client.ws.close(1013, 'Buffer overflow; please reconnect');
      } catch (_err) {
        // ignore close error
      }
      this.removeClient(client);
      return false;
    }
    client.buffer.push(event);
    return true;
  }
}

module.exports = { ConnectionManager, MAX_CLIENT_BUFFER };

