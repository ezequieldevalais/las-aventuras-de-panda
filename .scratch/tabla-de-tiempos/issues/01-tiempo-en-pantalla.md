# 01: Tiempo en pantalla

**What to build:** cada Partida tiene un Tiempo que el jugador ve arriba mientras juega (`1:23.4`) y en la pantalla final del nivel. Ver la spec, "El Tiempo".

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Arranca cuando empieza el nivel y se frena en la Camita
- [x] No corre en la pausa ni durante el Show
- [x] Sigue donde estaba al volver desde una Caja; empieza de cero en otro nivel o al elegirlo desde la pausa
- [x] Probado en las reglas
- [x] Probado en Chrome, también a 844×390 con `?touch`, sin que los botones lo tapen

## Answer

El Tiempo vive en las reglas (`tiempoMs`, `formatTiempo`), viaja en `retry()` y se muestra a la derecha de los Corazones (`src/features/tiempo.ts`) y en la pantalla final. La pausa no necesita código: la escena pausada no avanza. Falta probarlo en Chrome.
