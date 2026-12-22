# Las aventuras de Panda: Secretos, fondo del Día y selector de niveles

Status: ready-for-agent

## Problem Statement

La Cortadora lastima a Panda aunque pase por arriba sin tocarla: lo que daña es un rectángulo que incluye el aire sobre la máquina. El fondo del Día se ve pobre. No hay nada escondido que descubrir, y para jugar otro nivel hay que terminar los anteriores.

## Solution

La Cortadora solo lastima donde están dibujados el señor y la máquina. El fondo del Día suma un Cóndor, una Bandada, nubes que se mueven y un Velero. Cada nivel tiene un Secreto que dispara un Show de 10 segundos: baile (Día), parkour (Tarde) y rayo láser que deja una Montaña rota (Noche). Desde la Pausa se puede elegir cualquier nivel.

## User Stories

### Cortadora

1. Como jugador, quiero saltar por encima de la máquina sin recibir daño si no la toco, para que el golpe se sienta justo.
2. Como jugador, quiero que tocar al señor o a la máquina siga lastimando, también desde arriba, para que la Cortadora siga siendo un Obstáculo.
3. Como jugador, quiero que el golpe se comporte igual cuando la Cortadora va hacia un lado o hacia el otro.
4. Como jugador, quiero que un roce en el borde del dibujo no cuente, para que no me frustre.

### Fondo del Día

5. Como jugador, quiero ver un Cóndor planeando entre las montañas, para que el paisaje tenga vida.
6. Como jugador, quiero ver una Bandada chica volando a lo lejos.
7. Como jugador, quiero que las nubes se muevan despacio.
8. Como jugador, quiero ver un Velero en el lago.
9. Como jugador, quiero que todo eso quede claramente atrás y no se confunda con una Bandurria o un Chimango que me puedan dañar.

### Secretos

10. Como jugador, quiero encontrar unos Lentes en el Día, un Mate en la Tarde y un Báculo de mago en la Noche.
11. Como jugador, quiero que cada Secreto esté en un lugar alto y algo desviado, para sentir que lo descubrí.
12. Como jugador, quiero verlo cuando paso cerca, para saber que hay algo ahí.
13. Como jugador, quiero poder llegar sin las Alas de vampiro, para no depender de un Churro.
14. Como jugador, quiero que al agarrarlo empiece el Show solo.
15. Como jugador, quiero que el Show dure 10 segundos.
16. Como jugador, quiero que durante el Show nada dañe a Panda, para disfrutarlo tranquilo.
17. Como jugador, quiero que al terminar Panda siga desde donde estaba, con los mismos Corazones y las mismas Alas de vampiro.
18. Como jugador, quiero que cada Secreto se active una sola vez por Partida, aunque vuelva desde una Caja.
19. Como jugador, quiero que la Pausa congele el Show y que al seguir continúe donde quedó.
20. Como jugador con la música apagada, quiero que el Show también respete eso.
21. Como jugador en el celular, quiero que el Show se vea entero en la pantalla.

### Baile (Día)

22. Como jugador, quiero que Panda se ponga los Lentes y haga el moonwalk, un giro y la pose en puntas de pie.
23. Como jugador, quiero que suene una música original de baile.

### Parkour (Tarde)

24. Como jugador, quiero que Panda tome el Mate antes de arrancar, para entender de dónde sale la energía.
25. Como jugador, quiero que haga parkour por toda la pantalla: rebotes en los bordes, vueltas en el aire y carreras.
26. Como jugador, quiero que al final vuelva al punto de partida.

### Rayo láser (Noche)

27. Como jugador, quiero que Panda encuentre el Báculo, se ponga un sombrero de mago y tire con él un rayo láser gigante hacia el cielo.
28. Como jugador, quiero ver cómo el rayo rompe una de las montañas que estoy viendo.
29. Como jugador, quiero que la Montaña rota siga así el resto del nivel, también después de volver desde una Caja.
30. Como jugador, quiero que al jugar de nuevo o elegir otro nivel la Montaña rota se vea en los tres paisajes, hasta recargar la página.

### Selector de niveles

31. Como jugador, quiero ver en la Pausa los botones "Nivel 1", "Nivel 2" y "Nivel 3".
32. Como jugador, quiero elegir cualquiera desde el principio, sin desbloquearlos.
33. Como jugador, quiero usar clic, dedo o las teclas 1, 2 y 3.
34. Como jugador, quiero que el nivel elegido empiece desde el comienzo, con 3 Corazones, sin Alas de vampiro, con 0 Atunes y con su Secreto disponible.
35. Como jugador, quiero elegir el nivel actual para reiniciarlo.
36. Como jugador, quiero seguir pudiendo volver al juego sin cambiar de nivel.

## Implementation Decisions

- **Golpe de la Cortadora:** dos cajas en vez de una, la del señor (alta y angosta) y la de la máquina (baja), ambas unos píxeles más chicas que el dibujo y espejadas cuando va hacia la izquierda. Sigue sin poder vencerse.
- **Fondo:** solo el paisaje del Día suma adornos. Van detrás de los abetos, sin cuerpo físico y dibujados en pixel art con la paleta pálida del fondo.
- **Secreto como dato del nivel:** cada nivel declara dónde está el suyo y de qué tipo es (Lentes, Mate o Báculo); el tipo decide el Show. El chequeo automático del nivel exige que se llegue sin Alas de vampiro, igual que ya verifica que los niveles se puedan cruzar.
- **Show en las reglas:** las reglas del juego deciden cuándo empieza y termina el Show (10 s de tiempo de juego, así la Pausa lo congela), que en él no hay daño, control, Golpe de gatito ni Lavado, y que el Secreto queda usado al volver desde una Caja. La escena solo anima.
- **Coreografías:** son automáticas, con la cámara quieta. El parkour ignora el terreno y termina donde empezó.
- **Montaña rota:** se guarda en memoria (no en el navegador) qué montaña se rompió. El rayo elige una que esté en pantalla; las repeticiones del fondo en otras partes del nivel quedan enteras.
- **Selector:** la Pausa arranca el nivel elegido igual que una partida nueva de ese nivel. La lista de controles de la Pausa se reacomoda para que entren los botones.
- **Música del Show:** melodías originales, generadas como el resto del sonido. No se usan canciones de Michael Jackson.

## Testing Decisions

- Un buen test comprueba lo que el jugador nota (daña o no daña, cuánto dura, se puede llegar o no), no cómo se anima.
- **Reglas del juego** (costura principal, sin Phaser): el Show dura 10 s de tiempo de juego, no hay daño ni Golpe de gatito mientras dura, el Secreto se activa una sola vez por Partida y sigue usado al volver desde una Caja, y una partida nueva lo recupera. Antecedentes: los tests de la Caja del comienzo y del Lavado.
- **Chequeo del nivel:** un Secreto inalcanzable sin Alas hace fallar el nivel. Antecedente: los tests de apoyos sobre el Agua.
- **Dibujo de la Cortadora:** las dos cajas quedan dentro del dibujo y no cubren el aire sobre la máquina. Antecedente: el test que ya compara lo que lastima con el alto del señor.
- **En Chrome:** saltar la Cortadora, los tres Shows, la Montaña rota en los tres niveles, el fondo del Día y el selector; también a 844×390 con `?touch`.

## Out of Scope

- Puntaje o premio por encontrar Secretos.
- Controlar a Panda durante el Show.
- Guardar la Montaña rota o los Secretos al recargar la página.
- Selector en la pantalla de inicio o en la pantalla final.
- Adornos nuevos en los fondos de la Tarde y la Noche.
- Cambiar los recorridos de las Cortadoras.

## Further Notes

- La Cortadora solo aparece en la Tarde y la Noche.
- El vocabulario nuevo (Secreto, Show, Lentes, Mate, Báculo, Montaña rota, Partida, Cóndor, Bandada, Velero) está en `GLOSSARY.md`.
