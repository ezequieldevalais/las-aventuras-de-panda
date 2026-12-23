# Las aventuras de Panda: Tabla de tiempos

Status: ready-for-agent

## Problem Statement

Al terminar un nivel solo veo cuántos Atunes junté. No sé cuánto tardé ni puedo compararme con otros jugadores, así que no hay motivo para volver a jugar un nivel.

## Solution

Cada Partida tiene un Tiempo, a la vista mientras juego. Si llego a la Camita con más del 95% de los Atunes del nivel, puedo poner mi nombre y entrar en la Tabla de tiempos de ese nivel: los 10 mejores Tiempos, compartidos entre todos los jugadores. Se conserva entre deploys y se vacía solo cuando cambia el nivel.

## User Stories

### El Tiempo

1. Como jugador, quiero ver el Tiempo arriba mientras juego, como `1:23.4`, para saber cómo vengo.
2. Como jugador, quiero que arranque cuando empieza el nivel y se frene cuando Panda llega a la Camita.
3. Como jugador, quiero que no corra en la pausa, para poder frenar sin perder.
4. Como jugador, quiero que no corra durante el Show, para que agarrar el Secreto no me cueste 10 segundos.
5. Como jugador, quiero que siga corriendo después de caer en un Pozo o en el Agua, para que las caídas cuesten.
6. Como jugador sin Corazones, quiero que al volver desde la Caja el Tiempo siga donde estaba, para que perder no lo reinicie.
7. Como jugador, quiero que al elegir un nivel desde la pausa el Tiempo empiece de cero.
8. Como jugador, quiero que cada nivel tenga su propio Tiempo, que empieza de cero.
9. Como jugador en el celular, quiero ver el Tiempo sin que lo tapen los botones ni tape el juego.

### Entrar en la Tabla de tiempos

10. Como jugador que junta más del 95% de los Atunes y queda entre los 10 mejores, quiero que me pidan el nombre antes de la pantalla final.
11. Como jugador, quiero que se pueda perder hasta 3 Atunes y calificar igual (hacen falta 60 de 63, 67 de 70 y 75 de 78).
12. Como jugador, quiero un nombre de 1 a 10 caracteres.
13. Como jugador, quiero que no me deje escribir caracteres que el juego no puede dibujar, para ver mi nombre como lo escribí.
14. Como jugador, quiero que el último nombre que usé venga precargado, para no repetirlo en cada nivel.
15. Como jugador, quiero poder saltear el ingreso, para no entrar si no quiero.
16. Como jugador, quiero confirmar con Enter o con un botón.
17. Como jugador, quiero que escribir una letra que también es un control (M, P, A, D, X, espacio) solo escriba, sin mover nada en el juego.
18. Como jugador en el celular, quiero que se abra el teclado y ver lo que escribo aunque el teclado tape media pantalla.
19. Como jugador, quiero que cada Partida que califica entre aparte, aunque el nombre se repita.

### Ver la Tabla de tiempos

20. Como jugador, quiero ver la Tabla de tiempos del nivel en su pantalla final, con puesto, nombre y Tiempo.
21. Como jugador que acaba de entrar, quiero ver mi fila destacada.
22. Como jugador, quiero un botón en la pantalla de inicio para ver las tablas de los tres niveles.
23. Como jugador, quiero que una tabla vacía lo diga, para no pensar que se rompió.
24. Como jugador que no junté Atunes suficientes, quiero saber cuántos me faltaron para calificar.

### Cuando algo falla

25. Como jugador sin conexión o con el servidor caído, quiero terminar el nivel y seguir igual, con un aviso de que la tabla no está disponible.
26. Como jugador, quiero que si falla al guardar me lo digan y pueda reintentar o seguir.
27. Como jugador, quiero que dos personas que terminan a la vez queden las dos en la tabla.

## Implementation Decisions

- **Reglas sin Phaser:** el Tiempo vive en las reglas del juego. Avanza con el tiempo de juego, no avanza durante el Show (los 10 segundos, no la protección posterior) ni después de la Camita, y viaja en el reinicio desde una Caja, como el Secreto ya usado.
- **Lógica pura de la Tabla de tiempos:** un módulo sin Phaser ni Blob, usado por el juego y por la función: quién califica (Atunes estrictamente más del 95% del nivel), nombre válido, Tiempo razonable, inserción ordenada y corte en 10. En un empate queda primero el que ya estaba.
- **Nombre válido:** de 1 a 10 caracteres después de recortar espacios, todos dentro de los que dibuja la letra pixelada (sin las flechas).
- **Tiempo razonable:** entre 10 segundos y 1 hora.
- **Servidor:** una sola función de Vercel. Leer devuelve la tabla de un nivel; escribir recibe nivel, nombre, Tiempo y Atunes, valida con la lógica pura y devuelve la tabla actualizada. Rechaza lo inválido sin guardar.
- **Guardado:** un archivo JSON privado en Vercel Blob por nivel, con el entorno (producción, preview o desarrollo) y la versión de la tabla de ese nivel en su ruta. Los deploys la conservan; se sube la versión a mano cuando un cambio en el nivel hace que los Tiempos viejos no se puedan comparar. Se lee sin caché y se escribe de forma condicional a la versión leída, con reintento, para que no se pisen dos escrituras.
- **Dependencia nueva:** solo el SDK de Vercel Blob.
- **Ingreso del nombre:** un campo de texto real del navegador sobre el juego, para que funcione el teclado del celular. Mientras está abierto, el juego no escucha sus teclas.
- **Nombre recordado:** en el almacenamiento local del navegador; es lo único que se guarda ahí.

## Testing Decisions

Dos puntos de prueba. Una buena prueba mira lo que le pasa al jugador, no los estados internos.

- **Reglas (existente):** el Tiempo avanza, no cuenta el Show, se conserva al volver desde una Caja, se frena en la Camita y empieza de cero en el nivel siguiente. Como referencia: las pruebas de las reglas de las Cajas y del Secreto. La pausa no se prueba acá: la escena pausada no avanza el tiempo.
- **Lógica de la Tabla de tiempos (nuevo):** quién califica en el borde (59 y 60 de 63), nombres válidos e inválidos, Tiempos fuera de rango, orden, empate y corte en 10.
- La función queda muy fina y no lleva pruebas propias.
- En Chrome, con la función y Blob corriendo en local: el Tiempo en pantalla, cargar el nombre escribiendo letras que son controles, saltear, la tabla en la pantalla final y desde el inicio, el aviso sin conexión, y 844×390 con `?touch`.
- El script de playtest tiene que poder pasar la pantalla del nombre sin guardar.

## Out of Scope

- Protección contra trampas más allá de validar nombre, Tiempo y Atunes.
- Filtro de malas palabras.
- Cuentas, identidad del jugador o una fila por persona.
- Tiempo total de los tres niveles.
- Borrar las tablas de versiones viejas o sacar filas sueltas.
- Ordenar o desempatar por Atunes.

## Further Notes

- El glosario ya tiene Tiempo y Tabla de tiempos.
- Antes del primer deploy hay que crear el almacén de Blob en el proyecto de Vercel y conectarlo. No se revisaron los límites del plan gratuito.
- Volver a un deploy anterior muestra la tabla de las versiones de ese deploy.
- Cuando se implementen los Jefes finales, la pelea cuenta dentro del Tiempo. Las dos specs no se bloquean.
