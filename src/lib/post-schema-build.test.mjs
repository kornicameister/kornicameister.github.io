// Builds a throwaway copy of the site with synthetic posts and reads the output.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import {
  access,
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { promisify, stripVTControlCharacters } from 'node:util';
import { crc32, deflateSync } from 'node:zlib';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** A plain colour PNG, so that the repository holds no sample image. */
function png(width, height) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const rows = Buffer.alloc((width * 3 + 1) * height, 0x7f);
  for (let y = 0; y < height; y += 1) rows[y * (width * 3 + 1)] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** A plain colour JPEG, made with the image library Astro uses. */
function jpeg(width, height) {
  const astro = realpathSync(join(ROOT, 'node_modules/astro/package.json'));
  const sharp = createRequire(astro)('sharp');
  return sharp({
    create: { width, height, channels: 3, background: '#7e2936' },
  })
    .jpeg()
    .toBuffer();
}

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="800" height="400" fill="#7e2936"/></svg>\n';

let site;

const post = (fields) =>
  `---\n${Object.entries({
    title: 'A title',
    description: 'A description.',
    pubDate: '2026-03-01',
    ...fields,
  })
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join('\n')}\n---\n\nBody.\n`;

/** Replaces every post and image of the copy, then builds it. */
async function build(posts, images = {}) {
  const blog = join(site, 'src/content/blog');
  await rm(blog, { recursive: true, force: true });
  await rm(join(site, 'dist'), { recursive: true, force: true });
  await rm(join(site, '.astro'), { recursive: true, force: true });
  await rm(join(site, 'node_modules/.astro'), { recursive: true, force: true });
  await mkdir(blog, { recursive: true });
  for (const [id, fields] of Object.entries(posts)) {
    await writeFile(join(blog, `${id}.md`), post(fields));
  }
  for (const [path, data] of Object.entries(images)) {
    await mkdir(join(blog, path, '..'), { recursive: true });
    await writeFile(join(blog, path), data);
  }
  const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' };
  delete env.PREVIEW_ALL;
  delete env.REQUIRE_REAL_CV;
  delete env.GITHUB_WORKFLOW;
  return run(
    process.execPath,
    [join(site, 'node_modules/astro/bin/astro.mjs'), 'build'],
    { cwd: site, env },
  );
}

const output = (path) => readFile(join(site, 'dist', path), 'utf8');
const page = (id) => output(`blog/${id}/index.html`);

/** The content of the meta tag with this property or name. */
const meta = (html, key) =>
  html.match(
    new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`),
  )?.[1];

const headerImage = (html) =>
  html.match(/<img[^>]*class="post-image"[^>]*>/)?.[0];

const attribute = (tag, name) =>
  tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];

/** The AI disclosures of a page: what each button is called and what it opens. */
const aiNotes = (html) =>
  [...html.matchAll(/<details class="ai-note"[^>]*>([\s\S]*?)<\/details>/g)].map(
    ([whole, inner]) => ({
      open: / open[ =>]/.test(whole.slice(0, whole.indexOf('>') + 1)),
      name: inner.match(/<summary aria-label="([^"]*)"/)?.[1],
      text: inner.match(/<p>\s*([^<]*?)\s*<\/p>/)?.[1],
      at: html.indexOf(whole),
    }),
  );
const disclosed = (html) =>
  aiNotes(html).map(({ open, name, text }) => [name, text, open]);

before(async () => {
  site = await mkdtemp(join(tmpdir(), 'site-schema-'));
  for (const path of [
    'src',
    'public',
    'astro.config.mjs',
    'site.config.mjs',
    'tsconfig.json',
    'package.json',
  ]) {
    await cp(join(ROOT, path), join(site, path), { recursive: true });
  }
  // Link the packages one by one, so Astro's cache stays inside the copy.
  await mkdir(join(site, 'node_modules'));
  for (const name of await readdir(join(ROOT, 'node_modules'))) {
    if (name === '.astro' || name === '.vite') continue;
    await symlink(
      join(ROOT, 'node_modules', name),
      join(site, 'node_modules', name),
    );
  }
});

after(async () => {
  await rm(site, { recursive: true, force: true });
});

describe('post front matter in a build', () => {
  let list;

  before(async () => {
    await build(
      {
        plain: { title: 'Plain post' },
        story: {
          title: 'Opowieść',
          description: 'Krótki opis.',
          kind: 'story',
          lang: 'pl',
          image: './story/header.png',
          imageAlt: 'A grey rectangle',
        },
        drawing: { image: './drawing/header.svg', imageAlt: 'A red box' },
        small: { image: './small/header.png', imageAlt: 'A small box' },
        tall: { image: './tall/header.png', imageAlt: 'A tall box' },
        // Each is refused for one reason only.
        banner: { image: './banner/header.png', imageAlt: 'A wide box' },
        poster: { image: './poster/header.svg', imageAlt: 'A large drawing' },
        photo: { image: './photo/header.jpg', imageAlt: 'A photograph' },
      },
      {
        'story/header.png': png(1600, 840),
        'drawing/header.svg': SVG,
        'small/header.png': png(400, 200),
        'tall/header.png': png(1200, 1600),
        'banner/header.png': png(2600, 1000),
        'poster/header.svg': SVG.replaceAll('800', '1600').replaceAll(
          '400',
          '840',
        ),
        'photo/header.jpg': await jpeg(1600, 840),
      },
    );
    list = await output('blog/index.html');
  });

  const listItem = (id) =>
    list
      .match(/<li>[\s\S]*?<\/li>/g)
      .find((item) => item.includes(`class="post-title" href="/blog/${id}/"`));

  test('only a story is labelled, in the listing and on its page', async () => {
    assert.match(listItem('story'), /class="post-kind"[^>]*>\s*Story\s*</);
    assert.doesNotMatch(listItem('plain'), /post-kind/);
    assert.match(await page('story'), /class="post-kind"[^>]*>\s*Story\s*</);
    assert.doesNotMatch(await page('plain'), /post-kind/);
  });

  test('a Polish post is marked Polish, with a Polish date', async () => {
    const html = await page('story');
    assert.match(html, /<html lang="pl"/);
    assert.match(html, />\s*1 marca 2026\s*<\/time>/);
    // The English parts of the page say so.
    assert.match(html, /<header class="site-header[^"]*" lang="en"/);
    assert.match(html, /<footer class="site-footer" lang="en"/);
  });

  test('a post without lang is English', async () => {
    const html = await page('plain');
    assert.match(html, /<html lang="en"/);
    assert.match(html, />\s*1 March 2026\s*<\/time>/);
    assert.doesNotMatch(html, /<header[^>]* lang=/);
  });

  test('only a Polish page names its locale for link previews', async () => {
    assert.equal(meta(await page('story'), 'og:locale'), 'pl_PL');
    assert.equal(meta(await page('plain'), 'og:locale'), undefined);
  });

  test('the listing stays English and marks the Polish text', () => {
    assert.match(list, /<html lang="en"/);
    assert.match(listItem('story'), /<a[^>]*lang="pl"[^>]*>\s*Opowieść/);
    assert.match(listItem('story'), /<p lang="pl">Krótki opis\./);
    assert.doesNotMatch(listItem('plain'), /lang=/);
  });

  test('the feed lists posts of both languages', async () => {
    const feed = await output('blog/rss.xml');
    assert.equal(feed.match(/<item>/g).length, 8);
    assert.match(feed, /<title>Opowieść<\/title>/);
  });

  test('the header image is under the title, sized and responsive', async () => {
    const html = await page('story');
    const image = headerImage(html);
    assert.equal(attribute(image, 'alt'), 'A grey rectangle');
    assert.equal(attribute(image, 'width'), '1280');
    assert.equal(attribute(image, 'height'), '672');
    assert.equal(attribute(image, 'loading'), 'eager');
    assert.match(attribute(image, 'srcset'), /320w.*640w.*960w.*1280w/);
    assert.ok(attribute(image, 'sizes'));
    assert.ok(html.indexOf('<h1') < html.indexOf(image));
    assert.ok(html.indexOf(image) < html.indexOf('class="lede"'));
  });

  test('an SVG header image keeps its own file and size', async () => {
    const image = headerImage(await page('drawing'));
    assert.match(attribute(image, 'src'), /\.svg$/);
    assert.equal(attribute(image, 'width'), '800');
    assert.equal(attribute(image, 'height'), '400');
  });

  test('a post without an image has none', async () => {
    assert.equal(headerImage(await page('plain')), undefined);
  });

  test('every post says on request that it is AI assisted', async () => {
    assert.deepEqual(disclosed(await page('plain')), [
      ['About this article', 'AI assisted', false],
    ]);
  });

  test('a header image also says on request that it is AI generated', async () => {
    const html = await page('drawing');
    assert.deepEqual(disclosed(html), [
      ['About the header image', 'AI generated', false],
      ['About this article', 'AI assisted', false],
    ]);
    // The image disclosure belongs to the picture: between it and the lede.
    const [{ at }] = aiNotes(html);
    assert.ok(html.indexOf(headerImage(html)) < at);
    assert.ok(at < html.indexOf('class="lede"'));
  });

  test('a Polish post discloses in Polish', async () => {
    assert.deepEqual(disclosed(await page('story')), [
      ['O obrazie w nagłówku', 'Wygenerowane przez AI', false],
      ['O tym artykule', 'Napisane z pomocą AI', false],
    ]);
  });

  test('the disclosures stay out of the listing and the feed', async () => {
    assert.deepEqual(aiNotes(list), []);
    assert.doesNotMatch(await output('blog/rss.xml'), /ai-note|AI assisted/);
  });

  test('a large, wide raster image becomes the social preview', async () => {
    const html = await page('story');
    const url = new URL(meta(html, 'og:image'));
    assert.match(url.pathname, /^\/_astro\/.*\.png$/);
    await access(join(site, 'dist', url.pathname));
    const file = await readFile(join(site, 'dist', url.pathname));
    assert.deepEqual(
      [file.readUInt32BE(16), file.readUInt32BE(20)],
      [1200, 630],
    );
    assert.equal(meta(html, 'og:image:width'), '1200');
    assert.equal(meta(html, 'og:image:height'), '630');
    assert.equal(meta(html, 'og:image:alt'), 'A grey rectangle');
    assert.equal(meta(html, 'twitter:image'), url.href);
    assert.equal(meta(html, 'twitter:image:alt'), 'A grey rectangle');
  });

  test('a JPEG header stays a JPEG as the social preview', async () => {
    const url = new URL(meta(await page('photo'), 'og:image'));
    assert.match(url.pathname, /^\/_astro\/.*\.jpg$/);
    const file = await readFile(join(site, 'dist', url.pathname));
    assert.deepEqual([...file.subarray(0, 2)], [0xff, 0xd8]);
  });

  test('SVG, small, tall and very wide images keep the default card', async () => {
    const card = meta(await page('plain'), 'og:image');
    assert.match(card, /\/img\/og-default\./);
    for (const id of ['drawing', 'small', 'tall', 'banner', 'poster']) {
      assert.equal(meta(await page(id), 'og:image'), card, id);
    }
  });
});

describe('front matter that fails the build', () => {
  const image = { 'bad/header.png': png(40, 20) };
  const cases = {
    'an image without imageAlt': [{ image: './bad/header.png' }, /imageAlt/],
    'a blank imageAlt': [
      { image: './bad/header.png', imageAlt: '  ' },
      /imageAlt/,
    ],
    'imageAlt without an image': [{ imageAlt: 'Forgotten picture' }, /image/],
    'an empty image value': [{ image: '' }, /image:/],
    'an empty image value with imageAlt': [
      { image: '', imageAlt: 'Nothing' },
      /image:/,
    ],
    'an image key with no value': [{ image: null }, /image:/],
    'an image file that is missing': [
      { image: './bad/missing.png', imageAlt: 'Nothing' },
      /missing\.png/,
    ],
    'an unknown kind': [{ kind: 'poem' }, /kind/],
    'an unknown lang': [{ lang: 'de' }, /lang/],
    'a misspelled key': [{ Kind: 'story' }, /Kind/],
  };

  for (const [name, [fields, reason]] of Object.entries(cases)) {
    test(name, async () => {
      await assert.rejects(build({ bad: fields }, image), (error) => {
        // CI colours the message, which would split the field name from its colon.
        const log = stripVTControlCharacters(`${error.stdout}${error.stderr}`);
        assert.match(log, reason);
        return true;
      });
    });
  }
});
