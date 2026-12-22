// Grid of `width` x `height` with the pixels `at` paints, ringed by a 'K' outline. No Phaser here.
export function outlined(width: number, height: number, at: (x: number, y: number) => string) {
  const fill = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => at(x, y)));
  const solid = (x: number, y: number) => (fill[y]?.[x] ?? '.') !== '.';
  return fill.map((row, y) =>
    row
      .map((c, x) =>
        c === '.' && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ? 'K' : c,
      )
      .join(''),
  );
}
