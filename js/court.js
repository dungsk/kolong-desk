// 코롱 재판소: I say what I put off and why, knock the gavel three times, and get a sentence of 10, 25 or 50 minutes.
// The time is served in the focus room (focus.html). The sums are in core.js.
import { sentence, tryCase, wanted } from './core.js';
const $ = id => document.getElementById(id), KEY = 'kolong-court-v1', any = a => a[Math.random() * a.length | 0];
const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
// excuse: what I say, and what the judge thinks of it. Each answer ends in something small enough to start with.
const WHY = {
  tired: ['피곤해서', ['피곤한 건 인정한다. 그래서 10분만 시키는 것이다', '누워서 이걸 누를 힘은 있었다. 앉기부터 한다']],
  later: ['내일 하려고', ['그 내일이 어제도 왔었다. 오늘 첫 줄만 한다', '내일의 나는 오늘의 나와 같은 사람이다. 지금 펼친다']],
  perfect: ['완벽하게 하려고', ['완벽한 계획은 있는데 시작한 흔적이 없다. 엉망으로 한 장 만든다', '못 만든 것은 고칠 수 있다. 안 만든 것은 못 고친다']],
  busy: ['시간이 없어서', ['방금 여기서 1분을 썼다. 그런 1분이 열 개 있다', '한 시간은 없어도 10분은 있다. 타이머부터 켠다']],
  gear: ['장비가 없어서', ['있는 것으로 시작한 사람만 장비를 살 자격이 있다', '새 노트를 사면 새 노트가 생길 뿐이다. 뒷면에 쓴다']],
  clean: ['갑자기 청소하느라', ['방은 무죄다. 당신만 유죄다. 빗자루를 내려놓는다', '청소는 훌륭했다. 그래서 책상이 비었다. 앉는다']],
  lost: ['뭐부터 할지 몰라서', ['제일 작은 것 하나를 고른다. 틀려도 된다', '파일을 열고 제목만 쓴다. 그게 첫 번째다']],
  just: ['그냥', ['솔직해서 감형하려다 말았다. 5분만 해 보고 다시 말한다', '이유 없이 미뤘으니 이유 없이 시작한다']],
};
let why = '', knocks = 0, now = null, ac = null;
function knock() { // a short wooden thud
  try {
    ac = ac || new AudioContext(); ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate), d = b.getChannelData(0), h = ac.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(85, t + .12); g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .22);
    n.buffer = b; h.gain.value = .35; n.connect(h).connect(ac.destination); n.start(t);
  } catch (e) { /* a silent court is still a court */ }
}
const go = c => `focus.html#${new URLSearchParams({ min: c.min, what: c.what })}`;
function list() {
  const w = wanted(load()); $('wantedBox').hidden = !w.length || document.body.className === 'ready' || !$('verdict').hidden;
  $('wanted').replaceChildren(...w.slice(0, 5).map(c => el('li', {}, el('div', {}, el('b', { textContent: c.what }), el('span', { textContent: `남은 형 ${c.min}분` })), el('a', { href: go(c), textContent: '자수하기' }))));
}
function reset() { document.body.className = ''; $('file').hidden = false; $('verdict').hidden = true; $('line').textContent = wanted(load()).length ? '도망친 사람이 돌아왔다. 또 무슨 일인가' : '핑계부터 들어 보겠다'; list(); }
$('whys').replaceChildren(...Object.entries(WHY).map(([k, [t]]) => { const b = el('button', { type: 'button', textContent: t }); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { why = k; for (const x of $('whys').children) x.setAttribute('aria-pressed', String(x === b)); }); return b; }));
$('file').addEventListener('submit', e => {
  e.preventDefault(); const what = $('what').value.trim().replace(/\s+/g, ' ');
  const miss = !what ? '뭘 미뤘는지 적어 주세요' : !why ? '핑계를 하나 골라 주세요' : ''; $('warn').hidden = !miss; $('warn').textContent = miss; if (miss) { if (!what) $('what').focus(); return; }
  now = { what, why, at: Date.now(), min: sentence(load(), what) }; knocks = 0; document.activeElement?.blur(); document.body.className = 'ready'; list(); $('line').textContent = '판결하겠다. 망치를 세 번 두드려!'; scrollTo(0, 0); $('judge').focus({ preventScroll: true });
});
$('judge').addEventListener('click', () => {
  const j = $('judge'); j.classList.remove('hit'); void j.offsetWidth; j.classList.add('hit'); knock(); navigator.vibrate?.(25);
  if (document.body.className !== 'ready') { $('bang').textContent = '땅!'; return; }
  knocks++; $('bang').textContent = '땅'.repeat(knocks) + '!'; $('line').textContent = knocks < 3 ? `${3 - knocks}번 더!` : '판결 나왔다';
  if (knocks === 3) setTimeout(judge, 420);
});
function judge() {
  const before = sentence(load(), now.what) > 10; try { localStorage.setItem(KEY, JSON.stringify(tryCase(load(), now))); } catch (e) { /* not kept, still judged */ }
  now.reason = any(WHY[now.why][1]); document.body.className = ''; $('file').hidden = true; $('verdict').hidden = false; $('wantedBox').hidden = true;
  $('crime').textContent = `${now.what} 미룬 죄`; $('plea').textContent = `"${WHY[now.why][0]}"`; $('term').textContent = `징역 ${now.min}분`; $('reason').textContent = now.reason; $('line').textContent = before ? '지난번에 도망갔다. 형이 늘었다' : '유죄! 그래도 10분이면 된다';
  $('pay').href = go(now); $('stamp').classList.remove('on'); void $('stamp').offsetWidth; $('stamp').classList.add('on'); knock(); $('pay').focus({ preventScroll: true });
}
$('flee').addEventListener('click', () => { $('what').value = ''; why = ''; for (const x of $('whys').children) x.setAttribute('aria-pressed', 'false'); reset(); $('line').textContent = '거기 서! 수배를 내린다'; });

// ---------- the verdict as a picture ----------
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function card() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,sans-serif"; c.width = 1080; c.height = 1350;
  const t = (s, x, y, size, color, max = 820, al = 'left') => { g.textAlign = al; g.font = `900 ${size}px ${F}`; const w = g.measureText(s).width; if (w > max) g.font = `900 ${size * max / w}px ${F}`; g.fillStyle = color; g.fillText(s, x, y); };
  g.fillStyle = '#4a1d22'; g.fillRect(0, 0, 1080, 1350); const [dog, robe, gavel] = await Promise.all(['sprites/main.webp', 'img/robe.svg', 'img/gavel.svg'].map(picture));
  g.drawImage(dog, 360, 14, 360, 360 * dog.naturalHeight / dog.naturalWidth); g.drawImage(robe, 283, 4, 514, 514); g.drawImage(gavel, 770, 150, 270, 270); g.fillStyle = '#c98549'; g.fillRect(0, 440, 1080, 24); g.fillStyle = '#8a4b2a'; g.fillRect(0, 464, 1080, 60);
  g.fillStyle = '#fff'; g.fillRect(70, 490, 940, 740); t('판결문', 540, 600, 84, '#1b1524', 800, 'center'); g.fillRect(120, 636, 840, 5);
  t('죄명', 120, 730, 42, '#6b5f49'); t(`${now.what} 미룬 죄`, 250, 730, 52, '#1b1524', 700); t('핑계', 120, 820, 42, '#6b5f49'); t(`"${WHY[now.why][0]}"`, 250, 820, 52, '#1b1524', 700); t('판결', 120, 940, 42, '#6b5f49'); t(`징역 ${now.min}분`, 250, 946, 100, '#b3243a', 500);
  const words = now.reason.split(' '); let row = '', y = 1060; g.font = `900 44px ${F}`; const rows = []; for (const w of words) { if (g.measureText(`${row} ${w}`).width > 620 && row) { rows.push(row); row = w; } else row = row ? `${row} ${w}` : w; } rows.push(row); for (const s of rows) { t(s, 120, y, 44, '#1b1524'); y += 60; }
  g.save(); g.translate(880, 1100); g.rotate(-.24); g.strokeStyle = '#b3243a'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke(); t('유죄', 0, 20, 58, '#b3243a', 200, 'center'); g.restore();
  t('코롱 재판소, dungsk.github.io/kolong-desk/court.html', 540, 1300, 32, '#ffe7bd', 980, 'center'); return new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-court.png', { type: 'image/png' })), 'image/png'));
}
$('send').addEventListener('click', async () => {
  const note = s => { $('send').textContent = s; setTimeout(() => { $('send').textContent = '판결문 보내기'; }, 1800); }, text = `${now.what} 미룬 죄로 징역 ${now.min}분을 받았다. 너도 재판받아 봐`, url = location.origin + location.pathname;
  try { const data = { text, url }; if (navigator.share) { const f = await card(); if (navigator.canShare?.({ files: [f] })) data.files = [f]; await navigator.share(data); return; } await navigator.clipboard.writeText(`${text}\n${url}`); note('글을 복사했어요'); } catch (e) { if (e.name !== 'AbortError') note('화면을 캡처해 주세요'); }
});
addEventListener('pageshow', e => { if (e.persisted) reset(); }); // back from the focus room
reset();
