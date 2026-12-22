# 01: La Arena y el Cóndor, Fase 1

**What to build:** en el Día, después del recorrido de siempre hay una tercera Caja y una Arena. Al entrar, la pantalla queda fija y el Cóndor del cielo baja a pelear con picadas. Esquivado, queda clavado y se le pega; con 3 golpes se va volando y Panda camina a la Camita.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

- [x] El nivel del Día se alarga una pantalla plana y tiene tres Cajas; las dos primeras no se mueven
- [x] La tercera Caja está sobre un Punto de control justo antes de la Arena y devuelve los tres Corazones
- [x] En la Arena no hay Pozos, Agua, Enemigos, Obstáculos, Atunes ni Churros, y no se puede volver atrás ni pasar
- [x] El Cóndor desaparece del fondo y se ve más grande que cualquier Enemigo
- [x] Cada picada se avisa; clavado, un Pisotón o un Golpe de gatito le saca un golpe, uno por picada
- [x] Tocarlo fuera de ese momento daña como un Enemigo
- [x] Arriba se ven los golpes que faltan
- [x] Sin Corazones, Panda sale de la tercera Caja y la pelea empieza de nuevo
- [x] Los otros dos niveles siguen como hoy
- [x] La pelea se prueba en las reglas, sin Phaser, y las comprobaciones del nivel con el nivel inventado
- [x] El script de playtest da al Jefe por vencido y llega a la Camita
- [ ] Probado a mano en Chrome, también a 844×390 con `?touch`, sin que los botones tapen la Arena ni el marcador

## Answer

Hecho en la rama `jefes-finales`. Reglas probadas con Vitest; las peleas, probadas en Chrome con un script que manda las teclas (no a mano). A 844×390 la Arena y el marcador se ven enteros, pero los botones de abajo tapan en parte las dos esquinas de la Arena, como en el resto del nivel.
