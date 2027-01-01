import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  announcement,
  indexFromHash,
  isJourneyKey,
  stepIndex,
} from './journey.ts';

const IDS = ['human', 'code', 'proud', 'focus', 'blog', 'contact'];

test('a fragment names its section, anything else is -1', () => {
  assert.equal(indexFromHash('#human', IDS), 0);
  assert.equal(indexFromHash('#contact', IDS), 5);
  assert.equal(indexFromHash('', IDS), -1);
  assert.equal(indexFromHash('#top', IDS), -1);
  assert.equal(indexFromHash('#%E0%A4%A', IDS), -1);
});

test('arrows step by one and stop at both ends', () => {
  assert.equal(stepIndex(2, 'ArrowRight', 6), 3);
  assert.equal(stepIndex(2, 'ArrowLeft', 6), 1);
  assert.equal(stepIndex(0, 'ArrowLeft', 6), 0);
  assert.equal(stepIndex(5, 'ArrowRight', 6), 5);
});

test('Home and End jump to the first and the last section', () => {
  assert.equal(stepIndex(3, 'Home', 6), 0);
  assert.equal(stepIndex(3, 'End', 6), 5);
});

test('only the four journey keys are taken from the page', () => {
  for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End'])
    assert.equal(isJourneyKey(key), true);
  for (const key of ['ArrowUp', 'ArrowDown', 'Tab', 'PageDown', ' '])
    assert.equal(isJourneyKey(key), false);
});

test('the announcement names the section and its place', () => {
  assert.equal(announcement('Code', 1, 6), 'Code, section 2 of 6');
});
