# 01: Lo de los Jefes fuera de src/features

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `../spec.md`

**What to build:** `LevelScene` ejecuta todo `src/features/*.ts`. Los archivos `jefe[A-Z]*.ts` no son features y hoy se salvan por una exclusión por nombre; al olvidarla, la Noche no arrancaba. Pasarlos a `src/jefes/`.

- [ ] En `src/features/` solo hay features; el glob de `LevelScene` no tiene exclusiones
- [ ] `npm test` y `npm run build` pasan, y las peleas abren en Chrome
