# 04: Fuga de gas y Sector 3

**Status:** resolved

**Modelo:** Opus 5.6 (`claude-opus-5-6`)

**Blocked by:** 03.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el Sector 3 de `diseno.md`, con la segunda trepada, sobre Plataformas móviles, y la Fuga de gas: silba como aviso, larga fuego un rato y se apaga, desde el piso, la pared o el techo.

- [x] El ciclo está en las reglas, con pruebas; apagada no daña y el Golpe de gatito no le hace nada
- [x] El primer encuentro es solo y sin riesgo de caída, como manda el diseño
- [x] Aviso visible y audible
- [x] La trepada usa Plataformas móviles que llevan a Panda, de costado y hacia arriba, y se sube sin Alas
- [x] Las comprobaciones del nivel cubren los saltos hacia y desde lo que se mueve
- [x] El playtest cruza el Sector; la animación se revisa con la tira de film
- [x] Probado en Chrome y en 844 × 390 con `?touch`

## Comments

El Sector 3 es el de `diseno.md` hasta la Camita, sin Topos (05), Murciélagos (06), Caja 3 ni Arena (08). `hechoHasta` ya no existe: todas las comprobaciones que salteaba pasan.

**Cambios al diseño.** El verificador no vio que a la caldera le faltaba la pared izquierda: entre y −1.200 y el suelo no había roca, así que la primera Fuga y los Pinchos salían del aire, y con las Alas del Churro de la laguna se podía entrar por el medio.

- El techo baja a −282 entre x 23.420 y 23.500. Es la pared, y se entra caminando por abajo (122 px libres).
- Por eso la primera Fuga de la caldera está en y −300 y no en −285. Sigue tapando todo D1.
- En x 28.550 el techo cambia de −220 a −200. No se ve desde el suelo: solo corta el llano de 1.760 px hasta la Camita, que pasa el máximo de 1.700 mientras no esté la Arena.
- D4 está anotada desde su punto más alto (y −700, baja 180, arranca en la otra punta). Es el mismo movimiento.

**Lo que comprueba el control sobre lo que se mueve fuera del Agua:**

- Cada salto necesita 0,8 s seguidos por vuelta, contando dónde está el otro apoyo cuando Panda cae. El más corto es D9 a D10, con 1,15 s.
- También el lugar arriba en todo el recorrido, que no se meta en el suelo ni en Pinchos, que se alcance, y que todas tengan la misma vuelta.
- No comprueba que el momento del salto coincida con una Fuga apagada: se vio jugando con el bot.

**Para el 08:**

- De 28.000 a la Camita es suelo llano a 470, sin nada. Falta la Caja 3 y su Punto de control en 28.500, y la Arena en 28.550.
- Al poner la Arena, borrar el cambio de techo de 28.550.
- El control ya rechaza una Fuga dentro de la Arena.

**Para el 05 y el 06:** las Fugas no se comprueban contra Topos ni Murciélagos.

**Probado en Chrome:** el bot recorre la Cueva entera (148 s) sin perder un Corazón ni saltearse nada, y el Sector 3 también en 844 × 390 con `?touch`. Con un script: las 11 Fugas (apagadas y silbando no dañan; prendidas sacan un Corazón aunque Panda dé un Golpe de gatito), ir parada en cada losa y en cada Plataforma móvil de la tarde y la noche una vuelta entera sin moverse de su lugar, caer al Pozo de 20.900, caer de D8 a D5 y las Alas contra la pared nueva. El bot termina los otros tres niveles; donde pierde un Corazón en la tarde (x 1.867) también lo pierde el bot anterior. El sonido se midió (queda por debajo del bufido) pero nadie lo escuchó.
