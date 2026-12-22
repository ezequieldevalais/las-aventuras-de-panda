# Las aventuras de Panda: primera versión

Status: ready-for-agent

## Problem Statement

Quiero un juego de plataforma, al estilo de los clásicos, protagonizado por mi gato Panda, en un bosque de Bariloche. Hoy no existe: el repositorio solo tiene documentación.

## Solution

Un plataformero 2D de un solo nivel, de 2 a 3 minutos, que se juega en la compu con teclado. Panda recorre el camino del bosque, vence enemigos con golpes de gatito y pisotones, esquiva obstáculos, come churros para tener alas de vampiro y llega a su camita a dormir.

## User Stories

1. Como jugador, quiero una pantalla de inicio con el título "Las aventuras de Panda" y los controles, para saber cómo jugar antes de empezar.
2. Como jugador, quiero reconocer a Panda (blanco y negro, cola negra, mancha en forma de corazón en el lomo), para sentir que es mi gato.
3. Como jugador, quiero mover a Panda con las flechas o con A/D, para recorrer el camino.
4. Como jugador, quiero saltar con Espacio o flecha arriba, para superar obstáculos y subir a plataformas.
5. Como jugador, quiero que la cámara siga a Panda, para ver lo que viene.
6. Como jugador, quiero dar un golpe de gatito con X, hacia donde mira Panda, en el piso o en el aire, para vencer enemigos.
7. Como jugador, quiero que haya una pausa breve entre golpes, para que el golpe de gatito requiera puntería.
8. Como jugador, quiero vencer enemigos con un pisotón y rebotar un poco, para jugar como en un plataformero clásico.
9. Como jugador, quiero que el gatito bebé camine y me moleste, para tener un enemigo de piso.
10. Como jugador, quiero que el gatito bebé vencido se quede dormido, para que nadie salga lastimado.
11. Como jugador, quiero que el tero vuele y se lance en picada, para tener un enemigo desde el aire.
12. Como jugador, quiero que el tero vencido se vaya volando.
13. Como jugador, quiero plantas con espinas que no se puedan vencer, para tener que saltarlas.
14. Como jugador, quiero pozos en el camino, para tener que calcular los saltos.
15. Como jugador, quiero ver mis 3 corazones en pantalla, para saber cuánto puedo aguantar.
16. Como jugador, quiero perder un corazón si un enemigo o una planta con espinas me toca, para que haya riesgo.
17. Como jugador, quiero ser invulnerable un instante después de un golpe, para no perder todo de una vez.
18. Como jugador, quiero perder un corazón al caer en un pozo y reaparecer en el último punto de control, para no repetir todo el nivel.
19. Como jugador, quiero que sin corazones el nivel se reinicie con todos los enemigos y churros, para volver a intentarlo.
20. Como jugador, quiero encontrar 3 churros repartidos por el nivel, para conseguir el poder.
21. Como jugador, quiero que al comer un churro Panda tenga alas de vampiro, para que se note el poder.
22. Como jugador, quiero aletear hasta 3 veces antes de tocar el piso, para llegar más alto y más lejos.
23. Como jugador, quiero planear manteniendo apretado el salto, para cruzar pozos anchos.
24. Como jugador, quiero que un golpe me quite las alas en vez de un corazón, para que el poder también me proteja.
25. Como jugador, quiero que caer en un pozo con alas me quite las alas y un corazón, para que haya que usarlas a tiempo.
26. Como jugador, quiero recuperar un corazón si como un churro teniendo ya las alas, hasta un máximo de 3, para que valga la pena agarrarlo.
27. Como jugador, quiero un bosque con camino, abetos y vegetación de Bariloche en capas que se mueven a distinta velocidad, para sentir profundidad.
28. Como jugador, quiero oír saltos, golpes, maullidos y un ronroneo al dormir, para que el juego tenga vida.
29. Como jugador, quiero pausar y reanudar con Esc.
30. Como jugador, quiero que al llegar a la camita Panda se duerma, para sentir que gané.
31. Como jugador, quiero un botón para jugar de nuevo en la pantalla final.

## Implementation Decisions

- Phaser con TypeScript y Vite (ver ADR 0001).
- Las reglas del juego viven en un módulo sin dependencia de Phaser. Recibe lo que le pasa a Panda (lo tocó un enemigo u obstáculo, cayó en un pozo, comió un churro, aleteó, tocó el piso, pasó un punto de control, llegó a la camita) y determina corazones, alas, aleteos disponibles, punto de control, reinicio y victoria. La invulnerabilidad tras un golpe también es una regla.
- Las escenas de Phaser se ocupan de movimiento, colisiones, dibujo, sonido y pantallas, y le informan al módulo de reglas lo que ocurre.
- Todo el arte es caricatura vectorial dibujada en código; no hay imágenes externas.
- Los sonidos se generan por código; no hay música ni archivos de audio.
- El churro se dibuja como un sobrecito genérico con crema naranja, sin marca.
- Los puntos de control solo sirven para reaparecer después de caer en un pozo.

## Testing Decisions

- Un solo punto de prueba: el módulo de reglas, con Vitest, sin navegador.
- Los tests verifican comportamiento observable (qué estado queda después de lo que le pasa a Panda), no detalles internos.
- Se cubren daño, invulnerabilidad, alas, churros, aleteos, pozos, punto de control, reinicio y victoria.
- Movimiento, colisiones, alcance del golpe de gatito, comportamiento de enemigos, dibujo, sonido y pantallas se verifican jugando en Chrome.
- No hay tests previos en este repositorio.

## Out of Scope

- Controles táctiles y celular.
- Publicación en internet.
- Más de un nivel.
- Monedas, puntaje y bloques.
- Música y audios grabados.

## Further Notes

- Si más adelante hay un audio de Panda maullando, puede reemplazar al maullido generado.
- Cada feature se desarrolla en un worktree y se termina cuando está mergeada a `main` y probada en Chrome.
