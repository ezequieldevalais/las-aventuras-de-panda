# 01: Salto táctil

**What to build:** Cada toque en Saltar salta o aletea, aunque se apriete y se suelte dentro del mismo cuadro, y aunque el otro botón Saltar siga apretado. El planeo sigue igual. En compu no cambia nada.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] En Chrome, un apretar y soltar en el mismo cuadro hace saltar a Panda (antes del arreglo no salta)
- [x] Con un botón Saltar sostenido, tocar el otro salta o aletea
- [x] Aletear y planear funcionan con teclado y con `?touch` a 844×390
- [x] Queda anotado que falta que el usuario lo pruebe en el Moto G72

## Comments

- Falta que el usuario pruebe el salto táctil en el Moto G72.

## Answer

Verificado en Chrome: apretar y soltar en el mismo cuadro salta (en `main` anterior no saltaba); el segundo botón Saltar responde con el primero sostenido. Falta la prueba del usuario en el Moto G72.
