# Las aventuras de Panda: la Cueva

Status: ready-for-agent

## Problem Statement

El juego tiene tres niveles y todos se recorren de izquierda a derecha por el bosque. Después de la Noche no queda nada nuevo que hacer: ni otro paisaje, ni otra forma de moverse, ni otros enemigos.

## Solution

Un cuarto y último nivel, la Cueva: oscuro, con vegetación oscura y sin pájaros. Tiene partes en las que Panda trepa y la cámara sube con Panda. Aparecen el Topo, el Murciélago, la Fuga de gas y los Pinchos; vuelven el Niño y la Liebre. Esconde un Secreto nuevo, el Burbujero, y lo cierra un Jefe nuevo, el Perro. La Camita de la Cueva es el final del juego.

| Sector | Recorrido | Qué trae |
|---|---|---|
| 1 | Túnel horizontal | Topos, Niños, Liebres, Murciélagos y Pinchos |
| 2 | Trepada vertical | Salientes, Murciélagos, Pinchos y el Burbujero |
| 3 | Túnel y una segunda trepada, sobre plataformas que se mueven | Fugas de gas, Plataformas móviles y lo anterior |

## User Stories

### El nivel

1. Como jugador, quiero que al terminar la Noche empiece la Cueva, para seguir jugando.
2. Como jugador, quiero elegir la Cueva desde la pantalla de inicio, como los otros niveles.
3. Como jugador, quiero que la Camita de la Cueva sea el final del juego, y que después vuelva el Día.
4. Como jugador, quiero un paisaje de cueva, oscuro, con hongos, musgo y raíces, para sentir que es otro lugar.
5. Como jugador, quiero ver bien a Panda, los enemigos, los peligros y los apoyos a pesar de la oscuridad.
6. Como jugador, quiero que no haya pájaros, ni de enemigos ni de decorado.
7. Como jugador, quiero una música propia de la Cueva.
8. Como jugador, quiero tres Sectores separados por Cajas y una Caja antes del Jefe, como en los otros niveles.
9. Como jugador, quiero que la Cueva sea más difícil que la Noche.
10. Como jugador, quiero juntar Atunes y Churros, y que las Alas de vampiro funcionen como siempre.
11. Como jugador, quiero que la Cueva tenga su propia Tabla de tiempos.

### Trepar

12. Como jugador, quiero que la cámara suba y baje con Panda en las trepadas, para ver adónde salto.
13. Como jugador, quiero trepar de Saliente en Saliente entre los obstáculos.
14. Como jugador, quiero poder subir cada trepada sin Alas de vampiro.
15. Como jugador, quiero que si caigo sobre un apoyo más abajo no me pase nada, para que perder altura sea el único castigo.
16. Como jugador, quiero que caer en un Pozo cueste un Corazón y me devuelva a un Punto de control cercano, a su altura.
17. Como jugador sin Corazones, quiero volver a la última Caja.
18. Como jugador, quiero ver venir los peligros de arriba antes de estar encima.
50. Como jugador, quiero que en la trepada del Sector 3 haya plataformas que se muevan, para que trepar ahí sea distinto.

### Fuga de gas

19. Como jugador, quiero ver y oír el aviso de cada Fuga de gas antes del fuego.
20. Como jugador, quiero que siga un ritmo fijo, para aprender cuándo pasar.
21. Como jugador, quiero que apagada no dañe.
22. Como jugador, quiero Fugas en el piso, en las paredes y en el techo.
23. Como jugador, quiero que el fuego me saque un Corazón como cualquier Obstáculo, y que el Golpe de gatito no le haga nada.

### Pinchos

24. Como jugador, quiero Pinchos fijos en paredes y algunos techos, que se distingan de la roca.
25. Como jugador, quiero que tocarlos me saque un Corazón, como las espinas.

### Topo

26. Como jugador, quiero un montículo de tierra que avise dónde va a salir.
27. Como jugador, quiero que asome un rato y se vuelva a esconder.
28. Como jugador, quiero vencerlo con un Golpe de gatito o un Pisotón mientras está afuera.
29. Como jugador, quiero que bajo tierra no me dañe ni se lo pueda vencer.

### Murciélago

30. Como jugador, quiero verlo colgado del techo.
31. Como jugador, quiero que abra los ojos antes de atacar.
32. Como jugador, quiero que baje en picada hacia donde estoy y después se vaya volando, para poder esquivarlo.
33. Como jugador, quiero vencerlo con un Golpe de gatito o un Pisotón.

### Niño y Liebre

34. Como jugador, quiero que el Niño y la Liebre se porten en la Cueva igual que en los otros niveles.

### Burbujero

35. Como jugador, quiero encontrar el Burbujero en una repisa lateral de la trepada, para que sea un premio por desviarme.
36. Como jugador, quiero que al agarrarlo Panda sople y las burbujas salgan por toda la pantalla.
37. Como jugador, quiero ver a Panda atraparlas con las dos patas.
38. Como jugador, quiero que dure 10 segundos, sin control ni daño, como los otros Shows.
39. Como jugador, quiero que se active una sola vez por Partida y no sume al Tiempo.

### Perro

40. Como jugador, quiero pelear con el Perro en una Arena de pantalla fija sin Pozos, Enemigos ni Obstáculos.
41. Como jugador, quiero que las reglas sean las de los otros Jefes: susto, dos Fases de 3 golpes, marcador, música de Jefe y que se vaya sin morir.
42. Como jugador, quiero un aviso antes de cada embestida en la Fase 1.
43. Como jugador, quiero que si la salto choque contra la pared y quede mareado, para pegarle.
44. Como jugador, quiero que en la Fase 2 ladre ondas que se esquivan saltando.
45. Como jugador, quiero que después de tres ladridos jadee, para pegarle.
46. Como jugador, quiero vencerlo sin Alas de vampiro.
47. Como jugador, quiero que al quedarme sin Corazones la pelea empiece desde la Fase 1.

### Celular

48. Como jugador en el celular, quiero trepar y pelear con los botones que ya hay.
49. Como jugador en el celular, quiero que en las trepadas los botones no me tapen los peligros ni el próximo apoyo.

## Implementation Decisions

- **Depende de Jefes finales:** el Perro es un cuarto Jefe sobre el mismo esqueleto de pelea; solo aporta sus ataques y su momento vulnerable. La Cueva se implementa cuando ese spec esté en `main`.
- **Altura del nivel:** hoy un nivel mide una pantalla de alto. Los datos del nivel pasan a poder ser más altos, y la cámara sigue a Panda también en vertical. Un Pozo sigue siendo caer por debajo del nivel. Los otros tres niveles no cambian.
- **Trepadas:** el nivel sigue yendo de izquierda a derecha; cada trepada sube y después el recorrido continúa arriba o vuelve a bajar. No hay un modo de juego distinto, ni botones nuevos, ni agarrarse de las paredes: se trepa saltando entre apoyos, con la física actual.
- **Apoyos:** son los Salientes y, en la trepada del Sector 3, las Plataformas móviles que ya existen, con dibujo de cueva.
- **Reglas sin Phaser:** el ciclo de la Fuga de gas, el ciclo del Topo, la picada del Murciélago y las Fases del Perro son reglas o funciones puras del tiempo, como el Fogón, la Trucha y la Liebre. La escena informa y dibuja.
- **Daño:** el del juego. Fuga de gas y Pinchos se comportan como Obstáculos; Topo y Murciélago como Enemigos.
- **Secreto:** el Burbujero es un Show más, junto al baile, el parkour y el rayo láser.
- **Comprobaciones del nivel:** hoy suponen un recorrido horizontal (dónde van las Cajas, qué se alcanza de un salto, qué es un hueco). Se extienden a las trepadas sin aflojarlas en los otros niveles.
- **Cuarto nivel:** todo lo que supone tres niveles (pantalla de inicio y sus teclas, total de Atunes, Tabla de tiempos, pruebas sobre los niveles) pasa a contar cuatro. La Montaña rota no se ve dentro de la Cueva.
- **Arte y música:** pixel art original como el resto y un bucle propio. Sin dependencias nuevas.

## Testing Decisions

- Una buena prueba verifica lo que ve el jugador (qué daña, qué se puede vencer, cuándo), no estados internos.
- **Reglas (principal):** Fuga de gas, Topo, Murciélago, las dos Fases del Perro y el Show del Burbujero. Como referencia: las pruebas del Fogón, la Trucha, la Liebre, el Secreto y la pelea de Jefe.
- **Comprobaciones del nivel:** trepadas subibles sin Alas, Puntos de control sobre algo firme, cuatro Cajas y Arena despejada. Se prueban como hoy, con el nivel inventado de las pruebas.
- **Chrome:** el script de playtest aprende a trepar y recorre la Cueva; la pelea la da por ganada. A mano: la cámara vertical, los dibujos, el Show (con la tira de film), la pelea con el Perro, y 844 × 390 con `?touch`.

## Out of Scope

- Trepar niveles anteriores o cambiar su recorrido.
- Agarrarse o escalar paredes.
- Estalactitas que caen, llaves para cerrar el gas, oscuridad que tape la vista (linterna).
- Atrapar las burbujas con el control del jugador.
- Botones o poderes nuevos.

## Further Notes

- El glosario ya tiene Cueva, Topo, Murciélago, Fuga de gas, Pinchos, Burbujero y Perro.
- Supuesto no conversado: un Churro por Sector y dos en la trepada del Sector 2, como en los otros niveles.
- Cantidades, ritmos y tiempos se ajustan jugando.
- Sugerencia de orden: primero la altura y la cámara con una trepada jugable; después Fuga de gas, Pinchos, Topo, Murciélago y Burbujero, que pueden ir en paralelo; al final el Perro.
