# 07: Una sola lista de Enemigos

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** los nueve tipos de Enemigo están enumerados por separado en `src/rules.ts` (cuántos faltan en la Pantalla) y en `src/pantallas.ts`. Si falta uno en la cuenta, la Pantalla se da por limpia antes de tiempo. Dejar una sola lista tipada de la que salgan los dos.

- [ ] Agregar un tipo de Enemigo en un solo lugar alcanza para que cuente; si falta, `tsc` falla
- [ ] `npm test` y `npm run build` pasan
