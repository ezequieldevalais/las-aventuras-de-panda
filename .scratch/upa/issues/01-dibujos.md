# 01: Los dibujos de Aldi, Eze y la Panda furiosa

**What to build:** los tres personajes de Upa en pixel art, con todas las poses de la lista "Poses a validar" de `../spec.md`, para que el usuario los apruebe antes de animar nada. Se muestran en imágenes grandes y también al tamaño real del juego, sobre el bosque del Día y junto a la Panda de siempre. Al presentarlos, el ticket pasa a `ready-for-human`; se cierra solo con los tres aprobados.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Aldi: pelo castaño oscuro, lacio y largo hasta la cintura, buzo verde oliva y jean entallados, con la cintura marcada, y cartera blanca y dorada con piedras de colores en el brazo; sin la cartera roja
- [x] Eze: pelo oscuro despeinado, barba, anteojos de sol con reflejo verde, musculosa negra, reloj, tatuaje en el antebrazo, short estampado fucsia, verde y negro; descalzo
- [x] Panda furiosa: verde donde era blanca, con el negro y la mancha de corazón; musculosa, cejas de furia, colmillos, shortcito violeta roto; una vez y media lo que Aldi y Eze
- [x] Están todas las poses, incluida Panda a upa en tres grados de enojo
- [x] Test de los dibujos: grillas rectangulares y colores de la paleta
- [x] Las fotos no están en el repo, y en el código no aparece "Hulk"
- [x] El usuario aprobó a Aldi
- [x] El usuario aprobó a Eze
- [x] El usuario aprobó a la Panda furiosa
- [x] Probado en Chrome: se leen bien al tamaño real, también a 844×390 con `?touch`

## Comments

2026-12-23: dibujos hechos en `src/art/upa.ts`, en la rama `upa-dibujos`, y mirados en Chrome sobre el bosque del Día. Falta que el usuario apruebe a Aldi, a Eze y a la Panda furiosa.

2026-12-23: el usuario aprobó a Eze y a la Panda furiosa. Pidió a Aldi con ropa menos holgada y más curvas; rehecha así, falta que la apruebe.

2026-12-23: segunda vuelta de Aldi, con menos cadera y más busto, a pedido del usuario; falta que la apruebe.

2026-12-23: tercera vuelta de Aldi, más flaca, a pedido del usuario; falta que la apruebe.

2026-12-23: a pedido del usuario, el pelo de Aldi llega a la cintura y no más; falta que la apruebe.

2026-12-23: el usuario aprobó a Aldi.

## Answer

Los tres personajes aprobados y todas las poses están en `src/art/upa.ts`; `MANOS` dice dónde van Aldi y Eze en la pose `levanta`. Para el ticket 05: en el celular, el botón de la izquierda tapa a quien se asome de ese lado.
