#!/usr/bin/env bash
# layout/sync-site.sh - Copy the shared site files the portal loads (styles, scripts, fonts) from a neon1-site checkout into
# layout/site, so a check never depends on the live site. Run it after the site's shared files change.
# The two stylesheets (neon1.css, doc.css) are the exception: scripts/tokens.sh copies them from the pinned @neon1llc/tokens package.
# Usage: layout/sync-site.sh <path to neon1-site> [ref, default origin/dev]


set -euo pipefail

site=${1:?usage: layout/sync-site.sh <path to neon1-site> [ref]}
ref=${2:-origin/dev}
out="$(cd "$(dirname "$0")" && pwd)/site"
public=src/app/public
files=(
  shared/not-found.css shared/not-found.js shared/pause-banner.mjs shared/chat.css shared/chat.js
  shared/rain.js shared/motion.js shared/page-index.js shared/sea.js shared/site-frame.js
  shared/ui/gear.js shared/ui/look.js shared/ui/pairs.js shared/ui/prefs.js shared/ui/privacy-state.js shared/ui/settings.js
  shared/mail/neon1-mark.png shared/mail/neon1-mark-mid.png shared/mail/neon1-mark-v6-mid.png
  fonts/figtree-latin-wght-normal.woff2 fonts/figtree-latin-wght-italic.woff2 fonts/OFL-Figtree.txt
  fonts/jetbrains-mono-latin-wght-normal.woff2 fonts/OFL-JetBrainsMono.txt
)

# Replace the copy whole, so a file the site dropped does not linger
rm -rf "$out"
for f in "${files[@]}"; do
  mkdir -p "$out/$(dirname "$f")"
  git -C "$site" show "$ref:$public/$f" > "$out/$f"
done
git -C "$site" rev-parse "$ref" > "$out/PIN"
# A copied script that imports one left behind fails here, not in a browser check later
missing=$(cd "$out" && grep -roE "(from|import)[[:space:]]*\(?[[:space:]]*[\"'](\.{1,2}/|/shared/)[^\"']+" --include='*.js' shared | while IFS=: read -r file found; do
  name=${found#*[\"\']}
  case $name in /*) at=${name#/} ;; *) at=$(dirname "$file")/$name ;; esac
  [ -f "${at%%\?*}" ] || echo "  $file imports $name"
done)
[ -z "$missing" ] || { printf 'layout/site misses files its own scripts import; add them to the list in %s:\n%s\n' "$0" "$missing" >&2; exit 1; }
# neon1.css and doc.css come from the pinned @neon1llc/tokens package, not from the site checkout
"$(dirname "$0")/../scripts/tokens.sh" sync
echo "layout/site is neon1-site $(cat "$out/PIN")"
