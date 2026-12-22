# 04: El Mochilero

**What to build:** la Tarde termina con una tercera Caja, una Arena y el Mochilero. Fase 1: camina hacia Panda y solo se le pega a la mochila, por la espalda. Fase 2: revolea la mochila, salen volando un termo y zapatillas, y se le pega a la mochila mientras está en el suelo.

**Blocked by:** 02

**Status:** ready-for-agent

Spec: `../spec.md`

- [x] La Tarde cumple lo mismo que el Día: tercera Caja, Arena despejada, marcador, salida a la Camita y vuelta a la Fase 1
- [x] Se ve más grande que cualquier Enemigo y se salta desde el suelo sin Alas
- [x] Fase 1: darse vuelta le lleva un momento; pegarle de frente no hace nada
- [x] Fase 2: avisa antes de revolear; lo que vuela daña; la mochila queda un momento en el suelo
- [x] Funciona con los botones del celular
- [x] Probado en las reglas y a mano en Chrome, también a 844×390 con `?touch`

## Answer

Hecho en la rama `jefes-finales`. Reglas probadas con Vitest; las peleas, probadas en Chrome con un script que manda las teclas (no a mano). A 844×390 la Arena y el marcador se ven enteros, pero los botones de abajo tapan en parte las dos esquinas de la Arena, como en el resto del nivel.
