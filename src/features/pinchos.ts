import { hurt } from '../damage';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';
import { sprite } from './forest';

// How wide each one is at its base, more or less: they fill their stretch of rock.
const BASE = 20;

// Pinchos: an Obstáculo, only dodged. Bone white, untinted and outlined, so that they stand out from the rock.
export default function pinchos(level: LevelScene) {
  for (const { x, y, width, height, punta } of level.layout.pinchos) {
    const [along, out] = punta === 'abajo' ? [width, height] : [height, width];
    const count = Math.round(along / BASE);
    sprite(level, `pinchos-${punta}-${width}-${height}`, x, y, width, height, (p) => {
      // `a` goes along the rock and `d` away from it.
      const at = (a: number, d: number): [number, number] => (punta === 'abajo' ? [a, d] : [punta === 'derecha' ? d : width - d, a]);
      for (let i = 0; i < count; i++) {
        const [from, to] = [(i * along) / count, ((i + 1) * along) / count];
        const middle = (from + to) / 2;
        p.polygon([at(from, 0), at(middle, out), at(to, 0)], 0x1c1c22);
        p.polygon([at(from + 3, 0), at(middle, out - 5), at(to - 3, 0)], 0xf4eeda);
        p.polygon([at(middle, 0), at(middle, out - 5), at(to - 3, 0)], 0xb9a98f);
      }
    }).setDepth(1);
    addZone(level, x + width / 2, y + height / 2, width, height, () => hurt(level));
  }
}
