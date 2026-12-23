# 08: La Tabla funciona en un worktree sin ensuciar la compartida

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** en un worktree no hay `.env.local` y `/api/tabla` responde 503; en Supervivencia se enlazó a mano. `npm run dev` lo toma del checkout principal, y las filas de prueba no van a la tabla de `desarrollo` que comparten todos.

- [x] En un worktree recién creado, la tabla carga y guarda sin pasos a mano
- [x] Lo que se guarda al probar no aparece en la tabla de `desarrollo` ni en la de producción

## Comments

`vite.config.ts`: `npm run dev` lee `.env.local` del checkout principal (vía `git rev-parse --git-common-dir`) y guarda en `tablas/prueba-<carpeta del checkout>/`, también en el principal; ya nada del dev server escribe en `desarrollo`. Cada checkout de prueba empieza con las tablas vacías.

Comprobado con curl en un worktree sin `.env.local`: antes 503; ahora carga y guarda, y la fila quedó solo en `tablas/prueba-agent-a915423aa34a41dab/` (quedó en Blob). Falta verlo en Chrome.

2026-12-23: el coordinador lo probó en Chrome (las cuatro peleas con los Jefes abren sin errores en la consola; en un worktree la Tabla carga y un nombre se guarda desde la pantalla final). Reemplaza el "falta ... en Chrome" de arriba.
