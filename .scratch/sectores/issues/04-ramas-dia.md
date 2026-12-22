# 04: Sector de Ramas del Día

**What to build:** El Sector 2 del Día no tiene suelo: se cruza de Rama en Rama. Caer cuesta un Corazón y Panda reaparece sobre una Rama firme, en un Punto de control cada 4 o 5 saltos difíciles. Las Cajas quedan sobre suelo firme y los árboles salen de abajo de la pantalla.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] El control de niveles rechaza un Sector de Ramas incruzable sin Alas de vampiro, uno con un Punto de control en el aire y uno con un tramo largo sin Punto de control (con pruebas)
- [x] Se puede cruzar en Chrome sin Alas, también a 844×390 con `?touch`
- [x] Al reaparecer, Panda queda parada sobre la Rama y nada la daña de entrada
- [x] El bot de prueba se saltea el Sector teletransportando y llega a la Camita

## Answer

`sectoresDeRamas` en `level.ts`. Cruzado sin Alas por un script en Chrome con `?touch` (ventana grande; a 844×390 solo se revisó el dibujo). El bot llega a la Camita.
