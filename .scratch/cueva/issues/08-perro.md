# 08: Perro

**Status:** resolved

**Modelo:** Sonnet 5.6 (`claude-sonnet-5-6`)

**Blocked by:** 02.

**Spec:** `.scratch/cueva/spec.md`

**What to build:** el Jefe de la Cueva sobre el esqueleto de Jefes finales. Fase 1: embiste; si Panda lo salta, choca contra la pared y queda mareado. Fase 2: ladra ondas que se saltan; después de tres ladridos jadea.

- [x] Caja antes, Arena despejada, susto, dos Fases de 3 golpes, marcador, música de Jefe y se va sin morir
- [x] Cada ataque tiene aviso y se vence sin Alas
- [x] Sin Corazones, la pelea vuelve desde la Fase 1
- [ ] Las dos Fases se prueban en las reglas; la pelea se prueba a mano en Chrome y en 844 × 390 con `?touch`

## Comments

Del ticket 04: el Sector 3 termina en suelo llano y despejado, de 28.000 a la Camita. Falta la Caja 3 con su Punto de control en 28.500 y la Arena en 28.550. Al ponerla, borrar el cambio de techo de 28.550, que solo está para cortar el llano.

Caja 3 en 28.500, Arena en 28.550, sin el cambio de techo. Pelea en `src/perro.ts`.

**Probado en Chrome:** las dos Fases jugadas con teclas por un script, sin Alas y sin perder Corazones; sin Corazones en la Fase 2 vuelve desde la Fase 1; 844 × 390 con `?touch` (en un marco de ese tamaño). Ahí el Perro, en la punta derecha, queda en parte debajo del botón del golpe.

Al mergear `jefes-ajustes`, el Perro quedó sobre el esqueleto nuevo (presentación de 2 s y cierre de 2,2 s, los de antes); su presentación y su cierre propios siguen por definir.

Falta jugarla a mano: los tiempos son de partida.

Ver `../../jefes-ajustes/spec.md`: sin número de Fase, y el Perro también necesita presentación y cierre (por definir).
