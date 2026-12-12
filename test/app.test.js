const request = require('supertest');
const { app, add, MESSAGE, VERSION } = require('../src/app');
const { startMonitoring } = require('../src/monitoring');

describe('add()', () => {
  test('adds two numbers', () => {
    expect(add(2, 3)).toBe(6);
  });
});

describe('GET /', () => {
  test('returns the home page with the message and version', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain(MESSAGE);
    expect(res.text).toContain(VERSION);
  });
});

describe('GET /api/health', () => {
  test('returns status ok and the current version', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.version).toBe(VERSION);
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });
});

describe('GET /api/simulate-error', () => {
  test('returns a 500 error for the monitoring demo', async () => {
    const res = await request(app).get('/api/simulate-error');
    expect(res.statusCode).toBe(500);
    expect(res.body.status).toBe('error');
  });
});

describe('startMonitoring()', () => {
  test('stays off when no connection string is set', () => {
    expect(startMonitoring()).toBe(false);
  });
});

describe('startMonitoring() with a connection string', () => {
  test('starts Application Insights', () => {
    // Fake Application Insights so the test does not send real data to Azure.
    const fake = {};
    ['setup', 'setAutoCollectRequests', 'setAutoCollectExceptions', 'setAutoCollectPerformance']
      .forEach((name) => { fake[name] = jest.fn(() => fake); });
    fake.start = jest.fn();
    jest.doMock('applicationinsights', () => fake);

    process.env.APPLICATIONINSIGHTS_CONNECTION_STRING = 'InstrumentationKey=test';
    jest.isolateModules(() => {
      const monitoring = require('../src/monitoring');
      expect(monitoring.startMonitoring()).toBe(true);
    });
    delete process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;

    expect(fake.setup).toHaveBeenCalledWith('InstrumentationKey=test');
    expect(fake.start).toHaveBeenCalled();
  });
});
