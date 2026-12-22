# 02: Cueva jugable y Sector 1

**Status:** ready-for-agent

**Modelo:** Opus 5.6 (`claude-opus-5-6`)

**Blocked by:** 01; y Jefes finales mergeado en `main`.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** al terminar la Noche, o eligiéndola en el inicio, se juega la Cueva: paisaje oscuro con hongos, musgo y raíces, sin pájaros, música propia, y el Sector 1 según `diseno.md` con Pinchos, Niños y Liebres. Los Sectores que faltan son un camino llano hasta la Camita.

- [ ] Es el cuarto nivel; después de su Camita vuelve el Día, y el inicio, sus teclas, el total de Atunes y la Tabla de tiempos cuentan cuatro
- [x] Los Pinchos en paredes y techos sacan un Corazón y se distinguen de la roca
- [x] Panda, los peligros y los apoyos se ven bien sobre el fondo oscuro; la Montaña rota no aparece
- [ ] El Sector 1 coincide con el diseño y las comprobaciones del nivel pasan sin aflojarse para los otros niveles
- [x] Probado en Chrome y en 844 × 390 con `?touch`

## Comments

Quedan dos casillas sin marcar, ninguna por algo roto:

- **Cuatro niveles:** el orden, la pantalla de pausa (donde se elige el nivel, con la tecla 4) y el total de Atunes ya cuentan cuatro. Falta la Tabla de tiempos, que se hace en otra rama.
- **Sector 1 según el diseño:** el terreno, los Pozos, los Pinchos, los Niños, la Liebre y la Caja 1 son los de `diseno.md`. Falta:
  - Para el ticket 03, porque necesita la cámara arriba: el Saliente "jardín 2" (6720, 120, 180), el Churro (6810, −20) y 2 de los 7 Atunes del jardín, sobre ese Saliente. `APOYO_TOP` (190) no deja ponerlo hoy.
  - Los Topos (05) y los Murciélagos (06).

Para el 03 y el 04:

- `hechoHasta: 11000` en `CUEVA` hace que lo que sigue no se mida ni por llano ni por duración. Hay que correrlo al sumar el Sector 2, y borrarlo al terminar el 3. Los 120 s mínimos recién se cumplen contando el zigzag (decisión 6).
- El `suelo` después de 11.860 es un relleno a 470, partido en las x del diseño para que ninguna textura sea demasiado ancha.
- El techo es sólido desde y 0 hacia abajo. Con el nivel más alto, tiene que empezar en el borde de arriba del nivel (`LevelScene` y `techo()` en `features/cueva.ts`).
- Los Pinchos llevan `punta`: `abajo`, `izquierda` o `derecha`. El control exige que salgan de la roca, sea suelo o techo, y que estén a 150 px de costado de cualquier Punto de control, sin mirar la altura: los de 23.500 quedan a 100 del Punto de 23.400.
- Con techo, el llano máximo es de 1.700 px y no 1.500: el primer Trecho aprobado mide eso. Los cambios de altura del techo también lo cortan.
- El playtest no trepa la pared de 5.700: pierde dos Corazones en los Pinchos del pie y sigue desde el próximo Punto de control. A mano, con las teclas, se sube sin daño.
