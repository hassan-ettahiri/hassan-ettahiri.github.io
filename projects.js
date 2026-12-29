// One entry = one full-screen frame, in this order. Leave out "repo" for private work: no link is shown.
// art(g, t) draws on a 100 x 100 canvas. t goes from 0 to 1 while the frame arrives and holds.
const INK = '#160a33', PAPER = '#fff7e6', COIN = '#ffc83d', CORAL = '#ff5f4a', SKY = '#74c8f5', PINK = '#ff9fbd', PLUM = '#231349', NIGHT = '#0f0628', WOOD = '#9c6038', ORANGE = '#f08a3c', BLUE = '#4a7fd6';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };   // eased progress between a and b
const mix = (a, b, t) => a + (b - a) * t;
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const disc = (g, c, x, y, r, a = 0, b = TAU) => { g.fillStyle = c; g.beginPath(); if (b - a < 6.28) g.moveTo(x, y); g.arc(x, y, r, a, b); g.fill(); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const say = (g, c, t, x, y, size, max = 90, font = '"Dela Gothic One", "Arial Black", Impact, sans-serif') => { g.fillStyle = c; g.font = `${size}px ${font}`; g.fillText(t, x, y, max); };
const MONO = 'ui-monospace, Consolas, monospace';

const PROJECTS = [
  {
    name: 'GraphMaster', tech: 'TypeScript, Next.js, Prisma', bg: SKY,
    text: 'A learning platform that plays like a game. Pupils earn points and levels, teachers build the exercises.',
    points: ['Matching games, crosswords and timed quizzes', 'Exercise builders and invite codes for teachers', 'Charts that show how each class is progressing'],
    art(g, t) {
      const c = [CORAL, COIN, PLUM, PINK], to = [2, 0, 3, 1];
      for (let i = 0; i < 4; i++) { box(g, PAPER, 3, 4 + i * 19, 31, 15); box(g, PAPER, 66, 4 + i * 19, 31, 15); }
      for (let i = 0; i < 4; i++) {
        const k = part(t, .1 + i * .15, .32 + i * .15), y = 11.5 + i * 19, y2 = 11.5 + to[i] * 19;
        disc(g, c[i], 12, y, 4.5); box(g, '#c4b494', 19, y - 1.6, 11, 3.2); disc(g, k === 1 ? c[i] : '#d9c9a8', 88, y2, 4.5); box(g, '#c4b494', 70, y2 - 1.6, 11, 3.2);
        if (k > 0) line(g, c[i], 3, 34, y, mix(34, 66, k), mix(y, y2, k));
      }
      box(g, INK, 3, 83, 94, 12); box(g, COIN, 5, 85, 90 * part(t, .1, .8), 8);
    },
  },
  {
    name: 'Nexus Campus', tech: 'TypeScript, NestJS, React, PostgreSQL', bg: ORANGE,
    text: 'A study platform for developers, built by a team as separate services in Docker. My part includes the schedule service.',
    points: ['Planner with day, week, month and task views', 'Study rooms, focus timers and streaks', 'Prisma models, validation and automated tests'],
    art(g, t) {
      box(g, '#c4641d', 9, 13, 88, 84); box(g, PAPER, 3, 6, 88, 84); box(g, INK, 3, 6, 88, 13);
      for (let i = 0; i < 5; i++) box(g, i === 2 ? COIN : '#6b5a99', 8 + i * 17, 10.5, 10, 4);
      for (let i = 1; i < 5; i++) box(g, '#eadfc6', 3 + i * 17.2, 19, .7, 71);
      [[0, 25, 20, CORAL], [1, 38, 28, BLUE], [2, 23, 16, COIN], [3, 48, 22, PINK], [0, 54, 26, SKY], [4, 28, 34, PLUM], [2, 50, 30, '#8fd3a5']].forEach(([d, y, h, c], i) => {
        const k = part(t, .06 + i * .09, .28 + i * .09); if (!k) return;
        const x = 5 + d * 17.2; box(g, c, x, mix(y - 40, y, k), 14.2, h * k);
        if (t > .86 && i < 4) line(g, INK, 1.8, x + 4, y + h / 2, x + 6.4, y + h / 2 + 2.6, x + 11, y + h / 2 - 3);
      });
    },
  },
  {
    name: 'Shop till', tech: 'C#, .NET 8, WPF, SQLite', bg: COIN,
    text: 'A point-of-sale app for a hardware store, covering stock, sales and daily reports.',
    points: ['Receipts printed as PDF', 'Automatic daily backups with clean-up', 'MVVM structure with Entity Framework Core'],
    art(g, t) {
      const h = part(t, .08, .85) * 58;
      box(g, '#d99c14', 28, 64 - h, 46, h); box(g, PAPER, 24, 62 - h, 46, h + 2);
      g.save(); g.beginPath(); g.rect(24, 62 - h, 46, h); g.clip();
      say(g, INK, 'REÇU', 30, 74 - h, 8); [20, 15, 23, 12].forEach((w, i) => { box(g, '#c4b494', 30, 80 - h + i * 7, w, 3); box(g, INK, 57, 80 - h + i * 7, 8, 3); });
      box(g, CORAL, 30, 108 - h, 35, 7); g.restore();
      box(g, INK, 8, 60, 82, 8); poly(g, PLUM, 12, 68, 86, 68, 94, 96, 4, 96);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) box(g, Math.floor(t * 30) % 18 === (r * 7 + c * 5) % 18 ? CORAL : '#8b7bb8', 18 + c * 11, 73 + r * 7, 8, 4.4);
    },
  },
  {
    name: 'Two-way shop', tech: 'PHP 8, MySQL, no framework', bg: BLUE, fg: '#ffffff',
    text: 'A company site rebuilt from WordPress on my own MVC core. It reads left to right in French and right to left in Arabic.',
    points: ['Products, cart, orders and admin pages', 'Prepared statements and CSRF checks on every form', 'Router, sessions and database layer written by hand'],
    art(g, t) {
      const k = part(t, .3, .7), at = (l, w) => mix(l, 100 - l - w, k);
      box(g, '#2c57a3', 9, 15, 88, 78); box(g, PAPER, 4, 9, 88, 78); box(g, INK, 4, 9, 88, 11);
      g.save(); g.translate(-2, 0);
      box(g, COIN, at(10, 9), 12.5, 9, 4); for (let i = 0; i < 3; i++) box(g, '#8b7bb8', at(62 + i * 9, 6), 12.5, 6, 4);
      box(g, CORAL, at(12, 34), 27, 34, 30);
      [30, 24, 18].forEach((w, i) => box(g, i ? '#c4b494' : INK, at(52, w), 29 + i * 9, w, 5));
      for (let i = 0; i < 3; i++) { box(g, [SKY, PINK, COIN][i], at(12 + i * 26, 22), 64, 22, 17); }
      g.restore();
      const s = Math.abs(1 - 2 * k);
      g.save(); g.translate(50, 91); disc(g, INK, 0, 0, 9); g.scale(Math.max(.05, s), 1); g.textAlign = 'center'; say(g, COIN, k < .5 ? 'Fr' : 'ع', 0, k < .5 ? 3.2 : 1.5, 9, 14); g.restore();
    },
  },
  {
    name: 'ft_irc', tech: 'C++98, TCP sockets', bg: '#432a8c', fg: PAPER,
    text: 'A chat server written from scratch by three of us. Real IRC clients can connect to it and talk.',
    points: ['One poll() loop serves every client', 'Channels, operators, topics, invites and kicks', 'A bot that plays rock, paper, scissors'],
    art(g, t) {
      const seats = [[14, 14, CORAL], [86, 14, SKY], [14, 86, COIN], [86, 86, PINK]];
      for (const [x, y] of seats) line(g, '#8f78d6', 1.6, 50, 50, x, y);
      for (let i = 0; i < 4; i++) {
        const k = clamp((t * 4.4 - i) % 4.4), [x, y, c] = seats[i]; if (t * 4.4 < i || k >= 1) continue;
        if (k < .45) disc(g, c, mix(x, 50, k / .45), mix(y, 50, k / .45), 3);
        else seats.forEach(([a, b], j) => { if (j !== i) disc(g, c, mix(50, a, (k - .45) / .55), mix(50, b, (k - .45) / .55), 3); });
      }
      seats.forEach(([x, y, c], i) => {
        const on = part(t, i * .1, .15 + i * .1), s = 1 + .12 * Math.sin(t * 16 + i * 2);
        g.save(); g.translate(x, y); g.scale(on * s, on * s); box(g, c, -13, -10, 26, 17); poly(g, c, -7, 6, 1, 6, -7, 13); box(g, INK, -8, -5, 16, 2.4); box(g, INK, -8, 0, 10, 2.4); g.restore();
      });
      box(g, NIGHT, 34, 34, 34, 36); for (let i = 0; i < 3; i++) { box(g, PAPER, 32, 32 + i * 11.6, 34, 9.6); disc(g, Math.floor(t * 24 + i) % 3 ? '#8fd3a5' : CORAL, 38, 36.8 + i * 11.6, 1.9); box(g, INK, 45, 35.8 + i * 11.6, 16, 2); }
    },
  },
  {
    name: 'Inception', tech: 'Docker Compose, Linux', bg: PAPER,
    text: 'A small web infrastructure where every service runs in a container I built myself, without ready-made images.',
    points: ['NGINX as the only entrance, over TLS', 'WordPress with PHP-FPM, and MariaDB', 'A private network and volumes that keep the data'],
    art(g, t) {
      box(g, BLUE, 0, 86, 100, 14); box(g, '#2c57a3', 0, 94, 100, 6);
      poly(g, INK, 6, 78, 96, 78, 88, 92, 14, 92);
      const names = ['MariaDB', 'WordPress', 'NGINX'], c = [CORAL, COIN, SKY], d = ['#d8432f', '#d99c14', '#3f93c4'];
      for (let i = 0; i < 3; i++) {
        const k = part(t, .05 + i * .25, .3 + i * .25), y = mix(-24, 59 - i * 19.5, k); if (!k) continue;
        if (k < 1) line(g, INK, 1.2, 51, -4, 51, y);
        box(g, c[i], 16, y, 70, 18.5); for (let j = 0; j < 14; j++) box(g, d[i], 17.5 + j * 5, y + 1.5, 1.6, 15.5);
        box(g, c[i], 26, y + 4, 50, 10.5); g.textAlign = 'center'; say(g, INK, names[i], 51, y + 12, 7.6, 48); g.textAlign = 'left';
      }
    },
  },
  {
    name: 'Online shop', repo: 'e-commerce_by_laravel', tech: 'PHP, Laravel 10', bg: PINK,
    text: 'A full store: catalogue, cart, checkout, orders and reviews, with an admin area for products and promotions.',
    art(g, t) {
      poly(g, '#e07a9c', 30, 42, 88, 42, 95, 96, 30, 96);
      g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.arc(50, 41, 16, Math.PI, 0); g.stroke();
      const drop = (i, x, draw) => { const k = part(t, .08 + i * .17, .4 + i * .17); g.save(); g.translate(x, mix(-22, 62, k * k)); g.rotate((1 - k) * (i % 2 ? .7 : -.7)); draw(); g.restore(); };
      drop(0, 36, () => { poly(g, SKY, -13, -12, -5, -12, 0, -8, 5, -12, 13, -12, 19, -2, 12, 2, 10, -1, 10, 16, -10, 16, -10, -1, -12, 2, -19, -2); });
      drop(1, 64, () => { box(g, ORANGE, -11, -11, 22, 22); box(g, PAPER, -3, -11, 6, 22); });
      drop(2, 47, () => { disc(g, COIN, 0, 0, 11); disc(g, '#e0a51c', 0, 0, 6.5); });
      poly(g, CORAL, 19, 40, 81, 40, 88, 94, 12, 94); poly(g, '#d8432f', 70, 40, 81, 40, 88, 94, 72, 94);
      const n = t > .72 ? 3 : t > .55 ? 2 : t > .38 ? 1 : 0;
      disc(g, PAPER, 43, 68, 14); say(g, INK, String(n), 37.5, 75, 19);
    },
  },
  {
    name: 'Client manager', repo: 'ClientManagement', tech: 'C#, .NET 6, SQLite', bg: COIN,
    text: 'A Windows app that tracks clients, debts and payments, and notifies you when a payment is due.',
    art(g, t) {
      box(g, '#d99c14', 9, 15, 86, 80); box(g, PAPER, 4, 9, 86, 80); box(g, PLUM, 4, 9, 86, 11);
      [48, 34, 56, 28, 42].forEach((w, i) => {
        const y = 32 + i * 12, k = part(t, .05 + i * .11, .3 + i * .11), late = i === 2 && t > .68;
        disc(g, late ? CORAL : SKY, 14, y, 4.2 * k); box(g, late ? CORAL : '#c4b494', 23, y - 2.5, w * k, 5);
      });
      const b = part(t, .68, .82), s = b * (1 + Math.sin(b * Math.PI) * .35), swing = Math.sin(t * 60) * .12 * (t < 1 ? b : 0);
      g.save(); g.translate(84, 16); g.rotate(swing); g.scale(s, s);
      disc(g, CORAL, 0, 0, 15); g.fillStyle = PAPER; g.beginPath(); g.moveTo(-8, 5); g.quadraticCurveTo(-5, 2, -5, -3); g.arc(0, -3, 5, Math.PI, 0); g.quadraticCurveTo(5, 2, 8, 5); g.fill(); disc(g, PAPER, 0, 7, 2.3);
      g.restore();
    },
  },
  {
    name: 'minishell', repo: 'minishell', tech: 'C, readline', bg: CORAL,
    text: 'A working Unix shell: quotes, variables, pipes, redirections, heredocs and seven built-in commands.',
    art(g, t) {
      g.strokeStyle = INK; g.lineWidth = 15; g.lineJoin = 'miter'; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(5, 7); g.lineTo(33, 32); g.lineTo(5, 57); g.stroke();
      if (Math.floor(t * 14) % 2 === 0 || t > .95) box(g, PAPER, 45, 46, 46, 14);
      box(g, INK, 2, 68, 96, 29);
      const cmd = 'cat log | sort | uniq > out', n = Math.round(part(t, .15, .7) * cmd.length);
      say(g, COIN, '->', 6, 80, 6.4, 90, MONO); say(g, PAPER, cmd.slice(0, n), 16, 80, 5.4, 80, MONO);
      if (t > .78) say(g, COIN, '->', 6, 91, 6.4, 90, MONO);
    },
  },
  {
    name: 'cub3D', repo: 'cub3d', tech: 'C, miniLibX', bg: NIGHT, fg: PAPER,
    text: 'A first-person 3D view built from a flat text map, by casting one ray for every column of the screen.',
    map: ['111111111111111', '111111000111111', '111110000011111', '111100000001111', '111000000000111', '110000000000011', '100001111100001', '110000111000011', '111000010000111', '111100000001111', '111110000011111', '111111000111111', '111111111111111'],
    art(g, t) {
      const a = mix(-.5, 2.5, t), px = 7.5 + Math.sin(t * 3) * .9, py = 4.1, cols = 110, wide = 100 / cols, rays = [];
      box(g, PLUM, 0, 0, 100, 33); box(g, '#1d0f45', 0, 33, 100, 33);
      for (let i = 0; i < cols; i++) {
        const s = (i / cols * 2 - 1) * .66, dx = Math.sin(a) + Math.cos(a) * s, dy = -Math.cos(a) + Math.sin(a) * s;
        let cx = Math.floor(px), cy = Math.floor(py), side = 0, d = 0;
        const ix = Math.abs(1 / dx), iy = Math.abs(1 / dy);
        let nx = (dx < 0 ? px - cx : cx + 1 - px) * ix, ny = (dy < 0 ? py - cy : cy + 1 - py) * iy;
        while (this.map[cy][cx] === '0') if (nx < ny) { d = nx; nx += ix; cx += Math.sign(dx); side = 0; } else { d = ny; ny += iy; cy += Math.sign(dy); side = 1; }
        const h = 92 / d, top = 33 - h / 2, lum = clamp(1.3 - d * .13, .4, 1) * (side ? 1 : .78), u = side ? px + dx * d : py + dy * d;
        for (let r = 0; r < 6; r++) {
          const y0 = clamp(top + h * r / 6, 0, 66), y1 = clamp(top + h * (r + 1) / 6, 0, 66);
          const edge = ((u * 3 + (r % 2) * .5) % 1 + 1) % 1 < .09, v = (edge ? .45 : 1) * lum;
          box(g, `rgb(${176 * v | 0},${98 * v | 0},${58 * v | 0})`, i * wide, y0, wide + .15, y1 - y0);
          if (y1 < 66) box(g, `rgb(${70 * lum | 0},${40 * lum | 0},${34 * lum | 0})`, i * wide, y1 - h * .014, wide + .15, h * .02);
        }
        if (i % 6 === 0 || i === cols - 1) rays.push([px + dx * d, py + dy * d]);
      }
      const m = 2.5, ox = 31, oy = 68;
      this.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === '0') box(g, '#3d2478', ox + x * m, oy + y * m, m + .05, m + .05); }));
      for (const [x, y] of rays) line(g, COIN, .28, ox + px * m, oy + py * m, ox + x * m, oy + y * m);
      disc(g, COIN, ox + px * m, oy + py * m, 1.3);
    },
  },
];

// [name, text, repo]. Without a repo the name is plain text.
const OTHERS = [
  ['Philosophers', 'C. Threads share forks, guarded by mutexes and a monitor.', 'philo'],
  ['so_long', 'C. A 2D tile game with Pac-Man sprites, coins and enemies.', 'so_long'],
  ['push_swap', 'C. Sorts numbers with two stacks and a short list of moves.', 'push_swap'],
  ['PDF to JSON', 'Python. Turns dairy control reports into structured data.', 'extract_data_from_pdf'],
  ['Memory app', 'Dart, Flutter. Screens for a review and reminder app.'],
  ['minitalk', 'C. Two programs talk by sending one bit per Unix signal.', 'minitalk'],
  ['libft', 'C. My own version of standard library functions, plus linked lists.', 'libft'],
  ['cpp_day', 'C++. Exercises on classes, references and fixed-point numbers.', 'cpp_day'],
  ['meteoPOO', 'C++. A weather station built on the observer pattern.', 'meteoPOO'],
  ['banque_java', 'Java. Bank model with branches, staff and two account types.', 'banque_java'],
  ['Location-de-voiture_C', 'C. Console app for car rental: cars, clients and contracts.', 'Location-de-voiture_C'],
];
