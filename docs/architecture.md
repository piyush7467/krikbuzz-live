# Architecture Overview

## System Components

1. **Client (`client/`)**: React + Vite + Tailwind CSS SPA. Fetches initial state via REST and subscribes to live match events via native WebSocket (`/ws`).
2. **Backend (`server/`)**: Node.js + Express HTTP server sharing its port with a `ws` WebSocketServer.
3. **Database**: MongoDB Atlas via Mongoose. Authoritative store for users, matches, balls, predictions, and chat messages.
4. **Demo Simulator**: In-process loop for match `demo` generating at least one delivery every 3 seconds, persisting before broadcasting.
5. **AI Service (Groq)**: Backend-only integration for asynchronous ball commentary, chat moderation, and grounded Ask-the-Match phrasing.

## Data Flow for a Delivery

1. Simulator (or admin trigger) creates a delivery event.
2. Ball service validates/normalizes the delivery and allocates the next strictly increasing `seq` for the match.
3. Ball and updated match score are persisted to MongoDB.
4. WebSocket hub broadcasts `{ type: "ball", ... }` to connected subscribers.
5. Asynchronous AI job generates 1-line commentary using `matchId + seq` as an idempotency key, persists it, and broadcasts a commentary update without blocking the live feed.

## Single-Instance vs Scale-Out

The initial deployment runs on a single Render Web Service instance, where in-memory WebSocket fan-out and a single-process simulator timer are sufficient. Scaling to multiple instances requires Redis Pub/Sub for cross-instance WebSocket fan-out and a distributed leader lock for the demo simulator.

