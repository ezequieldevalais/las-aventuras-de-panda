#!/bin/sh
# Self-check of check-tickets, on a throwaway repo: sh .githooks/check-tickets.test.sh
check="$(cd "$(dirname "$0")" && pwd)/check-tickets"
unset $(git rev-parse --local-env-vars)
repo=$(mktemp -d) && cd "$repo" && git init -q || exit 1
trap 'rm -rf "$repo"' EXIT
failed=0

put() { mkdir -p "$(dirname "$1")" && printf "$2" >"$1" && git add "$1"; }
expect() { # expect pass|fail name
  if "$check" >/dev/null 2>&1; then got=pass; else got=fail; fi
  [ $got = "$1" ] || { echo "$2: expected $1" >&2; failed=1; }
}
reset() { git rm -rqf --ignore-unmatch . >/dev/null; }
s=.scratch/f/spec.md
t=.scratch/f/issues/01-a.md
u=.scratch/f/issues/02-b.md

expect pass "empty repo"

put $t '**Status:** claimed\n## Comments\n'; put $s 'Status: ready-for-agent\n'
expect pass "open ticket, open spec"

put $t '**Status:** claimed\n## Answer\n'
expect fail "Answer without resolved"
put $t 'Status: claimed\n## Answer\n'
expect fail "Answer without resolved, plain Status"

put $t 'Status: resolved\n## Answer\n'
expect fail "open spec, plain Status ticket resolved"
put $t '**Status:** resolved\n'; put $u '**Status:** wontfix\n'
expect fail "open spec, tickets resolved or wontfix"
put $s '**Status:** resolved\n'
expect pass "closed spec"
put $s 'Status: ready-for-agent\n'; put $u '**Status:** ready-for-human\n'
expect pass "open spec with one ticket left"
reset; put $s 'Status: ready-for-agent\n'
expect pass "spec without tickets"

reset; put $t '**Status:** resolved\n- [ ] Probado en Chrome\n'
expect fail "resolved without Chrome"
put $t '**Status:** resolved\n- [ ] Pasa el test y probado en Chrome.\n'
expect fail "resolved without Chrome, at the end of the line"
put $t '**Status:** resolved\n- [x] Probado en Chrome\n- [ ] Otra cosa\n'
expect pass "other unchecked boxes"
put $t '**Status:** claimed\n- [ ] Probado en Chrome\n'
expect pass "claimed without Chrome"

reset; put $t '**Status:** resolved\n- [ ] Probado en Chrome\n'
git -c user.name=t -c user.email=t@t commit -qm old
expect pass "old ticket the commit does not touch"
put $t '**Status:** resolved\n- [ ] Probado en Chrome\nmas\n'
expect fail "old ticket the commit changes"

exit $failed
