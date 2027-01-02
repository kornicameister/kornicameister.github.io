// Builds a throwaway copy of the site with synthetic posts: the front matter rules that need a build.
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

let site;

/** Replaces every post of the copy with one, then builds it. */
async function build(fields) {
  const blog = join(site, 'src/content/blog');
  for (const path of [
    blog,
    join(site, 'dist'),
    join(site, '.astro'),
    join(site, 'node_modules/.astro'),
  ]) {
    await rm(path, { recursive: true, force: true });
  }
  await mkdir(blog, { recursive: true });
  await writeFile(
    join(blog, 'post.md'),
    `---\ndescription: x\n${fields}\n---\n\nBody.\n`,
  );
  const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NO_COLOR: '1' };
  delete env.PREVIEW_ALL;
  delete env.REQUIRE_REAL_CV;
  delete env.GITHUB_WORKFLOW;
  return run(
    process.execPath,
    [join(site, 'node_modules/astro/bin/astro.mjs'), 'build'],
    { cwd: site, env },
  );
}

const rejectsWith = (fields, reason) =>
  assert.rejects(build(fields), (error) => {
    assert.match(`${error.stdout}${error.stderr}`, reason);
    return true;
  });

before(async () => {
  site = await mkdtemp(join(tmpdir(), 'site-rules-'));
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

describe('dates that fail the build', () => {
  for (const line of [
    'pubDate:',
    'pubDate: true',
    'pubDate: 01/06/2027',
    'pubDate: 2026-06-31',
  ]) {
    test(line, () => rejectsWith(`title: t\n${line}`, /pubDate.*YYYY-MM-DD/));
  }

  test('updatedDate: 2026-06-31', () =>
    rejectsWith(
      'title: t\npubDate: 2026-06-01\nupdatedDate: 2026-06-31',
      /updatedDate.*YYYY-MM-DD/,
    ));
});

describe('the title', () => {
  test('of 54 characters builds into a page title of 70', async () => {
    // 38 plain characters, then " (6 when escaped), & (5) and ' (5): 54 in all.
    const title = JSON.stringify(`${'a'.repeat(38)}"&'`);
    await build(`title: ${title}\npubDate: 2026-06-01`);
    const html = await readFile(
      join(site, 'dist/blog/post/index.html'),
      'utf8',
    );

    assert.equal(html.match(/<title>(.*?)<\/title>/)[1].length, 70);
  });

  test('that is too long fails with the reason', () =>
    rejectsWith(
      `title: ${'a'.repeat(55)}\npubDate: 2026-06-01`,
      /title is too long/,
    ));
});
