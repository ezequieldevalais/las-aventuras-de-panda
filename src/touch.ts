// On-screen buttons for touch devices. They press the same keys the game already reads.
import type Phaser from 'phaser';
import { CLAWS, PALETTE } from './art/panda';
import type { LevelScene } from './scenes/LevelScene';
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
  { name: 'jump', label: 'Saltar', keyCode: 32, icon: UP, also: 'jump-left' },
  { name: 'swipe', label: 'Golpe de gatito', keyCode: 88, icon: CLAWS },
  { name: 'pause', label: 'Pausa', keyCode: 80, icon: BARS },
  // features/music.ts reads `key`, not `keyCode`.
  { name: 'music', label: 'Música', keyCode: 77, key: 'm', icon: NOTE },
];
type Button = { name: string; label: string; keyCode: number; key?: string; icon: string[]; also?: string };

export function touchControls(game: Phaser.Game) {
  if (!isTouch) return;
  document.body.classList.add('touch');

  const controls = document.createElement('div');
  controls.hidden = true;
  const buttons = new Map<Element | null | undefined, Button>();
  for (const entry of BUTTONS) {
    // `also` is a second button for the same key.
    for (const name of entry.also ? [entry.name, entry.also] : [entry.name]) {
      const button = document.createElement('button');
      button.className = `touch-${name}`;
      button.ariaLabel = entry.label;
      button.append(drawIcon(entry.icon));
      controls.append(button);
      buttons.set(button, entry);
    }
  }
  document.body.append(controls);

  // CSS shows it while the screen is portrait, over everything.
  const rotate = document.createElement('div');
  rotate.className = 'rotate';
  rotate.textContent = 'Girá el celular';
  document.body.append(rotate);
  const portrait = matchMedia('(orientation: portrait)');

  // Phaser has a single touch pointer and also takes touches from outside the canvas, unless prevented.
  // Without this a thumb on a button blocks the screens' buttons, and the overlay lets taps through.
  for (const element of [controls, rotate]) element.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
  game.events.on('step', () => {
    // Every step, not only on rotation: the level may start while already portrait.
    if (portrait.matches && game.scene.isActive('level')) {
      const level = game.scene.getScene('level') as LevelScene;
      if (level.rules.secretos) level.scene.start('secretos');
      else {
        level.scene.pause();
        level.scene.launch('pause');
      }
    }
    const paused = game.scene.isActive('pause');
    controls.hidden = !paused && !game.scene.isActive('level');
    controls.classList.toggle('paused', paused);
  });

  // Where each finger that started on a button is now: it may slide to another, or off all of them.
  const fingers = new Map<number, Element | null | undefined>();
  let held = new Set<Element>();
  const keysOf = (elements: Set<Element>) => new Set([...elements].map((element) => buttons.get(element)!));
  const press = (type: string, { keyCode, key }: Button) => window.dispatchEvent(new KeyboardEvent(type, { keyCode, key }));
  const sync = () => {
    const now = new Set([...fingers.values()].filter((element): element is Element => buttons.has(element)));
    const before = keysOf(held);
    const after = keysOf(now);
    for (const b of before) if (!after.has(b)) press('keyup', b);
    for (const element of now) {
      if (held.has(element)) continue;
      const b = buttons.get(element)!;
      // The other Saltar holds the key: let go first, or the game never hears this press.
      if (before.has(b)) press('keyup', b);
      press('keydown', b);
    }
    held = now;
    for (const button of controls.children) button.classList.toggle('held', after.has(buttons.get(button)!));
  };
  // Phaser forgets its keys on pause, restart and level change: press again the arrows still under a finger.
  // Not the others: they would jump, swipe or pause by themselves.
  const repress = () => {
    for (const b of keysOf(held)) if (b.name === 'left' || b.name === 'right') press('keydown', b);
  };
  game.events.once('ready', () => game.scene.getScene('level').events.on('create', repress).on('resume', repress));
  const track = ({ pointerId, clientX, clientY }: PointerEvent) => {
    fingers.set(pointerId, document.elementFromPoint(clientX, clientY)?.closest('button'));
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
