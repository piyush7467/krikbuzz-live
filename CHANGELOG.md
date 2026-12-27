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
- Added MongoDB `Team` & `Player` models with 10 seeded international squads (`IND`, `AUS`, `ENG`, `PAK`, `SA`, `NZ`, `SL`, `BAN`, `AFG`, `WI`), additive `/api/teams` & `/api/matches/:id/squads` endpoints, and Playing XI validation/rotation in `demoSimulator` without altering existing REST/WS/scoring contracts.
- Upgraded UI to Broadcast Arena + Tactical Analytics Desk hybrid: cardless Commentary, Scorecard, Stats (Manhattan over-by-over SVG chart & scoring breakdown), Squads, Match Pulse sidebar (with integrated Predictions, Ask AI, and Admin Simulator Setup). Verified all 10 Jest suites (32 tests) and `vite build` passing.
- Transformed the entire website to a cohesive **Premium Light Theme** using a single centralized `client/src/styles/theme.css` (`#F7F8F2` warm ivory, `#FFFFFF` white, `#EFF3EA` soft sage, `#176B45` deep forest green, `#24342B` charcoal green), rebuilt all reusable UI primitives (`Button`, `Input`, `Select`, `Tabs`, `Badge`, `Card`, `Alert`, `ScoreIndicator`, `TeamCrest`), and redesigned every route (`Live`, `Predictions`, `Leaderboard`, `Fan Zone`, `Ask AI`, `Auth`, `Admin Simulator`). Verified 0 dark-mode leftovers and passing `vite build`.
- Redesigned `/ask` into **Krikbuzz AI** workspace: 70/30 desktop split (`AIWelcome` with editorial cricket pitch image, categorized `SuggestedQuestions`, formatted `ChatMessage` with copy/retry/refusal explanation/follow-ups, `AIResponseLoader`, multi-line `ChatComposer`, and real-time `MatchContextPanel`). Verified `vite build` passing.
- Redesigned `/chat` into **Krikbuzz Fan Lounge**: 3-column desktop layout (20% channels sidebar, 55% live chat workspace, 25% Live Match / Guidelines / Topic Shortcuts), `FanZoneHeader` with stadium visual & crowd silhouette, `ChatEmptyState` with clickable conversation starters, sticky 500-char multiline `ChatComposer` with Enter-to-send, and collapsible mobile match summary. Verified `vite build` passing.
- Redesigned `/leaderboard` into a cricket prediction competition hub: `LeaderboardHero` with championship trophy photograph, 75/25 desktop split, Gold/Silver/Bronze `LeaderboardPodium` (with open podium slots when fewer than 3 users exist), `LeaderboardTable` highlighting the signed-in user, `PersonalPerformance` computed from `/predictions/me`, and `LeaderboardSidebar` (Live Match, Scoring Rules, Predict Now CTA). Verified `vite build` passing.
- Redesigned `/predictions` into **Prediction Arena**: `PredictionsHero` with stadium visual, 65/35 desktop split, `LiveMatchBanner`, `PredictOverWorkspace` with 3 radio-style bucket cards (`0-5`, `6-10`, `11+`), `PredictionHistoryPanel` (`Pending`, `Correct`, `Incorrect`), `ScoringRulesCard`, and `LeaderboardPromoCard` (*Boost Your Rank!*). Verified `vite build` passing (`6.73s`).

