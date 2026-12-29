// The packaging: every project is a product. Each builder returns a group standing on y = 0, centred on x and z.
import * as THREE from 'three';

const DISPLAY = '"Dela Gothic One", "Arial Black", sans-serif', ARABIC = 'Lalezar, Tahoma, sans-serif';
const P = Object.fromEntries(PROJECTS.map(p => [p.name, p])), O = Object.fromEntries(OTHERS.map(o => [o[0], o]));

/* ---------- small tools ---------- */
export const paint = (w, h, draw, px = 420) => {           // a canvas texture, w x h in shop units
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const g = c.getContext('2d'); g.scale(c.width / 100, c.width / 100); draw(g, 100 * c.height / c.width, c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const fit = (g, s, x, y, max, size, color, font = DISPLAY, align = 'center') => {
  g.font = `${size}px ${font}`; const w = g.measureText(s).width; if (w > max) g.font = `${size *= max / w}px ${font}`;
  g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); g.textAlign = 'left'; return size;
};
export const mat = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, ...more });      // plain colours are cheap: weld() gives them a simple matte material
const skin = (map, more = {}) => new THREE.MeshStandardMaterial({ map, roughness: .55, ...more });
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const boxy = (w, h, d, m, x = 0, y = h / 2, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const group = (...kids) => { const g = new THREE.Group(); g.add(...kids); return g; };
const picture = (g, art, x, y, size, t = 1) => { g.save(); g.translate(x, y); g.scale(size / 100, size / 100); g.beginPath(); g.rect(0, 0, 100, 100); g.clip(); art.art(g, t); g.restore(); };
const pack = (w, h, d, color, front, back = front, side) => {
  const m = mat(color), s = side ? skin(paint(d, h, side)) : m;
  return boxy(w, h, d, [s, s, m, m, skin(paint(w, h, front)), skin(paint(w, h, back))]);
};
const METAL = mat('#d9d4cc', { metalness: .85, roughness: .3 });
const can = (r, h, color, draw, lid = METAL) => {
  const wrap = paint(Math.PI * 2 * r, h, (g, H) => { g.fillStyle = color; g.fillRect(0, 0, 100, H); draw(g, H); }, 460);
  const body = mesh(new THREE.CylinderGeometry(r, r, h - .03, 48, 1, true), skin(wrap, { roughness: .38, metalness: .15 }), 0, h / 2); body.rotation.y = Math.PI;
  const rim = new THREE.CylinderGeometry(r * 1.02, r * 1.02, .022, 48);
  return group(body, mesh(rim, lid, 0, .011), mesh(rim, lid, 0, h - .011));
};
const upright = (color, name, art, ink = INK) => (g, H) => {  // name on top, picture under it
  g.fillStyle = color; g.fillRect(0, 0, 100, H); fit(g, name, 50, 15, 90, 15, ink);
  const s = Math.min(88, H - 24); picture(g, art, 50 - s / 2, 20, s);
};

/* ---------- the ten big ones ---------- */
const bigs = {
  'GraphMaster': () => pack(.84, .62, .16, '#3f93c4', (g, H) => {
    g.fillStyle = SKY; g.fillRect(0, 0, 100, H); box(g, INK, 0, 0, 100, 20); fit(g, 'GraphMaster', 50, 15.4, 92, 15, COIN); picture(g, P['GraphMaster'], 24, 22, 52);
    disc(g, CORAL, 88, 62, 9); fit(g, '+XP', 88, 65, 14, 8, PAPER);
  }, undefined, (g, H) => { g.fillStyle = SKY; g.fillRect(0, 0, 100, H); g.save(); g.translate(70, H / 2); g.rotate(-Math.PI / 2); fit(g, 'GraphMaster', 0, 0, H * .85, 60, INK); g.restore(); }),
  'Nexus Campus': () => pack(.56, .7, .2, '#c4641d', upright(ORANGE, 'Nexus Campus', P['Nexus Campus'])),
  'Two-way shop': () => {                                  // French on one side, Arabic on the other, like the site
    const p = P['Two-way shop'], face = (t, name, font, arrow) => (g, H) => { g.fillStyle = BLUE; g.fillRect(0, 0, 100, H); fit(g, name, 50, 19, 84, 21, '#fff', font); picture(g, p, 9, 26, 82, t); fit(g, arrow, 50, H - 3, 80, 13, COIN); };
    return pack(.46, .62, .3, '#2c57a3', face(0, 'La boutique', DISPLAY, '→'), face(1, 'المتجر', ARABIC, '←'));
  },
  'ft_irc': () => can(.19, .5, '#432a8c', (g, H) => { fit(g, 'ft_irc', 50, 11, 30, 10, COIN); picture(g, P['ft_irc'], 38, 14, 24); }),
  'Inception': () => {
    const rows = [['MariaDB', CORAL, '#d8432f'], ['WordPress', COIN, '#d99c14'], ['NGINX', SKY, '#3f93c4']];
    return group(...rows.map(([n, c, d], i) => {
      const ribs = (g, H) => { g.fillStyle = c; g.fillRect(0, 0, 100, H); for (let x = 2; x < 100; x += 5) box(g, d, x, 1.5, 1.8, H - 3); };
      const b = pack(.72 - i * .04, .21, .3, d, (g, H) => { ribs(g, H); box(g, c, 12, H * .2, 76, H * .62); fit(g, n, 50, H * .7, 70, 17, INK); }, ribs, ribs);
      b.position.y += i * .213; b.rotation.y = [0, .05, -.06][i]; return b;
    }));
  },
  'Online shop': () => {
    const bag = pack(.5, .5, .2, '#d8432f', (g, H) => { g.fillStyle = CORAL; g.fillRect(0, 0, 100, H); disc(g, PAPER, 50, 58, 27); fit(g, '3', 50, 71, 40, 36, INK); fit(g, 'Online shop', 50, 19, 84, 14, INK); });
    const h = () => mesh(new THREE.TorusGeometry(.11, .014, 10, 30, Math.PI), mat(INK)), a = h(), b = h(); a.position.set(0, .5, .08); b.position.set(0, .5, -.08); return group(bag, a, b);
  },
  'Client manager': () => {
    const book = pack(.44, .56, .07, PAPER, upright(COIN, 'Client manager', P['Client manager'])), rings = [];
    for (let i = 0; i < 9; i++) { const r = mesh(new THREE.TorusGeometry(.032, .007, 8, 16), METAL, -.18 + i * .045, .56, 0); r.rotation.y = Math.PI / 2; rings.push(r); }
    return group(book, ...rings);
  },
  'minishell': () => {                                     // a shell, obviously: one tube, winding and growing
    const turns = 3.6, N = 260, M = 26, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = u * turns * Math.PI * 2 - 1.2, grow = Math.pow(1.55, u * turns - turns), R = .2 * grow, r = .165 * grow * (1 + .05 * Math.sin(a * 11)), y = .5 - .33 * grow;
      for (let j = 0; j <= M; j++) { const b = j / M * Math.PI * 2; pos.push((R + Math.cos(b) * r) * Math.cos(a), y + Math.sin(b) * r * 1.05, (R + Math.cos(b) * r) * Math.sin(a)); uv.push(j / M, u * 24); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const stripes = paint(1, .5, (g, H) => { g.fillStyle = CORAL; g.fillRect(0, 0, 100, H); box(g, '#ffb49f', 0, 0, 100, H * .34); box(g, '#d8432f', 0, H * .8, 100, H * .2); }, 128); stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping;
    const shell = mesh(geo, skin(stripes, { side: THREE.DoubleSide, roughness: .3 }), 0, .5, -.12); shell.rotation.set(1.2, 0, .1);
    const stand = pack(.5, .15, .34, INK, (g, H) => { g.fillStyle = INK; g.fillRect(0, 0, 100, H); fit(g, '-> minishell', 50, H * .68, 88, 14, COIN, MONO); });
    const all = group(shell, stand); all.scale.setScalar(.8); return group(all);
  },
  'cub3D': () => {
    const b = pack(.6, .4, .3, '#0f0628', (g, H) => { g.fillStyle = NIGHT; g.fillRect(0, 0, 100, H); g.save(); g.beginPath(); g.rect(36, 5, 60, H - 10); g.clip(); g.translate(36, 5); g.scale(.86, .86); P['cub3D'].art(g, .97); g.restore(); fit(g, 'cub3D', 5, 27, 30, 12, COIN, DISPLAY, 'left'); fit(g, 'pure', 5, 40, 26, 7, PAPER, DISPLAY, 'left'); fit(g, 'cubes', 5, 48, 26, 7, PAPER, DISPLAY, 'left'); });
    const s = mat('#fffaf0', { roughness: .85 }), cubes = [[-.12, .4, .02, .2], [.0, .4, .05, -.3], [.13, .4, -.02, .5], [-.05, .49, .03, .7]].map(([x, y, z, r]) => { const c = boxy(.09, .09, .09, s, x, y + .045, z); c.rotation.y = r; return c; });
    return group(b, ...cubes);
  },
  'Shop till': () => {
    const dark = mat(PLUM, { roughness: .4 }), base = boxy(.86, .2, .6, dark), desk = boxy(.8, .05, .42, mat(INK), 0, .25, .06); desk.rotation.x = .22;
    const keys = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) keys.push(boxy(.075, .03, .07, mat((r * 7 + c * 5) % 18 === 5 ? CORAL : r === 0 && c > 3 ? COIN : '#8b7bb8'), -.29 + c * .1, .305 - r * .022, -.06 + r * .1));
    const head = boxy(.62, .3, .1, [dark, dark, dark, dark, skin(paint(.62, .3, (g, H) => { g.fillStyle = INK; g.fillRect(0, 0, 100, H); box(g, '#173a2c', 6, 6, 88, H - 12); fit(g, 'Shop till', 50, H * .62, 74, 17, '#8df0b4', MONO); }), { emissive: '#8df0b4', emissiveIntensity: .06 }), dark], -.06, .5, -.2);
    const slip = boxy(.2, .26, .008, mat(PAPER), .32, .43, -.16); slip.rotation.x = -.18;
    return group(base, desk, ...keys, head, boxy(.1, .2, .08, dark, -.06, .3, -.2), boxy(.24, .1, .2, dark, .32, .28, -.18), slip);
  },
};

/* ---------- the small ones ---------- */
const smalls = {
  'Philosophers': () => pack(.26, .74, .12, '#e0a51c', (g, H) => {           // they share forks, so: pasta
    g.fillStyle = COIN; g.fillRect(0, 0, 100, H); box(g, '#8a5a12', 14, 84, 72, H - 98); for (let x = 15; x < 86; x += 3.6) box(g, x % 2 > 1 ? '#f6d98a' : '#eac25f', x, 84, 2.6, H - 98);
    box(g, CORAL, 0, 0, 100, 72); fit(g, 'Philo', 50, 31, 84, 30, PAPER); fit(g, 'sophers', 50, 56, 84, 30, PAPER); disc(g, PAPER, 50, H * .7, 24); for (const x of [-7, 0, 7]) box(g, INK, 48.6 + x, H * .7 - 17, 2.8, 14); box(g, INK, 41.6, H * .7 - 5, 16.8, 3); box(g, INK, 48.4, H * .7 - 4, 3.2, 21);
  }),
  'so_long': () => {
    const glass = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .2, roughness: .05, depthWrite: false }), jar = mesh(new THREE.CylinderGeometry(.2, .2, .4, 40), glass, 0, .2); jar.castShadow = false;
    const balls = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = i % 4 ? .125 : .03; balls.push(mesh(new THREE.SphereGeometry(.052, 18, 14), mat([COIN, CORAL, PINK, SKY][i % 4], { roughness: .25 }), Math.cos(a) * r, .055 + Math.floor(i / 6) * .062, Math.sin(a) * r)); }
    const tag = can(.203, .12, COIN, (g, H) => fit(g, 'so_long', 50, H * .72, 27, 8, INK)); tag.position.y = .12; tag.children.slice(1).forEach(c => { c.visible = false; });
    return group(...balls, jar, tag, mesh(new THREE.CylinderGeometry(.21, .21, .07, 40), mat(CORAL), 0, .43));
  },
  'push_swap': () => group(...[.26, .34, .43, .53].map((h, i) => { const c = can(.115, h, [CORAL, COIN, SKY, PINK][i], (g, H) => { fit(g, String(i + 1), 50, H * .5 + 6, 20, 18, INK); if (h > .3) fit(g, 'push_swap', 50, H - 7, 28, 6, INK); }); c.position.x = -.375 + i * .25; return c; })),
  'PDF to JSON': () => {                                    // it reads dairy reports, so: milk
    const w = .28, body = pack(w, .42, w, '#ffffff', (g, H) => { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 100, H); poly(g, BLUE, 0, H, 0, H * .6, 30, H * .52, 60, H * .62, 100, H * .5, 100, H); fit(g, 'PDF', 50, 40, 80, 32, BLUE); fit(g, 'to JSON', 50, 62, 84, 17, INK); fit(g, '{ milk }', 50, H - 14, 80, 18, '#fff', MONO); });
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, .13); s.closePath();
    const roof = mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), mat('#fffdf8'), -w / 2, .42, 0); roof.rotation.y = Math.PI / 2;
    return group(body, roof, boxy(w, .09, .012, mat(BLUE), 0, .575, 0));
  },
  'Memory app': () => {
    const red = mat(CORAL, { roughness: .3 }), ring = mesh(new THREE.CylinderGeometry(.21, .21, .12, 48), red, 0, .27); ring.rotation.x = Math.PI / 2;
    const face = mesh(new THREE.CircleGeometry(.18, 48), skin(paint(.36, .36, g => { g.fillStyle = PAPER; g.fillRect(0, 0, 100, 100); for (let i = 0; i < 12; i++) disc(g, INK, 50 + Math.sin(i * TAU / 12) * 40, 50 - Math.cos(i * TAU / 12) * 40, i % 3 ? 1.8 : 3.6); fit(g, 'Memory', 50, 74, 54, 12, INK); line(g, INK, 5, 50, 50, 34, 36); line(g, CORAL, 4, 50, 50, 68, 24); disc(g, INK, 50, 50, 5); })), 0, .27, .0615);
    const bells = [-1, 1].map(s => { const b = mesh(new THREE.SphereGeometry(.075, 24, 12, 0, TAU, 0, Math.PI / 2), METAL, s * .13, .45, 0); b.rotation.z = -s * .6; return b; }), legs = [-1, 1].map(s => { const l = mesh(new THREE.CylinderGeometry(.016, .012, .12, 12), METAL, s * .13, .05, 0); l.rotation.z = s * .4; return l; });
    return group(ring, face, ...bells, ...legs);
  },
  'minitalk': () => {
    const m = y => { const b = pack(.36, .1, .22, '#d8432f', (g, H) => { g.fillStyle = '#8a5a12'; g.fillRect(0, 0, 100, H); }); b.position.y += y; return b; };
    const top = pack(.36, .25, .08, '#d8432f', (g, H) => { g.fillStyle = CORAL; g.fillRect(0, 0, 100, H); fit(g, 'minitalk', 50, 20, 86, 17, PAPER); '01101'.split('').forEach((b, i) => { box(g, '#f0d9a8', 21 + i * 13, 34, 3.6, 28); disc(g, b === '1' ? COIN : INK, 22.8 + i * 13, 34, b === '1' ? 5.5 : 3.6); }); });
    top.position.y += .21; top.position.z = .02; return group(m(0), m(.105), top);
  },
  'libft': () => {
    const s = pack(.44, .58, .22, '#efe2c6', (g, H) => { g.fillStyle = '#fbf1dc'; g.fillRect(0, 0, 100, H); box(g, BLUE, 0, 16, 100, 5); box(g, BLUE, 0, H - 16, 100, 5); fit(g, 'libft', 50, 58, 80, 34, INK); fit(g, 'all-purpose', 50, 76, 80, 12, INK); disc(g, COIN, 50, 98, 13); fit(g, 'C', 50, 105, 20, 19, INK); });
    s.geometry = new THREE.BoxGeometry(.44, .58, .22, 14, 14, 6); const q = s.geometry.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), k = Math.cos(y / .58 * Math.PI) * .5 + .5; q.setZ(i, q.getZ(i) * (.55 + .75 * k * Math.cos(x / .44 * 2.2))); q.setX(i, x * (.94 + .08 * k)); }
    s.geometry.computeVertexNormals(); return s;
  },
  'cpp_day': () => { const c = can(.125, .34, ORANGE, (g, H) => { box(g, PAPER, 26, 8, 48, H - 16); fit(g, 'C++', 50, H * .55, 40, 17, ORANGE); fit(g, 'one a day', 50, H * .55 + 9, 38, 6, INK); }, mat(ORANGE)); return group(c, mesh(new THREE.CylinderGeometry(.105, .105, .09, 32), mat('#fff'), 0, .385)); },
  'meteoPOO': () => { const c = can(.095, .46, SKY, (g, H) => { disc(g, COIN, 57, 24, 7); disc(g, '#fff', 44, 34, 7); disc(g, '#fff', 52, 31, 8.5); disc(g, '#fff', 59, 35, 6); box(g, '#fff', 44, 33, 15, 8); fit(g, 'meteoPOO', 50, 57, 34, 8, INK); for (let i = 0; i < 3; i++) line(g, BLUE, 1.6, 45 + i * 6, 64, 43 + i * 6, 70); }); return group(c, mesh(new THREE.CylinderGeometry(.06, .085, .1, 32), mat('#fff'), 0, .51)); },
  'banque_java': () => can(.2, .42, '#4a2412', (g, H) => { box(g, COIN, 0, 4, 100, 2); box(g, COIN, 0, H - 6, 100, 2); disc(g, PAPER, 50, H / 2, 14); fit(g, 'JAVA', 50, H / 2 + 1, 24, 9, '#4a2412'); fit(g, 'banque', 50, H / 2 + 7, 20, 4.6, CORAL); }, mat(COIN, { metalness: .5, roughness: .35 })),
  'Location-de-voiture_C': () => {
    const red = mat(CORAL, { roughness: .25 }), glass = mat('#bfe6fb', { roughness: .1 }), tyre = mat('#1b1430'), parts = [boxy(.56, .13, .26, red, 0, .15), boxy(.3, .12, .22, glass, -.02, .27), boxy(.32, .025, .235, red, -.02, .34)];
    for (const x of [-.17, .17]) for (const z of [-.12, .12]) { const w = mesh(new THREE.CylinderGeometry(.075, .075, .05, 28), tyre, x, .075, z), hub = mesh(new THREE.CylinderGeometry(.035, .035, .054, 20), METAL, x, .075, z); w.rotation.x = hub.rotation.x = Math.PI / 2; parts.push(w, hub); }
    const plate = mesh(new THREE.PlaneGeometry(.3, .09), skin(paint(.3, .09, (g, H) => { g.fillStyle = COIN; g.fillRect(0, 0, 100, H); fit(g, 'à louer', 50, H * .76, 84, 22, INK); })), 0, .15, .132); return group(...parts, plate);
  },
};

/* ---------- fewer draw calls: parts that share a plain colour become one mesh ---------- */
export function weld(root) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), bins = new Map(), out = new THREE.Group();
  root.traverse(o => {
    if (!o.isMesh || !o.visible) return; const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(back.clone().multiply(o.matrixWorld)), many = Array.isArray(o.material);
    for (const part of many ? o.geometry.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }]) {
      const m = many ? o.material[part.materialIndex] : o.material, key = m.map || m.transparent || m.isMeshBasicMaterial || m.metalness > .5 ? m.uuid : 'plain' + (m.roughness < .5 ? m.roughness : '');
      if (!bins.has(key)) bins.set(key, { m, plain: key.startsWith('plain'), pos: [], nor: [], uv: [], col: [], cast: o.castShadow }); const b = bins.get(key);
      for (const [k, name, n] of [['pos', 'position', 3], ['nor', 'normal', 3], ['uv', 'uv', 2]]) for (const x of geo.attributes[name].array.subarray(part.start * n, (part.start + part.count) * n)) b[k].push(x);
      if (b.plain) for (let i = 0; i < part.count; i++) b.col.push(m.color.r, m.color.g, m.color.b);
    }
  });
  for (const b of bins.values()) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    if (b.plain) g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    const o = mesh(g, b.plain ? b.m.roughness < .5 ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: b.m.roughness }) : new THREE.MeshLambertMaterial({ vertexColors: true }) : b.m); o.castShadow = b.cast; out.add(o);
  }
  return out;
}

/* ---------- catalogue ---------- */
// The line Hassan says when you take something down.
const SAYS = {
  'GraphMaster': 'Careful, the kids get competitive with this one.', 'Nexus Campus': 'Best before: your exam.', 'Shop till': 'You want to buy the till? Bold.', 'Two-way shop': 'Turn it around. Same box, other direction.',
  'ft_irc': 'Fresh chat, tinned by three of us.', 'Inception': 'A box in a box in a box. Mind your back.', 'Online shop': 'A shop, from the shop.', 'Client manager': 'The credit notebook. I know who owes what.',
  'minishell': 'Hold it to your ear. You can hear the pipes.', 'cub3D': 'Two cubes in your tea? These are for walls.', 'Philosophers': 'They only have one fork each. It’s a long dinner.', 'so_long': 'One coin each. Watch out for the ghosts.',
  'push_swap': 'Small to tall. I can’t help it.', 'PDF to JSON': 'It reads dairy reports, so yes: milk.', 'Memory app': 'I would have forgotten it otherwise.', 'minitalk': 'On, off. On, off. That’s the whole language.',
  'libft': 'Everything else I baked starts with this.', 'cpp_day': 'One a day. Side effects: segfaults.', 'meteoPOO': 'Sunny, with a chance of observers.', 'banque_java': 'Strong. You can take it to the bank.', 'Location-de-voiture_C': 'For rent, not for sale. Read the label.',
};
export const GOODS = [
  ...PROJECTS.map(p => ({ ...p, make: () => weld(bigs[p.name]()) })),
  ...OTHERS.map(([name, text, repo]) => ({ name, repo, tech: text.split('. ')[0], text: text.split('. ').slice(1).join('. '), make: () => weld(smalls[name]()) })),
].map(g => ({ ...g, says: SAYS[g.name] }));
