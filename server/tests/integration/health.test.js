const request = require('supertest');
const { createApp } = require('../../src/app');

describe('GET /api/health', () => {
  it('returns exact { status: "ok" } payload with HTTP 200', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

