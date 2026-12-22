# Las aventuras de Panda: sustos y rebotes

Status: ready-for-agent

## Problem Statement

Tocar un Chimango daña siempre, aunque Panda le caiga encima. La Planta con espinas no parece tener espinas, el bufido suena a interferencia y el señor de la Cortadora se ve chico. Panda sale de la Caja con un saltito sin gracia y los niveles empiezan con ella parada en el camino. Juntar un Atún, comer un Churro y el despegue de un Chimango no suenan.

## Solution

Se agrega el Rebote sobre el Chimango, se redibujan la Planta con espinas y la Cortadora, se rehace el bufido, Panda empieza cada nivel dentro de una Caja y sale de todas asustando, y se suman tres sonidos.

## User Stories

1. Como jugador, quiero saltar encima de un Chimango sin recibir daño, para poder pasarlo por arriba.
2. Como jugador, quiero rebotar con un "boing" al caerle encima, para saber que salió bien.
3. Como jugador, quiero que el Chimango siga volando igual después del Rebote, porque no se lo puede vencer.
4. Como jugador, quiero que el Rebote también valga si caigo planeando con las Alas de vampiro.
5. Como jugador, quiero que tocar un Chimango de costado o de abajo siga dañando.
6. Como jugador, quiero que el Golpe de gatito siga sin hacerle nada al Chimango.
7. Como jugador, quiero ver espinas puntiagudas a los costados de cada tallo de la Planta con espinas, para entender que lastima.
8. Como jugador, quiero que la planta conserve las puntas rojas y el balanceo.
9. Como jugador, quiero un bufido que suene a gata, para que se sienta que es Panda.
10. Como jugador, quiero elegir de oído el bufido entre dos o tres variantes.
11. Como jugador, quiero que cada nivel empiece con Panda dentro de una Caja, de la que salta sola después de un instante.
12. Como jugador, quiero que si pierdo todos los Corazones antes de la primera Caja del camino, Panda vuelva a salir de la Caja del comienzo.
13. Como jugador, quiero que Panda salga de cualquier Caja con un salto alto, el pelo erizado, las garras para adelante y el bufido, como queriendo asustar.
14. Como jugador, quiero que el susto sea solo un gesto: no vence ni espanta a nadie ni da protección extra.
15. Como jugador, quiero un "tin" corto al juntar un Atún.
16. Como jugador, quiero un "ñam" y un brillo que sube al comer un Churro, para notar que tengo las Alas de vampiro.
17. Como jugador, quiero oír el grito del Chimango cuando despega fuera de pantalla, para prepararme.
18. Como jugador, quiero que el señor de la Cortadora se vea más grande que la máquina, más alto y más ancho de espaldas.
19. Como jugador, quiero que lo que daña de la Cortadora coincida con el dibujo, y poder seguir saltándola.
20. Como jugador de celular, quiero que todo esto se vea y funcione igual en la pantalla chica.

## Implementation Decisions

- Rebote: misma condición y mismo impulso que con la Bandurria (Panda cayendo, con los pies por encima del pájaro un instante antes y sin estar invulnerable). Mientras siga superpuesta por el Rebote no recibe daño. El Chimango no cambia de rumbo ni de velocidad. La regla se comparte con la Bandurria, no se duplica.
- Planta con espinas: cambia solo el dibujo; la zona que daña queda igual.
- Bufido: sintetizado, sin archivos de audio: arranque seco ("kh"), soplido áspero que se apaga ("fffhh") y un gruñido grave muy leve. Se escuchan dos o tres variantes, el usuario elige una y las otras se borran.
- Sonidos de Atún, Churro y Chimango: también sintetizados. El grito del Chimango se distingue del graznido de la Bandurria y del chillido del Tero.
- Caja del comienzo: está en el punto de partida de todos los niveles, además de las dos del camino; no forma parte de los datos de cada nivel. Las reglas arrancan cada nivel con Panda dentro de la Caja (sin control y sin daño hasta salir).
- Salida asustando: vale en las tres salidas (primera entrada a una Caja, reaparición sin Corazones y comienzo del nivel). Usa el pelo de Pompuda solo como dibujo, sin activar la invulnerabilidad.
- Cortadora: el señor se redibuja más grande y la zona que daña crece de 56 a unos 70 px de alto. El chequeo de que el nivel permite saltarla tiene que seguir pasando.
- El script de prueba en el navegador tiene que contemplar que el nivel empieza dentro de una Caja.

## Testing Decisions

Las pruebas miran lo que pasa (resultado de las reglas, nivel válido, juego en pantalla), no cómo está programado. No se agregan costuras nuevas.

- Reglas: un nivel empieza dentro de una Caja y nada daña a Panda hasta que sale; reintentar antes de la primera Caja del camino vuelve a la del comienzo. Las pruebas de reglas que ya existen se ajustan.
- Chequeo del nivel: los tres niveles siguen siendo válidos con la Cortadora más alta.
- Dibujos nuevos: grillas parejas y colores de la paleta, como la prueba del dibujo de la Bandurria.
- En Chrome, también a 844×390 con `?touch`: Rebote, salida de la Caja, espinas, Cortadora (saltarla yendo y viniendo) y que no haya errores en consola. Los sonidos los juzga el usuario de oído.

## Out of Scope

- Vencer al Chimango, o que reaccione al Rebote.
- Que el susto afecte a los Enemigos.
- Cambiar otros Enemigos, Obstáculos o la música.
- Publicar en producción (se recomienda al terminar).

## Further Notes

Los términos **Rebote** y **Caja** ya están actualizados en el glosario.
