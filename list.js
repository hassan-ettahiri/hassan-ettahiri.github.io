// Fills the plain list, and keeps it on screen as the whole page unless the 3D shop starts.
const GH = 'https://github.com/hassan-ettahiri/';
const STACK = [
  ['TypeScript', 'NestJS, Next.js, React, Prisma, PostgreSQL'], ['PHP', 'Laravel, my own MVC core, MySQL, admin areas'],
  ['C#', '.NET, WPF, Windows Forms, Entity Framework, SQLite'], ['C', 'Processes, pipes, signals, threads, mutexes, rendering'],
  ['C++', 'TCP sockets, event loops, object design'], ['Docker', 'Compose, custom images, NGINX, TLS, volumes'], ['Python', 'PDF text extraction, regular expressions, JSON'],
];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
{
  const $ = id => document.getElementById(id), link = (repo, text = 'See the code') => el('a', { href: GH + repo, textContent: text });
  for (const p of PROJECTS) $('big').append(el('article', {}, el('h3', { textContent: p.name }), el('p', { className: 'tech', textContent: p.tech }), el('p', { textContent: p.text }),
    ...(p.points ? [el('ul', {}, ...p.points.map(s => el('li', { textContent: s })))] : []), ...(p.repo ? [link(p.repo)] : [])));
  for (const [name, text, repo] of OTHERS) $('small').append(el('li', {}, repo ? link(repo, name) : el('strong', { textContent: name }), ' ' + text));
  for (const [a, b] of STACK) $('stack').append(el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })));
  document.body.classList.add('plain'); $('list').setAttribute('open', '');
}
