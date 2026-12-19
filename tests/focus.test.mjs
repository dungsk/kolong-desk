// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dolls, focusAt, backLine, addFocus, focusWeek } from '../js/core.js';

const MIN = 60000, run = { start: 0, total: 25 * MIN, paused: 0, pausedAt: 0, away: 0, awayAt: 0 };
test('a whole 25 minutes makes 150 dolls', () => {
  const t = focusAt(run, 25 * MIN); assert.deepEqual(t, { left: 0, worked: 1500, total: 1500 }); assert.equal(dolls(t.worked), 150);
  assert.deepEqual(focusAt(run, 99 * MIN), t); // coming back long after the end adds nothing
});
test('away: the clock runs on, the work does not', () => {
  assert.deepEqual(focusAt({ ...run, awayAt: 5 * MIN }, 8 * MIN), { left: 1020, worked: 300, total: 1500 });
  assert.deepEqual(focusAt({ ...run, away: 3 * MIN }, 10 * MIN), { left: 900, worked: 420, total: 1500 });
  assert.equal(focusAt({ ...run, awayAt: 20 * MIN }, 60 * MIN).worked, 1200); // gone past the end
});
test('a pause stops both', () => {
  assert.deepEqual(focusAt({ ...run, pausedAt: 5 * MIN }, 30 * MIN), { left: 1200, worked: 300, total: 1500 });
  assert.deepEqual(focusAt({ ...run, paused: 10 * MIN }, 16 * MIN), { left: 1140, worked: 360, total: 1500 });
});
test('what Korong says when I come back', () => {
  assert.match(backLine(20), /^20초/); assert.match(backLine(150), /^2분/); assert.match(backLine(1300), /^21분이나/);
});
test('the log adds up by day, and old days fold into one number so the doll count never shrinks', () => {
  let log = addFocus({}, '2026-12-20', { min: 25, dolls: 150, whole: true }); log = addFocus(log, '2026-12-20', { min: 4, dolls: 24, whole: false });
  assert.deepEqual(log, { '2026-12-20': { min: 29, dolls: 174, n: 1 } });
  for (let i = 1; i <= 70; i++) log = addFocus(log, new Date(Date.UTC(2027, 0, i)).toISOString().slice(0, 10), { min: 1, dolls: 6, whole: false });
  assert.equal(Object.keys(log).length, 61); assert.equal(focusWeek(log, '2027-01-03').made, 174 + 420);
});
test('the week starts on Monday', () => {
  const w = focusWeek({ '2026-12-20': { min: 25, dolls: 150, n: 1 }, '2026-12-21': { min: 9, dolls: 1, n: 0 } }, '2026-12-20');
  assert.equal(w.days[0].day, '2026-12-14'); assert.equal(w.days[6].min, 25); assert.equal(w.min, 25);
});
