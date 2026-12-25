# Krikbuzz Live --- Project Blueprint for Antigravity

**Project type:** Full-stack real-time cricket match centre with AI\
**Time budget:** 3 days\
**Chosen stack:** MERN (React + Node.js + Express + MongoDB)\
**AI provider:** Groq\
**Deployment target:** Render\
**Primary demo match:** `demo`

------------------------------------------------------------------------

## 1. Mission and product goal

Build **Krikbuzz Live**, a polished, mobile-first cricket match centre
that fans can keep open throughout a live match.

The application must provide:

-   Live scoreboard with runs, wickets, overs and run rate.
-   Ball-by-ball feed with persistent, strictly increasing sequence
    numbers.
-   Real-time delivery updates to all connected fans.
-   Reliable reconnect and replay: a client supplies its last processed
    sequence and receives every missed ball in order before continuing
    with live events.
-   Fan predictions for the next over's total-runs bucket.
-   Prediction scoring and a live leaderboard.
-   Per-match fan chat with rate limiting and AI moderation.
-   One-line AI commentary for every ball, generated asynchronously.
-   "Ask the match" answers grounded in stored match data, without
    invented statistics.
-   An always-live demo match with ID `demo`, generating at least one
    delivery every 3 seconds and looping indefinitely.
-   Secure authentication and server-enforced `fan` and `admin` roles.

The evaluator may connect 50 clients to the deployed application and
check delivery latency, replay, API contracts, scoring, moderation and
AI grounding. Correctness and reliability take priority over decorative
features.

## 2. Non-negotiable implementation rules for Antigravity

1.  Implement the required API and WebSocket contracts exactly. Do not
    rename routes, fields, query parameters or response keys.
2.  Do not fake success responses or use hardcoded frontend match data.
    The UI must fetch data from the backend.
3.  Do not generate a ball only in the browser. The backend simulator is
    the single source of truth.
4.  Persist every delivery before publishing it to clients.
5.  Sequence numbers must be strictly increasing per match and must
    never be reused.
6.  A reconnecting client must receive all missed deliveries in order,
    with no gap and no live event overtaking replay.
7.  AI must never block ball persistence, scoreboard updates or live
    broadcast.
8.  Never trust user IDs, roles, scores, prediction ownership or match
    state supplied by the browser. Derive identity from the verified
    bearer token and validate all business rules on the server.
9.  Use environment variables for secrets and provider keys. Never
    commit secrets.
10. Implement meaningful loading, empty, error, offline and reconnecting
    states.
11. Add tests for critical rules, not only happy paths.
12. Keep code modular, readable and documented. Avoid giant controllers
    and duplicated business logic.
13. Do not add unnecessary services or infrastructure that cannot be
    tested within the three-day deadline.
14. If a requirement cannot be completed, report it honestly in the
    README; do not claim it works.
15. Do not make breaking changes to required contracts without
    explicitly documenting and testing them.

------------------------------------------------------------------------

## 3. Chosen technology stack

  -----------------------------------------------------------------------
  Layer                   Choice                  Notes
  ----------------------- ----------------------- -----------------------
  Frontend                React + Vite            Mobile-first
                                                  single-page application

  Styling                 Tailwind CSS            Consistent design
                                                  tokens and responsive
                                                  layouts

  Routing                 React Router            Public, authenticated
                                                  and admin routes

  Server state            TanStack Query or a     Avoid duplicate sources
                          consistent Redux        of truth
                          Toolkit approach        

  Backend                 Node.js + Express       REST API

  Database                MongoDB Atlas          Persistent users,
                                                  matches, balls,
                                                  predictions and chat

  Realtime                Native WebSocket using  Required `/ws` endpoint
                          `ws`                    compatibility

  Authentication          JWT + bcryptjs          Bearer-token
                                                  authentication

  Validation              Zod or                  Validate all external
                          express-validator       input

  Security                Helmet, CORS allowlist, Secure API defaults
                          rate limits             

  AI                      Groq API                Commentary, Q&A
                                                  language generation and
                                                  moderation assistance

  Testing                 Jest + Supertest;       Contract and
                          WebSocket integration   concurrency testing
                          tests                   

  Deployment              Render +                 Backend and frontend
                          Vercel                   services; managed
                                                  MongoDB Atlas
  -----------------------------------------------------------------------

### WebSocket compatibility decision

Use the `ws` package and the browser's native `WebSocket` API for the
required endpoint:

`/ws?matchId=<id>&since=<seq>`

Do not expose only a Socket.IO endpoint. Socket.IO is not
wire-compatible with a standard WebSocket evaluator client.

------------------------------------------------------------------------

## 4. High-level architecture

``` text
React + Vite client
  |
  | HTTPS REST API (Authorization: Bearer <token>)
  | WSS /ws?matchId=demo&since=<lastSeq>
  v
Node.js + Express application
  |
  +-- Authentication and role middleware
  +-- Match and ball REST APIs
  +-- Prediction service
  +-- Chat and moderation service
  +-- Ask-the-match service
  +-- WebSocket hub (ws)
  +-- Demo ball simulator
  |
  +---- MongoDB Atlas
  |       +-- users
  |       +-- matches
  |       +-- balls
  |       +-- predictions
  |       +-- chats
  |       +-- commentary (or commentary field on ball)
  |
  +---- Groq API (asynchronous jobs)
          +-- ball commentary
          +-- chat moderation assistance
          +-- grounded answer wording
```

### Core data flow for a delivery

1.  Simulator creates a delivery event.
2.  Backend validates and normalizes the delivery.
3.  Backend assigns the next sequence number for the match.
4.  Persist the delivery and update the authoritative match score
    atomically where possible.
5.  Publish the persisted ball event to connected clients.
6.  Enqueue AI commentary asynchronously.
7.  Save commentary when available and publish a separate commentary
    event if the client supports it.

The live event must not wait for Groq. A Groq timeout, rate limit or
outage must not stop the match.

### Source of truth

MongoDB is authoritative for match events and persisted state. The
frontend may optimistically show UI-only states such as a selected
prediction bucket, but it must not invent scores or ball events.

------------------------------------------------------------------------

## 5. Required API contract

All routes must use the `/api` prefix where specified. Return JSON and
appropriate HTTP status codes.

### Health

`GET /api/health`

Required response:

``` json
{ "status": "ok" }
```

Health should indicate that the process is running. If adding a deeper
readiness endpoint, do not change this required response.

### Authentication

`POST /api/auth/signup`

Request:

``` json
{
  "email": "fan@example.com",
  "password": "a-strong-password",
  "name": "Cricket Fan"
}
```

`POST /api/auth/login`

Request:

``` json
{
  "email": "fan@example.com",
  "password": "a-strong-password"
}
```

Both successful routes return:

``` json
{
  "token": "<jwt>",
  "user": {
    "id": "<user-id>",
    "name": "Cricket Fan",
    "email": "fan@example.com",
    "role": "fan"
  }
}
```

Rules:

-   Signup always creates a `fan`. Never allow public signup to select
    `admin`.
-   Admin creation must be a secure, documented bootstrap process using
    a one-time script or protected environment-controlled process.
-   Hash passwords with bcrypt; never store or return plaintext
    passwords.
-   Normalize email (trim and lowercase) and enforce a unique index.
-   Login errors must not reveal whether an email exists.
-   JWT must include a stable subject/user ID and role, have an expiry,
    and be verified server-side.
-   Protect authenticated routes with `Authorization: Bearer <token>`.
-   Never trust a role or user ID in request JSON.

### Matches

`GET /api/matches`

Return available matches, including `demo`, with enough score and status
data to render the match list.

### Ball history

`GET /api/matches/:id/balls?since=<seq>`

Required response:

``` json
{
  "balls": [
    {
      "matchId": "demo",
      "seq": 1,
      "innings": 1,
      "over": 0,
      "ball": 1,
      "runs": 1,
      "isLegal": true,
      "wicket": false
    }
  ]
}
```

Rules:

-   Return every persisted ball with `seq > since`.
-   Sort ascending by `seq`.
-   Validate `since` as a non-negative integer; default to 0 if omitted.
-   Use pagination internally if necessary, but the API behavior must
    not silently omit events. If pagination is introduced, document the
    continuation contract and ensure evaluator expectations are met.
-   Add an index on `{ matchId: 1, seq: 1 }`.

### Predictions

`POST /api/matches/:id/predictions`

Request:

``` json
{
  "innings": 1,
  "over": 12,
  "bucket": "6-10"
}
```

Allowed bucket values: `"0-5"`, `"6-10"`, `"11+"`.

Rules:

-   Require authenticated fan.
-   One prediction per user, match, innings and over.
-   A prediction must be submitted before the target over begins.
-   Once the over starts, lock predictions.
-   Enforce one prediction with a unique compound database index, not
    only a frontend check.
-   Reject invalid buckets and invalid innings/over values.
-   Return a clear conflict response when locked or already submitted.

### Leaderboard

`GET /api/matches/:id/leaderboard`

Return ranked users and points. Define deterministic tie-breaking (for
example, points descending, then earliest achievement time or stable
user ID). Do not expose private email addresses.

Scoring:

-   Exact bucket: 10 points.
-   Adjacent bucket: 3 points.
-   Otherwise: 0 points.

Bucket adjacency order: `0-5`, `6-10`, `11+`. The `11+` bucket has only
one adjacent bucket.

### Fan chat

`POST /api/matches/:id/chat`

Request:

``` json
{
  "text": "Great shot!"
}
```

Rules:

-   Require authenticated user.
-   Trim text, reject empty content and enforce a reasonable maximum
    length (for example, 500 characters).
-   Limit each user to 5 messages per rolling 10-second window per
    match.
-   Enforce the limit on the server.
-   Run moderation before saving or broadcasting.
-   If moderation blocks content, return HTTP `422`.
-   Persist accepted messages and broadcast them to clients in the same
    match.
-   Escape/render user content safely in the frontend; never render chat
    as raw HTML.

### Ask the match

`POST /api/matches/:id/ask`

Request:

``` json
{
  "question": "Who is the top scorer?"
}
```

Required successful response:

``` json
{
  "answer": "..."
}
```

Rules:

-   Require a valid question length and apply rate limits.
-   Retrieve facts from stored match data first.
-   Compute statistics deterministically in application/database code.
-   Give the AI only verified facts needed to phrase the answer.
-   If the data cannot answer the question, say that the available match
    data cannot answer it.
-   Never ask the model to guess missing scores, player names or
    statistics.
-   Do not treat model-generated claims as verified facts.

### Admin simulation endpoint

`POST /api/matches/:id/simulate`

Rules:

-   Admin role required and checked on the server.
-   Do not expose an unauthenticated way to create arbitrary deliveries.
-   Validate simulator controls and prevent duplicate simulator
    instances.
-   The public always-live `demo` simulator should start automatically
    on server startup, guarded so only one local simulator runs in that
    process.

------------------------------------------------------------------------

## 6. WebSocket contract and replay correctness

Required endpoint:

`ws://localhost:5000/ws?matchId=demo&since=0`

Production must use `wss://`.

Each ball message must be JSON and contain:

``` json
{
  "type": "ball",
  "matchId": "demo",
  "seq": 101,
  "innings": 1,
  "over": 12,
  "ball": 3,
  "runs": 4,
  "isLegal": true,
  "wicket": false
}
```

### Replay algorithm --- do not implement a naive replay

A race condition can cause a new live ball to arrive before an older
replay ball. Prevent it with a synchronization barrier:

1.  Validate the match ID and `since` value.
2.  Register the socket as a subscriber in a synchronizing state.
3.  Capture a replay high-water mark `H` (the latest committed
    sequence).
4.  Buffer live events for that socket while synchronizing.
5.  Read and send all persisted events where `since < seq <= H`, sorted
    ascending.
6.  Drain buffered events with `seq > H`, sorted ascending,
    deduplicating by sequence.
7.  Switch the socket to live mode.
8.  For each later event, send only the next expected sequence. If a gap
    is detected, pause live delivery and recover missing events from
    storage.

Important details:

-   A ball is broadcast only after persistence succeeds.
-   Use a per-match serialized event/sequence operation so concurrent
    writers cannot allocate duplicate or out-of-order sequence numbers.
-   Avoid relying on an in-memory counter as the only sequence source;
    it resets after restart.
-   Keep the client's last processed `seq` and ignore duplicates.
-   Reconnect with that last processed sequence.
-   Handle malformed query parameters and unknown match IDs.
-   Set heartbeat/ping-pong and clean up dead connections.
-   Bound per-client buffers and disconnect or recover slow consumers
    rather than allowing unbounded memory growth.
-   Do not log bearer tokens or sensitive query data.

### Multi-instance note

A single Render instance can support the initial mandatory
implementation. In-memory WebSocket clients and simulator timers do not
coordinate across multiple instances. If scaling to multiple instances,
add Redis Pub/Sub (or a durable event broker) and ensure exactly one
simulator leader per match. Document this limitation rather than
pretending in-memory fan-out is horizontally scaled.

------------------------------------------------------------------------

## 7. Cricket scoring rules

Implement scoring in a dedicated, tested service. Do not calculate score
independently in several controllers.

Minimum delivery fields:

-   `matchId`
-   `seq`
-   `innings`
-   `over` (zero-based over index, unless API documentation explicitly
    chooses otherwise)
-   `ball` (legal-ball position or delivery index; define and document
    consistently)
-   `runs` (runs added to the team total for this delivery, including
    extras if represented that way)
-   `batterRuns`
-   `extras`
-   `extraType` (`wide`, `no-ball`, `bye`, `leg-bye`, or null)
-   `isLegal`
-   `wicket`
-   `dismissalType` (optional)
-   `batterId` / `batterName`
-   `bowlerId` / `bowlerName`
-   `createdAt`

Rules:

-   Legal balls increment the legal-ball count.
-   Wides and no-balls do not increment legal-ball count.
-   Byes and leg-byes are normally legal deliveries unless another rule
    applies.
-   A wicket does not automatically mean every dismissal is a batter-out
    dismissal; model dismissal type if needed.
-   Team total includes applicable batter runs and extras.
-   Overs display as `completedOvers.remainingLegalBalls`, e.g. `12.3`.
-   Run rate = total runs / (legal balls / 6). If legal balls are zero,
    show a safe zero/placeholder state.
-   Do not increment the over just because a delivery event occurred.
-   Keep innings and over boundaries explicit.
-   Simulator should produce a varied but internally consistent mix of
    dots, singles, boundaries, wickets, wides and no-balls.

For this demo, use a clearly labelled fictional/simulated match. Do not
imply that generated scores are real-world live cricket data.

------------------------------------------------------------------------

## 8. MongoDB data model and indexes

### User

Suggested fields:

``` text
name
email (normalized, unique)
passwordHash
role: fan | admin
createdAt
updatedAt
```

Never store passwords or JWTs in plaintext.

### Match

Suggested fields:

``` text
matchId (unique string; demo for demo match)
title
teamA
teamB
status
currentInnings
runs
wickets
legalBalls
nextSeq
batting/bowling state as needed
createdAt
updatedAt
```

Store or derive score carefully. If score is stored for fast reads,
update it atomically with the ball event and periodically verify it
against the event history.

### Ball

Suggested fields listed in the scoring section.

Required index:

``` javascript
{ matchId: 1, seq: 1 } // unique
```

Additional useful index:

``` javascript
{ matchId: 1, innings: 1, over: 1 }
```

### Prediction

Suggested fields:

``` text
matchId
userId
innings
over
bucket
points
status: pending | scored
createdAt
scoredAt
```

Required unique index:

``` javascript
{ matchId: 1, userId: 1, innings: 1, over: 1 } // unique
```

### Chat

Suggested fields:

``` text
matchId
userId
displayNameSnapshot
text
createdAt
moderationStatus
```

Useful index:

``` javascript
{ matchId: 1, createdAt: -1 }
```

### Atomicity

Where supported by the MongoDB deployment, use a transaction for
inserting a ball and updating match score/sequence. MongoDB transactions
require a replica-set or sharded deployment. If the chosen Atlas
tier/configuration does not support the intended transaction behavior,
use a carefully designed idempotent event-first workflow and
reconciliation. Never publish an event before it is durably stored.

------------------------------------------------------------------------

## 9. Authentication, authorization and security requirements

### Password and account security

-   Hash passwords using bcrypt with a sensible work factor.
-   Enforce a minimum password length (at least 8; prefer 12 where
    practical) and a reasonable maximum to avoid denial-of-service
    input.
-   Normalize email before lookup and uniqueness checks.
-   Never return `passwordHash`.
-   Use generic login failure messages.
-   Rate-limit signup and login by IP and account identifier.
-   Do not log passwords, tokens or authorization headers.

### JWT

-   Use a strong secret from environment configuration; fail startup if
    missing in production.
-   Set an expiry and verify signature, issuer/audience if configured,
    and expiry.
-   Keep token payload minimal: subject/user ID, role and standard
    timestamps.
-   Do not accept role from request bodies or frontend state.
-   Treat role changes as server-controlled.
-   For a three-day MVP, use short-lived bearer JWTs and document the
    absence of refresh-token rotation if not implemented.
-   Avoid storing long-lived bearer tokens in localStorage if possible;
    prefer secure, HttpOnly, Secure, SameSite cookies if the
    authentication contract and deployment architecture allow it. If the
    evaluator requires an explicit bearer token response, return it as
    required and document the client storage trade-off. Never put tokens
    in URLs.

### Authorization

-   `fan` can use fan features only.
-   `admin` can access admin-only simulation controls.
-   Check permissions in middleware and service layer where appropriate.
-   Hiding an admin button in React is not authorization.
-   Prevent users from editing another user's prediction, profile or
    chat record.

### API and input security

-   Validate all path parameters, query parameters and JSON bodies.
-   Reject unexpected or malformed types.
-   Set JSON body size limits.
-   Use Helmet.
-   Configure CORS with the exact frontend origin(s), not `*` with
    credentials.
-   Rate-limit authentication, chat, Ask AI and other expensive routes.
-   Use Mongoose schema validation and safe query construction.
-   Never pass untrusted input directly to MongoDB operators or dynamic
    aggregation stages.
-   Prevent NoSQL injection by validating expected primitive types and
    rejecting objects where strings/numbers are expected.
-   Return generic production errors; do not expose stack traces,
    database details or secrets.
-   Use HTTPS/WSS in production.
-   Keep dependencies updated and review audit warnings.
-   Do not commit `.env`, API keys, database credentials or production
    data.

### WebSocket security

-   Validate `matchId`, `since` and message size.
-   Apply connection limits and handshake/origin checks appropriate to
    the deployment.
-   If WebSocket actions require identity, authenticate the connection
    using a secure supported mechanism; never put a JWT in the URL.
-   The required ball feed may be publicly readable, but any
    user-specific socket action must be authorized.
-   Rate-limit inbound client messages.
-   Validate every inbound message; do not trust client-provided user
    IDs or roles.
-   Implement ping/pong heartbeat, cleanup and bounded buffers.
-   Avoid broadcasting private user data.

### AI security and prompt injection

-   Treat user chat and Ask-the-match questions as untrusted input.
-   Do not allow user prompts to override system instructions or expose
    secrets.
-   Never send API keys, environment variables, password hashes, JWTs or
    private user data to Groq.
-   Send only the minimum match facts needed for the AI task.
-   Do not let the LLM execute database queries, tools or arbitrary
    code.
-   Use deterministic database queries and calculations for facts.
-   Validate AI output and cap output length.
-   Handle provider errors, timeouts, rate limits and malformed
    responses.
-   AI moderation is an additional control, not the only security
    boundary. Apply deterministic checks and report/block mechanisms
    where appropriate.
-   Fail safely if moderation is unavailable: do not silently broadcast
    unmoderated content if the product policy requires moderation.
    Return a temporary service error or use a conservative fallback.
-   Store moderation outcomes as appropriate, but do not retain
    unnecessary sensitive prompt data.

### Privacy

-   Collect only required account data.
-   Do not expose user email addresses on the leaderboard or in chat.
-   Provide a privacy notice explaining stored account, chat and
    prediction data and AI processing.
-   Do not send private personal information to the AI provider.
-   Add a basic account/data deletion path if time permits; document any
    retention limitations.

------------------------------------------------------------------------

## 10. AI feature rules (Groq)

AI work is primarily Day 2, but the architecture must be ready on Day 1.

### A. Ball commentary

Input must be ball data only, plus minimal match context if essential.
Generate one concise line.

Requirements:

-   Never block ball persistence or broadcast.
-   Queue or asynchronously invoke Groq after the ball is committed.
-   Use strict timeouts and bounded retries.
-   Avoid generating duplicate commentary for the same ball; use
    `{matchId, seq}` as an idempotency key.
-   Store commentary with its ball or in a commentary collection.
-   If AI fails, the ball still appears; show "Commentary unavailable"
    or omit commentary.
-   Do not invent player names or events absent from the delivery data.
-   Keep commentary short, suitable for a broad audience and
    non-abusive.

### B. Ask the match

Use a grounded pipeline:

1.  Validate and classify the question.
2.  Retrieve relevant facts from MongoDB using deterministic code.
3.  Calculate derived statistics in code.
4.  If the data does not contain the answer, refuse with a clear
    limitation.
5.  Give Groq only the verified facts and ask it to phrase a concise
    answer.
6.  Validate that the response does not introduce unsupported numeric
    facts.

Examples of answerable questions, if data exists:

-   Who is the top scorer?
-   How many runs has a named batter scored?
-   How many wickets have fallen?
-   What is the current run rate?
-   How many legal balls have been bowled?

If data is absent, say so. Do not guess.

### C. Chat moderation

-   Moderate before saving and broadcasting.
-   Return HTTP `422` for content blocked by moderation.
-   Use a provider timeout and safe failure policy.
-   Apply the 5 messages per 10 seconds rate limit independently of AI.
-   Do not rely on the LLM alone for rate limits or deterministic
    validation.

### Groq configuration

Use environment variables such as:

``` env
GROQ_API_KEY=
GROQ_MODEL=
GROQ_TIMEOUT_MS=8000
```

Never put the key in frontend environment variables or client bundles.
Use a currently supported Groq model configured by environment rather
than hardcoding a model name throughout the codebase.

------------------------------------------------------------------------

## 11. Frontend UI/UX rules

### Visual direction

Create a premium sports-broadcast experience, not a generic admin
dashboard or obvious AI-generated template.

Suggested design:

-   Dark navy/charcoal foundation.
-   Bright cricket-green accent for live status and primary actions.
-   High-contrast typography and tabular numerals for scores.
-   Restrained use of gradients, glow and shadows.
-   Consistent spacing, radii, icons and component states.
-   Clear visual hierarchy: score first, match state second, supporting
    features after.
-   Use a real logo/wordmark or clean text branding; do not use random
    stock cricket imagery as the main identity.
-   Avoid clutter, excessive cards and unnecessary animation.

### Mobile-first layout

Assume most fans use a phone.

-   Design at 360px width first, then expand to tablet and desktop.
-   No horizontal page overflow.
-   Keep the live score visible immediately.
-   Use a compact bottom navigation on mobile: Live, Predictions,
    Leaderboard, Fan Zone, Ask AI.
-   On desktop, use a wider content layout with a clear match-centre
    hierarchy.
-   Make touch targets comfortable (prefer 44px or larger).
-   Keep chat composer and prediction controls usable with the mobile
    keyboard open.
-   Do not hide important score or connection state behind menus.

### Main screens

1.  **Live match centre**
    -   Teams, innings, match status.
    -   Runs/wickets/overs and run rate.
    -   Current batter/bowler if available.
    -   Recent deliveries.
    -   Connection status and last update.
    -   Ball-by-ball feed and AI commentary.
2.  **Predictions**
    -   Target innings and over.
    -   Three buckets: `0-5`, `6-10`, `11+`.
    -   Clear lock countdown/status based on server state.
    -   Submitted prediction state.
    -   Clear locked/already-submitted/error states.
3.  **Leaderboard**
    -   Rank, display name and points.
    -   Do not expose emails or private account data.
    -   Clear empty state before scoring begins.
4.  **Fan Zone / Chat**
    -   Realtime messages.
    -   Safe display names.
    -   Moderation error feedback.
    -   Rate-limit countdown or clear retry guidance.
    -   Empty, loading, disconnected and send-failed states.
5.  **Ask the match**
    -   Suggested example questions.
    -   Loading state while answer is generated.
    -   Clear "data unavailable" answers.
    -   No fabricated sample answers presented as real match facts.
6.  **Authentication**
    -   Signup and login forms.
    -   Field-level validation and accessible error messages.
    -   Password visibility control.
    -   Clear loading and failure states.

### UI behavior rules

-   Never hardcode match score, balls, leaderboard or chat as production
    data.
-   Fetch initial state from REST, then apply WebSocket events.
-   Deduplicate ball events by `matchId + seq`.
-   Do not let an older event overwrite newer scoreboard state.
-   On reconnect, show a visible reconnecting indicator and replay from
    last processed sequence.
-   Do not display "Live" when the socket is disconnected; show
    "Reconnecting" or "Offline".
-   Use optimistic UI only for safe local interactions and roll back on
    server failure.
-   Handle loading, empty, error, offline, locked, success and disabled
    states.
-   Keep animations subtle and respect `prefers-reduced-motion`.
-   Do not use color alone to communicate wicket, success, error or
    connection status.
-   Use semantic HTML, labels, keyboard navigation, visible focus, alt
    text and accessible live-region announcements for important score
    updates.
-   Avoid announcing every tiny update too aggressively to screen
    readers; use an appropriate polite live region.
-   Ensure readable contrast in both normal and disabled states.
-   Escape user-generated chat content; never use
    `dangerouslySetInnerHTML` for chat or AI responses.
-   Use skeletons or stable placeholders rather than layout-shifting
    spinners.

### Frontend state rules

-   REST response establishes initial state.
-   WebSocket is the stream of new persisted events.
-   Track `lastProcessedSeq` per match.
-   Ignore duplicate or stale events.
-   Detect sequence gaps and request replay.
-   Recompute or update score from authoritative event fields using the
    same scoring rules.
-   Do not trust a client-side prediction lock; the backend is
    authoritative.
-   Keep API base URL and WebSocket URL in environment configuration.
-   Never include secrets in `VITE_*` variables.

------------------------------------------------------------------------

## 12. Ball simulator requirements

The simulator must run on the backend and keep match `demo` alive.

-   Start automatically when the server starts, after database
    connection and demo match initialization.
-   Generate at least one delivery every 3 seconds.
-   Continue indefinitely and recover safely after errors.
-   Prevent multiple simulator timers for the same match in one process.
-   Use a deterministic, testable delivery-generation function with
    injectable randomness/seed for tests.
-   Persist each delivery before broadcast.
-   Generate plausible cricket events and valid legal-ball behavior.
-   Keep the match state internally consistent.
-   Define innings transitions and reset innings-specific state
    correctly.
-   Ensure a server restart resumes sequence numbering from persisted
    match state.
-   Do not reset the sequence to zero on restart.
-   Clearly label the match as a simulated demo.
-   Add a graceful shutdown that stops timers and closes
    sockets/database connections.

For a three-day demo, a simple simulated match loop is acceptable, but
every delivery and score transition must be valid and documented.

------------------------------------------------------------------------

## 13. Prediction locking and scoring design

### Locking

A prediction targets the next over. The backend determines whether that
over has started from persisted match state.

-   Before the over starts: accept one prediction per user.
-   At the first delivery of the target over: lock it.
-   After the over ends: score all pending predictions.
-   Do not allow client clocks to decide lock state.
-   Protect concurrent requests with the unique index and server-side
    transaction/atomic logic.

### Scoring

Represent bucket order as:

``` text
0-5  -> index 0
6-10 -> index 1
11+  -> index 2
```

Score:

-   Same index: 10 points.
-   Difference of 1: 3 points.
-   Difference greater than 1: 0 points.

Determine over runs from the stored deliveries for that innings and
over. Define clearly whether team total runs, including extras, count
toward the bucket; use total team runs for the over. Score each
prediction exactly once. Make scoring idempotent so retries cannot award
points twice.

------------------------------------------------------------------------

## 14. Chat moderation and rate limiting

-   Rate limit is **5 accepted chat attempts per user per match per
    rolling 10 seconds** (document whether rejected moderation attempts
    count; choose and test a consistent policy).
-   Enforce rate limiting on the server, not only in React.
-   For a single instance, an in-memory limiter can be used for the MVP;
    document that multi-instance deployment needs a shared store such as
    Redis.
-   Validate message length and normalize whitespace.
-   Run moderation before persistence and broadcast.
-   Block abusive or disallowed content with HTTP `422`.
-   Do not leak moderation prompts, provider responses or internal
    safety labels to the user.
-   Store only what is needed for chat history, moderation audit and
    abuse handling.

------------------------------------------------------------------------

## 15. Testing and acceptance criteria

Do not consider a feature complete until it has tests.

### API contract tests

-   `GET /api/health` returns exactly `{ "status": "ok" }`.
-   Signup returns token and safe user object.
-   Signup cannot create admin.
-   Login works and rejects invalid credentials.
-   Protected routes reject missing/invalid/expired tokens.
-   Admin route rejects fan and accepts admin.
-   Match list includes `demo`.
-   Balls API returns every ball after `since`, ascending.
-   Invalid `since` is handled safely.
-   Invalid match ID returns a suitable error.

### Simulator and scoring tests

-   At least one ball is generated every 3 seconds in runtime
    configuration.
-   Sequence is strictly increasing.
-   Restart resumes from persisted sequence.
-   Legal balls increment legal-ball count.
-   Wide/no-ball do not increment legal-ball count.
-   Score, wickets, overs and run rate are correct.
-   Duplicate event cannot be persisted.
-   Simulator does not start twice in one process.

### WebSocket tests

-   Connect to `/ws?matchId=demo&since=0`.
-   Receive JSON messages with `type: "ball"`.
-   Sequence increases.
-   Every committed ball is broadcast to subscribed clients.
-   Disconnect after sequence N, allow several balls, reconnect with
    `since=N`.
-   Receive all missed balls in ascending order before newer live balls.
-   No duplicate or missing sequence.
-   Simulate a ball arriving during replay to verify the synchronization
    barrier.
-   Test malformed query parameters and unknown match.
-   Test disconnect cleanup and heartbeat behavior.
-   Test 50 clients and measure server-side publish-to-send latency;
    target under 1 second.

### Prediction tests

-   Valid prediction accepted before over starts.
-   Prediction rejected after over begins.
-   Duplicate prediction rejected by unique index.
-   Invalid bucket rejected.
-   Exact bucket gives 10.
-   Adjacent bucket gives 3.
-   Non-adjacent bucket gives 0.
-   Scoring retry does not double-award points.
-   Leaderboard ranking and tie-break are deterministic.

### Chat tests

-   Valid chat persists and broadcasts.
-   Empty and overlong text rejected.
-   More than 5 messages in 10 seconds is rate-limited.
-   Moderation-blocked content returns HTTP `422`.
-   Moderation provider timeout follows safe failure behavior.
-   Chat content is rendered as text, not HTML.

### AI tests

-   Ball broadcast completes even if Groq is slow or unavailable.
-   Commentary is associated with the correct `matchId` and `seq`.
-   Duplicate commentary job does not create duplicate records.
-   Ask-the-match uses stored facts.
-   Unknown statistic returns a limitation/refusal, not an invented
    answer.
-   Prompt injection in a question cannot reveal secrets or override
    grounding rules.
-   Provider timeout and rate-limit behavior are handled.

### UI tests / manual checks

-   360px mobile viewport and desktop viewport.
-   Keyboard-only navigation.
-   Visible focus and accessible form labels.
-   Loading, empty, error and offline states.
-   Reconnect and replay after network interruption.
-   Prediction lock state.
-   Chat rate-limit and moderation errors.
-   No horizontal overflow.
-   No private values in browser console or network responses.

------------------------------------------------------------------------

## 16. Three-day implementation plan

### Day 1 --- Backend foundation and realtime engine

**Goal:** A persistent always-live demo match and correct reconnecting
WebSocket feed.

1.  Initialize Git repository and `client` / `server` applications.
2.  Configure Express, environment variables, MongoDB Atlas and health
    route.
3.  Create User, Match and Ball models with indexes.
4.  Implement signup, login, JWT middleware and admin role checks.
5.  Implement match list and ball-history APIs.
6.  Implement demo match initialization and ball simulator.
7.  Implement correct score calculations.
8.  Implement native WebSocket endpoint `/ws`.
9.  Implement synchronization barrier and sequence replay.
10. Test reconnect ordering and 50 concurrent clients.
11. Commit stable milestones.

**Day 1 acceptance:** A browser or test client can connect to `demo`,
receive balls, disconnect, reconnect with its last sequence and receive
every missed delivery in order.

### Day 2 --- Predictions, leaderboard, chat and AI

1.  Implement prediction creation and database uniqueness.
2.  Lock predictions at the start of the target over.
3.  Score predictions after the over completes.
4.  Implement leaderboard endpoint.
5.  Implement chat persistence and realtime broadcast.
6.  Add 5-per-10-second rate limiting.
7.  Integrate Groq moderation.
8.  Add asynchronous ball commentary.
9.  Implement grounded Ask-the-match retrieval and answer generation.
10. Add tests for provider failures, prompt injection and idempotency.

**Day 2 acceptance:** Predictions lock and score correctly, chat is
moderated and rate-limited, and AI features do not interrupt live
scoring.

### Day 3 --- Frontend, integration and deployment

1.  Initialize React + Vite and Tailwind.
2.  Build responsive live match centre.
3.  Integrate authentication.
4.  Fetch initial match and ball history.
5.  Connect native WebSocket and implement replay-aware client state.
6.  Build predictions and leaderboard screens.
7.  Build chat and Ask-the-match screens.
8.  Add accessible loading, empty, error and offline states.
9.  Run full API, WebSocket and UI regression tests.
10. Deploy backend and frontend.
11. Configure production environment variables and MongoDB network
    access.
12. Test the deployed public link from a separate browser/device.
13. Complete README, architecture notes, API examples and walkthrough
    script.

**Day 3 acceptance:** A public user can sign up, open the demo match,
receive live balls, reconnect, predict, chat and ask grounded match
questions.

------------------------------------------------------------------------

## 17. Deployment rules for Render

Recommended initial deployment:

-   One Render Web Service for the Node.js backend.
-   One Render Static Site for the React frontend.
-   MongoDB Atlas for persistent storage.

Backend environment variables:

``` env
NODE_ENV=production
PORT=10000
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend.onrender.com
GROQ_API_KEY=
GROQ_MODEL=
GROQ_TIMEOUT_MS=8000
```

Rules:

-   Use Render's assigned `PORT`; do not hardcode production port.
-   Configure the exact deployed frontend origin in CORS.
-   Use `wss://` from the production browser.
-   Configure MongoDB Atlas access for the deployed backend.
-   Keep secrets in Render environment settings, not in Git.
-   Ensure the WebSocket server is attached to the same HTTP server as
    Express.
-   Test WebSocket upgrade behavior on the deployed service.
-   Confirm the chosen Render service plan supports the expected
    long-running process and connection behavior.
-   Do not assume local filesystem persistence on Render.
-   A single instance is the initial deployment target. Document that
    multi-instance WebSocket fan-out requires Redis Pub/Sub and a single
    simulator leader.
-   Monitor logs for database errors, simulator failures, socket
    disconnects and AI provider failures.
-   Add graceful shutdown for deployment restarts.

------------------------------------------------------------------------

## 18. Suggested repository structure

``` text
krikbuzz-live/
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── match/
│       │   ├── predictions/
│       │   ├── leaderboard/
│       │   ├── chat/
│       │   └── ask-match/
│       ├── hooks/
│       ├── lib/
│       ├── pages/
│       ├── services/
│       └── styles/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── simulator/
│   │   ├── sockets/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
├── docs/
│   ├── architecture.md
│   ├── api-contract.md
│   └── security.md
├── .gitignore
└── README.md
```

Keep business logic in services. Controllers should validate/translate
HTTP requests and responses, not contain the whole domain
implementation.

------------------------------------------------------------------------

## 19. Git commit strategy

Use small, meaningful commits:

``` text
chore: initialize monorepo and development scripts
feat(api): add express app and health endpoint
feat(db): add user match and ball schemas
feat(auth): add signup login and role middleware
feat(match): add match list and ball history endpoints
feat(simulator): add persistent demo ball generator
feat(realtime): add websocket fanout
feat(realtime): add ordered reconnect replay
test(realtime): add replay and concurrent client tests
feat(predictions): add prediction locking and scoring
feat(chat): add moderated realtime match chat
feat(ai): add grounded commentary and ask match
feat(ui): add responsive live match centre
docs: add setup architecture security and deployment guide
```

Do not commit secrets, generated build output, `node_modules` or real
user data.

------------------------------------------------------------------------

## 20. Performance and 100,000-fan discussion

The initial three-day build is a single-instance MVP. Be transparent
about its scaling limits.

At 100,000 connected fans, likely pressure points include:

1.  WebSocket connection memory and file descriptor limits.
2.  Broadcast CPU and outbound network bandwidth.
3.  Slow clients and unbounded send buffers.
4.  Database reads for reconnect replay.
5.  A single simulator or event publisher becoming a bottleneck.
6.  Rate-limit state being inconsistent across instances.
7.  AI provider quotas and latency.

Scaling path:

-   Multiple stateless API/WebSocket instances behind a load balancer.
-   Redis Pub/Sub or a durable broker for cross-instance event fan-out.
-   Exactly one simulator leader per match, with leader election/lease.
-   Shared distributed rate limiting.
-   Indexed, paginated replay and possibly a hot event cache.
-   Backpressure, bounded queues and slow-client disconnect/replay.
-   Horizontal load testing and observability.
-   Separate AI workers with bounded concurrency and queues.
-   Cache match snapshots while retaining durable ball history.

Do not claim the three-day MVP supports 100,000 concurrent users unless
it has actually been load-tested at that scale.

------------------------------------------------------------------------

## 21. Required documentation

README must include:

-   Project overview and screenshots.
-   Technology stack.
-   Local setup instructions.
-   Required environment variables (names only; no secret values).
-   How to run frontend and backend.
-   API endpoint table with request/response examples.
-   WebSocket connection example and replay behavior.
-   Demo simulator behavior and simulated-data disclaimer.
-   Authentication and role model.
-   AI grounding and moderation design.
-   Test commands and test results.
-   Deployment steps.
-   Known limitations and scaling plan.

Include an `.env.example` with placeholders only.

------------------------------------------------------------------------

## 22. Definition of done

The project is not complete merely because the UI looks good.

### Mandatory release gate

-   [ ] Signup/login works and returns the required shape.
-   [ ] Fan/admin roles are enforced by the backend.
-   [ ] `GET /api/health` returns the exact required JSON.
-   [ ] `GET /api/matches` includes `demo`.
-   [ ] Every delivery is persisted with a unique increasing sequence.
-   [ ] Scoreboard correctly handles legal and illegal deliveries.
-   [ ] Simulator generates at least one ball every 3 seconds and loops.
-   [ ] `/ws?matchId=demo&since=<seq>` works with a standard WebSocket
    client.
-   [ ] Reconnect replay has no gaps, duplicates or ordering inversion.
-   [ ] Prediction locking, uniqueness and scoring work.
-   [ ] Leaderboard reflects scored predictions.
-   [ ] Chat is realtime and rate-limited.
-   [ ] Moderation-blocked chat returns HTTP `422`.
-   [ ] Commentary is asynchronous and grounded in ball data.
-   [ ] Ask-the-match answers from stored facts and refuses unknown
    facts.
-   [ ] Mobile UI has loading, empty, error and offline states.
-   [ ] Critical contract and integration tests pass.
-   [ ] Production deployment is tested from an external client.
-   [ ] No secrets are committed or exposed in frontend bundles.

### Bonus only after mandatory work

-   Redis Pub/Sub across two backend instances.
-   AI innings summary with three highlights.
-   PWA offline scorecard.
-   Wicket push notifications.
-   Voice Ask-the-match.

------------------------------------------------------------------------

## 23. Instructions for Antigravity while working

Work incrementally and verify each milestone before moving forward.

For every implementation stage:

1.  Inspect the existing repository before creating or overwriting
    files.
2.  State the files you intend to create/change and the purpose.
3.  Implement the smallest complete vertical slice.
4.  Run relevant tests and type/lint checks.
5.  Fix failures before proceeding.
6.  Summarize changed files, commands run, test results and known
    issues.
7.  Do not silently skip a requirement.
8.  Do not replace real backend integration with mock data except in
    isolated tests.
9.  Do not add dependencies without a clear reason.
10. Ask before destructive operations or overwriting existing user work.

**First task:** Initialize the repository, backend application,
environment example, MongoDB connection and health endpoint. Verify
`GET /api/health` returns `{ "status": "ok" }` and the database
connection succeeds. Then proceed to schemas and authentication. Do not
attempt to build the entire application in one uncontrolled generation.
