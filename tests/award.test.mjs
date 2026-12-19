// npm test: which year the ceremony is for, and which prizes come out of the envelopes
import test from 'node:test';
import assert from 'node:assert/strict';
import { showYear, pickWins } from '../js/core.js';

test('January and February still hand out last year\'s prizes', () => {
  assert.equal(showYear('2026-12-20'), 2026); assert.equal(showYear('2027-01-03'), 2026); assert.equal(showYear('2027-02-28'), 2026); assert.equal(showYear('2027-03-01'), 2027);
});
test('at most three prizes, never the same one twice, and only for things I owned up to', () => {
  for (const r of [0, .3, .5, .99]) { const w = pickWins([1, 4, 7, 9, 11], () => r); assert.equal(w.length, 3); assert.equal(new Set(w).size, 3); assert.ok(w.every(i => [1, 4, 7, 9, 11].includes(i))); }
  assert.deepEqual(pickWins([5], () => .5), [5]); assert.deepEqual(pickWins([], () => .5), []);
});
test('picking prizes leaves my answers alone', () => { const a = [1, 2, 3, 4]; pickWins(a, () => .7); assert.deepEqual(a, [1, 2, 3, 4]); });
