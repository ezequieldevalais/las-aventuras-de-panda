# 02: Cóndor, Fase 2

**What to build:** con 3 golpes el Cóndor no se va: cambia a la Fase 2, deja de tocar el suelo y pasa volando a la altura de las Ramas. Panda trepa y le cae encima desde una más alta. Con otros 3 golpes se va. Queda armado el esqueleto de dos Fases que usan los otros Jefes.

**Blocked by:** 01

**Status:** ready-for-agent

Spec: `../spec.md`

- [x] El cambio de Fase se ve claro antes del primer ataque y el marcador vuelve a 3
- [x] La Arena del Día tiene Ramas firmes, alcanzables sin Alas de vampiro
- [x] En la Fase 2 solo cuenta el Pisotón, y cada ataque se avisa
- [x] Se le puede ganar sin Alas de vampiro
- [x] Perder en la Fase 2 vuelve a la Fase 1
- [x] La pausa detiene la pelea
- [x] Probado en las reglas y a mano en Chrome, también a 844×390 con `?touch`

## Answer

Hecho en la rama `jefes-finales`. Reglas probadas con Vitest; las peleas, probadas en Chrome con un script que manda las teclas (no a mano). A 844×390 la Arena y el marcador se ven enteros, pero los botones de abajo tapan en parte las dos esquinas de la Arena, como en el resto del nivel.
