/**
 * Generate the global Open Graph image used by every page
 *
 * The output is committed to public/og.png; the site build never runs this
 * script. The font is cached in node_modules/.cache/agustn-og, pinned to a
 * google/fonts commit and verified with SHA-256.
 *
 * Usage: pnpm generate:og
 * Sharp may print a harmless Fontconfig warning on macOS
 * Do not edit the generated PNG by hand
 */
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;
const BACKGROUND = '#111111';
const FOREGROUND = '#F5F5F5';
const NAME = 'Agustín Cisneros';
const NAME_PT = 58;
const NAME_CAP_HEIGHT = 43;
const SYMBOL_SIZE = 40;
const SYMBOL_GAP = 26;
const SYMBOL_STROKE_WIDTH = 2.2;

const rootDir = join(import.meta.dirname, '..');
const cacheDir = join(rootDir, 'node_modules/.cache/agustn-og');
const outputPath = join(rootDir, 'public/og.png');

const FONT_URL =
  'https://raw.githubusercontent.com/google/fonts/87a44ad3d4535f7b3a5a715a08e8944f144afd06/ofl/geist/Geist%5Bwght%5D.ttf';
const FONT_SHA256 =
  '73894e0448cae90a92b6c2f8732b7bb9acb7b94c418bff559dad4a18e1de9659';
const FONT_FILE = join(cacheDir, 'Geist.ttf');

const exists = async (file) => {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
};

const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');

const ensureFont = async () => {
  if (await exists(FONT_FILE)) {
    const cached = await readFile(FONT_FILE);

    if (hash(cached) === FONT_SHA256) return FONT_FILE;
  }

  const response = await fetch(FONT_URL, {
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`Could not download ${FONT_URL}: ${response.status}`);
  }

  const data = Buffer.from(await response.arrayBuffer());

  if (hash(data) !== FONT_SHA256) {
    throw new Error(`Unexpected checksum for ${FONT_URL}`);
  }

  await writeFile(FONT_FILE, data);

  return FONT_FILE;
};

const escapePango = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const asteriskSvg = (cx, cy) => {
  const scale = SYMBOL_SIZE / 16;
  const tx = cx - 16 * scale;
  const ty = cy - 16 * scale;

  return `
    <g transform="translate(${tx} ${ty}) scale(${scale})" fill="none" stroke="${FOREGROUND}" stroke-width="${SYMBOL_STROKE_WIDTH}" stroke-linecap="round">
      <path d="M16 8v16" />
      <path d="M9.07 12l13.86 8" />
      <path d="M9.07 20l13.86-8" />
    </g>
  `;
};

await mkdir(cacheDir, { recursive: true });

const fontfile = await ensureFont();
const name = await sharp({
  text: {
    text: `<span foreground="${FOREGROUND}" weight="500" letter_spacing="-1200">${escapePango(NAME)}</span>`,
    font: `Geist ${NAME_PT}`,
    fontfile,
    rgba: true,
  },
})
  .png()
  .toBuffer({ resolveWithObject: true });

const primaryWidth = SYMBOL_SIZE + SYMBOL_GAP + name.info.width;
const primaryStartX = Math.round((WIDTH - primaryWidth) / 2);
const primaryTop = Math.round((HEIGHT - NAME_CAP_HEIGHT) / 2);
const symbolCx = Math.round(primaryStartX + SYMBOL_SIZE / 2);
const symbolCy = Math.round(primaryTop + NAME_CAP_HEIGHT / 2);

const background = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}" />
    ${asteriskSvg(symbolCx, symbolCy)}
  </svg>
`;

const output = await sharp(Buffer.from(background))
  .composite([
    {
      input: name.data,
      left: primaryStartX + SYMBOL_SIZE + SYMBOL_GAP,
      top: primaryTop,
    },
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();

const metadata = await sharp(output).metadata();

if (metadata.width !== WIDTH || metadata.height !== HEIGHT) {
  throw new Error(
    `Unexpected OG image size: ${metadata.width}x${metadata.height}`,
  );
}

if (output.length >= 1_000_000) {
  throw new Error(`OG image is too large: ${output.length} bytes`);
}

await writeFile(outputPath, output);

console.log(
  `Wrote ${outputPath} (${metadata.width}x${metadata.height}, ${output.length} bytes)`,
);
