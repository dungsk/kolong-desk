// Pure logic. No DOM, no storage, no network: everything here is checked by tests/core.test.mjs.

/* ---------- dates: 'YYYY-MM-DD' strings in local time ---------- */
export const WD = '일월화수목금토';
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => ymd(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const weekStart = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); }; // Monday
export const monthDay = s => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
export const dateLabel = s => `${monthDay(s)} ${WD[parse(s).getDay()]}요일`;

/* ---------- study: to watch -> one line -> look back 3 days later ---------- */
export const WATCH_MAX = 10, REVIEW_DAYS = 3, LINE_MIN = 5;
const newest = (a, b) => b.doneAt.localeCompare(a.doneAt) || b.updated - a.updated;
// Nothing is refused when the list is full: what does not fit waits in "later" and moves up as items get done.
export function studyLists(items, t) {
  const todo = items.filter(i => i.state !== 'done').sort((a, b) => (a.order - b.order) || a.key.localeCompare(b.key));
  const done = items.filter(i => i.state === 'done').sort(newest);
  return { watch: todo.slice(0, WATCH_MAX), later: todo.slice(WATCH_MAX), due: done.filter(i => i.due && i.due <= t).reverse(), done };
}
export const lineOk = s => (s || '').trim().length >= LINE_MIN;
export const finish = (item, line, t) => ({ ...item, state: 'done', line: line.trim(), draft: '', doneAt: t, due: addDays(t, REVIEW_DAYS), known: '' });
export const review = (item, remembered, t) => ({ ...item, known: remembered ? t : '', due: remembered ? '' : addDays(t, REVIEW_DAYS) });
export const frontOrder = items => Math.min(0, ...items.map(i => i.order || 0)) - 1;
export const backOrder = items => Math.max(0, ...items.map(i => i.order || 0)) + 1;
// A question with its answer, kept on another page (kolong-money) or from the course. It skips the writing
// and goes straight to being asked again. null: nothing new, or not a card at all.
const CARD = ['key', 'title', 'q', 'a', 'at'];
export function takeCard(old, card, order) {
  if (!card || CARD.some(k => typeof card[k] !== 'string' || !card[k]) || !/^\d{4}-\d{2}-\d{2}$/.test(card.at)) return null;
  if (old && old.doneAt >= card.at) return null;
  return { title: card.title, url: /^https?:\/\//.test(card.url) ? card.url : '', vid: '', q: card.q, line: card.a, draft: '', state: 'done',
    added: old?.added || card.at, order: old?.order ?? order, doneAt: card.at, due: addDays(card.at, REVIEW_DAYS), known: '' };
}
export function nextLesson(lessons, items) {
  const have = new Set(items.map(i => i.key)), left = lessons.filter(l => !have.has('money:' + l.id));
  return { lesson: left[0], solved: lessons.length - left.length };
}
// Every finished line is a book, the newest on top; a longer line makes a thicker one. What is due again sticks out of the pile.
export function towerOf(items, t) {
  const books = studyLists(items, t).done.map(i => ({ key: i.key, title: i.q || i.title || i.url || '제목 없는 책', line: i.line, at: i.doneAt, mm: 8 + Math.min(24, Math.floor((i.line || '').length / 3)), due: !!i.due && i.due <= t }));
  return { books, cm: books.reduce((a, b) => a + b.mm, 0) / 10, due: books.filter(b => b.due).length };
}
// things to outgrow, in cm
export const TALL = [[3, '붕어빵 한 마리'], [11, '두루마리 휴지'], [23, '라면 냄비'], [45, '의자'], [72, '책상'], [100, '펭귄'], [180, '냉장고'], [300, '농구 골대'], [500, '기린'], [1000, '전봇대']];
export function standsAs(cm) { const k = TALL.findLastIndex(x => x[0] <= cm), next = TALL[k + 1]; return { over: k < 0 ? '' : TALL[k][1], next: next ? next[1] : '', left: next ? Math.round((next[0] - cm) * 10) / 10 : 0 }; }
// 뻥 잡기: ten ideas of the course, the ones not seen through yet first. About half are explained with the meaning of a neighbour in the same chapter.
export function bluffDeck(course, known, rnd, n = 10) {
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const all = course.flatMap(c => c.c.map(([idea, meaning], i) => ({ id: `${c.id}:${idea}`, key: `course:${c.id}:q${100 + i}`, chapter: c, idea, meaning })));
  const deck = [...mix(all.filter(x => !known[x.id])), ...mix(all.filter(x => known[x.id]))].slice(0, n), lies = Math.floor(n / 2) - 1 + Math.floor(rnd() * 3);
  return mix(deck.map((x, i) => {
    const { chapter, ...c } = x, others = chapter.c.filter(y => y[1] !== x.meaning); if (i >= lies || !others.length) return { ...c, title: chapter.t, bluff: false, says: x.meaning, real: x.idea };
    const o = others[Math.floor(rnd() * others.length)]; return { ...c, title: chapter.t, bluff: true, says: o[1], real: o[0] };
  }));
}
// what the meadow shows on its study button; it counts due ones itself, so it stays right on later days
export const summary = items => ({ todo: items.filter(i => i.state !== 'done').length, due: items.filter(i => i.state === 'done' && i.due).map(i => i.due) });
export function studySay({ watch, due, done }) {
  if (due.length) return `복습할 게 ${due.length}개 있어. 먼저 떠올려 봐!`;
  if (watch.length) return '하나만 보고 한 줄 쓰자';
  return done.length ? '다 봤다! 새 링크를 붙여 넣어 줘' : '보고 싶은 유튜브 링크를 위에 붙여 넣어 줘';
}

/* ---------- focus: Korong glues eyes on dolls while I work ---------- */
export const DOLL_SEC = 10, FOCUS_PAID = 4; // paid sessions a day (the mall knows the same number)
export const dolls = sec => Math.floor(Math.max(0, sec) / DOLL_SEC);
// run, in ms: {start, total, paused, pausedAt, away, awayAt}. Seconds come back.
// A pause stops the clock. Being away does not, but nothing gets made meanwhile.
export function focusAt(run, now) {
  const end = run.start + run.paused + run.total, t = Math.min(run.pausedAt || now, end), gone = run.away + (run.awayAt ? Math.max(0, t - run.awayAt) : 0);
  const passed = Math.max(0, t - run.start - run.paused);
  return { left: (run.total - passed) / 1000, worked: Math.max(0, passed - gone) / 1000, total: run.total / 1000 };
}
export function backLine(sec) {
  const m = Math.floor(sec / 60);
  return m < 1 ? `${Math.round(sec)}초 동안 어디 갔었어?` : m < 10 ? `${m}분 딴짓했지? 인형이 기다렸어` : `${m}분이나! 혼자 퇴근할 뻔했잖아`;
}
// log: {day: {min, dolls, n}}; n counts whole sessions, the last 60 days with work are kept
export function addFocus(log, day, { min, dolls: made, whole }) {
  const d = log[day] || { min: 0, dolls: 0, n: 0 }, next = { ...log, [day]: { min: d.min + min, dolls: d.dolls + made, n: d.n + (whole ? 1 : 0) } };
  const old = Object.keys(next).filter(k => k !== 'before').sort().slice(0, -60); let before = next.before || 0;
  for (const k of old) { before += next[k].dolls; delete next[k]; }
  return before ? { ...next, before } : next;
}
export function focusWeek(log, t) {
  const from = weekStart(t), days = Array.from({ length: 7 }, (_, i) => { const day = addDays(from, i); return { day, min: log[day]?.min || 0 }; });
  return { days, min: days.reduce((a, d) => a + d.min, 0), made: Object.entries(log).reduce((a, [k, v]) => a + (k === 'before' ? v : v.dolls), 0) };
}

/* ---------- court: things I put off. A case is {what, why, min, at, done}, newest first ---------- */
const TERMS = [10, 25, 50], deed = s => String(s || '').replace(/\s+/g, ' ').trim();
const open = (cases, what) => cases.filter(c => !c.done && deed(c.what) === deed(what));
export const sentence = (cases, what) => TERMS[Math.min(open(cases, what).length, TERMS.length - 1)]; // longer for every time I ran away from the same thing
export const tryCase = (cases, { what, why, at }) => [{ what: deed(what), why, min: sentence(cases, what), at, done: 0 }, ...cases].slice(0, 40);
// a session about that thing pays for all its cases at once, if it is as long as the newest sentence
export function serve(cases, what, min, at) {
  const mine = deed(what) ? open(cases, what) : [];
  if (!mine.length || min < mine[0].min) return { cases, freed: 0 };
  return { cases: cases.map(c => mine.includes(c) ? { ...c, done: at } : c), freed: mine.length };
}
export const wanted = cases => cases.filter((c, i) => !c.done && cases.findIndex(x => !x.done && deed(x.what) === deed(c.what)) === i);

/* ---------- three days at a time: {what, days: [days torn in this pad], last, torn, sets: [[what, day it was filled]]} ---------- */
export const PAD = 3, YEAR_SETS = 122; // 122 pads are 366 days
// lost: how many pages the pad had when a day was missed. The pages stay counted in torn.
export function padAt(s, t) {
  const alive = s.days.length && s.days.at(-1) >= addDays(t, -1), n = alive ? s.days.length : 0;
  return { n, page: Math.min(PAD, n + 1), done: s.last >= t, lost: alive ? 0 : s.days.length };
}
export function tearPage(s, t) {
  const p = padAt(s, t); if (p.done) return { s, torn: false, full: false };
  const days = [...(p.n ? s.days : []), t], full = days.length === PAD;
  return { s: { ...s, days: full ? [] : days, last: t, torn: s.torn + 1, sets: full ? [...s.sets, [s.what, t]] : s.sets }, torn: true, full };
}
export const newThing = (s, what) => what === s.what ? s : { ...s, what, days: [], last: '' };

/* ---------- the weekly paper: counts only, from what the apps wrote down ----------
   data: {bones: {paid: [id], pending: [{id}]}, focus: addFocus log, games: {day: won}, court: cases} */
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s), arr = a => Array.isArray(a) ? a : [], obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
const dayIn = id => (String(id).match(/\d{4}-\d{2}-\d{2}/) || [''])[0], bonesOf = d => [...new Set([...arr(d.bones?.paid), ...arr(d.bones?.pending).map(p => p?.id)].filter(id => dayIn(id)))];
export function weekNews(data, from) {
  const week = Array.from({ length: 7 }, (_, i) => addDays(from, i)), to = week[6], inWeek = d => d >= from && d <= to, on = new Set();
  const ids = bonesOf(data).filter(id => inWeek(dayIn(id))), n = re => ids.filter(id => re.test(id)).length; for (const id of ids) on.add(dayIn(id));
  let min = 0, dolls = 0, won = 0; for (const [d, v] of Object.entries(obj(data.focus))) if (isDay(d) && inWeek(d)) { min += +v?.min || 0; dolls += +v?.dolls || 0; on.add(d); }
  for (const [d, v] of Object.entries(obj(data.games))) if (isDay(d) && inWeek(d) && +v > 0) { won += +v; on.add(d); }
  const when = ms => ms ? ymd(new Date(ms)) : '', court = arr(data.court).filter(c => c?.at), mine = court.filter(c => inWeek(when(c.at)));
  for (const c of mine) on.add(when(c.at));
  return { from, to, study: n(/^study:[^:]+:\d/), review: n(/^study:[^:]+:r/), diary: n(/^diary:/), walk: n(/^walk:/), med: n(/^med:/), jobs: n(/^arcade:/), three: n(/^three:/), min, dolls, won, trials: mine.length, freed: court.filter(c => c.done && inWeek(when(c.done))).length, wanted: wanted(mine).length, days: week.map(d => on.has(d)) };
}
export function firstWeek(data, t) {
  const all = [...bonesOf(data).map(dayIn), ...Object.keys(obj(data.focus)).filter(isDay), ...Object.keys(obj(data.games)).filter(isDay), ...arr(data.court).filter(c => c?.at).map(c => ymd(new Date(c.at)))].filter(d => d <= t).sort();
  return weekStart(all[0] || t);
}

/* ---------- memo ---------- */
export function memoList(memos, query) {
  const q = (query || '').trim().toLowerCase();
  return memos.filter(m => !q || m.text.toLowerCase().includes(q)).sort((a, b) => (!!b.pin - !!a.pin) || (b.at - a.at));
}

/* ---------- sync: a collection is split into Drive files by fileOf(key, value) ---------- */
export function itemsOfFile(map, f, fileOf) { const o = {}; for (const k in map) if (fileOf(k, map[k]) === f) o[k] = map[k]; return o; }
// Last writer wins per item (a deletion is an item too: {deleted, updated}).
// Mutates map. changed: local data took something from remote. push: remote lacks something newer we have.
export function mergeFile(map, f, remote, fileOf) {
  let changed = false, push = false;
  for (const k in remote) {
    const r = remote[k], l = map[k];
    if (!r || typeof r.updated !== 'number') continue;
    if (!l || r.updated > l.updated) { map[k] = r; changed = true; }
    else if (l.updated > r.updated) push = true;
  }
  for (const k in map) if (fileOf(k, map[k]) === f && !(k in remote)) push = true;
  return { changed, push };
}

/* ---------- the year-end prizes ---------- */
export const showYear = day => { const [y, m] = day.split('-').map(Number); return m <= 2 ? y - 1 : y; }; // the season runs into February
export function pickWins(yes, rnd, n = 3) { const left = [...yes], out = []; while (left.length && out.length < n) out.push(left.splice(Math.floor(rnd() * left.length), 1)[0]); return out; }

/* ---------- the new-year bingo: a 4 by 4 sheet, cells 0 to 15 ---------- */
export const goalYear = day => { const [y, m] = day.split('-').map(Number); return m === 12 ? y + 1 : y; };
export const bingoLines = (on, n = 4) => { const has = new Set(on), k = [...Array(n).keys()]; return [...k.map(r => k.map(c => r * n + c)), ...k.map(c => k.map(r => r * n + c)), k.map(i => i * (n + 1)), k.map(i => (i + 1) * (n - 1))].filter(l => l.every(i => has.has(i))); };

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
