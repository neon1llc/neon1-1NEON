#!/usr/bin/env bash
# scripts/corpus-offer.sh - Offer dev the newest neon1-corpus release's words: refresh the copies on a branch, and open an
# issue that links to it (.github/workflows/corpus-sync.yml). Does nothing for a release already offered or already held.

set -euo pipefail

tag=$(gh api repos/neon1llc/neon1-corpus/releases/latest --jq .tag_name)
title="Corpus copies ready to review ($tag)"
branch="corpus-sync/$tag"
seen=$(gh issue list --state all --limit 100 --json title --jq "map(select(.title == \"$title\")) | length")
if [ "$seen" -gt 0 ] || [ -n "$(git ls-remote --heads origin "$branch")" ]; then
  echo "$tag was already offered"
  exit 0
fi
node scripts/corpus-copies.mjs sync content-clean
if git diff --quiet; then
  echo "the copies already hold $tag"
  exit 0
fi
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git switch -c "$branch"
git commit -am "chore: refresh the copies from neon1-corpus"
# The checkout keeps no token: git asks gh for it, for this push
gh auth setup-git
git push origin "$branch"
gh workflow run ci.yml --ref "$branch"
gh issue create --title "$title" --body "neon1-corpus released $tag, and these copies were behind.

[Open the pull request](${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/compare/dev...${branch}?expand=1)"
