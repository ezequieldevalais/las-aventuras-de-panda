# Las aventuras de Panda: Inicio, modo Secretos y menú de Pausa

Status: ready-for-agent

## Problem Statement

El juego abre en una pantalla de texto: un título, la lista de controles y tres botones. Para jugar un nivel que no es el primero hay que empezar y cambiarlo desde la Pausa. No hay cómo volver a mirar un Show sin jugar el nivel de nuevo, ni cómo volver atrás desde una Partida.

## Solution

Un **Inicio** donde Panda entra caminando, se sienta y hace el Lavado, con los cuatro niveles (cada uno con una captura, siempre desbloqueados), la Supervivencia, el modo **Secretos** y las Tablas de tiempos. En Secretos se mira el Show del Secreto de cada Nivel ganado. La Pausa deja de elegir niveles y pasa a continuar, volver a la última Caja, volver a empezar o volver al Inicio.

## User Stories

### Inicio

1. Como jugador, quiero que el juego abra en el Inicio, para elegir qué jugar sin empezar un nivel.
2. Como jugador, quiero ver a Panda entrar caminando hasta el medio, sentarse y lamerse, para sentir que el juego me recibe.
3. Como jugador, quiero que Panda repita el Lavado cada tanto mientras sigo en el Inicio, para que no quede quieta como un dibujo.
4. Como jugador, quiero elegir desde el primer instante, para no esperar a que termine la entrada.
5. Como jugador, quiero ver los cuatro niveles con una captura de cada uno, para reconocer cuál quiero.
6. Como jugador, quiero que los cuatro niveles estén siempre desbloqueados, para jugar cualquiera.
7. Como jugador, quiero entrar a la Supervivencia desde el Inicio.
8. Como jugador, quiero entrar al modo Secretos desde el Inicio.
9. Como jugador, quiero ver las Tablas de tiempos desde el Inicio y volver al Inicio desde ellas.
10. Como jugador con teclado, quiero elegir con una tecla: 1 a 4 los niveles, Enter el primero, S la Supervivencia, E los Secretos y T las Tablas.
11. Como jugador en el celular, quiero que las capturas, los botones y Panda entren en la pantalla y se toquen con el dedo sin errar.
12. Como jugador en el celular, quiero que al elegir qué jugar el juego pase a pantalla completa, como hoy.

### Secretos

13. Como jugador, quiero ver los cuatro Secretos, cada uno con su objeto y su nivel.
14. Como jugador, quiero que los de niveles que no gané se vean apagados con "Ganá el nivel N", para saber cómo destrabarlos.
15. Como jugador, quiero que un nivel cuente como ganado al llegar a la Camita, haya agarrado o no su Secreto.
16. Como jugador, quiero que los Niveles ganados sigan ahí cuando vuelvo a abrir el juego en ese navegador.
17. Como jugador, quiero que al elegir un Secreto se abra su nivel en ese lugar y al agarrarlo Panda vaya al centro del piso y recién ahí haga el Show.
18. Como jugador, quiero que al terminar el Show se vuelva a la lista de Secretos, para mirar otro.
19. Como jugador, quiero salir antes con Esc, P o el botón de pausa.
20. Como jugador, quiero ver el mismo Show todas las veces que quiera.
21. Como jugador, quiero que mirar un Secreto no cuente Tiempo ni Atunes, ni entre en una tabla, ni gane el nivel.
22. Como jugador, quiero volver del modo Secretos al Inicio.

### Pausa

23. Como jugador, quiero continuar, con ese botón primero y destacado, para no perder la jugada por error.
24. Como jugador, quiero volver a la última Caja, con todos los Corazones y los Atunes que tenía al llegar.
25. Como jugador, quiero que al volver a la Caja el Tiempo siga corriendo, para que la Tabla de tiempos sea justa.
26. Como jugador, quiero volver a empezar el nivel desde cero, con el Tiempo en cero y el Secreto disponible.
27. Como jugador, quiero volver al Inicio.
28. Como jugador en la Supervivencia, quiero continuar, volver a empezar desde la Pantalla 1 o volver al Inicio.
29. Como jugador, quiero que esas opciones actúen directo, sin preguntar "¿Seguro?".
30. Como jugador, quiero seguir viendo los controles en la Pausa, ya que no están en el Inicio.

### Final de nivel

31. Como jugador, quiero un botón Inicio al terminar un nivel, junto a "Seguir" o "Jugar de nuevo", que no cambian.

## Implementation Decisions

- El Inicio reemplaza a la pantalla inicial actual. No lista los controles.
- La entrada de Panda (caminar, sentarse, Lavado) usa sus animaciones de juego. Camina solo al abrir el juego; al volver al Inicio ya está sentada en el medio.
- Las capturas son cuatro imágenes fijas guardadas en el repo, sacadas del juego desde un lugar representativo de cada nivel, sin la interfaz.
- Los Niveles ganados viven en un módulo sin Phaser que recibe el almacenamiento. Si el navegador lo rechaza (modo privado), se recuerdan mientras la página esté abierta.
- El nivel se registra como ganado en el momento de llegar a la Camita, no en la pantalla final: salir en el medio no lo pierde.
- Las reglas suman el modo Secretos: la jugada empieza fuera de la Caja, con el Secreto disponible, y avisa cuando el Show terminó. La escena del nivel pone a Panda sobre el Secreto y deja la cámara en el lugar antes de que arranque el Show (el Burbujero está muy alto).
- Solo en el modo Secretos: al agarrar el Secreto, Panda se mueve al centro del piso que se ve en pantalla (en el Burbujero, al centro de su repisa) y ahí empieza el Show. Si en ese punto hay un Pozo o Agua, va al piso más cercano. Jugando un nivel, el Show sigue empezando donde lo agarra.
- En el modo Secretos, pausar o girar el celular vuelve a la lista; no se abre la Pausa.
- "Volver a la última Caja" empieza lo mismo que quedarse sin Corazones. Antes de la segunda Caja lleva al comienzo, sin reiniciar el Tiempo.
- La Pausa pierde los botones de nivel.

## Testing Decisions

- Un buen test mira lo que el jugador nota (qué está ganado, qué pasa en una jugada), no cómo se dibuja.
- Costura existente: las reglas. Ahí va el modo Secretos: empieza fuera de la Caja, el Show arranca, y al terminar lo avisa. "Volver a la última Caja" ya está cubierto por los tests de volver sin Corazones.
- Costura nueva, una sola: el módulo de Niveles ganados con un almacenamiento de mentira, incluido el que falla.
- Antecedentes: los tests de las reglas y de las tablas.
- El resto se prueba en Chrome, también a 844×390 con `?touch`: la entrada de Panda, el Inicio, los cuatro Shows desde Secretos y los botones de la Pausa y del final.

## Out of Scope

- Bloquear niveles.
- Contar como ganados los niveles terminados antes de este cambio.
- Guardar progreso entre navegadores o dispositivos.
- Guardar una Partida a medias para seguirla desde el Inicio.
- Cambiar el total de Atunes del último nivel cuando se empieza por uno del medio.
- Capturas generadas en vivo.

## Further Notes

- El rayo láser visto desde Secretos también deja la Montaña rota hasta recargar la página.
