# 01: Las Cajas

**What to build:** Cada nivel tiene dos Cajas, cerca de un tercio y de dos tercios del camino. Al llegar, Panda se mete sola y vuelve a salir. Si después pierde los tres Corazones, sale de la última Caja y sigue desde ahí. Historias 1 a 13 del spec.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Dos Cajas por nivel, cada una en el Punto de control más cercano a un tercio y a dos tercios; el control de la disposición rechaza un nivel sin dos Cajas o con una fuera de un Punto de control.
- [x] Panda entra y sale en cerca de 1 segundo, sin control y sin recibir daño, solo la primera vez que llega.
- [x] Al perder los tres Corazones sale de la última Caja con tres Corazones, sin Alas de vampiro y con los Atunes que tenía al llegar; esas latitas no reaparecen y el resto del nivel vuelve a empezar.
- [x] Sin Caja alcanzada, o en un nivel o partida nuevos, se empieza desde el principio.
- [x] Caer en un Pozo o en el Agua con Corazones de sobra sigue llevando al Punto de control.
- [x] Tests de reglas y de disposición; probado en Chrome en los tres niveles.

## Answer

Hecho en la rama `cajas-y-sonidos`; tests en verde y el bot llega a la Camita en los tres niveles.
