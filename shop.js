import * as THREE from 'three';
import { RoomEnvironment } from 'three/room';
import { GOODS, paint, fit, mat, mesh, boxy, weld } from './goods.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ARABIC = 'Lalezar, Tahoma, sans-serif', find = name => GOODS.find(g => g.name === name);
const canvas = $('shop');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });      // throws without WebGL: the plain list stays up
await Promise.all([photo.decode(), document.fonts.load('20px "Dela Gothic One"'), document.fonts.load('20px Lalezar', 'حانوت')].map(p => p.catch(() => {})));

renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.localClippingEnabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(NIGHT);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .32;
const camera = new THREE.PerspectiveCamera(30, 1, .5, 60); scene.add(camera);

/* ---------- lights ---------- */
const street = new THREE.DirectionalLight('#ffe2b8', 1.5); street.position.set(-3.2, 8.5, 11); street.target.position.set(0, 1.8, 0);
street.castShadow = true; street.shadow.mapSize.set(2048, 2048); street.shadow.bias = -.0006; street.shadow.normalBias = .02; street.shadow.radius = 5;
Object.assign(street.shadow.camera, { left: -7, right: 7, top: 6, bottom: -5, near: 2, far: 26 });
const inside = [-2.7, 0, 2.7].map(x => { const l = new THREE.PointLight('#ffd08a', 0, 9, 1.6); l.position.set(x, 3.75, .55); return l; });
inside[1].visible = false; inside[0].position.x = -2.1; inside[2].position.x = 2.1;
scene.add(street, street.target, ...inside, new THREE.HemisphereLight('#e6dcff', '#8a5f48', 1.15));

/* ---------- the building ---------- */
const HALF = 4.55, TOP = 4.35, wood = mat('#8a5230', { roughness: .7 }), plum = mat('#33206b', { roughness: .85 });
const star = (g, x, y, r, c) => { g.fillStyle = c; for (const a of [0, Math.PI / 4]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-r * .707, -r * .707, r * 1.414, r * 1.414); g.restore(); } };
const zellige = paint(1, 1, g => {                          // eight-pointed stars, as on every good wall in Morocco
  g.fillStyle = PAPER; g.fillRect(0, 0, 100, 100);
  for (const [x, y, c] of [[0, 0, BLUE], [100, 0, BLUE], [0, 100, BLUE], [100, 100, BLUE], [50, 50, CORAL]]) { star(g, x, y, 34, INK); star(g, x, y, 31.5, c); star(g, x, y, 18, PAPER); star(g, x, y, 14, COIN); disc(g, INK, x, y, 5); }
  for (const [x, y] of [[50, 0], [0, 50], [100, 50], [50, 100]]) { star(g, x, y, 12, '#2f8f6b'); star(g, x, y, 5, PAPER); }
}, 256); zellige.wrapS = zellige.wrapT = THREE.RepeatWrapping;
const tiled = (w, h) => { const t = zellige.clone(); t.repeat.set(w / .5, h / .5); return new THREE.MeshStandardMaterial({ map: t, roughness: .28 }); };

const back = boxy(HALF * 2 + .4, TOP + .4, .1, mat('#1f6f68', { roughness: .9 }), 0, TOP / 2, -1.3); scene.add(back);
scene.add(boxy(.1, TOP, 3.2, mat('#185852'), -HALF - .05, TOP / 2, .3), boxy(.1, TOP, 3.2, mat('#185852'), HALF + .05, TOP / 2, .3), boxy(HALF * 2, .1, 3.2, mat('#3b2230'), 0, TOP + .05, .3));
for (const s of [-1, 1]) scene.add(boxy(3, 9, .5, plum, s * (HALF + 1.5), 3.6, 1.95), boxy(.5, 1.5, .06, tiled(.5, 1.5), s * (HALF + .3), .75, 2.23));
for (const s of [-1, 1]) scene.add(boxy(9, 1.5, .05, tiled(9, 1.5), s * (HALF + 5.05), .75, 2.22));
scene.add(boxy(HALF * 2, 4, .5, plum, 0, TOP + 2, 1.95));
const road = mesh(new THREE.PlaneGeometry(40, 14), mat('#241748', { roughness: .95 }), 0, -.12, 6); road.rotation.x = -Math.PI / 2; scene.add(road, boxy(40, .14, 2.4, mat('#5a4a86', { roughness: .9 }), 0, -.07, 3));
scene.add(boxy(HALF * 2, .92, .78, mat('#5a2f1c'), 0, .46, 1.02), boxy(HALF * 2 + .02, .09, .96, mat('#f3e4c8', { roughness: .25 }), 0, .965, 1.02), boxy(HALF * 2, .86, .02, tiled(HALF * 2, .86), 0, .46, 1.42));

/* ---------- stock ---------- */
const pickable = [], homes = new Map();                     // homes: product -> the piece that gets taken from the shelf
const tagFor = (text, x, y, z) => { const o = mesh(new THREE.PlaneGeometry(.36, .1), new THREE.MeshStandardMaterial({ roughness: .8, map: paint(.36, .1, (g, H) => { g.fillStyle = COIN; g.fillRect(0, 0, 100, H); fit(g, text, 50, H * .74, 88, 19, INK); }, 420) }), x, y, z); o.castShadow = false; return o; };
const place = (item, x, y, z, turn = 0) => {
  item.proto ??= item.make(); const o = item.proto.clone(); o.position.set(x, y, z); o.rotation.y = turn; o.userData.item = item; o.userData.rest = o.position.clone();
  scene.add(o); pickable.push(o); if (!homes.has(item)) homes.set(item, o); return o;
};
const wide = item => { item.proto ??= item.make(); return item.width ??= new THREE.Box3().setFromObject(item.proto).getSize(new THREE.Vector3()).x; };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ROWS = [
  [-1, 3.5, [['Philosophers', 4], ['Online shop', 2], ['Memory app', 1]]], [-1, 2.73, [['GraphMaster', 2], ['ft_irc', 3]]], [-1, 1.98, [['Inception', 2], ['PDF to JSON', 4]]], [-1, 1.2, [['libft', 3], ['cub3D', 2]]],
  [1, 3.5, [['banque_java', 3], ['meteoPOO', 4], ['so_long', 1]]], [1, 2.73, [['Nexus Campus', 3], ['cpp_day', 4]]], [1, 1.98, [['Two-way shop', 3], ['minishell', 2]]], [1, 1.2, [['minitalk', 3], ['Client manager', 2], ['Location-de-voiture_C', 1]]],
];
for (const [side, y, goods] of ROWS) {
  const from = 1.22, room = HALF - .12 - from, used = goods.reduce((s, [n, k]) => s + wide(find(n)) * k, 0), gaps = goods.reduce((s, [, k]) => s + k, 0) + goods.length, gap = (room - used) / gaps;
  scene.add(boxy(room + .16, .06, .62, wood, side * (from + room / 2), y - .03, -.95));
  let x = side < 0 ? -HALF + .12 : from;
  for (const [name, count] of goods) {
    const item = find(name), w = wide(item), start = x; x += gap;
    for (let i = 0; i < count; i++) { place(item, x + w / 2, y, -.88 + rnd() * .04, (rnd() - .5) * .14); x += w + gap; }
    const label = item.repo || PROJECTS.includes(item) ? item.tech.split(',')[0].replace(' 10', '') : item.tech.split(',')[0]; scene.add(tagFor(label, (start + x) / 2, y - .035, -.632));
  }
}
for (const x of [-HALF + .06, -1.12, 1.12, HALF - .06]) scene.add(boxy(.08, 3.5, .6, wood, x, 2.3, -.96));
scene.add(boxy(2.3, .06, .62, wood, 0, 3.57, -.95)); place(find('push_swap'), 0, 3.6, -.88);
place(find('Shop till'), 1.95, 1.01, 1.0, -.22);

// the sign every hanout has: "no credit, and God provides"
const sign = new THREE.Group(), board = mesh(new THREE.PlaneGeometry(.94, .5), new THREE.MeshStandardMaterial({ roughness: .7, map: paint(.94, .5, (g, H) => { g.fillStyle = '#2f8f6b'; g.fillRect(0, 0, 100, H); g.strokeStyle = PAPER; g.lineWidth = 1.6; g.strokeRect(3, 3, 94, H - 6); fit(g, 'ممنوع الطلق', 50, 25, 84, 23, PAPER, ARABIC); fit(g, 'والرزق على الله', 50, 44, 84, 16, COIN, ARABIC); }) }), 0, .25, .02);
sign.add(boxy(1, .56, .03, wood, 0, .25), board); sign.position.set(0, .2, 1.47); sign.rotation.z = -.03; scene.add(sign);

// oranges on the pavement, and a cat who lives here
const crate = (x, colour, r) => { const g = new THREE.Group(); for (const y of [.1, .27]) g.add(boxy(1.1, .12, .03, wood, 0, y, .3), boxy(1.1, .12, .03, wood, 0, y, -.3), boxy(.03, .12, .6, wood, .55, y), boxy(.03, .12, .6, wood, -.55, y)); const m = mat(colour, { roughness: .5 }), s = new THREE.SphereGeometry(r, 24, 18); for (let i = 0; i < 15; i++) g.add(mesh(s, m, -.42 + (i % 5) * .21 + rnd() * .03, .31 + rnd() * .05, -.19 + Math.floor(i / 5) * .19)); for (let i = 0; i < 6; i++) g.add(mesh(s, m, -.3 + (i % 3) * .28, .47 + rnd() * .04, -.09 + Math.floor(i / 3) * .19)); const w = weld(g); w.position.set(x, 0, 2.75); w.rotation.y = (rnd() - .5) * .2; scene.add(w); };
crate(-3.5, '#f08a3c', .115); crate(-2.2, '#e8c12c', .1); 
const cat = new THREE.Group(), fur = mat('#1d1238', { roughness: .9 }), ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 26, 20), fur, x, y, z); m.scale.set(sx, sy, sz); return m; };
const head = new THREE.Group(); head.add(ball(.15, 0, 0, 0, 1.08, .95, .95)); for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(.06, .13, 4), fur, s * .085, .15, 0); ear.rotation.y = Math.PI / 4; const eye = mesh(new THREE.SphereGeometry(.026, 14, 12), new THREE.MeshBasicMaterial({ color: COIN }), s * .06, .015, .132); eye.scale.set(1, 1.1, .5); const pupil = mesh(new THREE.SphereGeometry(.013, 10, 10), new THREE.MeshBasicMaterial({ color: INK }), s * .06, .015, .145); pupil.scale.set(.6, 1.5, .5); head.add(ear, eye, pupil); }
const tail = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.2, .02, .05], [.36, .08, .06], [.4, .22, .04], [.33, .3, .03]].map(p => new THREE.Vector3(...p))), 30, .032, 10), fur, .1, .06, -.02);
head.position.set(0, .5, .06); cat.add(ball(.19, 0, .2, 0, .95, 1.15, .95), head, tail, ball(.05, -.07, .04, .16), ball(.05, .07, .04, .16)); cat.position.set(3.25, 0, 2.85); cat.rotation.y = -.25; cat.scale.setScalar(1.15); scene.add(cat);

// bulbs on wires
const bulbs = inside.map((l, i) => { const g = new THREE.Group(), b = mesh(new THREE.SphereGeometry(.075, 20, 16), new THREE.MeshBasicMaterial({ color: '#4a3a30' }), 0, -.62); b.castShadow = false; const wire = boxy(.012, .55, .012, mat(INK), 0, -.28); wire.castShadow = false; g.add(wire, b, boxy(.06, .08, .06, mat(INK), 0, -.54)); g.position.set([-2.7, 0, 2.7][i], TOP, .55); scene.add(g); return { g, b }; });

// everything that never moves becomes a handful of meshes
{ const still = scene.children.filter(o => o.isMesh && o !== road), all = new THREE.Group(); all.add(...still); scene.add(weld(all)); }

/* ---------- Hassan ---------- */
const tall = 2.85, meMap = paint(4.72, 6.35, (g, H, c) => { g.setTransform(c.width / 472, 0, 0, c.width / 472, 0, 0); drawPortrait(g); }, 260);
const me = mesh(new THREE.PlaneGeometry(tall * 472 / 635, tall), new THREE.MeshBasicMaterial({ map: meMap, alphaTest: .5, toneMapped: false }), 0, .62 + tall / 2, .28); me.receiveShadow = false; me.userData.me = true; scene.add(me);

/* ---------- sign and shutter: repainted to fit the screen ---------- */
const name = mesh(new THREE.PlaneGeometry(HALF * 2 - .3, .98), new THREE.MeshStandardMaterial({ roughness: .5 }), 0, TOP + .74, 2.24);
const lamp = boxy(HALF * 2, .06, .16, mat('#1b1030'), 0, TOP + 1.34, 2.4), stripes = [];
for (let i = 0; i < 26; i++) { const a = boxy(.36, .02, .85, mat(i % 2 ? CORAL : PAPER, { roughness: .85 }), -4.5 + i * .36, TOP + .02, 2.55); a.rotation.x = .5; const f = boxy(.36, .15, .02, a.material, -4.5 + i * .36, TOP - .25, 2.925); stripes.push(a, f); }
const awning = new THREE.Group(); awning.add(...stripes); scene.add(name, lamp, weld(awning));
const geo = new THREE.PlaneGeometry(HALF * 2, TOP, 1, 520), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getY(i) + TOP / 2) * 44) * .022); geo.computeVertexNormals();
const shutter = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ roughness: .5, metalness: .25, side: THREE.DoubleSide, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP)] }), sheet = mesh(geo, metal, 0, TOP / 2), bar = boxy(HALF * 2, .12, .1, mat('#8f86ad', { metalness: .6, roughness: .35 }), 0, .06, .02), grip = mesh(new THREE.TorusGeometry(.16, .03, 12, 30, Math.PI), mat(COIN, { roughness: .3 }), 0, .12, .07);
shutter.add(sheet, bar, grip); shutter.position.z = 1.72; shutter.traverse(o => { o.userData.shutter = true; }); scene.add(shutter);
function repaint(seen) {
  const w = HALF * 2, k = 100 / w, fitW = Math.min(7.2, seen * .9) * k, small = seen < 6;
  metal.map?.dispose(); metal.map = paint(w, TOP, (g, H) => {
    g.fillStyle = '#6a55b8'; g.fillRect(0, 0, 100, H);
    disc(g, COIN, 50, H * .47, small ? 19 : 25); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = small ? 21 : 27.5; line(g, COIN, 1.1, 50 + Math.cos(a) * r, H * .47 + Math.sin(a) * r, 50 + Math.cos(a) * (r + 3 + i % 2 * 2.5), H * .47 + Math.sin(a) * (r + 3 + i % 2 * 2.5)); }
    const put = (s, y, max, size, c) => { g.save(); g.lineJoin = 'round'; const z = fit(g, s, 50, y, max, size, c); g.textAlign = 'center'; g.strokeStyle = INK; g.lineWidth = z * .16; g.strokeText(s, 50, y); g.fillStyle = c; g.fillText(s, 50, y); g.restore(); };
    put('Hassan', small ? H * .44 : 18, fitW, 22, PAPER); put('Ettahiri', small ? H * .44 + 8.6 : 32.6, fitW, 20, PAPER); { const y = small ? H * .44 + 13.8 : 38.8, wd = fitW * (small ? 1 : .74), z = small ? 2.6 : 5; box(g, INK, 50 - wd / 2, y - z * 1.05, wd, z * 1.5); fit(g, 'CTO at Inbat Technologies', 50, y, wd * .92, z, COIN); }
  }, 240); metal.map.anisotropy = 16; metal.needsUpdate = true;
  name.material.map?.dispose(); name.material.map = paint(HALF * 2 - .3, .98, (g, H) => {
    g.fillStyle = COIN; g.fillRect(0, 0, 100, H); g.strokeStyle = INK; g.lineWidth = .35; g.strokeRect(.7, .7, 98.6, H - 1.4);
    if (small) { fit(g, 'حانوت حسن', 50, 8, fitW * .92, 8, INK, ARABIC); } else { fit(g, 'Hanout Hassan', 5, 8, 50, 6.6, INK, undefined, 'left'); fit(g, 'حانوت حسن', 95, 8.2, 40, 9, '#c4381f', ARABIC, 'right'); }
  }, 200); name.material.needsUpdate = true;
}

/* ---------- the hand: what you are holding ---------- */
const hand = new THREE.Group(), dim = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), new THREE.MeshBasicMaterial({ color: NIGHT, transparent: true, opacity: 0, depthWrite: false }));
dim.position.z = -6; dim.visible = false; const torch = new THREE.PointLight('#fff1d6', 0, 8, 1.2); torch.position.set(-1.2, 1.4, -2.6); camera.add(hand, dim, torch);
let held = null;                                            // { item, from, model, k, spin, tilt, leaving }
const taken = [];

/* ---------- sound: made on the spot, no files ---------- */
let ear = null, loud = true;
const noise = (len, from, to, vol, type = 'bandpass') => { if (!loud || !ear) return; const b = ear.createBuffer(1, ear.sampleRate * len, ear.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = ear.createBufferSource(), f = ear.createBiquadFilter(), v = ear.createGain(); s.buffer = b; f.type = type; f.frequency.setValueAtTime(from, ear.currentTime); f.frequency.linearRampToValueAtTime(to, ear.currentTime + len); v.gain.value = vol; s.connect(f).connect(v).connect(ear.destination); s.start(); };
const beep = (hz, at = 0, len = .09, vol = .05) => { if (!loud || !ear) return; const o = ear.createOscillator(), v = ear.createGain(), t = ear.currentTime + at; o.type = 'square'; o.frequency.value = hz; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(ear.destination); o.start(t); o.stop(t + len); };
const wake = () => { try { ear ??= new AudioContext(); ear.resume(); } catch { /* no sound, no problem */ } };

/* ---------- receipt ---------- */
const now = () => new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const button = (text, act, main) => el('button', { type: 'button', textContent: text, className: main ? 'main' : '', onclick: act });
const row = (a, b) => el('div', { className: 'row' }, el('span', { textContent: a }), el('span', { textContent: b }));
let printing = 0;
function print(...lines) {
  const paper = $('paper'); clearTimeout(printing);
  paper.replaceChildren(el('div', { className: 'top' }, el('strong', { textContent: 'Hanout Hassan' }), el('span', { textContent: now() })), ...lines);
  $('till').hidden = false; $('till').scrollTop = 0; paper.classList.remove('go'); void paper.offsetWidth; paper.classList.add('go'); $('till').classList.add('on'); document.body.classList.add('busy');
  beep(1240); beep(1660, .1, .14); for (let i = 0; i < 6; i++) setTimeout(() => noise(.07, 2400, 1900, .05), 260 + i * 130);
}
const hide = () => { $('till').classList.remove('on'); document.body.classList.remove('busy'); printing = setTimeout(() => { $('till').hidden = true; }, 350); };
const ext = (href, text) => el('a', { href, textContent: text });
function receipt(item) {
  print(el('h2', { textContent: item.name }), el('p', { className: 'tech', textContent: item.tech }), el('p', { className: 'quip', textContent: '“' + item.says + '”' }), el('p', { textContent: item.text }),
    ...(item.points ? [el('ul', {}, ...item.points.map(s => el('li', { textContent: s })))] : []), ...(item.repo ? [el('p', {}, ext(GH + item.repo, 'See the code'))] : []),
    el('hr'), row('In your basket', `${taken.length} of ${GOODS.length}`), el('div', { className: 'keys' }, button('Next', () => step(1), true), button('Put it back', putBack), button('Pay', pay)));
}
function pay() {
  if (held) letGo(); say(taken.length ? 'For you? On the house. Just say salam.' : 'Nothing yet? Then at least say salam.');
  print(el('h2', { textContent: taken.length ? 'Thank you!' : 'Just looking?' }), ...taken.map(i => row(i.name, i.tech.split(',')[0])), el('hr'), el('div', { className: 'row total' }, el('span', { textContent: 'Total' }), el('span', { textContent: '1 salam' })),
    el('p', { textContent: 'Pay by message. I’m Hassan Ettahiri, CTO at Inbat Technologies.' }), el('p', { className: 'links' }, ext('https://www.linkedin.com/in/hassan-ettahiri/', 'LinkedIn'), ext('https://github.com/hassan-ettahiri', 'GitHub')), el('div', { className: 'keys' }, button('Keep shopping', putBack, true)));
}
function about() {
  if (held) letGo(); say('That’s me. I don’t come in other sizes.');
  print(el('h2', { textContent: 'Hassan Ettahiri' }), el('p', { className: 'tech', textContent: 'CTO at Inbat Technologies' }), el('p', { textContent: 'I lead the technology and still write the code. I like knowing what happens under the framework, so I have written a chat server, a shell and a 3D renderer from scratch, alongside web platforms and desktop apps for shops and schools.' }), el('hr'),
    ...STACK.map(([a, b]) => el('div', { className: 'fact' }, el('strong', { textContent: a }), el('span', { textContent: b }))), el('div', { className: 'keys' }, button('Get in touch', pay, true), button('Back to the shelves', putBack)));
}

/* ---------- actions ---------- */
let open = 0, openTo = 0, lit = 0, hover = null, talkTimer = 0;
function say(text, stay = 7000) { const t = $('talk'); t.hidden = false; t.textContent = text; t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); clearTimeout(talkTimer); talkTimer = setTimeout(() => { t.hidden = true; }, stay); }
function raise() {
  if (openTo === 1) return; wake(); openTo = 1; $('open').classList.add('gone'); setTimeout(() => { $('open').hidden = true; }, 400); document.body.classList.add('open');
  for (let i = 0; i < 16; i++) setTimeout(() => noise(.09, 500 + i * 30, 300, .1), i * 62);
  setTimeout(() => say(tallScreen ? 'Salam! I made everything in here. Swipe along the shelves and take something.' : 'Salam! I made everything on these shelves. Take something down.', 12000), calm.matches ? 0 : 1500);
}
function letGo() { if (!held) return; held.leaving = true; old.push(held); held = null; }
const old = [];
function take(item) {
  if (openTo < 1) raise(); if (held?.item === item) return; letGo(); wake();
  const from = homes.get(item), model = item.proto.clone(), size = new THREE.Box3().setFromObject(item.proto), s = size.getSize(new THREE.Vector3()), mid = size.getCenter(new THREE.Vector3());
  const inner = new THREE.Group(); model.position.copy(mid).negate(); inner.add(model); const m = new THREE.Group(); m.add(inner); m.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); hand.add(m);
  from.visible = false; held = { item, from, m, inner, k: 0, spin: -.45, tilt: .12, vs: 0, mid, big: 1 / Math.max(s.y, s.x * .8) };
  if (!taken.includes(item)) taken.push(item); say(item.says); receipt(item);
}
function putBack() { letGo(); hide(); $('talk').hidden = true; }
function step(d) { const i = held ? GOODS.indexOf(held.item) : -1; take(GOODS[(i + d + GOODS.length) % GOODS.length]); }
const act = { me: about, pay, list: () => { $('list').showModal(); }, close: () => $('list').close(), sound: () => { loud = !loud; $('sound').textContent = loud ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', loud); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; if (['me', 'pay'].includes(b.dataset.do)) raise(); act[b.dataset.do](); });
$('open').onclick = raise;

/* ---------- pointer, wheel, keys ---------- */
const ray = new THREE.Raycaster(), at = new THREE.Vector2(), lean = { x: 0, y: 0 }; let pan = 0, panTo = 0, reach = 0, press = null;
const under = e => { at.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(at, camera); for (const h of ray.intersectObjects(openTo ? [...pickable.filter(o => o.visible), me] : [shutter], true)) { let o = h.object; while (o && !o.userData.item && !o.userData.me && !o.userData.shutter) o = o.parent; if (o) return o; } return null; };
canvas.addEventListener('pointerdown', e => { press = { x: e.clientX, y: e.clientY, moved: 0, open: openTo, pan: panTo, spin: held?.spin, tilt: held?.tilt }; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { lean.x = e.clientX / innerWidth * 2 - 1; lean.y = e.clientY / innerHeight * 2 - 1; }
  if (press) {
    const dx = e.clientX - press.x, dy = e.clientY - press.y; press.moved = Math.max(press.moved, Math.hypot(dx, dy));
    if (openTo < 1) { openTo = clamp(press.open - dy / innerHeight * 1.4, 0, .98); if (openTo > .4) { press = null; raise(); } } else if (held) { held.vs = 0; held.spin = press.spin + dx * .011; held.tilt = clamp(press.tilt + dy * .006, -.7, .9); held.touched = true; } else panTo = clamp(press.pan - dx / innerWidth * 5, -reach, reach);
  } else if (e.pointerType === 'mouse' && openTo === 1) { const o = held ? null : under(e); if (o !== hover) { hover = o; canvas.style.cursor = o ? 'pointer' : held ? 'grab' : ''; } const t = $('tag'); t.hidden = !hover?.userData.item; if (hover?.userData.item) { t.textContent = hover.userData.item.name; t.style.transform = `translate(${e.clientX}px, ${e.clientY - 18}px) translate(-50%, -100%)`; } }
});
canvas.addEventListener('pointerup', e => {
  const p = press; press = null; if (!p) return; if (openTo < 1) { if (p.moved < 6 || openTo > .25) raise(); else openTo = 0; return; }
  if (p.moved > 8) return; const o = under(e); $('tag').hidden = true;
  if (held) return putBack(); if (o?.userData.item) take(o.userData.item); else if (o?.userData.me) about();
});
canvas.addEventListener('pointerleave', () => { $('tag').hidden = true; hover = null; });
let last = 0;
addEventListener('wheel', e => { if ($('list').open || e.target.closest?.('#till')) return; if (openTo < 1) { openTo = clamp(openTo + e.deltaY / 900, 0, .98); if (openTo > .3) raise(); return; } if (Math.abs(e.deltaY) < 12 || performance.now() - last < 650 || open < .9) return; last = performance.now(); step(Math.sign(e.deltaY)); }, { passive: true });
addEventListener('keydown', e => { if ($('list').open) return; if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { openTo < 1 ? raise() : step(1); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { openTo < 1 ? raise() : step(-1); } else if (e.key === 'Escape') putBack(); });

/* ---------- camera and loop ---------- */
const pace = { sum: 0, n: 0, ratio: Math.min(devicePixelRatio, 2) };
let base = 13, tallScreen = false;
function resize() {
  const w = innerWidth, h = innerHeight, a = w / h; tallScreen = a < .85; renderer.setPixelRatio(pace.ratio); renderer.setSize(w, h, false); camera.aspect = a;
  const seen = tallScreen ? 6.9 : Math.max(7, 9.6 / a); camera.updateProjectionMatrix(); base = 1.7 + seen / 2 / Math.tan(Math.PI / 12); reach = Math.max(0, HALF + .1 - seen * a / 2); if (a > 1.2) reach = 0; panTo = clamp(panTo, -reach, reach); repaint(seen * a);
}
const v = new THREE.Vector3(), ease = x => 1 - (1 - x) ** 3;
function frame(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - (frame.t ?? t)); frame.t = t; const quick = calm.matches, near = (a, b, k) => quick ? b : a + (b - a) * (1 - Math.exp(-dt * k));
  open = near(open, openTo, openTo === 1 ? 2.6 : 12); if (openTo === 1 && open > .998) open = 1;
  shutter.position.y = open * (TOP - .02) + (open > .02 && open < .97 && !quick ? Math.sin(t * 70) * .008 : 0); shutter.visible = open < .995; bar.visible = grip.visible = open < .97;
  if (open > .45) lit = Math.min(1, lit + dt * .9); const flick = quick || lit > .8 ? +(lit > 0) : lit > .05 && Math.sin(lit * 63) + Math.sin(lit * 29) > .1 ? .9 : .12 * +(lit > 0);
  inside.forEach((l, i) => { l.intensity = (i === 1 ? 0 : 19) * flick; bulbs[i].b.material.color.set(flick > .5 ? '#fff0c4' : '#4a3a30'); bulbs[i].g.rotation.z = quick ? 0 : Math.sin(t * 1.1 + i) * .035 + lean.x * .04; });
  pan = near(pan, panTo, 9); const lx = quick ? 0 : lean.x, ly = quick ? 0 : lean.y; frame.x = near(frame.x ?? 0, lx, 4); frame.y = near(frame.y ?? 0, ly, 4);
  const zoom = quick ? 0 : (1 - ease(open)) * .0 + ease(open) * .35; camera.position.set(pan + frame.x * .75, 2.95 - frame.y * .35, base - zoom); camera.lookAt(pan, 2.72, .6);
  if (!quick) { me.position.y = .62 + tall / 2 + Math.sin(t * 1.7) * .012; me.rotation.z = Math.sin(t * .9) * .008; me.rotation.y = frame.x * .12; head.rotation.y = frame.x * .5 + .2; head.rotation.x = -.12 + frame.y * .15; tail.rotation.y = Math.sin(t * 1.3) * .18; const blink = t % 4.3 < .12 ? .1 : 1; head.children.forEach((c, i) => { if (i && (i - 1) % 3) c.scale.y = blink * ((i - 1) % 3 === 1 ? 1.1 : 1.5); }); }
  for (const o of pickable) { const up = o === hover && !held ? 1 : 0, r = o.userData.rest; if (up || o.userData.up) { o.userData.up = near(o.userData.up ?? 0, up, 14); if (o.userData.up < .002) o.userData.up = 0; o.position.set(r.x, r.y + o.userData.up * .05, r.z + o.userData.up * .3); } }

  // fly things between the shelf and your hand
  camera.updateMatrixWorld(); const high = 2 * 5 * Math.tan(Math.PI / 12), wideAt = high * camera.aspect, spot = tallScreen ? [0, high * .275, -5] : [-wideAt * .27, -.04, -5], want = tallScreen ? high * .25 : Math.min(high * .5, wideAt * .29);
  for (const h of [...old, ...(held ? [held] : [])]) {
    h.k = clamp(h.k + (h.leaving ? -1 : 1) * dt / .55); if (quick) h.k = h.leaving ? 0 : 1; const k = h.k * h.k * (3 - 2 * h.k);
    v.copy(h.from.userData.rest).add(h.mid); camera.worldToLocal(v); h.m.position.set(mix(v.x, spot[0], k), mix(v.y, spot[1], k) + Math.sin(k * Math.PI) * .12, mix(v.z, spot[2], k)); h.m.scale.setScalar(mix(1, want * h.big, k));
    if (!h.touched && !h.leaving && !quick) h.spin = -.45 + Math.sin((h.age = (h.age ?? 0) + dt) * .8) * .5 + (h.item.name === 'Two-way shop' ? h.age * .9 : 0);
    h.inner.rotation.set(h.tilt * k, h.spin * k + (h.leaving || quick ? 0 : (1 - k) * -Math.PI * 2), 0);
    if (h.leaving && h.k === 0) { hand.remove(h.m); if (held?.from !== h.from) h.from.visible = true; old.splice(old.indexOf(h), 1); }
  }
  dim.material.opacity = near(dim.material.opacity, held ? .62 : 0, 8); dim.visible = dim.material.opacity > .01; torch.intensity = dim.material.opacity * 9;

  const talk = $('talk'); if (!talk.hidden) { const busy = document.body.classList.contains('busy') && !tallScreen; v.set(tallScreen ? .1 : busy ? 0 : .85, tallScreen ? 3.55 : busy ? 3.55 : 3.1, .3).project(camera); talk.style.left = Math.round((v.x + 1) / 2 * innerWidth) + 'px'; talk.style.top = Math.round((1 - v.y) / 2 * innerHeight) + 'px'; }
  // shadows only change when something moves; the picture gets a little coarser if the device can't keep up
  const moving = open !== frame.open || frame.held !== held || old.length !== frame.old; frame.open = open; frame.held = held; frame.old = old.length; renderer.shadowMap.needsUpdate = moving;
  if (dt > 0 && ms > 4000) { pace.sum += dt; if (++pace.n === 45) { if (pace.sum / 45 > .022 && pace.ratio > 1) { pace.ratio = Math.max(1, pace.ratio - .25); renderer.setPixelRatio(pace.ratio); renderer.setSize(innerWidth, innerHeight, false); } pace.sum = pace.n = 0; } }
  renderer.render(scene, camera);
}
resize(); addEventListener('resize', resize);
document.body.classList.remove('plain'); $('list').removeAttribute('open');
renderer.setAnimationLoop(frame);
