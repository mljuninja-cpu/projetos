/* MJ design · comportamento do site (JavaScript sem frameworks) */
const CONFIG = {
  WHATSAPP: '351924315494',      // número público (wa.me)
  FORM_ENDPOINT: ''              // ex.: 'https://formspree.io/f/abcdwxyz'. Vazio = envio por email desativado.
};

(() => {
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  const waUrl = (msg) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const PROJECTS = window.PROJECTS || [];
  const CATS = window.PROJECT_CATEGORIES || {};
  let lenis = null;

  if (!reduce) html.classList.add('anim');
  if (hasGsap) html.classList.add('gsap');

  /* ---------- básicos ---------- */
  $$('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.msg || 'Olá Mauro!'); });
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- tema claro / escuro ---------- */
  const themeMeta = $('meta[name="theme-color"]');
  const syncThemeUi = () => {
    const dark = html.dataset.theme === 'dark';
    $$('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-label', dark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
      const l = $('.theme-lbl', b); if (l) l.textContent = dark ? 'Tema claro' : 'Tema escuro';
    });
    if (themeMeta) themeMeta.content = dark ? '#090909' : '#F5F4F0';
  };
  const setTheme = (t) => {
    html.dataset.theme = t;
    try { localStorage.setItem('mj-theme', t); } catch (e) {}
    syncThemeUi(); updateHeader();
  };
  $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', (e) => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { setTheme(next); return; }
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => {
      html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  }));
  syncThemeUi();

  /* ---------- cabeçalho: fundo, tom e secção atual ---------- */
  const hdr = $('#hdr');
  const toneEls = $$('main > section, .band, footer');
  const navLinks = $$('.nav a[data-nav]');
  const ind = $('.nav-ind');
  const NAV_OF = { inicio: 'inicio', marca: 'inicio', portefolio: 'portefolio', servicos: 'servicos', planos: 'planos', porque: 'planos', processo: 'planos', sobre: 'sobre', faq: 'contacto', contacto: 'contacto' };
  const sections = $$('main > section[id]');
  let currentNav = '';
  function moveInd(a) {
    if (!ind) return;
    if (!a) { ind.style.opacity = 0; return; }
    const pr = a.parentElement.parentElement.getBoundingClientRect(), r = a.getBoundingClientRect();
    ind.style.width = (r.width - 28) + 'px';
    ind.style.transform = `translateX(${r.left - pr.left + 14}px)`;
    ind.style.opacity = 1;
  }
  function updateHeader() {
    const y = scrollY;
    hdr.classList.toggle('solid', y > 24);
    if (html.classList.contains('menu-open')) return;
    const probe = hdr.offsetHeight + 2;
    const el = toneEls.find(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    const tone = el && el.classList.contains('tb') ? 'tb' : 'ta';
    hdr.classList.toggle('ta', tone === 'ta'); hdr.classList.toggle('tb', tone === 'tb');
    const mid = innerHeight * .4;
    let id = 'inicio';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= mid) id = s.id; });
    const nav = NAV_OF[id] || 'inicio';
    if (nav !== currentNav) {
      currentNav = nav;
      navLinks.forEach(a => a.toggleAttribute('aria-current', false));
      const a = navLinks.find(l => l.dataset.nav === nav);
      if (a) a.setAttribute('aria-current', 'true');
      moveInd(a);
    }
  }
  addEventListener('scroll', updateHeader, { passive: true });
  addEventListener('resize', () => { currentNav = ''; updateHeader(); });
  updateHeader();

  /* ---------- navegação suave ---------- */
  const goTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    if (a.hasAttribute('data-prefill')) prefill(a.dataset.prefill || '', '');
    if (menu && !menu.hidden) closeMenu(false);
    goTo(id);
    if ((id === '#contacto' && a.hasAttribute('data-prefill')) || id === '#form') setTimeout(() => $('#f-nome').focus({ preventScroll: true }), reduce ? 0 : 1300);
  });

  /* ---------- menu móvel ---------- */
  const menu = $('#menu');
  const menuBtn = $('.menu-btn');
  let menuLast = null;
  function openMenu() {
    menuLast = document.activeElement;
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
    html.classList.add('menu-open');
    hdr.classList.add('ta'); hdr.classList.remove('tb');
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Fechar menu');
    lenis && lenis.stop();
    setTimeout(() => { const f = $('a', menu); f && f.focus({ preventScroll: true }); }, 250);
  }
  function closeMenu(restore = true) {
    menu.classList.remove('open');
    html.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu');
    lenis && lenis.start();
    setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, reduce ? 0 : 700);
    if (restore && menuLast) menuLast.focus({ preventScroll: true });
    updateHeader();
  }
  if (menu && menuBtn) {
    menuBtn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
    document.addEventListener('keydown', (e) => {
      if (menu.hidden) return;
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab') {
        const f = [menuBtn, ...$$('a,button', menu)];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    matchMedia('(min-width:1080px)').addEventListener('change', (m) => { if (m.matches && !menu.hidden) closeMenu(false); });
  }

  /* ---------- dividir títulos em palavras ---------- */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    const vis = document.createElement('span'); vis.className = 'split-vis'; vis.setAttribute('aria-hidden', 'true');
    while (el.firstChild) vis.appendChild(el.firstChild);
    walk(vis);
    el.append(sr, vis);
  };
  if (hasGsap) $$('.split, .split-lines, .words, .lines-reveal, .foot-cta-t').forEach(splitWords);

  /* ---------- portefólio: filtros ---------- */
  const grid = $('#work-grid');
  const cards = $$('.proj, .mini');
  const more = $('#more');
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    const cat = btn.dataset.filter;
    $$('.filter').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const apply = () => {
      cards.forEach(c => { c.hidden = !(cat === 'todos' || c.dataset.cat === cat); });
      const anyMain = $$('.proj', grid).some(c => !c.hidden);
      grid.classList.toggle('filtered', cat !== 'todos');
      grid.classList.toggle('empty-main', !anyMain);
      const cta = $('.work-cta', grid);
      if (cta) cta.hidden = !anyMain;
      if (more) more.hidden = !$$('.mini', more).some(c => !c.hidden);
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    const live = $('#filter-live'); 
    if (reduce || !window.gsap) { apply(); }
    else {
      const tg = [grid, more].filter(Boolean);
      gsap.to(tg, { opacity: 0, y: 16, duration: .25, ease: 'power2.in', onComplete: () => {
        apply(); cards.forEach(c => c.classList.add('in'));
        gsap.to(tg, { opacity: 1, y: 0, duration: .6, ease: 'expo.out', clearProps: 'transform,opacity' });
      } });
    }
    if (live) { const n = cards.filter(c => cat === 'todos' || c.dataset.cat === cat).length; live.textContent = `${n} ${n === 1 ? 'projeto' : 'projetos'} em ${btn.dataset.label}`; }
  }));

  /* ---------- portefólio: etiqueta que segue o rato ---------- */
  const lbl = $('.cur-lbl');
  if (fine && !reduce && lbl) {
    html.classList.add('has-cur');
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; lbl.style.translate = `${cx}px ${cy}px`; raf = on || Math.abs(x - cx) > .5 ? requestAnimationFrame(loop) : 0; };
    $$('.proj-media, .mini-media').forEach(m => {
      m.addEventListener('pointerenter', (e) => { x = cx = e.clientX; y = cy = e.clientY; on = true; lbl.classList.add('on'); if (!raf) loop(); });
      m.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; });
      m.addEventListener('pointerleave', () => { on = false; lbl.classList.remove('on'); });
    });
  }

  /* ---------- portefólio: modal ---------- */
  const modal = $('#modal');
  let curIdx = -1, modalLast = null;
  const img = (n, w) => `/img/projetos/${n}-${w}.webp`;
  function renderModal(i) {
    const p = PROJECTS[i]; if (!p) return;
    curIdx = i;
    $('#m-tag').innerHTML = `<span class="badge">Conceito</span>${p.business}${p.plan ? ` · Plano ${p.plan}` : ` · ${CATS[p.category] || ''}`}`;
    $('#m-title').textContent = p.name;
    $('#m-desc').textContent = p.description;
    $('#m-domain').textContent = p.domain;
    const main = $('#m-img');
    const setMain = (n) => { main.src = img(n, 1600); main.srcset = `${img(n, 800)} 800w, ${img(n, 1600)} 1600w`; main.sizes = '(min-width:1000px) 60vw, 94vw'; main.alt = `${p.alt}: captura de ecrã no computador`; };
    setMain(p.images.desktop[0]);
    const th = $('#m-thumbs'); th.innerHTML = '';
    p.images.desktop.forEach((n, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-pressed', String(k === 0)); b.setAttribute('aria-label', `Captura ${k + 1} de ${p.images.desktop.length}`);
      b.innerHTML = `<img src="${img(n, 800)}" alt="" width="800" height="500" loading="lazy">`;
      b.addEventListener('click', () => { setMain(n); $$('button', th).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
      th.appendChild(b);
    });
    $('#m-feat').innerHTML = p.features.map(f => `<li><svg aria-hidden="true"><use href="#check"/></svg><span>${f}</span></li>`).join('');
    $('#m-tech').innerHTML = p.tech.map(t => `<li>${t}</li>`).join('');
    $('#m-phones').innerHTML = p.images.mobile.map(n => `<img src="/img/projetos/${n}.webp" alt="" width="520" height="1125" loading="lazy">`).join('');
    $('#m-open').href = p.url;
    $('#m-open').setAttribute('aria-label', `Abrir a demonstração ${p.name} num novo separador`);
    $('#m-ask').dataset.ask = p.slug;
    const mi = $('.modal-in'); if (mi) mi.scrollTop = 0;
  }
  function openModal(slug, push = true) {
    const i = PROJECTS.findIndex(p => p.slug === slug); if (i < 0 || !modal) return;
    modalLast = document.activeElement;
    renderModal(i);
    if (!modal.open) { modal.showModal(); html.classList.add('modal-open'); lenis && lenis.stop(); }
    if (push) history.replaceState(null, '', `#projeto-${slug}`);
  }
  function closeModal() { if (modal && modal.open) modal.close(); }
  if (modal) {
    modal.addEventListener('close', () => {
      html.classList.remove('modal-open'); lenis && lenis.start();
      if (location.hash.startsWith('#projeto-')) history.replaceState(null, '', location.pathname + location.search);
      if (modalLast && document.contains(modalLast)) modalLast.focus({ preventScroll: true });
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) closeModal();
      const st = e.target.closest('[data-step]');
      if (st) { const n = PROJECTS.length; renderModal((curIdx + Number(st.dataset.step) + n) % n); history.replaceState(null, '', `#projeto-${PROJECTS[curIdx].slug}`); }
    });
    $('#m-ask').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const p = PROJECTS[curIdx];
      modalLast = null; closeModal();
      askSimilar(p);
    });
  }
  $$('[data-open]').forEach(b => b.addEventListener('click', () => openModal(b.dataset.open)));
  $$('[data-ask]').forEach(a => { if (a.id === 'm-ask') return; a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); askSimilar(PROJECTS.find(p => p.slug === a.dataset.ask)); }); });
  function askSimilar(p) {
    if (!p) return;
    prefill(p.plan || 'Ainda não sei', `Gostava de um website semelhante ao projeto ${p.name} (${p.business.toLowerCase()}). `);
    goTo('#contacto');
    setTimeout(() => $('#f-nome').focus({ preventScroll: true }), reduce ? 0 : 1300);
  }
  const fromHash = () => { const m = location.hash.match(/^#projeto-(.+)$/); if (m) openModal(decodeURIComponent(m[1]), false); };

  /* ---------- formulário ---------- */
  const form = $('#form');
  const status = $('#f-status');
  const desc = $('#f-desc'), count = $('#f-count');
  function prefill(tipo, text) {
    if (!form) return;
    if (tipo) { const r = $$('input[name="tipo"]', form).find(x => x.value === tipo); if (r) r.checked = true; }
    if (text && !desc.value.trim()) { desc.value = text; desc.dispatchEvent(new Event('input')); }
  }
  if (form) {
    const started = Date.now();
    let tried = false;
    const updCount = () => { count.textContent = `${desc.value.length} / 2000`; };
    desc.addEventListener('input', updCount); updCount();
    const setErr = (field, id, msg) => {
      const holder = field.closest('.field');
      holder.classList.toggle('bad', !!msg);
      $('#' + id).textContent = msg || '';
      $$('input,textarea', holder).forEach(i => i.setAttribute('aria-invalid', msg ? 'true' : 'false'));
      return !msg;
    };
    const val = (n) => (form.elements[n].value || '').trim();
    const checks = [
      () => setErr(form.nome, 'e-nome', !val('nome') ? 'Escreve o teu nome.' : ''),
      () => { const v = val('email'); return setErr(form.email, 'e-email', !v ? 'Escreve o teu email.' : (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Este email não parece válido. Confirma, por favor.' : '')); },
      () => setErr($('input[name="tipo"]', form), 'e-tipo', !form.querySelector('input[name="tipo"]:checked') ? 'Escolhe o tipo de website. Se ainda não sabes, escolhe “Ainda não sei”.' : ''),
      () => setErr($('input[name="orcamento"]', form), 'e-orc', !form.querySelector('input[name="orcamento"]:checked') ? 'Escolhe o orçamento disponível. Se ainda não sabes, escolhe “Ainda não definido”.' : ''),
      () => { const v = val('descricao'); return setErr(desc, 'e-desc', !v ? 'Fala-nos um pouco do projeto.' : (v.length < 20 ? 'Escreve pelo menos 20 caracteres, para percebermos o que precisas.' : '')); },
      () => setErr(form.consentimento, 'e-ok', !form.consentimento.checked ? 'Para enviarmos o pedido, precisas de aceitar a Política de Privacidade.' : '')
    ];
    const validate = () => checks.map(c => c()).every(Boolean);
    form.addEventListener('input', () => { if (tried) validate(); });
    form.addEventListener('change', () => { if (tried) validate(); });

    const summary = () => {
      const d = (n) => val(n);
      const tipo = (form.querySelector('input[name="tipo"]:checked') || {}).value || '';
      const orc = (form.querySelector('input[name="orcamento"]:checked') || {}).value || '';
      let t = 'Olá Mauro! Pedido de orçamento pelo site da MJ design:\n\n';
      t += `Nome: ${d('nome')}\nEmail: ${d('email')}\n`;
      if (d('negocio')) t += `Negócio: ${d('negocio')}\n`;
      t += `Tipo de website: ${tipo}\nOrçamento disponível: ${orc}\n\nDescrição:\n${d('descricao')}`;
      return t;
    };
    const ico = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    const show = (cls, h, p, btns = '') => {
      status.className = 'f-status ' + cls;
      status.innerHTML = `<h3>${h}</h3><p>${p}</p>${btns}`;
      status.focus({ preventScroll: true });
    };
    const waBtn = (label) => `<a class="btn btn-wa" href="${waUrl(summary())}" target="_blank" rel="noopener">${ico('wa')}<span>${label}</span></a>`;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      tried = true;
      if (form._gotcha.value) return;                // armadilha para robôs
      if (!validate()) {
        const first = form.querySelector('[aria-invalid="true"]');
        show('err', 'Falta pouco.', 'Revê os campos assinalados a vermelho para podermos receber o teu pedido.');
        if (first) first.focus();
        return;
      }
      if (!CONFIG.FORM_ENDPOINT) {
        show('warn', `${ico('wa')}O envio por email ainda não está ativo.`,
          'Para não perderes o teu pedido, envia-o já pelo WhatsApp. A mensagem abre com tudo o que escreveste e és tu que carregas em enviar.',
          waBtn('Enviar pedido pelo WhatsApp'));
        return;
      }
      if (Date.now() - started < 2500) return;        // envio instantâneo = provável robô
      form.classList.add('sending');
      $('.send-t', form).textContent = 'A enviar…';
      status.className = 'f-status'; status.innerHTML = '';
      try {
        const fd = new FormData(form);
        fd.append('_subject', `Pedido de orçamento · ${val('nome')}`);
        const res = await fetch(CONFIG.FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const name = val('nome').split(' ')[0];
        form.classList.add('done');
        show('ok', `${ico('check')}Pedido enviado. Obrigado, ${name.replace(/[<>&"]/g, '')}!`, 'Recebemos o teu pedido e vamos responder para o email que indicaste. Se preferires, também podes falar connosco pelo WhatsApp.');
        form.reset(); updCount(); tried = false;
      } catch (err) {
        show('err', 'Não foi possível enviar o pedido.', 'Pode ser uma falha de ligação. Tenta outra vez daqui a pouco ou envia o pedido pelo WhatsApp, com tudo o que escreveste.', waBtn('Enviar pelo WhatsApp'));
      } finally {
        form.classList.remove('sending');
        $('.send-t', form).textContent = 'Enviar pedido';
      }
    });
  }

  /* ---------- revelações (IntersectionObserver) ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => {
      const vis = ents.filter(e => e.isIntersecting);
      vis.forEach((e, k) => { e.target.style.setProperty('--d', (k * .08) + 's'); e.target.classList.add('in'); io.unobserve(e.target); });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('in'));

  /* ---------- botões magnéticos e palco 3D ---------- */
  if (fine && !reduce) {
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    const hero = $('.hero'), stack = $('#stack');
    if (hero && stack) hero.addEventListener('pointermove', (e) => {
      const px = e.clientX / innerWidth - .5, py = e.clientY / innerHeight - .5;
      stack.style.setProperty('--ry', `${-13 + px * 10}deg`);
      stack.style.setProperty('--rx', `${7 - py * 6}deg`);
    });
  }

  /* ---------- abertura ---------- */
  const seen = html.classList.contains('seen');
  try { sessionStorage.setItem('mj-seen', '1'); } catch (e) {}
  const introDelay = (reduce || seen) ? 0 : 1.2;
  const pre = $('#pre');
  setTimeout(() => { if (pre) pre.remove(); }, (reduce || seen) ? 0 : 2300);

  addEventListener('load', fromHash);
  if (document.readyState === 'complete') fromHash();

  if (!hasGsap) { html.classList.remove('pre-hide'); return; }

  /* ---------- animações GSAP + Lenis ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // hero: entrada
  const intro = gsap.timeline({ delay: introDelay, defaults: { ease: 'expo.out' } });
  intro.from('.hero-t .wi', { yPercent: 115, duration: 1.2, stagger: .045 })
       .from('.hero-meta', { opacity: 0, y: 12, duration: .9 }, .1)
       .from('.hero .fade', { opacity: 0, y: 28, duration: 1, stagger: .08 }, .4)
       .from('.stack', { '--sp': -1, duration: 1.8 }, .3)
       .from('.scroll-cue', { opacity: 0, duration: 1 }, .9);
  html.classList.remove('pre-hide');

  // hero: parallax ao fazer scroll (as janelas afastam-se em profundidade)
  gsap.to('.stack', { '--sp': 1.4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-t', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-grid', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // faixa
  gsap.fromTo('.band-row', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: .4 } });

  // declaração: palavras acendem com o scroll
  const sw = $$('.statement .w');
  if (sw.length) gsap.fromTo(sw, { '--o': 0 }, { '--o': 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: '.statement', start: 'top 82%', end: 'bottom 48%', scrub: true } });

  // títulos de secção: palavras sobem de dentro da máscara
  $$('.split-lines, .foot-cta-t, .lines-reveal').forEach(h => {
    gsap.from($$('.wi', h), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: h, start: 'top 86%' } });
  });

  // portefólio: as capturas abrem-se
  $$('.proj-frame').forEach(f => gsap.fromTo(f, { clipPath: 'inset(10% 8% 10% 8% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 88%' } }));

  // processo: linha de progresso e passo atual
  const steps = $$('#steps .step'), num = $('#proc-num');
  gsap.to('#steps-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top 60%', end: 'bottom 60%', scrub: true } });
  steps.forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: 'top 60%', end: 'bottom 60%',
    onToggle: (self) => {
      if (!self.isActive) return;
      steps.forEach((x, k) => x.classList.toggle('on', k === i));
      if (num) { const t = String(i + 1).padStart(2, '0'); if (num.textContent !== t) gsap.fromTo(num, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out', onStart: () => { num.textContent = t; } }); }
    }
  }));
  if (steps[0]) steps[0].classList.add('on');

  // sobre e rodapé
  gsap.to('.about-mark', { rotate: 12, yPercent: -16, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.foot-word', { xPercent: 6 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
