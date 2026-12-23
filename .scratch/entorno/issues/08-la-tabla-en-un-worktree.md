# 08: La Tabla funciona en un worktree sin ensuciar la compartida

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** en un worktree no hay `.env.local` y `/api/tabla` responde 503; en Supervivencia se enlazó a mano. `npm run dev` lo toma del checkout principal, y las filas de prueba no van a la tabla de `desarrollo` que comparten todos.

- [ ] En un worktree recién creado, la tabla carga y guarda sin pasos a mano
- [ ] Lo que se guarda al probar no aparece en la tabla de `desarrollo` ni en la de producción
