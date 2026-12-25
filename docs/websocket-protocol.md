# WebSocket Protocol

## Endpoint
`ws://<host>/ws?matchId=<id>&since=<seq>` (`wss://` in production)

## Message Types

### Ball Event
```json
{
  "type": "ball",
  "matchId": "demo",
  "seq": 101,
  "innings": 1,
  "over": 12,
  "ball": 3,
  "runs": 4,
  "isLegal": true,
  "wicket": false
}
```

### Synchronization Barrier (Replay)
1. Validate `matchId` and `since` (non-negative integer, default `0`).
2. Register socket in `synchronizing` state.
3. Capture high-water mark `H` (latest committed `seq` for `matchId`).
4. Buffer incoming live events for this socket while synchronizing.
5. Query and send persisted events `since < seq <= H` in ascending order.
6. Drain buffered events with `seq > H`, sorted ascending and deduplicated.
7. Transition socket to `live` mode.
8. Detect any sequence gap and recover from MongoDB before resuming live delivery.

