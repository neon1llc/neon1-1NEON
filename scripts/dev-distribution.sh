#!/usr/bin/env bash

# scripts/dev-distribution.sh - Reads the CloudFront distribution used by the dev deploy.
# Usage: scripts/dev-distribution.sh

set -euo pipefail

id=$(aws ssm get-parameter --name /neon1-site/dev/distribution_id --query Parameter.Value --output text)
if [ -z "$id" ] || [ "$id" = None ]; then
  echo "::error::SSM returned no dev CloudFront distribution ID"
  exit 1
fi
echo "DISTRIBUTION_ID=$id" >> "$GITHUB_ENV"
