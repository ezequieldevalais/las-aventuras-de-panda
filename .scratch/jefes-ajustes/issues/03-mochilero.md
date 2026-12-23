# 03: Mochilero: bastones, diálogo y mochila que explota

**Blocked by:** 01

**Status:** resolved

Spec: `../spec.md`

**What to build:** antes de la pelea sale un diálogo con Panda en grande que dice que odia las mochilas. El Mochilero se tapa la cabeza con un bastón de trekking (dos en la Fase 2). Vencido, le explota la mochila y se va.

- [x] El diálogo se lee entero en el celular (por ejemplo «¡Odio las mochilas!»)
- [x] Saltarle encima rebota sobre el bastón, sin golpe y sin perder Corazones, en las dos Fases
- [x] El bastón se ve levantado cuando protege, con un sonido al rebotar
- [x] Pegarle a la mochila sigue contando como hoy (también con Pisotón cuando está en el suelo)
- [x] Explosión de la mochila en pixel art, sin daño a Panda; después él se va sin mochila
- [x] Probado en las reglas y en Chrome, también a 844×390 con `?touch`

## Comments

Saltarle encima en la Fase 1 rebota siempre, también por detrás: la mochila en la espalda se le pega solo con el Golpe de gatito. El Pisotón cuenta con la mochila en el suelo.
