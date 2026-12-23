# 02: scripts/pelea.js y go.js que falla en vez de colgarse

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** un script que juega las peleas de Jefe en la página de `npm run dev`, como `scripts/playtest.js` juega el nivel. `go.js` rechaza con el error si el nivel no arranca.

- [ ] Juega cada Jefe hasta la Camita y reporta golpes, Fases y Corazones; se consulta sin una llamada de más de 40 s
- [ ] `go()` falla en pocos segundos, con el error, si el nivel tira una excepción
- [ ] CLAUDE.md nombra el script

## Comments

2026-12-23: `scripts/fight.js` ya juega las peleas y `CLAUDE.md` lo nombra (commit 9df85fa). Queda que `go()` falle con el error, y comprobar el primer criterio contra lo que hace hoy `fight.js`.
