## Agent skills

### Issue tracker

Issues are local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Workflow

- Every feature is developed in a git worktree. The one exception: changes to the markdown files that describe specs may be committed directly to `main`.
- A task is done only when it is merged into `main` and has been tested in Chrome. With parallel tickets, the coordinator tests on the integration branch after each batch of merges. With parallel tickets, the implementer leaves the ticket `claimed` and the coordinator sets it to `resolved` after testing in Chrome.
- Merge branches yourself; spawn a merger subagent only when there are conflicts.
- Other sessions merge into `main` while you work: merge `main` into your branch before testing in Chrome, and again before merging into `main`.
- Playtesting in Chrome: `scripts/playtest.js` reads game state and plays the level.
- One spot of a level: `scripts/go.js` teleports Panda there, skipping the Cajas on the way.
- Jefe changes: `scripts/fight.js` plays the fight with a bot and films it, also for the phone size.
- Playing a Secreto and its Show for real (Pausa, Alas de vampiro, phone size): `scripts/show.js`.
- Animation changes, or a moved Secreto: `scripts/film.js` puts a Show in one screenshot, as a film strip.
- Screen changes: also check them at 844×390 with `?touch`: `celular()` in `scripts/go.js` opens a spot or a Pantalla like that (`pantalla()` for the desktop size).
- After implementing a spec, recommend deploying (`npm run deploy` publishes `main` to production) and wait.
