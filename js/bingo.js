// 새해 빙고: sixteen small promises on one sheet, a paw stamp for each one done. 2027 is a sheep year and Korong keeps being mistaken for one.
// Lines are counted in core.js. The sheet stays on this device.
import { goalYear, bingoLines, today, dateLabel } from './core.js';
import { reward } from './bones.js';
const $ = id => document.getElementById(id), KEY = 'kolong-bingo-v1', any = a => a[Math.random() * a.length | 0], N = 16;
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const GOALS = ['물 한 잔 먼저 마시기', '계단으로 한 층', '배달 한 번 참기', '안 쓰는 구독 끊기', '친구한테 먼저 연락', '폰 없이 눕기', '책 세 쪽 읽기', '헬스장 입구까지 가기', '영수증 한 장 읽기', '비상금 만 원 넣기', '엄마한테 전화', '이불 개기', '저장한 영상 하나 보기', '장바구니 비우기', '10분 걷기', '일기 한 줄', '하늘 사진 찍기', '치과 예약하기', '과일 하나 먹기', '회식 한 번 거절', '안 입는 옷 버리기', '칭찬 한 번 하기', '알람 한 번에 깨기', '적금 하나 만들기', '노래 한 곡 다 듣기', '메일함 비우기', '커피 한 잔 건너뛰기', '혼자 맛있는 거 먹기', '9시 전에 퇴근', '택시 대신 지하철'];
const SAY = { new: ['저 양 아닌데요', '뿔은 빌린 거예요', '메에... 아니 멍'], stamp: ['잘했메에', '도장 쾅!', '하나 했다!', '이게 되네'], line: ['빙고다 메에!', '한 줄 끝!'], back: ['오늘은 뭐 했어?', '아직도 양 아니에요'], all: ['나 이제 양 할래'] };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const year = goalYear(today()), load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.year === year && Array.isArray(s.cells) && s.cells.length === N && s.on && typeof s.on === 'object' ? s : null; } catch (e) { return null; } };
let s = load() || { year, cells: mix(GOALS).slice(0, N), on: {}, set: false }, at = -1, editing = !s.set, ac = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { $('line').textContent = '저장이 안 돼요. 저장 공간을 확인해 주세요'; } };
const say = k => { $('say').textContent = any(SAY[k]); $('sheep').classList.remove('hop'); void $('sheep').offsetWidth; $('sheep').classList.add('hop'); };
const done = () => Object.keys(s.on).length, lines = () => bingoLines(Object.keys(s.on).map(Number));

function thump(big) { // a rubber stamp on a desk, and three notes for a line
  try {
    ac = ac || new AudioContext(); ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + .12); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .22);
    if (big) [523, 659, 784, 1047].forEach((f, i) => { const p = ac.createOscillator(), v = ac.createGain(), at = t + .16 + i * .09; p.type = 'triangle'; p.frequency.value = f; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(.2, at + .01); v.gain.exponentialRampToValueAtTime(.001, at + .4); p.connect(v).connect(ac.destination); p.start(at); p.stop(at + .42); });
  } catch (e) { /* stamps silently */ }
}
function confetti(n) { const r = $('sheet').getBoundingClientRect(); for (let i = 0; i < n; i++) { const b = el('i', { className: 'bit' }), a = Math.random() * 6.3, v = 90 + Math.random() * 230; b.style.cssText = `left:${r.left + r.width / 2}px;top:${Math.min(innerHeight * .6, r.top + r.height / 2)}px;background:${any(['#ffd45c', '#f2402f', '#fff', '#8fb0ff'])};--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v + 150}px;--r:${Math.random() * 900 - 450}deg`; document.body.append(b); setTimeout(() => b.remove(), 1600); } }

function show(line) {
  const L = lines(), hit = new Set(L.flat()), n = done();
  $('board').replaceChildren(...s.cells.map((t, i) => { const on = !!s.on[i], b = el('button', { type: 'button', textContent: t, className: `${on ? 'on' : ''} ${i === at ? 'pick' : ''} ${hit.has(i) ? 'hit' : ''} ${t.length > 11 ? 'long' : ''}` }); b.style.setProperty('--r', `${(i * 37 % 23) - 13}deg`); if (!editing) b.setAttribute('aria-pressed', on); b.addEventListener('click', () => tap(i)); return el('li', {}, b); }));
  $('yr').textContent = year; $('start').hidden = !editing || at >= 0; $('mix').hidden = !!n; $('form').hidden = !editing || at < 0; $('after').hidden = editing; $('note').hidden = editing || at < 0; $('small').hidden = editing;
  $('line').textContent = line || (editing ? (at < 0 ? '마음에 안 드는 칸은 눌러서 바꾸기' : '짧고 쉬울수록 좋아요') : L.length ? `${n}칸 찍고 빙고 ${L.length}줄` : n ? `${n}칸 찍었어요. 한 줄이면 빙고!` : '하나라도 했으면 그 칸에 도장 쾅');
}
function tap(i) {
  if (editing) { at = at === i ? -1 : i; if (at >= 0) { $('goal').value = s.cells[i]; show(); $('form').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else show(); return; }
  if (s.on[i]) { at = at === i ? -1 : i; $('note').firstElementChild.textContent = `${dateLabel(s.on[i])}에 찍었어요`; show(); return; }
  const before = lines().length; at = -1; s.on[i] = today(); save(); const now = lines().length, got = now - before, all = done() === N; show();
  $('board').children[i].firstChild.classList.add('slam'); $('sheet').classList.remove('thud'); void $('sheet').offsetWidth; $('sheet').classList.add('thud'); thump(got > 0); navigator.vibrate?.(got ? [20, 40, 60] : 20); say(all ? 'all' : got ? 'line' : 'stamp');
  reward(`bingo:${year}-${i}`, 10, '빙고 한 칸'); if (got) { reward(`bingo:${year}-line${now}`, 40, '빙고 한 줄'); confetti(all ? 90 : 44); $('line').textContent = all ? '다 찍었다! 올해는 양이 인정합니다' : got > 1 ? `한 번에 ${got}줄 빙고!!` : now === 1 ? '빙고! 첫 줄이다' : `빙고! 모두 ${now}줄`; }
}
$('form').addEventListener('submit', e => { e.preventDefault(); const v = $('goal').value.trim().replace(/\s+/g, ' '); if (!v) { $('goal').focus(); return; } s.cells[at] = v; at = -1; if (s.set) save(); show(); });
$('other').addEventListener('click', () => { const left = GOALS.filter(g => !s.cells.includes(g)); $('goal').value = any(left.length ? left : GOALS); });
$('mix').addEventListener('click', () => { s.cells = mix(GOALS).slice(0, N); show(); say('new'); });
$('fix').addEventListener('click', () => { s.set = true; editing = false; at = -1; save(); say('back'); show(); scrollTo({ top: 0, behavior: 'smooth' }); });
$('edit').addEventListener('click', () => { editing = true; at = -1; show(); });
$('unstamp').addEventListener('click', () => { delete s.on[at]; at = -1; save(); show(); });

// ---------- the picture to send ----------
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function card() {
  const c = el('canvas', { width: 1080, height: 1350 }), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif", L = lines(), hit = new Set(L.flat()), X = 90, Y = 372, Q = 225;
  const t = (x, y, size, color, str, max = 960, al = 'center', w = 900) => { g.textAlign = al; g.font = `${w} ${size}px ${F}`; const m = g.measureText(str).width; if (m > max) g.font = `${w} ${size * max / m}px ${F}`; g.fillStyle = color; g.fillText(str, x, y); };
  g.fillStyle = '#ffc98a'; g.fillRect(0, 0, 1080, 300); g.fillStyle = '#f2402f'; g.beginPath(); g.arc(850, 210, 190, 0, 7); g.fill(); g.fillStyle = '#17305a'; g.fillRect(0, 300, 1080, 1050);
  const svg = new XMLSerializer().serializeToString($('sheep').querySelector('svg')).replace('viewBox', 'width="280" height="280" viewBox'), [dog, horn] = await Promise.all([picture('sprites/main.webp'), picture(`data:image/svg+xml,${encodeURIComponent(svg)}`)]), h = 280, w = h * dog.naturalWidth / dog.naturalHeight; g.drawImage(dog, 850 - w / 2, 46, w, h); g.drawImage(horn, 850 - h / 2, 46, h, h);
  t(90, 150, 96, '#17305a', `${year} 새해 빙고`, 560, 'left'); t(90, 232, 50, '#17305a', L.length ? `${done()}칸 찍고 빙고 ${L.length}줄` : `${done()}칸 찍었다`, 560, 'left', 800);
  g.fillStyle = '#fffaf0'; g.fillRect(X - 26, Y - 26, Q * 4 + 52, Q * 4 + 52); const paw = await picture(`data:image/svg+xml,${encodeURIComponent(decodeURIComponent(getComputedStyle(document.documentElement).getPropertyValue('--paw').match(/svg\+xml,([^"]*)/)[1]).replace('<svg', '<svg width="200" height="200" fill="#e3263a"').replace("stroke='#000'", "stroke='#e3263a'"))}`);
  s.cells.forEach((str, i) => {
    const x = X + i % 4 * Q, y = Y + (i / 4 | 0) * Q; if (hit.has(i)) { g.fillStyle = '#ffd9d2'; g.fillRect(x, y, Q, Q); } g.strokeStyle = '#17305a'; g.lineWidth = 5; g.strokeRect(x, y, Q, Q);
    g.font = `800 37px ${F}`; const rows = ['']; for (const p of str.split(' ')) { const k = rows.length - 1, next = rows[k] ? `${rows[k]} ${p}` : p; if (g.measureText(next).width <= Q - 26 || !rows[k]) rows[k] = next; else rows.push(p); } rows.slice(0, 4).forEach((r, j) => t(x + Q / 2, y + Q / 2 + 13 + (j - (Math.min(rows.length, 4) - 1) / 2) * 46, 37, s.on[i] ? '#4d607f' : '#17305a', r, Q - 20, 'center', 800));
    if (s.on[i]) { g.save(); g.globalAlpha = .55; g.translate(x + Q / 2, y + Q / 2); g.rotate(((i * 37 % 23) - 13) / 57.3); g.drawImage(paw, -92, -92, 184, 184); g.restore(); }
  });
  t(540, 1326, 30, '#c3d0e8', 'dungsk.github.io/kolong-desk/bingo.html', 900, 'center', 600); return new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-bingo.png', { type: 'image/png' })), 'image/png'));
}
$('send').addEventListener('click', async () => {
  const told = m => { $('send').textContent = m; setTimeout(() => { $('send').textContent = '빙고판 보내기'; }, 1800); }, n = lines().length, text = n ? `${year} 새해 빙고 ${n}줄 성공` : `${year} 새해 빙고, ${done()}칸 찍었다`, url = location.origin + location.pathname;
  try { const f = await card(); if (navigator.canShare?.({ files: [f] })) return await navigator.share({ text, url, files: [f] }); const a = el('a', { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); told('그림으로 저장했어요'); } catch (e) { if (e.name !== 'AbortError') told('화면을 캡처해 주세요'); }
});
addEventListener('storage', e => { if (e.key === KEY && !editing) { s = load() || s; show(); } });
show(); $('say').textContent = any(SAY[s.set ? 'back' : 'new']);
