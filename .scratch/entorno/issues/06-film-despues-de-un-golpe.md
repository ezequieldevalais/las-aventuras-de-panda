# 06: La tira de film.js muestra bien lo que pasa después de un golpe

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** en `scripts/film.js`, `film(3, { murcielago: 0 })` muestra a Panda subiendo después de que el Murciélago la golpea, y queda arriba hasta el último cuadro. En el juego retrocede y vuelve al piso en menos de un segundo.

Visto el 2026-12-23. Con `times: [2400]`, sin capturas intermedias, Panda está en el piso (y 368). Poner `allowGravity` en la tira no lo cambió. Causa sin encontrar.

- [x] La tira del Murciélago muestra a Panda de vuelta en el piso

## Comments

Causa: film.js ponía `setAllowGravity(false)` antes de toda picada, también con Panda parada en el piso, así que el golpe (`setVelocityY(-350)`) la subía para siempre. Arreglo: cuando un golpe le da velocidad hacia arriba, la tira le devuelve la gravedad. No hay test de vitest: `film.js` necesita el juego en el navegador.

Aparte, sin tocar: en `film()` de Murciélago o Fuga, `after` y `ms` salen del primer cuadro (no hay Show), por eso `times: [2400]` parecía dejarla en el piso. Y en el nivel 3, `murcielago: 5` en adelante tira "the Murciélago did not wake".
