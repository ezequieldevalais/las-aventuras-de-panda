# 01: Jugar las dos primeras Pantallas

**Status:** ready-for-agent

**Blocked by:** None (can start immediately).

**Spec:** `.scratch/supervivencia/spec.md`

**What to build:** desde el inicio se elige Supervivencia y se juegan las Pantallas 1 y 2 de los bocetos, de punta a punta: vencer a todos, festejo, la vista sube, cartel, Pantalla siguiente y final al quedarse sin Corazones. Hasta el ticket 03, después de la última Pantalla hecha se vuelve a la 1 sin cortar la jugada. Ver la spec, "Pantallas", "Reglas" y "Escenas".

- [ ] Botón "Supervivencia" en el inicio; se empieza en la Pantalla 1, con tres Corazones, sin Alas y sin Caja
- [ ] El módulo puro de Pantallas devuelve los datos con la misma forma que un nivel, y se revisa solo al cargar: apoyos alcanzables ida y vuelta, Enemigos con su apoyo y ninguno a menos de 200 px de Panda
- [ ] Vencer al último Enemigo pasa de Pantalla solo; desde ahí nada daña a Panda
- [ ] Los Enemigos esperan un segundo, sin moverse ni dañar, y Panda ya se puede mover
- [ ] Cámara fija, costados cerrados; se ven el número de Pantalla, los Corazones y el Tiempo
- [ ] El Tiempo sigue entre Pantallas y no corre en la pausa, el festejo ni el paso
- [ ] Sin Corazones se ve el final, con la Pantalla y el Tiempo, y botones para jugar de nuevo o volver al inicio
- [ ] Desde la pausa se puede ir a los cuatro niveles
- [ ] `scripts/playtest.js` puede empezar en una Pantalla dada y leer cuántos Enemigos faltan
- [ ] Probado en las reglas y en el módulo de Pantallas; los cuatro niveles siguen igual
- [ ] Probado en Chrome, también a 844×390 con `?touch`
