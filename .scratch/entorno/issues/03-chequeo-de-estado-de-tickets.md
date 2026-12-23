# 03: El pre-commit controla el estado de los tickets y los specs

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** el pre-commit rechaza un ticket que tiene `## Answer` y no está `resolved`, y un spec que no está `resolved` cuando todos sus tickets están `resolved` o `wontfix`. `docs/agents/issue-tracker.md` muestra el formato exacto de la línea de estado y dice que el spec se cierra junto con su último ticket.

Un spec sin tickets no se controla. Las casillas sin marcar tampoco: hay tickets `resolved` que las tienen.

- [ ] Acepta `Status:` y `**Status:**` y los tickets y specs actuales pasan
- [ ] Probado con un ticket mal cerrado y con un spec abierto de más
