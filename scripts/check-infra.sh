#!/usr/bin/env bash

# scripts/check-infra.sh - Checks the Terraform without AWS: format, validation, lint, and misconfigurations.
# Usage: scripts/check-infra.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# neon1-aws-core checks with these same images
tflint_image=ghcr.io/terraform-linters/tflint:v0.65.0@sha256:2788f4d4fc663c0e953b011b01bf443fe5bfce7587ee916e588e6057b85d6359
trivy_image=ghcr.io/aquasecurity/trivy:0.76.1@sha256:790fd66d1697395d8693d1acaa1ea702406a20f109b6fc7bac8db623eca6c06c

terraform fmt -check -recursive -diff infra

for dir in infra/envs/dev infra/envs/prod; do
  terraform -chdir="$dir" init -backend=false -input=false
  terraform -chdir="$dir" validate -no-color
done

# Lint, with the installed tflint or its pinned image
if command -v tflint >/dev/null 2>&1; then
  tflint --chdir=infra --recursive --config="$PWD/.tflint.hcl"
else
  docker run --rm -v "$PWD:/src" -w /src "$tflint_image" --chdir=infra --recursive --config=/src/.tflint.hcl
fi

# Misconfigurations, with the checks built into this Trivy version. Accepted findings are in .trivyignore
scan=(config --severity "HIGH,CRITICAL" --exit-code 1 --quiet --skip-check-update infra)
if command -v trivy >/dev/null 2>&1; then
  trivy "${scan[@]}"
else
  docker run --rm -v "$PWD:/src" -w /src "$trivy_image" "${scan[@]}"
fi
