# 04: Modo Secretos

**What to build:** el juego registra los Niveles ganados al llegar a la Camita y el Inicio suma Secretos (ver `../spec.md`): los cuatro Secretos con su objeto y nivel, apagados con "Ganá el nivel N" los no ganados. Al elegir uno se abre su nivel en ese lugar, Panda hace su Show y se vuelve a la lista. Las reglas suman este modo; los Niveles ganados van en un módulo sin Phaser que recibe el almacenamiento.

**Blocked by:** 01.

**Status:** ready-for-agent

- [ ] Llegar a la Camita deja el nivel ganado, también si se sale antes de la pantalla final, y sigue así al recargar
- [ ] Si el navegador rechaza el almacenamiento, se recuerda mientras la página esté abierta
- [ ] Los cuatro Shows se ven enteros desde Secretos (incluido el Burbujero, en su repisa) y se pueden repetir
- [ ] En Secretos, al agarrarlo Panda va al centro del piso que se ve (en el Burbujero, al de su repisa; sobre un Pozo o Agua, al piso más cercano) y ahí empieza el Show; jugando un nivel no cambia
- [ ] Esc, P, el botón de pausa o girar el celular vuelven a la lista, sin abrir la Pausa
- [ ] Mirar un Secreto no cuenta Tiempo ni Atunes, no entra en una tabla ni gana el nivel
- [ ] Se entra desde el Inicio también con la tecla E, y se puede volver al Inicio
- [ ] Tests de las reglas en el modo Secretos y del módulo de Niveles ganados, incluido el almacenamiento que falla
- [ ] Probado en Chrome, también a 844×390 con `?touch`
