# 06: Murciélago

**Status:** resolved

**Modelo:** Sonnet 5.6 (`claude-sonnet-5-6`)

**Blocked by:** 03.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el Enemigo Murciélago en el túnel y las trepadas, donde indica el diseño: cuelga del techo, abre los ojos, baja en picada hacia Panda y se va volando.

- [x] Se vence con Golpe de gatito o Pisotón; la picada se puede esquivar
- [x] La picada es una función pura, con pruebas
- [x] Funciona con la cámara arriba
- [x] Arte pixel original; probado en Chrome y con la tira de film

## Comments

Los 12 Murciélagos. Se despiertan con Panda debajo, a 380 px o menos de costado, y estando en pantalla; avisan 600 ms y pican adonde estaba Panda.

**Cambios al diseño.** Cuatro no entraban en pantalla desde ningún apoyo de su trepada. Se bajó el techo sobre cada una y ahora el control lo comprueba:

| Trepada | Antes | Ahora |
|---|---|---|
| Garganta | (11620, −300) | (11620, −160) |
| Chimenea | (12960, −1530) | (13400, −1430) |
| Pozo negro | (15460, −1960) | (15460, −1860) |
| Caldera | (23700, −1660) | (23700, −1550) |

**Probado en Chrome:** tira de film de la picada, Golpe de gatito y Pisotón, y los cuatro movidos desde su apoyo. El de la caldera despierta durante el último cruce (D9 a D10): falta sentir si es justo.

`film.js`: en la tira del Murciélago, Panda se ve subiendo después del golpe; en el juego vuelve al piso en menos de un segundo. No se encontró la causa en la tira.

El bot de `playtest.js` ahora se da vuelta y les pega: sin eso, los tres del Sector 3 lo dejaban sin Corazones.
