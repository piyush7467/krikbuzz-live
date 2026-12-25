# API Contract

All endpoints are prefixed with `/api`. Responses are JSON.

## Health
- `GET /api/health` -> `200 OK` `{ "status": "ok" }`

## Auth
- `POST /api/auth/signup` — Body: `{ email, password, name }` -> `201 Created` `{ token, user: { id, name, email, role: "fan" } }`
- `POST /api/auth/login` — Body: `{ email, password }` -> `200 OK` `{ token, user: { id, name, email, role } }`

## Matches & Balls
- `GET /api/matches` — Returns available matches including `demo`.
- `GET /api/matches/:id/balls?since=<seq>` — Returns `{ balls: [...] }` with `seq > since` sorted ascending.

## Predictions & Leaderboard
- `POST /api/matches/:id/predictions` (Auth required) — Body: `{ innings, over, bucket }` (`"0-5" | "6-10" | "11+"`).
- `GET /api/matches/:id/leaderboard` — Returns ranked users and points without emails.

## Fan Chat
- `POST /api/matches/:id/chat` (Auth required) — Body: `{ text }`. Returns `422` if blocked by moderation, `429` if rate-limited.

## Ask the Match
- `POST /api/matches/:id/ask` — Body: `{ question }` -> `{ answer }`.

## Admin
- `POST /api/matches/:id/simulate` (Admin only) — Controls simulation.

