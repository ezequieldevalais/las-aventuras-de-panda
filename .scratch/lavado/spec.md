# Las aventuras de Panda: el Lavado

Status: ready-for-agent

## Problem Statement

Cuando dejo quieta a Panda solo respira, mueve la cola y parpadea. No se siente tan gata como podría.

## Solution

Si la dejo quieta unos segundos, Panda hace el Lavado: se sienta, se lame una pata y se la pasa por la cara, con unos lametazos suaves. Es solo un gesto: no cambia nada del juego y se corta apenas hago algo.

## User Stories

1. Como jugador, quiero que Panda se lave si la dejo quieta 5 segundos, para sentir que es una gata.
2. Como jugador, quiero verla sentarse, para distinguir el Lavado de la pose quieta.
3. Como jugador, quiero verla lamerse una pata y pasársela por la cara, para reconocer el gesto.
4. Como jugador, quiero reconocer a Panda también sentada (blanco y negro, cola negra, mancha de corazón), para que siga siendo ella.
5. Como jugador, quiero que siga mirando hacia el mismo lado, para que no parezca un salto de dibujo.
6. Como jugador, quiero que el Lavado dure unos 3 segundos y vuelva a la pose quieta, para que no sea un bucle pesado.
7. Como jugador, quiero que repita si la sigo sin tocar otros 5 segundos, para volver a verlo.
8. Como jugador, quiero que cualquier movimiento, salto o Golpe de gatito lo corte al instante, para no perder control.
9. Como jugador, quiero que un golpe recibido lo corte, para ver que me lastimaron.
10. Como jugador, quiero que la cuenta de 5 segundos arranque de cero después de cualquier acción o golpe, para que no salte en medio del juego.
11. Como jugador, quiero que no haya Lavado mientras está en el aire, porque se lava sentada y apoyada.
12. Como jugador, quiero que pueda lavarse en el suelo, en Ramas, Salientes, Rocas y Estorbos, para verlo en cualquier lugar.
13. Como jugador, quiero que pueda lavarse arriba de un kayak o un tronco flotante que la lleva, porque sigue quieta.
14. Como jugador, quiero que con Alas de vampiro se lave con las alas plegadas, para no perder de vista el poder.
15. Como jugador, quiero que el Lavado no la proteja, no la cure ni cambie lo que la daña.
16. Como jugador, quiero unos lametazos muy suaves, más bajos que el resto de los efectos, para que acompañen sin molestar.
17. Como jugador, quiero que la pausa detenga la cuenta y el gesto, para que no pase nada mientras no juego.
18. Como jugador, quiero que dentro de una Caja o ya dormida en la Camita no se lave, para no pisar esas escenas.
19. Como jugador de celular, quiero que se vea y suene igual en la pantalla chica.

## Implementation Decisions

- Las reglas (sin Phaser) deciden cuándo hay Lavado. La escena les dice si Panda está quieta: apoyada, sin apretar movimiento ni salto y sin un Golpe de gatito. La cuenta usa el tiempo de juego, como el resto de las reglas.
- "Quieta" se define por lo que hace el jugador, no por la posición: una Plataforma móvil que la lleva no corta el Lavado.
- Un golpe recibido, caer, estar en una Caja o haber ganado cortan el Lavado y ponen la cuenta en cero.
- Ciclo: 5 s quieta, 3 s de Lavado, y vuelve a contar 5 s.
- Las teclas de música y pausa no cuentan como actividad.
- Animación nueva de Panda en pixel art, dibujada en código como las demás, con sus versiones con Alas de vampiro y Pompuda (la segunda la exige el juego de animaciones aunque no se llegue a ver). Hace falta dibujar el cuerpo sentado.
- La zona que daña no cambia al sentarse.
- Lametazos sintetizados, sin archivos de audio. La tecla M apaga solo la música, así que no los afecta, igual que a los otros efectos.

## Testing Decisions

Las pruebas miran lo que pasa, no cómo está programado. No se agregan costuras nuevas.

- Reglas: no hay Lavado antes de los 5 s; empieza a los 5 s, termina a los 3 s y repite; una acción, un golpe o una caída lo cortan y reinician la cuenta; no hay Lavado en una Caja ni después de ganar.
- Dibujo: la animación nueva pasa las pruebas existentes de los cuadros de Panda (tamaño, paleta y versión Pompuda distinta).
- En Chrome, también a 844×390 con `?touch`: cómo se ve (con y sin Alas), que se corte al tocar un botón, que se vea arriba de una Plataforma móvil y que no haya errores en consola. Los lametazos los juzga el usuario de oído.

## Out of Scope

- Otros gestos de Panda (dormirse, maullar, estirarse).
- Cualquier efecto en el juego.
- Lavado en la pantalla de inicio o en la final.
- Publicar en producción (se recomienda al terminar).

## Further Notes

El término **Lavado** ya está en el glosario. Los tiempos (5 s y 3 s) se pueden ajustar al probarlo.
