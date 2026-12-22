# 01: Tres niveles en orden

**What to build:** Se juegan día, tarde y noche seguidos. La tarde y la noche arrancan como copias simples del día. Las descripciones de nivel tienen la misma forma y el nivel en juego se elige al arrancarlo.

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `.scratch/tarde-y-noche/spec.md`, historias 1-5.

- [x] Al llegar a la Camita se ven los Atunes del nivel y se sigue al siguiente
- [x] Cada nivel empieza con tres Corazones, sin Alas de vampiro y cero Atunes
- [x] Sin Corazones se reinicia solo el nivel actual
- [x] Al final de la noche se ve el total de Atunes y se puede jugar de nuevo desde el día
- [x] El módulo de reglas decide el nivel siguiente y el total, con tests
- [x] El control de la disposición y el script de prueba funcionan en los tres niveles
