// Build the favicon files from the monogram source (src/assets/monogram.svg).
//
//   node scripts/build-icons.mjs
//
// Needs `rsvg-convert` (librsvg, for example `brew install librsvg`) on the PATH. No network.
// Writes to public/icons/ under content-hashed names (older copies are removed) and lists them in
// src/lib/icons.generated.json, which the layout reads:
//   favicon.<hash>.svg         the monogram, light and dark variant through prefers-color-scheme
//   favicon-32.<hash>.png      32 px, light variant (no media queries in a raster)
//   favicon.<hash>.ico         16 and 32 px, PNG-compressed entries, light variant
//   apple-touch-icon.<hash>.png 180 px, full-bleed (the system rounds the corners)
// A 192 and a 512 px PNG are not made: the site has no web manifest.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');
const source = readFileSync(join(root, 'src', 'assets', 'monogram.svg'), 'utf8');

function png(svg, size) {
  return execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-f', 'png'], {
    input: svg,
    maxBuffer: 1 << 24,
  });
}

/** An ICO file whose entries are PNG images (supported by every current browser). */
function ico(images) {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const dirs = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size, 0);
    e.writeUInt8(size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([head, ...dirs, ...images.map((i) => i.data)]);
}

const fullBleed = source.replace(' rx="6"', '');
const files = {
  svg: ['favicon', 'svg', Buffer.from(source)],
  png32: ['favicon-32', 'png', png(source, 32)],
  ico: ['favicon', 'ico', ico([16, 32].map((size) => ({ size, data: png(source, size) })))],
  apple: ['apple-touch-icon', 'png', png(fullBleed, 180)],
};

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(join(outDir, f));
const manifest = {};
for (const [key, [name, ext, data]] of Object.entries(files)) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 12);
  const file = `${name}.${hash}.${ext}`;
  writeFileSync(join(outDir, file), data);
  manifest[key] = `/icons/${file}`;
}
writeFileSync(join(root, 'src', 'lib', 'icons.generated.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(manifest);
