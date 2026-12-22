# Las aventuras de Panda: pixel art, atunes, arbustos y bandurrias

Status: ready-for-agent

## Problem Statement

La base del juego está bien, pero tiene poco detalle. Panda y los demás personajes son figuras vectoriales que se deslizan sin mover las patas ni el cuerpo. No hay nada para juntar además de los churros, y el bosque tiene poca vida.

## Solution

Todo el juego pasa a pixel art, con personajes animados, con y sin Alas de vampiro. Panda junta Atunes que suman puntos. El camino suma Arbustos donde se esconden Gatitos bebé, y Bandurrias que andan en la suya y persiguen a Panda si las molesta.

## User Stories

### Pixel art y animaciones

1. Como jugador, quiero que todo el juego sea en pixel art (personajes, fondo, camino, objetos, Camita, Corazones, textos y pantallas), para que tenga un solo estilo.
2. Como jugador, quiero que el fondo conserve el nivel de detalle y las capas que tiene hoy, para que el bosque siga sintiéndose profundo.
3. Como jugador, quiero reconocer a Panda en pixel art (blanco y negro, cola negra, mancha en forma de corazón), para sentir que es mi gato.
4. Como jugador, quiero ver a Panda quieto respirando, parpadeando y moviendo la cola, para que se sienta vivo.
5. Como jugador, quiero ver a Panda caminar moviendo las patas y el cuerpo, para que no parezca que se desliza.
6. Como jugador, quiero animaciones distintas al saltar, caer y aterrizar, para sentir el peso del salto.
7. Como jugador, quiero ver el Golpe de gatito animado, para saber cuándo sale.
8. Como jugador, quiero ver una reacción de Panda al recibir daño, para enterarme del golpe.
9. Como jugador, quiero ver a Panda acomodarse y dormirse en la Camita, para sentir que gané.
10. Como jugador, quiero que todas las animaciones de Panda existan también con las Alas de vampiro, para que el poder se vea integrado.
11. Como jugador, quiero animaciones de aletear y planear, para distinguir lo que está haciendo en el aire.
12. Como jugador, quiero ver al Gatito bebé caminar, quedarse dormido y dormir.
13. Como jugador, quiero ver al Tero volar, lanzarse en picada y huir.
14. Como jugador, quiero que las plantas con espinas se mezan.
15. Como jugador, quiero que los churros y los Atunes floten y brillen, para verlos de lejos.
16. Como autor del juego, quiero aprobar el estilo viendo a Panda caminar antes de que se haga el resto, para no rehacer todos los sprites.

### Atunes

17. Como jugador, quiero juntar Atunes (latitas con un pececito en la etiqueta, sin marca), para sumar puntos.
18. Como jugador, quiero unos 60 Atunes en filas sobre el camino y en arcos sobre Pozos y saltos, para que me guíen y me desafíen.
19. Como jugador, quiero que a algunos Atunes solo se llegue con Alas de vampiro, para que valga la pena conseguirlas.
20. Como jugador, quiero ver en pantalla cuántos Atunes llevo.
21. Como jugador, quiero conservar mis Atunes al caer en un Pozo.
22. Como jugador, quiero que al quedarme sin Corazones los Atunes vuelvan a cero junto con el nivel.
23. Como jugador, quiero ver al llegar a la Camita "juntaste X de Y", para saber cómo me fue.

### Arbustos

24. Como jugador, quiero unos 6 Arbustos en el camino, 4 con un Gatito bebé escondido y 2 vacíos, para no saber cuál tiene uno.
25. Como jugador, quiero que el Arbusto se sacuda y asomen orejas y cola medio segundo antes de que salte el gatito, para que la sorpresa sea justa.
26. Como jugador, quiero que el gatito escondido no me dañe ni reciba golpes hasta que salga.
27. Como jugador, quiero que el gatito que salió camine, moleste y se duerma al ser vencido como los demás, sin volver a esconderse.

### Bandurrias

28. Como jugador, quiero ver unas 5 Bandurrias, solas o de a dos, que den unos pasos, picoteen la tierra y levanten la cabeza, para que el bosque tenga vida.
29. Como jugador, quiero perder un Corazón (o las alas) si toco una Bandurria, para tener que cuidarme.
30. Como jugador, quiero que tocarla de costado no la enoje.
31. Como jugador, quiero rebotar sin daño al saltarle encima, sin que a ella le pase nada.
32. Como jugador, quiero que la Bandurria se enoje si le salto encima o le doy un Golpe de gatito, sin poder vencerla, y que antes de perseguirme se ponga en alerta 1 segundo, con un graznido y un «!».
33. Como jugador, quiero que su compañera se enoje también, para que molestar a un par sea más arriesgado.
34. Como jugador, quiero que la Bandurria enojada me persiga a picotazos unos 4 segundos, un poco más lenta que yo, para poder escapar.
35. Como jugador, quiero que no cruce Pozos al perseguirme.
36. Como jugador, quiero que después se frene a jadear un par de segundos y vuelva a lo suyo.
37. Como jugador, quiero que tocarla mientras jadea también me dañe, para que la regla sea siempre la misma.

## Implementation Decisions

- Se mantienen Phaser, TypeScript y Vite (ADR 0001).
- Todo el arte se dibuja en código como grillas de píxeles, sin imágenes externas. Reemplaza al arte vectorial de la primera versión.
- Cada píxel del dibujo ocupa 2×2 en el juego. Panda queda un poco más grande que hoy, así que hay que revisar sus zonas de colisión y que el nivel siga siendo superable.
- El primer entregable es Panda caminando. El resto de los sprites se hace después de aprobar ese estilo.
- El módulo de reglas, sin Phaser, suma la cuenta de Atunes y el ciclo de una Bandurria: tranquila, persiguiendo (unos 4 s), jadeando (unos 2 s) y tranquila otra vez.
- El daño de una Bandurria usa la regla de golpe existente: primero las alas, después un Corazón, con la invulnerabilidad de siempre.
- La Bandurria no es un Enemigo ni un Obstáculo: no puede ser vencida.
- El reinicio del nivel repone Atunes, gatitos escondidos y Bandurrias.
- El graznido se genera por código, como los demás sonidos.

## Testing Decisions

- Un solo punto de prueba, el que ya existe: el módulo de reglas, con Vitest. Los tests verifican qué estado queda después de lo que pasa, no detalles internos.
- Se cubren: juntar Atunes, conservarlos al caer en un Pozo, volver a cero al reiniciar, enojo de la Bandurria, fin de la persecución, jadeo y regreso a la calma.
- Los tests actuales de las reglas son el antecedente a seguir.
- Dibujo, animaciones, colisiones, Arbustos, movimiento de las Bandurrias, sonido y pantallas se verifican jugando en Chrome.

## Out of Scope

- Que los Atunes den Corazones u otro premio.
- Sumar puntos por vencer enemigos.
- Guardar récords.
- Sonido al juntar un Atún y música.
- Controles táctiles, publicación en internet y más niveles.

## Further Notes

- Antes de empezar: probar la primera versión en Chrome y mergearla a `main`, porque hoy solo está en su rama.
- Este spec deja sin efecto dos puntos de la primera versión: "puntaje" fuera de alcance y arte vectorial.
- Cada feature se desarrolla en un worktree y se termina cuando está mergeada a `main` y probada en Chrome.
