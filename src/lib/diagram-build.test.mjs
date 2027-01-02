// Builds a throwaway copy of the site with synthetic posts and reads the output.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import {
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
import { promisify } from 'node:util';
import { drawingId } from './diagram-id.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

let site;

/** Replaces every post of the copy, then builds it. */
async function build(posts) {
  const blog = join(site, 'src/content/blog');
  for (const path of [blog, 'dist', '.astro', 'node_modules/.astro']) {
    await rm(path === blog ? blog : join(site, path), {
      recursive: true,
      force: true,
    });
  }
  await mkdir(blog, { recursive: true });
  for (const [id, body] of Object.entries(posts)) {
    await writeFile(
      join(blog, `${id}.md`),
      `---\ntitle: ${id}\ndescription: Synthetic fixture.\npubDate: 2026-03-01\n---\n\n${body}\n`,
    );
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

/** The page's scripts, inline or from a file, as text. */
async function scripts(path) {
  const html = await output(path);
  const tags = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  return Promise.all(
    tags.map(([, attributes, inline]) => {
      const src = attributes.match(/ src="\/([^"]+)"/)?.[1];
      return src ? output(src) : inline;
    }),
  );
}

before(async () => {
  site = await mkdtemp(join(tmpdir(), 'site-diagram-'));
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

after(() => rm(site, { recursive: true, force: true }));

describe('a post with a diagram', () => {
  before(() =>
    build({
      drawn:
        '```mermaid alt="The browser asks the server"\nflowchart LR\n  Browser-->Server\n```',
      plain: '```js\nconst a = 1;\n```',
      // Headings written to look like the ids a drawing could take.
      headings: [
        'Diagram 1',
        'diagram-1',
        '\\_\\_mermaid-1',
        drawingId(1),
        `d${drawingId(1)}`,
        `i${drawingId(1)}`,
      ]
        .map((heading) => `## ${heading}`)
        .join('\n\n'),
    }),
  );

  test('has the text alternative readable and the source kept for the renderer', async () => {
    const html = await output('blog/drawn/index.html');

    const [figure] = html.match(/<figure class="diagram">[\s\S]*?<\/figure>/);
    assert.equal(
      figure,
      '<figure class="diagram"><p class="diagram-alt">The browser asks the server</p>' +
        '<pre class="diagram-source" hidden>flowchart LR\n  Browser--&gt;Server\n</pre></figure>',
    );
  });

  test('loads the library only by a dynamic import', async () => {
    const code = (await scripts('blog/drawn/index.html')).join('\n');

    assert.match(code, /figure\.diagram/);
    assert.match(code, /import\(/);
    // Tree-shaken away if the page stops calling the loader.
    assert.match(code, /IntersectionObserver/);
    assert.ok(code.length < 5000, `post scripts are ${code.length} bytes`);
  });

  test('other pages do not carry the loader', async () => {
    for (const path of ['index.html', 'me/index.html', 'blog/index.html']) {
      const code = (await scripts(path)).join('\n');
      assert.doesNotMatch(code, /figure\.diagram/, path);
    }
  });

  // A print does not wait for a redraw, so a drawing made for the dark page is inverted on paper.
  test('dark drawings are turned light for print', async () => {
    const html = await output('blog/drawn/index.html');
    const sheets = [
      ...html.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g),
    ];
    const css = (
      await Promise.all(sheets.map(([, path]) => output(path)))
    ).join('');
    // Everything from a print block on, up to the next media query.
    const print = css
      .split('@media print')
      .slice(1)
      .map((block) => block.split('@media')[0]);

    assert.ok(
      print.some((block) =>
        /\.diagram-canvas\[data-scheme=.?dark.?\] svg\{filter:invert\(/.test(
          block,
        ),
      ),
    );
  });

  // Mermaid removes any element that has the id it is about to draw with, or that id after "d" or "i".
  test('no heading can take the id of a drawing', async () => {
    const html = await output('blog/headings/index.html');
    const ids = [...html.matchAll(/<h2 id="([^"]*)"/g)].map(([, id]) => id);

    assert.equal(ids.length, 6);
    for (const taken of [
      drawingId(1),
      `d${drawingId(1)}`,
      `i${drawingId(1)}`,
    ]) {
      assert.ok(!ids.includes(taken), `a heading has the id ${taken}`);
    }
  });

  test('other code blocks are still highlighted', async () => {
    assert.match(
      await output('blog/plain/index.html'),
      /<pre class="[^"]*code-block/,
    );
  });
});

describe('a diagram without a text alternative', () => {
  test('fails the build', async () => {
    await assert.rejects(
      build({ bare: '```mermaid\nflowchart LR\n  A-->B\n```' }),
      (error) => {
        assert.match(`${error.stdout}${error.stderr}`, /alt="/);
        return true;
      },
    );
  });
});
