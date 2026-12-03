// Application Insights monitoring.
// Azure gives the app a connection string through the environment variable
// APPLICATIONINSIGHTS_CONNECTION_STRING (set in the portal, see the guide).
// If it is not set (for example on your laptop or in the pipeline tests),
// monitoring is simply skipped.
const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;

function startMonitoring() {
  if (!connectionString) {
    console.log('Application Insights: not configured, monitoring is off');
    return false;
  }
  const appInsights = require('applicationinsights');
  appInsights
    .setup(connectionString)
    .setAutoCollectRequests(true) // every page visit and API call
    .setAutoCollectExceptions(true) // crashes and errors
    .setAutoCollectPerformance(true, false) // CPU and memory
    .start();
  console.log('Application Insights: monitoring is on');
  return true;
}

module.exports = { startMonitoring };
