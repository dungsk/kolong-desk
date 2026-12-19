// npm test: three days at a time. A pad is three pages; a missed day starts a new pad but never takes a page back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { padAt, tearPage, newThing, PAD, YEAR_SETS, weekNews } from '../js/core.js';
import { stories } from '../js/texts.js';
const NEW = { what: '', days: [], last: '', torn: 0, sets: [] }, run = (s, ...days) => days.reduce((a, d) => tearPage(a, d).s, s);
test('three pages in a row fill one pad, and the next pad starts the day after', () => {
  let s = newThing(NEW, '물 한 잔'); assert.deepEqual(padAt(s, '2026-12-30'), { n: 0, page: 1, done: false, lost: 0 });
  s = run(s, '2026-12-30', '2026-12-31'); assert.deepEqual(padAt(s, '2026-12-31'), { n: 2, page: 3, done: true, lost: 0 });
  const r = tearPage(s, '2027-01-01'); assert.equal(r.full, true); assert.deepEqual(r.s.sets, [['물 한 잔', '2027-01-01']]); assert.equal(r.s.torn, 3);
  assert.deepEqual(padAt(r.s, '2027-01-01'), { n: 0, page: 1, done: true, lost: 0 }); assert.deepEqual(padAt(r.s, '2027-01-02'), { n: 0, page: 1, done: false, lost: 0 });
});
test('one page a day, however often I pull', () => { const s = run(newThing(NEW, 'a'), '2026-12-20'), r = tearPage(s, '2026-12-20'); assert.equal(r.torn, false); assert.equal(r.s, s); });
test('a missed day opens a new pad and keeps every page I tore', () => {
  const s = run(newThing(NEW, 'a'), '2026-12-20', '2026-12-21'); assert.deepEqual(padAt(s, '2026-12-23'), { n: 0, page: 1, done: false, lost: 2 });
  const r = tearPage(s, '2026-12-23').s; assert.deepEqual([r.days, r.torn], [['2026-12-23'], 3]); assert.equal(padAt(r, '2026-12-23').lost, 0);
});
test('a new thing can start today, finished pads stay', () => {
  const s = newThing(run(newThing(NEW, 'a'), '2026-12-18', '2026-12-19', '2026-12-20'), 'b'); assert.equal(padAt(s, '2026-12-20').done, false); assert.equal(s.sets.length, 1); assert.equal(s.torn, 3);
  const mid = run(newThing(NEW, 'a'), '2026-12-20'); assert.equal(newThing(mid, 'a'), mid, 'the same thing again changes nothing'); assert.deepEqual(newThing(mid, 'b').days, []);
});
test('122 pads are a year', () => assert.ok(PAD * YEAR_SETS >= 365 && PAD * (YEAR_SETS - 1) < 365));
test('the weekly paper counts the pages', () => { const f = weekNews({ bones: { paid: ['three:2026-12-14', 'three:2026-12-15', 'three:2026-12-07'] } }, '2026-12-14'); assert.equal(f.three, 2); assert.match(stories(f)[0].head, /2장/); });
