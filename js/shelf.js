// The links themselves, without a screen: adding them, naming them, reading the line. Used by the study and learn screens.
import { get, live, put } from './store.js';
import { today, frontOrder, backOrder } from './core.js';
import { nav } from './ui.js';

export const items = () => live('study');
export const lineCount = () => items().filter(i => i.state === 'done').length;
export const lineFor = key => { const i = get('study', key); return i && i.state === 'done' ? i.line : ''; };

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

// returns 'new', 'again' (moved to the front) or 'done' (already has its line)
export function addLink(l) {
  const old = get('study', l.key);
  if (old && old.state === 'done') return 'done';
  if (old) { put('study', l.key, { ...old, title: old.title || l.title || '', order: frontOrder(items()) }); return 'again'; }
  put('study', l.key, { title: l.title || '', url: l.url || '', vid: l.vid || '', added: today(), order: backOrder(items()), state: 'todo' });
  fillTitle(l.key);
  return 'new';
}
