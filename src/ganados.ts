// The Niveles ganados, remembered in the browser. No Phaser.
const KEY = 'panda-niveles-ganados';

export function crearGanados(almacen?: Pick<Storage, 'getItem' | 'setItem'>) {
  const ganados = new Set<number>();
  // A browser may refuse the storage (private mode): then they last as long as the page.
  const leer = () => {
    try {
      for (const nivel of JSON.parse(almacen!.getItem(KEY) ?? '[]')) ganados.add(nivel);
    } catch {}
  };
  leer();
  return {
    tiene: (nivel: number) => ganados.has(nivel),
    ganar(nivel: number) {
      // Read again first, or another tab's would be lost.
      leer();
      ganados.add(nivel);
      try {
        almacen?.setItem(KEY, JSON.stringify([...ganados]));
      } catch {}
    },
  };
}

// Even asking for it throws where storage is blocked.
function delNavegador() {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export const ganados = crearGanados(delNavegador());
