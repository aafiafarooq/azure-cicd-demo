#!/usr/bin/env bash
# Sets up Microsoft Sentinel (SIEM + SOAR) for cloudproject1. Run in Azure Cloud Shell (bash).
# Usage: bash setup-sentinel.sh <step> <email>
#   step = rules     -> create the two analytics rules (needs log tables to exist)
#   step = playbook  -> deploy the notify-on-incident Logic App and give it permissions
#   step = automation-> create the automation rule (tag, assign owner, run playbook)
# The workspace, Sentinel onboarding and diagnostic settings are created with az commands in the guide.
set -euo pipefail
SUB=${SUB:-e8b200a5-d8ab-4fed-98bd-c3e23b1f8bdb}
RG=${RG:-rg-cicd-project}
WS=${WS:-cloudproject1-logs}
BASE=https://raw.githubusercontent.com/aafiafarooq/azure-cicd-demo/claude/project-thread-qninmd/sentinel/setup
STEP=${1:?step}
az account set -s "$SUB"
WSID=$(az monitor log-analytics workspace show -g "$RG" -n "$WS" --query id -o tsv)
SI="https://management.azure.com$WSID/providers/Microsoft.SecurityInsights"
API=api-version=2024-03-01
RULE_API=api-version=2025-01-01-preview  # NRT rules need a newer API version
TMP=$(mktemp -d)

case "$STEP" in
rules)
  curl -fsSL "$BASE/rule-web-scan.json" -o "$TMP/r1.json"
  curl -fsSL "$BASE/rule-resource-deleted.json" -o "$TMP/r2.json"
  az rest -m put -u "$SI/alertRules/web-scan-cloudproject1?$RULE_API" -b @"$TMP/r1.json" -o none && echo "RULE1_OK"
  az rest -m put -u "$SI/alertRules/azure-resource-deleted?$RULE_API" -b @"$TMP/r2.json" -o none && echo "RULE2_OK"
  ;;
playbook)
  EMAIL=${2:?email}
  curl -fsSL "$BASE/playbook.json" -o "$TMP/playbook.json"
  OUT=$(az deployment group create -g "$RG" -n notify-on-incident --template-file "$TMP/playbook.json" \
        -p notifyEmail="$EMAIL" --query properties.outputs -o json)
  PID=$(echo "$OUT" | python3 -c 'import json,sys;print(json.load(sys.stdin)["principalId"]["value"])')
  RGID=$(az group show -n "$RG" --query id -o tsv)
  # Playbook identity may write comments on incidents
  az role assignment create --assignee-object-id "$PID" --assignee-principal-type ServicePrincipal \
     --role "Microsoft Sentinel Responder" --scope "$RGID" -o none || true
  # Sentinel itself may start playbooks in this resource group
  SPID=$(az ad sp show --id 98785600-1bb7-4fb9-b9fa-19afe2c8a360 --query id -o tsv)
  az role assignment create --assignee-object-id "$SPID" --assignee-principal-type ServicePrincipal \
     --role "Microsoft Sentinel Automation Contributor" --scope "$RGID" -o none || true
  echo "PLAYBOOK_OK"
  ;;
automation)
  LA=$(az resource show -g "$RG" -n notify-on-incident --resource-type Microsoft.Logic/workflows --query id -o tsv)
  ME=$(az ad signed-in-user show --query id -o tsv)
  TENANT=$(az account show --query tenantId -o tsv)
  cat > "$TMP/auto.json" <<JSON
{"properties":{"displayName":"Tag, assign and notify","order":1,
 "triggeringLogic":{"isEnabled":true,"triggersOn":"Incidents","triggersWhen":"Created"},
 "actions":[
  {"order":1,"actionType":"ModifyProperties","actionConfiguration":{"labels":[{"labelName":"auto-triaged"}],"owner":{"objectId":"$ME"}}},
  {"order":2,"actionType":"RunPlaybook","actionConfiguration":{"logicAppResourceId":"$LA","tenantId":"$TENANT"}}]}}
JSON
  az rest -m put -u "$SI/automationRules/tag-assign-notify?$API" -b @"$TMP/auto.json" -o none && echo "AUTOMATION_OK"
  ;;
esac
