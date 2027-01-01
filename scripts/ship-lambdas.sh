#!/usr/bin/env bash
# scripts/ship-lambdas.sh - Ships the API's Lambda functions from a built API folder, the current one. deploy.yml and
# dev.yml run it. Needs AWS credentials and FUNCTION_PREFIX.
set -euo pipefail

# The worker is the API's build under its own name, shipped first so a new API never hands a job to older code.
# So is the one bright calls. A stack not applied since either was added has none yet, and nothing asks for it.
# after-report goes before all of them: if the stack lacks it, nothing else goes out
for fn in after-report worker erased api auth-triggers; do
  # Going back to a version from before a function leaves that function's own code as it is
  if [ "$fn" = after-report ] && [ ! -d "$fn" ]; then echo "::notice::this version has no $fn"; continue; fi
  if [ "$fn" = erased ] && ! grep -qE 'export ?\{[^}]*\berased\b' api/index.mjs; then echo "::notice::this version has no $fn"; continue; fi
  name="$FUNCTION_PREFIX-${fn/auth-triggers/auth-trigger}"
  code="$fn"
  case "$fn" in worker | erased) code=api ;; esac
  if [ "$code" != "$fn" ] && ! found=$(aws lambda get-function-configuration --function-name "$name" 2>&1); then
    grep -q ResourceNotFoundException <<<"$found" || { echo "::error::can't read $name"; exit 1; }
    echo "::notice::$name isn't there yet; apply the stack, then deploy again"
    continue
  fi
  (cd "$code" && zip -q -r "../$fn.zip" . -x '*.map')
  aws lambda update-function-code --function-name "$name" --zip-file "fileb://$fn.zip" >/dev/null
  aws lambda wait function-updated-v2 --function-name "$name"
  echo "shipped $name"
done
