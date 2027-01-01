import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvDownloadName, toBuiltAt } from './cv-download.mjs';

test('the saved name is CV.<colon-free ISO timestamp>.pdf', () => {
  assert.equal(
    cvDownloadName('2027-01-01T10:16:43Z'),
    'CV.2027-01-01T10-16-43Z.pdf',
  );
});

test('a saved name never holds a colon', () => {
  assert.doesNotMatch(cvDownloadName('2027-12-31T23:59:59Z'), /:/);
});

const invalid = [
  ['a missing value', undefined],
  ['an empty string', ''],
  ['a date without time', '2027-01-01'],
  ['a time zone offset instead of Z', '2027-01-01T10:16:43+01:00'],
  ['milliseconds', '2027-01-01T10:16:43.000Z'],
  ['a path-like value', '../2027-01-01T10:16:43Z'],
  ['a number', 1798798603],
];
for (const [label, value] of invalid) {
  test(`cvDownloadName rejects ${label}`, () => {
    assert.throws(() => cvDownloadName(value), /builtAt/);
  });
}

test('toBuiltAt turns an API timestamp into whole-second UTC', () => {
  assert.equal(toBuiltAt('2027-01-01T00:35:56Z'), '2027-01-01T00:35:56Z');
  assert.equal(
    toBuiltAt('2027-01-01T01:35:56.789+01:00'),
    '2027-01-01T00:35:56Z',
  );
});

test('toBuiltAt rejects a value that is not a date', () => {
  assert.throws(() => toBuiltAt('yesterday'), /builtAt/);
  assert.throws(() => toBuiltAt(undefined), /builtAt/);
});
