// Linha de comando do site. Tudo o que ela mostra também existe como página.
{
const $ = (s, r = document) => r.querySelector(s);
const D = JSON.parse($('#data').textContent), T = D.t;
const log = $('#log'), input = $('#in');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const say = (s, x = '') => s.replace('{x}', x);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const text = (s, c = '') => el('p', { textContent: s, className: c });
const link = (href, s, blank) => el('a', Object.assign({ href, textContent: s }, blank ? { target: '_blank', rel: 'noopener' } : {}));
const L = (pt, en) => D.en ? en : pt;

// Arquivos: aceita sobre.md, sobre, about, /about/
const file = q => { q = plain(q).replace(/^[./~]+|\/+$/g, ''); const stem = s => plain(s).replace(/\.\w+$/, ''); return q && D.files.find(f => plain(f.f) === q || stem(f.f) === stem(q) || plain(f.n) === q || f.u.split('/').filter(Boolean).pop() === q); };
const talk = q => { q = plain(q).replace(/\.(md|html)$/, '').replace(/-/g, '_'); return q && D.talks.find(t => t.id === q || t.id.split('_').includes(q)); };

// SQL: select, where, order by e limit sobre uma tabela
const COL = { titulo: 'title', title: 'title', evento: 'event', event: 'event', ano: 'year', year: 'year', slides: 'slides', id: 'id', destaque: 'featured', featured: 'featured' };
const NAME = { title: T.col_title, event: T.col_event, year: T.col_year, slides: T.col_slides, id: 'id', featured: L('destaque', 'featured') };
function sql(q) {
  const m = q.replace(/;\s*$/, '').trim().match(/^select\s+(.+?)\s+from\s+([\w.]+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\S+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
  if (!m) throw T.t_syntax;
  if (!['palestras', 'talks', 'apresentacoes', 'presentations'].includes(plain(m[2]))) throw say(T.t_table, m[2]);
  const col = c => { const k = COL[plain(c.trim())]; if (!k) throw say(T.t_column, c.trim()); return k; };
  let rows = [...D.talks];
  const count = /^count\(\s*\*\s*\)$/i.test(m[1]);
  const cols = count ? [] : m[1].trim() === '*' ? ['id', 'title', 'event', 'year', 'slides'] : m[1].split(',').map(col);
  for (const w of m[3] ? m[3].split(/\s+and\s+/i) : []) {
    const c = w.trim().match(/^(\w+)\s*(!=|<>|>=|<=|=|>|<|i?like\b)\s*(?:'(.*)'|(\S+))$/i);
    if (!c) throw T.t_syntax;
    const k = col(c[1]), op = c[2].toLowerCase(), raw = plain(c[3] ?? c[4]);
    rows = rows.filter(r => {
      const a = typeof r[k] === 'number' ? r[k] : plain(r[k]), b = typeof a === 'number' ? Number(raw) : raw;
      if (op.endsWith('like')) return new RegExp('^' + raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$').test(String(a));
      return { '=': a === b, '!=': a !== b, '<>': a !== b, '>': a > b, '<': a < b, '>=': a >= b, '<=': a <= b }[op];
    });
  }
  if (m[4]) { const k = col(m[4]), s = /desc/i.test(m[5] || '') ? -1 : 1; rows.sort((a, b) => s * (typeof a[k] === 'number' ? a[k] - b[k] : a[k].localeCompare(b[k]))); }
  if (count) return [el('p', { textContent: rows.length })];
  if (m[6]) rows = rows.slice(0, +m[6]);
  const cell = (r, k) => { const d = el('td', {}, k === 'title' ? link(r.u, r.title) : k === 'slides' ? Object.assign(link(r.s, String(r.slides), true), { ariaLabel: `${T.open_slides}: ${r.title}` }) : String(r[k])); d.dataset.l = NAME[k]; return d; };
  return [el('table', { className: 'sql' }, el('thead', {}, el('tr', {}, ...cols.map(k => el('th', { textContent: NAME[k] })))), el('tbody', {}, ...rows.map(r => el('tr', {}, ...cols.map(k => cell(r, k)))))),
    text(T.rows.replace('{n}', rows.length).replace('(1 linhas)', '(1 linha)').replace('(1 rows)', '(1 row)'), 'dim')];
}

async function page(u, name) {
  try {
    const r = await fetch(u); if (!r.ok) throw 0;
    const o = $('#out', new DOMParser().parseFromString(await r.text(), 'text/html'));
    o.querySelectorAll('.cmd,.preview,script').forEach(e => e.remove());
    o.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    o.querySelectorAll('h1').forEach(h => h.replaceWith(el('h2', { textContent: h.textContent })));
    return [...o.childNodes];
  } catch { throw say(T.t_net, name); }
}
const go = u => { location.href = u; return []; };
const cv = () => D.files.find(f => /^git/.test(f.c));

const help = () => [el('dl', { className: 'help' }, ...[
  ['ls', T.h_ls], [`cat ${D.files[0].f}`, T.h_cat], [`cd ${D.files[0].f.replace(/\.\w+$/, '')}`, T.h_cd], [L('abrir docker', 'open docker'), T.h_open],
  [L('select * from palestras;', 'select * from talks;'), T.h_sql], ['git log', T.h_git], ['pdf', T.h_pdf], [L('vento', 'wind'), T.h_wind], [L('idioma', 'lang'), T.h_lang], [L('limpar', 'clear'), T.h_clear]
].flatMap(([c, d]) => [el('dt', { textContent: c }), el('dd', { textContent: d })]))];

const C = {
  help, ls: () => [el('ul', { className: 'ls' }, ...D.files.map(f => el('li', {}, link(f.u, f.f))))],
  whoami: () => [text(D.author), text(D.intro)],
  cat: a => { const t = talk(a), f = file(a); if (!f && !t) throw say(T.t_nofile, a || 'cat'); return page((f || t).u, a); },
  cd: a => { if (!a || a === '~' || a === '..' || a === '/') return go(D.home); const f = file(a) || talk(a); if (!f) throw say(T.t_nofile, a); return go(f.u); },
  open: a => { const t = talk(a); if (t) { window.open(t.s, '_blank', 'noopener'); return [text(say(T.t_open, t.title))]; } const f = file(a); if (f) return go(f.u); throw say(T.t_which, D.talks.map(t => t.id).join(', ')); },
  git: a => { if (!/^log\b/.test(a)) throw say(T.t_unknown, `git ${a}`.trim()); return page(cv().u, 'git log'); },
  pdf: () => { window.open(D.pdf, '_blank', 'noopener'); return [text(say(T.t_open, 'PDF'))]; },
  wind: () => { const w = $('#wind'); if (!w) return go(D.home + '#wind'); w.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); return []; },
  lang: () => go(D.other || D.home),
  clear: () => { log.replaceChildren(); $('#out').hidden = true; scrollTo(0, 0); return null; },
  sudo: () => { throw T.t_sudo; },
};
const ALIAS = { ajuda: 'help', '?': 'help', abrir: 'open', vento: 'wind', './vento': 'wind', './wind': 'wind', idioma: 'lang', limpar: 'clear', cls: 'clear', cv: 'pdf', dir: 'ls', less: 'cat' };

const past = []; let at = 0;
async function run(line) {
  line = line.trim(); if (!line) return;
  past.push(line); at = past.length;
  const [w, ...rest] = line.split(/\s+/), k = plain(w).replace(/;$/, ''), a = rest.join(' ').replace(/;$/, '');
  const entry = el('div', { className: 'entry' }, el('p', { className: 'cmd' }, $('.ps1', $('#cli')).cloneNode(true), el('kbd', { textContent: line })));
  let out;
  try {
    const f = C[ALIAS[k] || k] && Object.hasOwn(C, ALIAS[k] || k) ? C[ALIAS[k] || k] : null;
    out = k === 'select' ? sql(line) : f ? await f(a) : (() => { throw say(T.t_unknown, w); })();
  } catch (e) { out = [text(typeof e === 'string' ? e : String(e), 'err')]; }
  if (out === null) return;
  entry.append(...out); log.append(entry);
  if (ALIAS[k] !== 'wind' && k !== 'wind') entry.scrollIntoView({ block: entry.offsetHeight > innerHeight - 160 ? 'start' : 'nearest' });
}

const words = () => [...(D.en ? ['help', 'ls', 'cat ', 'cd ', 'open ', 'select ', 'git log', 'pdf', 'wind', 'lang', 'clear', 'whoami'] : ['ajuda', 'ls', 'cat ', 'cd ', 'abrir ', 'select ', 'git log', 'pdf', 'vento', 'idioma', 'limpar', 'whoami'])];
$('#cli').onsubmit = e => { e.preventDefault(); const v = input.value; input.value = ''; run(v); };
input.onkeydown = e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { if (!past.length) return; e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1))); input.value = past[at] || ''; }
  else if (e.key === 'Tab' && !e.shiftKey && input.value) {
    const v = input.value, m = v.match(/^(cat|cd|open|abrir)\s+(\S*)$/i);
    const c = m ? [...(/^(cat|cd)$/i.test(m[1]) ? D.files.map(f => f.f) : []), ...D.talks.map(t => t.id)].filter(x => x.startsWith(plain(m[2]))).map(x => m[1] + ' ' + x) : words().filter(x => x.startsWith(plain(v)));
    if (c.length && c[0] !== v) { e.preventDefault(); input.value = c[0]; }   // sem sugestão, o Tab segue para o próximo elemento
  }
};
// Digitar em qualquer lugar leva à linha de comando
addEventListener('keydown', e => { if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && (e.target === document.body || e.target.id === 'main')) input.focus(); });
addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) run(b.dataset.cmd); });
// Capa da linha apontada
const pv = $('#preview');
if (pv) for (const t of ['pointerover', 'focusin']) $('.sql').addEventListener(t, e => { const u = e.target.closest('tr')?.dataset.cover; if (u && pv.getAttribute('src') !== u) pv.src = u; });
$('.shell').hidden = $('#cli').hidden = false;
}
