// npm test: the courtroom's sums. A case is something I put off; a focus session pays for it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sentence, tryCase, serve, wanted } from '../js/core.js';

test('the sentence grows only while I keep running from the same thing', () => {
  let c = [];
  assert.equal(sentence(c, '영어 단어'), 10);
  c = tryCase(c, { what: '영어 단어', why: 'tired', at: 1 }); assert.equal(c[0].min, 10); assert.equal(sentence(c, ' 영어  단어 '), 25, 'spaces do not make it another thing');
  c = tryCase(c, { what: '영어 단어', why: 'later', at: 2 }); assert.equal(c[0].min, 25); assert.equal(sentence(c, '영어 단어'), 50);
  c = tryCase(c, { what: '영어 단어', why: 'later', at: 3 }); assert.equal(sentence(c, '영어 단어'), 50, 'never more than 50');
  assert.equal(sentence(c, '빨래'), 10, 'something else starts from the beginning');
});
test('a long enough session frees me from every case about that thing, and the next one is short again', () => {
  let c = tryCase(tryCase(tryCase([], { what: '빨래', why: 'a', at: 1 }), { what: '영어', why: 'a', at: 2 }), { what: '영어', why: 'b', at: 3 });
  assert.equal(serve(c, '영어', 10, 9).freed, 0, '10 minutes do not pay for 25'); assert.equal(serve(c, '', 50, 9).freed, 0);
  const r = serve(c, '영어', 25, 9); assert.equal(r.freed, 2); assert.deepEqual(wanted(r.cases).map(x => x.what), ['빨래']); assert.equal(sentence(r.cases, '영어'), 10);
  assert.equal(serve(r.cases, '영어', 25, 10).freed, 0, 'only once');
});
test('only the newest case of one thing is wanted, and the list does not grow for ever', () => {
  let c = []; for (let i = 0; i < 60; i++) c = tryCase(c, { what: i % 2 ? '운동' : '청소', why: 'a', at: i });
  assert.equal(c.length, 40); assert.deepEqual(wanted(c).map(x => [x.what, x.at]), [['운동', 59], ['청소', 58]]);
});
