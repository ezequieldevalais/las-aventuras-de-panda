## Agent skills

### Issue tracker

Issues are local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Workflow

- Every feature is developed in a git worktree. The one exception: changes to the markdown files that describe specs may be committed directly to `main`.
- A task is done only when it is merged into `main` and has been tested in Chrome. With parallel tickets, the coordinator tests on the integration branch after each batch of merges.
- Merge branches yourself; spawn a merger subagent only when there are conflicts.
- Playtesting in Chrome: `scripts/playtest.js` reads game state and plays the level.
- Jefe changes: `scripts/fight.js` plays the fight with a bot and films it, also for the phone size.
- Animation changes, or a moved Secreto: `scripts/film.js` puts a Show in one screenshot, as a film strip.
- Screen changes: also check them at 844×390 with `?touch`.
- After implementing a spec, recommend deploying (`npm run deploy` publishes `main` to production) and wait.
