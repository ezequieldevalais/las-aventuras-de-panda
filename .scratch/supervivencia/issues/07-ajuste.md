# 07: Ajuste de la dificultad

**Status:** ready-for-human

**Blocked by:** 04, 05, 06.

**Spec:** `.scratch/supervivencia/spec.md`

**What to build:** el modo entero se juega con buen ritmo y la dificultad sube sin saltos.

- [x] Las 12 Pantallas jugadas en Chrome, y el paso de la 12 a la 13
- [x] Una Pantalla de cada Vuelta hasta la 5 jugada, para revisar cantidad y velocidad
- [x] Posiciones y cantidades ajustadas; `pantallas.html` queda igual a lo que se juega
- [x] Los cuatro niveles siguen igual
- [ ] El usuario jugó el modo
- [x] Probado en Chrome, también a 844×390 con `?touch`

## Ajuste

Jugado en Chrome con un bot que usa teclas reales y repone los Corazones: llega y limpia, pero no mide la dificultad que siente una persona.

Los botones táctiles tapan a Panda al empezar en 844×390 (historia 40). No se tocaron: la decisión es del usuario. Opciones: achicar o correr los botones a los márgenes; achicar el juego y dejarles una franja; mover el inicio de Panda hacia el centro; dejarlo así.

Después se sumaron las Bandurrias y los Chimangos (pedido del usuario). No se probaron en Chrome: solo pruebas unitarias.
