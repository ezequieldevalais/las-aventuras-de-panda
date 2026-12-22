# 03: Entrar en la Tabla de tiempos

**What to build:** el jugador que llega a la Camita con más del 95% de los Atunes y un Tiempo entre los 10 mejores pone su nombre (o lo saltea) y ve su fila destacada en la Tabla de tiempos del nivel, compartida entre jugadores y vacía en cada deploy. Ver la spec, "Entrar en la Tabla de tiempos", "Cuando algo falla" e "Implementation Decisions".

**Blocked by:** 01 (Tiempo en pantalla), 02 (Crear el almacén de Blob).

**Status:** ready-for-agent

- [ ] Lógica pura probada: califica en el borde (59 no, 60 sí de 63), nombre válido, Tiempo entre 10 s y 1 h, orden, empate y corte en 10
- [ ] La función rechaza lo inválido sin guardar y no pierde una de dos escrituras simultáneas
- [ ] Nombre de 1 a 10 caracteres que la letra pixelada dibuja, precargado con el último usado, confirmar o saltear
- [ ] Escribir M, P, A, D, X o espacio solo escribe
- [ ] Sin tabla disponible, el juego sigue con un aviso; si falla al guardar, se puede reintentar o seguir
- [ ] El script de playtest pasa la pantalla del nombre sin guardar
- [ ] Probado en Chrome con la función y Blob en local, también a 844×390 con `?touch` y el teclado abierto
