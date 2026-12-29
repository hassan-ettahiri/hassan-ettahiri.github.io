{
const GH = 'https://github.com/hassan-ettahiri/';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/* ---------- build the frames ---------- */
const arts = [];
PROJECTS.forEach((p, i) => {
  const canvas = el('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const text = el('div', { className: 'text' }, el('h2', { textContent: p.name }), el('p', { className: 'tech', textContent: p.tech }), el('p', { textContent: p.text }));
  if (p.points) text.append(el('ul', {}, ...p.points.map(s => el('li', { textContent: s }))));
  if (p.repo) text.append(el('a', { className: 'link', href: GH + p.repo, textContent: 'See the code' }));
  const frame = el('section', { className: 'frame project' + (i % 2 ? ' flip' : ''), id: i ? 'project-' + (i + 1) : 'projects' }, el('div', { className: 'sheet' }, text, canvas));
  frame.style.setProperty('--bg', p.bg); if (p.fg) frame.style.setProperty('--fg', p.fg);
  $('more').before(frame);
  arts.push({ p, canvas, frame, t: -1 });
});
for (const [name, text, repo] of OTHERS) $('others').append(el('li', {}, repo ? el('a', { href: GH + repo, textContent: name }) : el('strong', { textContent: name }), el('span', { textContent: text })));

/* ---------- layout: where every frame starts in the page ---------- */
const frames = [...document.querySelectorAll('.frame')].map(node => ({ node, sheet: node.firstElementChild, start: 0, stick: 0, h: 0, hold: 0, key: '' }));
let vh = innerHeight, vw = innerWidth, dirty = true;
function measure() {
  vh = innerHeight; vw = document.documentElement.clientWidth;
  for (const h of document.querySelectorAll('.project h2')) {     // the longest word always fits on one line
    h.style.fontSize = '';
    const word = Math.max(...h.textContent.split(/[ -]/).map(w => w.length)), most = h.clientWidth / (word * .76);
    if (parseFloat(getComputedStyle(h).fontSize) > most) h.style.fontSize = most + 'px';
  }
  let y = 0;
  for (const f of frames) {
    f.h = f.node.offsetHeight; f.hold = parseFloat(getComputedStyle(f.node).marginBottom) || 0;
    f.stick = Math.min(0, vh - f.h);          // a frame taller than the screen scrolls to its end before it holds
    f.node.style.top = f.stick + 'px'; f.start = y; y += f.h + f.hold;
  }
  const k = Math.min(devicePixelRatio || 1, 2);
  for (const a of arts) { const w = Math.round(a.canvas.clientWidth * k); if (a.canvas.width !== w) a.canvas.width = a.canvas.height = w; a.t = -1; }
  dirty = true;
}
const goTo = node => scrollTo({ top: frames.find(f => f.node === node).start, behavior: calm.matches ? 'instant' : 'smooth' });

/* ---------- scroll ---------- */
const links = [...document.querySelectorAll('nav a')], nav = $('nav');
function layoutScroll() {
  const y = scrollY;
  let current = 0;
  frames.forEach((f, i) => {
    const top = f.start - y, next = frames[i + 1];
    if (top < vh * .5) current = i;
    const land = calm.matches ? 1 : clamp(1 - top / vh);                         // 0 below the screen, 1 in place
    const cover = next && !calm.matches ? clamp(1 - (next.start - y) / vh) : 0;  // how much the next frame hides this one
    const tilt = i ? (1 - land) ** 1.4 * (i % 2 ? 5 : -5) : 0;
    const key = tilt.toFixed(3) + '|' + cover.toFixed(3);
    if (key !== f.key) {
      f.key = key;
      f.sheet.style.transform = tilt || cover ? `rotate(${tilt.toFixed(3)}deg) scale(${(1 - cover * .07).toFixed(4)})` : '';
      f.sheet.style.setProperty('--shade', (cover * .55).toFixed(3));
    }
  });
  for (const a of arts) {
    const f = frames.find(x => x.node === a.frame), top = f.start - y;
    if (top > vh || top < -(f.h + f.hold)) continue;
    const t = calm.matches ? .82 : clamp((vh * .75 - top) / (vh * .75 + f.hold + Math.max(0, f.h - vh)));
    if (Math.abs(t - a.t) < .0005) continue;
    a.t = t;
    const g = a.canvas.getContext('2d'), s = a.canvas.width / 100;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.canvas.width, a.canvas.width); g.setTransform(s, 0, 0, s, 0, 0);
    a.p.art(g, t);
  }
  // the bar takes the colours of the frame it sits on
  let under = 0; frames.forEach((f, i) => { if (f.start - y < nav.offsetHeight * .5) under = i; });
  const f = frames[under], look = getComputedStyle(f.node);
  nav.style.setProperty('--bg', look.getPropertyValue('--bg')); nav.style.setProperty('--fg', look.getPropertyValue('--fg') || 'var(--ink)');
  nav.style.setProperty('--shade', f.sheet.style.getPropertyValue('--shade') || 0);
  const id = current === 0 ? 'top' : frames[current].node.classList.contains('project') || frames[current].node.id === 'more' ? 'projects' : frames[current].node.id;
  for (const l of links) l.hash === '#' + id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
}

let last = 0, lean = 0, leanTo = 0, seenY = -1;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (dirty || scrollY !== seenY) { seenY = scrollY; dirty = false; layoutScroll(); }
  if (!calm.matches && Math.abs(leanTo - lean) > .001 && scrollY < vh) {           // the portrait and the disc drift apart with the pointer
    lean += (leanTo - lean) * (1 - Math.exp(-dt * 5));
    $('me').style.transform = `translateX(${(lean * 10).toFixed(2)}px)`; $('disc').style.transform = `translateX(${(lean * -26).toFixed(2)}px)`;
  }
  requestAnimationFrame(frame);
}
$('top').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') leanTo = e.clientX / vw * 2 - 1; });

/* ---------- links and keyboard ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault(); goTo($(a.hash.slice(1))); history.replaceState(null, '', a.hash);
});
let tabbed = false;
addEventListener('keydown', e => { tabbed = e.key === 'Tab'; });
addEventListener('focusin', e => {                                               // bring a covered frame back when Tab lands in it
  const f = tabbed && frames.find(x => x.node.contains(e.target)); if (!f) return;
  const r = e.target.getBoundingClientRect();
  if (Math.abs(scrollY - f.start) > f.h - vh + f.hold * .5) scrollTo({ top: f.start + Math.max(0, r.bottom - f.node.getBoundingClientRect().top - vh + 40), behavior: 'instant' });
});

/* ---------- start ---------- */
measure();
const sizes = new ResizeObserver(measure); sizes.observe($('stack')); addEventListener('resize', measure);
if (location.hash && $(location.hash.slice(1))) { history.scrollRestoration = 'manual'; const n = $(location.hash.slice(1)); scrollTo({ top: frames.find(f => f.node === n)?.start ?? 0, behavior: 'instant' }); }
requestAnimationFrame(frame);
document.fonts?.load('20px "Dela Gothic One"').then(measure).catch(() => {});
calm.addEventListener('change', () => { frames.forEach(f => { f.key = ''; }); measure(); });
}
