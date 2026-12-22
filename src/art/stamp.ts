// Puts parts, each at its top-left x, y, on a transparent grid; later parts cover earlier ones.
export function stamp(width: number, height: number, parts: [part: string[], x: number, y: number][]) {
  const canvas = Array.from({ length: height }, () => Array<string>(width).fill('.'));
  for (const [part, x, y] of parts)
    part.forEach((row, j) =>
      [...row].forEach((c, i) => {
        if (c !== '.' && canvas[y + j]?.[x + i]) canvas[y + j][x + i] = c;
      }),
    );
  return canvas.map((row) => row.join(''));
}
