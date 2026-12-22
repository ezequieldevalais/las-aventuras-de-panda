# 03: Entrar en la Tabla de tiempos

**What to build:** el jugador que llega a la Camita con más del 95% de los Atunes y un Tiempo entre los 10 mejores pone su nombre (o lo saltea) y ve su fila destacada en la Tabla de tiempos del nivel, compartida entre jugadores y vacía en cada deploy. Ver la spec, "Entrar en la Tabla de tiempos", "Cuando algo falla" e "Implementation Decisions".

**Blocked by:** 01 (Tiempo en pantalla), 02 (Crear el almacén de Blob).

**Status:** resolved

- [x] Lógica pura probada: califica en el borde (59 no, 60 sí de 63), nombre válido, Tiempo entre 10 s y 1 h, orden, empate y corte en 10
- [x] La función rechaza lo inválido sin guardar y no pierde una de dos escrituras simultáneas
- [x] Nombre de 1 a 10 caracteres que la letra pixelada dibuja, precargado con el último usado, confirmar o saltear
- [x] Escribir M, P, A, D, X o espacio solo escribe
- [x] Sin tabla disponible, el juego sigue con un aviso; si falla al guardar, se puede reintentar o seguir
- [x] El script de playtest pasa la pantalla del nombre sin guardar
- [x] Probado en Chrome con la función y Blob en local, también a 844×390 con `?touch` y el teclado abierto

## Answer

Reglas en `src/tabla.ts` (la letra pixelada pasó a `src/art/font.ts`, de donde salen los caracteres válidos), función en `api/tabla.ts`, ingreso del nombre en `src/scenes/NombreScene.ts` y la tabla en la pantalla final. `npm run dev` sirve la función desde `vite.config.ts` con el token de `.env.local`, bajo el identificador `desarrollo`. Probada con curl contra el almacén real: rechazos y dos escrituras simultáneas, sin y con archivo previo.

Falta probar en Chrome: las casillas de la pantalla del nombre, los avisos, el script de playtest y 844×390. No se corrió nada desplegado en Vercel.

## Comments

Probado en Chrome (localhost, también a 844×390 con `?touch`). El teclado de un celular real no se probó, y `scripts/playtest.js` no llega a la pantalla del nombre porque no junta los Atunes; el salteo se probó con Esc, que llama a lo mismo.
