#!/usr/bin/env bash
# scripts/reach/each.sh - Runs each line of $CHECKS; one that fails doesn't stop the ones after it.
set -euo pipefail

failed=0 missed=()
while IFS= read -r check; do
  [ -n "$check" ] || continue
  echo "::group::$check"
  bash -ec "$check" </dev/null || { failed=1; missed+=("$check"); }
  echo "::endgroup::"
done <<< "$CHECKS"
for check in "${missed[@]}"; do echo "::error title=layout::Failed: $check"; done
exit "$failed"
