# 02: Cueva jugable y Sector 1

**Status:** resolved

**Modelo:** Opus 5.6 (`claude-opus-5-6`)

**Blocked by:** 01; y Jefes finales mergeado en `main`.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** al terminar la Noche, o eligiéndola en el inicio, se juega la Cueva: paisaje oscuro con hongos, musgo y raíces, sin pájaros, música propia, y el Sector 1 según `diseno.md` con Pinchos, Niños y Liebres. Los Sectores que faltan son un camino llano hasta la Camita.

- [x] Es el cuarto nivel; después de su Camita vuelve el Día, y el inicio, sus teclas, el total de Atunes y la Tabla de tiempos cuentan cuatro
- [x] Los Pinchos en paredes y techos sacan un Corazón y se distinguen de la roca
- [x] Panda, los peligros y los apoyos se ven bien sobre el fondo oscuro; la Montaña rota no aparece
- [x] El Sector 1 coincide con el diseño y las comprobaciones del nivel pasan sin aflojarse para los otros niveles
- [x] Probado en Chrome y en 844 × 390 con `?touch`

## Comments

Queda una casilla sin marcar, y no por algo roto:

- **Sector 1 según el diseño:** el terreno, los Pozos, los Pinchos, los Niños, la Liebre, la Caja 1 y el jardín completo (ticket 03) son los de `diseno.md`. Falta:
  - Los Topos (05) y los Murciélagos (06).

La Tabla de tiempos ya cuenta cuatro niveles, y el ticket 03 resolvió lo que quedaba anotado acá para él: `hechoHasta`, el techo sólido hasta arriba, la altura de los Pinchos junto a un Punto de control y el bot en la pared de 5.700.

- Los Pinchos llevan `punta`: `abajo`, `izquierda` o `derecha`. El control exige que salgan de la roca, sea suelo o techo.
- Con techo, el llano máximo es de 1.700 px y no 1.500: el primer Trecho aprobado mide eso. Los cambios de altura del techo también lo cortan.

- Resuelto: lo único del Sector 1 que falta son los Topos y los Murciélagos, que son los tickets 05 y 06.
