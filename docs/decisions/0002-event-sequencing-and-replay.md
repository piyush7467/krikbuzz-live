# ADR 0002: Event Sequencing and Replay Synchronization Barrier

## Context
A naive replay (read DB, send, then subscribe to live events) risks either missing events committed between the DB read and subscription, or delivering a live event before an older replayed event.

## Decision
1. Allocate strictly increasing `seq` per match and persist balls to MongoDB before broadcasting.
2. On WebSocket connect with `since`, register the socket in `synchronizing` state and capture high-water mark `H`.
3. Buffer live broadcasts during replay, send persisted balls `since < seq <= H` ascending, then drain buffered events `seq > H` ascending and deduplicated before switching to `live` mode.

## Consequences
- Guarantees zero gaps and strictly ordered delivery on reconnect.
- Single-instance in-memory fan-out is sufficient for the initial deployment; multi-instance scale-out will require Redis Pub/Sub.

