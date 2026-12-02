const express = require('express');

const app = express();

// Change this line in Step 4 to prove automatic deployment works.
const VERSION = 'v2';
const MESSAGE = 'Hello from Azure! this change was deployed automatically.';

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

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: VERSION });
});

function add(a, b) {
  return a + b;
}

module.exports = { app, add, VERSION, MESSAGE };
