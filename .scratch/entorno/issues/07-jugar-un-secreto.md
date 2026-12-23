# 07: Jugar un Secreto y su Show con un comando

**Blocked by:** 05

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** `scripts/show.js` juega un Secreto de verdad en la página de `npm run dev`: lleva a Panda al lado, lo agarra caminando y espera a que termine el Show. `scripts/film.js` filma el Show sin jugarlo. En el Burbujero samurái, cuatro agentes escribieron esto a mano y el corte a 844×390 casi se cierra sin verlo.

El tamaño de teléfono sale del helper del 05, sin otro iframe. Las peleas quedan en su propio script (02).

- [ ] Juega el Secreto de cualquier nivel, agarrado desde el lado pedido, con o sin Alas de vampiro, también a 844×390 con `?touch`
- [ ] Puede poner la Pausa en un momento dado del Show y dejarla para la captura; otra llamada sigue hasta el final
- [ ] Devuelve la posición, la velocidad y los Corazones de Panda antes y después, y los objetos que el Show dejó en la escena
- [ ] `film.js` acepta una opción para filmar un Show con Alas de vampiro, sin cambiar lo que ya filma
- [ ] CLAUDE.md nombra el script
