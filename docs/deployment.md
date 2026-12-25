# Deployment (Render + MongoDB Atlas)

- **Backend**: Render Web Service running `node src/server.js` from `server/`. Respects `process.env.PORT`. Attaches `ws` to the same HTTP server as Express.
- **Frontend**: Render Static Site built from `client/` (`npm run build` -> `dist/`), with rewrite rule `/* -> /index.html` for SPA routing.
- **Database**: MongoDB Atlas with network access configured for Render egress IPs and `MONGO_URI` stored in Render environment variables.
- **Production Security**: `NODE_ENV=production`, strong `JWT_SECRET`, exact `CLIENT_URL` CORS origin, `wss://` WebSocket URL.
- **Scale-out Limitation**: Current single-instance Render deployment uses in-memory WebSocket fan-out and a single-process simulator. Multi-instance deployment requires Redis Pub/Sub and a distributed simulator leader lock.

