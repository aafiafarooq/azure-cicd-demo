const request = require('supertest');
const { app, add, MESSAGE } = require('../src/app');

describe('add()', () => {
  test('adds two numbers', () => {
    expect(add(2, 3)).toBe(5);
  });
});

describe('GET /', () => {
  test('returns the home page with the message', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain(MESSAGE);
  });
});

describe('GET /api/health', () => {
  test('returns status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
