# Azure CI/CD Demo

A small Node.js Express app used for the cloud computing final project:
build, test and deploy automatically with Azure DevOps Pipelines to Azure App Service.

- `npm install` then `npm test` to run unit tests
- `npm start` to run locally at http://localhost:3000
- `azure-pipelines.yml` defines the CI/CD pipeline (Build stage on every push, Deploy stage on `main`)
