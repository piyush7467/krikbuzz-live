# API Contract

All endpoints are prefixed with `/api`. Responses are JSON.

## Health
- `GET /api/health` -> `200 OK` `{ "status": "ok" }`

## Auth
- `POST /api/auth/signup` — Body: `{ email, password, name }` -> `201 Created` `{ token, user: { id, name, email, role: "fan" } }`
- `POST /api/auth/login` — Body: `{ email, password }` -> `200 OK` `{ token, user: { id, name, email, role } }`

## Matches, Teams & Balls
- `GET /api/matches` — Returns available matches including `demo`. Optional filters: `?status=LIVE|UPCOMING|COMPLETED`, `?format=T20|ODI|Test`, `?team=<code>`, `?search=<text>`.
- `GET /api/matches/:id` — Returns `{ match }`.
- `GET /api/matches/:id/balls?since=<seq>` — Returns `{ balls: [...] }` with `seq > since` sorted ascending.
- `GET /api/matches/:id/squads` — Returns `{ matchId, teamA, teamB, teamAPlayers, teamBPlayers }`.
- `GET /api/teams` & `GET /api/teams/:code/players` — Returns seeded international teams and squad players.

## Predictions & Leaderboard
- `POST /api/matches/:id/predictions` (Auth required) — Body: `{ innings, over, bucket }` (`"0-5" | "6-10" | "11+"`).
- `GET /api/matches/:id/leaderboard` — Returns ranked users and points without emails.

## Fan Chat
- `POST /api/matches/:id/chat` (Auth required) — Body: `{ text }`. Returns `422` if blocked by moderation, `429` if rate-limited.

## Ask the Match
- `POST /api/matches/:id/ask` — Body: `{ question }` -> `{ answer }`.

## Admin
- `POST /api/matches` (Admin only) — Create a fixture with validated teams, Playing XI, format, venue, and schedule.
- `PATCH /api/matches/:id` (Admin only) — Edit fixture details, Playing XI, or status.
- `POST /api/matches/:id/complete` (Admin only) — Mark match `completed` with optional `winner` and `result`.
- `POST /api/matches/:id/simulate` (Admin only) — Controls simulation (`step`, `start`, `stop`, `configure`).

