# 02: go.js falla en vez de colgarse

**Blocked by:** None (can start immediately)

**Status:** claimed

Spec: `../spec.md`

**What to build:** en `scripts/go.js`, `go()` rechaza con el error si el nivel no arranca. Hoy espera para siempre.

El script de peleas que pedía este ticket ya existe: `scripts/fight.js`.

- [x] `go()` falla en pocos segundos, con el error, si el nivel tira una excepción al crearse o antes de que Panda salga de la Caja
- [x] Con un nivel sano sigue devolviendo lo mismo

## Comments

2026-12-23: `scripts/fight.js` ya juega las peleas y `CLAUDE.md` lo nombra (commit 9df85fa). Comprobado leyendo el script, sin correrlo: tiene un bot para cada Jefe, reporta golpes, Fases y Corazones, y `run` va por tramos. Llega hasta el cierre de la pelea; caminar de ahí a la Camita no se pide más.

## Answer

2026-12-23: `go()` rechaza con el error del nivel (evento `error` de la ventana), o a los 8 s si no arranca; después de fallar ya no teletransporta. Con un nivel sano devuelve lo mismo. Test: `src/go.test.ts`, contra un juego falso. En Chrome: nivel sano, una excepción en `create` (9 ms) y otra en `update` antes de salir de la Caja (205 ms). Después de un error así el bucle de Phaser queda muerto: hay que recargar la página.
