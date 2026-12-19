// 지식 탑: which book lies where, how tall the pile is, what it has outgrown
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { towerOf, standsAs, TALL } from '../js/core.js';
const book = (key, doneAt, line, due = '') => ({ key, title: key, state: 'done', line, doneAt, due, updated: 1 });
test('finished lines only, the newest on top, longer lines thicker up to a limit', () => {
  const t = towerOf([book('a', '2026-12-01', '다섯글자야'), { key: 'todo', state: 'todo', line: '' }, book('b', '2026-12-03', '가'.repeat(30)), book('c', '2026-12-02', '가'.repeat(900))], '2026-12-20');
  assert.deepEqual(t.books.map(b => [b.key, b.mm]), [['b', 18], ['c', 32], ['a', 9]]); assert.equal(t.cm, 5.9);
});
test('a book sticks out from the day it is due until it is remembered', () => {
  const l = [book('a', '2026-12-01', '기억할 한 줄', '2026-12-04')];
  assert.equal(towerOf(l, '2026-12-03').due, 0); assert.equal(towerOf(l, '2026-12-04').due, 1); assert.equal(towerOf([{ ...l[0], due: '' }], '2026-12-30').due, 0);
});
test('always something to outgrow next, until the last one', () => {
  assert.deepEqual(standsAs(0), { over: '', next: '붕어빵 한 마리', left: 3 }); assert.deepEqual(standsAs(11), { over: '두루마리 휴지', next: '라면 냄비', left: 12 }); assert.deepEqual(standsAs(2000), { over: '전봇대', next: '', left: 0 });
  assert.ok(TALL.every((x, i) => !i || x[0] > TALL[i - 1][0]));
});
