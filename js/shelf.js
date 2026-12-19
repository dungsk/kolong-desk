// The links themselves, without a screen: adding them, naming them, reading the line. Used by the study and learn screens.
import { get, live, put } from './store.js';
import { today, frontOrder, backOrder, takeCard, review } from './core.js';
import { reward } from './bones.js';
import { nav } from './ui.js';

export const items = () => live('study');
export const lineCount = () => items().filter(i => i.state === 'done').length;
export const lineFor = key => { const i = get('study', key); return i && i.state === 'done' ? i.line : ''; };

// bones for the meadow, a few times a day: the n-th one of a day has its own id, so it is paid once
export function pay(tag, n, max, why, day, isThatDay) {
  const count = items().filter(isThatDay).length;
  if (count <= max) reward(`study:${day}:${tag}${count}`, n, why);
}
// questions picked from the course are not a finished study, so they must not use up the day's places
export const payStudy = day => pay('', 50, 3, '공부 한 줄', day, i => i.doneAt === day && !/^course:.+:q\d+$/.test(i.key));

// looked back at a line: remembered, or ask me again in three days
export function lookedBack(key, ok) {
  put('study', key, review(get('study', key), ok, today()));
  if (ok) pay('r', 20, 2, '복습', today(), x => x.known === today());
}

// true when the question is new here
export function addCard(card) {
  const item = takeCard(get('study', card?.key), card, backOrder(items()));
  if (item) put('study', card.key, item);
  return !!item;
}

// the video's title, straight from YouTube; without it the card still works
async function fillTitle(key) {
  const it = get('study', key);
  if (!it || !it.vid || it.title) return;
  let title = '제목을 못 가져온 영상';
  try {
    const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(it.url), { credentials: 'omit' });
    if (r.ok) title = (await r.json()).title || title;
    else if (r.status < 500) title = '비공개이거나 없는 영상';
    else return;
  } catch (e) { return; } // offline: try again next time
  const now = get('study', key);
  if (now && !now.title) { put('study', key, { ...now, title }); nav.refresh(); }
}
export const fillTitles = () => { if (navigator.onLine) items().filter(i => i.vid && !i.title).forEach(i => fillTitle(i.key)); };

// ideas of the course I have seen through in 뻥 잡기, by id; kept on this device
const SEEN = 'kolong-bluff-v1';
export const seenThrough = () => { try { const s = JSON.parse(localStorage.getItem(SEEN)); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch (e) { return {}; } };
export function markSeen(id, ok) { const s = seenThrough(); if (ok) s[id] = 1; else delete s[id]; try { localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) { /* counts again next time */ } }

// returns 'new', 'again' (moved to the front) or 'done' (already has its line)
export function addLink(l) {
  const old = get('study', l.key);
  if (old && old.state === 'done') return 'done';
  if (old) { put('study', l.key, { ...old, title: old.title || l.title || '', order: frontOrder(items()) }); return 'again'; }
  put('study', l.key, { title: l.title || '', url: l.url || '', vid: l.vid || '', added: today(), order: backOrder(items()), state: 'todo' });
  fillTitle(l.key);
  return 'new';
}
