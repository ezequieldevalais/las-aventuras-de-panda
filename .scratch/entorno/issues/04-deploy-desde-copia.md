# 04: npm run deploy publica el main commiteado y dice qué publica

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** `npm run deploy` despliega una copia temporal del último commit de `main`, así los cambios sin commitear de otro trabajo no lo frenan ni se publican. Antes de subir lista los commits que entran desde el último deploy, que queda marcado con un tag: `main` junta trabajo de varias sesiones, y el Show del Burbujero salió junto con la Supervivencia sin que nada lo dijera.

- [x] Con archivos sin commitear en el checkout, publica solo lo commiteado
- [x] Sigue exigiendo estar en `main` y vinculado a Vercel
- [x] Borra la copia al terminar, también si falla
- [x] Lista los commits desde el último deploy y mueve el tag solo si el deploy termina bien
- [x] Probado sin publicar en producción

## Comments

`npm run deploy` corre `scripts/deploy.sh`; lo cubre `src/deploy.test.ts`, en un repo descartable con un `vercel` falso (no se subió nada). El deploy se marca con el tag local `deploy`, que no se pushea. Todavía no existe: el primer deploy no puede listar qué entra; para que lo haga, `git tag deploy <último commit publicado>` antes. Sin probar: la CLI real de Vercel sobre la copia.
