# 06: La tira de film.js muestra bien lo que pasa después de un golpe

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** en `scripts/film.js`, `film(3, { murcielago: 0 })` muestra a Panda subiendo después de que el Murciélago la golpea, y queda arriba hasta el último cuadro. En el juego retrocede y vuelve al piso en menos de un segundo.

Visto el 2026-12-23. Con `times: [2400]`, sin capturas intermedias, Panda está en el piso (y 368). Poner `allowGravity` en la tira no lo cambió. Causa sin encontrar.

- [ ] La tira del Murciélago muestra a Panda de vuelta en el piso
