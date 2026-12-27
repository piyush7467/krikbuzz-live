# Changelog

All notable changes to Krikbuzz Live will be documented in this file.

## [Unreleased]

### Added
- Initialized repository structure (`client/`, `server/`, `docs/`, `.agent-memory/`).
- Added public engineering documentation and architectural decision records (ADRs).
- Added `.gitignore` and `.env.example` templates for server and client.
- Initialized Express backend foundation with Helmet, CORS, JSON parsing, error handling, MongoDB connection helper, and `GET /api/health` (verified with Jest/Supertest and live MongoDB Atlas startup).
- Added `User`, `Match`, and `Ball` Mongoose models with unique email and `{ matchId, seq }` indexes.
- Implemented `POST /api/auth/signup`, `POST /api/auth/login`, bcrypt password hashing, JWT bearer auth, `requireAuth`/`requireRole` middleware, and auth rate limiting (verified with unit and MongoDB-backed integration tests).
- Implemented cricket scoring service (`score.service.js`), serialized ball persistence (`ball.service.js`), `GET /api/matches`, `GET /api/matches/:id/balls?since=<seq>`, admin-only `POST /api/matches/:id/simulate`, and persistent looping `demo` simulator (verified with unit and integration tests).
- Implemented native WebSocket `/ws?matchId=<id>&since=<seq>` with replay synchronization barrier, gap recovery, heartbeat, and bounded buffers (verified with replay ordering and 50-client concurrency tests).
- Implemented over-by-over predictions (`0-5`, `6-10`, `11+`), server-side over locking, idempotent scoring (10/3/0 points), and privacy-safe leaderboard (`GET /api/matches/:id/leaderboard`).
- Implemented Groq AI client (`groq.client.js`), asynchronous ball commentary (`commentary.service.js`), grounded Ask-the-Match (`POST /api/matches/:id/ask`), and moderated realtime Fan Chat (`GET/POST /api/matches/:id/chat`) with 5 msg / 10s rolling rate limit and HTTP 422 moderation blocking.
- Verified all 9 backend test suites (29 tests) passing.
- Built mobile-first React + Vite + Tailwind CSS frontend in `client/` using shared design tokens, editorial broadcast hierarchy, replay-aware native WebSocket state, and all 6 screens (Live Match Centre, Predictions, Leaderboard, Fan Zone, Ask AI, Auth); verified production build (`vite build`).
- Redesigned `client/` into a deep midnight navy broadcast & sports analytics UI: added deterministic `computeLiveMatchStats` (`ScoreboardHero`, `CommentaryFeed` with `Ball-by-Ball`/`Scorecard` tabs and `Load older deliveries`, `MatchSidebar`), sticky desktop/mobile navigation, and updated `Predictions`, `Leaderboard`, `Fan Zone`, `Ask AI`, and `Auth` views (`vite build` passed in `4.13s`).

