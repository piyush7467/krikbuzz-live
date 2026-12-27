const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { env } = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./modules/auth/auth.routes');
const matchRoutes = require('./modules/matches/match.routes');
const predictionRoutes = require('./modules/predictions/prediction.routes');
const chatRoutes = require('./modules/chat/chat.routes');
const aiRoutes = require('./modules/ai/ai.routes');
const teamRoutes = require('./modules/teams/team.routes');
const newsRoutes = require('./modules/news/news.routes');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (env.allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error('CORS origin not allowed'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/teams', teamRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/matches', matchRoutes);
  app.use('/api/matches/:id', predictionRoutes);
  app.use('/api/matches/:id', chatRoutes);
  app.use('/api/matches/:id', aiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

