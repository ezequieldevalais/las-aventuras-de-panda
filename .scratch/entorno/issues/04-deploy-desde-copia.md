# 04: npm run deploy publica el main commiteado

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** `npm run deploy` despliega una copia temporal del último commit de `main`, así los cambios sin commitear de otro trabajo no lo frenan ni se publican.

- [ ] Con archivos sin commitear en el checkout, publica solo lo commiteado
- [ ] Sigue exigiendo estar en `main` y vinculado a Vercel
- [ ] Borra la copia al terminar, también si falla
- [ ] Probado sin publicar en producción
