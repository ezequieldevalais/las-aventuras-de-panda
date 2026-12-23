# 02: go.js falla en vez de colgarse

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** en `scripts/go.js`, `go()` rechaza con el error si el nivel no arranca. Hoy espera para siempre.

El script de peleas que pedía este ticket ya existe: `scripts/fight.js`.

- [ ] `go()` falla en pocos segundos, con el error, si el nivel tira una excepción al crearse o antes de que Panda salga de la Caja
- [ ] Con un nivel sano sigue devolviendo lo mismo

## Comments

2026-12-23: `scripts/fight.js` ya juega las peleas y `CLAUDE.md` lo nombra (commit 9df85fa). Comprobado leyendo el script, sin correrlo: tiene un bot para cada Jefe, reporta golpes, Fases y Corazones, y `run` va por tramos. Llega hasta el cierre de la pelea; caminar de ahí a la Camita no se pide más.
