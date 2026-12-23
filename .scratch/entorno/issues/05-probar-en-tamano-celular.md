# 05: go.js llega a una Pantalla y se ve a 844×390

**Blocked by:** 02

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** un helper en `scripts/go.js` que abre el juego en un iframe de 844×390 con `?touch` (cambiar el tamaño de la ventana no funciona). Y otro que salta a una Pantalla de la Supervivencia con los Corazones pedidos, que hoy se arma a mano en cada prueba; `playtest.js` solo empieza el bot ahí.

- [ ] Una llamada deja el nivel y la posición pedidos en ese tamaño, listo para la captura
- [ ] `pantalla(n, corazones)` deja esa Pantalla lista para la captura, también en el tamaño celular
- [ ] CLAUDE.md lo nombra junto a la regla de 844×390
