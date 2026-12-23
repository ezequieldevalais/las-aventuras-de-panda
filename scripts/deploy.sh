#!/bin/bash
# npm run deploy: publishes to production a copy of main's last commit, so work in progress
# in the checkout neither stops it nor goes out. The tag `deploy` marks what is published.
set -euo pipefail

[ "$(git branch --show-current)" = main ] && [ -f .vercel/project.json ] ||
  { echo 'deploy: desde el checkout principal, en main y vinculado (vercel link)' >&2; exit 1; }

# Read once: a commit that arrives during the upload is not in the copy, so it is not tagged.
commit=$(git rev-parse HEAD)
copy=$(mktemp -d)
trap 'rm -rf "$copy"' EXIT
git archive "$commit" | tar -x -C "$copy"
mkdir "$copy/.vercel"
cp .vercel/project.json "$copy/.vercel/"

if git rev-parse -q --verify refs/tags/deploy >/dev/null; then
  echo 'deploy: commits desde el último deploy:'
  git --no-pager log --oneline "refs/tags/deploy..$commit"
else
  echo "deploy: no hay tag 'deploy' todavía; no se sabe qué entra desde el último"
fi

(cd "$copy" && vercel deploy --prod --scope bosquedeabetos)
git tag -f deploy "$commit" >/dev/null
