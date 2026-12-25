# Security

- **Passwords**: Hashed with `bcryptjs`. Never logged or returned in API responses.
- **JWT**: Signed with `JWT_SECRET` (startup fails in production if missing), verified on protected routes. Minimal claims (`sub`, `role`). User ID and role are always derived from the verified token, never the request body.
- **Roles**: Public signup always sets `role: "fan"`. Admin endpoints (e.g. `POST /api/matches/:id/simulate`) enforce `role === "admin"` on the server.
- **Input Validation & NoSQL Injection**: Validate all body, path, and query parameters with strict primitive type checks.
- **HTTP Hardening**: Helmet security headers, strict CORS allowlist (`CLIENT_URL`), request body size limits, and rate limiting on auth, chat, and Ask-the-Match.
- **XSS Prevention**: Escape all user-generated chat and AI outputs in the frontend; never render raw HTML.
- **Secrets**: `.env` is gitignored; `.env.example` contains only placeholder keys. Groq API key and MongoDB URI are backend-only.

