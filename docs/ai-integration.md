# AI Integration (Groq)

Groq is called exclusively from the backend with a configured timeout (`GROQ_TIMEOUT_MS`, default 8000ms).

1. **Asynchronous Ball Commentary**:
   - Triggered after a ball is persisted and broadcast.
   - Uses `matchId + seq` as an idempotency key.
   - Input is restricted to verified ball and match context.
   - Provider errors or timeouts are logged and never block or delay the live ball feed.
2. **Chat Moderation**:
   - Runs before persisting or broadcasting a chat message.
   - Blocked content returns HTTP `422`.
   - Rate limiting (5 messages / 10s per user) is enforced independently before moderation.
   - Conservative fallback if Groq is unavailable (do not silently broadcast unmoderated content when moderation is mandatory).
3. **Ask the Match**:
   - Deterministic backend code queries MongoDB and computes statistics.
   - Groq only phrases the verified facts; it cannot execute queries or invent missing data.
   - Questions outside stored match data are refused explicitly.

