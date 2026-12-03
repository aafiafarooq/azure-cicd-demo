// Monitoring must start before Express is loaded so it can track every request.
const { startMonitoring } = require('./monitoring');
startMonitoring();

const { app } = require('./app');

// Azure App Service tells the app which port to use through PORT.
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
