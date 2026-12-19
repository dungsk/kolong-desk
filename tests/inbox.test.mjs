// npm test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { readInput, readLink, drop, peek, clear, isSend } from '../js/inbox.js';

let mem = {};
globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
beforeEach(() => { mem = {}; });

const ID = 'dQw4w9WgXcQ', WATCH = 'https://www.youtube.com/watch?v=' + ID;

test('every way of copying a YouTube link is the same video', () => {
  for (const u of [WATCH, WATCH + '&list=PL1&index=3', `https://youtu.be/${ID}?si=abc`, `youtu.be/${ID}`, `https://m.youtube.com/watch?feature=share&v=${ID}`,
    `https://www.youtube.com/shorts/${ID}`, `https://youtube.com/live/${ID}?t=3`, `(${WATCH})`, `${WATCH}.`]) {
    const r = readInput(u);
    assert.equal(r.kind, 'links', u); assert.equal(r.links[0].key, 'yt:' + ID, u); assert.equal(r.links[0].url, WATCH, u);
  }
});

test('channels and broken ids are plain pages, not videos', () => {
  assert.equal(readLink('https://www.youtube.com/@mattpocockuk').vid, '');
  assert.equal(readLink('https://youtu.be/short').vid, '');
  assert.equal(readLink('https://notyoutube.com/watch?v=' + ID).vid, '');
});

test('the same page is one link, without tracking', () => {
  const a = readLink('https://www.aihero.dev/skills/?utm_source=x&fbclid=1'), b = readLink('http://aihero.dev/skills');
  assert.equal(a.key, b.key); assert.equal(a.url, 'https://www.aihero.dev/skills/');
  assert.notEqual(readLink('https://a.com/?id=1').key, readLink('https://a.com/?id=2').key);
});

test('text is a memo, a short name beside one link is its title', () => {
  assert.deepEqual(readInput('  우유 사기\n계란 '), { kind: 'memo', text: '우유 사기\n계란' });
  assert.equal(readInput('클로드 강의 ' + WATCH).links[0].title, '클로드 강의');
  assert.equal(readInput('   '), null);
  assert.equal(readInput('1.5배 할인...ㅋㅋ').kind, 'memo');
  for (const bad of ['javascript:alert(1)', 'https://', 'http://localhost']) assert.equal(readInput(bad).kind, 'memo', bad);
});

test('several links go in together; words around them make it a memo so nothing is lost', () => {
  assert.equal(readInput(`${WATCH}\nhttps://a.com/1\n${WATCH}`).links.length, 2);
  assert.equal(readInput(`비교: ${WATCH} 랑 https://a.com/1`).kind, 'memo');
  assert.equal(readInput('긴 글 '.repeat(40) + WATCH).kind, 'memo');
});

test('notes wait for the desk and only the collected ones leave', () => {
  assert.equal(drop('하나'), true); const [a] = peek();
  drop('둘'); clear([a.id]);
  assert.deepEqual(peek().map(n => n.text), ['둘']);
  mem['kolong-inbox'] = '{broken'; assert.deepEqual(peek(), []);
  mem['kolong-inbox'] = JSON.stringify([null, 3, { id: 'x', text: 'ok' }]); assert.equal(peek().length, 1);
  globalThis.localStorage.setItem = () => { throw new Error('full'); };
  assert.equal(drop('셋'), false);
  globalThis.localStorage.setItem = (k, v) => { mem[k] = String(v); };
});

test('Enter sends, but not while a Korean syllable is being made', () => {
  assert.equal(isSend({ key: 'Enter' }), true);
  assert.equal(isSend({ key: 'Enter', shiftKey: true }), false);
  assert.equal(isSend({ key: 'Enter', isComposing: true }), false);
  assert.equal(isSend({ key: 'Enter', keyCode: 229 }), false);
});

test('the meadow and the desk share one inbox.js', () => {
  const here = new URL('../js/inbox.js', import.meta.url);
  for (const dir of ['kolong-game', 'kolong-desk']) {
    const other = new URL(`../../${dir}/js/inbox.js`, import.meta.url);
    if (existsSync(other)) assert.equal(readFileSync(other, 'utf8'), readFileSync(here, 'utf8'), `copy js/inbox.js to ${dir}`);
  }
});
