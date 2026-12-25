# ADR 0001: Native WebSocket (`ws`) over Socket.IO

## Context
The evaluator connects using a standard WebSocket client to `/ws?matchId=<id>&since=<seq>`. Socket.IO uses a custom handshake and framing protocol that is not wire-compatible with standard WebSocket clients.

## Decision
Use the `ws` library on the Node.js HTTP server and the browser's native `WebSocket` API on the frontend.

## Consequences
- Full wire compatibility with standard WebSocket clients and evaluators.
- We implement heartbeat (ping/pong), bounded per-client buffers, and reconnection/replay explicitly in `server/src/realtime/`.

