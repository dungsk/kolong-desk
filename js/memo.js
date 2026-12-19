// Memos: newest first, pinned on top, searched as you type, edited in place.
import { get, live, put, remove } from './store.js';
import { ymd, today, addDays, dateLabel, memoList } from './core.js';
import { $, el, toast, twoTap, copyText } from './ui.js';

let editing = null;
// the id comes from the note, so collecting the same note twice changes nothing
export function addMemo(id, text, at) { if (!get('memo', id)) put('memo', id, { text, date: ymd(new Date(at)), at, pin: false }); }
const dayName = d => d === today() ? '오늘' : d === addDays(today(), -1) ? '어제' : dateLabel(d);

// what is being typed survives leaving the screen
export function flush() {
  const box = $('memoEdit'), m = editing && get('memo', editing);
  if (box && m && box.value.trim() && box.value !== m.text) put('memo', editing, { ...m, text: box.value });
}
export const isEditing = () => !!editing;
export function closeEdit() { flush(); editing = null; }

function editCard({ key, text, date }) {
  const box = el('textarea', { id: 'memoEdit', value: text, rows: Math.min(12, text.split('\n').length + 2), 'aria-label': '메모 고치기' });
  return el('div', { className: 'card memo' }, box, el('div', { className: 'row' },
    el('button', { type: 'button', className: 'btn small', onclick: () => { closeEdit(); render(); } }, '다 썼어요'),
    twoTap(el('button', { type: 'button', className: 'linkbtn danger' }), '지우기', '정말 지우기', () => { editing = null; remove('memo', key, { date }); render(); toast('지웠어요'); })));
}
function card(m) {
  const { key, ...val } = m;
  if (editing === key) return editCard(m);
  return el('div', { className: 'card memo' + (m.pin ? ' pinned' : '') },
    el('button', { type: 'button', className: 'memotext', onclick: () => { closeEdit(); editing = key; render(); $('memoEdit').focus(); } }, m.text),
    el('div', { className: 'memofoot' }, el('small', {}, dayName(m.date)),
      el('button', { type: 'button', className: 'linkbtn', 'aria-pressed': String(!!m.pin), onclick: () => { closeEdit(); put('memo', key, { ...val, pin: !m.pin }); render(); } }, m.pin ? '고정 풀기' : '고정'),
      el('button', { type: 'button', className: 'linkbtn', onclick: async () => toast(await copyText(m.text) ? '복사했어요' : '복사하지 못했어요') }, '복사')));
}
export function render() {
  const all = live('memo'), query = $('memoSearch').value, list = memoList(all, query);
  $('memoSearch').hidden = all.length < 4 && !query;
  $('memoList').replaceChildren(...(list.length ? list.map(card) : [el('p', { className: 'empty' }, all.length ? '찾는 메모가 없어요' : '위 칸에 아무거나 적어 보세요')]));
}
$('memoSearch').addEventListener('input', () => { closeEdit(); render(); });
