import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCv } from './cv-shape.mjs';

const load = () =>
  JSON.parse(readFileSync(new URL('../data/cv.json', import.meta.url), 'utf8'));

test('the committed cv.json has the expected shape', () => {
  assert.doesNotThrow(() => validateCv(load()));
});

// Each case breaks one thing in an otherwise valid document and names what the error must point at.
const broken = [
  ['a missing quote', (cv) => delete cv.quote, 'cv.quote'],
  ['a missing basic block', (cv) => delete cv.basic, 'basic'],
  ['an empty last name', (cv) => (cv.basic.lastName = ' '), 'basic.lastName'],
  [
    'experience that is not an array',
    (cv) => (cv.experience = {}),
    'cv.experience',
  ],
  ['an empty skill list', (cv) => (cv.skill = []), 'skill'],
  [
    'a job without tasks',
    (cv) => delete cv.experience[0].tasks,
    'experience[0].tasks',
  ],
  [
    'a job start of the wrong type',
    (cv) => (cv.experience[0].start = null),
    'experience[0].start',
  ],
  [
    'task entries that are not strings',
    (cv) => (cv.experience[0].tasks[0].entries = [1]),
    'entries',
  ],
  [
    'a certification without a code',
    (cv) => delete cv.cert[0].code,
    'cert[0].code',
  ],
  [
    'a skill group without skills',
    (cv) => (cv.skill[0].subskill = 'x'),
    'skill[0].subskill',
  ],
  [
    'an education entry without a school',
    (cv) => delete cv.education[0].school,
    'education[0].school',
  ],
];

for (const [name, mutate, path] of broken) {
  test(`rejects ${name}`, () => {
    const cv = load();
    mutate(cv);
    assert.throws(
      () => validateCv(cv),
      (error) => error.message.includes(path),
    );
  });
}

test('rejects a document that is not an object', () => {
  assert.throws(() => validateCv([]), /the document/);
});
