// Entry point: the shared frame (shell.js) around three screens and the one box on top.
import { ST, loadStore, live, persistNow, onChange } from './store.js';
import { sync, sync$, onSync } from './drive.js';
import { summary, newId } from './core.js';
import { readInput, peek, clear, isSend } from './inbox.js';
import { $, toast, nav } from './ui.js';
import { addLink, addCard, payStudy, fillTitles } from './shelf.js';
import * as study from './study.js';
import * as memo from './memo.js';
import * as learn from './learn.js';
import * as tower from './tower.js';
import * as bluff from './bluff.js';
import { startShell } from './shell.js';

/* ---------- screens ---------- */
const VIEWS = ['study', 'memo', 'learn', 'tower', 'bluff', 'detail'], DRAW = { study: study.render, memo: memo.render, learn: learn.render, tower: tower.render, bluff: bluff.render };
const asked = () => { const v = location.hash.slice(1); return Object.hasOwn(DRAW, v) ? v : null; };
let view = asked() || 'study';
nav.show = v => {
  if (view === 'memo') memo.closeEdit();
  if (v !== 'detail') { study.closeItem(); history.replaceState(null, '', '#' + v); }
  if (v === 'tower') tower.enter();
  if (view === 'bluff') bluff.leave();
  view = v; draw(); scrollTo(0, 0);
};
nav.open = study.openItem; nav.refresh = () => { study.showTitle(); draw(); };
function draw() {
  for (const v of VIEWS) $(v + 'View').hidden = v !== view;
  $('dropForm').hidden = view !== 'study' && view !== 'memo';
  const tab = view === 'detail' || view === 'tower' ? 'study' : view === 'bluff' ? 'learn' : view;
  for (const b of $('tabs').children) if (b.dataset.view === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  if (DRAW[view] && !(view === 'memo' && memo.isEditing())) DRAW[view](); // never redraw over something being typed
}
for (const b of $('tabs').children) b.addEventListener('click', () => nav.show(b.dataset.view));
addEventListener('hashchange', () => { const v = asked(); if (v && v !== view) nav.show(v); });

/* ---------- the box ---------- */
// puts one typed or collected text where it belongs; returns the screen it went to and what to say
function take(text, id, at) {
  const r = readInput(text);
  if (!r) return null;
  if (r.kind === 'memo') { memo.addMemo(id, r.text, at); return { view: 'memo', msg: '메모했어요' }; }
  const got = r.links.map(addLink);
  const msg = got.length > 1 ? `링크 ${got.length}개를 담았어요`
    : { new: '공부함에 담았어요', again: '이미 있어서 맨 앞으로 옮겼어요', done: '이미 한 줄 정리한 링크예요' }[got[0]];
  return { view: 'study', msg };
}
const box = $('dropBox');
function fitBox() {
  const r = readInput(box.value);
  $('dropBtn').textContent = r && r.kind === 'links' ? '담기' : '메모';
  box.style.height = 'auto'; box.style.height = Math.min(160, box.scrollHeight + 4) + 'px';
}
box.addEventListener('input', fitBox);
box.addEventListener('keydown', e => { if (isSend(e)) { e.preventDefault(); $('dropForm').requestSubmit(); } });
$('dropForm').addEventListener('submit', e => {
  e.preventDefault();
  const r = take(box.value, newId(), Date.now());
  if (!r) return box.focus();
  box.value = ''; fitBox(); toast(r.msg); nav.show(r.view);
});

// Notes left in the meadow. Saved here first, removed from there after, so a crash in between loses nothing.
// Questions kept on the article site wait in the same way, under their own name.
const QUIZ = 'kolong-quiz';
const keptCards = () => { try { const a = JSON.parse(localStorage.getItem(QUIZ)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const dropCards = taken => { const gone = new Set(taken.map(c => JSON.stringify(c))); try { localStorage.setItem(QUIZ, JSON.stringify(keptCards().filter(c => !gone.has(JSON.stringify(c))))); } catch (e) {} };
let collecting = null;
async function collectNow() {
  const notes = peek(), cards = keptCards();
  if (!notes.length && !cards.length) return;
  let got = 0;
  for (const c of cards) if (addCard(c)) { got++; payStudy(c.at); }
  for (const n of notes) take(n.text, n.id, n.at || Date.now());
  await persistNow(); clear(notes.map(n => n.id)); dropCards(cards); draw();
  if (got) toast(`문제 ${got}개를 담았어요. 3일 뒤에 물어볼게요`, 3);
}
const collect = () => collecting || (collecting = collectNow().finally(() => { collecting = null; }));

/* ---------- start ---------- */
const tellMeadow = () => { try { localStorage.setItem('kolong-desk-sum', JSON.stringify(summary(live('study')))); } catch (e) {} };
onChange(tellMeadow);
onSync(what => { if (what === 'remote') tellMeadow(); });
// Another tab may have written since this one was last looked at: read again before touching anything.
async function comeBack() {
  if (document.hidden || sync$.busy) return;
  await loadStore(); await collect(); draw(); fillTitles();
}
document.addEventListener('visibilitychange', comeBack);
addEventListener('pageshow', e => { if (e.persisted) comeBack(); });
addEventListener('storage', e => { if ((e.key === 'kolong-inbox' || e.key === QUIZ) && !document.hidden) collect(); });

await startShell({ render: draw, chip: study.chipText, onHide: () => { study.flush(); memo.flush(); } });
await collect(); tellMeadow(); fillTitles();

window.kolong = { ST, sync }; // for debugging in the browser console
