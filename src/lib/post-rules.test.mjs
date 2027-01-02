import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertWrittenDates, titleFits } from './post-rules.mjs';

const post = (line) => `---\ntitle: x\n${line}\n---\n\nBody.\n`;
/** What the YAML parser hands over for the same line. */
const midnight = (day) => new Date(`${day}T00:00:00Z`);

for (const [line, data] of [
  ['pubDate: 2026-06-01', midnight('2026-06-01')],
  ['pubDate: "2026-06-01"', '2026-06-01'],
  ["pubDate: '2028-02-29' # leap day", '2028-02-29'],
]) {
  test(`accepts ${line}`, () => {
    assertWrittenDates(post(line), { pubDate: data });
  });
}

for (const [line, data] of [
  ['pubDate:', null],
  ['pubDate: true', true],
  ['pubDate: 1700000000', 1700000000],
  ['pubDate: 01/06/2027', '01/06/2027'],
  ['pubDate: 1.06.2027', '1.06.2027'],
  ['pubDate: 2026-6-1', midnight('2026-06-01')],
  ['pubDate: 2026-06-31', midnight('2026-07-01')],
  ['pubDate: "2026-06-31"', '2026-06-31'],
  ['pubDate: 2027-02-29', midnight('2027-03-01')],
  ['pubDate: 2026-06-01T10:00:00+02:00', midnight('2026-06-01')],
  ['"pubDate": 2026-06-31', midnight('2026-07-01')],
]) {
  test(`rejects ${line}`, () => {
    assert.throws(
      () => assertWrittenDates(post(line), { pubDate: data }),
      /pubDate.*YYYY-MM-DD/,
    );
  });
}

test('updatedDate follows the same rule', () => {
  const raw = post('pubDate: 2026-06-01\nupdatedDate: 2026-06-31');
  assert.throws(
    () =>
      assertWrittenDates(raw, {
        pubDate: midnight('2026-06-01'),
        updatedDate: midnight('2026-07-01'),
      }),
    /updatedDate/,
  );
});

test('a post without updatedDate needs none', () => {
  assertWrittenDates(post('pubDate: 2026-06-01'), {
    pubDate: midnight('2026-06-01'),
  });
});

test('a title fits when the page title stays within 70 characters', () => {
  assert.equal(titleFits('a'.repeat(54)), true);
  assert.equal(titleFits('a'.repeat(55)), false);
  assert.equal(titleFits('ę'.repeat(54)), true);
});

test('escaped characters count at their escaped length', () => {
  for (const [character, length] of Object.entries({
    '&': 5,
    '<': 4,
    '>': 4,
    '"': 6,
    "'": 5,
  })) {
    const fits = 'a'.repeat(54 - length) + character;
    assert.equal(titleFits(fits), true, character);
    assert.equal(titleFits(`a${fits}`), false, character);
  }
});
