# Las aventuras de Panda: Upa, el quinto Secreto

Status: ready-for-agent

## Problem Statement

Quien gana los cuatro niveles destraba los cuatro Secretos y ahí se termina: no hay un premio por haberlos juntado todos. Y en el juego de Panda faltan las dos personas que viven con ella, y lo que más la hace enojar: que la levanten como a un bebé y la llenen de besos.

## Solution

Un quinto Secreto, **Upa**, que se destraba con los cuatro niveles ganados y se mira solo desde el modo Secretos. Eze levanta a Panda, él y Aldi la besan, y ella se convierte en la Panda furiosa: los tira fuera de la pantalla, hace temblar todo a los saltos y raja la pantalla con un pedazo de piso. Al final se le pasa y vuelve a ser la Panda de siempre. Los dibujos de Aldi, Eze y la Panda furiosa los aprueba el usuario antes de animar.

## User Stories

### Destrabarlo

1. Como jugador, quiero ver en Secretos un quinto casillero apagado con "???" y "Destrabá los otros 4", para saber que hay algo más sin que me cuenten qué es.
2. Como jugador, quiero que se destrabe al tener los cuatro niveles ganados, en cualquier orden y sin importar si agarré los Secretos.
3. Como jugador, quiero que al ganar el nivel que faltaba la pantalla final diga "¡Destrabaste un Secreto más!", para enterarme sin abrir la lista.
4. Como jugador, quiero ver ese aviso una sola vez, y no cada vez que gano un nivel ya ganado.
5. Como jugador, quiero que siga destrabado cuando vuelvo a abrir el juego en ese navegador.
6. Como jugador, quiero ver el casillero destrabado con su nombre, "Upa", y un corazón de beso.
7. Como jugador, quiero abrirlo con teclado, clic o dedo, igual que los otros cuatro.

### Los personajes

8. Como Eze, quiero aprobar los dibujos de Aldi, de Eze y de la Panda furiosa antes de que se animen, para que se parezcan.
9. Como Eze, quiero ver cada dibujo grande y también al tamaño real del juego, para juzgar lo que se va a ver.
10. Como Eze, quiero que Aldi tenga el pelo castaño oscuro, lacio y largo hasta la cintura, el buzo verde oliva y el jean entallados, con la cintura marcada, y la cartera blanca y dorada con piedras de colores en el brazo, sin la cartera roja.
11. Como Eze, quiero verme como en la foto: pelo oscuro despeinado, barba, anteojos de sol con reflejo verde, musculosa negra, reloj, tatuaje en el antebrazo y short estampado fucsia, verde y negro; descalzo.
12. Como Eze, quiero que la Panda furiosa se reconozca como Panda: el blanco pasa a verde, el negro y la mancha de corazón quedan.
13. Como jugador, quiero que la Panda furiosa sea enorme y musculosa, con cejas de furia, colmillos y un shortcito violeta roto, y mida una vez y media lo que Aldi y Eze.

### La escena

14. Como jugador, quiero que pase en un claro plano del bosque del Día, sin enemigos ni nada que la interrumpa.
15. Como jugador, quiero ver entrar caminando a Aldi y Eze, y a Eze levantar a Panda y acunarla panza arriba como a un bebé.
16. Como jugador, quiero ver que los dos le dan besos, con corazones, y que ella pone cada vez peor cara.
17. Como jugador, quiero verla temblar, ponerse verde y crecer hasta soltarse.
18. Como jugador, quiero ver que levanta a uno en cada mano y los tira fuera de la pantalla, uno para cada lado, con la cartera volando detrás de Aldi.
19. Como jugador, quiero que se note que es un dibujito: nadie se lastima.
20. Como jugador, quiero que siga enojada y salte en el lugar, que con cada caída tiemble toda la pantalla y que caigan escombros del cielo.
21. Como jugador, quiero ver que arranca un pedazo de piso y lo tira hacia mí, y que la pantalla se raja.
22. Como jugador, quiero ver detrás del vidrio rajado que resopla, se desinfla y vuelve a ser la Panda de siempre.
23. Como jugador, quiero que después se siente y haga el Lavado, como si nada.
24. Como jugador, quiero que Aldi y Eze se asomen despeinados, uno de cada lado, y que a Panda se le escape un corazoncito.
25. Como jugador, quiero que al final se caiga el vidrio y aparezca la lista de Secretos, sana.
26. Como jugador, quiero que la escena no tenga textos: ni nombres ni onomatopeyas.

### Sonido

27. Como jugador, quiero una canción de cuna mientras la acunan y un sonido en cada beso.
28. Como jugador, quiero que la canción se corte de golpe al enojarse, y que entre una música pesada, con un golpe grave en cada salto.
29. Como jugador, quiero oír el rugido, un maullido grave, y el vidrio al rajarse y al caer.
30. Como jugador con la música apagada, quiero que Upa lo respete como los demás Shows.

### Salir y repetir

31. Como jugador, quiero salir antes con Esc, P, el botón de pausa o girando el celular, y volver a la lista sin vidrio, temblor ni música colgados.
32. Como jugador, quiero verlo todas las veces que quiera, igual cada vez.
33. Como jugador, quiero que mirarlo no cuente Tiempo ni Atunes, ni entre en una tabla, ni gane un nivel.
34. Como jugador en el celular, quiero ver la escena entera, sin que los botones tapen a los personajes.

## Implementation Decisions

- **Dónde vive:** Upa es un Secreto sin lugar en un nivel. No se agrega a los datos de ningún nivel ni a su chequeo de alcance; lo abre solo el modo Secretos.
- **Destrabado:** sale de los Niveles ganados del spec del Inicio; no se guarda ningún dato nuevo. Registrar un nivel ganado dice si con ese se completaron los cuatro, y de ahí sale el aviso de la pantalla final.
- **Reglas:** el modo Secretos acepta Upa. La duración del Show pasa a depender del Secreto: unos 23 segundos para Upa, 10 para los demás. Igual que en los otros, no hay control, daño ni Golpe de gatito, y las reglas avisan cuando terminó.
- **Escena:** es un Show más, con la misma interfaz y los mismos ayudantes que los otros (lo que agrega se limpia solo, también por la mitad). Usa el paisaje del Día, en un lugar plano, sin Enemigos, Obstáculos ni interfaz de juego, con la cámara quieta salvo el temblor.
- **Tiempos orientativos:** entrada y upa, 4 s; besos, 4 s; transformación, 2 s; los tira, 3 s; saltos y escombros, 4 s; pedazo de piso y vidrio rajado, 2 s; se le pasa, Lavado y asomada, 4 s. El vidrio cae al cierre.
- **Vidrio:** las rajaduras se dibujan sobre la escena, fijas a la pantalla. Deben dejar ver a Panda volver a la normalidad. Los pedazos caen y descubren la lista; la lista nunca queda rajada.
- **Dibujos:** pixel art generado en código, como los demás personajes, con su propia paleta. Aldi y Eze son un poco más grandes que el Mochilero, para que entren las piedras y el estampado. El tatuaje y los ojos del short son una sugerencia de pocos píxeles.
- **Poses a validar:** Aldi parada, dando un beso, volando y asomada; Eze parado, con Panda a upa, dando un beso, volando y asomado; Panda a upa en tres grados de enojo; Panda furiosa parada, rugiendo, levantando a los dos, saltando y con el pedazo de piso.
- **Validación:** los dibujos son el primer ticket, `ready-for-human` al terminar. Ningún ticket de animación empieza hasta que el usuario apruebe los tres personajes.
- **Privacidad:** las fotos no se guardan en el repo ni se publican. El juego no muestra los nombres de Aldi y Eze.
- **Marca:** en el juego y en el código se llama Panda furiosa, sin usar "Hulk".

## Testing Decisions

- Un buen test mira lo que el jugador nota (qué está destrabado, cuánto dura, qué cuenta), no cómo se dibuja ni la coreografía.
- No hace falta ninguna costura nueva. Se usan tres:
  - **Reglas** (existente): el Show de Upa arranca en el modo Secretos, dura lo suyo mientras los otros siguen en 10 segundos, avisa al terminar, y no cuenta Tiempo ni Atunes.
  - **Niveles ganados** (la crea el ticket 04 del Inicio): Upa destrabado solo con los cuatro, en cualquier orden; el aviso sale una vez y no al volver a ganar.
  - **Dibujos** (existente): grillas rectangulares y colores de la paleta.
- Antecedentes: los tests de las reglas y los de los dibujos de los Secretos.
- El resto se prueba en Chrome, también a 844×390 con `?touch`: la escena entera en tira de película, salir en cada parte, repetirla, y los sonidos con la música prendida y apagada.

## Out of Scope

- Aldi, Eze o la Panda furiosa dentro de los niveles, la Supervivencia o el Inicio.
- La Panda furiosa como poder.
- Esconder Upa en un nivel.
- Exigir haber agarrado los Secretos o mirado sus Shows.
- Cambiar los otros cuatro Shows.
- Saltear partes de la escena.

## Further Notes

- Depende del spec del Inicio (`.scratch/inicio`): el ticket 04 da el modo Secretos y los Niveles ganados. Los dibujos y su validación no dependen de nada y pueden arrancar ya; sumar Upa a la lista espera ese ticket.
- Las fotos de referencia están solo en la conversación del 2026-12-23. La descripción de las historias 10 y 11 alcanza para dibujar sin ellas; el parecido lo decide el usuario.
- Los tickets 02 a 05 se juntan en una rama de integración, `upa`, que pasa a `main` recién con el 05 terminado, para que un deploy no publique la escena a medias. El 01 va a `main` al aprobarse.
