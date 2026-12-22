# 01: Diseño de la Cueva en papel

**Status:** resolved

**Modelo:** Opus 5.6 (`claude-opus-5-6`)

**Blocked by:** None (can start immediately).

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el mapa de la Cueva, Trecho por Trecho, en `.scratch/cueva/diseno.md`, que el usuario aprueba antes de que se programe el recorrido. Cubre los tres Sectores, la segunda trepada, las cuatro Cajas y la Arena.

Reglas de diseño:

- **Una idea por Trecho.** Cada peligro nuevo aparece primero solo y sin riesgo de caída, después combinado y al final bajo presión.
- **Ritmo.** Después de cada parte difícil hay un respiro con Atunes y sin amenazas.
- **Trepadas legibles.** Desde cada apoyo se ve el siguiente y lo que puede pegarte, con la cámara como la va a ver el jugador (960 × 540).
- **Caídas justas.** Los apoyos de abajo atajan la mayoría de los errores; los Pozos quedan para momentos puntuales.
- **Rutas opcionales.** Hay desvíos con premio; la repisa del Burbujero es uno.
- **Celular.** Nada importante queda debajo de los botones en 844 × 390.
- **Física real.** Un salto sin Alas sube unos 137 px y cruza unos 230 px en llano; el diseño deja margen respecto de esos máximos y todo se puede hacer sin Alas.

- [x] Cada Trecho dice su idea, alturas y distancias de los saltos, peligros, Atunes, Churros y Puntos de control
- [x] Un esquema (dibujo en texto) de cada trepada, a escala aproximada, marcando qué se ve en cada pantalla
- [x] La curva de dificultad está explicada y termina por encima de la Noche
- [x] La altura total del nivel y cómo se entra y se sale de cada trepada están decididas
- [x] El usuario aprobó el mapa
