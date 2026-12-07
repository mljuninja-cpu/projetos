/* MJ design · site de divulgação */
const WHATSAPP = '351924315494';           // número público do Mauro (wa.me)
const DEMO_HAMBURGUERIA = 'https://courela-demo.pages.dev/';
const DEMOS = {
  florista: {
    src: '/img/florista-tall.webp?v=20261204b', href: 'https://atelier-petala-demo.pages.dev/',
    alt: 'Página do demo Atelier Pétala, uma florista fictícia, vista num telemóvel',
    label: 'Abrir o demo', w: 540, h: 4440
  },
  hamburgueria: {
    src: '/img/courela-tall.webp?v=20261204b', href: DEMO_HAMBURGUERIA,
    alt: 'Página do demo A Courela, uma hamburgueria fictícia, vista num telemóvel',
    label: 'Abrir o demo', w: 540, h: 4206
  },
  imobiliaria: {
    src: '/img/casa-tall.webp?v=20261204b', href: 'https://casa-viva-scroll-demo.pages.dev/',
    alt: 'Página do demo Casa Viva, uma imobiliária fictícia, vista num telemóvel',
    label: 'Abrir o demo', w: 540, h: 6684
  }
};

(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const waUrl = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // links WhatsApp com mensagem
  $$('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.msg || 'Olá Mauro!'); });
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // vitrine: trocar o demo no telemóvel
  const screenImg = $('#screenImg');
  const phoneLink = $('#phoneLink');
  const setDemo = (id) => {
    const d = DEMOS[id]; if (!d || !screenImg) return;
    $$('.demo-switch [data-demo]').forEach(b => b.setAttribute('aria-selected', b.dataset.demo === id ? 'true' : 'false'));
    screenImg.src = d.src; screenImg.alt = d.alt; screenImg.width = d.w; screenImg.height = d.h;
    if (phoneLink) { phoneLink.href = d.href; const t = phoneLink.childNodes[0]; if (t && t.nodeType === 3) t.textContent = d.label + ' '; }
    if (window.ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  $$('.demo-switch [data-demo]').forEach(b => b.addEventListener('click', () => setDemo(b.dataset.demo)));
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 800));
  idle(() => Object.values(DEMOS).forEach(d => { const i = new Image(); i.src = d.src; }));

  // dividir o título em palavras
  $$('.split').forEach(el => {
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
    walk(el);
  });

  // tempo da abertura (só na 1.ª visita da sessão)
  const seen = html.classList.contains('seen');
  try { sessionStorage.setItem('mj-seen', '1'); } catch (e) {}
  const introDelay = (reduce || seen) ? 0 : 1650;
  const pre = $('#pre');
  setTimeout(() => { if (pre) pre.remove(); }, (reduce || seen) ? 0 : 2400);

  const hasGsap = !!window.gsap && !!window.ScrollTrigger;

  // ---------- ecrã "em construção" ----------
  const sheet = $('#sheet');
  let lastFocus = null;
  const openSheet = (type, what) => {
    lastFocus = document.activeElement;
    const other = type === 'Outro';
    $('#sheet-type').textContent = type;
    $('#sheet-k').textContent = other ? 'Feito à medida' : 'Em construção';
    $('#sheet-t').innerHTML = other ? 'Cada negócio tem o seu site.' : `Demo de <span id="sheet-type"></span> em construção.`;
    if (!other) $('#sheet-type').textContent = type;
    $('#sheet-p').textContent = other
      ? 'Ainda não tenho um exemplo para o teu tipo de negócio, mas faço-o à tua medida. Conta-me o que fazes.'
      : 'Volta em breve. Ou pede já o teu e fazemos o site com as fotos e os dados reais do teu negócio.';
    $('#sheet-wa').href = waUrl(other
      ? 'Olá Mauro! Vi o teu site pelo código QR. Tenho outro tipo de negócio e gostava de saber mais sobre um site. O meu negócio é: '
      : `Olá Mauro! Vi o teu site pelo código QR. Tenho ${what} e gostava de saber mais sobre um site para o meu negócio.`);
    $('#sheet-wa span').textContent = other ? 'Contar-te no WhatsApp' : 'Pedir este site no WhatsApp';
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    lenis && lenis.stop();
  };
  const closeSheet = () => { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); };
  sheet.addEventListener('close', () => { lenis && lenis.start(); lastFocus && lastFocus.focus(); });
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) closeSheet(); });
  $$('.card button[data-type]').forEach(b => b.addEventListener('click', () => openSheet(b.dataset.type, b.dataset.what)));

  // ---------- formulário → WhatsApp ----------
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const nome = (d.nome || '').trim(), tipo = d.tipo, neg = (d.negocio || '').trim(), msg = (d.msg || '').trim();
    const err = $('#err');
    if (!nome || !tipo) { err.hidden = false; (!nome ? form.nome : form.tipo).focus(); return; }
    err.hidden = true;
    let t = `Olá Mauro! Vi o teu site pelo código QR.\nChamo-me ${nome}`;
    t += tipo === 'Outro' ? ' e tenho um negócio' : ` e tenho um negócio de: ${tipo}`;
    if (neg) t += ` (${neg})`;
    t += '.\nGostava de saber mais sobre um site.';
    if (msg) t += `\n\n${msg}`;
    const url = waUrl(t);
    const w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
  });

  // ---------- topo ----------
  const top = $('#top');
  const lightSecs = $$('.get');
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    const mid = top.offsetHeight / 2;
    top.classList.toggle('on-light', lightSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- cursor ----------
  if (fine && !reduce) {
    const c = $('.cursor'); html.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; c.classList.remove('hide'); }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.add('hide'));
    const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerover', e => c.classList.toggle('big', !!e.target.closest('a,button,.card-a')));
    // botões magnéticos
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  // ---------- sem GSAP ou movimento reduzido ----------
  let lenis = null;
  const facts = $$('#facts li');
  if (!hasGsap || reduce) {
    html.classList.add('ready');
    // rodar as frases da vitrine devagar (só sem movimento reduzido)
    if (!reduce && facts.length) { let i = 0; setInterval(() => { facts.forEach((f, k) => f.classList.toggle('on', k === i)); i = (i + 1) % facts.length; }, 3200); }
    return;
  }

  // ---------- animações ----------
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = $(id); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: id === '#inicio' ? 0 : -10 });
    }));
  }

  // entrada do hero
  const words = $$('.hero .wi');
  gsap.set(words, { y: 0, yPercent: 105 });
  gsap.set('.hero .fade', { opacity: 0, y: 18 });
  gsap.set('.hero-mark', { opacity: 0, scale: .9, rotate: -6 });
  html.classList.add('ready');
  const intro = gsap.timeline({ delay: introDelay / 1000 });
  intro.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .055 })
       .to('.hero-mark', { opacity: 1, scale: 1, rotate: 0, duration: 1.8, ease: 'expo.out' }, 0)
       .to('.hero .fade', { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08 }, .45);

  // hero ao fazer scroll
  gsap.to('.hero-in', { yPercent: -18, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-mark', { rotate: 14, scale: 1.25, yPercent: 20, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // faixa
  gsap.fromTo('.band-row', { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  // vitrine: telemóvel fixo, ecrã a deslizar
  const img = $('#screenImg');
  const mm = gsap.matchMedia();
  mm.add('(min-height: 520px)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.show', start: 'top top', end: '+=230%', pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => { const i = Math.min(facts.length - 1, Math.floor(self.progress * facts.length * .999)); facts.forEach((f, k) => f.classList.toggle('on', k === i)); }
      }
    });
    tl.fromTo('#phone', { scale: .86, rotate: -4, y: 30 }, { scale: 1, rotate: 0, y: 0, duration: .18, ease: 'power2.out' })
      .to(img, { y: () => -(img.offsetHeight - img.parentElement.offsetHeight), duration: .82, ease: 'none' }, .12);
  });
  img.addEventListener('load', () => ScrollTrigger.refresh());

  // títulos e blocos a revelar
  $$('.h-big, .show-copy h2').forEach(h => gsap.from(h, { yPercent: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  gsap.from('.card', { y: 50, opacity: 0, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.grid', start: 'top 85%' } });
  $$('.gets li').forEach(li => gsap.from(li, { y: 36, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 90%' } }));
  gsap.from('.form', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.form', start: 'top 90%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
