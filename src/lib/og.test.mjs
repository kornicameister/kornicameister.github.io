import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const manifest = JSON.parse(
  readFileSync(new URL('./og.generated.json', import.meta.url), 'utf8'),
);
const file = fileURLToPath(new URL(`../../public${manifest.src}`, import.meta.url));

test('the manifest points to a content-hashed PNG that exists', () => {
  assert.match(manifest.src, /^\/img\/og-default\.[0-9a-f]{12}\.png$/);
  assert.ok(existsSync(file), `${file} is missing; run pnpm run og:build`);
});

test('the card is 1200 x 630, under 300 KB, and the manifest says so', () => {
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.equal(manifest.width, 1200);
  assert.equal(manifest.height, 630);
  assert.ok(statSync(file).size < 300 * 1024);
});

test('the card carries no metadata chunks', () => {
  const png = readFileSync(file);
  const chunks = [];
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
    chunks.push(png.subarray(at + 4, at + 8).toString('latin1'));
  }
  const forbidden = ['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'];
  assert.deepEqual(chunks.filter((name) => forbidden.includes(name)), []);
});

test('the image has a non-empty alt text', () => {
  assert.ok(manifest.alt.trim().length > 0);
});
