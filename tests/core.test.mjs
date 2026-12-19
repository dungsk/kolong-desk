// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as C from '../js/core.js';
import { COURSE, PEOPLE, TRACKS } from '../js/learn-data.js';
import { LESSONS, PLAYS } from '../js/lessons.js';
import { existsSync, readFileSync } from 'node:fs';

const T = '2026-12-19';
const todo = (n, o = {}) => ({ key: 'k' + n, order: n, state: 'todo', updated: n, ...o });

test('ten to watch, the rest waits instead of being refused', () => {
  const l = C.studyLists(Array.from({ length: 13 }, (_, i) => todo(i)), T);
  assert.equal(l.watch.length, 10); assert.equal(l.later.length, 3);
  assert.equal(l.later[0].key, 'k10');
  const items = [todo(1), todo(2), todo(3)];
  const front = { ...items[2], order: C.frontOrder(items) };
  assert.equal(C.studyLists([items[0], items[1], front], T).watch[0].key, 'k3');
  assert.ok(C.backOrder(items) > 3); assert.equal(C.backOrder([]), 1);
});

test('a line finishes an item and it comes back 3 days later, across a month end', () => {
  const d = C.finish(todo(1, { draft: 'x' }), '  한 줄 정리다 ', '2026-12-30');
  assert.deepEqual([d.state, d.line, d.draft, d.due], ['done', '한 줄 정리다', '', '2027-01-02']);
  assert.equal(C.studyLists([d], '2027-01-01').due.length, 0);
  assert.equal(C.studyLists([d], '2027-01-02').due.length, 1);
  assert.equal(C.studyLists([d], '2027-02-01').due.length, 1);
  assert.equal(C.studyLists([C.review(d, true, '2027-01-02')], '2027-03-01').due.length, 0);
  assert.equal(C.review(d, false, '2027-01-02').due, '2027-01-05');
  assert.equal(C.lineOk('   짧다  '), false); assert.equal(C.lineOk('이제 충분'), true);
});

test('a question kept on another page comes back as a question 3 days later', () => {
  const card = { key: 'money:flat', title: '제목', q: '왜?', a: '그래서', url: 'https://x.kr/flat.html', at: T };
  const i = C.takeCard(undefined, card, 5);
  assert.deepEqual([i.state, i.q, i.line, i.url, i.doneAt, i.due, i.order], ['done', '왜?', '그래서', 'https://x.kr/flat.html', T, '2026-12-22', 5]);
  assert.equal(C.takeCard(i, card, 5), null); // the same one again changes nothing
  const known = C.review({ ...i, key: card.key }, true, '2026-12-22');
  assert.equal(C.takeCard(known, card, 5), null);
  assert.equal(C.takeCard(known, { ...card, at: '2026-12-25' }, 9).due, '2026-12-28'); // asked for again later
  assert.equal(C.takeCard(known, { ...card, at: '2026-12-25' }, 9).order, 5);
});
test('a broken or unsafe card is dropped', () => {
  const card = { key: 'money:flat', title: '제목', q: '왜?', a: '그래서', url: '', at: T };
  for (const bad of [null, 'x', { ...card, key: '' }, { ...card, q: 3 }, { ...card, a: '' }, { ...card, at: 'soon' }]) assert.equal(C.takeCard(undefined, bad, 1), null);
  assert.equal(C.takeCard(undefined, { ...card, url: 'javascript:alert(1)' }, 1).url, '');
});
test('today: the first lesson whose question is not in the box yet', () => {
  const L = [{ id: 'a' }, { id: 'b' }];
  assert.deepEqual(C.nextLesson(L, []), { lesson: L[0], solved: 0 });
  assert.deepEqual(C.nextLesson(L, [{ key: 'money:a' }, { key: 'yt:1' }]), { lesson: L[1], solved: 1 });
  assert.equal(C.nextLesson(L, [{ key: 'money:a' }, { key: 'money:b' }]).lesson, undefined);
});
test('lessons match the articles they point at', async t => {
  let n = 0;
  for (const l of LESSONS) {
    let h; try { h = await readFile(new URL(`../../kolong-money/${l.id}.html`, import.meta.url), 'utf8'); } catch (e) { continue; }
    assert.ok(h.includes(`<h1>${l.title}</h1>`), l.id); assert.ok(h.includes(`../kolong-arcade/#${l.game}"><b>${l.name} 한 판`), l.id); n++;
  }
  if (!n) t.skip('kolong-money is not next to this folder');
});

test('the meadow gets the numbers it needs, and nothing the user wrote', () => {
  const d = C.finish(todo(1, { title: '비밀 제목' }), '비밀 한 줄', T);
  const s = C.summary([todo(2), d, C.review(d, true, T)]);
  assert.deepEqual(s, { todo: 1, due: ['2026-12-22'] });
});

test('memos: pinned first, then newest; search ignores case', () => {
  const m = [{ key: 'a', text: 'Claude 팁', at: 1 }, { key: 'b', text: '장보기', at: 3 }, { key: 'c', text: '고정', at: 2, pin: true }];
  assert.deepEqual(C.memoList(m, '').map(x => x.key), ['c', 'b', 'a']);
  assert.deepEqual(C.memoList(m, ' claude ').map(x => x.key), ['a']);
});

test('two devices: the later edit wins and a deletion travels', () => {
  const mine = { a: { v: 1, updated: 5 }, b: { v: 1, updated: 9 } };
  const r = C.mergeFile(mine, 'f', { a: { deleted: true, updated: 7 }, b: { v: 0, updated: 2 } }, () => 'f');
  assert.deepEqual(r, { changed: true, push: true });
  assert.equal(mine.a.deleted, true); assert.equal(mine.b.v, 1);
});

test('core provides what the shared drive.js and shell.js import', async () => {
  for (const f of ['drive', 'shell']) {
    const src = await readFile(new URL(`../js/${f}.js`, import.meta.url), 'utf8');
    for (const n of src.match(/import \{([^}]+)\} from '\.\/core\.js'/)[1].split(',').map(s => s.trim())) assert.equal(typeof C[n], 'function', n);
  }
});

test('course data: ids are unique and stay, links are https, nothing personal', () => {
  assert.deepEqual(COURSE.map(c => c.id).slice(0, 3), ['learn', 'problem', 'spec']);
  assert.equal(new Set(COURSE.map(c => c.id)).size, COURSE.length);
  const urls = [...PEOPLE.flatMap(g => g.p).flatMap(p => p.s.map(s => s[1])), ...TRACKS.flatMap(t => t.r.map(r => r[1]))];
  for (const u of urls) assert.match(u, /^https:\/\//, u);
  assert.doesNotMatch(JSON.stringify([COURSE, PEOPLE, TRACKS]), /이 PC|@gmail|C:\\/);
});
test('every chapter game exists in the arcade under that name', () => {
  const dir = new URL('../../kolong-arcade/', import.meta.url);
  for (const [id, [game, name]] of Object.entries(PLAYS)) { assert.ok(COURSE.some(c => c.id === id), id); if (existsSync(dir)) assert.ok(readFileSync(new URL('stats.html', dir), 'utf8').includes(`${game}:"${name}"`), game); }
});
