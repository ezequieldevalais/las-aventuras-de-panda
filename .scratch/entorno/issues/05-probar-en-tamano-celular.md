# 05: go.js llega a una Pantalla y se ve a 844×390

**Blocked by:** 02

**Status:** resolved

Spec: `../spec.md`

**What to build:** un helper en `scripts/go.js` que abre el juego en un iframe de 844×390 con `?touch` (cambiar el tamaño de la ventana no funciona). Y otro que salta a una Pantalla de la Supervivencia con los Corazones pedidos, que hoy se arma a mano en cada prueba; `playtest.js` solo empieza el bot ahí.

- [x] Una llamada deja el nivel y la posición pedidos en ese tamaño, listo para la captura
- [x] `pantalla(n, corazones)` deja esa Pantalla lista para la captura, también en el tamaño celular
- [x] CLAUDE.md lo nombra junto a la regla de 844×390

## Comments

En `scripts/go.js`:
- `await celular('go', 1, 12950)` o `await celular('pantalla', 4, 2)`: iframe de 844×390 con `?touch` arriba a la izquierda, con el juego cargado de nuevo en cada llamada. Se quita con `document.getElementById('celular').remove()`.
- `await pantalla(n, corazones)` (3 por defecto): vuelve cuando la Pantalla arranca (sin cartel, con los Enemigos moviéndose).

Probado en una pestaña propia: `go` y `pantalla` en tamaño celular, y `pantalla` seguido de `go` en escritorio. `playtest.js` sigue armando su propia Supervivencia.
