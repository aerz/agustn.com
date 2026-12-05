/**
 * Generates the two binary masks used by Avatar.astro.
 *
 * The light mask paints the foreground colour where the source is dark.
 * The dark mask is its exact inverse: it paints where the source is light.
 * A single Atkinson pass (1/8 of the error to six neighbours) produces the
 * light mask; the dark mask is derived from it so both stay in sync.
 *
 * The dither is generated at 64x64, the avatar's display size, then scaled
 * 2x with nearest-neighbour so it stays crisp on high-density screens.
 *
 * Usage: pnpm generate:avatar [source]
 * Source: src/assets/avatar.png
 * Do not edit the generated PNGs by hand.
 */
import { join } from 'node:path';
import sharp from 'sharp';

const DITHER_SIZE = 64;
const OUTPUT_SIZE = DITHER_SIZE * 2;
const NEIGHBORS = [
  [1, 0],
  [2, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [0, 2],
];

const assets = join(import.meta.dirname, '../src/assets');
const source = process.argv[2] ?? join(assets, 'avatar.png');
const lightPath = join(assets, 'avatar-mask-light.png');
const darkPath = join(assets, 'avatar-mask-dark.png');

const data = await sharp(source)
  .rotate()
  .flatten({ background: '#fff' })
  .resize(DITHER_SIZE, DITHER_SIZE, { fit: 'cover', position: 'centre' })
  .grayscale()
  .raw()
  .toBuffer();

const pixels = Float32Array.from(data);
const light = new Uint8Array(DITHER_SIZE * DITHER_SIZE);

for (let y = 0; y < DITHER_SIZE; y++) {
  for (let x = 0; x < DITHER_SIZE; x++) {
    const i = y * DITHER_SIZE + x;
    const old = pixels[i];
    const next = old < 128 ? 0 : 255;
    const error = (old - next) / 8;

    light[i] = 255 - next;

    for (const [dx, dy] of NEIGHBORS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < DITHER_SIZE && ny < DITHER_SIZE) {
        pixels[ny * DITHER_SIZE + nx] += error;
      }
    }
  }
}

const toRgba = (mask) => {
  const rgba = Buffer.alloc(DITHER_SIZE * DITHER_SIZE * 4, 255);
  for (let i = 0; i < mask.length; i++) rgba[i * 4 + 3] = mask[i];
  return rgba;
};

const write = (path, mask) =>
  sharp(toRgba(mask), {
    raw: { width: DITHER_SIZE, height: DITHER_SIZE, channels: 4 },
  })
    .resize(OUTPUT_SIZE, OUTPUT_SIZE, { kernel: 'nearest' })
    .png({ palette: true, colours: 2, dither: 0 })
    .toFile(path);

await Promise.all([
  write(lightPath, light),
  write(
    darkPath,
    light.map((alpha) => 255 - alpha),
  ),
]);

console.log(`Wrote ${lightPath} and ${darkPath}`);
