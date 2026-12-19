// 지식 탑: every line I wrote is a book in one pile with Korong on top. A book that is due sticks out until I look back at it.
import { towerOf, standsAs, today, monthDay, REVIEW_DAYS } from './core.js';
import { items, lookedBack } from './shelf.js';
import { $, el, toast, nav, saveBlob } from './ui.js';
const any = a => a[Math.random() * a.length | 0], SHOW = 60, COLORS = ['#ff8f7a', '#ffcf5c', '#7cc8a4', '#7fb2f5', '#c39bf0', '#f59bc0', '#e8a35f', '#8bd0dc'];
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const look = b => { const h = hash(b.key); return { color: COLORS[h % COLORS.length], wide: 76 + (h >> 4) % 17, off: ((h >> 9) % 100) / 100, tall: 44 + b.mm - 8 }; };
const SAY = { none: ['아직 바닥이야. 한 줄만 써 줘', '여기 올라설 책 구함'], due: ['으악 흔들려! 삐져나온 책 좀', '저 책 무슨 내용이더라?', '살살 걸어 줘'], ok: ['여기 공기 좋다', '이만큼 네 거야', '옥상 같다', '내려갈 때는 어떡하지'], in: ['쏙!', '딱 맞다', '안 흔들린다!'], again: ['괜찮아, 또 물어볼게', '책이 좀 어려웠어'] };
let open = null, peek = false, fall = true, line = '';
export const enter = () => { fall = true; open = null; peek = false; line = ''; };
const say = k => { line = any(SAY[k].filter(x => x !== line)); $('towerSay').textContent = line; };

function answer(b, ok) {
  lookedBack(b.key, ok); open = null; peek = false; render(ok ? b.key : ''); say(ok ? 'in' : 'again'); if (ok) navigator.vibrate?.([12, 30, 24]);
  toast(ok ? '이제 네 거야!' : `${REVIEW_DAYS}일 뒤에 또 보자`);
}
// the opened book lies right under its own spine
function page(b) {
  const btn = (t, cls, fn) => el('button', { type: 'button', className: 'btn small' + cls, onclick: fn }, t);
  return el('div', { className: 'card page' }, el('b', {}, b.title), ...(b.due && !peek
    ? [el('p', { className: 'muted' }, '뭐였더라? 먼저 떠올려 봐'), el('div', { className: 'row' }, btn('내가 쓴 줄 보기', '', () => { peek = true; render(); }))]
    : [el('p', { className: 'myline' }, b.line), el('div', { className: 'row' }, ...(b.due ? [btn('기억났다', '', () => answer(b, true)), btn('가물가물', ' plain', () => answer(b, false))] : [btn('고치거나 원래 글 보기', ' plain', () => nav.open(b.key))]))]));
}
export function render(pushed) {
  const { books, cm, due } = towerOf(items(), today()), as = standsAs(cm), n = books.length;
  $('towerCm').textContent = n ? `${cm}cm` : '0cm';
  $('towerAs').textContent = !n ? '유튜브 하나 보고 한 줄 쓰면 첫 책이 놓여요' : `책 ${n}권. ${as.over ? `${as.over}보다 높아요` : ''}${as.next ? `${as.over ? '. ' : ''}${as.next}까지 ${as.left}cm` : ''}`;
  $('towerDog').src = `sprites/${!n ? 'curious' : due ? 'surprised' : 'main-hearts'}.webp`; $('towerDog').classList.toggle('shaky', due > 0);
  $('stack').replaceChildren(...books.slice(0, SHOW).flatMap((b, i) => {
    const l = look(b), s = el('button', { type: 'button', className: `book${b.due ? ' out' : ''}${fall && i < 9 ? ' fall' : ''}${pushed === b.key ? ' in' : ''}`, 'aria-expanded': String(open === b.key), onclick: () => { open = open === b.key ? null : b.key; peek = false; render(); } }, el('span', {}, b.title), el('small', {}, b.due ? '뭐였더라?' : monthDay(b.at)));
    s.style.setProperty('--c', l.color); s.style.setProperty('--w', l.wide + '%'); s.style.setProperty('--x', (100 - l.wide) * l.off + '%'); s.style.setProperty('--h', l.tall + 'px'); s.style.setProperty('--d', Math.min(8, n - 1 - i < 9 ? n - 1 - i : 8 - i) * .07 + 's');
    return open === b.key ? [s, page(b)] : [s];
  }), ...(n > SHOW ? [el('p', { className: 'under' }, `그 아래로 ${n - SHOW}권 더`)] : []));
  $('towerSend').hidden = $('towerNote').hidden = !n; if (fall || !line) say(!n ? 'none' : due ? 'due' : 'ok'); fall = false;
}
$('towerBack').addEventListener('click', () => nav.show('study'));
$('towerDog').addEventListener('click', () => { const { books, due } = towerOf(items(), today()); say(!books.length ? 'none' : due ? 'due' : 'ok'); });

// a picture of the pile without a single title on it
$('towerSend').addEventListener('click', async () => {
  const { books, cm } = towerOf(items(), today()), as = standsAs(cm), c = el('canvas', { width: 1080, height: 1350 }), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif", dog = new Image();
  dog.src = 'sprites/main-hearts.webp'; await dog.decode(); g.fillStyle = '#ece8fb'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#6f5ccf'; g.fillRect(0, 1250, 1080, 100); g.textAlign = 'center';
  const write = (s, y, size, color) => { g.font = `900 ${size}px ${F}`; const w = g.measureText(s).width; if (w > 960) g.font = `900 ${size * 960 / w}px ${F}`; g.fillStyle = color; g.fillText(s, 540, y); };
  const k = Math.min(12, books.length); let y = 1250;
  for (const b of books.slice(0, k).reverse()) { const l = look(b), h = l.tall * .95, w = 640 * l.wide / 100, x = 220 + (640 - w) * l.off; y -= h; g.fillStyle = l.color; g.strokeStyle = '#0f3557'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y, w, h, 9); g.fill(); g.stroke(); g.fillStyle = '#ffffffb0'; g.fillRect(x + 34, y + 5, 12, h - 10); g.fillRect(x + w - 46, y + 5, 12, h - 10); }
  const w = 250, h = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, y - h + 14, w, h);
  write('내 지식 탑', 110, 60, '#0f3557'); write(`${cm}cm`, 230, 120, '#6f5ccf'); write(`책 ${books.length}권${as.over ? `, ${as.over}보다 높다` : ''}`, 300, 46, '#0f3557'); write('코롱이 책상, dungsk.github.io/kolong-desk', 1315, 34, '#fff');
  const text = `내 지식 탑 ${cm}cm, 책 ${books.length}권${as.over ? `. ${as.over}보다 높아` : ''}`, url = location.origin + location.pathname, file = await new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-tower.png', { type: 'image/png' })), 'image/png'));
  try { if (navigator.canShare?.({ files: [file] })) await navigator.share({ text, url, files: [file] }); else saveBlob(file, file.name); } catch (e) { if (e.name !== 'AbortError') saveBlob(file, file.name); }
});
