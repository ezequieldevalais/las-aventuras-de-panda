# Las aventuras de Panda: Terreno

Status: diseño aprobado; el spec es `spec.md`.

Pedido del usuario: "va mejor pero el terreno cambia muy poco. que cambie mas la altura del piso. por momento incluso que se pueda hacer todo pasando por plataformas. los niveles estan muy repetitivos."

**Propuesta en una línea:** darle altura al suelo (cuatro alturas: 470, 400, 330 y 260), sin cámara vertical ni pendientes, y rehacer los tres niveles como 16 trechos cortos que nunca repiten el patrón del anterior.

Las distancias salen de un prototipo del control de niveles hecho fuera del repo: los tres niveles de este documento lo pasan completos, sin Alas de vampiro. Eso prueba que las cuentas cierran, no que se sienta bien: falta jugarlo.

Uso "trecho" para un pedazo de Sector de 3 a 13 segundos y "Escalón" para un cambio de altura del suelo. Si se aprueba, van al `GLOSSARY.md`. "Plataformas" del pedido son las Ramas, los Salientes, las Rocas y las Plataformas móviles.

## 1. Por qué se siente repetitivo hoy

Medido sobre `src/level.ts`:

| | Día | Tarde | Noche |
|---|---|---|---|
| Alturas distintas del suelo | 1 (siempre 470) | 1 | 1 |
| Suelo con un apoyo encima | 6,4 % | 5,3 % | 6,1 % |
| Trecho más largo sin ningún apoyo ni hueco grande | 5.860 px (22 s) | 6.640 px (25 s) | 4.720 px (18 s) |

1. **El suelo no cambia nunca.** `ground` solo tiene `fromX` y `toX`; la altura es la constante `GROUND_Y`. La spec de "ambiente y escalada" dejó afuera a propósito lomas y escalones.
2. **Las Ramas del Día son una sola frase repetida.** 35 Ramas seguidas en 10.470 px (40 s), todas entre y 310 y 390: 80 px de variación en una pantalla de 540. Los huecos siguen un ciclo fijo de cuatro valores: 110, 130, 120, 140. La Noche hace lo mismo con 32 Ramas, casi todas entre 310 y 390.
3. **El lago es literalmente un trecho copiado nueve veces**: `TRECHOS_LAGO = Array.from({ length: 9 }, ...)` cada 1.300 px, con kayak, tabla, kayak, tabla y roca.
4. **El río también**: siete trechos con los mismos cinco apoyos en las mismas distancias (`EN_EL_TRECHO`). Solo cambian tres alturas, y vuelve siempre a orillas iguales.
5. **En el bosque todo es "saltar una cosa en el piso".** Los Pozos miden entre 130 y 170 px y las dos orillas están a la misma altura, así que es siempre el mismo salto. No hay ningún lugar donde elegir camino.
6. **Muchos huecos de las Ramas casi no piden saltar.** Por cuenta, 9 de las 15 bajadas del Día y 8 de las 14 de la Noche se cruzan caminando, porque al caer 70 u 80 px Panda alcanza la Rama siguiente. No lo probé en pantalla.

Los Sectores cambiaron el tema de cada tercio del nivel, pero cada tercio dura 40 segundos con una sola idea.

## 2. Qué necesita el motor

### Física de referencia

Salto de 137 px de alto. El control acepta subir hasta 123 y usa el 75 % de la distancia real.

| Desnivel del salto | Hueco máximo aceptado | Hueco mínimo para que haga falta saltar |
|---|---|---|
| sube 120 | 117 px | 70 px |
| sube 70 | 147 px | 70 px |
| a la misma altura | 173 px | 70 px |
| baja 70 | 192 px | 152 px |
| baja 140 | 209 px | 186 px |
| baja 210 | 224 px | 212 px |

**Regla de diseño:** las alturas van de a 70 px. **Un nivel se salta; dos niveles (140) se trepan** con un apoyo intermedio; bajar siempre es libre y nunca daña. Es fácil de leer para el jugador y fácil de controlar.

**Rango sin cámara vertical:** suelo entre 470 y 260, apoyos hasta 190. Con suelo en 260, la cabeza de Panda llega a y 71 en pleno salto: entra en pantalla y no tapa los Corazones. Son 210 px de variación, el 39 % del alto de la pantalla, contra 0 hoy.

### Opciones

| Opción | Costo | Riesgo | Recomendación |
|---|---|---|---|
| **A. Suelo a varias alturas, con Escalones** | Medio | Bajo | **Hacerlo** |
| **B. Caminos alto y bajo, y cruces enteros por apoyos** | Casi nulo: solo datos | Bajo | **Hacerlo** |
| **C. Pozos con orillas a distinta altura** | Bajo, viene con A | Bajo | **Hacerlo** |
| D. Cámara vertical | Medio | Medio: en el teléfono se ve menos adónde se cae | No por ahora |
| E. Pendientes | Alto | Alto | No |
| F. Techos y túneles | Medio | Medio | No |

#### A. Suelo a varias alturas

Un solo dato nuevo por nivel, `suelo: [x, y][]`: "desde esta x, el suelo está a esta altura". `ground` se sigue calculando solo, y se corta también en cada cambio de altura. La función `alturaEn(nivel, x)` ya existe y ya la usan `health.ts`, `thorns.ts` y el `respawn` de `LevelScene.ts`; hoy devuelve `GROUND_Y` fuera de los huecos y pasaría a devolver la altura del suelo.

Lo que hoy supone suelo plano:

| Archivo | Qué supone | Cambio |
|---|---|---|
| `src/level.ts` | `alturaEn`, `asStep`, orillas del Agua, `reach`, Secreto, Estorbos, Atunes "a la altura de caminar" (`y > 400`) | El grueso del trabajo; ver sección 5 |
| `src/scenes/LevelScene.ts` | El sólido de cada tramo arranca en `GROUND_Y`; Panda nace en `GROUND_Y - 40` | Usar la altura de cada pedazo |
| `src/features/forest.ts` | `path` y `pozos` dibujan en `GROUND_Y`; la clave de textura es solo el ancho | **Lo más visible:** dibujar la cara de tierra de cada Escalón. La franja de pasto queda como textura y la tierra de abajo como rectángulo, como ya se hace bajo las Ramas, para no crear texturas enormes en el teléfono |
| `src/features/cajas.ts` | `STANDING_Y` constante, y la zona | Altura por Caja |
| `src/features/bed.ts` | Camita, zona y "Zzz" en `GROUND_Y` | Altura en `bedX` |
| `src/features/apoyos.ts` | Troncos y Salientes bajan hasta `GROUND_Y` | Hasta el suelo que tengan debajo |
| `gatitos`, `ninos`, `liebres`, `bandurrias`, `arbustos`, `estorbos`, `cortadoras`, `fogones` | Nacen y se dibujan en `GROUND_Y` | Reemplazo directo por `alturaEn`. Cada uno se queda en un pedazo de suelo parejo, así que su movimiento no cambia. La Bandurria ya frena donde termina su pedazo de `ground`: también frenará en los Escalones |
| `scripts/playtest.js` | Salta al final de cada `ground`; se teletransporta a `GROUND_Y` | Saltar si está trabado contra una pared; si no avanza en 3 s, o si cae dos veces en el mismo lugar, pasar al siguiente Punto de control y anotarlo |

**No cambian:** `agua.ts` y `truchas.ts` (el Agua siempre está abajo), `chaquetas`, `chimangos`, `churros`, `atunes` y `secreto` (ya llevan altura propia), `teros.ts` (solo evita que se metan en un Pozo), y `baile.ts` (ya busca el piso). `parkour.ts` sí: corre por el suelo que tenga debajo.

Riesgo a mirar: que Panda se enganche en la esquina de un Escalón cuando salta pegada a la pared, porque los sólidos quedan uno al lado del otro. Hay que probarlo primero, antes de dibujar nada.

#### B. Caminos por apoyos

El motor ya lo permite: hay Ramas sobre suelo firme y puede haber varios `sectoresDeRamas` y varias `aguas` por nivel. Faltan datos, no código. Las Ramas flojas también funcionan sobre suelo firme: ahí caerse no cuesta un Corazón, solo se pierde el camino de arriba.

#### D. Cámara vertical

Supone alto fijo en `LevelScene.ts` (límites del mundo y de la cámara), `health.ts` (caer bajo `HEIGHT + 40`), las zonas de `cajas.ts` y `bed.ts`, `enemy.ts` (`tumble` a y 600), `parkour.ts` y `rayo.ts`. Los fondos no se moverían en vertical (`setScrollFactor(x, 0)`) y las matas se despegarían del camino. Conviene decidirlo después de jugar la primera entrega.

#### E. Pendientes

La física Arcade de Phaser solo choca rectángulos. Habría que programar a mano que Panda y cada Enemigo sigan la pendiente, y rehacer el salto en bajada. Mucho riesgo sobre lo que mejor anda hoy. Los bordes de los Escalones se pueden dibujar gastados para que no parezcan bloques.

## 3. Paleta de patrones

Medidas entre bordes, todas dentro de la tabla de física.

| | Patrón | Medidas | Qué se siente |
|---|---|---|---|
| **P1** | **Lomada**: Escalones de 70 | Descansos de 300 a 800 px, de 470 a 260 y vuelta | Subir y bajar sin peligro; ver lejos |
| **P2** | **Dientes**: sube y baja corto | Pedazos de 250 a 400 px que alternan 470, 400 y 330 | Ritmo rápido; un peligro en cada hondonada |
| **P3** | **Cañadón con puente** | Bordes a 330, fondo a 470 de 800 a 1.100 px. Arriba, Ramas con huecos de 110 a 160. Salida por un Saliente a 400, a 60 px de la pared | Dos caminos: puente o fondo. Caer no mata |
| **P4** | **Camino doble** | Suelo a 470 con Enemigos; arriba, 5 o 6 Ramas a 370, 300 y 240 con huecos de 120 a 130 | **Todo se puede hacer por arriba**, y ahí está el premio |
| **P5** | **Copas**: sin suelo | 2.400 a 3.300 px, 8 a 11 Ramas entre 410 y 200. Huecos de 120 subiendo y 165 bajando | **Todo por apoyos, sin nada debajo**. Sube y baja 200 px |
| **P6** | **Pilares** | Columnas de suelo de 140 a 450 px, Pozos de 130 a 200, cada una a otra altura | Saltos precisos con piso firme |
| **P7** | **Pared** | 140 px de alto. Un Saliente a 70 px del suelo, a 50 o 90 px de la pared | Hay que buscar por dónde subir |
| **P8** | **Salto al vacío** | Pozo de 190 a 200 px con la otra orilla 140 más abajo; o caída libre de 210 | Vértigo; el salto más largo del juego |
| **P9** | **Muelles** | Kayak y tabla cerca del Agua, huecos de 80 a 140 | Lo de hoy, una sola vez |
| **P10** | **Cascada** | Rocas y troncos que trepan de 456 a 190 y vuelven a bajar | Escalar sobre el Agua |
| **P11** | **Rápidos o ascensores** | Rápidos: troncos al ras cada 255 px con Truchas. Ascensores: tablas que suben y bajan 60 u 80 px | Esperar el momento justo |
| **P12** | **Explanada** | 600 a 1.500 px parejos con una sola idea: Liebre, Cortadora o Fogón | Respiro o duelo |
| **P13** | **Derrumbe** | El de hoy: Ramas a 370, 290 y 210 | Se conserva |

**Regla:** dos trechos seguidos nunca usan el mismo patrón, y ningún llano pasa de 1.500 px.

## 4. Los tres niveles

Los tres siguen midiendo 31.600 px (la caminata sola son 120 s, más los saltos y las peleas: 2 a 3 minutos), y las Cajas quedan donde están. Los datos exactos están en el anexo.

| | Día | Tarde | Noche |
|---|---|---|---|
| Identidad | **La loma**: subir, mirar lejos, bajar | **Mesetas, lago e islas**: empieza arriba y baja al agua | **La sierra**: pilares, abismos y un río que trepa |
| Cambios de altura del suelo | 40 (hoy 0) | 29 (hoy 0) | 33 (hoy 0) |
| Suelo que no está a 470 | 49 % | 58 % | 54 % |
| Amenazas, contadas como en las pruebas | 43 | 53 | 66 |

### Día: la loma

| Trecho | x | Patrón | Suelo | Qué hay |
|---|---|---|---|---|
| 1. El claro | 0–1.400 | P12 | 470 | Gatito, espinas, tronco: aprender |
| 2. La lomada | 1.400–3.700 | P1 | 400, 330, 400, 470 | Tero en la subida, Gatito en la cima |
| 3. Tres saltos distintos | 3.700–5.150 | P6 | 400, 330 | Pozos de 130, 140 y 200: dos suben, el último cae 140 |
| 4. Por arriba o por abajo | 5.150–7.400 | P4 | 470 | Abajo 3 Gatitos y espinas. Arriba 6 Ramas, un Tero y el **Churro** |
| 5. El puente flojo | 7.400–8.800 | P3 | 400, 330, fondo 470 | Presenta la **Rama floja** sin castigo: abajo hay un Gatito, no un vacío |
| 6. El mirador | 8.800–10.900 | P8 | 330, 260, 470 | Bandurria; **Lentes** sobre una Rama en lo más alto; caída libre de 210; **Caja 1** |
| 7. Copas | 10.900–13.300 | P5 | sin suelo | 8 Ramas de 400 a 260, una floja; sale a 330 |
| 8. El claro alto | 13.300–15.300 | P1 | 330, 260, 330, 400 | Gatito, Bandurria, Arbusto con Gatito |
| 9. Pilares | 15.300–17.300 | P6 | 330, 400, 330, 260 | 5 Pozos, 4 columnas, bajada larga y un Gatito |
| 10. Ramas sobre el Pozo | 17.300–19.000 | P4 | 470 | Arriba flojas, Chaqueta y **Churro**. Abajo Gatito, espinas y Pozo |
| 11. Copas altas | 19.000–21.370 | P5 | sin suelo | 8 Ramas de 400 a 230, tres flojas; **Churro** con Chaqueta |
| 12. La pared | 21.370–23.900 | P7 | 470, 330, 260 | **Caja 2**, Saliente, Gatito, Chaqueta y **Churro** en la cumbre |
| 13. Salto al vacío | 23.900–25.400 | P8 | 400, 470 | Pozos de 200 y 180 en bajada; Tero y Gatito |
| 14. Dientes | 25.400–27.500 | P2 | 400, 470, 330 | Espinas y Chaquetas en las hondonadas, un Tero |
| 15. Cañadón grande | 27.500–29.700 | P3 | 330, fondo 470 | Arriba 3 Ramas firmes. Abajo 2 Gatitos, espinas y Chaqueta |
| 16. A dormir | 29.700–31.600 | P1 | 400, 470 | Espinas, dos Pozos seguidos, Gatito, **Camita** |

### Tarde: mesetas, lago e islas

| Trecho | x | Patrón | Suelo | Qué hay |
|---|---|---|---|---|
| 1. La meseta | 0–1.700 | P8 | **330**, 400 | Empieza arriba: se nota en el primer segundo. Gatitos, Tero, espinas, Pozo en bajada, Chaqueta |
| 2. El bajo | 1.700–3.200 | P12 | 470 | Niño, Gatito, Tero, Chimango bajo, espinas, tronco |
| 3. Los barrancos | 3.200–5.500 | P6 | 400, 330 | 3 Pozos entre mesetas; un Niño y un Gatito esperan en dos de ellas |
| 4. El Derrumbe | 5.500–7.300 | P13 | 470 | **Se conserva**; Chimango alto, Gatitos, espinas |
| 5. Entre las copas | 7.300–8.850 | P4 | 470 | Arriba 4 Ramas y **Churro**. Abajo Niño, Bandurrias y Gatito |
| 6. El acantilado | 8.850–9.850 | P1 | 400, 330 | Gatito; **Caja 1** sobre el lago |
| 7. Muelles | 9.850–12.000 | P9 | Agua | Se baja de un salto al kayak. Un trecho y medio del lago de hoy |
| 8. La isla alta | 12.000–14.000 | P1 | 400, 470 | Arbusto, Niño, Gatito; **Mate** sobre tres Ramas en escalera, con el suelo bajo para el Show |
| 9. Las rocas | 14.000–16.370 | P10 | Agua | Rocas que trepan a 250, **Churro** con Chaqueta, bajada |
| 10. La playa | 16.370–18.000 | P12 | 470, 400 | Presenta la **Liebre**; dos Bandurrias, dos Ramas, espinas |
| 11. Ascensores | 18.000–21.060 | P11 | Agua | Tablas que suben y bajan entre rocas altas |
| 12. Terrazas | 21.060–24.500 | P1 | 470, 400, 330, 260 | **Caja 2**; una idea por terraza: Cortadora, Fogón, Chaqueta |
| 13. La hondonada | 24.500–26.750 | P12 y P7 | 470, 400 | Dos espinas, Niño, Liebre, Chimango; al final, pared con Saliente |
| 14. Puente sobre el campamento | 26.750–27.950 | P3 | 260, fondo 470 | **Churro**; una floja y una firme arriba, Gatitos y espinas abajo |
| 15. Camping de abajo | 27.950–29.640 | P2 | 330, 400, 470 | Gatito, Fogón, Pozo que sube |
| 16. Último fuego | 29.640–31.600 | P12 | 400, 470 | Chaqueta, Cortadora, Fogón, Niño, **Camita** |

### Noche: la sierra

| Trecho | x | Patrón | Suelo | Qué hay |
|---|---|---|---|---|
| 1. Pilares | 0–2.210 | P6 | 470, 400, 330, 260, 400 | A los 4 segundos ya hay 4 Pozos seguidos; Tero, Gatito y Niño antes |
| 2. La cornisa | 2.210–3.500 | P12 | 330, 400 | Fogón, Chaqueta, Gatito y Arbusto |
| 3. El Derrumbe | 3.500–5.750 | P13 | 470 | **Se conserva**: tres árboles sobre espinas, Chimango y Cortadora |
| 4. El cañadón | 5.750–7.300 | P3 | 330, fondo 470 | Arriba 2 flojas y una firme; abajo 2 Bandurrias y un Gatito; Niño y Tero a la entrada |
| 5. Dientes con espinas | 7.300–9.150 | P2 | 330, 400, 330, 260 | Espinas en cada bajo, 2 Teros, **Churro** en la punta |
| 6. Tres abismos | 9.150–11.330 | P8 | 400, 330, 470 | Pozos de 200, 140 y 190; Cortadora, espinas, **Caja 1** |
| 7. Copas con espinas | 11.330–13.760 | P5 | sin suelo | 8 Ramas de 390 a 250, 3 flojas, 2 con espinas, **Churro** |
| 8. Puente sobre espinas | 13.760–15.700 | P3 | 330, fondo 470 | 2 firmes, con las espinas debajo, y una floja sobre suelo limpio; **Báculo** al final del puente |
| 9. Pilares finos | 15.700–17.600 | P6 | 260, 330, 470, 400, 330 | 5 Pozos, columnas de 140 a 160 |
| 10. Copas altas | 17.600–20.900 | P5 | sin suelo | 11 Ramas de 410 a 200, 4 flojas, 2 con espinas, **Churro** |
| 11. El río | 20.900–24.094 | P10 | Agua, orilla a 400 | **Caja 2**; dos trechos de hoy, con orillas que suben |
| 12. La represa | 24.094–24.900 | P12 | 330 | Fogón solo: respiro |
| 13. La cascada | 24.900–26.400 | P10 | Agua, orilla a 260 | Troncos y rocas hasta 190, **Churro** con Chaqueta |
| 14. Los rápidos | 26.400–29.000 | P11 | Agua, orilla a 400 | 6 troncos al ras, 5 Truchas, una sola roca para descansar |
| 15. La última caída | 29.000–30.535 | P10 | Agua | Sube a 190 y baja; 4 Truchas, **Churro** con Chaqueta |
| 16. A dormir | 30.535–31.600 | P12 | 470 | Gatito, Niño, Tero, Chimango alto, **Camita** |

En la tarde 13 hay dos patrones juntos y en la noche 13 a 15 la cascada vuelve, pero con los rápidos en el medio.

### Qué pasa con los Sectores actuales

- **Se conserva:** las tres partes con sus Cajas, sus temas, la Rama floja, la Chaqueta amarilla, los Churros (4, 3 y 5), los 5 Teros por nivel fuera del Sector 2, los dos Derrumbes y casi todo el final del camping.
- **Se parte:** las Ramas del Día, de 10.470 px a dos trechos de unos 2.400; las de la Noche, de 9.620 a 2.430 y 3.300; el lago, de 11.460 a tres trechos (7.580 px de Agua en total) con dos islas; el río, de siete trechos iguales a cinco distintos.
- **Se mueve:** la primera Liebre pasa del camping a la playa.
- **Se pierde:** las dos Liebres de la Noche, porque no queda un llano libre de 930 px que no choque con otra cosa, tres de los seis Chimangos de la Tarde y uno de los tres de la Noche.
- **Falta ubicar:** los Atunes. Conviene ponerlos al final, para marcar el camino de arriba en P3 y P4.
- **Ticket 07 de Secretos** (ubicarlos): ya hecho sobre los niveles de hoy. Este diseño propone los tres lugares definitivos: hay que mudarlos.

## 5. Control de los niveles y entrega

### Qué suma `defineLevel`

1. **Alturas válidas:** suelo entre 260 y 470; apoyos no más arriba de 190.
2. **Camino completo:** del comienzo a la Camita saltando de suelo en suelo y de apoyo en apoyo, sin Alas. Hoy se controla cada Derrumbe y cada hueco por separado; con paredes hace falta mirar todo junto.
3. **Sin trampas:** desde cualquier lugar al que Panda llegue se tiene que poder salir. **Es el control nuevo más importante:** el fondo de un cañadón sin Saliente deja la partida trabada, sin morir ni avanzar. En el prototipo, sacar ese Saliente se detecta.
4. **Pozos según el desnivel:** ancho máximo por la altura de cada orilla.
5. **Que haya que saltar:** ancho mínimo de Pozos y huecos de Ramas según cuánto bajan.
6. **Suelo parejo:** Enemigos que caminan, Cortadoras, Fogones, Liebres, Cajas y Puntos de control, dentro de un solo pedazo de suelo. Sale gratis: `ground` ya queda cortado en cada Escalón.
7. **Vuelo:** ningún Chimango atraviesa el suelo en el trecho donde cruza a Panda.
8. **Contra la monotonía:** ningún llano de más de 1.500 px sin Escalón, apoyo o Agua. Así no se vuelve a colar.

Las orillas del Agua y de las Ramas, los Estorbos, los Churros, los Secretos y los Atunes pasan a medir desde el suelo que tienen, no desde 470.

**Pruebas que hay que rehacer.** Varias dependen de posiciones exactas de los niveles: `level.estorbos.test.ts` usa el Día alrededor de 17.900, donde ahora hay Pozos, y `level.test.ts` espera el lago pegado a las dos Cajas, el río de más de 8.000 px y todas las Liebres en el camping. Las que prueban reglas conviene pasarlas a un nivel chico inventado, para que rediseñar no las rompa otra vez.

### Orden de entrega

1. **Motor, sin cambiar los niveles.** `suelo`, los reemplazos de la sección 2, el dibujo del Escalón y los controles 1 a 7. Los tres niveles siguen en 470 y tienen que verse igual que hoy. Primero de todo, probar a mano un Escalón y una pared.
2. **Día completo, y lo juega el usuario.** Es la primera entrega visible. El Día usa 9 de los 13 patrones, así que alcanza para juzgar la idea. Probar también a 844×390 con `?touch`.
3. **Ajuste** con lo que diga: cuánta altura, cuánta dificultad, si hace falta cámara vertical.
4. **Tarde y Noche**, que se pueden hacer en paralelo: solo cambian datos.
5. **Atunes y Secretos** en su lugar, y el control 8 para los tres niveles.

## 6. Decisiones para el usuario

1. **¿Sin cámara vertical por ahora?** Recomiendo que sí: 210 px de desnivel ya cambian la pantalla, y en el teléfono conviene ver siempre adónde se cae. Se revisa después de jugar el Día.
2. **¿Escalones en vez de pendientes?** Recomiendo Escalones, dibujados con bordes gastados.
3. **¿El comienzo del Día deja de ser "como hoy"?** La spec de Sectores pedía no tocarlo. Recomiendo cambiarlo: es lo primero que se ve y es lo más plano. El claro inicial de 5 segundos queda.
4. **¿Caer del camino de arriba no cuesta un Corazón cuando hay suelo?** Recomiendo que no cueste: se pierde el premio, no la vida. En las Copas, sin suelo, sigue costando uno.
5. **¿El camino de arriba es opcional y tiene el premio?** Recomiendo que sí: Churros y casi todos los Atunes arriba, más Enemigos abajo.
6. **¿Está bien que la Noche se quede sin Liebres y que la Liebre aparezca antes, en la playa?** Recomiendo que sí. La alternativa es sacar la Cortadora de la Noche para hacerle lugar.
7. **¿Primero solo el Día?** Recomiendo que sí, y rehacer Tarde y Noche recién después de jugarlo.

Siguiente paso si se aprueba: `/mattpocock-skills:to-spec`.

## Anexo: datos que pasan el control

Posición en px. En los apoyos, x e y son la esquina de arriba a la izquierda. `suelo` es [desde x, altura]. Pozos, Aguas y Sectores de Ramas son [x, ancho]; lo que camina, [desde, hasta]; lo que vuela, [x, altura].

### Día

```text
sectoresDeRamas: [[10900,2400], [19000,2370]]
arbustos: [[14450,180]]
bandurrias: [[[9000,9070]], [[14080,14150]]]
estorbos: [['tronco',1235], ['piedra',10350]]
chaquetas: [[20635,160], [23250,210], [26650,420], [27300,420], [28700,420], [29500,280], [18150,140]]
suelo: [[0,470], [1400,400], [1900,330], [2700,400], [3200,470], [3830,400], [4490,330], [5150,470], [7400,400], [7700,330], [8000,470], [8800,330], [9500,260], [9900,470], [13300,330], [14000,260], [14600,330], [15000,400], [15440,330], [15740,400], [16040,330], [16360,260], [16690,400], [17300,470], [22400,330], [23000,260], [24100,400], [24580,470], [25400,400], [25650,470], [25950,400], [26200,330], [26450,470], [26850,400], [27100,470], [27500,400], [27750,330], [28100,470], [29200,330], [29700,400], [30200,470]]
pozos: [[3700,130], [4350,140], [4950,200], [15300,140], [15580,160], [15900,140], [16220,140], [16500,190], [18150,140], [23900,200], [24400,180], [30350,140], [30690,140]]
ramas [x, y, ancho]: [[5350,370,180], [5660,300,160], [5950,300,200], [6280,250,160], [6560,300,200], [6880,370,160], [8110,330,130,'floja'], [8370,330,130,'floja'], [8630,330,110,'floja'], [9600,190,200], [11020,400,205], [11345,330,130], [11595,260,140], [11900,330,120,'floja'], [12185,400,180], [12485,340,120], [12725,270,130], [13020,330,140], [17420,370,160], [17710,300,150,'floja'], [17990,240,180], [18300,300,150,'floja'], [18580,370,170], [19120,390,185], [19425,320,110,'floja'], [19700,390,130], [19950,300,120], [20190,230,120,'floja'], [20475,300,180], [20820,370,120,'floja'], [21105,400,100], [28210,330,150], [28490,270,150], [28770,330,160]]
salientes [x, y, ancho]: [[8560,400,150], [10000,370,160], [22200,400,150], [29000,400,140]]
thorns: [1000,5800,6500,17900,22000,25800,28400,29850]
puntosDeControl: [3000,3550,4720,5200,7250,9300,10750,12275,13500,14900,16130,17160,18880,20010,21650,23700,27900,29350,30040]
cajas: [10750,21650]
churros: [[6360,190], [18080,140], [20565,150], [23400,170]]
gatitos: [[500,800], [2150,2450], [5500,5700], [6050,6300], [6750,7000], [8150,8400], [13750,13950], [16850,16970], [17500,17700], [22600,22850], [24750,25000], [28150,28330], [28600,28850], [30950,31150]]
teros: [[1650,120], [6700,130], [10250,170], [25100,160], [26650,160]]
secreto: ['lentes',9700,50]
```

### Tarde

```text
plataformasMoviles [tipo, x, y, ancho, dx, dy]: [['kayak',9950,460,130,40,0], ['tabla',10210,420,110,0,20], ['kayak',10430,460,130,40,0], ['tabla',10690,420,110,0,20], ['kayak',11250,460,130,40,0], ['tabla',11510,420,110,0,20], ['kayak',11730,460,130,40,0], ['tabla',14980,320,110,0,60], ['kayak',15470,460,130,40,0], ['tabla',16130,400,110,0,20], ['kayak',18110,460,130,40,0], ['tabla',18370,360,110,0,60], ['tabla',18850,300,110,0,80], ['tabla',19370,340,110,0,80], ['kayak',19590,460,130,40,0], ['tabla',19850,360,110,0,60], ['tabla',20310,360,110,0,60], ['kayak',20530,460,130,40,0], ['tabla',20790,420,110,0,20]]
rocas: [[10910,420,240], [14110,390,120], [14360,320,110], [14600,250,250], [15220,400,120], [15740,390,260], [18600,330,120], [19080,300,190], [20070,360,130]]
aguas: [[9850,2150], [14000,2370], [18000,3060]]
arbustos: [[12650,150]]
bandurrias: [[[7850,7920], [8060,8130]], [[16720,16790], [16860,16930]]]
estorbos: [['tronco',2900], ['derrumbe',7100]]
cortadoras: [[22250,22420], [30080,30200]]
fogones: [23600,28850,30750]
ninos: [[1850,2050], [4100,4180], [7360,7580], [13000,13200], [25500,25700], [31080,31250]]
chimangos: [[2696,445], [5900,250], [26000,270]]
liebres: [17460,26130]
chaquetas: [[1500,350], [14880,130], [24130,210], [29820,350]]
suelo: [[0,330], [1240,400], [1700,470], [3200,400], [3500,330], [4680,400], [5130,330], [5500,470], [8850,400], [9150,330], [12000,400], [12450,470], [13700,400], [16370,470], [17500,400], [21060,470], [21900,400], [22900,330], [23900,260], [24500,470], [25200,400], [26750,260], [27100,470], [27950,330], [28400,400], [29300,470], [29640,400], [30480,470]]
pozos: [[1080,160], [3900,150], [4500,180], [5000,130], [29500,140]]
ramas [x, y, ancho]: [[6640,370,140], [6890,290,140], [7750,370,160], [8030,300,160], [8320,300,150], [8600,240,150], [12650,370,140], [12800,270,140], [12950,190,150], [17120,370,140], [17350,300,140], [27210,260,130,'floja'], [27480,260,130]]
salientes [x, y, ancho]: [[26480,330,180], [27740,400,150]]
thorns: [700,2690,5950,17860,24860,25070,27580]
puntosDeControl: [900,3040,4330,6300,9460,11030,12200,13850,14725,15870,16560,17650,19175,20135,21460,23050,24330,26850,28150,29400]
cajas: [9460,21460]
churros: [[8690,160], [14780,100], [26900,170]]
gatitos: [[300,500], [1330,1430], [2150,2250], [3270,3370], [4800,4950], [5600,5750], [6460,6640], [8180,8400], [8920,9080], [13400,13550], [21620,21720], [23210,23380], [27130,27250], [27660,27780], [28480,28620]]
teros: [[2100,170], [3650,110], [5300,110], [7300,170], [500,110]]
secreto: ['mate',13025,50]
```

### Noche

```text
plataformasMoviles [tipo, x, y, ancho, dx, dy]: [['tronco',21532,456,130,40,0], ['tronco',21966,260,130,40,0], ['tronco',22400,456,130,40,0], ['tronco',22974,360,130,40,0], ['tronco',23408,260,130,40,0], ['tronco',23842,360,130,40,0], ['tronco',25200,330,130,40,0], ['tronco',25675,190,130,40,0], ['tronco',26490,456,130,40,0], ['tronco',26745,456,130,40,0], ['tronco',27000,456,130,40,0], ['tronco',27545,456,130,40,0], ['tronco',27800,456,130,40,0], ['tronco',28055,456,130,40,0], ['tronco',29280,260,130,40,0], ['tronco',29830,290,130,40,0], ['tronco',30280,456,130,40,0]]
rocas: [[21784,360,100], [22218,360,100], [23226,260,100], [23660,360,100], [24990,260,100], [25465,250,100], [25970,260,100], [27260,420,200], [29090,330,100], [29540,190,200], [30080,380,100]]
aguas: [[21450,1202], [22892,1202], [24900,1260], [26400,1910], [29000,1535]]
sectoresDeRamas: [[11330,2430], [17600,3300]]
arbustos: [[3420,150]]
bandurrias: [[[6820,6890], [6950,7020]]]
estorbos: [['derrumbe',5340]]
cortadoras: [[3890,4060], [10500,10670]]
fogones: [2530,24420]
ninos: [[600,680], [5850,5950], [30950,31150]]
chimangos: [[5346,170], [31000,340]]
truchas: [[22177,230], [22359,330], [23185,230], [23619,230], [25159,230], [25620,160], [26703,400], [26958,400], [27503,390], [27758,400], [28013,400], [29239,230], [29789,160], [30039,260], [30239,350]]
chaquetas: [[2810,280], [13635,230], [19550,130], [25380,130], [29740,90]]
suelo: [[0,470], [700,400], [1200,330], [1530,260], [1900,400], [2210,330], [2900,400], [3500,470], [5750,400], [6050,330], [6400,470], [7300,330], [7800,400], [8100,330], [8400,400], [8600,330], [8850,260], [9350,400], [9740,330], [10190,470], [13760,330], [14300,470], [15300,330], [15840,260], [16140,330], [16490,470], [16780,400], [17080,330], [20900,470], [22652,400], [24094,330], [26160,260], [28310,400], [30535,470]]
pozos: [[1060,140], [1390,140], [1700,200], [2080,130], [9150,200], [9600,140], [10000,190], [15700,140], [15980,160], [16290,200], [16650,130], [16940,140]]
ramas [x, y, ancho]: [[4720,370,150], [4950,290,140], [5150,210,130], [6510,330,130,'floja'], [6780,270,150], [7060,330,130,'floja'], [11450,390,145], [11715,320,100,'floja'], [11980,390,240], [12340,320,100,'floja'], [12560,250,160], [12885,320,100,'floja'], [13150,390,240], [13510,330,110], [14430,330,160], [14700,330,100,'floja'], [14900,330,170], [17720,260,145], [17985,200,100,'floja'], [18250,270,240], [18655,340,100,'floja'], [18920,410,160], [19200,340,100,'floja'], [19420,270,100], [19640,200,100,'floja'], [19905,270,240], [20310,340,160], [20635,400,100]]
salientes [x, y, ancho]: [[7070,400,150], [15150,400,110]]
thorns: [4390,4830,5060,7950,8500,12100,13270,14510,14980,18370,20025,10920]
puntosDeControl: [880,1300,2280,3650,4620,6250,8980,9830,11180,12640,14120,15500,16215,17400,19000,20390,21150,22772,24180,24800,26280,27360,28850]
cajas: [11180,21150]
churros: [[8900,170], [13565,200], [19470,130], [25515,100], [29640,60]]
gatitos: [[350,500], [2950,3050], [5550,5650], [6600,6750], [7450,7600], [13850,13950], [14690,14840], [17150,17230], [28450,28650], [30700,30900]]
teros: [[450,170], [8300,110], [5900,120], [7600,110], [31000,170]]
secreto: ['baculo',15000,140]
```


## Decisiones del usuario (2026-12-22)

1. Sin cámara vertical.
2. Escalones, no pendientes.
3. El comienzo del Día cambia como propone el diseño; fáciles solo los primeros segundos.
4. Caer de una ruta alta al piso no cuesta nada. Sobre el vacío, un Corazón.
5. La ruta alta es opcional y tiene los premios.
6. La Noche pierde las Liebres y la primera Liebre pasa a la Tarde.
7. Primero solo el Día.
