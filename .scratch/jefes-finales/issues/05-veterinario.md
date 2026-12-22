# 05: El Veterinario

**What to build:** la Noche termina con una tercera Caja, una Arena y el Veterinario. Fase 1: embiste con una red; si Panda la salta, se traba y se le pega. Fase 2: tira vacunas, y el Golpe de gatito se las devuelve.

**Blocked by:** 02

**Status:** ready-for-agent

Spec: `../spec.md`

- [x] La Noche cumple lo mismo que el Día: tercera Caja, Arena despejada, marcador, salida a la Camita y vuelta a la Fase 1
- [x] Se ve más grande que cualquier Enemigo y la red se salta desde el suelo sin Alas
- [x] Fase 1: avisa antes de embestir; con la red trabada se le puede pegar una vez
- [x] Fase 2: una vacuna devuelta que le acierta cuenta como golpe; una que toca a Panda la daña
- [x] Funciona con los botones del celular
- [x] Probado en las reglas y a mano en Chrome, también a 844×390 con `?touch`

## Answer

Hecho en la rama `jefes-finales`. Reglas probadas con Vitest; las peleas, probadas en Chrome con un script que manda las teclas (no a mano). A 844×390 la Arena y el marcador se ven enteros, pero los botones de abajo tapan en parte las dos esquinas de la Arena, como en el resto del nivel.
