// npm test. The shared js/store.js: two copies of the module over one storage are two tabs of the same app.
// Only this repo tests it; tools/pre-commit keeps the file identical everywhere.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let mem = {}, n = 0;
globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
beforeEach(() => { mem = {}; });
const tab = async () => { const m = await import('../js/store.js?tab=' + ++n); await m.loadStore(); return m; };
const settle = () => new Promise(r => setImmediate(() => setImmediate(r))); // no clock: a save must not wait for one
const pause = () => new Promise(r => setTimeout(r, 3)); // so a later edit has a later time
const memo = text => ({ text, date: '2026-12-20' });

test('a record is stored right away, not a moment later', async () => {
  const a = await tab();
  a.put('memo', 'm1', memo('kept')); await settle();
  assert.equal((await tab()).get('memo', 'm1')?.text, 'kept');
});

test('an old tab saving does not erase what another tab wrote', async () => {
  const a = await tab(), b = await tab();
  b.put('memo', 'm1', memo('from b')); await settle();
  await a.persistNow(); // what happens when tab a is hidden
  assert.equal((await tab()).get('memo', 'm1')?.text, 'from b');
  assert.equal(a.get('memo', 'm1')?.text, 'from b', 'and tab a has it now too');
});

test('the same record in two tabs: the later edit stays, also when it is a deletion', async () => {
  const a = await tab(), b = await tab();
  a.put('memo', 'm1', memo('first')); await settle(); await pause();
  b.put('memo', 'm1', memo('second')); await settle(); await a.persistNow();
  assert.equal((await tab()).get('memo', 'm1').text, 'second');
  await pause(); b.remove('memo', 'm1', { date: '2026-12-20' }); await settle(); await a.persistNow();
  assert.equal((await tab()).get('memo', 'm1'), null);
});

test('what still has to go to Drive: the other tab\'s files are kept, finished ones do not come back', async () => {
  const a = await tab(), b = await tab();
  a.put('memo', 'm1', memo('x')); await settle();
  b.put('study', 's1', { title: 't' }); await settle();
  a.ST.dirty.clear(); await a.persistNow(); // tab a uploaded all it knew of
  assert.deepEqual([...(await tab()).ST.dirty], ['study']);
  a.ST.dirty.clear(); await a.persistNow();
  assert.equal((await tab()).ST.dirty.size, 0);
});

test('fields from another version of the app are left alone', async () => {
  mem['kolong-desk:data:local'] = JSON.stringify({ future: { x: 1 }, memo: {} });
  const a = await tab(); a.put('memo', 'm1', memo('x')); await settle();
  assert.deepEqual(JSON.parse(mem['kolong-desk:data:local']).future, { x: 1 });
});
