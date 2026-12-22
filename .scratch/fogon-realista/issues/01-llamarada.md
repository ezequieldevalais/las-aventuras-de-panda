# 01: Llamarada viva sobre la base nueva

**What to build:** en la llamarada, el Fogón muestra una llama viva que sube, se estira y se desprende, sin contorno negro, sobre un anillo de piedras con leños cruzados. Crece rápido desde el aviso y baja suave hasta la brasa. La brasa y el aviso mantienen sus llamas, sobre la misma base. La forma de la llama está en la spec (`../spec.md`).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] La llama se calcula mientras se juega, sin repetirse, y dos Fogones no se mueven igual.
- [ ] En llamarada llena el alto y el ancho de la zona que daña, sin pasarse.
- [ ] El hitbox, el ciclo y el daño no cambian.
- [ ] El playtest sigue esperando la brasa y saltando los Fogones.
- [ ] Al pausar, el fuego se detiene.
- [ ] Un test de la función de la llama: tamaño de la grilla, alto en llamarada, base más ancha que la punta, distinta en dos momentos y con dos semillas.
- [ ] Probado en Chrome, con tira de cuadros y en 844 × 390 con `?touch`.
