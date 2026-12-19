// npm test: the weekly paper. It counts what the other apps wrote down, and never prints what I wrote.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekNews, firstWeek } from '../js/core.js';
import { stories, ads, sky } from '../js/texts.js';

const MON = '2026-12-14', at = d => new Date(2026, 11, d, 12).getTime();
const DATA = {
  bones: { paid: ['study:2026-12-14:1', 'study:2026-12-14:2', 'study:2026-12-16:r1', 'diary:2026-12-16', 'diary:2026-12-13', 'walk:2026-12-18:h1', 'walk-all:2026-12-18', 'med:2026-12-19:9', 'arcade:2026-12-20:1', 'saju:2026-12-20', 'diary-streak:2026-12-16', 'sasang:first'], pending: [{ id: 'diary:2026-12-20', n: 50 }, { id: 'arcade:2026-12-21:1', n: 5 }, null] },
  focus: { '2026-12-15': { min: 50, dolls: 300, n: 2 }, '2026-12-20': { min: 10, dolls: 60, n: 1 }, '2026-12-07': { min: 99, dolls: 594, n: 4 }, before: 1000 },
  games: { '2026-12-14': 300, '2026-12-20': 120, '2026-12-21': 300 },
  court: [{ what: '비밀', why: 'tired', min: 25, at: at(19), done: at(20) }, { what: '비밀', why: 'tired', min: 10, at: at(18), done: at(20) }, { what: '또 비밀', why: 'just', min: 10, at: at(20), done: 0 }, { what: '옛날', why: 'just', min: 10, at: at(2), done: 0 }],
};
test('one week is counted from Monday to Sunday, across every app', () => {
  const f = weekNews(DATA, MON);
  assert.deepEqual([f.study, f.review, f.diary, f.walk, f.med, f.jobs], [2, 1, 2, 1, 1, 1]);
  assert.deepEqual([f.min, f.dolls, f.won], [60, 360, 420]); assert.deepEqual([f.trials, f.freed, f.wanted], [3, 2, 1], 'two cases about one thing are freed together, an older one is not this week');
  assert.deepEqual(f.days, [true, true, true, false, true, true, true]); assert.equal(f.from, MON); assert.equal(f.to, '2026-12-20');
});
test('the first issue is the first week anything was written down', () => {
  assert.equal(firstWeek(DATA, '2026-12-20'), '2026-11-30'); assert.equal(firstWeek({}, '2026-12-20'), MON);
});
test('a broken or empty store still makes a paper', () => {
  for (const d of [{}, { bones: null, focus: [], games: 3, court: 'x' }, { bones: { paid: 'x' }, court: [null, {}] }]) { const f = weekNews(d, MON); assert.equal(f.study + f.min + f.won + f.trials, 0); assert.equal(stories(f).length, 1); }
});
test('every story is finished, and none of them repeats what I wrote', () => {
  const f = weekNews(DATA, MON), some = n => ({ ...f, study: n, review: n, diary: Math.min(7, n), walk: n, med: n, jobs: n, min: n * 13, dolls: n * 78, won: n * 60, freed: n, wanted: n });
  for (const x of [f, ...[1, 3, 7, 21].map(some)]) for (const s of [...stories(x), ...ads(x)]) { const t = Object.values(s).join(' '); assert.ok(!/undefined|NaN|비밀|\b0(개|분|번|건|원)/.test(t), t); assert.ok(s.head, t); }
  assert.ok(stories(some(21)).length >= 7); assert.ok(sky(0) && sky(4) && sky(7)); assert.notEqual(sky(0), sky(7));
  assert.ok(ads({ ...f, min: 0 }).some(a => a.url === 'focus.html'), 'what I did not do this week is advertised');
});
