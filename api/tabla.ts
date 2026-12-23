// The only server function: reads and writes the Tabla de tiempos of a level and the Tabla de Supervivencia, kept in Vercel Blob.
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import { LEVELS } from '../src/level.js';
import { califica, nombreValido, registrar, supervivenciaValida, tiempoRazonable, type Fila } from '../src/tabla.js';

declare const process: { env: Record<string, string | undefined> };

// production, preview, prueba-<checkout> (npm run dev) or desarrollo: each keeps its own tables across deploys.
const ENTORNO = process.env.VERCEL_ENV ?? 'desarrollo';
// Bump a level's number (index 0 is Nivel 1) when a change to it makes its old Tiempos incomparable: its table starts empty.
const VERSIONES: Record<number, number> = {};
// The same for the Tabla de Supervivencia.
const VERSION_SUPERVIVENCIA = 1;
const INTENTOS = 5;

// A level by its index, or the Supervivencia.
type Cual = number | 'supervivencia';

const ruta = (nivel: Cual) =>
  `tablas/${ENTORNO}/${nivel === 'supervivencia' ? `supervivencia-v${VERSION_SUPERVIVENCIA}` : `nivel-${nivel + 1}-v${VERSIONES[nivel] ?? 1}`}.json`;
const esNivel = (nivel: unknown): nivel is number => Number.isInteger(nivel) && LEVELS[nivel as number] !== undefined;
const rechazo = (status: number, error: string) => Response.json({ error }, { status });

async function leer(nivel: Cual): Promise<{ tabla: Fila[]; etag?: string }> {
  // Without the cache, or a write would start from an old table.
  const found = await get(ruta(nivel), { access: 'private', useCache: false });
  if (found?.statusCode !== 200) return { tabla: [] };
  return { tabla: (await new Response(found.stream).json()) as Fila[], etag: found.blob.etag };
}

// Writes only over the version it read; if someone else wrote meanwhile, reads again.
async function guardar(nivel: Cual, fila: Fila) {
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
    const n = nivel === 'supervivencia' ? nivel : nivel ? Number(nivel) : NaN;
    if (n !== 'supervivencia' && !esNivel(n)) return rechazo(400, 'nivel');
    return Response.json({ tabla: (await leer(n)).tabla });
  }
  if (request.method !== 'POST') return rechazo(405, 'método');
  const { nivel, nombre, tiempoMs, atunes, pantalla } = (await request.json().catch(() => null)) ?? {};
  const supervivencia = nivel === 'supervivencia';
  if (!supervivencia && !esNivel(nivel)) return rechazo(400, 'nivel');
  if (!nombreValido(nombre)) return rechazo(400, 'nombre');
  const fila = { nombre: nombre.trim().normalize('NFC'), tiempoMs };
  if (supervivencia) {
    if (!supervivenciaValida(pantalla, tiempoMs)) return rechazo(400, 'pantalla o tiempo');
    return Response.json(await guardar(nivel, { ...fila, pantalla }));
  }
  if (!tiempoRazonable(tiempoMs)) return rechazo(400, 'tiempo');
  if (!califica(atunes, LEVELS[nivel as number].atunes.length)) return rechazo(400, 'atunes');
  return Response.json(await guardar(nivel, fila));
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
