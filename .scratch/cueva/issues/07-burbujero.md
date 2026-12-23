# 07: Burbujero

**Status:** resolved

**Modelo:** Sonnet 5.6 (`claude-sonnet-5-6`)

**Blocked by:** 03.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el Secreto de la Cueva en la repisa lateral de la trepada: al agarrarlo, Panda sopla, las burbujas llenan la pantalla y las atrapa con las dos patas.

- [x] 10 segundos sin control ni daño, una vez por Partida, sin sumar al Tiempo
- [x] Las burbujas cubren la pantalla también con la cámara arriba, y Panda sigue desde donde estaba
- [x] Arte pixel original; revisado con la tira de film y en Chrome

## Comments

`src/shows/burbujas.ts`. `apoyoBajo()` hace que el Show transcurra en la repisa y no en el piso del nivel.

**Probado en Chrome:** tira de film entera (las burbujas cubren la pantalla con la cámara arriba y Panda sigue desde donde estaba). No se probó agarrarlo saltando desde B10, ni se escuchó el sonido.
