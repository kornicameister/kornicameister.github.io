import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Without these, a merged or scheduled post does not reach the site, and nothing else fails.
test('the deploy workflow starts on a push to master, daily and by hand', async () => {
  const workflow = await readFile(
    new URL('../../.github/workflows/deploy.yml', import.meta.url),
    'utf8',
  );
  const triggers = workflow.match(/^on:\n((?:[ \t].*\n|\n)+)/m)[1];

  assert.match(triggers, /^ {2}push:\n {4}branches: \[master\]$/m);
  assert.match(triggers, /^ {2}schedule:\n(?: {4}#.*\n)* {4}- cron: /m);
  assert.match(triggers, /^ {2}workflow_dispatch:$/m);
});
