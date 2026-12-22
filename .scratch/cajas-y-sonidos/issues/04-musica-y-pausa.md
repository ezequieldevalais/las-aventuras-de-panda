# 04: Música y pausa

**What to build:** Cada nivel tiene su melodía, M la apaga o prende, y la pausa funciona con P o Esc y muestra los controles. Historias 26 a 33 del spec.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Una melodía original en loop por nivel (día alegre, tarde tranquila, noche suave), sintetizada con WebAudio, más baja que los efectos.
- [x] M apaga y prende solo la música, y la elección se mantiene al reiniciar o cambiar de nivel.
- [x] La música se calla en la pausa y cuando Panda se duerme.
- [x] P y Esc pausan y reanudan.
- [x] La pantalla de pausa y la de inicio listan caminar, saltar, Golpe de gatito, M y P/Esc.
- [ ] Probado en Chrome en los tres niveles.

## Answer

Hecho en la rama `cajas-y-sonidos`; tests en verde y el bot llega a la Camita en los tres niveles. Los sonidos y la música no se pudieron escuchar: falta que alguien los pruebe de oído.
