# Deployment (Backend on Render + Frontend on Vercel + MongoDB Atlas)

## 1. Backend — Render Web Service
Deploy via [render.yaml](file:///d:/WEB_PROJECTS/MERN/KrikbuzzLive/render.yaml) (Render Blueprint) or create a Node Web Service manually:
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start` (`node src/server.js`)
- **Health Check Path**: `/api/health`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `MONGO_URI=<your-mongodb-atlas-uri>`
  - `JWT_SECRET=<strong-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://<your-vercel-domain>.vercel.app` (supports comma-separated origins, e.g. production + preview/local)
  - `GROQ_API_KEY=<your-groq-api-key>`
  - `GROQ_MODEL=openai/gpt-oss-120b`
  - `GROQ_TIMEOUT_MS=15000`

> Render binds `process.env.PORT` automatically and attaches the native `ws` WebSocket server (`/ws`) to the same HTTP server as Express.

## 2. Frontend — Vercel
Deploy from `client/` using [vercel.json](file:///d:/WEB_PROJECTS/MERN/KrikbuzzLive/client/vercel.json):
- **Root Directory**: `client`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
  - `VITE_WS_BASE_URL=wss://<your-render-service>.onrender.com/ws`

> `client/vercel.json` includes the SPA fallback rewrite (`/(.*) -> /index.html`) and `Cache-Control: no-cache` on `/sw.js` for PWA updates.

## 3. Database — MongoDB Atlas
- Configure Network Access in Atlas (`0.0.0.0/0` or Render outbound IPs) and store `MONGO_URI` in Render environment variables.

## 4. Scale-out Limitation
- Current single-instance Render deployment uses in-memory WebSocket fan-out and a single-process `demo` simulator. Multi-instance deployment requires Redis Pub/Sub and a distributed simulator leader lock.
