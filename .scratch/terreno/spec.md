# Las aventuras de Panda: Terreno

Status: ready-for-agent

## Problem Statement

Los niveles se sienten repetitivos y el terreno casi no cambia: el suelo está a la misma altura en los tres, las Ramas del Día son una sola fila larga casi pareja, y el lago y el río repiten el mismo pedazo una y otra vez.

## Solution

El suelo pasa a tener cuatro alturas unidas por Escalones, y cada nivel se rearma como unos 16 Trechos cortos en los que dos seguidos nunca juegan igual. Algunos se hacen enteros por apoyos, con o sin suelo debajo, y hay caminos altos opcionales con los premios. Primero se entrega solo el Día, para jugarlo y ajustar; la Tarde y la Noche vienen después.

El diseño completo, con la paleta de patrones (P1 a P13), la distribución Trecho por Trecho y los datos que ya pasan las cuentas, está en `diseno.md`, en esta carpeta.

## User Stories

### Terreno

1. Como jugador, quiero que el suelo suba y baje mucho, para que cada pantalla se vea y se juegue distinta.
2. Como jugador, quiero subir un Escalón con un salto, para que se entienda de un vistazo.
3. Como jugador, quiero que dos Escalones juntos se trepen con un apoyo en el medio, para tener que buscar por dónde subir.
4. Como jugador, quiero bajar de cualquier altura sin daño cuando hay suelo, para no tener miedo de explorar.
5. Como jugador, quiero ver los Escalones dibujados como tierra cortada y gastada, para que no parezcan bloques.
6. Como jugador, quiero que Panda no se enganche en la esquina de un Escalón, para que el salto se sienta igual que siempre.
7. Como jugador en el celular, quiero ver siempre adónde voy a caer, sin que la cámara se mueva en vertical.
8. Como jugador, quiero que dos Trechos seguidos no usen el mismo patrón, para no sentir que repito.
9. Como jugador, quiero que ningún llano dure más de unos segundos, para que siempre pase algo.

### Caminos por apoyos

10. Como jugador, quiero partes que se hacen enteras saltando entre apoyos, sin suelo debajo, que suben y bajan mucho.
11. Como jugador, quiero caminos altos sobre suelo firme, para elegir por dónde ir.
12. Como jugador, quiero que el camino alto sea opcional y tenga los premios (Churros y Atunes), para que valga la pena arriesgarse.
13. Como jugador, quiero que abajo haya más Enemigos, para que la elección importe.
14. Como jugador, quiero que caerme del camino alto al suelo no me cueste nada, para volver a intentar sin castigo.
15. Como jugador, quiero que caer donde no hay suelo cueste un Corazón, como hoy.
16. Como jugador, quiero poder salir de cualquier hondonada, para no quedar trabado nunca.
17. Como jugador, quiero completar cada nivel sin Alas de vampiro.
18. Como jugador, quiero encontrar la Rama floja por primera vez donde caerme no cuesta un Corazón, para aprenderla sin castigo.

### Día

19. Como jugador, quiero que el Día sea una loma que se sube, se mira y se baja, para que tenga identidad propia.
20. Como jugador nuevo, quiero unos primeros segundos fáciles y planos, para aprender a moverme.
21. Como jugador, quiero que las Ramas del Día queden repartidas en dos Trechos cortos, para que no sean una sola fila larga.
22. Como jugador, quiero encontrar los Lentes en lo más alto, para sentir que los descubrí.
23. Como jugador, quiero que el Derrumbe no sea lo único vertical del nivel.

### Tarde y Noche

24. Como jugador, quiero que la Tarde sea mesetas, lago e islas: que empiece arriba y baje al Agua.
25. Como jugador, quiero que el lago quede partido en pedazos distintos, con islas en el medio.
26. Como jugador, quiero encontrar la primera Liebre en una playa de la Tarde.
27. Como jugador, quiero que la Noche sea una sierra, con pilares, abismos y un río que trepa.
28. Como jugador, quiero que el río tenga partes distintas entre sí: cascada, rápidos y orillas a otra altura.

### Lo que no cambia

29. Como jugador, quiero las mismas Cajas, que me devuelven los Corazones, en los mismos lugares.
30. Como jugador, quiero que cada nivel siga durando unos 2 a 3 minutos.
31. Como jugador, quiero reaparecer en un Punto de control cercano y parado sobre algo firme, a la altura que tenga ese lugar.
32. Como jugador, quiero que Enemigos, Obstáculos, Arbustos, Estorbos, Cajas y Camita estén apoyados sobre el suelo que tengan debajo, sea cual sea su altura.

## Implementation Decisions

### Terreno

- El suelo de cada nivel se describe como una lista de cambios de altura, «desde esta x, el suelo está a esta altura»: `suelo: [x, y][]`. Los pedazos de camino se siguen calculando solos y ahora se cortan también en cada Escalón.
- Alturas del suelo: 470, 400, 330 y 260. Apoyos no más arriba de 190.
- Un Escalón (70) se salta; dos (140) se trepan con un apoyo intermedio. Sin pendientes, sin techos y sin cámara vertical.
- La altura del suelo en una x se pregunta en un solo lugar, el que hoy ya responde la altura de un Punto de control. Todo lo que hoy supone suelo plano lo usa: sólidos, nacimiento y reaparición de Panda, Cajas, Camita, apoyos (troncos y Salientes llegan hasta el suelo que tengan debajo), Enemigos que caminan, Arbustos, Estorbos, Cortadoras, Fogones, Liebres, Secretos y el bot de prueba.
- El Agua sigue siempre abajo.
- Lo que camina o se queda quieto en el suelo entra entero en un pedazo parejo.

### Control de los niveles

Además de lo que ya controla, debe rechazar:

- Alturas fuera de rango.
- Un nivel que no se puede recorrer del comienzo a la Camita, de suelo en suelo y de apoyo en apoyo, sin Alas.
- Un lugar al que Panda puede llegar y del que no puede salir (por ejemplo, una hondonada sin Saliente). Es el control nuevo más importante: deja la partida trabada.
- Un Pozo demasiado ancho para las alturas de sus dos orillas, o tan angosto que se cruza caminando al bajar.
- Un Chimango que atraviesa el suelo donde cruza a Panda.
- Un llano de más de 1.500 px sin Escalón, apoyo ni Agua.

Las orillas del Agua y de las Ramas, los Estorbos, los Churros, los Secretos y los Atunes miden desde el suelo que tienen.

### Niveles

- Se mantienen el ancho, las Cajas, los temas, la Rama floja, la Chaqueta amarilla, la cantidad de Churros (4, 3 y 5), los dos Derrumbes y los 5 Teros por nivel.
- El comienzo del Día cambia; quedan fáciles solo los primeros segundos.
- Las Ramas y el Agua dejan de ser un bloque largo y se reparten en Trechos variados.
- La primera Liebre pasa del camping a la playa de la Tarde. La Noche se queda sin Liebres.
- La distribución de partida es la del anexo de `diseno.md`. Los números se pueden ajustar para que pase el control y al jugarlo.

### Entrega

1. Motor, con los tres niveles todavía planos: se tienen que ver y jugar igual que hoy. Antes de dibujar nada, probar en Chrome un Escalón y una pared.
2. Día completo, con los Lentes en su lugar. El usuario lo juega.
3. Ajuste según lo que diga.
4. Tarde y Noche, en paralelo.
5. Atunes de la Tarde y la Noche, Secretos de la Tarde y la Noche, y el control del llano para los tres niveles.

Los Atunes del Día se ubican en el paso 2, para marcar el camino alto.

## Testing Decisions

Las pruebas miran lo que pasa (nivel válido o rechazado, resultado de las reglas, juego en pantalla), no cómo está programado. No se agregan costuras nuevas.

- Control de niveles: es la costura principal. Cada regla nueva se prueba con un nivel chico inventado que la rompe; las pruebas que hoy dependen de posiciones exactas de los niveles se pasan a niveles inventados, para que rediseñar no las rompa otra vez. Los tres niveles reales pasan el control.
- Reglas: no cambian, salvo que aparezca algo sin Phaser.
- En Chrome, también a 844×390 con `?touch`: Escalones, paredes, reaparición en altura, Cajas y Camita elevadas, y sin errores en consola.
- El bot de prueba salta cuando se traba contra una pared y, si no avanza, pasa al siguiente Punto de control y lo anota. No reemplaza que el usuario juegue.

## Out of Scope

- Cámara vertical, pendientes, techos y túneles.
- Enemigos, Obstáculos, niveles, poderes o música nuevos.
- Que el bot aprenda a cruzar apoyos o Agua.
- Publicar en producción (se recomienda al terminar cada entrega).

## Further Notes

- «Trecho» y «Escalón» se suman al glosario. «Tramo» sigue siendo los apoyos encadenados por los que se trepa.
- El ticket 07 de Secretos (ubicar los tres Secretos) queda superado por este rediseño: hacerlo sobre los niveles de hoy sería trabajo doble.
- Las distancias del diseño salen de cuentas, no de jugar: hay que ajustarlas probando.
