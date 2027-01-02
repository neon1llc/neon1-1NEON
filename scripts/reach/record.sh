#!/usr/bin/env bash
# scripts/reach/record.sh - Plays one part of the browser checks and writes reach-<part>.json: what each case reaches (scripts/reach/map.mjs puts the
# parts together). The nightly run plays every part, each on its own machine. What a check finds doesn't matter here: the run beside this one judges it.
# Usage: scripts/reach/record.sh <screens-1..2 | press-1..6 | rest-1..4 | portal-1..4 | walkthroughs-1..3>
set -euo pipefail
cd "$(dirname "$0")/../.."
# Asked first, so a machine where git refuses stops now and not after the recording
git rev-parse HEAD >/dev/null
part=$1 notes=$(mktemp -d) build=layout
case $part in portal-* | walkthroughs-*) build=web ;; esac

# The same build the checks open, with its names kept so a function can be followed back to its source
if [ "$build" = web ]; then (cd apps/web && npx vite build --minify false --logLevel error) else (cd apps/web && VITE_PREVIEW=layout npx vite build --outDir dist-layout/1NEON --minify false --logLevel error); fi

# A check that finds something still says what it reached. What it found is shown, because a shorter run opens the same cases in the same way
note() { REACH=$notes node --import ./scripts/reach/record.mjs "$@" </dev/null | tail -n 40 | cut -c 1-300 || echo "$1 ended with findings"; }
# Every <of>th case from the <n>th, as the pattern --only takes
cases() { node -e 'import("./layout/cases.mjs").then(({ CASES }) => { const [n, of] = process.argv.slice(1).map(Number); console.log(`^(${CASES.filter((_, i) => i % of === n).map((c) => c.name).join("|")})$`); })' "$1" "$2"; }

n=$((${part##*-} - 1))
case $part in
  screens-*) for i in 0 1; do note layout/check.mjs --screens desktop,iphone --looks sentinel-light --folds --only "$(cases $((n * 2 + i)) 4)" & done; wait ;;
  press-*) note layout/press.mjs --screens desktop --only "$(cases "$n" 6)" & note layout/press.mjs --screens iphone --only "$(cases "$n" 6)" & wait ;;
  rest-1) note layout/chaos.mjs --core; note layout/print.mjs ;;
  rest-2) note layout/whole-load.mjs --only all; note a11y/flows.mjs ;;
  rest-3) note layout/sweep.mjs --part zoom; note layout/sweep.mjs --part filters; for c in roll first-load no-scripts motion; do note "layout/$c.mjs"; done ;;
  rest-4)
    note layout/sweep.mjs --part controls --screens desktop
    note layout/sweep.mjs --part controls --screens iphone
    for c in scale size-stress menu-fit brand-still; do note "layout/$c.mjs"; done ;;
  portal-1) note a11y/portal.mjs --roles priya --themes sentinel-light; note a11y/journeys.mjs ;;
  portal-2) note a11y/portal.mjs --roles tomas --themes sentinel-light ;;
  portal-3) note a11y/portal.mjs --roles pradeep --themes sentinel-light --viewports desktop ;;
  portal-4) note a11y/portal.mjs --roles pradeep --themes sentinel-light --viewports phone ;;
  walkthroughs-*) note scripts/walkthroughs.mjs --retries 0 --shard "$((n + 1))/3" ;;
  *) echo "no part $part"; exit 1 ;;
esac

app=apps/web/dist-layout/1NEON; [ "$build" = layout ] || app=apps/web/dist/1NEON
node scripts/reach/map.mjs --app "$app" --out "reach-$part.json" "$notes"
