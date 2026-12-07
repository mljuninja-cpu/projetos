// MJ design · build
// Uso: node scripts/build.mjs [preview|producao]
//  1. Gera os filtros e os cartões do portefólio a partir de js/projects.js (dentro do index.html).
//  2. Copia o site para ../mjdesign-redesign-publicar/<alvo>/ pronto a publicar.
//     preview  -> noindex (meta + X-Robots-Tag + robots.txt a bloquear tudo)
//     producao -> indexável, com sitemap e robots.txt normais
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] || 'preview';
if (!['preview', 'producao'].includes(target)) { console.error('alvo inválido'); process.exit(1); }

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/projects.js'), 'utf8'), ctx);
const { PROJECTS, PROJECT_CATEGORIES: CATS } = ctx.window;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const used = Object.keys(CATS).filter(c => PROJECTS.some(p => p.category === c));
const filters = `<div class="filters" role="group" aria-label="Filtrar projetos por categoria">
      <button type="button" class="filter" data-filter="todos" data-label="todas as categorias" aria-pressed="true">Todos <sup>${PROJECTS.length}</sup></button>
${used.map(c => `      <button type="button" class="filter" data-filter="${c}" data-label="${esc(CATS[c])}" aria-pressed="false">${esc(CATS[c])} <sup>${PROJECTS.filter(p => p.category === c).length}</sup></button>`).join('\n')}
      <p class="sr" id="filter-live" aria-live="polite"></p>
    </div>`;

const img = (n, w) => `/img/projetos/${n}-${w}.webp`;
const PRICES = { Starter: 249, Business: 449, Premium: 749 };
const MAIN = PROJECTS.filter(p => p.featured), MORE = PROJECTS.filter(p => !p.featured);
const cards = MAIN.map((p, i) => `
      <article class="proj reveal" data-cat="${p.category}" id="projeto-${p.slug}-card">
        <button class="proj-media" type="button" data-open="${p.slug}" aria-label="Ver detalhes do projeto ${esc(p.name)}">
          <span class="proj-frame"><span class="win-bar"><i></i><i></i><i></i><span>${esc(p.domain)}</span></span><span class="proj-img"><img src="${img(p.images.desktop[0], 800)}" srcset="${img(p.images.desktop[0], 800)} 800w, ${img(p.images.desktop[0], 1600)} 1600w" sizes="(min-width:1000px) 55vw, 100vw" width="1600" height="1000" alt="${esc(p.alt)}, vista no computador" loading="lazy" decoding="async"></span></span>
          <span class="proj-phone"><img src="/img/projetos/${p.images.mobile[0]}.webp" width="520" height="1125" alt="" loading="lazy" decoding="async"></span>
        </button>
        <div class="proj-info">
          <p class="proj-meta"><span class="proj-n">${String(i + 1).padStart(2, '0')}</span>${p.concept ? '<span class="badge">Conceito</span>' : ''}${p.plan ? `<span class="plan-tag">Plano ${esc(p.plan)} · ${PRICES[p.plan]} €</span>` : ''}</p>
          <h3 class="proj-t">${esc(p.name)}</h3>
          <p class="proj-type">${esc(p.business)}</p>
          <p class="proj-d">${esc(p.summary)}</p>
          <div class="proj-btns">
            <a class="btn btn-pri btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener"><span>Ver demonstração</span><svg aria-hidden="true"><use href="#out"/></svg><span class="sr"> (abre noutro separador)</span></a>
            <button class="btn btn-line btn-sm" type="button" data-open="${p.slug}"><span>Detalhes</span></button>
            <a class="link-arrow" href="#contacto" data-ask="${p.slug}">Quero um site assim<svg aria-hidden="true"><use href="#arrow"/></svg></a>
          </div>
        </div>
      </article>`).join('') + '\n      ';
const more = MORE.map(p => `
        <article class="mini reveal" data-cat="${p.category}">
          <button class="mini-media" type="button" data-open="${p.slug}" aria-label="Ver detalhes do projeto ${esc(p.name)}"><img src="${img(p.images.desktop[0], 800)}" width="800" height="500" alt="${esc(p.alt)}" loading="lazy" decoding="async"></button>
          <div class="mini-info">
            <p class="proj-meta">${p.concept ? '<span class="badge">Conceito</span>' : ''}<span>${esc(p.business)}</span></p>
            <h4 class="mini-t">${esc(p.name)}</h4>
            <p class="mini-d">${esc(p.summary)}</p>
            <a class="link-arrow" href="${esc(p.url)}" target="_blank" rel="noopener">Ver demonstração<svg aria-hidden="true"><use href="#out"/></svg><span class="sr"> (abre noutro separador)</span></a>
          </div>
        </article>`).join('') + '\n      ';

const idx = path.join(root, 'index.html');
let html = fs.readFileSync(idx, 'utf8');
html = html.replace(/<!--FILTERS:START-->[\s\S]*?<!--FILTERS:END-->/, `<!--FILTERS:START-->${filters}<!--FILTERS:END-->`)
           .replace(/<!--PROJECTS:START-->[\s\S]*?<!--PROJECTS:END-->/, `<!--PROJECTS:START-->${cards}<!--PROJECTS:END-->`)
           .replace(/<!--MORE:START-->[\s\S]*?<!--MORE:END-->/, `<!--MORE:START-->${more}<!--MORE:END-->`);
fs.writeFileSync(idx, html);

// cópia para publicação
const out = path.resolve(root, '..', 'mjdesign-redesign-publicar', target);
fs.rmSync(out, { recursive: true, force: true });
const skip = new Set(['scripts', 'LEIA-ME.md', 'node_modules']);
const copy = (src, dst) => {
  for (const n of fs.readdirSync(src)) {
    if (skip.has(n) || n.startsWith('.')) continue;
    const s = path.join(src, n), d = path.join(dst, n);
    if (fs.statSync(s).isDirectory()) { fs.mkdirSync(d, { recursive: true }); copy(s, d); }
    else { fs.mkdirSync(dst, { recursive: true }); fs.copyFileSync(s, d); }
  }
};
copy(root, out);
const walk = (d, a = []) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p, a) : a.push(p); } return a; };
for (const f of walk(out).filter(f => f.endsWith('.html'))) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace('<!--ROBOTS-->', target === 'preview' ? '<meta name="robots" content="noindex, nofollow">' : '');
  fs.writeFileSync(f, s);
}
if (target === 'preview') {
  fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.appendFileSync(path.join(out, '_headers'), '\n/*\n  X-Robots-Tag: noindex, nofollow\n');
  fs.rmSync(path.join(out, 'sitemap.xml'), { force: true });
}
console.log(`ok: ${PROJECTS.length} projetos, filtros: todos+${used.join('+')} -> ${out}`);
