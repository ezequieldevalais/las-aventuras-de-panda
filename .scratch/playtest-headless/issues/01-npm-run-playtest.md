# 01: `npm run playtest` sin ventana

**What to build:** Un comando que juega todos los niveles en un Chrome headless con `scripts/playtest.js` y falla si alguno no llega a la Camita. Hoy hay que pegar el script a mano en una pestaña visible: si la ventana queda tapada, Chrome frena el juego.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] `npm run playtest` levanta su propio servidor, corre los cuatro niveles (también la Cueva) y lo cierra al terminar.
- [ ] Termina con error si un nivel no llega a la Camita en un tiempo máximo o si la página lanza un error.
- [ ] Muestra por nivel el tiempo y los Corazones perdidos (`__bot.log`).
- [ ] Usa `playwright-core` como dependencia de desarrollo, con el Chrome instalado.
- [ ] No forma parte del pre-commit: tarda varios minutos.
