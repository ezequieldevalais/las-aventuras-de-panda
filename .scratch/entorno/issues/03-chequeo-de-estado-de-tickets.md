# 03: El estado de los tickets y de los specs es el verdadero

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** el pre-commit rechaza un ticket que tiene `## Answer` y no está `resolved`, y un spec que no está `resolved` cuando todos sus tickets están `resolved` o `wontfix`. Rechaza también un ticket `resolved` con "Probado en Chrome" sin marcar: en Supervivencia los agentes los cerraban antes de que el coordinador probara. Esta regla mira solo los tickets que el commit agrega o cambia: hay viejos que no la cumplen. `CLAUDE.md` dice que, con tickets en paralelo, quien implementa deja el ticket en `claimed` y el coordinador lo pasa a `resolved` después de probar en Chrome. `docs/agents/issue-tracker.md` muestra el formato exacto de la línea de estado y dice que el spec se cierra junto con su último ticket.

Un spec sin tickets no se controla. Las otras casillas sin marcar tampoco: hay tickets `resolved` que las tienen.

- [x] Acepta `Status:` y `**Status:**` y los tickets y specs actuales pasan
- [x] Probado con un ticket mal cerrado, de cada uno de los dos tipos, y con un spec abierto de más
- [x] `CLAUDE.md` dice quién pasa el ticket a `resolved`

## Comments

El chequeo está en `.githooks/check-tickets` y lo llama el pre-commit; `sh .githooks/check-tickets.test.sh` lo prueba en un repo descartable. `core.hooksPath` apunta a una ruta absoluta del checkout principal, así que rige en los worktrees recién cuando ese checkout tiene estos archivos.
