# Database Schema (MongoDB / Mongoose)

## Collections & Key Indexes

1. **users**
   - `email` (String, trimmed, lowercase, unique index)
   - `passwordHash` (String, never returned in API responses)
   - `name` (String)
   - `role` (`"fan" | "admin"`, default `"fan"`)
2. **matches**
   - `matchId` (String, unique index, e.g. `"demo"`)
   - `title`, `teamA`, `teamB`, `status` (`"live" | "completed" | "scheduled"`), `isSimulated` (Boolean)
   - `currentInnings`, `lastSeq` (Number), score summary fields (`runs`, `wickets`, `legalBalls`, `overs`, `runRate`)
3. **balls**
   - `matchId` (String), `seq` (Number), `innings`, `over`, `ball`, `runs`, `extras`, `extraType`, `isLegal`, `wicket`, `dismissalType`, `batter`, `bowler`, `commentary`, `isSimulated`
   - Unique compound index: `{ matchId: 1, seq: 1 }`
4. **predictions**
   - `matchId`, `userId`, `innings`, `over`, `bucket` (`"0-5" | "6-10" | "11+"`), `pointsAwarded`, `scoredAt`
   - Unique compound index: `{ matchId: 1, userId: 1, innings: 1, over: 1 }`
5. **chatmessages**
   - `matchId`, `userId`, `userName`, `text`, `createdAt`
   - Index: `{ matchId: 1, createdAt: -1 }`

