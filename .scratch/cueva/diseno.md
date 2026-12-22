# La Cueva: diseño del nivel

Status: aprobado por el usuario el 2026-12-22.

Ticket: `issues/01-diseno-del-nivel.md`. Dibujo del nivel completo, a escala: `mapa.svg` (se abre en el navegador).

**En una línea:** se entra por un túnel, se trepa casi hasta la superficie, se cruza un tramo de gas, se trepa otra vez, ahora sobre plataformas que se mueven, y se baja en cinco caídas hasta la guarida del Perro.

Las distancias salen de un prototipo que verifica las cuentas sin Alas: cada salto, cada Pozo, qué hay abajo si Panda se cae, qué se ve desde cada apoyo y que ningún Punto de control quede pegado a un peligro. Eso prueba que se puede subir, no que se sienta bien: falta jugarlo.

## 1. Medidas

| | Cueva | Noche |
|---|---|---|
| Ancho | 29.760 px | 32.560 px |
| Alto | 2.500 px, unas 4 pantallas y media (de y 540 a y −1.960) | 540 px |
| Recorrido sin parar, con el zigzag de las trepadas | 134 s | 124 s |
| Altura trepada | 3.270 px (420 + 1.260 + 420 + 1.170) | – |
| Amenazas | **77** | 66 |
| Churros | 4: uno en el Sector 1, dos en el 2, uno en el 3 | 5 |
| Atunes | unos 110 | 78 |

La `y` crece hacia abajo, como hoy: 470 es el suelo más bajo, 0 el borde de arriba de los otros niveles, y lo que está más arriba es negativo.

**Entrada y salida de cada trepada:** se entra caminando por la izquierda, abajo, y se sale caminando por la derecha, arriba. La pared derecha es el borde del piso siguiente. Nunca hay que volver hacia la izquierda para seguir.

| Trepada | Sector | Sube | De → a | Apoyos |
|---|---|---|---|---|
| La garganta | 2 | 420 | 470 → 50 | 3 |
| La chimenea | 2 | 1.260 | 50 → −1.210 | 12, todos necesarios, más la repisa del Burbujero |
| El pozo negro | 2 | 420 | −1.210 → −1.630 | 4 |
| La caldera | 3 | 1.170 | −160 → −1.330 | 10, todos necesarios: 5 fijos y **5 que se mueven** |

La Arena está en el suelo de siempre (y 470), así el Perro pelea en la misma pantalla que los otros Jefes.

## 2. Los Trechos

Los saltos se dan como "sube / hueco". El máximo que acepta el control es subir 123, o cruzar 173 en llano y unos 130 subiendo 100.

### Sector 1: el túnel

| Trecho | x | Idea | Alturas y saltos | Peligros | Premios y Puntos de control |
|---|---|---|---|---|---|
| 1. La boca | 0–1.500 | Conocer al Topo | Llano a 470 | Un Topo, solo | 6 Atunes |
| 2. Techo bajo | 1.500–3.000 | Acá no se salta: Pinchos en el techo | 470, Escalón a 400 | Pinchos solos al entrar; después un Topo debajo de ellos (golpe, no salto); otro Topo y otros Pinchos | 6 Atunes a la altura de caminar |
| 3. Columnas | 3.000–4.700 | Tres Pozos distintos | 400, 330, 400. Huecos de 150 en llano, 140 subiendo 70 y 180 bajando 70 | Un Topo en la columna alta; Pinchos en el techo antes del tercer Pozo: se salta desde el borde | 5 Atunes. Puntos en 3.050, 3.590 y 4.660 |
| 4. La pared con dientes | 4.700–6.300 | Pinchos en la pared | Pared de 140 con un Saliente: sube 70, sube 70 con hueco de 90 | Niño antes de la pared; Pinchos al pie; Topo arriba | 4 Atunes. Puntos en 5.400 y 6.250 |
| 5. El jardín de hongos | 6.300–7.300 | **Respiro** y desvío | 330. Dos Salientes: sube 105, sube 105 con hueco de 110 | Ninguno | 7 Atunes y el **Churro** arriba. Punto en 7.150 |
| 6. Colgados | 7.300–8.670 | Conocer al Murciélago | 400. Pozo de 170 que baja 70 | Un Murciélago solo; otro junto a un Topo; el Pozo | 4 Atunes. Punto en 8.370 |
| 7. La corrida | 8.670–11.000 | La Liebre donde no se puede saltar | Llano a 470 | Liebre bajo un techo con Pinchos, dos Topos, Niño | 3 Atunes. **Caja 1** en 10.700 |

### Sector 2: la trepada

| Trecho | x | Idea | Alturas y saltos | Peligros | Premios y Puntos de control |
|---|---|---|---|---|---|
| 8. La garganta | 11.000–11.860 | Aprender a trepar | 4 saltos: suben 105, huecos de 80 a 120 | Pinchos lejos del camino; un Murciélago arriba | 4 Atunes |
| 9. El balcón | 11.860–12.760 | Pausa corta | Llano a 50 | Un Niño | 4 Atunes. Punto en 12.050 |
| 10. La chimenea | 12.760–13.760 | **La trepada grande**, en tres partes con dos descansos | 13 saltos: suben 97, huecos de 0 a 120 | Pinchos en las dos paredes; Murciélagos bajo B5, bajo B10 y en el techo | 12 Atunes, un **Churro** y el **Burbujero** |
| 11. La cornisa | 13.760–15.000 | Primero **respiro**, después la Liebre bajo los Pinchos | Llano a −1.210 | Nada en los primeros 470 px; después la Liebre bajo un techo con Pinchos | 5 Atunes. Puntos en 13.900 y 14.850 |
| 12. El pozo negro | 15.000–15.800 | Trepar sin red | 5 saltos: suben 84, huecos de 100 a 110 | Pozo de 620 debajo de todo; Pinchos en las paredes; un Murciélago | 3 Atunes y un **Churro** |
| 13. La cima | 15.800–16.700 | **Respiro**: el punto más alto | Llano a −1.630 | Ninguno | 6 Atunes. Punto en 15.980 |
| 14. La bajada | 16.700–18.200 | Bajar con cosas abajo | Caen 210, 210 y 280 | Un Topo en cada uno de los dos primeros pisos, Pinchos en el techo, Murciélago; un Niño abajo, lejos de donde se cae | 4 Atunes. **Caja 2** en 18.000 |

### Sector 3: el gas

| Trecho | x | Idea | Alturas y saltos | Peligros | Premios y Puntos de control |
|---|---|---|---|---|---|
| 15. El primer silbido | 18.200–19.300 | Conocer la Fuga de gas | Llano a −930 | Una Fuga en el piso, sola y sin Pozos; bastante después, un Topo bajo Pinchos | 3 Atunes |
| 16. Tres caños | 19.300–20.700 | Techo, pared y piso | −930, Escalón a −1.000 | Fuga en el techo, Fuga que sale del Escalón y Fuga en el piso, de a una; Pinchos entre las dos primeras | 3 Atunes. Punto en 20.650 |
| 17. Fuego sobre el vacío | 20.700–22.600 | Saltar a tiempo | −1.000, −930, −860. Pozos de 150, 180 y 180 | Fuga sobre el primer Pozo y sobre el tercero; otra en la primera columna; Topo y Murciélago | 3 Atunes. Puntos en 21.720 y 22.300 |
| 18. La laguna de hongos | 22.600–23.500 | **Respiro** y desvío | −720, −440, −160. Un Saliente: sube 105 | Ninguno | 5 Atunes y el **Churro**. Punto en 23.400 |
| 19. La caldera | 23.500–24.300 | **Trepar sobre plataformas que se mueven**, entre fuego | 11 saltos: suben 90, huecos de hasta 110 en el momento justo | Una Fuga de pared en D1, D3 y D7; Pinchos; un Murciélago | 10 Atunes |
| 20. Todo junto | 24.300–26.800 | El examen | Llano a −1.330, un Pozo de 150 | Topos, Niño bajo Pinchos, Liebre, Fuga, Pozo, dos Murciélagos y otro Niño | 2 Atunes. Puntos en 24.480 y 25.850 |
| 21. La gran bajada | 26.800–28.000 | **Respiro**: cinco caídas | Caen 360 cada una | Ninguno: una fila de Atunes marca cada caída | 10 Atunes |
| 22. La antesala | 28.000–28.550 | Calma antes del Jefe | Llano a 470 | Ninguno | **Caja 3** en 28.500 |
| Arena y Camita | 28.550–29.760 | El Perro | Llano a 470 | El Jefe | La Camita, en 29.580 |

## 3. Las trepadas

Cada carácter son 20 px de ancho y 35 de alto. A la izquierda, la `y`; a la derecha, cada apoyo con su altura.
`=` Saliente · `~` plataforma móvil, en una punta de su recorrido · `#` roca · `>` `<` Pinchos de pared · `M` Murciélago · `«` `»` Fuga prendida · `C` Churro · `B` Burbujero · `.` Pozo

**Qué se ve:** con Panda parada, la cámara muestra 330 px por encima de su apoyo y 210 por debajo. Los saltos suben entre 84 y 105, así que se ven los próximos tres apoyos.

### La garganta

```text
  -142 ###
  -107 ###
   -72 ###
   -37 ###
    -2 ###
    33 ###
    68 ###>                                          #####
   103 ###>                                          #####
   138 ###>                                          #####
   173 ###>                          ==========      #####  A3 (155)
   208 ###>                                         <#####
   243 ###                                          <#####
   278 ###            =========                     <#####  A2 (260)
   313                                              <#####
   348                                               #####
   383                              ========         #####  A1 (365)
   418                                               #####
   453                                               #####
   488 ###################################################
   523 ###################################################
```

| Parada en | Se ve hasta | Entra en pantalla |
|---|---|---|
| Piso (470; la cámara está abajo del todo) | 0 | Los tres apoyos y la salida |
| A1 (365) | 35 | La salida |
| A3 (155) | −175 | La salida; el Murciélago aparece al llegar arriba |

Caerse devuelve al piso o a A1: como mucho se pierden 315 px.

### La chimenea

```text
 -1402 ###
 -1367 ###
 -1332 ###
 -1297 ###
 -1262 ###
 -1227 ###
 -1192 ###                                                  #####
 -1157 ###                                                  #####
 -1122 ###                                           =======#####  B12 (-1114)
 -1087 ###                                                  #####
 -1052 ###  B                                              <#####
 -1017 ###======                            =======        <#####  B11 (-1017)  Bx (-1017)
  -982 ###>                                                 #####
  -947 ###>                                                 #####
  -912 ###>            ===============                      #####  B10 (-920)
  -877 ###                 M                                #####
  -842 ###                                                  #####
  -807 ###=======                                           #####  B9 (-823)
  -772 ###>                                                 #####
  -737 ###>           ==========                            #####  B8 (-726)
  -702 ###>                                                <#####
  -667 ###>                                                <#####
  -632 ###>                           =============        <#####  B7 (-629)
  -597 ###>                                                 #####
  -562 ###>         C                                       #####
  -527 ###                                           =======#####  B6 (-532)
  -492 ###                                                 <#####
  -457 ###                                                 <#####
  -422 ###       ==============================            <#####  B5 (-435)
  -387 ###                                  M               #####
  -352 ###                                           =======#####  B4 (-338)
  -317 ###                                                  #####
  -282 ###                                                  #####
  -247 ###>                             ===========         #####  B3 (-241)
  -212 ###>                                                 #####
  -177 ###>                                                 #####
  -142 ###>              =========                          #####  B2 (-144)
  -107    >                                                 #####
   -72                                                      #####
   -37        =========                                     #####  B1 (-47)
    -2                                                      #####
    33                                                      #####
    68 ##########################################################
   103 ##########################################################
```

| Parada en | Se ve hasta | Entra en pantalla |
|---|---|---|
| Piso (50) | −280 | B1 a B3 |
| B2 (−144) | −474 | B3, B4, B5 y el Murciélago que cuelga de B5 |
| B4 (−338) | −668 | B5, B6, B7 y los Pinchos de la pared: se salta desde la mitad izquierda |
| B5 (−435) | −765 | **Primer descanso**, de 610 px. Se ven B6, B7, B8 y el Churro |
| B7 (−629) | −959 | B8, B9, B10 y el Murciélago que cuelga de B10 |
| B9 (−823) | −1.153 | B10, B11, B12 y la repisa del Burbujero |
| B10 (−920) | −1.250 | **Segundo descanso**, de 320 px. A la izquierda el Burbujero, a un salto de 120; a la derecha B11, B12 y la salida |

- **Hacen falta los 12 apoyos.** Cada uno está 97 px más arriba que el anterior y un salto sube 137: no se puede saltear ninguno sin Alas.
- **Los apoyos se atajan entre sí.** B5 ataja casi todo el centro; la peor caída es de 388 px, cuatro apoyos.
- **El Burbujero es un desvío** desde B10, hacia el lado contrario. Si sale mal, se cae a B9.

### El pozo negro

```text
 -1822 ###
 -1787 ###
 -1752 ###
 -1717 ###
 -1682 ###
 -1647 ###
 -1612 ###                  C                     #####
 -1577 ###>                                       #####
 -1542 ###>                          =======      #####  C4 (-1546)
 -1507 ###>                                      <#####
 -1472 ###>              ======                  <#####  C3 (-1462)
 -1437 ###>                                      <#####
 -1402 ###                                       <#####
 -1367                               ======       #####  C2 (-1378)
 -1332                                            #####
 -1297                  =======                   #####  C1 (-1294)
 -1262                                            #####
 -1227                                            #####
 -1192 ############...............................#####
 -1157 ############...............................#####
```

| Parada en | Se ve hasta | Entra en pantalla |
|---|---|---|
| Borde (−1.210) | −1.540 | El Pozo entero y C1 a C3, antes de arriesgar nada |
| C2 (−1.378) | −1.708 | C3, C4, la salida y el Churro |

Es el único lugar en el que caerse de una trepada cuesta un Corazón. C1 ataja el lado izquierdo de C3, y C2 el de C4. Se vuelve al Punto de control de 14.850, a la altura de la entrada. El Churro está justo sobre C3: se agarra saltando derecho hacia arriba.

### La caldera

```text
 -1522 ###
 -1487 ###
 -1452 ###
 -1417 ###
 -1382 ###
 -1347 ###
 -1312 ###                                        #####
 -1277 ###                                        #####
 -1242 ###                     ~~~~~~             #####  D10 (-1240)
 -1207 ###                                        #####
 -1172 ###                                        #####
 -1137 ###   ~~~~~~                               #####  D9 (-1150)
 -1102 ###                                        #####
 -1067 ###                     =======            #####  D8 (-1060)
 -1032 ###                                        #####
  -997 ###                                 «««««««#####
  -962 ###                                  ======#####  D7 (-970)
  -927 ###                                       <#####
  -892 ###                  ~~~~~~               <#####  D6 (-880)
  -857 ###                                       <#####
  -822 ###                                       <#####
  -787 ###===============================         #####  D5 (-790)
  -752 ###                                        #####
  -717 ###>                                       #####
  -682 ###>                                       #####
  -647 ###>                                       #####
  -612 ###>                                       #####
  -577 ###                                        #####
  -542 ###                                        #####
  -507 ###                          ~~~~~         #####  D4 (-520)
  -472 ###                                 «««««««#####
  -437 ###                         ===============#####  D3 (-430)
  -402 ###                                        #####
  -367 ###                                        #####
  -332                ~~~~~                       #####  D2 (-340)
  -297    »»»»»»»                                 #####
  -262    ======                                  #####  D1 (-250)
  -227                                            #####
  -192                                            #####
  -157 ################################################
  -122 ################################################
   -87 ################################################
```

| Parada en | Se ve hasta | Entra en pantalla |
|---|---|---|
| Piso (−160) | −490 | D1 con su Fuga, D2 y D3: la primera plataforma que se mueve se estudia desde el suelo |
| D3 (−430) | −760 | La Fuga de la derecha y D4, que sube y baja |
| D5 (−790) | −1.120 | **Descanso**, de 620 px. Se ven D6, D7 con su Fuga y D8 |
| D8 (−1.060) | −1.390 | D9, D10 y la salida: el último cruce entero antes de intentarlo |

| Plataforma | Cómo se mueve | Para qué |
|---|---|---|
| D2 | De costado, 140 px | Aprender: se sube en el piso y lleva hasta D3 |
| D4 | Ascensor, 180 px | No hay otra forma de llegar a D5 |
| D6 | De costado, 170 px | Llevar hasta D7, donde espera el fuego |
| D9 y D10 | De costado, 160 y 210 px, **en sentidos opuestos** | El cruce final: se salta cuando se acercan |

- Todas van y vuelven en 5 segundos, frenando en las puntas. Se ven celestes en `mapa.svg`, con su recorrido.
- **Los 10 apoyos son necesarios**, como en la chimenea: cada uno está al menos 90 px más arriba que el anterior y un salto sube 137.
- El momento para saltar más corto es el de D9 a D10: dura 1,1 s y se repite en cada vuelta.
- Las tres Fugas dejan siempre un lugar seguro donde esperar: el piso, la mitad izquierda de D3 y D6. Van corridas un tercio de ciclo.
- No hay Pozo. D5 ataja casi toda la segunda mitad; la peor caída es de 450 px.

## 4. La dificultad

| Momento | Qué se pide |
|---|---|
| 1–2 | Cada peligro solo, sobre suelo firme |
| 3–4 | Pozos y Pinchos a la vez |
| **5** | **Respiro** |
| 6–7 | Murciélago solo, después todo lo del Sector junto |
| 8–9 | Trepar, casi sin peligros |
| 10 | Trepar con Pinchos y Murciélagos; caerse solo cuesta altura |
| **11, primera mitad** | **Respiro** |
| 12 | Trepar sobre un Pozo: el pico del Sector 2 |
| **13** | **Respiro** |
| 14–16 | Bajada con golpes; después el gas solo, y de a uno |
| 17 | Gas sobre Pozos |
| **18** | **Respiro** |
| 19–20 | Trepar con fuego sobre plataformas móviles y el examen final: el pico del nivel |
| **21–22** | **Respiro** antes del Perro |

Termina por encima de la Noche: 77 amenazas contra 66, en un nivel más corto, y con el último pico combinando seis peligros distintos. La comprobación que ya existe pide 10 más que el nivel anterior: 77 pasa por una. Recién se puede cumplir cuando estén también el Topo y el Murciélago (tickets 05 y 06).

## 5. Decisiones

1. **El techo es roca sólida.** Suma un dato, `techo`, igual al del suelo: desde esta x, la roca baja hasta esta altura. De ahí cuelgan Pinchos y Murciélagos, y evita que con las Alas se saltee una trepada por afuera.
2. **La cámara no rebota con cada salto.** Apunta al último apoyo pisado y solo sigue a Panda en el aire si cae por debajo de él o sube más de un salto, por ejemplo con las Alas. En la Arena queda fija.
3. **Pozos de altura.** El spec dice que un Pozo es caer por debajo del nivel. Desde y −1.210 eso son más de un segundo y medio mirando roca. Propongo que cuente al caer 400 px por debajo del borde: tres cuartos de segundo. En los otros niveles no cambia nada.
4. **Los Puntos de control siguen siendo una x,** cada uno a la altura de su suelo. Alcanza porque ninguna trepada con Pozo tiene uno adentro.
5. **Dónde van las Cajas.** Los otros niveles las ponen en los tercios del ancho. Acá van donde termina cada Sector, que en el recorrido real es el 30 % y el 62 %. La regla de los otros niveles no se toca.
6. **Duración mínima.** Se mide sobre el recorrido, contando el zigzag de las trepadas. En los otros niveles da lo mismo que hoy.
7. **Plataformas móviles:** son las que ya existen sobre el Agua, con dibujo de cueva: losas que cuelgan de cadenas. Es el mismo movimiento; cambia que acá se espera el momento justo, mientras que sobre el Agua se llega siempre.
8. **Fuga de gas:** fuego de 140 px de largo y 36 de ancho. Punto de partida: 2 s apagada, 1 s de silbido y 1,5 s de fuego.

## 6. Celular (844 × 390)

El juego se ve a 693 × 390. Los botones tapan, en medidas del juego, las dos esquinas de abajo: unos 118 px de ancho por 115 de alto, y a la izquierda el segundo botón de salto llega hasta 220 de alto.

- En las trepadas, el siguiente apoyo está siempre **arriba** de Panda y a menos de 300 px de costado: nunca en una esquina de abajo.
- Lo único que puede quedar tapado es un apoyo de más abajo, que ya se pasó.
- En las caídas de la gran bajada no se ve el piso siguiente, ni en la computadora. Por eso no hay peligros y las marca una fila de Atunes.

## Anexo: datos

Salientes: nombre, x, y, ancho. Plataformas móviles: nombre, x, y, ancho, cuánto se mueve de costado, cuánto en alto y en qué punto de la vuelta arranca (0,5 es la otra punta). Pozos: x, ancho (el último es el pozo negro). Fugas: x, y de la boca y de dónde sale. Pinchos: x desde, x hasta, y desde, y hasta. Murciélagos: x, y de donde cuelgan. Los Atunes se ubican al programar cada Sector, con las cantidades de la sección 2.

```js
suelo: [[0,470],[2250,400],[3940,330],[4520,400],[5700,260],[6300,330],[7300,400],[8670,470],[11860,50],[13760,-1210],[15800,-1630],[16700,-1420],[17050,-1210],[17450,-930],[20100,-1000],[21630,-930],[22180,-860],[22600,-720],[23000,-440],[23250,-160],[24300,-1330],[26800,-970],[27100,-610],[27400,-250],[27700,110],[28000,470]]
techo: [[0,150],[1700,300],[2100,120],[2640,230],[2900,60],[4150,120],[4230,30],[5300,-60],[6400,-200],[7300,120],[9300,300],[9700,150],[11000,-300],[11860,-280],[12760,-1530],[13760,-1530],[14350,-1380],[14650,-1530],[15000,-1960],[16700,-1840],[17120,-1390],[17280,-1640],[17450,-1250],[18980,-1110],[19220,-1250],[19480,-1110],[19960,-1300],[20800,-1280],[22600,-1200],[23500,-1660],[24300,-1660],[25000,-1500],[25300,-1660],[26800,-1660],[27100,-1300],[27400,-940],[27700,-580],[28000,-220]]
pozos: [[3250,150],[3800,140],[4340,180],[8500,170],[20900,150],[21450,180],[22000,180],[26200,150],[15180,620]]
salientes: [["pared",5450,330,160],["jardín 1",6450,225,160],["jardín 2",6720,120,180],["laguna",22750,-825,160],["A1",11510,365,180],["A2",11230,260,200],["A3",11540,155,200],["B1",12840,-47,180],["B2",13060,-144,180],["B3",13360,-241,220],["B4",13620,-338,140],["B5",12900,-435,610],["B6",13620,-532,140],["B7",13310,-629,280],["B8",13000,-726,200],["B9",12760,-823,140],["B10",13010,-920,320],["B11",13440,-1017,140],["B12",13620,-1114,140],["Bx",12760,-1017,130],["C1",15280,-1294,140],["C2",15530,-1378,140],["C3",15290,-1462,140],["C4",15540,-1546,150],["D1",23500,-250,120],["D3",23990,-430,310],["D5",23500,-790,620],["D7",24170,-970,130],["D8",23920,-1060,140]]
plataformasMoviles: [["D2",23730,-340,110,140,0,0],["D4",24010,-520,120,0,-180,0],["D6",23860,-880,120,170,0,0],["D9",23560,-1150,120,160,0,0.5],["D10",23920,-1240,120,210,0,0]]
puntosDeControl: [3050,3590,4660,5400,6250,7150,8370,10700,12050,13900,14850,15980,18000,20650,21720,22300,23400,24480,25850,28500]
cajas: [10700,18000,28500]
churros: [[6810,-20],[12960,-570],[15360,-1600],[22830,-965]]
burbujero: [12815,-1067]
topos: [800,1900,2380,4180,6050,8120,8950,9820,16950,17200,19100,21880,24850,25460]
ninos: [[4900,5250],[10250,10420],[12300,12500],[17680,17820],[24950,25150],[26480,26640]]
liebres: [10050,14680,25700]
murcielagos: [[7650,120],[8180,120],[11620,-300],[13450,-411],[13100,-896],[12960,-1530],[17320,-1640],[15460,-1960],[21540,-1280],[23700,-1660],[24700,-1660],[26275,-1660]]
fugas: [[18750,-930,"piso"],[19600,-1110,"techo"],[20100,-965,"pared<"],[20420,-1000,"piso"],[20975,-1150,"techo"],[21250,-1000,"piso"],[22090,-1080,"techo"],[23500,-285,"pared>"],[24300,-465,"pared<"],[24300,-1005,"pared<"],[26010,-1330,"piso"]]
pinchos: [[1720,2080,300,320,"techo"],[2660,2880,230,250,"techo"],[4160,4225,120,150,"techo"],[5680,5700,345,395,"pared"],[9320,9680,300,320,"techo"],[11000,11020,60,230,"pared"],[11840,11860,190,330,"pared"],[12760,12780,-250,-90,"pared"],[13740,13760,-500,-420,"pared"],[13740,13760,-720,-620,"pared"],[12760,12780,-780,-560,"pared"],[13740,13760,-1080,-1000,"pared"],[12760,12780,-985,-900,"pared"],[14370,14630,-1380,-1360,"techo"],[15780,15800,-1520,-1380,"pared"],[15000,15020,-1580,-1410,"pared"],[17130,17270,-1390,-1370,"techo"],[18990,19210,-1110,-1090,"techo"],[19760,19940,-1110,-1090,"techo"],[23500,23520,-720,-580,"pared"],[24280,24300,-930,-820,"pared"],[25020,25280,-1500,-1480,"techo"]]
arena: 28550
width: 29760
```
