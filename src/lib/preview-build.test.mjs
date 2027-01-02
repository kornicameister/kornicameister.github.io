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

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const day = (offset) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const FIXTURES = [
  { id: 'published', pubDate: day(-1), draft: false },
  { id: 'scheduled', pubDate: day(2), draft: false },
  { id: 'unfinished', pubDate: day(-1), draft: true },
];

let site;

async function build(env = {}) {
  const clean = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' };
  delete clean.PREVIEW_ALL;
  delete clean.REQUIRE_REAL_CV;
  delete clean.GITHUB_WORKFLOW;
  await rm(join(site, 'dist'), { recursive: true, force: true });
  return run(
    process.execPath,
    [join(site, 'node_modules/astro/bin/astro.mjs'), 'build'],
    { cwd: site, env: { ...clean, ...env } },
  );
}

const output = (path) => readFile(join(site, 'dist', path), 'utf8');

/** Which fixtures show up in each place that lists or renders posts. */
async function published() {
  const pages = await readdir(join(site, 'dist/blog'));
  const index = await output('blog/index.html');
  const rss = await output('blog/rss.xml');
  const sitemap = await output('sitemap.xml');
  const ids = FIXTURES.map(({ id }) => id);
  const linked = (text, pattern) => ids.filter((id) => pattern(id).test(text));
  return {
    pages: ids.filter((id) => pages.includes(id)),
    list: linked(
      index,
      (id) => new RegExp(`class="post-title" href="/blog/${id}/"`),
    ),
    nodes: linked(
      index.replace(/<ul class="post-list"[\s\S]*?<\/ul>/, ''),
      (id) => new RegExp(`href="/blog/${id}/"`),
    ),
    rss: linked(rss, (id) => new RegExp(`/blog/${id}/</link>`)),
    sitemap: linked(sitemap, (id) => new RegExp(`/blog/${id}/</loc>`)),
  };
}

const everywhere = (ids) => ({
  pages: ids,
  list: ids,
  nodes: ids,
  rss: ids,
  sitemap: ids,
});

describe('site build', () => {
  before(async () => {
    site = await mkdtemp(join(tmpdir(), 'site-preview-'));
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
    const blog = join(site, 'src/content/blog');
    await rm(blog, { recursive: true, force: true });
    await mkdir(blog, { recursive: true });
    for (const { id, pubDate, draft } of FIXTURES) {
      await writeFile(
        join(blog, `${id}.md`),
        `---\ntitle: ${id}\ndescription: Synthetic fixture.\npubDate: ${pubDate}\ndraft: ${draft}\n---\n\nBody.\n`,
      );
    }
  });

  after(() => rm(site, { recursive: true, force: true }));

  test('leaves out drafts and future-dated posts by default', async () => {
    await build();

    assert.deepEqual(await published(), everywhere(['published']));
  });

  test('includes every post with PREVIEW_ALL=1', async () => {
    await build({ PREVIEW_ALL: '1' });

    assert.deepEqual(
      await published(),
      everywhere(['published', 'scheduled', 'unfinished']),
    );
  });

  test('ignores PREVIEW_ALL from .env files', async () => {
    const files = ['.env', '.env.production'].map((name) => join(site, name));
    for (const file of files) await writeFile(file, 'PREVIEW_ALL=1\n');
    try {
      await build();

      assert.deepEqual(await published(), everywhere(['published']));
    } finally {
      for (const file of files) await rm(file);
    }
  });

  test('fails on a misspelled front matter key', async () => {
    const file = join(site, 'src/content/blog/typo.md');
    await writeFile(
      file,
      `---\ntitle: typo\ndescription: x\npubDate: ${day(-1)}\nDraft: true\n---\n`,
    );
    try {
      await assert.rejects(build(), ({ stdout, stderr }) =>
        /Draft/.test(stdout + stderr),
      );
    } finally {
      await rm(file);
    }
  });

  test('fails a deploy build that has the override', async () => {
    await assert.rejects(
      build({ PREVIEW_ALL: '1', REQUIRE_REAL_CV: '1' }),
      ({ stdout, stderr }) =>
        /PREVIEW_ALL must not be set in a deploy build/.test(stdout + stderr),
    );
  });
});
