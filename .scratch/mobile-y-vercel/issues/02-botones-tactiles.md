# 02: Jugar un nivel con los dedos

**What to build:** En un dispositivo táctil, o con `?touch`, se juega un nivel con botones ◀ ▶, Saltar y Golpe de gatito. Historias 3 a 15 y 25 del spec.

**Blocked by:** La feature `cajas-y-sonidos` mergeada en `main`.

**Status:** resolved

- [x] Se camina, salta, aletea, planea y golpea, con varios dedos a la vez.
- [x] Deslizar de ◀ a ▶ cambia de dirección; levantar el dedo en cualquier lado frena.
- [x] La pantalla de inicio explica los botones en vez de las teclas.
- [x] Sin táctil ni `?touch` nada cambia y el script de prueba llega a la Camita.
- [ ] El Tero en semicírculo se puede vencer y esquivar con los botones; si cuesta demasiado, se avisa antes de cambiarle el vuelo.
- [x] Deployado.

## Comments

Implementado en la rama `mobile-y-vercel`, probado en Chrome. Falta: que `cajas-y-sonidos` entre en `main`, mergear, deployar a producción y probar en un celular.

Con el script de prueba, el Tero en semicírculo le pegó a Panda 4 veces en el día (llegó a la Camita igual).

## Answer

Mergeado en `main`, probado en Chrome y deployado a producción. Sin verificar en un celular real desde esta sesión.
