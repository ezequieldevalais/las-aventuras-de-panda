// A level's Tabla de tiempos as the screens show it, and how they ask the server for it.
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

// Half a screen wide, from `left`. Asks the server for the table unless it is already known.
export function mostrarTabla(scene: Phaser.Scene, left: number, titulo: string, nivel: number, { tabla, puesto, aviso }: TablaConocida = {}) {
  const center = left + WIDTH * 0.24;
  const note = (text: string, scale: number) => pixelText(scene, center, 270, text, scale);
  pixelText(scene, center, 145, titulo, 2);
  const draw = (filas: Fila[]) => {
    if (!filas.length) note('Todavía no hay\nningún Tiempo', 2);
    filas.forEach(({ nombre, tiempoMs }, i) => {
      const color = i === puesto ? 0xffd54a : 0xffffff;
      const cell = (x: number, text: string, origin: number) => pixelText(scene, left + x, 180 + i * 34, text, 2, color).setOrigin(origin, 0.5);
      cell(48, `${i + 1}.`, 1);
      cell(64, nombre, 0);
      cell(WIDTH / 2 - 16, formatTiempo(tiempoMs), 1);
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
