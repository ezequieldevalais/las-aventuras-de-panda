# 02: Upa se destraba, y Eze levanta a Panda

**What to build:** el quinto casillero de Secretos, apagado con "???" y "Destrabá los otros 4" hasta tener los cuatro niveles ganados; después, "Upa" con un corazón de beso. Al completar los cuatro, la pantalla final lo avisa. Al abrirlo empieza la escena en un claro plano del Día: Aldi y Eze entran caminando, Eze levanta a Panda y la acuna como a un bebé, y los dos la besan, con corazones y canción de cuna, mientras ella pone cada vez peor cara. Por ahora la escena termina ahí y vuelve a la lista.

**Blocked by:** 01, y el ticket 04 de `.scratch/inicio` (modo Secretos y Niveles ganados).

**Status:** ready-for-agent

- [ ] Se destraba con los cuatro niveles ganados en cualquier orden, y sigue así al recargar; no guarda ningún dato nuevo
- [ ] "¡Destrabaste un Secreto más!" sale al ganar el nivel que faltaba y no al volver a ganar
- [ ] Se abre con teclado, clic y dedo
- [ ] La duración del Show depende del Secreto: los otros cuatro siguen en 10 segundos
- [ ] Mirarlo no cuenta Tiempo ni Atunes, no entra en una tabla ni gana un nivel
- [ ] Esc, P, el botón de pausa o girar el celular vuelven a la lista sin dejar nada colgado; se puede repetir
- [ ] Sin textos en la escena; la música apagada se respeta
- [ ] Tests de las reglas (duración, fin, qué no cuenta) y de los Niveles ganados (destrabado y aviso)
- [ ] Probado en Chrome, también a 844×390 con `?touch`
