# Las aventuras de Panda: la tarde y la noche

Status: ready-for-agent

## Problem Statement

El juego tiene un solo nivel, de día. Al llegar a la Camita se termina, y los enemigos y peligros son siempre los mismos.

## Solution

Tres niveles seguidos: día, tarde y noche. La tarde y la noche suman Niños, Chimangos, la Cortadora, Fogones, Estorbos (piedras, troncos y pinos) y tramos de Agua que solo se cruzan saltando por Plataformas móviles: el lago Nahuel Huapi a la tarde y un río con cascadas a la noche.

## User Stories

### Niveles

1. Como jugador, quiero jugar tres niveles en orden (día, tarde y noche), para que el juego dure más y cambie.
2. Como jugador, quiero ver al llegar a la Camita cuántos Atunes junté en el nivel y seguir al siguiente, para saber cómo me fue.
3. Como jugador, quiero empezar cada nivel con tres Corazones, sin Alas de vampiro y con cero Atunes.
4. Como jugador, quiero que al quedarme sin Corazones se reinicie solo el nivel en el que estoy, para no repetir lo que ya pasé.
5. Como jugador, quiero ver al final de la noche el total de Atunes de los tres niveles y poder jugar de nuevo desde el día.
6. Como jugador, quiero que la dificultad suba de un nivel al otro.
7. Como jugador, quiero que cada nivel dure unos 2 minutos.
8. Como jugador, quiero que el nivel de día quede como hoy, más algunas piedras y troncos, para aprender a saltarlos temprano.
9. Como jugador, quiero que la tarde se vea como un atardecer en Bariloche.
10. Como jugador, quiero que la noche tenga luna y estrellas, con un fondo oscuro, para que se sienta distinta.
11. Como jugador, quiero ver pasar cada tanto una estrella fugaz de noche.
12. Como jugador, quiero que de noche Panda, los enemigos y los peligros se vean bien, para no recibir golpes por no verlos.
13. Como jugador, quiero que la tarde y la noche conserven Gatitos bebé, Teros, Bandurrias, Arbustos, Churros, Atunes, Plantas con espinas y Pozos.

### Estorbos

14. Como jugador, quiero que las piedras y los troncos caídos me frenen sin dañarme, para tener que saltarlos.
15. Como jugador, quiero poder pararme encima de una piedra o un tronco.
16. Como jugador, quiero pinos más altos que un salto desde el piso, que se suben desde una piedra o una plataforma.

### Niños

17. Como jugador, quiero Niños que corran hacia Panda cuando se acerca, para que molesten de una forma distinta a los Gatitos.
18. Como jugador, quiero perder un Corazón (o las alas) si me toca un Niño.
19. Como jugador, quiero vencer a un Niño con un Golpe de gatito o un Pisotón.
20. Como jugador, quiero que el Niño vencido se siente a hacer puchero y ya no dañe, sin que parezca lastimado.

### Chimangos

21. Como jugador, quiero Chimangos que crucen volando en línea recta a distintas alturas, atravesando plataformas y pinos, para tener que mirar el aire.
22. Como jugador, quiero perder un Corazón (o las alas) si me toca un Chimango.
23. Como jugador, quiero que al Chimango no se lo pueda vencer, para distinguirlo del Tero.

### Cortadora

24. Como jugador, quiero ver a un señor en musculosa que va y viene con la cortadora de pasto.
25. Como jugador, quiero pasarlo saltando por encima, y que siempre haya lugar para hacerlo.
26. Como jugador, quiero perder un Corazón (o las alas) si toco al señor o a la cortadora, incluso desde arriba.
27. Como jugador, quiero que un Golpe de gatito no le haga nada.

### Fogones

28. Como jugador, quiero Fogones con su fogonero, que alternen entre brasa baja y llamarada alta, para tener que elegir cuándo pasar.
29. Como jugador, quiero saltar fácil el Fogón con la brasa baja y tener que esperar durante la llamarada.
30. Como jugador, quiero ver que el fuego está por subir antes de que suba, para que el golpe sea justo.
31. Como jugador, quiero perder un Corazón (o las alas) si toco el fuego.

### Agua y Plataformas móviles

32. Como jugador, quiero un tramo corto del lago Nahuel Huapi a la tarde, con kayaks que van y vienen y tablas de muelle que suben y bajan.
33. Como jugador, quiero un tramo largo de río a la noche, con troncos flotantes que van y vienen y se hunden un poco al pisarlos.
34. Como jugador, quiero que la única forma de cruzar el Agua caminando sea saltando de apoyo en apoyo.
35. Como jugador, quiero que la plataforma me lleve mientras estoy parado, para no resbalarme de ella.
36. Como jugador, quiero cascadas que cambien la altura del recorrido (abajo, medio y arriba), subiendo por rocas y troncos y bajando al dejarme caer.
37. Como jugador, quiero que caer al Agua sea como caer en un Pozo, con un chapuzón y un maullido, y volver al Punto de control.
38. Como jugador, quiero un Punto de control justo antes de cada tramo de Agua.
39. Como jugador, quiero que las Alas de vampiro sigan funcionando sobre el Agua, como premio si llego con ellas.

## Implementation Decisions

- Se mantienen Phaser, TypeScript y Vite (ADR 0001). Todo el arte es pixel art dibujado en código, con animaciones, y los sonidos nuevos (chapuzón) se generan por código.
- Los datos del nivel dejan de ser uno solo: hay tres descripciones de nivel con la misma forma, y el nivel en juego se elige al arrancarlo. Todo lo que hoy lee la disposición del único nivel (escena, features, reglas, pantallas y script de prueba) pasa a leer la del nivel actual.
- El módulo de reglas, sin Phaser, decide qué nivel sigue, el total de Atunes y el ciclo del Fogón (brasa, aviso, llamarada).
- El daño de Niños, Chimangos, Cortadora y Fogones usa la regla de golpe existente.
- El Niño es un Enemigo y usa el comportamiento común de los Enemigos. El Chimango, la Cortadora y el Fogón son Obstáculos.
- El fogonero es parte del dibujo del Fogón y no interactúa.
- Las cascadas son decorado: no empujan ni dañan. Las tres alturas entran en la pantalla actual, sin cámara vertical.
- El reinicio de un nivel repone todo lo de ese nivel, como hoy.
- El control automático de cada nivel al cargarlo se extiende a los tres y suma: los saltos entre Plataformas móviles son posibles, cada tramo de Agua tiene un Punto de control antes, los Estorbos se pueden superar y no hay nada peligroso sobre un punto de reaparición.

## Testing Decisions

- Los puntos de prueba son los que ya existen, sin agregar otros: el módulo de reglas con Vitest y el control de la disposición de cada nivel, que corre con los tests. Los tests verifican qué estado queda después de lo que pasa, no detalles internos.
- Reglas: paso de nivel, reinicio del nivel actual, estado inicial de cada nivel, total de Atunes y ciclo del Fogón.
- Dibujo, animaciones, colisiones, movimiento de enemigos, plataformas y pantallas se verifican jugando en Chrome, con el script de prueba. El script tiene que poder arrancar en cualquiera de los tres niveles.

## Out of Scope

- Selector de niveles y guardar el progreso o récords.
- Cámara vertical.
- Linterna o visión reducida de noche.
- Rocas resbalosas y corriente que empuje.
- Música, controles táctiles y publicación en internet.

## Further Notes

- Este spec deja sin efecto "más niveles" fuera de alcance, del spec de pixel art.
- El vocabulario nuevo (Niño, Chimango, Fogón, Cortadora, Estorbo, Agua, Plataforma móvil) está en el glosario.
- Cada feature se desarrolla en un worktree y se termina cuando está mergeada a `main` y probada en Chrome.
