# Las aventuras de Panda: Chimangos y Bandurrias derrotables

Status: ready-for-agent

## Problem Statement

Las Bandurrias y los Chimangos no se pueden vencer. Al Chimango solo le puedo saltar por encima, y la Bandurria que molesto me persigue sin que yo pueda defenderme.

## Solution

Los dos pasan a ser Enemigos. El Chimango muere con un Pisotón o un Golpe de gatito. La Bandurria, con el primero se enoja, como hoy; una vez enojada, otro Pisotón o Golpe de gatito la vence.

## User Stories

1. Como jugador, quiero vencer a un Chimango cayéndole encima, para sacármelo del camino.
2. Como jugador, quiero vencer a un Chimango con el Golpe de gatito, para no depender de un salto justo.
3. Como jugador, quiero rebotar al vencer con un Pisotón, como con cualquier Enemigo.
4. Como jugador, quiero que tocar un Chimango de costado me siga dañando.
5. Como jugador, quiero que molestar a una Bandurria tranquila la siga enojando, sin vencerla.
6. Como jugador, quiero que la Bandurria sea invulnerable mientras avisa con el "!", para que vencerla tenga riesgo.
7. Como jugador, quiero que saltarle encima mientras avisa me haga rebotar sin daño, como hoy.
8. Como jugador, quiero que el Golpe de gatito no le haga nada mientras avisa.
9. Como jugador, quiero vencerla con un Pisotón o un Golpe de gatito mientras me persigue, para poder defenderme.
10. Como jugador, quiero vencerla también mientras jadea, para aprovechar que se cansó.
11. Como jugador, quiero que una Bandurria que volvió a estar tranquila necesite de nuevo dos golpes.
12. Como jugador, quiero que un mismo Golpe de gatito nunca la enoje y la venza a la vez.
13. Como jugador, quiero que tocarla de costado me siga dañando, en cualquier estado.
14. Como jugador, quiero que en una pareja se enojen las dos y cada una se venza con un solo golpe.
15. Como jugador, quiero que al vencer a una, su pareja siga persiguiendo como si nada.
16. Como jugador, quiero ver al pájaro vencido darse vuelta y caer fuera de la pantalla.
17. Como jugador, quiero que un pájaro vencido siga vencido al reaparecer tras un Pozo o en una Caja.
18. Como jugador, quiero que al empezar de nuevo el nivel estén todos los pájaros.
19. Como jugador, quiero que la Supervivencia y las Tablas de tiempos sigan como están.

## Implementation Decisions

- **Reglas de la Bandurria:** molestarla tiene tres resultados: se enoja (estaba tranquila), nada (está en alerta) o queda vencida (persiguiendo o jadeando). Hoy molestar a una que jadea la vuelve a enojar; deja de pasar.
- Molestar a una pareja: las tranquilas se enojan, pero un golpe solo vence a la Bandurria que alcanza, nunca a la pareja que no tocó.
- Una Bandurria o un Chimango vencido queda sin cuerpo: no daña, no se mueve y no admite Rebote. Se muestra con la caída que ya usan otros Enemigos.
- El Chimango vencido no vuelve a despegar al reaparecer Panda. Los no vencidos se rearman como hoy.
- La Bandurria vencida no se reubica ni se calma al reaparecer, y su "!" no se muestra.
- El Rebote queda para el Bastón del Mochilero y para la Bandurria tranquila o en alerta.
- El Pisotón de estos pájaros pide lo mismo que el de los demás Enemigos: venir cayendo desde arriba.
- Las revisiones de los niveles (Pozos, plantas, reapariciones, despegue del Chimango) no cambian, ni los datos de los niveles.
- El glosario ya está actualizado.

## Testing Decisions

Una buena prueba mira lo que le pasa al jugador, no los estados internos. Dos puntos de prueba:

- **Reglas (existente):** molestar a una Bandurria tranquila la enoja; en alerta no pasa nada; persiguiendo y jadeando la vence; calmada de nuevo, vuelve a necesitar dos golpes. Como referencia: las pruebas actuales del enojo de la Bandurria; la de "molestar a una que jadea la enoja de nuevo" cambia.
- **En Chrome:** Chimango y Bandurria con Pisotón y con Golpe, el rebote durante el "!", la pareja del segundo nivel y que sigan vencidos al reaparecer. Repetir a 844×390 con `?touch`.

## Out of Scope

- Bandurrias o Chimangos en la Supervivencia.
- Puntos o premios por vencerlos.
- Vaciar las Tablas de tiempos.
- Sonidos o dibujos nuevos.

## Further Notes

- El script de playtest salta por encima de estos pájaros; ahora un salto puede vencerlos, y eso no es un error.
