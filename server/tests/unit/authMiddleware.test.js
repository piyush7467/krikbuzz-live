const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { env } = require('../../src/config/env');
const { requireAuth, requireRole } = require('../../src/middleware/auth');
const { errorHandler } = require('../../src/middleware/errorHandler');

function createProtectedTestApp() {
  const app = express();
  app.get('/fan-only', requireAuth, requireRole('fan', 'admin'), (req, res) => {
    res.json({ user: req.user });
  });
  app.post('/admin-only', requireAuth, requireRole('admin'), (req, res) => {
    res.json({ ok: true, user: req.user });
  });
  app.use(errorHandler);
  return app;
}

describe('Auth & Role Middleware', () => {
  const app = createProtectedTestApp();
  const fanToken = jwt.sign({ sub: 'user1', role: 'fan' }, env.jwtSecret, { expiresIn: '1h' });
  const adminToken = jwt.sign({ sub: 'admin1', role: 'admin' }, env.jwtSecret, { expiresIn: '1h' });

  it('rejects missing or invalid bearer tokens with 401', async () => {
    const noHeader = await request(app).get('/fan-only');
    expect(noHeader.status).toBe(401);

    const badToken = await request(app)
      .get('/fan-only')
      .set('Authorization', 'Bearer not-a-valid-jwt');
    expect(badToken.status).toBe(401);
  });

  it('allows fan on fan route and rejects fan on admin route with 403', async () => {
    const fanRes = await request(app)
      .get('/fan-only')
      .set('Authorization', `Bearer ${fanToken}`);
    expect(fanRes.status).toBe(200);
    expect(fanRes.body.user).toEqual({ id: 'user1', role: 'fan' });

    const forbiddenRes = await request(app)
      .post('/admin-only')
      .set('Authorization', `Bearer ${fanToken}`);
    expect(forbiddenRes.status).toBe(403);
  });

  it('allows admin on admin route', async () => {
    const adminRes = await request(app)
      .post('/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body).toEqual({ ok: true, user: { id: 'admin1', role: 'admin' } });
  });
});

