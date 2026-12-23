# 04: npm run deploy publica el main commiteado y dice qué publica

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** `npm run deploy` despliega una copia temporal del último commit de `main`, así los cambios sin commitear de otro trabajo no lo frenan ni se publican. Antes de subir lista los commits que entran desde el último deploy, que queda marcado con un tag: `main` junta trabajo de varias sesiones, y el Show del Burbujero salió junto con la Supervivencia sin que nada lo dijera.

- [ ] Con archivos sin commitear en el checkout, publica solo lo commiteado
- [ ] Sigue exigiendo estar en `main` y vinculado a Vercel
- [ ] Borra la copia al terminar, también si falla
- [ ] Lista los commits desde el último deploy y mueve el tag solo si el deploy termina bien
- [ ] Probado sin publicar en producción
