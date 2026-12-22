// On-screen buttons for touch devices. They press the same keys the game already reads.
import type Phaser from 'phaser';
import { CLAWS, PALETTE } from './art/panda';
import './touch.css';

export const isTouch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');

const RIGHT = ['#....', '##...', '###..', '####.', '###..', '##...', '#....'];
const LEFT = RIGHT.map((row) => [...row].reverse().join(''));
const UP = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'];
const BARS = Array(7).fill('##.##');
const NOTE = ['..####', '..#..#', '..#..#', '..#..#', '###.##', '###.##', '......'];

const BUTTONS = [
  { name: 'left', label: 'Izquierda', keyCode: 37, icon: LEFT },
  { name: 'right', label: 'Derecha', keyCode: 39, icon: RIGHT },
  { name: 'jump', label: 'Saltar', keyCode: 32, icon: UP },
  { name: 'swipe', label: 'Golpe de gatito', keyCode: 88, icon: CLAWS },
  { name: 'pause', label: 'Pausa', keyCode: 80, icon: BARS },
  // features/music.ts reads `key`, not `keyCode`.
  { name: 'music', label: 'Música', keyCode: 77, key: 'm', icon: NOTE },
];

export function touchControls(game: Phaser.Game) {
  if (!isTouch) return;
  document.body.classList.add('touch');

  const controls = document.createElement('div');
  controls.hidden = true;
  for (const { name, label, keyCode, icon } of BUTTONS) {
    const button = document.createElement('button');
    button.className = `touch-${name}`;
    button.ariaLabel = label;
    button.dataset.key = String(keyCode);
    button.append(drawIcon(icon));
    controls.append(button);
  }
  document.body.append(controls);

  // CSS shows it while the screen is portrait, over everything.
  const rotate = document.createElement('div');
  rotate.className = 'rotate';
  rotate.textContent = 'Girá el celular';
  document.body.append(rotate);
  const portrait = matchMedia('(orientation: portrait)');

  game.events.on('step', () => {
    // Every step, not only on rotation: the level may start while already portrait.
    if (portrait.matches && game.scene.isActive('level')) {
      const level = game.scene.getScene('level');
      level.scene.pause();
      level.scene.launch('pause');
    }
    const paused = game.scene.isActive('pause');
    controls.hidden = !paused && !game.scene.isActive('level');
    controls.classList.toggle('paused', paused);
  });

  // Where each finger that started on a button is now: it may slide to another, or off all of them.
  const fingers = new Map<number, number>();
  let held = new Set<number>();
  const press = (type: string, keyCode: number) => {
    const key = BUTTONS.find((b) => b.keyCode === keyCode)?.key;
    window.dispatchEvent(new KeyboardEvent(type, { keyCode, key }));
  };
  const sync = () => {
    const now = new Set([...fingers.values()].filter(Boolean));
    for (const key of held) if (!now.has(key)) press('keyup', key);
    for (const key of now) if (!held.has(key)) press('keydown', key);
    held = now;
    for (const button of controls.querySelectorAll('button')) button.classList.toggle('held', now.has(Number(button.dataset.key)));
  };
  const track = ({ pointerId, clientX, clientY }: PointerEvent) => {
    const under = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-key]');
    fingers.set(pointerId, Number(under?.dataset.key ?? 0));
    sync();
  };
  const lift = ({ pointerId }: PointerEvent) => {
    if (fingers.delete(pointerId)) sync();
  };
  controls.addEventListener('pointerdown', track);
  window.addEventListener('pointermove', (event) => fingers.has(event.pointerId) && track(event));
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  // A call or another app can take the fingers without telling.
  window.addEventListener('blur', () => {
    fingers.clear();
    sync();
  });
  // A long press must not open a menu.
  window.addEventListener('contextmenu', (event) => event.preventDefault());
}

function drawIcon(grid: string[]) {
  const canvas = document.createElement('canvas');
  canvas.width = grid[0].length;
  canvas.height = grid.length;
  const context = canvas.getContext('2d')!;
  grid.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '.') return;
      context.fillStyle = c === '#' ? '#fff' : `#${PALETTE[c].toString(16).padStart(6, '0')}`;
      context.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}
