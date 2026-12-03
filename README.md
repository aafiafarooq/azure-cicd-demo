# Azure CI/CD Demo

[![Build Status](https://dev.azure.com/afarooq28595/cicd-final-project/_apis/build/status/aafiafarooq.azure-cicd-demo?branchName=main)](https://dev.azure.com/afarooq28595/cicd-final-project/_build)

A small Node.js Express app for the cloud computing final project. Azure DevOps Pipelines builds, checks, tests and deploys it to Azure App Service on every push to `main`.

## What the pipeline does

| Stage | Step | Fails the run when |
| --- | --- | --- |
| Build and test | ESLint | the code has a lint error (for example an unused variable) |
| Build and test | npm audit | a package the app uses has a high or critical security problem |
| Build and test | Unit tests + coverage | a test fails, or coverage drops below 80% of lines |
| Deploy | Deploy to App Service | Azure rejects the deployment |
| Deploy | Health check | the live `/api/health` is down or not on the new version |

## Endpoints

- `/` home page with the current version
- `/api/health` health check used by the pipeline after every deploy
- `/api/simulate-error` always returns a 500 error, used to demo monitoring and alerts

## Security monitoring (SIEM and SOAR with Microsoft Sentinel)

The live app's web request logs (`AppServiceHTTPLogs`) and the subscription's Azure Activity log are sent to a Log Analytics workspace with Microsoft Sentinel turned on.

- **SIEM (detect):** two scheduled analytics rules raise incidents. [`sentinel/web-scan-rule.kql`](sentinel/web-scan-rule.kql) flags one IP getting 20 or more 404 answers within 15 minutes (looks like a scan). [`sentinel/resource-deletion-rule.kql`](sentinel/resource-deletion-rule.kql) flags any deleted Azure resource.
- **SOAR (respond):** an automation rule tags each new incident and runs a Logic App playbook that emails the details and adds a comment to the incident.
- **Demo:** `npm run scan-demo -- https://<your-app>.azurewebsites.net` sends 30 requests for missing pages (like `/wp-login.php`) to your own app. It refuses any host that is not `*.azurewebsites.net` or localhost.
- Extra queries for the Logs page are in [`sentinel/hunting-queries.kql`](sentinel/hunting-queries.kql).

## Run it locally

```
npm install
npm run lint
npm test
npm start      # http://localhost:3000
```

Monitoring with Application Insights turns on only when the environment variable `APPLICATIONINSIGHTS_CONNECTION_STRING` is set (it is set in the Azure portal for the live app).
