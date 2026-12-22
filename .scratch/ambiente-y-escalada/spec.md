# Las aventuras de Panda: el ambiente y la escalada

Status: ready-for-agent

## Problem Statement

El terreno, las bases y los peligros se sienten aislados: simplemente aparecen, sin relación con el lugar donde están. El suelo, las bases y los Pozos se ven muy cuadrados, y el pino cortado cuadrado es muy aburrido. Los Estorbos nunca piden más que un salto.

## Solution

El bosque gana formas irregulares y decorado que explica por qué cada cosa está donde está. Ninguna base queda flotando. El pino cortado desaparece y en su lugar aparecen Derrumbes, que solo se pasan subiendo por las Ramas de árboles enteros: uno fácil de día, y tramos cada vez más largos y peligrosos a la tarde y a la noche.

## User Stories

### Ambiente

1. Como jugador, quiero que el suelo tenga bordes irregulares, pasto, raíces y piedras sueltas, para que no parezca un bloque.
2. Como jugador, quiero que las orillas de los Pozos sean rotas y desparejas, con raíces colgando y pasto que se asoma, para que parezcan parte del terreno.
3. Como jugador, quiero que el salto de cada Pozo se sienta igual que hoy, para que el cambio de dibujo no me haga fallar.
4. Como jugador, quiero que cada base sea una Rama que sale de un árbol o un saliente de roca que llega al suelo, para que nada flote en el aire.
5. Como jugador, quiero distinguir a simple vista dónde puedo pararme y qué es fondo, para no saltar a algo que no me sostiene.
6. Como jugador, quiero que las piedras y los troncos caídos tengan formas irregulares y estén asentados en el suelo, para que parezcan del lugar.
7. Como jugador, quiero ver una carpa y leña junto a los Fogones, para entender por qué hay fuego ahí.
8. Como jugador, quiero ver pasto cortado y sin cortar donde anda la Cortadora, para entender qué hace ahí.
9. Como jugador, quiero que las Plantas con espinas salgan de una mata, para que no parezcan apoyadas encima del camino.
10. Como jugador, quiero que el decorado no me frene ni me dañe.
11. Como jugador, quiero ver estos cambios en el día, la tarde y la noche, con los colores de cada uno.
12. Como jugador, quiero que de noche las Ramas, los bordes de los Pozos y los peligros se vean bien.

### Derrumbes y Ramas

13. Como jugador, quiero que un Derrumbe me corte el camino sin dañarme, para tener que buscar por dónde pasar.
14. Como jugador, quiero subir de Rama en Rama saltando, con los mismos controles de siempre.
15. Como jugador, quiero atravesar una Rama desde abajo y quedar parado encima, para que subir no sea frustrante.
16. Como jugador, quiero que caerme de una Rama sin nada debajo solo me devuelva al suelo y me deje reintentar.
17. Como jugador, quiero poder pararme sobre el Derrumbe y bajar del otro lado.
18. Como jugador, quiero árboles enteros, con copa y Ramas, en lugar del pino cortado.
19. Como jugador, quiero juntar Atunes en las Ramas, para que me marquen el recorrido.
20. Como jugador, quiero encontrar algún Churro en las Ramas altas.
21. Como jugador, quiero que no haya Enemigos caminando sobre las Ramas, para que los golpes arriba sean justos.
22. Como jugador, quiero que el Golpe de gatito y el Pisotón funcionen igual desde una Rama.
23. Como jugador con Alas de vampiro, quiero aletear por encima de parte de la escalada, como premio por conservarlas.
24. Como jugador sin Alas de vampiro, quiero poder pasar todos los Derrumbes.

### Progresión

25. Como jugador, quiero un solo Derrumbe de día, con un árbol de dos Ramas y sin peligro, para aprender a escalar.
26. Como jugador, quiero dos tramos a la tarde, de dos o tres árboles, saltando de uno a otro, con un Tero o un Chimango que moleste.
27. Como jugador, quiero dos o tres tramos a la noche, de tres o cuatro árboles, usando las tres alturas.
28. Como jugador, quiero que a la noche parte de algún tramo tenga un Pozo o Plantas con espinas debajo, para que caerse cueste.
29. Como jugador, quiero un Punto de control justo antes de cada tramo con peligro debajo, para reintentar sin repetir camino.
30. Como jugador, quiero que cada nivel siga durando unos 2 minutos.

## Implementation Decisions

- Depende de que `tarde-y-noche` (tickets 09 y 10 incluidos) esté mergeada a `main`.
- El suelo sigue siendo plano para la física. Los bordes irregulares, el pasto, las raíces, las orillas de los Pozos y el decorado son solo dibujo: las colisiones del camino y el ancho de los Pozos no cambian.
- Se mantienen Phaser, TypeScript y Vite (ADR 0001) y el pixel art dibujado en código.
- Toda base pasa a ser sólida solo desde arriba, como ya son las rocas del Agua. Una Rama es una base con un árbol detrás; un saliente de roca es una base con la roca dibujada hasta el suelo, detrás de Panda y sin colisión.
- Se baja de una Rama caminando hasta el borde. No hay tecla para dejarse caer a través.
- No hay mecánica de agarrarse ni trepar con las uñas, ni física nueva para Panda.
- El Derrumbe es un Estorbo: sólido, no daña y se puede pisar. Es más alto que un salto desde el suelo y reemplaza al pino, que se elimina de los datos, el dibujo y los tests.
- La disposición de cada nivel declara los Derrumbes y las Ramas como datos, igual que el resto. No se crea un tipo "tramo de escalada".
- Hay tres alturas de apoyo dentro de la pantalla actual, sin cámara vertical.
- El control de cada nivel al cargarlo suma:
  - cada Derrumbe se puede pasar desde el suelo saltando de apoyo en apoyo, sin Alas de vampiro;
  - una Rama puede estar sobre un Pozo o una Planta con espinas (hoy se prohíbe porque una base sólida frenaba el salto);
  - cada tramo con peligro debajo tiene un Punto de control antes.

## Testing Decisions

- Un solo punto de prueba, que ya existe: el control de la disposición de cada nivel. Los tests le dan una disposición y verifican si la acepta o la rechaza, como hoy los tests de Estorbos (que se reescriben para el Derrumbe).
- El módulo de reglas no cambia: no hay reglas nuevas.
- El dibujo, el decorado, las colisiones desde arriba y la sensación de la escalada se verifican jugando en Chrome, en los tres niveles. El script de prueba tiene que poder pasar los Derrumbes.

## Out of Scope

- Pendientes, lomas y escalones en el suelo.
- Agarrarse y trepar troncos con las uñas.
- Ramas que se rompen o se mueven.
- Enemigos que caminan sobre las Ramas.
- Cámara vertical.
- Cambiar cómo aparecen Teros, Chimangos y Niños.

## Further Notes

- El vocabulario nuevo (Derrumbe, Rama) está en el glosario, y Estorbo ya no incluye el pino.
- Deja sin efecto la historia 16 (pinos) del spec de la tarde y la noche.
