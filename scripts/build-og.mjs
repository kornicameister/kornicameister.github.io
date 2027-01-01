// Build the default Open Graph card (1200 x 630 px) for link previews.
//
//   node scripts/build-og.mjs        (pnpm run og:build)
//
// Needs Google Chrome or Chromium (path in CHROME_PATH, else the usual macOS and Linux locations). No network,
// no new dependency: the card is an HTML page drawn with the site's own files and screenshotted by headless Chrome.
//   background  public/img/bg-main.webp (the blurred site background), scaled to cover, under the page scrim
//   fonts       public/fonts/*.woff2 (self-hosted, same as the site)
//   text        the quote from site.config.mjs (PROFILE.quote), the monogram path from src/assets/monogram.svg
// Writes public/img/og-default.<hash>.png (older copies are removed) and lists it in src/lib/og.generated.json,
// which the layout reads. Colours are the dark scheme of src/styles/tokens.css.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROFILE, SITE } from '../site.config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300 * 1024;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const chrome = CHROME_CANDIDATES.find((path) => existsSync(path));
if (!chrome) {
  console.error('build-og: Chrome not found; set CHROME_PATH');
  process.exit(1);
}

const dataUri = (mime, file) =>
  `data:${mime};base64,${readFileSync(join(root, file)).toString('base64')}`;
const monogramPath = readFileSync(
  join(root, 'src', 'assets', 'monogram.svg'),
  'utf8',
).match(/<path class="tt" d="([^"]+)"/)?.[1];
if (!monogramPath) {
  console.error('build-og: monogram path not found in src/assets/monogram.svg');
  process.exit(1);
}
const host = new URL(SITE).host.toUpperCase();

const html = `<!doctype html>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Site Text'; font-weight: 400; src: url(${dataUri('font/woff2', 'public/fonts/site-text-regular.woff2')}) format('woff2'); }
@font-face { font-family: 'Site Text'; font-weight: 700; src: url(${dataUri('font/woff2', 'public/fonts/site-text-bold.woff2')}) format('woff2'); }
@font-face { font-family: 'Site Text'; font-style: italic; src: url(${dataUri('font/woff2', 'public/fonts/site-text-italic.woff2')}) format('woff2'); }
@font-face { font-family: 'Site Mono'; src: url(${dataUri('font/woff2', 'public/fonts/site-mono-regular.woff2')}) format('woff2'); }
html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
body { position: relative; background: #16171b url(${dataUri('image/webp', 'public/img/bg-main.webp')}) center / cover; font-family: 'Site Text', Georgia, serif; color: #e2ddd4; }
/* The site puts a 55% scrim in this colour over the background image in the dark scheme (docs/assets.md); the card uses 70% so the small gold text keeps 4.5:1. */
body::before { content: ''; position: absolute; inset: 0; background: rgb(22 23 27 / 0.7); }
.mark { position: absolute; left: 80px; top: 70px; width: 120px; height: 120px; border: 3px solid #c19a63; box-sizing: border-box; display: grid; place-items: center; }
.mark svg { width: 72px; height: 72px; fill: #c19a63; }
.name { position: absolute; left: 80px; top: 320px; margin: 0; font-size: 84px; font-weight: 700; line-height: 1.1; }
.quote { position: absolute; left: 80px; top: 450px; margin: 0; font-size: 38px; font-style: italic; color: #e2ddd4; }
.host { position: absolute; left: 80px; bottom: 50px; font: 400 26px 'Site Mono', ui-monospace, monospace; letter-spacing: 0.1em; color: #c19a63; }
</style>
<div class="mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${monogramPath}"/></svg></div>
<p class="name">Tomasz Trębski</p>
<p class="quote">${PROFILE.quote}</p>
<div class="host">${host}</div>`;

const tmp = mkdtempSync(join(tmpdir(), 'og-build-'));
try {
  writeFileSync(join(tmp, 'card.html'), html);
  const out = join(tmp, 'card.png');
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${WIDTH},${HEIGHT}`,
      '--virtual-time-budget=2000',
      `--screenshot=${out}`,
      `file://${join(tmp, 'card.html')}`,
    ],
    { stdio: 'ignore' },
  );
  const png = readFileSync(out);
  if (png.readUInt32BE(16) !== WIDTH || png.readUInt32BE(20) !== HEIGHT) {
    throw new Error(`screenshot is ${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}, expected ${WIDTH} x ${HEIGHT}`);
  }
  if (png.length > MAX_BYTES) {
    throw new Error(`the card is ${png.length} bytes, the limit is ${MAX_BYTES}`);
  }
  const outDir = join(root, 'public', 'img');
  mkdirSync(outDir, { recursive: true });
  for (const old of readdirSync(outDir)) {
    if (/^og-default\.[0-9a-f]+\.png$/.test(old)) rmSync(join(outDir, old));
  }
  const hash = createHash('sha256').update(png).digest('hex').slice(0, 12);
  const file = `og-default.${hash}.png`;
  writeFileSync(join(outDir, file), png);
  const manifest = {
    src: `/img/${file}`,
    width: WIDTH,
    height: HEIGHT,
    alt: `Tomasz Trębski. ${PROFILE.quote}.`,
  };
  writeFileSync(join(root, 'src', 'lib', 'og.generated.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`build-og: ${file} (${png.length} bytes)`);
} catch (error) {
  console.error(`build-og: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
