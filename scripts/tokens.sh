#!/usr/bin/env bash
# scripts/tokens.sh - Copies shared files out of the pinned @neon1llc packages (tokens, ui), or checks that the
# copies in this repo still match them. The pins live in tokens/package.json (exact versions, moved by Dependabot).
#   scripts/tokens.sh sync    write the copies from the pinned packages
#   scripts/tokens.sh check   fail if a copy differs from a pinned package
# Reading a package needs a token with read:packages: NODE_AUTH_TOKEN, else `gh auth token`.
# TOKENS_TARBALL / UI_TARBALL=path/to/neon1llc-<name>-x.y.z.tgz uses a local pack instead (testing a version before it is published).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
# package : path in the package : repo path
MAP=(
  "tokens:src/styles/neon1.css:layout/site/shared/neon1.css"
  "tokens:src/styles/pairs.css:apps/web/src/styles/pairs.css"
  "tokens:src/tools/desktop-scale.mjs:scripts/desktop-scale.mjs"
  "tokens:src/tools/desktop-scale.d.mts:scripts/desktop-scale.d.mts"
  "tokens:src/tools/scale-audit.mjs:scripts/scale-audit.mjs"
  "tokens:src/tools/line-check.mjs:scripts/line-check.mjs"
  "tokens:src/tools/measure.js:layout/measure.js"
  "tokens:src/tools/state-check.mjs:scripts/state-check.mjs"
  "tokens:src/tools/state-walk.mjs:scripts/state-walk.mjs"
  "tokens:src/tools/change-trace.mjs:scripts/change-trace.mjs"
  "tokens:src/tools/pins-check.mjs:scripts/pins-check.mjs"
  "tokens:src/tools/size-check.mjs:scripts/size-check.mjs"
  "ui:src/menufit.ts:apps/web/src/lib/menufit.ts"
  "ui:src/prefs.js:apps/web/src/lib/ui/prefs.js"
  "ui:src/privacy-state.js:apps/web/src/lib/ui/privacy-state.js"
  "ui:src/look.js:apps/web/src/lib/ui/look.js"
  "tokens:src/email/fact-mail.ts:apps/api/src/lib/factmail.ts"
  "ui:src/pairs.js:apps/web/src/lib/ui/pairs.js"
  "ui:src/gear.js:apps/web/src/lib/ui/gear.js"
  "ui:src/theme-lint.mjs:scripts/theme-lint.mjs"
  "ui:src/settings.js:apps/web/src/lib/ui/settings.js"
  "ui:src/scroll.js:apps/web/src/lib/ui/scroll.js"
  "ui:src/scroll.d.ts:apps/web/src/lib/ui/scroll.d.ts"
  "ui:src/scroll-react.ts:apps/web/src/lib/ui/scroll-react.ts"
  "portal:src/frame.tsx:apps/web/src/lib/portal/frame.tsx"
  "portal:src/slot.tsx:apps/web/src/lib/portal/slot.tsx"
  "portal:src/menukeys.ts:apps/web/src/lib/portal/menukeys.ts"
  "portal:src/keys.ts:apps/web/src/lib/portal/keys.ts"
  "portal:src/close-all.tsx:apps/web/src/lib/portal/close-all.tsx"
  "portal:src/passkey.ts:apps/web/src/lib/portal/passkey.ts"
  "portal:src/roll-button.tsx:apps/web/src/lib/portal/roll-button.tsx"
  "portal:src/rowcut.ts:apps/web/src/lib/portal/rowcut.ts"
  "portal:src/ink-center.ts:apps/web/src/lib/portal/ink-center.ts"
  "portal:src/edge.ts:apps/web/src/lib/portal/edge.ts"
  "portal:src/card-grid.ts:apps/web/src/lib/portal/card-grid.ts"
  "portal:src/out-link.tsx:apps/web/src/lib/portal/out-link.tsx"
  "portal:src/menu.css:apps/web/src/lib/portal/menu.css"
)
mode="${1:-check}"
case "$mode" in sync|check) ;; *) echo "usage: $0 sync|check" >&2; exit 2 ;; esac
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
unpack() { # package name -> folder with package/ unpacked
  local name="$1" var tarball ver
  var="$(echo "$name" | tr a-z A-Z)_TARBALL"; tarball="${!var:-}"
  mkdir -p "$tmp/$name"
  if [ -z "$tarball" ]; then
    ver="$(node -p "require('$root/tokens/package.json').devDependencies['@neon1llc/$name']")"
    export NODE_AUTH_TOKEN="${NODE_AUTH_TOKEN:-$(gh auth token)}"
    { cat "$root/.npmrc"; echo '//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}'; } >"$tmp/npmrc"
    (cd "$tmp/$name" && npm pack "@neon1llc/$name@$ver" --userconfig "$tmp/npmrc" --silent >/dev/null)
    tarball="$(ls "$tmp/$name"/*.tgz)"
  fi
  tar -xzf "$tarball" -C "$tmp/$name"
}
for name in $(printf '%s\n' "${MAP[@]}" | cut -d: -f1 | sort -u); do unpack "$name"; done
status=0
for row in "${MAP[@]}"; do
  IFS=: read -r name path dest <<<"$row"
  src="$tmp/$name/package/$path"
  if [ "$mode" = sync ]; then
    cp "$src" "$root/$dest"; echo "$dest <- @neon1llc/$name $path"
  elif ! cmp -s "$src" "$root/$dest"; then
    echo "$dest differs from @neon1llc/$name $path; run scripts/tokens.sh sync" >&2; status=1
  fi
done
exit $status
