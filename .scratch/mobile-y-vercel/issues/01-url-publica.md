# 01: El juego en una URL pública

**What to build:** El juego de `main` queda publicado en Vercel (proyecto `las-aventuras-de-panda`, cuenta `bosquedeabetos`) y cualquiera lo abre y lo juega con teclado. Historias 1 y 2 del spec.

**Blocked by:** La feature `cajas-y-sonidos` mergeada en `main`.

**Status:** resolved

- [x] La URL de producción abre sin cuenta ni contraseña y se llega a jugar.
- [x] No se suben los worktrees ni `.scratch`.
- [x] Se deploya solo lo mergeado en `main`.

## Answer

https://las-aventuras-de-panda.vercel.app (proyecto `las-aventuras-de-panda`, deploy del `main` 20c656c, probado en Chrome). Para redeployar: CLI desde una copia de lo commiteado, con `vercel deploy --prod --scope bosquedeabetos`.
