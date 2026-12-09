#!/usr/bin/env bash
# scripts/preview.sh - Put this branch beside dev's build as one file: dev.neon1.tech/1NEON/<name>.html.
# The preview runs in the browser on the demo data plus the MATRIS fixture, so it needs no backend and
# changes nothing dev serves. Its hashed assets sit with dev's; only <name>.html is new.
#   scripts/preview.sh engagement         publish
#   scripts/preview.sh engagement drop    remove the page (assets age out with the next cleanup)
set -euo pipefail
name="${1:?a preview name: lowercase letters, digits, dashes}"
[[ "$name" =~ ^[a-z0-9-]+$ && "$name" != "index" ]] || { echo "name: lowercase letters, digits, dashes; not index" >&2; exit 1; }
bucket="${APP_BUCKET:-neon1-1neon-app-dev}"
if [[ "${2:-}" == "drop" ]]; then aws s3 rm "s3://$bucket/1NEON/$name.html"; exit 0; fi
out="$(mktemp -d)"
(cd "$(dirname "$0")/../apps/web" && VITE_PREVIEW="$name" VITE_LAB=1 npx vite build --outDir "$out/1NEON")
aws s3 sync "$out/1NEON/assets" "s3://$bucket/1NEON/assets" --exclude '*.map' --size-only --only-show-errors --cache-control 'public, max-age=31536000, immutable'
aws s3 cp "$out/1NEON/index.html" "s3://$bucket/1NEON/$name.html" --only-show-errors --cache-control 'no-cache' --content-type 'text/html; charset=utf-8'
rm -rf "$out"
echo "open https://dev.neon1.tech/1NEON/$name.html"
