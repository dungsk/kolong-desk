// 뻥 잡기: which ten ideas come up and what is said about them
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bluffDeck } from '../js/core.js';
import { COURSE } from '../js/learn-data.js';
const ids = COURSE.flatMap(c => c.c.map(x => `${c.id}:${x[0]}`));
test('ten different ideas, four to six of them made up', () => {
  for (let k = 0; k < 200; k++) { const d = bluffDeck(COURSE, {}, Math.random), n = d.filter(x => x.bluff).length; assert.equal(new Set(d.map(x => x.id)).size, 10); assert.ok(n >= 4 && n <= 6, String(n)); }
});
test('a bluff is a real meaning of another idea in the same chapter, the truth is its own', () => {
  for (let k = 0; k < 100; k++) for (const x of bluffDeck(COURSE, {}, Math.random)) {
    const c = COURSE.find(y => y.t === x.title), own = c.c.find(y => y[0] === x.idea)[1];
    assert.equal(x.meaning, own); assert.equal(x.says === own, !x.bluff); assert.equal(c.c.find(y => y[0] === x.real)[1], x.says);
  }
});
test('ideas I have not seen through yet come first, and it still works when all are known', () => {
  const left = ids.slice(0, 4), known = Object.fromEntries(ids.slice(4).map(i => [i, 1])), d = bluffDeck(COURSE, known, Math.random);
  assert.ok(left.every(i => d.some(x => x.id === i))); assert.equal(bluffDeck(COURSE, Object.fromEntries(ids.map(i => [i, 1])), Math.random).length, 10);
});
test('every idea has its own name and its own place in the study box', () => {
  assert.equal(new Set(ids).size, ids.length); const keys = new Set(); for (let k = 0; k < 400; k++) for (const x of bluffDeck(COURSE, {}, Math.random)) { assert.match(x.key, /^course:[a-z]+:q1\d\d$/); keys.add(x.key + x.id); } assert.equal(new Set([...keys].map(k => k.split(':').slice(0, 3).join(':').replace(/(q\d{3}).*/, '$1'))).size, keys.size);
});
