# Las Alas de vampiro: un solo aleteo

Status: ready-for-agent

## Problem Statement

Con las Alas de vampiro Panda salta desde el piso y aletea 3 veces más antes de volver a tocarlo: 4 saltos en total. El poder es demasiado fuerte.

## Solution

Con las Alas de vampiro Panda tiene 2 saltos: el del piso y 1 aleteo. Sigue pudiendo planear como hasta ahora.

## User Stories

1. Como jugador, quiero que con las Alas de vampiro Panda tenga 2 saltos en total, para que el poder ayude sin resolverme el nivel.
2. Como jugador, quiero que el segundo salto suba lo mismo que un aleteo de hoy, para que se sienta igual que antes.
3. Como jugador, quiero que apretar saltar otra vez en el aire, ya usado el aleteo, no haga nada más que dejarme planear, para saber que se me terminaron los saltos.
4. Como jugador, quiero planear manteniendo apretado saltar, antes y después del aleteo, para seguir cruzando distancias largas.
5. Como jugador, quiero recuperar el aleteo al tocar el piso o un apoyo, para volver a tener los 2 saltos.
6. Como jugador, quiero que al dejarme caer de un borde sin saltar Panda tenga 1 aleteo, para que la regla sea siempre la misma.
7. Como jugador sin Alas de vampiro, quiero seguir sin poder aletear, para que el Churro siga valiendo la pena.
8. Como jugador, quiero seguir pudiendo llegar a todos los Atunes, para poder entrar a la Tabla de tiempos.
9. Como jugador que ya figura en una Tabla de tiempos, quiero conservar mi Tiempo, para no perder lo que hice.
10. Como jugador en el teléfono, quiero la misma regla con los controles táctiles, para que el juego sea el mismo en todos lados.

## Implementation Decisions

- El único cambio de comportamiento es la cantidad de aleteos por vez en el aire, en las reglas del juego: de 3 a 1.
- La fuerza del aleteo, la velocidad al planear y la recarga al tocar el piso no cambian.
- No hay caso especial para quien se deja caer sin saltar.
- Los niveles no cambian: una simulación aproximada (sin paredes, techos ni peligros) da que todos los Atunes de los cuatro niveles se alcanzan incluso sin aletear.
- Las Tablas de tiempos se conservan.
- El glosario no cambia: la definición de Alas de vampiro no menciona cuántos aleteos son.

## Testing Decisions

- Un buen test mira lo que Panda puede hacer (si el aleteo sale o no), no el contador interno.
- Un solo punto de prueba, el que ya existe: el test de las reglas "con alas, Panda aletea hasta 3 veces antes de tocar el piso" pasa a esperar un aleteo, ninguno más, y otro después de tocar el piso.
- Planear no tiene test hoy y no cambia: se verifica jugando.
- En Chrome: con Alas, 2 saltos y planeo.

## Out of Scope

- La segunda cosa que se quería hacer junto con esta, todavía sin definir.
- Vaciar o recalcular las Tablas de tiempos.
- Mover Atunes, Churros o apoyos.

## Further Notes

No se revisó si con 3 aleteos existía algún atajo que ahora desaparece; conservar las Tablas de tiempos se decidió sin eso.
