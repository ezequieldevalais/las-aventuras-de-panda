// The only server function: reads and writes the Tabla de tiempos of a level, kept in Vercel Blob.
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import { LEVELS } from '../src/level.js';
import { califica, nombreValido, registrar, tiempoRazonable, type Fila } from '../src/tabla.js';

declare const process: { env: Record<string, string | undefined> };

// production, preview or, outside Vercel, desarrollo: each keeps its own tables across deploys.
const ENTORNO = process.env.VERCEL_ENV ?? 'desarrollo';
// Bump a level's number (index 0 is Nivel 1) when a change to it makes its old Tiempos incomparable: its table starts empty.
const VERSIONES: Record<number, number> = {};
const INTENTOS = 5;

const ruta = (nivel: number) => `tablas/${ENTORNO}/nivel-${nivel + 1}-v${VERSIONES[nivel] ?? 1}.json`;
const esNivel = (nivel: unknown): nivel is number => Number.isInteger(nivel) && LEVELS[nivel as number] !== undefined;
const rechazo = (status: number, error: string) => Response.json({ error }, { status });

async function leer(nivel: number): Promise<{ tabla: Fila[]; etag?: string }> {
  // Without the cache, or a write would start from an old table.
  const found = await get(ruta(nivel), { access: 'private', useCache: false });
  if (found?.statusCode !== 200) return { tabla: [] };
  return { tabla: (await new Response(found.stream).json()) as Fila[], etag: found.blob.etag };
}

// Writes only over the version it read; if someone else wrote meanwhile, reads again.
async function guardar(nivel: number, fila: Fila) {
  for (let intento = 1; ; intento++) {
    const { tabla, etag } = await leer(nivel);
    const nueva = registrar(tabla, fila);
    if (nueva.tabla === tabla) return nueva;
    try {
      // Without an etag there was no file: the put fails if one appeared since.
      await put(ruta(nivel), JSON.stringify(nueva.tabla), { access: 'private', contentType: 'application/json', ifMatch: etag });
      return nueva;
    } catch (error) {
      if (intento === INTENTOS || (etag && !(error instanceof BlobPreconditionFailedError))) throw error;
      // Apart from whoever else is retrying.
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 200 * intento));
    }
  }
}

async function responder(request: Request) {
  if (request.method === 'GET') {
    const nivel = new URL(request.url).searchParams.get('nivel');
    const n = nivel ? Number(nivel) : NaN;
    if (!esNivel(n)) return rechazo(400, 'nivel');
    return Response.json({ tabla: (await leer(n)).tabla });
  }
  if (request.method !== 'POST') return rechazo(405, 'método');
  const { nivel, nombre, tiempoMs, atunes } = (await request.json().catch(() => null)) ?? {};
  if (!esNivel(nivel)) return rechazo(400, 'nivel');
  if (!nombreValido(nombre)) return rechazo(400, 'nombre');
  if (!tiempoRazonable(tiempoMs)) return rechazo(400, 'tiempo');
  if (!califica(atunes, LEVELS[nivel].atunes.length)) return rechazo(400, 'atunes');
  return Response.json(await guardar(nivel, { nombre: nombre.trim().normalize('NFC'), tiempoMs }));
}

export default {
  async fetch(request: Request) {
    try {
      return await responder(request);
    } catch (error) {
      console.error(error);
      return rechazo(503, 'tabla no disponible');
    }
  },
};
