# 02: Un Escalón jugable

**What to build:** El suelo de un nivel puede tener varias alturas (`suelo: [x, y][]`: 470, 400, 330 y 260). Panda ve el Escalón dibujado como tierra cortada, lo salta, baja sin daño y reaparece a la altura que corresponde. Los tres niveles siguen planos.

**Blocked by:** 01

**Status:** ready-for-agent

**Modelo:** Opus

Spec: `../spec.md`

- [ ] Primero, antes de dibujar: probar en Chrome un Escalón y una pared de dos Escalones; Panda no se engancha en las esquinas
- [ ] El control rechaza alturas fuera de rango y apoyos más arriba de 190, con pruebas
- [ ] La altura del suelo en una x se responde en un solo lugar
- [ ] Los tres niveles se ven y se juegan igual que antes, comprobado en Chrome
