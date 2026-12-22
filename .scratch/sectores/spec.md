# Las aventuras de Panda: Sectores

Status: ready-for-agent

## Problem Statement

El juego se siente repetitivo: entre una Caja y otra el terreno es siempre el mismo camino, con muchos Teros (13 en el Día, 20 en la Tarde, 25 en la Noche). Hay pocos Churros y llegar a una Caja no cura. En teléfonos chicos o lentos (visto en un Moto G72) el botón Saltar a veces no hace nada.

## Solution

Cada nivel queda dividido en tres Sectores, separados por las Cajas, cada uno con su terreno y algo propio. Aparecen la Rama floja, la Chaqueta amarilla, la Liebre y la Trucha; hay menos Teros y más Churros; al llegar a una Caja Panda recupera todos sus Corazones; y cada toque en Saltar salta.

| Nivel | Sector 1 | Sector 2 | Sector 3 |
|---|---|---|---|
| Día | Bosque de introducción, como hoy | Ramas: no hay suelo y algunas se caen | Bosque con la Chaqueta amarilla |
| Tarde | Bosque con Niños y Chimangos | Lago tranquilo, todo Agua | Camping: Fogones, Cortadoras y la Liebre |
| Noche | Bosque oscuro, mezcla de lo anterior | Ramas con Plantas con espinas, más flojas | Río bravo: apoyos más rápidos y Truchas |

## User Stories

### Sectores

1. Como jugador, quiero que el terreno cambie después de cada Caja, para no jugar lo mismo tres veces.
2. Como jugador, quiero que el Sector 1 del Día siga como hoy, para aprender a jugar antes de que se complique.
3. Como jugador, quiero un Sector de Ramas en el Día, donde solo se avanza saltando entre ellas.
4. Como jugador, quiero volver al bosque en el Sector 3 del Día con un enemigo que no conocía.
5. Como jugador, quiero que el Sector 1 de la Tarde sea un bosque con Niños y Chimangos.
6. Como jugador, quiero que el Sector 2 de la Tarde sea todo lago, con apoyos que se mueven poco.
7. Como jugador, quiero que el Sector 3 de la Tarde sea un camping con Fogones, Cortadoras y Liebres.
8. Como jugador, quiero que el Sector 1 de la Noche mezcle lo aprendido.
9. Como jugador, quiero que el Sector 2 de la Noche sea de Ramas con espinas y más Ramas flojas.
10. Como jugador, quiero que el río bravo sea lo último y lo más difícil del juego.
11. Como jugador, quiero que cada nivel siga durando unos 2 a 3 minutos.

### Ramas y Rama floja

12. Como jugador, quiero que caerme en un Sector de Ramas cueste un Corazón, como un Pozo.
13. Como jugador, quiero reaparecer en un Punto de control cercano (cada 4 o 5 saltos difíciles), parado sobre algo firme, para no repetir todo el Sector.
14. Como jugador sin Corazones, quiero volver a la última Caja, como hoy.
15. Como jugador, quiero que la Rama floja se vea seca y sin pasto, para reconocerla antes de saltar.
16. Como jugador, quiero que tiemble al pisarla y se caiga medio segundo después, para tener tiempo de saltar.
17. Como jugador, quiero que vuelva a aparecer a los pocos segundos, para no quedar trabado.
18. Como jugador, quiero encontrar las Ramas flojas en su lugar cuando reaparezco.
19. Como jugador, quiero poder cruzar cada Sector de Ramas sin Alas de vampiro.

### Enemigos y Obstáculos

20. Como jugador, quiero una Chaqueta amarilla que vuela en zigzag a la altura de Panda.
21. Como jugador, quiero vencerla con un Golpe de gatito o un Pisotón.
22. Como jugador, quiero ver las orejas de la Liebre asomar antes de que aparezca.
23. Como jugador, quiero que la Liebre venga corriendo a los saltos y siga de largo.
24. Como jugador, quiero vencer a la Liebre con un Golpe de gatito o un Pisotón, o saltarla.
25. Como jugador, quiero un aviso en el Agua antes de que salte la Trucha.
26. Como jugador, quiero que la Trucha salte en arco y solo se pueda esquivar.
27. Como jugador, quiero que los enemigos nuevos vuelvan a salir en Sectores posteriores, para que la dificultad se acumule.
28. Como jugador, quiero ver unos 4 o 5 Teros por nivel, solo en Sectores de bosque.

### Churros

29. Como jugador, quiero un Churro por Sector, y dos en los Sectores de Ramas y en el río bravo.
30. Como jugador, quiero que en Ramas y Agua el Churro cueste alcanzarlo y lo cuide una Chaqueta amarilla, para que sea un premio.
31. Como jugador, quiero que las Alas de vampiro funcionen igual en Ramas y Agua.

### Caja y salto

32. Como jugador, quiero recuperar los tres Corazones al llegar a una Caja.
33. Como jugador en celular, quiero que cada toque en Saltar salte, aunque sea muy corto.
34. Como jugador en celular, quiero que tocar un botón Saltar salte aunque el otro pulgar siga apoyado en el otro.
35. Como jugador en compu, quiero que el salto, el aleteo y el planeo sigan igual.

## Implementation Decisions

### Niveles

- El ancho de los niveles y la posición de las Cajas se mantienen salvo que un Sector necesite otra cosa. Las Cajas están sobre suelo firme.
- Un Sector de Ramas es un hueco sin suelo, mucho más ancho que un salto. Los datos del nivel tienen que poder expresarlo, igual que expresan el Agua.
- Los Puntos de control pasan a tener altura, para reaparecer sobre una Rama o apoyo firme.
- El control de niveles exige, en un Sector de Ramas: que se pueda cruzar de apoyo en apoyo sin Alas, contando las Ramas flojas; que cada Punto de control esté sobre algo firme; y que no queden tramos largos sin Punto de control.
- En un Sector de Ramas los árboles salen de abajo de la pantalla, no del suelo.
- El lago de la Tarde pasa del final al Sector 2. El río de la Noche queda en el Sector 3, y se acorta o alarga hasta ocuparlo.

### Reglas

- Llegar a una Caja por primera vez deja los Corazones al máximo.
- Los tiempos de la Rama floja (firme, tiembla, caída, vuelve) y los movimientos de la Chaqueta amarilla, la Liebre y la Trucha viven en las reglas, sin Phaser, como el ciclo del Fogón y el ataque del Tero.
- Cada cosa nueva es una feature propia, como las que ya hay.
- La Chaqueta amarilla y la Liebre son Enemigos; la Trucha es un Obstáculo y no admite Rebote.

### Salto táctil

- Causa probable, vista en el código de Phaser y no reproducida en un G72: el salto pregunta una vez por cuadro si la tecla está "recién apretada", y soltarla antes de ese cuadro borra la marca. El salto y el aleteo tienen que responder al evento de apretar, como ya hace el Golpe de gatito.
- Segundo caso: los dos botones Saltar comparten tecla, así que apretar uno con el otro sostenido no vuelve a avisar.
- El planeo sigue dependiendo de mantener apretado.

### Entrega

- Primero: salto táctil, Corazones en la Caja, menos Teros en los tres niveles y el Día completo (Ramas, Rama floja, Chaqueta amarilla, Churros). El usuario lo juega.
- Después: Tarde (lago, camping, Liebre) y Noche (Ramas con espinas, río bravo, Trucha).

## Testing Decisions

Las pruebas miran lo que pasa (resultado de las reglas, nivel válido, juego en pantalla), no cómo está programado. No se agregan costuras nuevas.

- Reglas: la Caja cura; ciclo de la Rama floja; movimientos de Chaqueta, Liebre y Trucha.
- Control de niveles: un Sector de Ramas incruzable, sin Punto de control o con uno en el aire se rechaza; los tres niveles son válidos. Las pruebas del Agua de la Tarde se ajustan a la nueva posición del lago.
- En Chrome, también a 844×390 con `?touch`: Sectores nuevos, enemigos, Caja, y sin errores en consola.
- Salto: en Chrome, apretar y soltar en el mismo cuadro tiene que hacer saltar a Panda (antes del arreglo no salta). En el Moto G72 lo prueba el usuario.
- El bot de prueba se saltea los Sectores de Ramas teletransportando, como hace con el Agua. Las Ramas se prueban a mano y jugando.

## Out of Scope

- El Visón.
- Niveles nuevos, poderes nuevos o música nueva.
- Que el bot aprenda a cruzar Ramas o Agua.
- Publicar en producción (se recomienda al terminar).

## Further Notes

- El glosario ya tiene Sector, Rama floja, Chaqueta amarilla, Liebre y Trucha.
- Los tiempos, las velocidades y las cantidades de enemigos nuevos se ajustan jugando.
