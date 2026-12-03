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

## Run it locally

```
npm install
npm run lint
npm test
npm start      # http://localhost:3000
```

Monitoring with Application Insights turns on only when the environment variable `APPLICATIONINSIGHTS_CONNECTION_STRING` is set (it is set in the Azure portal for the live app).
