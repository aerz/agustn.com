/**
 * Check that every built page uses the global Open Graph image
 *
 * Runs after `astro build` as part of `pnpm build`. It verifies that every
 * page points at https://agustn.com/og.png, with the expected alt text,
 * dimensions and type, and that the PNG exists, is 1200x630 and is under 1 MB.
 *
 * Usage: pnpm check:og
 */
import { access, readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const SITE_ORIGIN = 'https://agustn.com';
const OG_IMAGE = `${SITE_ORIGIN}/og.png`;
const OG_ALT =
  'Agustín Cisneros with the site asterisk mark on a dark background.';
const distDir = join(import.meta.dirname, '../dist');
const imagePath = join(distDir, 'og.png');

const exists = async (file) => {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
};

const walk = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files;
};

const htmlFiles = (await walk(distDir)).filter((file) =>
  file.endsWith('.html'),
);
const errors = [];

for (const file of htmlFiles) {
  const name = relative(distDir, file);
  const html = await readFile(file, 'utf8');
  const ogImage = html.match(/property="og:image" content="([^"]+)"/)?.[1];

  if (!ogImage) {
    if (name !== '404.html') errors.push(`${name}: missing og:image`);
    continue;
  }

  const width = html.match(/property="og:image:width" content="([^"]+)"/)?.[1];
  const height = html.match(
    /property="og:image:height" content="([^"]+)"/,
  )?.[1];
  const type = html.match(/property="og:image:type" content="([^"]+)"/)?.[1];
  const alt = html.match(/property="og:image:alt" content="([^"]+)"/)?.[1];
  const twitterImage = html.match(
    /name="twitter:image" content="([^"]+)"/,
  )?.[1];
  const twitterAlt = html.match(
    /name="twitter:image:alt" content="([^"]+)"/,
  )?.[1];

  if (ogImage !== OG_IMAGE) {
    errors.push(`${name}: og:image is not the global image: ${ogImage}`);
  }

  if (width !== '1200' || height !== '630') {
    errors.push(`${name}: unexpected og:image dimensions ${width}x${height}`);
  }

  if (type !== 'image/png') {
    errors.push(`${name}: unexpected og:image type ${type}`);
  }

  if (alt !== OG_ALT) {
    errors.push(`${name}: unexpected og:image:alt`);
  }

  if (twitterImage !== OG_IMAGE) {
    errors.push(`${name}: twitter:image does not match og:image`);
  }

  if (twitterAlt !== OG_ALT) {
    errors.push(`${name}: twitter:image:alt does not match og:image:alt`);
  }

  const jsonLd = html.match(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];

  if (jsonLd) {
    const graph = JSON.parse(jsonLd)['@graph'] ?? [];
    const article = graph.find((node) => node['@type'] === 'BlogPosting');

    if (article && article.image !== OG_IMAGE) {
      errors.push(
        `${name}: BlogPosting.image is missing or does not match og:image`,
      );
    }
  }
}

if (!(await exists(imagePath))) {
  errors.push('og.png is missing');
} else {
  const metadata = await sharp(imagePath).metadata();
  const { size } = await stat(imagePath);

  if (metadata.width !== 1200 || metadata.height !== 630) {
    errors.push(
      `og.png: unexpected file dimensions ${metadata.width}x${metadata.height}`,
    );
  }

  if (metadata.format !== 'png') {
    errors.push(`og.png: unexpected file format ${metadata.format}`);
  }

  if (size >= 1_000_000) {
    errors.push(`og.png: file is too large (${size} bytes)`);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML files and 1 OG image`);
