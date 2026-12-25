# Testing Strategy

- **Unit Tests (`server/tests/unit/`)**:
  - Cricket scoring rules (legal balls, wides, no-balls, byes, leg-byes, overs `X.Y`, run rate, zero-ball safety).
  - Prediction bucket validation, over-locking, and scoring (10/3/0 points).
- **Integration Tests (`server/tests/integration/`)**:
  - `GET /api/health` exact `{ status: "ok" }` response.
  - Auth signup/login, password hashing, role enforcement, invalid credentials.
  - Match list, ball history `since` filtering, unique `{ matchId, seq }` index.
  - Predictions uniqueness & locking, chat rate limit & HTTP 422 moderation, Ask-the-Match grounding & timeout handling.
- **WebSocket Tests (`server/tests/websocket/`)**:
  - Standard `ws` client compatibility at `/ws?matchId=demo&since=<seq>`.
  - Replay synchronization barrier ordering when live events arrive during replay.
  - 50 concurrent WebSocket clients and measured publish-to-send latency.

