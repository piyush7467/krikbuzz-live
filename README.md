# Krikbuzz Live

A real-time, mobile-first cricket match centre with AI-powered ball commentary, grounded match Q&A, over-by-over predictions, a live leaderboard, and moderated fan chat.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas, Mongoose
- **Realtime:** Native WebSocket (`ws`) at `/ws?matchId=<id>&since=<seq>`
- **Auth:** JWT (`jsonwebtoken`) + `bcryptjs`
- **AI:** Groq API (backend-only)
- **Testing:** Jest, Supertest, `ws` integration tests
- **Deployment:** Render (Web Service + Static Site) & MongoDB Atlas

## Repository Structure

- `client/` — React + Vite frontend
- `server/` — Node.js + Express + `ws` backend
- `docs/` — Architecture, API, WebSocket, security, AI, and deployment documentation

## Local Development (Backend)

1. Copy `server/.env.example` to `server/.env` and fill in values.
2. Install dependencies: `cd server && npm install`
3. Start development server: `npm run dev`
4. Verify health: `GET http://localhost:5000/api/health` -> `{ "status": "ok" }`

## Documentation

- [Architecture](docs/architecture.md)
- [Product Requirements](docs/product-requirements.md)
- [API Contract](docs/api-contract.md)
- [WebSocket Protocol](docs/websocket-protocol.md)
- [Database Schema](docs/database-schema.md)
- [Security](docs/security.md)
- [AI Integration](docs/ai-integration.md)
- [UI/UX Guidelines](docs/ui-ux-guidelines.md)
- [Design System](docs/design-system.md)
- [Testing Strategy](docs/testing-strategy.md)
- [Deployment](docs/deployment.md)

