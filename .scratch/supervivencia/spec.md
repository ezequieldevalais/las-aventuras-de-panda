# Las aventuras de Panda: Supervivencia

Status: ready-for-agent

Bocetos de las 12 Pantallas, a escala y con sus datos: `pantallas.html`, en esta misma carpeta.

## Problem Statement

El juego tiene cuatro niveles que siempre se recorren igual y terminan en la Camita. Cuando ya los pasé, no hay un modo para partidas cortas que se ponga cada vez más difícil y en el que pueda medir hasta dónde llego.

## Solution

Un modo nuevo, la Supervivencia, parecido al Snow Bros. Panda está en una Pantalla cerrada, con apoyos a distintas alturas, y tiene que vencer a todos los Enemigos para pasar a la siguiente. Cada Pantalla es más difícil, no hay final y, sin Corazones, se empieza de nuevo desde la primera. Cada 4 Pantallas se recupera un Corazón. Los 10 que llegan más lejos quedan en una tabla compartida.

## User Stories

### Entrar y salir

1. Como jugador, quiero un botón "Supervivencia" en la pantalla de inicio, disponible desde el principio, para jugar sin haber terminado los niveles.
2. Como jugador, quiero empezar siempre en la Pantalla 1, con tres Corazones y sin Alas de vampiro.
3. Como jugador, quiero poder pausar, y que en la pausa no corra el Tiempo ni se muevan los Enemigos.
4. Como jugador, quiero ir desde la pausa a cualquiera de los cuatro niveles, como hoy.

### Pasar de Pantalla

5. Como jugador, quiero ver la Pantalla entera sin que se mueva la cámara, para planear a quién vencer primero.
6. Como jugador, quiero que la Pantalla esté cerrada a los costados, para que nadie se escape.
7. Como jugador, quiero que cada una de las 12 Pantallas tenga sus propios apoyos, para que cada una se juegue distinto.
8. Como jugador, quiero atravesar los apoyos desde abajo y pararme encima, igual que en los niveles.
9. Como jugador, quiero vencer con el Pisotón y el Golpe de gatito de siempre, para no aprender controles nuevos.
10. Como jugador, quiero pasar solo a la Pantalla siguiente al vencer al último Enemigo, sin buscar una salida.
11. Como jugador, quiero un segundo de festejo y que la vista suba a la Pantalla siguiente, para sentir que avanzo.
12. Como jugador, quiero un cartel con el número de la Pantalla nueva.
13. Como jugador, quiero que los Enemigos esperen un segundo antes de arrancar, para ubicarme.
14. Como jugador, quiero ver siempre el número de Pantalla, mis Corazones y el Tiempo.
15. Como jugador, quiero que nada me dañe después de vencer al último Enemigo.

### Enemigos

16. Como jugador, quiero encontrarme de a poco con los nueve Enemigos que ya conozco, con las Bandurrias y los Chimangos, que son difíciles, tarde y pocas veces.
17. Como jugador, quiero que la Liebre vuelva a entrar si se me escapa, para poder vencerla siempre.
18. Como jugador, quiero que el Murciélago vuelva a colgarse después de su picada, por lo mismo.
19. Como jugador, quiero que el Tero nunca termine su vuelo afuera de la Pantalla.
20. Como jugador, quiero que ningún Enemigo empiece pegado a Panda.

### Dificultad

21. Como jugador, quiero que en la primera Vuelta haya cada vez más Enemigos, más tipos y un terreno más exigente.
22. Como jugador, quiero que después de la Pantalla 12 las Pantallas se repitan con más Enemigos y más rápidos, para que el modo no tenga final.
23. Como jugador, quiero ver los diseños espejados en una Vuelta sí y otra no, para que no se sientan iguales.
24. Como jugador, quiero que los avisos duren siempre lo mismo aunque los Enemigos sean más rápidos, para que siga siendo justo.
25. Como jugador, quiero que la cantidad y la velocidad tengan un tope, para que nunca sea imposible.
26. Como jugador, quiero poder escapar siempre corriendo de un Niño.

### Corazones, Alas y Pozos

27. Como jugador, quiero recuperar un Corazón al pasar las Pantallas 4, 8, 12 y así, sin pasar de tres.
28. Como jugador, quiero ver cuando recupero ese Corazón.
29. Como jugador, quiero encontrar un Churro en las Pantallas 3, 7 y 11 de cada Vuelta.
30. Como jugador, quiero conservar las Alas de vampiro entre Pantallas hasta que me golpeen o caiga en un Pozo.
31. Como jugador, quiero que al caer en un Pozo Panda pierda un Corazón y reaparezca Pompuda en su lugar inicial, con los Enemigos vencidos todavía vencidos.
32. Como jugador sin Corazones, quiero que termine la jugada, sin Cajas ni continuar.

### Final y tabla

33. Como jugador, quiero ver al final a qué Pantalla llegué y en cuánto Tiempo.
34. Como jugador, quiero jugar de nuevo o volver al inicio desde ahí.
35. Como jugador que queda entre los 10 mejores, quiero poner mi nombre con el mismo ingreso que ya existe, con el nombre anterior precargado.
36. Como jugador, quiero que gane quien llegó más lejos y, si empatamos, quien tardó menos.
37. Como jugador, quiero ver esa tabla también desde "Tablas de tiempos".
38. Como jugador sin conexión, quiero terminar igual, con un aviso de que la tabla no está disponible.

### Ambiente y celular

39. Como jugador, quiero que el paisaje y su música cambien cada 4 Pantallas.
40. Como jugador en el celular, quiero jugar con los botones de siempre, sin que tapen a Panda, a los Enemigos ni los datos de arriba.

## Implementation Decisions

### Pantallas

- **Un módulo puro nuevo de Pantallas**, sin Phaser. Recibe el número de Pantalla y devuelve todo lo que hace falta para jugarla: apoyos, suelo, lugar inicial de Panda, Enemigos, Churro, paisaje y velocidad. El mismo número da siempre lo mismo.
- **Usa la misma forma de datos que un nivel**, para que el dibujo, los apoyos y los Enemigos existentes sirvan sin duplicarlos. Una Pantalla mide 960 × 540 y no tiene Cajas, Camita, Atunes, Secreto, Arbustos, Obstáculos (salvo el Pozo) ni Jefe. Lo que hoy da por hecho que hay Cajas o Camita se saltea en este modo.
- **Los 12 diseños salen de los bocetos.** Los datos de `pantallas.html` son el punto de partida; las posiciones se ajustan jugando.
- **Cada diseño tiene una lista ordenada de 12 Enemigos.** Los primeros son los del boceto y los demás se agregan a mano. Cada Vuelta usa los primeros que le tocan, así que no hay azar.
- **Las Pantallas se revisan solas al cargar**, como los niveles: se llega a todos los apoyos sin Alas y se vuelve al lugar inicial, cada Enemigo tiene su apoyo o su lugar para colgarse, ninguno empieza a menos de 200 px de Panda y hay 12 en cada lista. Se reusan los cálculos de salto de los niveles, pero no sus reglas de Cajas, Camita y altura de apoyos.

### Curva de dificultad

Una Vuelta son 12 Pantallas.

| Vuelta | Pantallas | Enemigos | Velocidad |
|---|---|---|---|
| 1 | 1 a 12 | los del boceto (3 a 9) | normal |
| 2 | 13 a 24 | los del boceto, mínimo 8 | +15% |
| 3 | 25 a 36 | 10 | +30% |
| 4 | 37 a 48 | 12 | +45% |
| 5 en adelante | 49 o más | 12 | +60% |

- Las Vueltas pares van espejadas; las impares, no. Se espeja todo: apoyos, Pozos, lugar inicial, recorridos y hacia dónde corre la Liebre.
- La velocidad multiplica los movimientos: caminar, correr, volar y bajar en picada. No acorta los avisos (orejas, ojos, montículo) ni el rato que el Topo está afuera; en el Topo se acorta el rato bajo tierra.
- Con +60% el Niño corre a 224 y Panda a 260.
- Los cuatro niveles usan siempre la velocidad normal y no cambian.

### Enemigos en la Supervivencia

- Un Enemigo que se fue sin ser vencido sigue contando: la Pantalla no se pasa sin él.
- **Liebre:** arranca sola, sin esperar que Panda se acerque. Corre hasta el final de su apoyo o del suelo, desaparece y a los 2 segundos vuelve a asomar las orejas en su lugar.
- **Murciélago:** después de irse volando, vuelve a colgarse de su lugar a los 2 segundos.
- **Tero:** el final de su vuelo se recorta para que quede dentro de la Pantalla.
- **Bandurria:** camina su tramo de suelo como en los niveles, sin salir de la Pantalla ni meterse en un Pozo.
- **Chimango:** entra por un costado y cruza la Pantalla; 2 segundos después de salir vuelve a entrar. No entra a menos de 200 px de Panda.
- **Pájaros:** ninguno en las Pantallas 1 a 8 de la primera Vuelta, uno en cada una de la 9 a la 12 y nunca más de dos por Pantalla. Ocupan el lugar de otro Enemigo: las cantidades de la curva no cambian. La velocidad de la Vuelta acelera sus movimientos, no el aviso de la Bandurria; su persecución tiene un tope de 240, para que Panda (260) siempre pueda escapar.
- Los demás se portan igual que en los niveles. En los niveles, todos siguen exactamente como hoy.

### Reglas

- **Las reglas existentes llevan también la Supervivencia:** número de Pantalla, Enemigos que faltan, Corazones, Alas y Tiempo. Las escenas avisan que un Enemigo fue vencido; las reglas dicen si la Pantalla quedó limpia y con qué se empieza la siguiente.
- Panda no empieza dentro de una Caja.
- El Corazón se recupera al limpiar una Pantalla múltiplo de 4, con tope de tres.
- El Churro da las Alas, pero en este modo nunca da un Corazón. Si no se come, se pierde al pasar.
- Con la Pantalla limpia nada daña a Panda. Si el último Corazón se pierde antes de vencer al último Enemigo, la jugada terminó.
- Durante el segundo de espera los Enemigos no se mueven ni dañan, y Panda ya puede moverse.
- El Tiempo es de toda la jugada. No corre en la pausa, el festejo ni el paso entre Pantallas.
- Quedarse sin Corazones lleva al final, no a un reinicio.

### Escenas

- Se juega en la misma escena de los niveles, que se vuelve a armar en cada Pantalla, como hoy entre niveles.
- La cámara queda fija. Solo se mueve en el paso entre Pantallas.
- El festejo usa animaciones de Panda que ya existen.
- El paisaje avanza cada 4 Pantallas: el del primer nivel, el del segundo, el del tercero y la Cueva; en la 17 vuelve a empezar. No coincide con las Vueltas, y está bien así.
- En los tres bosques los apoyos son Ramas y en la Cueva son Salientes. La Plataforma móvil es siempre la losa colgante.
- La pantalla de tablas pasa de cuatro botones a cinco, que no entran con la separación actual: hay que reacomodarlos.

### Tabla de Supervivencia

- Cada fila tiene nombre, Pantalla y Tiempo. Orden: Pantalla de mayor a menor y después Tiempo de menor a mayor. Si empatan en todo, queda primero el que ya estaba.
- La Pantalla de la fila es la que se estaba jugando al perder.
- Entra quien llegó al menos a la Pantalla 2. No se piden Atunes.
- Es válida una Pantalla entera de 2 a 999, con un Tiempo de al menos 2 segundos por Pantalla pasada y de 6 horas como máximo. El límite de 1 hora de los niveles no sirve acá.
- Se agrega a la misma función del servidor, como una tabla más, con su propio archivo y su propia versión. Reusa la validación del nombre, el guardado condicional y el reintento. Las tablas de los niveles no cambian de formato ni de ruta.

### Scripts de prueba

- El script de playtest tiene que poder empezar en una Pantalla dada y leer cuántos Enemigos faltan.

## Testing Decisions

Una buena prueba mira lo que le pasa al jugador, no los estados internos. Tres puntos de prueba, dos de ellos existentes:

- **Reglas (existente):** vencer al último Enemigo limpia la Pantalla; el Corazón vuelve en la 4 y la 8 y nunca pasa de tres; las Alas se conservan; el Churro con Alas no da un Corazón; el Pozo quita un Corazón y no revive a nadie; sin Corazones termina; el Tiempo sigue entre Pantallas y no corre en el paso. Como referencia: las pruebas actuales de Corazones, Churros y Pozos.
- **Lógica de la tabla (existente):** orden por Pantalla y después Tiempo, empate, corte en 10, y valores válidos e inválidos en los bordes.
- **Módulo de Pantallas (nuevo):** la curva en los bordes (Pantallas 1, 12, 13, 24, 25, 37, 49 y 100), el espejado, el Churro y el paisaje que tocan, y que la revisión rechace un apoyo inalcanzable o un Enemigo sin apoyo. Las revisiones corren sobre las 12 Pantallas, normales y espejadas. Como referencia: las pruebas de los niveles.
- La vuelta de la Liebre y del Murciélago y el recorte del Tero se prueban en las funciones puras de movimiento, dentro de las pruebas de reglas.
- **En Chrome:** jugar las 12 Pantallas, el paso de la 12 a la 13, una Pantalla con +60%, el Pozo, el final, el ingreso del nombre y la tabla, también sin conexión. Repetir a 844×390 con `?touch`. Comprobar además que los cuatro niveles sigan igual.

## Out of Scope

- Envolver Enemigos y hacerlos rodar, como en el Snow Bros.
- Jefes en la Supervivencia.
- Enemigos nuevos, y Obstáculos que no sean el Pozo.
- Apurar al jugador que se queda esperando.
- Continuar una jugada o guardarla.
- Dos jugadores.
- Atunes, Secretos y Shows en este modo.
- Protección contra trampas más allá de validar los valores.

## Further Notes

- El glosario ya tiene Supervivencia, Pantalla, Vuelta y Tabla de Supervivencia.
- Los bocetos no están jugados: el alcance de los saltos está calculado, la dificultad es una estimación.
- Decisiones tomadas al escribir esta spec, sin conversarlas: el espejado alternado, los 2 segundos hasta que vuelven la Liebre y el Murciélago, el mínimo de Pantalla 2 y los límites de Tiempo de la tabla, y que el Topo solo acorte su rato bajo tierra.
- Los árboles de las Ramas pueden llenar de más una Pantalla con muchos apoyos, como "Las piedritas". Hay que mirarlo en Chrome.
