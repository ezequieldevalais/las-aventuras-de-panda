# Las aventuras de Panda: jugar en el celular y en Vercel

Status: ready-for-agent

## Problem Statement

El juego solo se puede jugar en la compu donde se corre: no tiene una URL, y todo se maneja con teclado, así que en un celular no se puede ni mover a Panda.

## Solution

El juego queda publicado en Vercel con una URL pública. En un celular en horizontal se juega con botones táctiles, y en la compu todo sigue igual que hoy.

## User Stories

### Publicación

1. Como jugador, quiero abrir el juego desde una URL, para jugarlo sin instalar nada.
2. Como autora o autor del juego, quiero compartir esa URL, para que otras personas jueguen sin cuenta ni contraseña.

### Controles táctiles

3. Como jugador en celular, quiero botones ◀ y ▶ abajo a la izquierda, para caminar con el pulgar izquierdo.
4. Como jugador en celular, quiero un botón Saltar abajo a la derecha y otro arriba de las flechas, para saltar con cualquiera de los dos pulgares.
5. Como jugador en celular con las Alas de vampiro, quiero tocar Saltar en el aire para aletear y mantenerlo para planear, igual que con la tecla.
6. Como jugador en celular, quiero un botón de Golpe de gatito junto al de Saltar.
7. Como jugador en celular, quiero caminar, saltar y golpear a la vez con varios dedos.
8. Como jugador en celular, quiero deslizar el dedo de ◀ a ▶ para cambiar de dirección sin levantarlo.
9. Como jugador en celular, quiero que Panda deje de moverse al levantar el dedo, incluso si lo levanto fuera del botón o entra una llamada.
10. Como jugador en celular, quiero botones semitransparentes en pixel art, para que no tapen el camino ni desentonen.
11. Como jugador en celular, quiero que mantener apretado un botón no seleccione texto, no haga zoom ni mueva la página.
12. Como jugador en compu, quiero no ver los botones táctiles, para que la pantalla quede como hoy.
13. Como persona que prueba el juego, quiero mostrar los botones en la compu con `?touch` en la URL.

### Pantallas

14. Como jugador en celular, quiero empezar, seguir y volver a jugar tocando los botones de las pantallas.
15. Como jugador en celular, quiero que la pantalla de inicio explique los controles táctiles en vez de las teclas.
16. Como jugador en celular, quiero un botón de Pausa arriba a la derecha.
17. Como jugador en celular, quiero un botón "Seguir" en la pausa, para volver al juego.
18. Como jugador en celular, quiero un botón de Música junto al de Pausa, para apagarla y prenderla como con la tecla M.

### Horizontal y pantalla completa

19. Como jugador en celular, quiero que el juego ocupe la pantalla en horizontal sin deformarse.
20. Como jugador en celular en vertical, quiero un cartel "Girá el celular".
21. Como jugador en celular, quiero que el juego se pause mientras está en vertical, para que no le pase nada a Panda.
22. Como jugador en celular, quiero quedar en la pausa al volver a horizontal, para seguir cuando tenga los dedos en los botones.
23. Como jugador en Android, quiero que el juego pase a pantalla completa al tocar "Jugar".
24. Como jugador en iPhone, quiero agregar el juego a inicio, con su nombre e ícono de Panda, y que abra sin las barras del navegador.
25. Como jugador en celular, quiero que los efectos y la música suenen después del primer toque.
26. Como jugador en celular con notch, quiero que ningún botón quede tapado por el notch ni por la barra de inicio.

## Implementation Decisions

- Depende de que la feature `cajas-y-sonidos` esté mergeada en `main`: la música, la tecla M y la pausa nueva salen de ahí.
- Los botones táctiles disparan las mismas acciones que las teclas. Las reglas del juego, el nivel y los enemigos no cambian.
- Un dispositivo es táctil cuando su puntero principal es grueso, o cuando la URL lleva `?touch`. El tamaño de la ventana no cuenta.
- El juego sigue en 960×540 escalado para entrar entero, centrado.
- La pantalla completa es la que ofrezca el navegador; si no la permite, se juega igual, sin mensajes.
- "Agregar a inicio" usa un manifest y un ícono propio de Panda, con orientación horizontal. No hay service worker.
- El deploy es a producción con la CLI de Vercel, como proyecto nuevo `las-aventuras-de-panda` en la cuenta `bosquedeabetos`, sin GitHub ni deploy automático. La URL de producción es pública.
- A Vercel no se suben los worktrees ni `.scratch`.
- Se mantienen Phaser, TypeScript y Vite (ADR 0001), sin dependencias nuevas.

## Testing Decisions

- No hay tests automáticos nuevos: los dos puntos de prueba existentes (las reglas del juego y el control de la disposición) no tocan la entrada ni la pantalla, y esta feature no cambia reglas. Los tests actuales tienen que seguir pasando.
- En Chrome en la compu: con `?touch` se prueban los botones, la pausa y la música; sin `?touch` nada cambia, y el script de prueba sigue llegando a la Camita.
- En un celular real, con la URL deployada, lo prueba la persona dueña del juego: multitouch, cartel de girar, pantalla completa, notch, sonido y "Agregar a inicio".

## Out of Scope

- Jugar sin conexión.
- Gestos, joystick analógico y configurar la posición o el tamaño de los botones.
- Jugar en vertical.
- Vibración y soporte de joysticks físicos.
- Dominio propio, analytics y deploy automático.
- Apps de tienda.

## Further Notes

- El glosario no cambia: los botones táctiles no son conceptos del juego.
