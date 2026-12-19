// 코롱 연말 대상: I own up to what I did this year, Korong opens envelopes, and everyone ends with the same grand prize.
// The certificate below works for a friend too. Names stay in this page; only the prizes I won are kept.
import { showYear, pickWins, today, dateLabel } from './core.js';
import { reward } from './bones.js';
const $ = id => document.getElementById(id), KEY = 'kolong-award-v1', any = a => a[Math.random() * a.length | 0], year = showYear(today());
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const DID = [ // [what I did, the prize, the reason on the certificate]
  ['헬스장 끊고 세\u00a0번도 안 갔다', '헬스장 기부상', '운동은 세 번 하고 회비는 열두 달을 냈습니다. 덕분에 러닝머신이 새것처럼 반짝입니다.'],
  ['배달비 아끼려다 더 시켰다', '최소 주문 달성상', '배달비 삼천 원을 아끼려고 만 원어치를 더 담았습니다. 아무도 이 계산을 못 따라 합니다.'],
  ['알람을 다 끄고 또 잤다', '알람 진압상', '오 분 간격으로 몰려온 알람 다섯을 눈도 안 뜨고 모두 제압했습니다.'],
  ['내가 팔자마자 올랐다', '상승 신호탄상', '본인이 팔면 오른다는 법칙을 올해도 몸으로 증명했습니다. 남은 주주 일동이 고마워합니다.'],
  ['영상을 저장만 하고 안 봤다', '영상 보존상', '나중에 볼 영상 수백 개를 한 번도 열지 않고 새것 그대로 지켰습니다.'],
  ['약속이 취소돼서 신났다', '속으로 만세상', '아쉽다고 답장하면서 이미 잠옷을 입고 있었습니다. 표정 관리가 훌륭했습니다.'],
  ['퇴사한다고 말만 했다', '퇴사 예고상', '예고편만 열 번 내보내고 본편은 끝까지 공개하지 않았습니다. 내일도 출근합니다.'],
  ['무표정으로 ㅋㅋㅋ 쳤다', '키읔 연기상', '얼굴은 하나도 안 움직이고 키읔 스무 개를 보냈습니다. 상대는 웃은 줄 압니다.'],
  ['장바구니만 채우고 안 샀다', '장바구니 창고장상', '사지도 않을 물건을 철마다 새로 들이며 창고를 성실히 지켰습니다.'],
  ['다이어트는 내일부터였다', '내일의 주인공상', '내일부터 하겠다는 약속을 하루도 빠짐없이 지켰습니다. 내일도 내일부터입니다.'],
  ['누워서 폰을 얼굴에 떨궜다', '코뼈 투혼상', '떨어지는 휴대폰을 얼굴로 받아 냈습니다. 액정은 무사합니다.'],
  ['배 안 고픈데 냉장고 열었다', '냉장고 순찰상', '달라진 게 없는 걸 알면서도 하루 여섯 번씩 문을 열어 확인했습니다.'],
];
const CLEAN = ['', '무사고상', '열두 가지를 물었는데 하나도 안 걸렸습니다. 거짓말이 의심되지만 증거가 없습니다.'];
const GRAND = ['', '올해도 버텼다 대상', '별일이 다 있었는데도 결국 연말까지 왔습니다. 그거면 대상감입니다.'];
const GIFTS = [
  ['출발했어상', '지금 출발했다는 말을 늘 침대에서 해 주었습니다.'], ['답장 장인상', '사흘을 기다려 받은 답장은 두 글자였습니다. ㅇㅇ'],
  ['밥 먹었냐상', '일 년 내내 밥은 먹었냐고 물어봐 주었습니다. 덕분에 잘 먹었습니다.'], ['맛집 길잡이상', '데려간 집마다 맛있었습니다. 덕분에 저는 메뉴 고르는 법을 잊었습니다.'],
  ['월급 동지상', '같은 날 월급을 받고 같은 날 다 썼습니다. 내년에도 같이 버팁시다.'], ['옆자리 지킴이상', '힘들다고 했을 때 아무 말 없이 옆에 있어 주었습니다. 고맙습니다.'],
];
const YES = ['나도!', '후보 등록!', '그럴 줄 알았어', '심사위원 술렁', '솔직해서 가산점', '관객이 공감했어'], NO = ['정말?', '눈 보고 말해', '일단 믿을게', '흠, 그래'];
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.year === year && Array.isArray(s.won) ? s.won.filter(i => Number.isInteger(i) && i >= -2 && i < DID.length) : []; } catch (e) { return []; } };
const prize = i => i === -1 ? CLEAN : i === -2 ? GRAND : DID[i];
let won = load(), yes = [], at = 0, busy = false, ac = null;

// ---------- sound ----------
function sound(fn) { try { ac = ac || new AudioContext(); ac.resume(); fn(ac.currentTime); } catch (e) { /* a silent show */ } }
const noise = (t, len, f, v) => { const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const n = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; n.connect(q).connect(g).connect(ac.destination); n.start(t); };
const note = (t, f, len, v = .13, type = 'sawtooth') => { const o = ac.createOscillator(), q = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = 2400; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.setValueAtTime(v, t + len * .6); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(q).connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
const clap = (n, len) => sound(t => { for (let i = 0; i < n; i++) noise(t + Math.random() * len, .05, 1100 + Math.random() * 1400, .3); });
const roll = len => sound(t => { for (let q = 0; q < len; q += .042) noise(t + q, .06, 240, .25 + q / len * .7); });
const fanfare = big => sound(t => { noise(t, .9, 5200, .5); [[0, 392], [.11, 392], [.22, 392], [.33, 523], [.33, 659], [.33, 784], ...(big ? [[.75, 587], [.75, 698], [1, 659], [1, 784], [1, 1047]] : [])].forEach(([d, f]) => note(t + d, f, d < .33 ? .1 : big && d >= 1 ? .9 : .4, .08)); });

// ---------- the stage ----------
const keys = (...list) => { $('keys').replaceChildren(...list.map(([text, fn, dim]) => { const b = el('button', { type: 'button', textContent: text, className: dim ? 'dim' : '' }); b.addEventListener('click', fn); return b; })); };
function card(top, big, why = '') { $('top').textContent = top; $('big').textContent = big; $('why').textContent = why; $('card').hidden = false; $('envelope').hidden = true; $('card').classList.remove('in'); void $('card').offsetWidth; $('card').classList.add('in'); }
function host(pose, say) { $('dog').src = `sprites/${pose}.webp`; $('say').textContent = say; $('dog').classList.remove('hop'); void $('dog').offsetWidth; $('dog').classList.add('hop'); }
const mood = (...c) => { document.body.className = c.join(' '); };
let calmer = 0; const cheer = ms => { document.body.classList.add('clap'); clearTimeout(calmer); calmer = setTimeout(() => document.body.classList.remove('clap'), ms); };
function confetti(n) { const r = $('screen').getBoundingClientRect(); for (let i = 0; i < n; i++) { const b = el('i', { className: 'bit' }), a = Math.random() * 6.3, v = 90 + Math.random() * 220; b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${any(['#ffd45c', '#e3263a', '#fff', '#8fb0ff', '#6fdc9a'])};--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v + 150}px;--r:${Math.random() * 900 - 450}deg`; document.body.append(b); setTimeout(() => b.remove(), 1600); } }
$('crowd').replaceChildren(...Array.from({ length: 5 }, (_, i) => { const s = el('span', {}, el('img', { src: 'sprites/front.webp', alt: '' }), el('i')); s.style.cssText = `--d:${i * -.11}s;--c:${['#ff6f91', '#ffd45c', '#7fe0ff', '#ff9d4d', '#a6ff9a'][i]};--a:${[-14, 9, -5, 12, -9][i]}deg`; return s; }));

function intro() {
  mood(); $('maker').hidden = !won.length; $('mineBox').hidden = !won.length;
  card(`${year}년`, won.length ? `올해 상을 ${won.length}개 받았어요` : '올해 저지른 일을 자수하면 상을 드려요', won.length ? '아래에서 상장을 보내 보세요' : ''); host(won.length ? 'love' : 'front', won.length ? '또 왔네!' : '시작할까?');
  keys([won.length ? '시상식 다시 하기' : '시상식 시작', start], ['친구한테 상 주기', () => { openMaker(); pick(GIFTS[0], $('gifts').firstChild); $('maker').scrollIntoView({ behavior: 'smooth' }); }, true]);
}
function start() { yes = []; at = 0; $('maker').hidden = true; clap(26, .8); cheer(700); ask(); }
function ask() { mood(...(document.body.classList.contains('clap') ? ['clap'] : [])); card(`${at + 1} / ${DID.length}`, DID[at][0]); if (!at) host('main', '솔직하게!'); keys(['있다', () => answer(true)], ['없다', () => answer(false), true]); }
function answer(y) {
  if (y) { yes.push(at); host(any(['main-hearts', 'love', 'main']), any(YES)); clap(12, .3); cheer(450); navigator.vibrate?.(12); } else { host(any(['curious', 'surprised']), any(NO)); sound(t => note(t, 196, .12, .08, 'triangle')); }
  if (++at < DID.length) return ask();
  won = [...(yes.length ? pickWins(yes, Math.random) : [-1]), -2]; at = 0; seal();
}
function seal() { // an envelope waits; a tap starts the drums
  const grand = won[at] === -2; mood('hush'); $('card').hidden = true; $('envelope').hidden = false; $('envelope').className = ''; host(grand ? 'surprised' : 'curious', grand ? '이제 대상!' : at ? '다음 상!' : '첫 번째 상!'); busy = false; keys([grand ? '대상 봉투 열기' : '봉투 열기', open]);
}
function open() {
  if (busy) return; busy = true; const i = won[at], grand = i === -2, len = grand ? 1.5 : .8; $('keys').firstChild.textContent = '두구두구두구'; $('envelope').classList.add('shake'); roll(len);
  setTimeout(() => { $('envelope').className = 'open'; }, len * 1000);
  setTimeout(() => {
    const [, title, why] = prize(i); mood('won', ...(grand ? ['grand'] : [])); card(grand ? `${year}년 코롱 연말 대상` : `${['첫', '두', '세'][at]} 번째 상`, title, why); host(grand ? 'love' : 'main-hearts', grand ? '수고했어!' : '축하해!'); fanfare(grand); clap(grand ? 70 : 34, grand ? 2 : 1); cheer(grand ? 2600 : 1300); confetti(grand ? 60 : 26); navigator.vibrate?.(grand ? [30, 40, 60] : 30); busy = false;
    if (!grand) { at++; keys(['다음 상', seal]); return; }
    try { localStorage.setItem(KEY, JSON.stringify({ year, won })); } catch (e) { /* the show still counts */ } reward(`award:${year}`, 30, '연말 대상');
    openMaker(); keys(['상장 받기', () => $('maker').scrollIntoView({ behavior: 'smooth' })], ['처음으로', intro, true]);
  }, len * 1000 + 420);
}

// ---------- the certificate ----------
const ctx = $('cert').getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif", dog = new Image(); dog.onload = () => paint(); dog.src = 'sprites/love.webp';
function lines(str, max) { // break between words, and inside a word only when it is wider than the sheet
  const out = []; let row = ''; for (const w of str.split(/\s+/)) { const next = row ? `${row} ${w}` : w; if (ctx.measureText(next).width <= max) { row = next; continue; } if (row) out.push(row); row = ''; for (const ch of w) { if (ctx.measureText(row + ch).width > max) { out.push(row); row = ''; } row += ch; } } if (row) out.push(row); return out;
}
function paint() {
  const g = ctx, to = $('to').value.trim() || '이 상의 주인', title = $('title').value.trim() || '상 이름', why = $('reason').value.trim() || '상 주는 이유', ink = '#2b1a12', gold = '#c3922e';
  const t = (x, y, size, str, color = ink, align = 'center', max = 820, weight = 900) => { g.textAlign = align; g.font = `${weight} ${size}px ${F}`; const w = g.measureText(str).width; if (w > max) g.font = `${weight} ${size * max / w}px ${F}`; g.fillStyle = color; g.fillText(str, x, y); };
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = gold; g.lineWidth = 26; g.strokeRect(42, 42, 996, 1266); g.lineWidth = 5; g.strokeRect(74, 74, 932, 1202); g.fillStyle = gold; for (const [x, y] of [[74, 74], [1006, 74], [74, 1276], [1006, 1276]]) { g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 40, y); g.lineTo(x, y + 40); g.lineTo(x - 40, y); g.fill(); }
  t(540, 246, 128, '상  장'); t(540, 366, 70, title, '#b5142a'); g.fillStyle = gold; g.fillRect(420, 408, 240, 5); t(930, 508, 60, to, ink, 'right', 640);
  g.font = `600 44px ${F}`; let rows = lines(why, 780), size = 44; if (rows.length > 5) { size = 36; g.font = `600 ${size}px ${F}`; rows = lines(why, 780); } rows.slice(0, 7).forEach((r, i) => t(150, 616 + i * size * 1.6, size, r, ink, 'left', 800, 600)); t(150, 634 + rows.slice(0, 7).length * size * 1.6, size, '그래서 이 상장을 드립니다.', ink, 'left', 800, 600);
  t(540, 1076, 40, `${today().slice(0, 4)}년 ${dateLabel(today()).replace(/ \S+요일$/, '')}`, ink, 'center', 800, 600); t(590, 1180, 50, '심사위원장 코롱이', ink, 'center', 460); g.save(); g.translate(862, 1162); g.rotate(-.1); g.strokeStyle = '#d3202f'; g.lineWidth = 8; g.strokeRect(-52, -52, 104, 104); t(0, -6, 40, '코롱', '#d3202f'); t(0, 38, 40, '이인', '#d3202f'); g.restore();
  if (dog.complete && dog.naturalWidth) { const h = 178; g.drawImage(dog, 112, 1046, h * dog.naturalWidth / dog.naturalHeight, h); } t(540, 1256, 26, '코롱 연말 대상, dungsk.github.io/kolong-desk/award.html', '#8a6a3c', 'center', 860, 600);
}
function pick([title, why], b) { $('title').value = title; $('reason').value = why; for (const o of document.querySelectorAll('.picks button')) o.setAttribute('aria-pressed', o === b); paint(); }
const chips = (box, list) => box.replaceChildren(...list.map(p => { const b = el('button', { type: 'button', textContent: p[0] }); b.setAttribute('aria-pressed', false); b.addEventListener('click', () => pick(p, b)); return b; }));
function openMaker() { $('maker').hidden = false; $('mineBox').hidden = !won.length; chips($('mine'), won.map(i => prize(i).slice(1))); chips($('gifts'), GIFTS); if (won.length) pick(prize(won.at(-1)).slice(1), $('mine').lastChild); }
for (const id of ['to', 'title', 'reason']) $(id).addEventListener('input', paint);
const file = () => new Promise(ok => { paint(); $('cert').toBlob(b => ok(new File([b], 'korong-award.png', { type: 'image/png' })), 'image/png'); });
const told = (b, text, back) => { b.textContent = text; setTimeout(() => { b.textContent = back; }, 1800); };
async function keep() { const a = el('a', { href: URL.createObjectURL(await file()), download: 'korong-award.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
$('keep').addEventListener('click', async () => { await keep(); told($('keep'), '저장했어요', '그림 저장'); });
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const to = $('to').value.trim(), url = location.origin + location.pathname, text = `${to ? `${to}, ` : ''}${$('title').value.trim() || '상장'} 받으세요`;
  try { const f = await file(); if (navigator.canShare?.({ files: [f] })) await navigator.share({ text, url, files: [f] }); else { await keep(); told($('send'), '그림으로 저장했어요', '상장 보내기'); } } catch (err) { if (err.name !== 'AbortError') told($('send'), '그림 저장을 눌러 주세요', '상장 보내기'); }
});
document.fonts.ready.then(paint); if (won.length) openMaker(); intro();
