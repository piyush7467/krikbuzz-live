# Product Requirements

## Core Features

1. **Live Match Centre (`demo` match)**:
   - Always-live demo match (`matchId: "demo"`) emitting >= 1 delivery every 3 seconds and looping continuously.
   - Displays teams, innings, runs, wickets, overs (`X.Y`), run rate, recent balls, commentary, and live connection state (`Live`, `Reconnecting`, `Offline`).
2. **Authentication & Authorization**:
   - `POST /api/auth/signup` and `POST /api/auth/login` returning JWT + safe user object.
   - Public signup always assigns `role: "fan"`. Admin role is provisioned securely server-side.
3. **Over Predictions & Leaderboard**:
   - Fans predict the next over's run bucket (`0-5`, `6-10`, `11+`).
   - One prediction per fan per match/innings/over, locked at the start of the target over.
   - Scoring: Exact = 10 pts, Adjacent = 3 pts, Otherwise = 0 pts.
   - Per-match leaderboard exposing rank, display name, and points (no emails).
4. **Moderated Fan Chat**:
   - Per-match realtime chat, rate-limited to 5 messages per user per rolling 10 seconds.
   - AI-moderated before persistence/broadcast; blocked messages return HTTP `422`.
5. **Ask the Match (Grounded AI)**:
   - `POST /api/matches/:id/ask` computes statistics deterministically in backend code and uses Groq only to phrase verified facts. Refuses unsupported questions.

