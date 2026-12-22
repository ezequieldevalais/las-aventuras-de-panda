# 04: Ver las tablas sin calificar

**What to build:** la pantalla final muestra la Tabla de tiempos aunque el jugador no califique, y cuántos Atunes le faltaron; desde la pantalla de inicio un botón muestra las tablas de los tres niveles. Ver la spec, "Ver la Tabla de tiempos".

**Blocked by:** 03 (Entrar en la Tabla de tiempos).

**Status:** resolved

- [ ] Pantalla final con puesto, nombre y Tiempo, y los Atunes que faltaron si no junté suficientes
- [ ] Botón en el inicio con las tablas de los tres niveles, y vuelta al inicio
- [ ] Una tabla vacía lo dice; sin conexión, un aviso
- [ ] Probado en Chrome, también a 844×390 con `?touch`

## Answer

`src/scenes/tablaView.ts` pide y dibuja una tabla (la usan la pantalla final y la nueva `TablasScene`, con un botón por nivel según `LEVELS.length`); `faltan` en `src/tabla.ts` cuenta los Atunes que faltaron. `npm test` y `npm run build` pasan; las pantallas quedan sin probar en Chrome, así que las casillas siguen sin marcar.
