// 뻥 잡기: Korong explains an idea of the course and may be making it up. Call it. What fooled me goes into the study box and comes back in three days.
import { COURSE } from './learn-data.js';
import { bluffDeck, today, REVIEW_DAYS } from './core.js';
import { addCard, seenThrough, markSeen } from './shelf.js';
import { reward } from './bones.js';
import { $, el, nav } from './ui.js';
const any = a => a[Math.random() * a.length | 0], SEC = 14;
const SAY = { ask: ['이거 내가 제일 잘 알아', '책에서 봤어. 표지만', '나 이거 강의도 했어', '믿어. 나 안경 쓸 뻔했어', '틀리면 간식 안 먹을게', '유튜브 1.5배속으로 봤어', '음, 쉽게 말하면 이거야'], caught: ['들켰다', '에이, 재미없어', '아니 그게... 비슷하잖아', '코가 왜 이러지'], honest: ['거봐, 나 똑똑하지', '진짜라니까', '이건 진짜 공부했어'], fooled: ['속았지롱', '내 말을 믿었어?', '표정 연기 좋았다'], doubt: ['이번엔 진짜였는데', '나를 안 믿네...', '상처받았어'], late: ['고민하다 해 지겠다', '시간 끝!'] };
let deck = null, at = 0, log = [], phase = 'ask', raf = 0, left = SEC, last = 0, nose = 0, wait = 0, line = '', ac = null;
const say = k => { line = any(SAY[k].filter(x => x !== line)); $('bluffSay').textContent = line; };
function beep(notes, type = 'triangle') { try { ac = ac || new AudioContext(); ac.resume(); notes.forEach(([f, d, to], i) => { const t = ac.currentTime + i * .09, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); }); } catch (e) { /* no sound */ } }
const grow = n => { nose = n; $('nose').style.width = n * 11 + '%'; };
const dots = () => $('bluffDots').replaceChildren(...deck.map((_, i) => el('i', { className: i < log.length ? (log[i] ? 'ok' : 'no') : i === at ? 'now' : '' })));

function ask() {
  const c = deck[at]; phase = 'ask'; left = SEC; last = performance.now(); $('idea').textContent = c.idea; $('says').textContent = c.says; $('verdict').hidden = true; $('claim').className = ''; void $('claim').offsetWidth; $('claim').className = 'in';
  $('callLie').disabled = $('callTrue').disabled = false; $('call').hidden = false; $('bluffDog').src = 'sprites/main.webp'; grow(0); say('ask'); dots(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function tick(now) {
  if (phase !== 'ask') return; if (!document.hidden) left -= Math.min(.1, (now - last) / 1000); last = now; $('fuse').firstElementChild.style.width = Math.max(0, left / SEC * 100) + '%'; $('fuse').className = left < 4 ? 'hot' : '';
  if (left <= 0) call(null); else raf = requestAnimationFrame(tick);
}
function call(lie) {
  if (phase !== 'ask') return; phase = 'told'; const c = deck[at], ok = lie === c.bluff; log.push(ok); markSeen(c.id, ok); $('callLie').disabled = $('callTrue').disabled = true; $('call').hidden = true;
  say(lie === null ? 'late' : c.bluff ? (ok ? 'caught' : 'fooled') : ok ? 'honest' : 'doubt'); $('bluffDog').src = `sprites/${c.bluff ? (ok ? 'main' : 'main-hearts') : ok ? 'love' : 'tired'}.webp`; $('liar').className = c.bluff ? (ok ? 'caught' : 'smug') : '';
  if (c.bluff) grow(ok ? 5 : 2.4);
  $('verdict').className = 'verdict ' + (ok ? 'ok' : 'no'); $('verdict').hidden = false;
  $('verdict').replaceChildren(...[el('b', {}, c.bluff ? (ok ? '뻥 잡았다!' : '뻥이었다') : ok ? '맞는 말이었다' : '이건 진짜였다'), el('p', {}, c.bluff ? `${c.idea}: ${c.meaning}` : c.meaning), c.bluff ? el('small', {}, `방금 그 설명은 '${c.real}' 얘기`) : null, el('button', { type: 'button', className: 'btn', id: 'bluffNext', onclick: next }, at + 1 < deck.length ? '다음' : '결과 보기')].filter(Boolean));
  if (ok) beep(c.bluff ? [[660, .1], [990, .16]] : [[520, .1], [780, .14]]); else beep([[300, .34, 90]], 'sawtooth'); navigator.vibrate?.(ok ? 15 : [40, 30, 40]); dots(); clearTimeout(wait); if (ok) wait = setTimeout(next, 2600); $('verdict').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function next() { clearTimeout(wait); if (phase !== 'told') return; $('liar').className = ''; at++; if (at < deck.length) ask(); else end(); }
function end() {
  phase = 'end'; const n = log.filter(Boolean).length, miss = deck.filter((_, i) => !log[i]), day = today();
  // the key keeps its place in the course, so the same idea never sits in the study box twice
  for (const c of miss) addCard({ key: c.key, title: c.title, q: `${c.idea}, 한 줄로 말하면?`, a: c.meaning, url: '', at: day });
  reward('bluff:' + day, 20, '뻥 잡기');
  $('bluffGame').hidden = true; $('bluffEnd').hidden = false; dots();
  $('bluffEnd').replaceChildren(el('img', { src: `sprites/${n >= 8 ? 'surprised' : n >= 5 ? 'curious' : 'main-hearts'}.webp`, alt: '' }), el('p', { className: 'bignum' }, `${n}`, el('small', {}, `/${deck.length}`)), el('h2', {}, n === deck.length ? '코롱이 전용 거짓말 탐지기' : n >= 8 ? '촉이 무섭다' : n >= 5 ? '반은 속고 반은 잡고' : '코롱이한테 사기당할 상'),
    el('button', { type: 'button', className: 'btn', id: 'bluffAgain', onclick: begin }, '한 판 더'),
    miss.length ? el('div', { className: 'card' }, el('h3', {}, `속은 것 ${miss.length}개`), ...miss.map(c => el('div', { className: 'idea' }, el('b', {}, c.idea), el('p', {}, c.meaning))), el('p', { className: 'muted' }, `공부함에 담았어요. ${REVIEW_DAYS}일 뒤에 다시 물어볼게요`)) : el('p', { className: 'muted' }, '하나도 안 속았어요. 코롱이가 새 뻥을 준비 중'));
  scrollTo(0, 0); beep(n >= 8 ? [[523, .12], [659, .12], [784, .12], [1047, .3]] : [[440, .12], [554, .2]]);
}
function begin() { deck = bluffDeck(COURSE, seenThrough(), Math.random); at = 0; log = []; $('bluffGame').hidden = false; $('bluffEnd').hidden = true; ask(); scrollTo(0, 0); }
// redraws come from everywhere (sync, other tabs); only the first one starts a round
export function render() { if (!deck) begin(); }
export function leave() { cancelAnimationFrame(raf); clearTimeout(wait); deck = null; phase = 'off'; }
$('callLie').addEventListener('click', () => call(true)); $('callTrue').addEventListener('click', () => call(false)); $('bluffBack').addEventListener('click', () => nav.show('learn'));
