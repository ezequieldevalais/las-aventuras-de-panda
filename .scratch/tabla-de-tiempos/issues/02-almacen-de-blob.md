# 02: Crear el almacén de Blob

**What to build:** un almacén privado de Vercel Blob conectado al proyecto, y sus variables disponibles para correr la función en local. Es una acción sobre la cuenta de Vercel: la hace el dueño, o un agente con su permiso.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Almacén privado creado y conectado al proyecto
- [x] Revisados los límites del plan
- [x] Variables bajadas al checkout principal, sin commitearlas

## Answer

Almacén privado `panda-tabla` (`store_susefv1kknsK4nD9`, iad1), conectado a `las-aventuras-de-panda` en los tres entornos. `BLOB_READ_WRITE_TOKEN` está en `.env.local` del checkout principal (ignorado por git).

Plan Hobby: 1 GB, 10.000 operaciones simples y 2.000 avanzadas, 10 GB de transferencia. Sin cobro por exceso: si se pasa un límite, Blob queda cortado 30 días.
