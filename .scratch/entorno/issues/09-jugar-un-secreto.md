# 09: Jugar un Secreto y su Show con un comando

**Blocked by:** 05

**Status:** resolved

Spec: `../spec.md`

**What to build:** `scripts/show.js` juega un Secreto de verdad en la página de `npm run dev`: lleva a Panda al lado, lo agarra caminando y espera a que termine el Show. `scripts/film.js` filma el Show sin jugarlo. En el Burbujero samurái, cuatro agentes escribieron esto a mano y el corte a 844×390 casi se cierra sin verlo.

El tamaño de teléfono sale del helper del 05, sin otro iframe. Las peleas quedan en `scripts/fight.js`.

- [x] Juega el Secreto de cualquier nivel, agarrado desde el lado pedido, con o sin Alas de vampiro, también a 844×390 con `?touch`
- [x] Puede poner la Pausa en un momento dado del Show y dejarla para la captura; otra llamada sigue hasta el final
- [x] Devuelve la posición, la velocidad y los Corazones de Panda antes y después, y los objetos que el Show dejó en la escena
- [x] `film.js` acepta una opción para filmar un Show con Alas de vampiro, sin cambiar lo que ya filma
- [x] CLAUDE.md nombra el script

## Comments

`scripts/show.js`: `await show(nivel, { desde: 'derecha', alas: true, pausa: 4000 })`, `await seguir()`, y en teléfono `await celular('show', nivel, {...})` (el iframe del 05, que ahora carga `show.js` cuando se pide `show`).

- Los Secretos de los primeros tres niveles quedan demasiado altos para agarrarlos desde el apoyo: Panda espera abajo hasta que llega la cámara y el script la pone al lado, en el aire, caminando hacia él. El salto no se juega.
- La captura con `pausa` muestra el Show detrás de la pantalla de Pausa, oscurecido.
- `objetos` es lo nuevo en el nivel desde que agarró el Secreto, sin el HUD (depth 100). En la noche aparece la Montaña rota, como debe.

Probado en una pestaña propia: los cuatro niveles desde los dos lados (entre todos, con y sin Alas de vampiro), `pausa` y `seguir` en escritorio y en celular, y `film(0, { alas: true })`.
