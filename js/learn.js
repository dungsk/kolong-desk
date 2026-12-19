// What to learn: the course in order, people, official material. Anything here can be put into the study box.
import { COURSE, PEOPLE, TRACKS } from './learn-data.js';
import { PLAYS } from './lessons.js';
import { get } from './store.js';
import { readLink } from './inbox.js';
import { $, el, toast, copyText, nav } from './ui.js';
import { addLink, addCard, lineFor } from './shelf.js';
import { today, REVIEW_DAYS } from './core.js';
import { seenThrough } from './shelf.js';

let tab = 'course';
const openIds = new Set(); // folds stay open across redraws
const TABS = [['course', '순서대로'], ['people', '배울 사람'], ['tracks', '공식 자료']];
const p = (cls, ...t) => el('p', { className: cls }, ...t);

function keepBtn(url, title) {
  const l = readLink(url), has = get('study', l.key);
  return el('button', { type: 'button', className: 'chipbtn', disabled: !!has, onclick: e => {
    addLink({ ...l, title }); e.target.disabled = true; e.target.textContent = '담음'; toast('공부함에 담았어요');
  } }, has ? has.state === 'done' ? '정리함' : '담음' : '담기');
}
const link = (url, label, title) => el('div', { className: 'linkrow' }, el('a', { href: url, target: '_blank', rel: 'noopener' }, label), keepBtn(url, title));
const askLater = card => {
  const has = get('study', card.key);
  return el('button', { type: 'button', className: 'chipbtn', disabled: !!has, onclick: e => {
    addCard({ ...card, at: today() }); e.target.disabled = true; e.target.textContent = '담음'; toast(`${REVIEW_DAYS}일 뒤에 다시 물어볼게요`);
  } }, has ? '담음' : `${REVIEW_DAYS}일 뒤에 또 물어봐 줘`);
};
const fold = (id, head, sub, ...body) => el('details', { className: 'card fold', open: openIds.has(id), ontoggle: e => { if (e.target.open) openIds.add(id); else openIds.delete(id); } },
  el('summary', {}, el('b', {}, head), sub ? el('small', {}, sub) : null), ...body);

function chapter(c, n) {
  const key = 'course:' + c.id, line = lineFor(key), play = PLAYS[c.id];
  return fold(c.id, `${n + 1}. ${c.t}`, line || c.ask, p('', c.sum),
    play ? el('a', { className: 'playlink', href: `../kolong-arcade/#${play[0]}` }, el('b', {}, play[1] + ' 한 판'), el('span', {}, play[2])) : null,
    ...c.c.map(([idea, meaning, why]) => el('div', { className: 'idea' }, el('b', {}, idea), p('', meaning), p('muted', why))),
    el('h4', {}, '자주 하는 실수'), el('ul', {}, ...c.bad.map(b => el('li', {}, b))),
    el('h4', {}, '해 볼 것'), p('', c.make),
    el('button', { type: 'button', className: 'btn small plain', onclick: async () => toast(await copyText(c.prompt) ? 'AI에게 물을 말을 복사했어요' : '복사하지 못했어요') }, 'AI에게 물을 말 복사'),
    el('h4', {}, '안 보고 답해 보기'), ...c.q.map(([q, a], i) => el('details', { className: 'ask' }, el('summary', {}, q), p('', a), askLater({ key: `${key}:q${i}`, title: c.t, q, a, url: '' }))),
    el('button', { type: 'button', className: 'btn', onclick: () => { if (!line) addLink({ key, title: c.t }); nav.open(key, c.make); } }, line ? '내가 쓴 줄 보기' : '한 줄 쓰고 끝내기'));
}
const person = x => fold(x.n, x.n, x.w,
  x.q ? el('blockquote', {}, x.q[0], p('muted', x.q[1])) : null,
  el('ul', {}, ...(x.i || []).map(t => el('li', {}, t))),
  x.d ? p('', x.d) : null,
  ...(x.s || []).map(([label, url]) => link(url, label, `${x.n}: ${label}`)));
const track = t => fold(t.n, t.n, t.w, ...t.r.map(([title, url, what, todo]) => el('div', { className: 'idea' }, link(url, title, title), p('', what), p('muted', todo))));

const DRAW = {
  course: () => COURSE.map(chapter),
  people: () => PEOPLE.flatMap(g => [el('h3', { className: 'grouphead' }, g.g), ...g.p.map(person)]),
  tracks: () => TRACKS.map(track),
};
export function render() {
  { const all = COURSE.reduce((a, c) => a + c.c.length, 0), n = Math.min(all, Object.keys(seenThrough()).length); $('bluffSub').textContent = n ? `개념 ${all}개 중 ${n}개 간파` : '아는 척하는 코롱이를 잡아라'; }
  $('learnTabs').replaceChildren(...TABS.map(([id, name]) => el('button', { type: 'button', 'aria-pressed': String(tab === id), onclick: () => { tab = id; render(); } }, name)));
  $('learnList').replaceChildren(...DRAW[tab]());
}
