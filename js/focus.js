// 코롱이랑 집중: I work, and beside me Korong glues eyes on dolls, one doll every 10 seconds.
// He stops when I leave the page. The rules are in core.js; this file draws and listens.
import { DOLL_SEC, FOCUS_PAID, dolls, focusAt, backLine, addFocus, focusWeek, serve, today, WD, parse } from './core.js';
import { reward } from './bones.js';

const $ = id => document.getElementById(id);
const cv = $('view'), cx = cv.getContext('2d', { alpha: false });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = '#1d2b3f', rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const POSE = Object.fromEntries(['main', 'main-hearts', 'surprised', 'lying', 'tired'].map(n => { const i = new Image(); i.src = `sprites/${n}.webp`; return [n, i]; }));
const LOG = 'kolong-focus-v1', RUN = 'kolong-focus-run';
const load = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) || or; } catch (e) { return or; } };
const save = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) { /* storage refused: the timer still works */ } };

let W = 0, H = 0, z = 0, run = null, pose = 'main', poseT = 0, seen = 0, hop = null, pick = load('kolong-focus-min', 25);
const at = () => run ? focusAt(run, Date.now()) : { left: pick * 60, worked: 0, total: pick * 60 };

/* ---------- dolls: the same number always gives the same doll ---------- */
const FUR = ['#f2b880', '#ff9fb0', '#9fd3f5', '#c6e08a', '#ffd76e', '#cdb3f0', '#ffffff'];
const hash = n => { let h = (n + 1) * 2654435761 % 4294967296; h ^= h >>> 13; return Math.abs(h * 1274126177 % 4294967296); };
// now and then one goes wrong: 1 crooked, 2 three eyes, 3 sleeping, 4 looks like Korong
const oops = n => n % 17 === 9 ? 1 + hash(n) % 4 : 0;
function doll(g, n, x, y, r, eyes = 2, tilt = 0) {
  const odd = oops(n), c = odd === 4 ? '#fff' : FUR[hash(n) % FUR.length], ear = odd === 4 ? 2 : hash(n + 50) % 3;
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(r, r); g.lineWidth = .13; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
  const part = (c2, fn) => { g.beginPath(); fn(); g.fillStyle = c2; g.fill(); g.stroke(); };
  for (const s of [-1, 1]) { // ears: bear, cat, rabbit
    if (ear === 0) part(c, () => g.arc(s * .62, -.66, .32, 0, 7));
    else if (ear === 1) part(c, () => { g.moveTo(s * .9, -.3); g.lineTo(s * .78, -1.08); g.lineTo(s * .2, -.78); g.closePath(); });
    else part(c, () => g.ellipse(s * .36, -1, .2, .46, s * .2, 0, 7));
  }
  part(c, () => g.ellipse(0, 0, .94, .84, 0, 0, 7));
  g.fillStyle = '#ff7f9a66'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .58, .26, .17, .11, 0, 0, 7); g.fill(); }
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, .16, .1, .07, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, .24, .14, .2, 2.94); g.stroke();
  const spots = odd === 1 ? [[-.4, -.28], [.3, .04]] : odd === 2 ? [[-.4, -.06], [.4, -.06], [0, -.36]] : [[-.34, -.08], [.34, -.08]];
  spots.slice(0, eyes >= 2 ? 3 : eyes).forEach(([a, b]) => {
    if (odd === 3) { g.beginPath(); g.arc(a, b - .05, .13, .2, 2.94); g.stroke(); return; }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(a, b, .2, 0, 7); g.fill(); g.lineWidth = .08; g.stroke(); g.lineWidth = .13; g.fillStyle = INK; g.beginPath(); g.arc(a + .03, b + .04, .1, 0, 7); g.fill();
  });
  g.restore();
}

/* ---------- the room ---------- */
const table = () => Math.round(H * (H < 620 ? .5 : .47));
// how big everyone is drawn: leaves room for the clock, the goal and a speech bubble above Korong
const scale = () => clamp(Math.min(W / 420, (table() - 216) / 152), .62, 1.35);
// where the n-th finished doll sits in the crate, with a size that fits a whole session
function spot(n, count) {
  const x0 = 22, x1 = W - 22, top = table() + 46, bottom = H - 104, w = x1 - x0, h = bottom - top;
  const cell = clamp(Math.sqrt(w * h / Math.max(count, 40)) * .95, 15, 38), cols = Math.max(1, Math.floor(w / cell)), gap = w / cols, row = Math.floor(n / cols);
  return { x: x0 + gap * (n % cols + (row % 2 ? .62 : .38)), y: bottom - cell * .48 - row * cell * .88, r: cell * .5 };
}
let still = null, kept = { made: 0, count: 0 }; // kept: the pile of the session that just ended
function paint(g) {
  const T = table(), wall = g.createLinearGradient(0, 0, 0, T); wall.addColorStop(0, '#21584f'); wall.addColorStop(1, '#3a7d6d'); g.fillStyle = wall; g.fillRect(0, 0, W, T);
  const lx = W / 2, glow = g.createRadialGradient(lx, 30, 10, lx, 60, Math.max(W, 500) * .62); glow.addColorStop(0, '#fff0b8cc'); glow.addColorStop(.4, '#ffe9a044'); glow.addColorStop(1, '#ffe9a000'); g.fillStyle = glow; g.fillRect(0, 0, W, T);
  // a calendar and a note from the boss
  const s = scale(), card = (x, y, w, h, a, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#fffdf2'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 4); g.fill(); g.stroke(); fn(); g.restore(); };
  const say = (t, y, size, c = INK) => { g.fillStyle = c; g.font = `800 ${size}px 'Pretendard Variable',Pretendard,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, y); };
  card(W * .5 + Math.min(W * .34, 240), T - 118 * s, 78 * s, 62 * s, .05, () => { say('오늘 할 일', -16 * s, 12 * s, '#b23a48'); say('눈 붙이기', 4 * s, 14 * s); say('(인형 눈)', 20 * s, 11 * s); });
  // the crate under the table
  g.fillStyle = '#7b4e31'; g.fillRect(0, T, W, H - T); g.fillStyle = '#68402a'; for (let y = T + 60; y < H; y += 46) g.fillRect(0, y, W, 3);
  const wood = g.createLinearGradient(0, T, 0, T + 30); wood.addColorStop(0, '#e0a566'); wood.addColorStop(1, '#c4854a'); g.fillStyle = wood; g.fillRect(0, T, W, 30); g.fillStyle = INK; g.fillRect(0, T - 2, W, 3); g.fillRect(0, T + 29, W, 3);
  // a tray full of eyes
  const ex = W / 2 + 96 * s, ey = T - 2; g.fillStyle = '#e3eef2'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.ellipse(ex, ey - 7, 38 * s, 12 * s, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 13; i++) { const x = ex + (hash(i) % 56 - 28) * s, y = ey - 10 * s + (hash(i + 9) % 9 - 4) * s; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5 * s, 0, 7); g.fill(); g.lineWidth = 1.6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 1, y + 1, 2.4 * s, 0, 7); g.fill(); }
}
// everything that does not move this second, crate included
function backdrop(done, count) {
  const key = [cv.width, cv.height, done, count, !!run].join();
  if (still?.key !== key) { still = document.createElement('canvas'); still.width = cv.width; still.height = cv.height; still.key = key; const g = still.getContext('2d'); g.scale(cv.width / W, cv.width / W); paint(g); for (let i = 0; i < done; i++) { const p = spot(i, count); if (p.y > table() + 40) doll(g, i, p.x, p.y, p.r * .84, 2, (hash(i + 7) % 7 - 3) * .06); } }
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(still, 0, 0); cx.restore();
}
function draw(dt) {
  const t = at(), T = table(), s = scale(), work = run && !run.pausedAt, count = run ? dolls(t.total) : kept.count, made = run ? dolls(t.worked) : kept.made;
  if (made > seen) { hop = { n: made - 1, t: 0 }; seen = made; if (oops(made - 1)) say(['', '짝눈도 매력이다', '눈이 하나 남았길래', '얘는 벌써 잔다', '어디서 많이 본 얼굴'][oops(made - 1)]); }
  backdrop(hop ? made - 1 : made, count);
  poseT -= dt; const p = poseT > 0 ? pose : !run ? 'main' : run.pausedAt ? 'lying' : 'main', img = POSE[p], w = (p === 'lying' ? 190 : 136) * s;
  const nod = work && !calm ? Math.sin(z * 5) * 1.6 : Math.sin(z * 1.6) * 1.2;
  if (img.naturalWidth) { const h = w * img.naturalHeight / img.naturalWidth; cx.save(); cx.beginPath(); cx.rect(0, 0, W, T - 2); cx.clip(); cx.drawImage(img, W / 2 - 46 * s - w / 2, T - h + 12 * s + nod, w, h); cx.restore(); } // the table hides his feet
  // the doll on the table gets one eye halfway and the other just before it is done
  const f = run ? t.worked % DOLL_SEC / DOLL_SEC : 0, x = W / 2 + 40 * s, y = T - 18 * s, eyes = f > .86 ? 2 : f > .42 ? 1 : 0, r = 24 * s;
  doll(cx, made, x, y - Math.abs(Math.sin(f * 6.283)) * 1.5, r, eyes);
  if (work) for (const [a, b, side] of [[.22, .42, -1], [.62, .86, 1]]) if (f > a && f < b) { // an eye on its way from the tray
    const q = (f - a) / (b - a), ex = W / 2 + 92 * s + (x + side * 8 * s - W / 2 - 92 * s) * q, ey = T - 14 * s + (y - 2 * s - T + 14 * s) * q - Math.sin(q * 3.14) * 34 * s;
    cx.fillStyle = '#fff'; cx.strokeStyle = INK; cx.lineWidth = 2; cx.beginPath(); cx.arc(ex, ey, 5.4 * s, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = INK; cx.beginPath(); cx.arc(ex + 1, ey + 1, 2.6 * s, 0, 7); cx.fill();
  }
  if (hop) { // into the crate
    hop.t += dt * 1.7; const q = Math.min(1, hop.t), e = spot(hop.n, count); doll(cx, hop.n, x + (e.x - x) * q, y + (e.y - y) * q * q - Math.sin(q * 3.14) * 46, r + (e.r * .84 - r) * q, 2, q * 6.283 * (e.x < x ? -1 : 1)); if (q >= 1) hop = null;
  }
}

/* ---------- Korong's remarks: rare, so they do not pull me out of my work ---------- */
const CHAT = ['하나에 30원이래', '눈이 남는다. 이상하다', '이 인형은 나를 닮았다', '사장님은 언제 오지', '손이 없어서 좀 느려', '너도 하고 있지?', '조용하니까 좋다'];
let sayT = 0, chatT = 70;
function say(text, sec = 4) { const t = $('say'); t.textContent = text; t.hidden = false; sayT = sec; const s = scale(); t.style.top = table() - 152 * s + 'px'; t.style.left = clamp(W / 2 - 46 * s, t.offsetWidth / 2 + 10, W - t.offsetWidth / 2 - 10) + 'px'; }

/* ---------- a bell made on the spot ---------- */
let ac = null;
function bell() { if (!ac) return; [523, 659, 784].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5); }); }

/* ---------- controls ---------- */
const clock = sec => { sec = Math.max(0, Math.ceil(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
let wake = null;
async function keepAwake() { if (wake || document.hidden || !run) return; try { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } catch (e) { wake = null; } }
function show() {
  const on = !!run; document.body.classList.toggle('on', on); $('setup').hidden = on; $('ctl').hidden = !on; $('done').hidden = true; still = null;
  $('goal').textContent = on ? run.goal : ''; $('pause').textContent = run?.pausedAt ? '이어서 하기' : '잠깐 멈춤';
  $('mins').replaceChildren(...[10, 25, 50].map(m => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m + '분'; b.setAttribute('aria-pressed', String(m === pick)); b.addEventListener('click', () => { pick = m; save('kolong-focus-min', m); show(); }); return b; }));
  const { days, min, made } = focusWeek(load(LOG, {}), today()), top = Math.max(25, ...days.map(d => d.min));
  $('weekSum').textContent = made ? `이번 주 ${min}분, 지금까지 인형 ${made.toLocaleString('ko-KR')}개` : '한 번 끝내면 여기에 쌓여요';
  $('week').replaceChildren(...days.map(d => { const c = document.createElement('div'), i = document.createElement('i'), t = document.createElement('span'); i.style.height = Math.max(d.min ? 12 : 4, d.min / top * 100) + '%'; if (!d.min) i.className = 'none'; t.textContent = WD[parse(d.day).getDay()]; c.title = `${d.min}분`; c.append(i, t); return c; }));
}
function begin() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; }
  run = { start: Date.now(), total: pick * 60000, paused: 0, pausedAt: 0, away: 0, awayAt: 0, free: $('free').checked, goal: $('what').value.trim() }; kept = { made: 0, count: 0 }; seen = 0; hop = null; chatT = 70; save(RUN, run); show(); say(run.goal ? '좋아, 나도 시작!' : '시작! 나는 눈 붙일게'); keepAwake();
}
function pause() { if (!run) return; if (run.pausedAt) { run.paused += Date.now() - run.pausedAt; run.pausedAt = 0; keepAwake(); } else run.pausedAt = Date.now(); save(RUN, run); show(); tick(); }
function end(whole) {
  const t = at(), made = dolls(t.worked), min = Math.floor(t.worked / 60), goal = run.goal, gone = Math.round((t.total - t.left - t.worked) / 60); kept = { made, count: dolls(t.total) }; run = null; hop = null; save(RUN, null); wake?.release?.(); wake = null;
  let pay = '';
  if (min >= 1) { const d = today(), log = addFocus(load(LOG, {}), d, { min, dolls: made, whole: whole && t.worked >= t.total * .8 }); save(LOG, log); const n = log[d].n; if (whole && t.worked >= t.total * .8) pay = n <= FOCUS_PAID && reward(`focus:${d}:${n}`, 10, '집중 한 판') ? '월급 200원, 뼈다귀 10개' : '오늘 품삯은 다 받았어'; }
  const court = whole && t.worked >= t.total * .8 ? serve(load('kolong-court-v1', []), goal, Math.round(t.total / 60), Date.now()) : { freed: 0 }; if (court.freed) save('kolong-court-v1', court.cases);
  show(); if (whole) bell(); pose = made ? 'main-hearts' : 'tired'; poseT = 6; seen = made; $('setup').hidden = true;
  $('doneHead').textContent = court.freed ? '석방!' : made ? `인형 ${made}개 완성` : '인형은 다음에 만들자'; $('doneText').textContent = court.freed ? `"${goal}" 죗값을 다 치렀다. 인형 ${made}개는 덤` : whole ? (gone >= 1 ? `${gone}분은 딴 데 가 있었네. 그래도 끝까지 왔다` : goal ? `"${goal}" 하느라 고생했어` : '한 번도 안 나갔다. 대단해') : min ? `${min}분 집중했어. 여기까지도 좋아` : '1분이 안 돼서 적지는 않았어'; $('donePay').textContent = pay; $('donePay').hidden = !pay; $('rest').hidden = !whole; $('done').hidden = false; $('again').focus({ preventScroll: true });
}
$('go').addEventListener('click', begin); $('pause').addEventListener('click', pause); $('again').addEventListener('click', () => { kept = { made: 0, count: 0 }; seen = 0; show(); });
let sure = 0; $('stop').addEventListener('click', () => { if (Date.now() - sure < 3000) { $('stop').textContent = '그만할래'; sure = 0; end(false); } else { sure = Date.now(); $('stop').textContent = '정말? 한 번 더'; setTimeout(() => { $('stop').textContent = '그만할래'; }, 3000); } });
$('what').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) begin(); });
// leaving the page stops the dolls, unless I said I study in another window
function left() { if (run && !run.free && !run.pausedAt && !run.awayAt) { run.awayAt = Date.now(); save(RUN, run); } }
function back() {
  if (run?.awayAt) { const now = Math.min(Date.now(), run.start + run.paused + run.total), sec = Math.max(0, now - run.awayAt) / 1000; run.away += sec * 1000; run.awayAt = 0; save(RUN, run); if (sec >= 3) { pose = 'surprised'; poseT = 4; say(backLine(sec), 5); } }
  keepAwake();
}
document.addEventListener('visibilitychange', () => document.hidden ? left() : back()); addEventListener('pagehide', left);

function size() { W = innerWidth; H = innerHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); still = null; }
addEventListener('resize', size);
let last = performance.now();
function tick() { // also runs while hidden (slowly), so the bell rings on time
  const t = at(); if (run && !run.pausedAt && t.left <= 0) { if (run.awayAt) back(); end(true); return; }
  $('clock').textContent = clock(at().left); document.title = run ? `${clock(t.left)} 집중하는 중` : '코롱이랑 집중'; $('made').textContent = run ? `인형 ${dolls(t.worked)}개` : '';
}
setInterval(tick, 500);
function frame(now) {
  requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, .05); last = now; if (document.hidden) return;
  z += dt; cx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); draw(dt);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').hidden = true;
  if (run && !run.pausedAt && (chatT -= dt) <= 0) { chatT = rnd(80, 150); say(any(CHAT)); }
}
// a phone may throw the page away while I am gone: pick the session up again
run = load(RUN, null); if (run && !(run.total > 0 && run.start > 0)) run = null;
if (run) { seen = dolls(at().worked); if (!run.awayAt && !run.pausedAt && !run.free) run.awayAt = Date.now(); if (at().left > 0) { back(); } }
// sent here by the court (court.js) with the thing to do and the minutes
const sent = new URLSearchParams(location.hash.slice(1)); if (!run && [10, 25, 50].includes(+sent.get('min'))) { pick = +sent.get('min'); $('what').value = (sent.get('what') || '').slice(0, 24); history.replaceState(null, '', location.pathname); }
size(); show(); tick(); requestAnimationFrame(frame); document.fonts?.ready.then(() => { still = null; });
window.focusRoom = { skip: sec => { if (run) { run.start -= sec * 1000; if (run.awayAt) run.awayAt -= sec * 1000; } }, away: left, back, get run() { return run; }, at }; // for tests and the console
