# 03: El susto y la música de Jefe

**What to build:** cuando aparece el Jefe, Panda se pone Pompuda del susto y no responde por unos 2 segundos. Durante la pelea suena un bucle de Jefe, y al vencerlo vuelve la música del nivel.

**Blocked by:** 01

**Status:** ready-for-agent

Spec: `../spec.md`

- [x] El susto dura unos 2 segundos, sin control, sin daño y sin perder Corazones
- [x] El Jefe no ataca hasta que termina el susto, y el susto se repite al volver desde la Caja
- [x] La música de Jefe es original y una sola para los tres; respeta el apagado de música y la pausa
- [x] El susto está probado en las reglas; todo probado en Chrome

## Answer

Hecho en la rama `jefes-finales`. Reglas probadas con Vitest; las peleas, probadas en Chrome con un script que manda las teclas (no a mano).
