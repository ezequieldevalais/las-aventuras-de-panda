# Las aventuras de Panda: las Cajas, los sonidos y la música

Status: ready-for-agent

## Problem Statement

Perder los tres Corazones cerca del final obliga a rehacer el nivel entero. Los Teros bajan en línea recta, casi desde arriba, y cuesta vencerlos. Golpear o vencer a un enemigo no suena a nada, Panda se queja con un maullido y no hay música. La pausa no responde a la P ni recuerda los controles. Los Gatitos bebé no tienen una raza reconocible.

## Solution

Cada nivel tiene dos Cajas: Panda se mete, sale, y si después pierde los tres Corazones vuelve a salir de ahí. El Tero ataca en semicírculo y llega de frente, a la altura de Panda. Los golpes, los pisotones y las derrotas suenan, Panda bufa al recibir daño y cada nivel tiene su música. La pausa funciona con P y muestra los controles. Los Gatitos bebé son siameses.

## User Stories

### Cajas

1. Como jugador, quiero dos Cajas por nivel, cerca de un tercio y de dos tercios del camino, para no repetir todo al perder.
2. Como jugador, quiero ver la Caja en el camino, para saber adónde llegar.
3. Como jugador, quiero que Panda se meta sola en la Caja al llegar y vuelva a salir, para saber que quedó guardado.
4. Como jugador, quiero que eso dure cerca de un segundo y que nada la dañe mientras tanto, para que no sea un riesgo.
5. Como jugador, quiero que la animación pase solo la primera vez que llego a cada Caja, para no frenarme si vuelvo a pasar.
6. Como jugador, quiero que al perder los tres Corazones Panda salga de la última Caja a la que llegó, para seguir desde ahí.
7. Como jugador, quiero salir con tres Corazones y sin Alas de vampiro, para tener un intento completo.
8. Como jugador, quiero conservar los Atunes que tenía al llegar a la Caja, sin que esas latitas reaparezcan, para no juntarlas dos veces.
9. Como jugador, quiero que lo demás del nivel vuelva a empezar, incluidos los Atunes que junté después de la Caja.
10. Como jugador, quiero poder volver desde la Caja todas las veces que haga falta.
11. Como jugador que no llegó a ninguna Caja, quiero empezar el nivel desde el principio, como hoy.
12. Como jugador, quiero que al caer en un Pozo o en el Agua con Corazones de sobra Panda reaparezca en el Punto de control como hoy.
13. Como jugador, quiero que cada nivel nuevo y cada partida nueva empiecen sin Cajas alcanzadas.

### Tero

14. Como jugador, quiero que el Tero baje en semicírculo, primero hasta la altura de Panda y después de frente, para poder darle un Golpe de gatito.
15. Como jugador, quiero que siga de largo, suba del otro lado y se quede ahí, para que complete el semicírculo.
16. Como jugador, quiero que solo ataque si Panda está a una distancia horizontal suficiente, para que no caiga casi vertical.
17. Como jugador, quiero que apunte a donde está Panda al empezar, para poder esquivarlo.
18. Como jugador, quiero seguir pudiendo vencerlo con un Pisotón.
19. Como jugador, quiero que al reaparecer los Teros que siguen en pie estén en su lugar original, para que no me ataquen apenas vuelvo.

### Sonidos

20. Como jugador, quiero oír un "pum" cuando el Golpe de gatito le acierta a un bicho, para saber que le di.
21. Como jugador, quiero oír un "boing" cuando Panda le salta encima a un bicho.
22. Como jugador, quiero que cada Enemigo tenga su voz al ser vencido: el Gatito bebé un mewito, el Tero un chillido y el Niño un "¡uaah!".
23. Como jugador, quiero que la Bandurria sume el "pum" o el "boing" a su graznido.
24. Como jugador, quiero que Panda bufe al recibir daño, incluida la pérdida de las Alas y la caída en un Pozo o en el Agua, en lugar de maullar.
25. Como jugador, quiero seguir oyendo el chapuzón al caer en el Agua.

### Música

26. Como jugador, quiero una melodía propia en cada nivel: alegre de día, tranquila a la tarde y suave a la noche.
27. Como jugador, quiero que la música suene bajo, para oír los efectos.
28. Como jugador, quiero apagar y prender la música con M sin perder los efectos.
29. Como jugador, quiero que la música siga apagada al reiniciar o cambiar de nivel.
30. Como jugador, quiero que la música se calle en la pausa y cuando Panda se duerme.

### Pausa

31. Como jugador, quiero pausar y reanudar con P o con Esc.
32. Como jugador, quiero ver en la pausa la lista de teclas: caminar, saltar, Golpe de gatito, música y pausa.
33. Como jugador, quiero ver la tecla M y la tecla P también en la pantalla de inicio.

### Gatitos

34. Como jugador, quiero que los Gatitos bebé sean siameses: cuerpo crema, cara, orejas, patas y cola marrón oscuro y ojos celestes.
35. Como jugador, quiero que los Gatitos bebé se muevan, se escondan y se duerman igual que hoy.

## Implementation Decisions

- La Caja es un concepto nuevo, distinto del Punto de control (ver el glosario). Cada nivel declara sus dos Cajas como datos, y cada una coincide con un Punto de control existente: el más cercano a un tercio y a dos tercios del recorrido.
- Las reglas del juego recuerdan la última Caja alcanzada y los Atunes juntados hasta ese momento. Lo que hoy es "reiniciar el nivel" reconstruye el nivel a partir de eso: Panda sale de la Caja y las latitas ya juntadas antes de ella no vuelven a aparecer. La Caja alcanzada antes sigue contando como alcanzada.
- El Atún total y el de la pantalla final cuentan cada latita una sola vez.
- Mientras Panda entra y sale de la Caja no se la controla y ningún daño la afecta.
- El vuelo del Tero reemplaza la ida y vuelta en línea recta: media vuelta que baja hasta la altura de Panda y termina del otro lado, a la misma altura de la que salió. El Tero queda ahí y el próximo ataque sale desde ese lugar. Ataca solo si la distancia horizontal está entre unos 150 px y su alcance actual.
- Todos los sonidos y la música se sintetizan con WebAudio, como hoy; no hay archivos de audio. Las melodías son originales y en loop.
- El bufido reemplaza al maullido, que se elimina.
- El cambio a siameses es solo de dibujo.
- Se mantienen Phaser, TypeScript y Vite (ADR 0001).

## Testing Decisions

- Un buen test verifica lo que se ve desde afuera (qué pasa al perder, qué disposición se acepta), no cómo está guardado.
- Dos puntos de prueba que ya existen; no se crea ninguno:
  - **Las reglas del juego**: llegar a una Caja, perder los tres Corazones y volver desde ella con tres Corazones, sin Alas y con los Atunes guardados; sin Caja, desde el principio. Sigue el estilo de los tests de reglas actuales.
  - **El control de la disposición al cargar el nivel**: rechaza un nivel que no tenga dos Cajas o que tenga una fuera de un Punto de control. Sigue el estilo de los tests de disposición actuales.
- El vuelo del Tero, los sonidos, la música, la pausa, la animación de la Caja y los siameses se verifican jugando en Chrome, en los tres niveles. El script de prueba tiene que seguir llegando a la Camita.

## Out of Scope

- Guardar el progreso al cerrar o recargar la página.
- Límite de intentos o pantalla de "perdiste".
- Botones para clickear en la pausa.
- Archivos de audio o música grabada.
- Control de volumen y silenciar los efectos.
- Cambios a los Obstáculos.

## Further Notes

- Deja sin efecto lo dicho antes sobre "no hay música" (spec de `aventuras-de-panda` y de `tarde-y-noche`) y sobre el maullido.
- El glosario ya tiene la Caja y el vuelo nuevo del Tero.
