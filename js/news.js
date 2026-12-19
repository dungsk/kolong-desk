// 코롱 일보: this week on one page. Counting is in core.js, the sentences in texts.js.
import { weekNews, firstWeek, weekStart, addDays, today, monthDay, parse } from './core.js';
import { stories, ads, sky } from './texts.js';
const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const DATA = { bones: load('kolong-bones'), focus: load('kolong-focus-v1'), games: load('kolong-gamepay'), court: load('kolong-court-v1') };
const NOW = weekStart(today()), FIRST = firstWeek(DATA, today()), gap = (a, b) => Math.round((parse(b) - parse(a)) / 6048e5);
let week = NOW, paper = null;
const sums = f => [['집중', f.min, '분'], ['공부', f.study + f.review, '줄'], ['일기', f.diary, '일'], ['알바', f.jobs, '건'], ['게임 월급', f.won, '원'], ['석방', f.freed, '건'], ['산책', f.walk, '걸음'], ['명상', f.med, '번']].filter(s => s[1]).map(([k, v, u]) => [k, v.toLocaleString('ko-KR') + u]);
function show() {
  const f = weekNews(DATA, week), [lead, ...rest] = stories(f), on = f.days.filter(Boolean).length; paper = { f, lead, rest, on, no: gap(FIRST, week) + 1 };
  $('no').textContent = `제${paper.no}호`; $('when').textContent = `${monthDay(f.from)}부터 ${monthDay(f.to)}까지`; $('sky').textContent = `코롱이 날씨 ${sky(on)}`;
  $('older').disabled = week <= FIRST; $('newer').disabled = week >= NOW;
  const L = $('lead'), img = L.querySelector('img'); L.querySelector('h2').textContent = lead.head; img.src = `sprites/${lead.img}.webp`; L.querySelector('figcaption').textContent = lead.cap; L.querySelector('article > p').textContent = lead.body;
  $('more').replaceChildren(...rest.slice(0, 4).map(s => el('article', {}, el('h2', { textContent: s.head }), el('p', { textContent: s.body }))));
  $('days').replaceChildren(...f.days.map((d, i) => { const day = addDays(f.from, i); return el('li', { className: d ? 'on' : day <= today() ? 'off' : '', textContent: '월화수목금토일'[i], ariaLabel: `${monthDay(day)} ${d ? '기록 있음' : '기록 없음'}` }); }));
  $('sums').replaceChildren(...sums(f).map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))); $('week').querySelector('h2').textContent = week === NOW ? '이번 주 출석부' : '그 주 출석부';
  $('adBox').hidden = week !== NOW; $('ads').replaceChildren(...ads(f).map(a => el('a', { href: a.url }, el('b', { textContent: a.head }), el('span', { textContent: a.body }), el('u', { textContent: a.act }))));
}
for (const [id, d] of [['older', -7], ['newer', 7]]) $(id).addEventListener('click', () => { week = addDays(week, d); show(); scrollTo(0, 0); });

// ---------- the front page as a picture ----------
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function page() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif", INK = '#17181b'; c.width = 1080; c.height = 1350; g.fillStyle = '#e9e7e1'; g.fillRect(0, 0, 1080, 1350);
  const font = (w, s) => { g.font = `${w} ${s}px ${F}`; }, say = (t, x, y, w, s, al = 'left', color = INK) => { font(w, s); g.textAlign = al; g.fillStyle = color; g.fillText(t, x, y); };
  const lines = (t, w, s, max) => { font(w, s); const out = []; let row = ''; for (const word of t.split(' ')) { if (row && g.measureText(`${row} ${word}`).width > max) { out.push(row); row = word; } else row = row ? `${row} ${word}` : word; } return [...out, row]; };
  const { f, lead, rest, on, no } = paper; say(`제${no}호`, 60, 62, 600, 28); say(`${monthDay(f.from)}부터 ${monthDay(f.to)}까지`, 540, 62, 600, 28, 'center'); say('값 뼈다귀 한 개', 1020, 62, 600, 28, 'right');
  g.letterSpacing = '-14px'; say('코롱 일보', 533, 232, 900, 190, 'center'); g.letterSpacing = '0px'; g.fillStyle = INK; g.fillRect(60, 268, 960, 7); g.fillRect(60, 280, 960, 2);
  let y = 362; const head = lines(lead.head, 900, 72, 960); for (const r of head) { say(r, 60, y, 900, 72); y += 86; } y -= 50;
  const ph = 400; g.fillStyle = '#bab8b1'; g.fillRect(60, y, 960, ph); const dog = await picture(`sprites/${lead.img}.webp`), h = Math.min(370, 800 * dog.naturalHeight / dog.naturalWidth), w = h * dog.naturalWidth / dog.naturalHeight; g.save(); g.beginPath(); g.rect(60, y, 960, ph); g.clip(); g.filter = 'grayscale(1) contrast(1.25)'; g.drawImage(dog, 540 - w / 2, y + ph - h + 14, w, h); g.filter = 'none'; g.fillStyle = '#17181b26'; for (let a = 60; a < 1020; a += 9) for (let b = y; b < y + ph; b += 9) { g.beginPath(); g.arc(a + 4, b + 4, 2.4, 0, 7); g.fill(); } g.restore();
  y += ph + 36; say(lead.cap, 60, y, 600, 26, 'left', '#45464c'); y += 52; for (const r of lines(lead.body, 500, 32, 960).slice(0, 3)) { say(r, 60, y, 500, 32); y += 46; }
  const left = 1180 - y; if (rest[0] && left > 70) { g.fillStyle = INK; g.fillRect(60, y - 14, 960, 2); y += 42; for (const r of lines(rest[0].head, 900, 42, 960).slice(0, left > 130 ? 2 : 1)) { say(r, 60, y, 900, 42); y += 52; } y -= 4; for (const r of lines(rest[0].body, 500, 30, 960)) if (y < 1166) { say(r, 60, y, 500, 30); y += 42; } }
  g.fillStyle = INK; g.fillRect(60, 1180, 960, 4); f.days.forEach((d, i) => { const x = 60 + i * 72; g.lineWidth = 2; g.strokeStyle = INK; g.strokeRect(x, 1204, 62, 62); if (d) { g.strokeStyle = '#c4182f'; g.lineWidth = 4; g.beginPath(); g.arc(x + 31, 1235, 25, 0, 7); g.stroke(); say('참', x + 31, 1246, 900, 30, 'center', '#c4182f'); } else say('월화수목금토일'[i], x + 31, 1245, 700, 26, 'center', '#8d8b84'); });
  say(`코롱이 날씨 ${sky(on)}`, 1020, 1248, 800, 36, 'right'); say('dungsk.github.io/kolong', 540, 1318, 600, 26, 'center', '#45464c'); return new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-news.png', { type: 'image/png' })), 'image/png'));
}
$('send').addEventListener('click', async () => {
  const note = s => { $('send').textContent = s; setTimeout(() => { $('send').textContent = '신문 보내기'; }, 1800); }, text = `[코롱 일보 제${paper.no}호] ${paper.lead.head}`;
  try { const file = await page(); if (navigator.share) { const d = { text }; if (navigator.canShare?.({ files: [file] })) d.files = [file]; await navigator.share(d); return; } const a = el('a', { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); note('그림으로 저장했어요'); } catch (e) { if (e.name !== 'AbortError') note('화면을 캡처해 주세요'); }
});
show();
