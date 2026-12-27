# Krikbuzz Live — Architecture

## System Diagram

```mermaid
flowchart LR
  Client["React + Vite PWA\n(Vercel)"] -->|REST HTTPS /api/*| API["Express API\n(Render Web Service)"]
  Client <-->|Native WebSocket /ws?matchId&since| WSHub["ws Hub + Replay Barrier\n(Same HTTP Server)"]
  Sim["Demo Simulator\n(2.5s loop for 'demo')"] --> BallSvc["Ball Service\n(Per-match Queue + Seq)"]
  API --> BallSvc
  BallSvc -->|Persist Ball & Score| Mongo["MongoDB Atlas\n(Mongoose)"]
  BallSvc -->|Notify onBallPersisted / onInningsEnded| WSHub
  WSHub -->|Async Commentary & Innings Summary| Groq["Groq API\n(Backend-Only)"]
  API -->|Ask Match & Chat Moderation| Groq
```

## Data Model

- **User (`users`)**: `email` (unique), `passwordHash` (`bcryptjs`), `name`, `role` (`fan` | `admin`).
- **Match (`matches`)**: `matchId` (unique, includes `demo`), `teamA`, `teamB`, `teamACode`, `teamBCode`, `playingXI`, `format` (`T20` | `ODI` | `Test`), `status` (`scheduled` | `live` | `completed`), `currentInnings`, `lastSeq`, `score` (`runs`, `wickets`, `legalBalls`, `overs`, `runRate`), `inningsSummaries` (persisted 3-highlight recaps).
- **Ball (`balls`)**: `matchId`, `seq` (unique compound index `{ matchId, seq }`), `innings`, `over`, `ball`, `runs`, `batterRuns`, `extras`, `extraType`, `isLegal`, `wicket`, `dismissalType`, `batter`, `bowler`, `commentary`.
- **Prediction (`predictions`)**: `matchId`, `userId`, `innings`, `over`, `bucket` (`0-5` | `6-10` | `11+`), `pointsAwarded`, `scored` (unique index `{ matchId, userId, innings, over }`).
- **ChatMessage (`chatmessages`)**: `matchId`, `userId`, `userName`, `text`, `createdAt`.
- **Team (`teams`) & Player (`players`)**: 10 seeded international teams and authentic player squads.

## Key Architectural Trade-Offs

1. **Native `ws` vs. Socket.IO**:
   - Chose native `ws` at `/ws?matchId=<id>&since=<seq>` to satisfy the evaluator's standard WebSocket contract without proprietary framing overhead.
   - Trade-off: Implemented custom heartbeat (`ping`/`pong`), exponential backoff reconnect, and sequence replay manually.
2. **Persist-Before-Broadcast + Replay Synchronization Barrier**:
   - Every delivery is serialized in an in-memory per-match queue, assigned `seq = highestSeq + 1`, and persisted to MongoDB *before* `ws` fan-out.
   - Reconnecting clients send `?since=<lastSeq>`; the server replays `seq > since` from MongoDB while buffering any live events arriving during replay, then flushes the buffer in order so zero balls are lost or duplicated.
3. **Grounded AI Guardrails (Anti-Hallucination)**:
   - `ask.service.js` and `inningsSummary.service.js` compute all statistics strictly via MongoDB aggregations *before* calling Groq (`temperature: 0.1–0.2`), instructing the model to refuse if facts are missing and falling back deterministically if the provider times out.
4. **Single-Instance Hub vs. 100,000 Fans Scale-Out**:
   - Current Render deployment uses an in-memory `ws` `ConnectionManager` and an in-process `demo` simulator timer.
   - **What breaks first at 100,000 fans**: Single Node process memory/event-loop saturation, OS file-descriptor limits for 100k open sockets, and MongoDB read/write contention on `balls` and `predictions`. Scaling out requires **Redis Pub/Sub** across stateless WS nodes (`G1`), a distributed leader lock for the simulator, and read caching/CDN for match snapshots.

