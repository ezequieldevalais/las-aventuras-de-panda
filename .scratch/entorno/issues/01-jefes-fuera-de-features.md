# 01: Lo de los Jefes fuera de src/features

**Blocked by:** None (can start immediately)

**Status:** resolved

Spec: `../spec.md`

**What to build:** `LevelScene` ejecuta todo `src/features/*.ts`. Los archivos `jefe[A-Z]*.ts` no son features y hoy se salvan por una exclusión por nombre; al olvidarla, la Noche no arrancaba. Pasarlos a `src/jefes/`.

- [x] En `src/features/` solo hay features; el glob de `LevelScene` no tiene exclusiones
- [x] `npm test` y `npm run build` pasan, y las peleas abren en Chrome

## Comments

`jefeComun`, `jefeCondor`, `jefeMochilero`, `jefePerro` y `jefeVeterinario` pasaron a `src/jefes/`; `jefe.ts` se queda en `src/features/` porque es la feature que arranca las peleas. El glob de `LevelScene` ya no excluye nada. Sin test nuevo: es solo una mudanza. `npm test` (598) y `npm run build` pasan; falta abrir las peleas en Chrome.

2026-12-23: el coordinador lo probó en Chrome (las cuatro peleas con los Jefes abren sin errores en la consola; en un worktree la Tabla carga y un nombre se guarda desde la pantalla final). Reemplaza el "falta ... en Chrome" de arriba.
