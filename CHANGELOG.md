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

