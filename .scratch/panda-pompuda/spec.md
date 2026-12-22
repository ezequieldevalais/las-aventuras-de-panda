# Panda Pompuda

Status: ready-for-agent

## Problem Statement

Cuando Panda recibe daño queda invulnerable un instante, pero eso solo se ve como un parpadeo semitransparente. No parece una gata asustada y el jugador no sabe bien cuándo la pueden volver a dañar.

## Solution

Tras perder un Corazón o las Alas de vampiro, Panda queda **Pompuda**: eriza el pelo, con la cola como un plumero, mientras dura la invulnerabilidad. Poco antes de terminar alterna entre erizada y normal, para avisar que la pueden volver a dañar.

## User Stories

1. Como jugador, quiero que Panda se erice cuando algo la daña, para sentir el golpe como la reacción de una gata.
2. Como jugador, quiero que quede Pompuda al perder un Corazón, para saber que por un instante nada que la toque la daña.
3. Como jugador, quiero que quede Pompuda al perder las Alas de vampiro, para ver que ese golpe también cuenta.
4. Como jugador, quiero que reaparezca Pompuda en el Punto de control tras caer en un Pozo o en el Agua, para que se vea igual que con cualquier otro daño.
5. Como jugador, quiero verla Pompuda quieta, caminando, saltando, cayendo, aterrizando, herida y dando un Golpe de gatito, para que no se desinfle al moverme.
6. Como jugador, quiero verla Pompuda con las Alas de vampiro (incluidos aleteo y planeo) si come un Churro antes de desinflarse, para que las dos cosas se vean a la vez.
7. Como jugador, quiero que la cola gorda y los mechones se distingan de un vistazo, para no confundirla con Panda normal.
8. Como jugador, quiero verla sin transparencia, para que el pompón se vea bien.
9. Como jugador, quiero que en los últimos 0,4 s alterne entre Pompuda y normal, para prepararme antes de quedar expuesta.
10. Como jugador, quiero que al desinflarse la puedan dañar de nuevo, ni antes ni después, para confiar en lo que veo.
11. Como jugador, quiero moverme, saltar y atacar igual que siempre estando Pompuda, para escapar del peligro.
12. Como jugador, quiero que estar Pompuda no la haga chocar con más cosas, para que verse más grande no me perjudique.
13. Como jugador, quiero que al llegar a la Camita se desinfle y se duerma, para que el nivel termine en calma.
14. Como jugador, quiero que la pausa no consuma el tiempo Pompuda, para no perderlo sin jugar.
15. Como jugador, quiero que al reiniciar el nivel empiece sin erizar, para arrancar limpio.

## Implementation Decisions

- Pompuda es el aspecto de la invulnerabilidad que ya existe: misma duración (1,5 s), mismas causas, sin cambios en las reglas de daño.
- El módulo de reglas, sin Phaser, decide cuándo Panda se ve Pompuda, incluido el aviso de los últimos 0,4 s. El juego solo pregunta y dibuja.
- El parpadeo semitransparente se elimina.
- El dibujo es pixel art propio: el generador de cuadros de Panda suma una variante erizada de todas sus animaciones, con y sin Alas de vampiro. No se escala el sprite.
- Las variantes Pompuda usan la misma grilla, la misma paleta y el mismo cuerpo de colisión que Panda normal.
- Dormirse en la Camita usa siempre los cuadros normales.
- La pose de herida y el saltito al recibir el golpe se mantienen.

## Testing Decisions

Un buen test mira lo que se observa desde afuera (está o no Pompuda, los cuadros son válidos), no cómo se cuenta el tiempo ni cómo se dibuja.

- **Reglas del juego** (principal): Pompuda tras perder un Corazón, las Alas de vampiro o caer en un Pozo; alterna en los últimos 0,4 s; deja de estarlo a los 1,5 s. Antecedente: los tests de daño e invulnerabilidad de las reglas.
- **Dibujo de Panda**: cada animación, con y sin Alas, tiene su variante Pompuda con la misma grilla y colores de la paleta. Antecedente: el test de grillas de Panda.
- Que se vea bien erizada se revisa jugando en Chrome.

## Out of Scope

- Sonido nuevo al erizarse (sigue el maullido).
- Cambios a la duración de la invulnerabilidad, a la física o al tamaño de colisión.
- Animación de transición al inflarse o desinflarse.
- Pompuda por algo que no sea daño (por ejemplo, al ver un enemigo).

## Further Notes

**Pompuda** está definida en el glosario.
