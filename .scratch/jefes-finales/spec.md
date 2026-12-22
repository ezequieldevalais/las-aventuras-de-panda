# Las aventuras de Panda: Jefes finales

Status: ready-for-agent

## Problem Statement

Los niveles terminan sin un momento final: Panda camina hasta la Camita y se duerme. No hay nada que ponga a prueba lo aprendido ni que se sienta como el cierre del nivel.

## Solution

Antes de la Camita de cada nivel hay una tercera Caja y una Arena de pantalla fija donde Panda pelea contra un Jefe, más grande que cualquier Enemigo. Cada pelea tiene dos Fases de 3 golpes, con su propia forma de vencerlo. El Jefe vencido se va y Panda camina a la Camita.

| Nivel | Jefe | Fase 1 | Fase 2 | Idea |
|---|---|---|---|---|
| Día | Cóndor | Baja en picada; esquivado, queda clavado: Pisotón o Golpe de gatito | No toca el suelo: Panda trepa a las Ramas y le cae encima | Esquivar y castigar |
| Tarde | Mochilero | Camina hacia Panda; solo la mochila es vulnerable: saltarlo y pegarle por la espalda | Revolea la mochila, salen cosas volando; pegarle a la mochila mientras está en el suelo | Atacar por la espalda |
| Noche | Veterinario | Embiste con una red; si Panda la salta, se traba: pegarle | Tira vacunas; el Golpe de gatito las devuelve | Devolver lo que tira |

## User Stories

### La Caja y la Arena

1. Como jugador, quiero una Caja justo antes de cada Jefe, para no repetir el nivel si pierdo la pelea.
2. Como jugador, quiero que esa Caja me devuelva los tres Corazones, como las otras.
3. Como jugador, quiero que las otras dos Cajas sigan donde están, para que el resto del nivel no cambie.
4. Como jugador, quiero que al entrar a la Arena la pantalla quede fija, para saber que empieza la pelea.
5. Como jugador, quiero que no se pueda volver atrás ni pasar hasta vencer al Jefe.
6. Como jugador, quiero una Arena sin Pozos, Agua, Enemigos ni Obstáculos, para concentrarme en el Jefe.
7. Como jugador, quiero que la Camita se vea recién cuando tengo el camino libre, después de vencer.

### La pelea

8. Como jugador, quiero que Panda se ponga Pompuda del susto cuando aparece el Jefe, para sentir que le tiene miedo.
9. Como jugador, quiero que el susto dure unos 2 segundos sin control y no me saque Corazones.
10. Como jugador, quiero ver arriba cuántos golpes le faltan al Jefe en la Fase.
11. Como jugador, quiero que cada golpe se note en el Jefe y en el marcador.
12. Como jugador, quiero que después de un golpe el Jefe no se pueda volver a golpear hasta la próxima oportunidad, para que cada golpe se gane.
13. Como jugador, quiero que el cambio a la Fase 2 se vea claro antes de que ataque de nuevo.
14. Como jugador, quiero que cada ataque tenga un aviso antes, para poder esquivarlo.
15. Como jugador, quiero que tocar al Jefe fuera de una oportunidad me saque un Corazón, como un Enemigo.
16. Como jugador, quiero usar las Alas de vampiro si llego con ellas, como premio por cuidarlas.
17. Como jugador, quiero que cada Jefe se pueda vencer sin Alas.
18. Como jugador sin Corazones, quiero salir de la Caja del Jefe y que la pelea empiece desde la Fase 1.
19. Como jugador, quiero una música de Jefe durante la pelea, y que al vencerlo vuelva la del nivel.
20. Como jugador, quiero que la pelea se detenga al pausar.
21. Como jugador, quiero que el Jefe vencido se vaya, sin morir.
22. Como jugador, quiero que la pelea dure alrededor de un minuto, para que repetirla no canse.
23. Como jugador, quiero que el Jefe se vea más grande que cualquier Enemigo.

### Cóndor

24. Como jugador, quiero que el Cóndor del fondo sea el que baja a pelear, y desaparezca del cielo al empezar.
25. Como jugador, quiero un aviso de dónde va a caer la picada.
26. Como jugador, quiero que quede clavado en el suelo un momento, para pegarle.
27. Como jugador, quiero que en la Fase 2 pase volando a la altura de las Ramas, para caerle encima desde una más alta.

### Mochilero

28. Como jugador, quiero que darse vuelta le lleve un momento, para pegarle por la espalda.
29. Como jugador, quiero que pegarle de frente no le haga nada.
30. Como jugador, quiero un aviso antes de que revolee la mochila.
31. Como jugador, quiero esquivar el termo y las zapatillas que salen volando.
32. Como jugador, quiero que la mochila quede en el suelo un momento, para pegarle.

### Veterinario

33. Como jugador, quiero un aviso antes de que embista con la red.
34. Como jugador, quiero que al saltar la red se trabe y él quede expuesto.
35. Como jugador, quiero devolver las vacunas con el Golpe de gatito, y que al acertarle cuente como golpe.
36. Como jugador, quiero que una vacuna que me toca me saque un Corazón.

### Celular

37. Como jugador en el celular, quiero vencer a los tres Jefes con los botones que ya hay.
38. Como jugador en el celular, quiero ver la Arena entera y el marcador sin que los botones los tapen.

## Implementation Decisions

- **Reglas sin Phaser:** la pelea vive en las reglas, como la Bandurria y la Rama floja: Fase, golpes que faltan, el susto, si el Jefe es vulnerable y desde dónde, y las esperas de cada ataque. La escena informa lo que pasa (golpe, contacto, ataque terminado) y dibuja lo que las reglas dicen. Los recorridos que dependen del tiempo (picada, revoleo, vacunas) son funciones puras, como los de la Liebre o la Trucha.
- **Lo común y lo propio:** un solo esqueleto de pelea (entrada, dos Fases, marcador, salida) y cada Jefe aporta sus ataques y su momento vulnerable.
- **Datos del nivel:** cada nivel dice qué Jefe tiene y pasa a tener tres Cajas. El nivel se alarga con la Arena (un ancho de pantalla, plana) antes de la Camita. La tercera Caja está sobre un Punto de control justo antes. Las comprobaciones del nivel exigen las tres Cajas y la Arena despejada; las dos primeras siguen en los mismos lugares.
- **Daño:** el del juego: contacto o proyectil pasan por el mismo daño que un Enemigo (Alas primero, después Corazones, Pompuda). El Golpe de gatito y el Pisotón son los actuales; no hay botones nuevos.
- **Tamaño:** más alto y ancho que cualquier Enemigo, pero los que hay que saltar (Mochilero, red) se pasan con un salto desde el suelo, sin Alas.
- **Ramas del Cóndor:** la Arena del Día tiene Ramas firmes, alcanzables sin Alas.
- **Volver sin Corazones:** se reinicia desde la tercera Caja, con la pelea desde la Fase 1. El susto se repite.
- **Sin premio extra:** el Jefe no da Atunes ni Churros, y en la Arena no hay.
- **Arte y música:** pixel art original como el resto, y un bucle propio de Jefe, el mismo para los tres. Sin dependencias nuevas.

## Testing Decisions

- Un solo punto de prueba principal: las reglas. Se prueba lo que ve el jugador (golpes que cuentan y que no, cambio de Fase, victoria, reinicio desde la Fase 1, susto sin daño), no los estados internos. Como referencia: las pruebas de las reglas de la Bandurria, las Cajas y el Secreto.
- Las comprobaciones del nivel se prueban como hoy, con el nivel inventado de las pruebas.
- El script de playtest no pelea: al llegar a la Arena da la pelea por ganada y sigue hasta la Camita.
- En Chrome: las tres peleas a mano, perder en la Fase 2 y volver desde la Caja, y 844 × 390 con `?touch`.

## Out of Scope

- Jefes que mueren, puntaje o premios por vencerlos.
- Botones o poderes nuevos.
- Dificultad elegible o barra de vida continua.
- Que la Fase 2 se guarde al perder.
- Cambiar el resto del recorrido de los niveles.

## Further Notes

- El glosario ya tiene Jefe, Fase, Arena, Cóndor, Mochilero y Veterinario.
- Los tiempos (aviso, momento vulnerable, proyectiles) se ajustan jugando.
- Sugerencia de orden: primero el esqueleto con el Cóndor, después los otros dos, que pueden ir en paralelo.
