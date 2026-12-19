// The study box: links to watch, the one line that finishes each, and looking back 3 days later.
import { SP } from './config.js';
import { get, put, remove } from './store.js';
import { items, lineCount } from './shelf.js';
import { today, monthDay, studyLists, studySay, lineOk, finish, review, frontOrder, LINE_MIN, REVIEW_DAYS } from './core.js';
import { $, el, toast, twoTap, nav } from './ui.js';
import { reward } from './bones.js';

const shortUrl = u => { try { const x = new URL(u); return x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? x.pathname : ''); } catch (e) { return u; } };
const titleOf = i => i.title || (i.vid ? '제목을 불러오는 중' : shortUrl(i.url || ''));

/* ---------- one item: watch, write, done ---------- */
let openKey = null, draftT = 0;
export const flush = () => {
  clearTimeout(draftT);
  const box = $('lineBox'), it = openKey && get('study', openKey);
  if (box && it && it.state !== 'done' && (it.draft || '') !== box.value) put('study', openKey, { ...it, draft: box.value });
};
// the title can arrive after the item was opened
export function showTitle() {
  const box = document.querySelector('#detailView .titlebox'), it = openKey && get('study', openKey);
  if (box && it && !box.value && document.activeElement !== box) box.value = it.title || '';
}
export function closeItem() { flush(); openKey = null; $('detailView').replaceChildren(); }

// bones for the meadow, a few times a day: the n-th one today has its own id, so it is paid once
function pay(tag, n, max, why, isToday) {
  const count = items().filter(isToday).length;
  if (count <= max) reward(`study:${today()}:${tag}${count}`, n, why);
}

export function openItem(key, about) {
  const it = get('study', key);
  if (!it) return;
  openKey = key;
  const done = it.state === 'done';
  const name = el('input', { className: 'titlebox', value: it.title || '', placeholder: titleOf(it), maxLength: 200, 'aria-label': '제목' });
  name.addEventListener('change', () => { const now = get('study', key); if (now) put('study', key, { ...now, title: name.value.trim() || now.title }); });
  const box = el('textarea', { id: 'lineBox', rows: 3, value: done ? it.line : it.draft || '', placeholder: '화면을 끄고, 남에게 말하듯 한 줄만' });
  const hint = el('p', { className: 'hint', id: 'lineHint' });
  box.addEventListener('input', () => { hint.textContent = ''; if (!done) { clearTimeout(draftT); draftT = setTimeout(flush, 600); } });
  const save = () => {
    if (!lineOk(box.value)) { hint.textContent = `${LINE_MIN}글자는 넘게 써 줘. 그래야 쌓여`; box.focus(); return; }
    clearTimeout(draftT);
    const now = get('study', key);
    if (done) { put('study', key, { ...now, line: box.value.trim() }); toast('고쳤어요'); }
    else {
      put('study', key, finish(now, box.value, today()));
      pay('', 50, 3, '공부 한 줄', i => i.doneAt === today());
      toast(`쌓였다! ${REVIEW_DAYS}일 뒤에 다시 물어볼게`, 3);
    }
    nav.show('study');
  };
  $('detailView').replaceChildren(...[
    el('button', { type: 'button', className: 'btn plain small', id: 'backBtn', onclick: () => nav.show('study') }, '‹ 목록'),
    it.vid ? el('div', { className: 'player' }, el('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${it.vid}?playsinline=1&rel=0`, title: titleOf(it), allow: 'fullscreen; picture-in-picture; encrypted-media',
      allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' })) : null,
    el('div', { className: 'card' }, name,
      about ? el('p', { className: 'muted' }, about) : null,
      it.url ? el('a', { className: 'outlink', href: it.url, target: '_blank', rel: 'noopener' }, it.vid ? '유튜브에서 열기' : '원래 글 열기') : null,
      el('label', { className: 'linelabel', htmlFor: 'lineBox' }, done ? `내가 쓴 한 줄 (${monthDay(it.doneAt)})` : '한 줄로 정리하면?'),
      box, hint,
      el('div', { className: 'row' },
        el('button', { type: 'button', className: 'btn', id: 'saveLine', onclick: save }, done ? '고치기' : '정리 끝!'),
        twoTap(el('button', { type: 'button', className: 'linkbtn danger', id: 'dropItem' }), '버리기', '정말 버리기', () => {
          remove('study', key); openKey = null; nav.show('study'); toast('버렸어요');
        }))),
  ].filter(Boolean));
  nav.show('detail');
}

/* ---------- the list ---------- */
const peeked = new Set(); // reviews whose line is already shown
function dueCard(i) {
  const answer = ok => {
    put('study', i.key, review(get('study', i.key), ok, today())); peeked.delete(i.key);
    if (ok) pay('r', 20, 2, '복습', x => x.known === today());
    toast(ok ? '이제 네 거야!' : `괜찮아. ${REVIEW_DAYS}일 뒤에 또 보자`); render();
  };
  const btn = (label, cls, fn) => el('button', { type: 'button', className: 'btn small' + cls, onclick: fn }, label);
  return el('div', { className: 'card duecard' }, el('b', {}, titleOf(i)), ...(peeked.has(i.key)
    ? [el('p', { className: 'myline' }, i.line), el('div', { className: 'row' }, btn('기억났다', '', () => answer(true)), btn('가물가물', ' plain', () => answer(false)))]
    : [el('p', { className: 'muted' }, '뭐였더라? 먼저 떠올려 봐'), el('div', { className: 'row' }, btn('내가 쓴 줄 보기', '', () => { peeked.add(i.key); render(); }))]));
}
const thumb = i => i.vid ? el('img', { className: 'thumb', src: `https://i.ytimg.com/vi/${i.vid}/mqdefault.jpg`, alt: '', loading: 'lazy' })
  : el('span', { className: 'thumb word', 'aria-hidden': 'true' }, i.url ? '글' : '배움');
const row = (i, sub) => el('button', { type: 'button', className: 'item', dataset: { key: i.key }, onclick: () => openItem(i.key) },
  thumb(i), el('span', { className: 'itemtext' }, el('b', {}, titleOf(i)), el('small', {}, sub)));
const kindOf = i => i.draft ? '쓰다 만 줄이 있어요' : i.vid ? '유튜브' : i.url ? shortUrl(i.url) : '배울 것에서 담음';
const empty = t => [el('p', { className: 'empty' }, t)];

export function render() {
  const l = studyLists(items(), today());
  $('studyImg').src = l.due.length ? SP.curious : l.watch.length ? SP.main : SP.lying;
  $('studySay').textContent = studySay(l);
  $('dueList').replaceChildren(...l.due.map(dueCard));
  $('watchTitle').textContent = `볼 것 ${l.watch.length}`;
  $('watchList').replaceChildren(...(l.watch.length ? l.watch.map(i => row(i, kindOf(i))) : empty('지금은 비어 있어요')));
  $('laterBox').hidden = !l.later.length;
  $('laterTitle').textContent = `기다리는 것 ${l.later.length}개 (위에서 하나 끝내면 올라와요)`;
  $('laterList').replaceChildren(...l.later.map(i => el('div', { className: 'laterrow' }, el('span', {}, titleOf(i)),
    el('button', { type: 'button', className: 'linkbtn', onclick: () => { put('study', i.key, { ...get('study', i.key), order: frontOrder(items()) }); render(); } }, '먼저 보기'))));
  $('doneTitle').textContent = `쌓인 것 ${l.done.length}`;
  $('doneList').replaceChildren(...(l.done.length ? l.done.map(i => row(i, i.line)) : empty('한 줄을 쓰면 여기에 쌓여요')));
}
export const chipText = () => { const n = lineCount(); return n ? `${n}줄 쌓임` : '첫 줄 쓰기'; };
