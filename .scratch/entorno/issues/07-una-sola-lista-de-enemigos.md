# 07: Una sola lista de Enemigos

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** los nueve tipos de Enemigo están enumerados por separado en `src/rules.ts` (cuántos faltan en la Pantalla) y en `src/pantallas.ts`. Si falta uno en la cuenta, la Pantalla se da por limpia antes de tiempo. Dejar una sola lista tipada de la que salgan los dos.

- [x] Agregar un tipo de Enemigo en un solo lugar alcanza para que cuente; si falta, `tsc` falla
- [x] `npm test` y `npm run build` pasan

## Comments

La lista es `ENEMIGOS_DE` en `src/pantallas.ts`: `Rules.faltan` y `delBoceto` salen de ella. Un tipo nuevo agregado a `Diseno` sin su entrada no compila (TS2741, probado con un tipo de mentira). Para que además aparezca en pantalla, sigue haciendo falta lo de siempre: `armar`, `espejar`, `revisar` y su feature.
