# 06: Tabla de Supervivencia

**Status:** ready-for-agent

**Blocked by:** 01.

**Spec:** `.scratch/supervivencia/spec.md`

**What to build:** quien queda entre los 10 mejores pone su nombre, y la tabla se ve en el final y en "Tablas de tiempos". Ver la spec, "Tabla de Supervivencia".

- [ ] Orden por Pantalla y después por Tiempo; en un empate total queda primero el que ya estaba; corte en 10
- [ ] Entra quien llegó al menos a la Pantalla 2; el servidor rechaza Pantallas y Tiempos fuera de los límites de la spec
- [ ] Usa el mismo ingreso de nombre, con el nombre anterior precargado y opción de saltear
- [ ] La fila nueva se ve destacada, y cada fila muestra puesto, nombre, Pantalla y Tiempo
- [ ] La pantalla de tablas tiene cinco botones que entran bien, también en el celular
- [ ] Sin conexión se termina igual, con el aviso
- [ ] Las tablas de los cuatro niveles conservan su formato y su ruta
- [ ] Probado en la lógica de la tabla
- [ ] Probado en Chrome, también a 844×390 con `?touch`
