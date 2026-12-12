const express = require('express');

const app = express();

// Change this line in Step 4 to prove automatic deployment works.
const VERSION = 'v4';
const MESSAGE = 'Hello from Azure again! this change was deployed automatically fourth time.';

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html>
  <head><title>Azure CI/CD Demo</title></head>
  <body style="font-family: sans-serif; text-align: center; margin-top: 15%;">
    <h1>${MESSAGE}</h1>
    <p>Version: <strong>${VERSION}</strong></p>
  </body>
</html>`);
});

// Health check: the pipeline calls this after every deploy to prove the
// live site is really up and running the version that was just deployed.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: VERSION,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

// Demo route for monitoring: it always fails with a server error (500), so we
// can show the failure appearing in Application Insights and trigger the alert.
app.get('/api/simulate-error', (req, res) => {
  console.error('Simulated error requested at', new Date().toISOString());
  res.status(500).json({ status: 'error', message: 'This is a simulated error for the monitoring demo' });
});

function add(a, b) {
  return a + b;
}

module.exports = { app, add, VERSION, MESSAGE };
