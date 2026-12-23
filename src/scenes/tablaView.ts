// A level's Tabla de tiempos or the Tabla de Supervivencia as the screens show it, and how they ask the server for it.
import type Phaser from 'phaser';
import { pixelText } from '../art/text';
import { WIDTH } from '../level';
import { formatTiempo } from '../rules';
import type { Fila } from '../tabla';

export const SIN_TABLA = 'La tabla de tiempos no está disponible';

export async function api(query: string, init?: RequestInit) {
  const response = await fetch(`/api/tabla${query}`, { ...init, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`tabla: ${response.status}`);
  return response.json();
}

// What is already known: the table just saved (`puesto` is its new row), or why there is none.
export type TablaConocida = { tabla?: Fila[]; puesto?: number; aviso?: string };

// From `left`, with the title at `top`: a level's is half a screen wide, the Supervivencia's has one more column.
// Asks the server for the table unless it is already known.
export function mostrarTabla(scene: Phaser.Scene, left: number, top: number, titulo: string, nivel: number | 'supervivencia', { tabla, puesto, aviso }: TablaConocida = {}) {
  const supervivencia = nivel === 'supervivencia';
  const center = supervivencia ? WIDTH / 2 : left + WIDTH * 0.24;
  const note = (text: string, scale: number) => pixelText(scene, center, 270, text, scale);
  pixelText(scene, center, top, titulo, 2);
  // Where the Tiempo ends, and how the rows go down.
  const [derecha, primera, paso] = supervivencia ? [624, top + 45, 31] : [WIDTH / 2 - 16, top + 35, 34];
  const draw = (filas: Fila[]) => {
    if (!filas.length) note(supervivencia ? 'Todavía no hay\nninguna jugada' : 'Todavía no hay\nningún Tiempo', 2);
    else if (supervivencia) {
      const columna = (x: number, text: string) => pixelText(scene, left + x, top + 22, text, 1).setOrigin(1, 0.5);
      columna(424, 'Pantalla');
      columna(derecha, 'Tiempo');
    }
    filas.forEach(({ nombre, tiempoMs, pantalla }, i) => {
      const color = i === puesto ? 0xffd54a : 0xffffff;
      const cell = (x: number, text: string, origin: number) => pixelText(scene, left + x, primera + i * paso, text, 2, color).setOrigin(origin, 0.5);
      cell(48, `${i + 1}.`, 1);
      cell(64, nombre, 0);
      if (supervivencia) cell(424, String(pantalla), 1);
      cell(derecha, formatTiempo(tiempoMs), 1);
    });
  };
  if (aviso) return void note(aviso, 1);
  if (tabla) return draw(tabla);
  const loading = note('Buscando la tabla...', 2);
  // An answer that arrives after the screen was left has nowhere to go.
  let gone = false;
  scene.events.once('shutdown', () => (gone = true));
  api(`?nivel=${nivel}`).then(
    (found) => {
      if (gone) return;
      loading.destroy();
      draw(found.tabla);
    },
    () => {
      if (gone) return;
      loading.destroy();
      note(SIN_TABLA, 1);
    },
  );
}
