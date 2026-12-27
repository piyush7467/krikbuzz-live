# Krikbuzz Live

A real-time, mobile-first cricket match centre with live WebSocket score updates, sequence-ordered reconnect replay, over-by-over predictions, a live leaderboard, AI-moderated fan chat, grounded match Q&A, and AI innings summaries.

- **Live Frontend (Vercel):** https://krikbuzz-live-two-henna.vercel.app/
- **Live Backend (Render):** https://krikbuzz-live-7wlc.onrender.com (Health: `/api/health`)

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS (`client/`)
- **Backend:** Node.js, Express (`server/`)
- **Database:** MongoDB Atlas, Mongoose
- **Realtime:** Native WebSocket (`ws`) at `/ws?matchId=<id>&since=<seq>`
- **Auth:** JWT (`jsonwebtoken`) + `bcryptjs`
- **AI:** Groq API (`openai/gpt-oss-120b`, backend-only)
- **Testing:** Jest, Supertest, `ws` integration & concurrency tests
- **Deployment:** Render (Backend Web Service) + Vercel (Frontend) + MongoDB Atlas

## Setup & `.env.example`

### 1. Backend (`server/`)
1. Copy `server/.env.example` to `server/.env` and fill in `MONGO_URI`, `JWT_SECRET`, and `GROQ_API_KEY`.
2. Install dependencies and start:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. Verify health: `GET http://localhost:5000/api/health` -> `{ "status": "ok" }`
4. Run tests: `npm test` (13 suites, 37 tests).

### 2. Frontend (`client/`)
1. Copy `client/.env.example` to `client/.env` (`VITE_API_BASE_URL=http://localhost:5000/api`, `VITE_WS_BASE_URL=ws://localhost:5000/ws`).
2. Install dependencies and start:
   ```bash
   cd client
   npm install
   npm run dev
   ```
3. Production build: `npm run build`.

## Test Logins & Roles

- **Demo Guest Fan (pre-seeded on startup):**
  - Email: `guest@krikbuzz.live`
  - Password: `GuestUser123!`
  - Also available via the **Sign in as Guest Fan** button on `/auth`.
- **Fan account (self-signup):** Sign up at `/auth` (`POST /api/auth/signup`). Public signup always assigns role `fan` (server-enforced).
- **Admin account:** Admin privileges (`POST /api/matches/:id/simulate`, `/admin/matches`) require `role: "admin"` on the `User` document in MongoDB (no hardcoded admin credentials are committed in the repository).

## Feature Status

| Requirement | Status | Implementation |
|---|---|---|
| **M1** Auth & roles (`fan` / `admin`) | Complete | `POST /api/auth/signup`, `POST /api/auth/login`, `requireAuth` / `requireRole` |
| **M2** Live feed & `demo` simulator (`<3s`) | Complete | `demoSimulator.js` (2.5s loop), `Ball` `seq` index, legal-ball overs & run rate |
| **M3** Realtime WS + reconnect replay | Complete | `/ws?matchId=<id>&since=<seq>`, replay barrier, 50-client test (`7ms` fan-out) |
| **M4** Over predictions & leaderboard | Complete | `0-5`, `6-10`, `11+` buckets, over locking, `10`/`3`/`0` scoring, leaderboard |
| **M5** Moderated realtime fan chat | Complete | 5 msg / 10s rate limit, Groq moderation blocking abuse with HTTP `422` |
| **M6** Grounded AI commentary & Ask AI | Complete | Async 1-line ball commentary + MongoDB-grounded `POST /api/matches/:id/ask` |
| **M7** Mobile-first UI & accessibility | Complete | Responsive `360px`–`1440px` light theme, loading/empty/error states, ARIA/focus |
| **G1** Multi-instance Redis pub/sub | Pending | Documented in `ARCHITECTURE.md` (single-instance `ws` hub used for Render deploy) |
| **G2** AI innings summary (3 highlights) | Complete | `inningsSummary.service.js`, persisted on `Match`, broadcast via `/ws` |
| **Bonus** Wicket push, PWA offline, Voice Ask | Complete | `WicketAlertToggle`, `sw.js` + `manifest.webmanifest`, `SpeechRecognition` mic |

## AI Usage Log

- **Runtime Product AI (Groq API, backend-only):**
  - Asynchronous ball-by-ball commentary (`server/src/modules/ai/commentary.service.js`).
  - Chat abuse moderation returning HTTP `422` (`server/src/modules/chat/chat.service.js`).
  - Grounded "Ask the match" Q&A using pre-computed MongoDB aggregations (`server/src/modules/ai/ask.service.js`).
  - Innings-end 3-highlight recap with deterministic fallback (`server/src/modules/ai/inningsSummary.service.js`).
- **Development Assistance:** Built and audited with Antigravity AI coding assistant (architecture planning, UI/UX refinement, deployment configs, and test verification).

## Documentation

- [Architecture](ARCHITECTURE.md)
- [API Contract](docs/api-contract.md)
- [WebSocket Protocol](docs/websocket-protocol.md)
- [Database Schema](docs/database-schema.md)
- [Deployment](docs/deployment.md)
