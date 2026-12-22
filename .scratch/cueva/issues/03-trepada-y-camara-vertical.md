# 03: Trepada y cámara vertical

**Status:** resolved

**Modelo:** Opus 5.6 (`claude-opus-5-6`)

**Blocked by:** 02.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el Sector 2 es la trepada de `diseno.md`: el nivel puede ser más alto que una pantalla, la cámara sigue a Panda hacia arriba y abajo, y se sube de Saliente en Saliente entre Pinchos.

- [x] Se sube sin Alas; caer a un apoyo de abajo no daña y caer a un Pozo cuesta un Corazón y devuelve a un Punto de control a su altura
- [x] Las comprobaciones del nivel cubren la trepada: saltos alcanzables, Puntos de control sobre algo firme y Cajas bien ubicadas
- [x] Fondo, decorado y pantallas fijas (marcador, pausa, botones) se ven bien con la cámara arriba
- [x] Los otros tres niveles se juegan igual que antes
- [x] El script de playtest trepa
- [x] Probado en Chrome y en 844 × 390 con `?touch`; desde cada apoyo se ve el siguiente

## Comments

El Sector 2 es el de `diseno.md`, sin Topos (05) ni Murciélagos (06). La repisa del Burbujero está vacía (07).

**Cambios al diseño.** El verificador no vio que chocaban con la roca:

- Pinchos de la pared izquierda, corridos hacia arriba para que salgan de la roca y no del aire: garganta de y −20 a 150, chimenea de −440 a −280, pozo negro de −1.700 a −1.530.
- La bajada: el techo de −1.250 empieza en x 17.600 y no en 17.450. Ahí tapaba el borde del que Panda se baja caminando y el nivel no se podía pasar. El control ahora lo comprueba.
- Los Pinchos del techo de la bajada empiezan en 17.150 y no en 17.130: si no, rozaban a quien se baja apretando la derecha.

**Para el 04:**

- `hechoHasta` está en 18.200. El relleno va a y −930 hasta la Camita. Al borrar `hechoHasta`, la duración se mide con el zigzag más corto posible: con las cuatro trepadas del diseño da unos 124 s, y el mínimo es 120.
- `trepada([[x, y, ancho], ...])` crea los Salientes de una trepada (`colgante`): salen de la roca del fondo, pueden estar sobre un Pozo, y el control exige que todos se alcancen. Sirve para los fijos de la caldera; el "laguna" va parado en el suelo, como los del jardín.
- El control todavía no mide el lugar sobre una Plataforma móvil, ni el momento justo para saltar a ella: la cuenta en cualquier punto de su recorrido de costado, y solo a su altura inicial. D4 sube 180 y no pasaría.
- `features/agua.ts` dibuja las Plataformas móviles y no depende de que haya Agua. La cámara sigue a la que sube.
- Los Pinchos junto a un Punto de control ahora se miran también en altura: los de 23.500 ya no molestan al de 23.400.
- El bot trepa solo por Salientes quietos: hay que enseñarle a esperar a los que se mueven.

**Para el 07:** `floorUnder` baja a Panda al suelo del nivel antes del Show, que desde la repisa queda más de 1.000 px abajo.
**Para el 08:** en la Arena la cámara va al fondo del nivel, aunque Panda llegue volando.

**Probado en Chrome:** el bot recorre la Cueva entera sin perder un Corazón y sin saltearse nada, y también los tres niveles viejos hasta la Camita, donde la cámara nunca se mueve en vertical. A mano o con teclas de un script: caídas en la chimenea (sin daño) y al pozo negro (un Corazón, vuelve a 14.850), la repisa, el Churro del jardín, las Alas, la pausa, 844 × 390 con `?touch`, la pelea completa con el Cóndor y el Show del Mate.
