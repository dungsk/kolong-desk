// 작심삼일 클럽: three days are a whole success. I tear one page a day; after three, another three.
// The counting is in core.js. What I write stays on this device, the weekly paper only gets the number of pages.
import { padAt, tearPage, newThing, YEAR_SETS, PAD, today, dateLabel, addDays } from './core.js';
import { reward } from './bones.js';
const $ = id => document.getElementById(id), KEY = 'kolong-three-v1', any = a => a[Math.random() * a.length | 0];
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && Array.isArray(s.days) && Array.isArray(s.sets) ? s : null; } catch (e) { return null; } };
let s = load() || { what: '', days: [], last: '', torn: 0, sets: [] }, form = !s.what, ac = null, saying = '';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { $('line').textContent = '저장이 안 돼요. 저장 공간을 확인해 주세요'; } };
const PICKS = ['물 한 잔 마시기', '일기 한 줄', '10분 걷기', '배달 참기', '책 두 쪽', '누워서 폰 안 보기', '스쿼트 열 개', '가계부 쓰기'];
const DAY = [ // what the page says on day 1, 2 and 3, and which Korong is on it
  ['main-hearts', ['시작이 반이다. 벌써 반 했다', '의욕은 첫날이 제일 싸다. 오늘 다 써라', '딱 사흘짜리 계약이다. 겁먹을 것 없다']],
  ['tired', ['귀찮으면 잘하고 있는 것이다', '둘째 날은 원래 재미없다. 재미없게 해라', '어제의 내가 벌인 일, 오늘의 내가 치운다']],
  ['surprised', ['오늘만 하면 그만둬도 된다', '작심삼일의 삼일이 바로 오늘이다', '여기까지 와서 안 하면 작심이틀이다']],
];
const REST = ['오늘 치 끝. 이제 누워도 된다', '내일 걱정은 내일의 내가 한다', '더 하지 마라. 내일 할 게 없어진다'];
const set = (box, date, num, unit) => { box.querySelector('.date').textContent = date; const n = box.querySelector('.num'); n.textContent = num; n.classList.toggle('word', num.length > 1); box.querySelector('.unit').textContent = unit; };
function show(line) {
  const t = today(), p = padAt(s, t), P = $('page'), fresh = !s.what || form, sets = s.sets.length, full = p.done && !s.days.length && !fresh;
  P.classList.toggle('done', p.done && !fresh && !full); P.disabled = p.done && !fresh;
  if (fresh) { set(P, '하나만 정하면 시작', '사흘', ''); P.querySelector('.what').textContent = ''; } else if (full) { set(P, dateLabel(t), '끝!', ''); P.querySelector('.what').textContent = s.what; }
  else { set(P, p.done ? `${dateLabel(addDays(t, 1))}에 뜯기` : dateLabel(t), String(p.page), '일째'); P.querySelector('.what').textContent = s.what; }
  const [dog, say] = fresh ? ['curious', ['평생 하라는 말은 안 한다']] : full ? ['love', ['작심삼일 성공. 사흘을 다 채운 사람이다']] : p.done ? ['lying', REST] : DAY[p.page - 1]; if (!say.includes(saying)) saying = any(say);
  P.querySelector('img').src = `sprites/${dog}.webp`; P.querySelector('q').textContent = saying; P.setAttribute('aria-label', fresh ? '달력' : p.done ? `${s.what}, 오늘 치는 뜯었어요` : `${p.page}일째 ${s.what}, 뜯기`);
  set($('next'), '', full || p.page >= PAD ? '끝!' : String(p.page + 1), full || p.page >= PAD ? '' : '일째');
  $('tear').hidden = fresh || p.done; $('after').hidden = !full; $('form').hidden = !fresh; $('change').hidden = fresh || full; $('change').textContent = '바꾸기'; $('send').hidden = !s.torn;
  $('line').textContent = line || (fresh ? (s.torn ? '이번엔 뭘 사흘만 해 볼까?' : '사흘만 하면 성공이에요') : full ? `${sets === 1 ? '첫' : sets} 번째 작심삼일!` : p.done ? '오늘 거 끝. 내일 또 뜯자' : p.lost ? `작심${['하루', '이틀'][p.lost - 1]}도 작심이지! 새 묶음 꺼냈어` : p.page === PAD ? '오늘만 뜯으면 성공이야' : '하고 나서 위로 쭉 뜯어!');
  $('yearHead').textContent = sets ? `작심삼일 ${sets}번` : '첫 칸 채우기'; const left = YEAR_SETS - sets;
  $('yearLine').textContent = left <= 0 ? `${YEAR_SETS}칸을 다 채웠어요. 사흘씩 1년을 했어요` : sets ? `한 칸이 사흘이에요. ${left}칸 더 채우면 1년` : `한 칸이 사흘이에요. ${YEAR_SETS}칸이면 1년이 돼요`;
  $('cells').replaceChildren(...Array.from({ length: YEAR_SETS }, (_, i) => { const c = el('li', { className: i < sets ? 'on' : i === sets && p.n ? 'now' : '' }); if (c.className === 'now') c.style.setProperty('--f', `${p.n / PAD * 100}%`); return c; })); $('cells').setAttribute('aria-label', `${YEAR_SETS}칸 중 ${Math.min(sets, YEAR_SETS)}칸`);
  const count = new Map(); for (const [w] of s.sets) count.set(w, (count.get(w) || 0) + 1); $('pastBox').hidden = !count.size;
  $('past').replaceChildren(...[...count].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w, n]) => el('li', {}, w, el('span', { textContent: `${n}번` }))));
}

// ---------- tearing ----------
function rip() { // paper: noise that climbs, with a few snags in it
  try {
    ac = ac || new AudioContext(); ac.resume(); const t = ac.currentTime, len = .42, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const q = i / d.length; d[i] = (Math.random() * 2 - 1) * (.35 + .65 * Math.abs(Math.sin(q * 46 + Math.sin(q * 17) * 3))) * Math.min(1, q * 14) * (1 - q) ** .7; }
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(5200, t + len); g.gain.value = .75; n.connect(f).connect(g).connect(ac.destination); n.start(t);
  } catch (e) { /* tears silently */ }
}
function confetti() { const r = $('pad').getBoundingClientRect(); for (let i = 0; i < 34; i++) { const b = el('i', { className: 'bit' }), a = Math.random() * 6.3, v = 90 + Math.random() * 190; b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${any(['#ffd23e', '#e3263a', '#fff', '#8fb0ff'])};--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v + 120}px;--r:${Math.random() * 900 - 450}deg`; document.body.append(b); setTimeout(() => b.remove(), 1500); } }
function tear(dx = 60) {
  const t = today(), r = tearPage(s, t); if (form || !r.torn) return;
  const ghost = $('page').cloneNode(true); ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true'); ghost.disabled = true; ghost.className = 'page fly'; ghost.style.transform = ''; ghost.style.setProperty('--x', `${dx < 0 ? -34 : 34}vw`); ghost.style.setProperty('--r', `${dx < 0 ? -55 : 55}deg`); $('pad').append(ghost); setTimeout(() => ghost.remove(), 800);
  s = r.s; save(); reward(`three:${t}`, 20, '작심삼일 한 장'); rip(); navigator.vibrate?.([12, 20, 30]); saying = ''; show(); $('page').classList.remove('drop'); void $('page').offsetWidth; $('page').classList.add('drop');
  if (r.full) { document.body.classList.remove('cheer'); void document.body.offsetWidth; document.body.classList.add('cheer'); confetti(); }
}
let grab = null, dragged = false;
$('page').addEventListener('pointerdown', e => { if (form || $('page').disabled) return; grab = [e.clientX, e.clientY]; dragged = false; $('page').setPointerCapture(e.pointerId); });
$('page').addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1], d = Math.hypot(dx, dy); if (d > 8) dragged = true; $('page').style.transform = `translate(${dx * .25}px,${dy * .3}px) rotate(${Math.max(-16, Math.min(16, dx * .09))}deg)`; if (d > 96) { grab = null; $('page').style.transform = ''; tear(dx); } });
for (const k of ['pointerup', 'pointercancel']) $('page').addEventListener(k, () => { grab = null; $('page').style.transform = ''; });
$('page').addEventListener('click', () => { if (form) $('what').focus(); else if (!dragged) { $('line').textContent = '쭉 잡아당겨서 뜯기!'; } }); // a tap alone must not spend the day
$('page').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); } });
$('tear').addEventListener('click', () => tear());

// ---------- choosing ----------
$('picks').replaceChildren(...PICKS.map(p => { const b = el('button', { type: 'button', textContent: p }); b.addEventListener('click', () => { $('what').value = p; $('warn').hidden = true; $('go').focus({ preventScroll: true }); }); return b; }));
$('form').addEventListener('submit', e => { e.preventDefault(); const w = $('what').value.trim().replace(/\s+/g, ' '); $('warn').hidden = !!w; if (!w) { $('warn').textContent = '하나만 적어 주세요. 작을수록 좋아요'; $('what').focus(); return; } s = newThing(s, w); form = false; saying = ''; save(); document.activeElement?.blur(); show(); scrollTo({ top: 0, behavior: 'smooth' }); });
const ask = () => { form = true; saying = ''; $('what').value = ''; show(); $('what').focus(); };
$('other').addEventListener('click', ask);
$('again').addEventListener('click', () => { $('line').textContent = `좋아, 내일부터 ${s.sets.length + 1} 번째 사흘!`; const P = $('page'); set(P, `${dateLabel(addDays(today(), 1))}에 뜯기`, '1', '일째'); P.querySelector('img').src = 'sprites/lying.webp'; P.querySelector('q').textContent = any(REST); $('after').hidden = true; scrollTo({ top: 0, behavior: 'smooth' }); });
$('change').addEventListener('click', () => { if ($('change').textContent === '바꾸기' && padAt(s, today()).n) { $('change').textContent = '이번 묶음 버리고 바꾸기'; return; } ask(); });

// ---------- bragging ----------
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function card() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif", n = s.sets.length; c.width = 1080; c.height = 1350;
  const t = (x, y, size, color, str, max = 900) => { g.textAlign = 'center'; g.font = `900 ${size}px ${F}`; const w = g.measureText(str).width; if (w > max) g.font = `900 ${size * max / w}px ${F}`; g.fillStyle = color; g.fillText(str, x, y); }, box = (x, y, w, h, f, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.lineWidth = 9; g.strokeStyle = '#17181d'; g.stroke(); };
  g.fillStyle = '#1f4fd1'; g.fillRect(0, 0, 1080, 1350); t(540, 140, 96, '#ffd23e', '작심삼일 클럽'); box(200, 226, 680, 860, '#fff', 18); box(200, 210, 680, 850, '#fff', 18); box(184, 196, 712, 88, '#e3263a', 14); g.fillStyle = '#17181d'; g.beginPath(); g.arc(540, 184, 20, 0, 7); g.fill();
  t(540, 372, 46, '#17181d', n ? '작심삼일만' : '뜯은 달력'); t(540, 640, 300, '#e3263a', n ? `${n}번` : `${s.torn}장`, 600); t(540, 750, 58, '#17181d', s.what || '사흘만 하기', 600); const dog = await picture(`sprites/${n ? 'love' : 'main-hearts'}.webp`), h = 270, w = h * dog.naturalWidth / dog.naturalHeight; g.drawImage(dog, 540 - w / 2, 780, w, h);
  t(540, 1190, 56, '#fff', n ? `합치면 ${n * PAD}일이나 했다` : '사흘만 하면 성공이다'); t(540, 1296, 34, '#cbd8ff', '작심삼일 클럽, dungsk.github.io/kolong-desk/three.html'); return new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-three.png', { type: 'image/png' })), 'image/png'));
}
$('send').addEventListener('click', async () => {
  const note = m => { $('send').textContent = m; setTimeout(() => { $('send').textContent = '자랑하기'; }, 1800); }, n = s.sets.length, text = n ? `작심삼일 ${n}번 성공. 합치면 ${n * PAD}일이나 했다` : `작심삼일 하는 중. 달력 ${s.torn}장 뜯었다`, url = location.origin + location.pathname;
  try { const data = { text, url }; if (navigator.share) { const f = await card(); if (navigator.canShare?.({ files: [f] })) data.files = [f]; await navigator.share(data); return; } await navigator.clipboard.writeText(`${text}\n${url}`); note('글을 복사했어요'); } catch (e) { if (e.name !== 'AbortError') note('화면을 캡처해 주세요'); }
});
let day = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { const l = load(); if (l) s = l; if (today() !== day) { day = today(); saying = ''; } if (!form) show(); } }); // left open overnight, or torn in another tab
show();
