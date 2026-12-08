/* Atelier Pétala — V2 (demo fictícia). Código original; usa GSAP + ScrollTrigger (+ Lenis só em desktop). */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var nv = navigator, conn = nv.connection || {};
  var lite = !reduce && (q.get('lite') === '1' || conn.saveData || (!fine && ((nv.hardwareConcurrency || 8) <= 4 || (nv.deviceMemory || 8) <= 3)));
  if (lite) root.classList.add('lite');
  if (reduce) root.classList.add('reduce');
  W.__petala = Math.round(performance.now()) || 1;
  if (!W.gsap || !W.ScrollTrigger) { root.classList.add('fallback'); root.classList.remove('is-loading'); return; }
  var gsap = W.gsap, ScrollTrigger = W.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var lenis = null;

  /* ---------- utilidades de texto ---------- */
  function addSr(el, label) {
    var s = d.createElement('span'); s.className = 'sr'; s.textContent = label; el.insertBefore(s, el.firstChild);
  }
  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim(), inners = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'), i = d.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true'); i.className = 'wi'; i.textContent = t;
            w.appendChild(i); frag.appendChild(w); inners.push(i);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
    addSr(el, label); el.classList.add('is-split');
    return inners;
  }
  function splitChars(el, cls) {
    var label = el.textContent.trim(), out = [];
    el.textContent = '';
    label.split('').forEach(function (c) {
      if (c === ' ') { el.appendChild(d.createTextNode(' ')); return; }
      var s = d.createElement('span'); s.className = cls || 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c;
      el.appendChild(s); out.push(s);
    });
    addSr(el, label); el.classList.add('is-split');
    return out;
  }
  function splitScrub(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim(), out = [];
    el.textContent = '';
    label.split(' ').forEach(function (w, i, a) {
      var s = d.createElement('span'); s.className = 'sw'; s.setAttribute('aria-hidden', 'true'); s.textContent = w;
      el.appendChild(s); out.push(s); if (i < a.length - 1) el.appendChild(d.createTextNode(' '));
    });
    addSr(el, label); el.classList.add('is-split');
    return out;
  }

  /* ---------- WhatsApp ---------- */
  var NUM = '351910000000';
  function waHref(it) {
    var msg = 'Olá, vi o site do Atelier Pétala e gostava de encomendar o ramo «' + it.name + '» (' + it.price + ' €). Podem dizer-me a disponibilidade?';
    return 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
  }

  /* ---------- coverflow 3D ---------- */
  var stage = $('#stage');
  var catLabel = { rosas: 'Rosas', girassois: 'Girassóis', casamento: 'Casamento', aniversario: 'Aniversário' };
  var items = $$('.card', stage).map(function (el, i) {
    return { el: el, cat: el.dataset.cat, name: el.dataset.name, price: +el.dataset.price, desc: el.dataset.desc, img: el.dataset.img, cur: i, tidx: i, vis: 1, tvis: 1, btn: $('.card-btn', el) };
  });
  var list = items.slice(), sel = 1, pos = reduce ? 1 : -1.4, target = 1, started = reduce, drag = null, raf = 0, last = 0;
  var cardW = 260, S1 = 190, S2 = 110;
  var rn = $('#r-name'), rp = $('#r-price'), rd = $('#r-desc'), rc = $('#r-cat'), rnn = $('#r-n'), rtt = $('#r-t'), live = $('#live');
  var cta = $('#r-cta'), wa = $('#wa'), shownPrice = items[1].price, priceTw = null;
  var bgA = $('#rbg-a'), bgB = $('#rbg-b'), bgFront = bgA, bgBack = bgB;
  bgA.setAttribute('data-u', items[1].img);
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function measure() {
    cardW = items[0].el.offsetWidth || 260; var dk = innerWidth >= 860; S1 = cardW * (dk ? 0.9 : 0.78); S2 = cardW * (dk ? 0.34 : 0.4);
  }
  function render() {
    for (var k = 0; k < items.length; k++) {
      var it = items[k], o = it.cur - pos, a = Math.abs(o), s = o < 0 ? -1 : 1;
      var x = s * (a <= 1 ? a * S1 : S1 + (a - 1) * S2);
      var z = -Math.min(a, 2.6) * 120;
      var ry = -clamp(o, -1, 1) * 50;
      var sc = 1 - Math.min(a, 2.2) * 0.1;
      var op = clamp(1 - Math.max(0, a - 1.7) * 1.6, 0, 1) * it.vis;
      var st = it.el.style;
      st.transform = 'translate3d(-50%,-50%,0) translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      st.opacity = op.toFixed(3);
      st.zIndex = Math.round(100 - a * 10);
      st.visibility = op < 0.02 ? 'hidden' : 'visible';
      st.setProperty('--sh', (Math.min(a, 2) * 0.34).toFixed(2));
    }
  }
  function tick(t) {
    raf = 0;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    var moving = false, k = reduce ? 1 : 1 - Math.exp(-dt * 7.5);
    if (started && !(drag && drag.moved)) {
      pos += (target - pos) * k;
      if (Math.abs(target - pos) > 0.0015) moving = true; else pos = target;
    }
    items.forEach(function (it) {
      it.cur += (it.tidx - it.cur) * k; it.vis += (it.tvis - it.vis) * k;
      if (Math.abs(it.tidx - it.cur) > 0.002 || Math.abs(it.tvis - it.vis) > 0.002) moving = true; else { it.cur = it.tidx; it.vis = it.tvis; }
    });
    render();
    if (moving || (drag && drag.moved)) { last = t; raf = requestAnimationFrame(tick); }
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function setBg(url) {
    if (bgFront.getAttribute('data-u') === url) return;
    var nx = bgBack; nx.setAttribute('data-u', url);
    nx.onload = function () { nx.classList.add('on'); bgFront.classList.remove('on'); var t = bgFront; bgFront = nx; bgBack = t; };
    nx.src = url;
  }
  function setInfo(it, anim) {
    rc.textContent = catLabel[it.cat]; rnn.textContent = pad(sel + 1); rtt.textContent = pad(list.length);
    var h = waHref(it); cta.href = h; wa.href = h;
    live.textContent = it.name + ', ' + it.price + ' euros. Ramo ' + (sel + 1) + ' de ' + list.length + '.';
    setBg(it.img);
    if (!anim || reduce) { rn.textContent = it.name; rd.textContent = it.desc; rp.textContent = it.price; shownPrice = it.price; return; }
    rn.textContent = it.name;
    var inn = splitWords(rn);
    gsap.fromTo(inn, { yPercent: 118 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06 });
    gsap.fromTo([rd, rc], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', overwrite: true });
    rd.textContent = it.desc;
    if (priceTw) priceTw.kill();
    var o = { v: shownPrice };
    priceTw = gsap.to(o, { v: it.price, duration: 0.8, ease: 'power3.out', onUpdate: function () { rp.textContent = Math.round(o.v); }, onComplete: function () { shownPrice = it.price; } });
    shownPrice = it.price;
    gsap.fromTo(rp.parentNode, { y: 14, opacity: 0.2 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
  }
  function commit(i) {
    i = clamp(i, 0, list.length - 1);
    if (i === sel) return;
    sel = i; setInfo(list[sel], true);
    items.forEach(function (it) { var on = it === list[sel]; it.btn.setAttribute('aria-current', on ? 'true' : 'false'); });
  }
  function go(i) { i = clamp(i, 0, list.length - 1); target = i; commit(i); kick(); }

  function setCat(cat) {
    var cur = list[sel];
    $$('.chip').forEach(function (c) { var on = c.dataset.cat === cat; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    list = items.filter(function (i) { return cat === 'todas' || i.cat === cat; });
    items.forEach(function (it) { var idx = list.indexOf(it); if (idx >= 0) { it.tidx = idx; it.tvis = 1; } else it.tvis = 0; });
    var ns = list.indexOf(cur); if (ns < 0) ns = 0;
    target = ns; var changed = list[ns] !== cur; sel = ns;
    items.forEach(function (it) { it.btn.setAttribute('aria-current', it === list[sel] ? 'true' : 'false'); });
    setInfo(list[sel], changed);
    kick();
  }

  /* arrastar / deslizar */
  stage.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, pos: pos, moved: false, id: e.pointerId, lx: e.clientX, lt: performance.now(), v: 0 };
    cursorState('down', true);
  });
  W.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) {
      drag.moved = true; stage.classList.add('drag');
      try { stage.setPointerCapture(drag.id); } catch (_) {}
    }
    if (drag.moved) {
      var now = performance.now(), unit = cardW * 0.6;
      var np = clamp(drag.pos - dx / unit, -0.35, list.length - 0.65);
      drag.v = 0.8 * drag.v + 0.2 * (-(e.clientX - drag.lx) / unit) / Math.max(0.008, (now - drag.lt) / 1000);
      drag.lx = e.clientX; drag.lt = now; pos = np; target = np;
      commit(Math.round(clamp(pos, 0, list.length - 1)));
      kick();
    }
  });
  function endDrag() {
    if (!drag) return;
    var moved = drag.moved, v = drag.v;
    drag = null; stage.classList.remove('drag'); cursorState('down', false);
    if (moved) {
      suppress = true; setTimeout(function () { suppress = false; }, 60);
      var t = clamp(Math.round(pos + clamp(v, -6, 6) * 0.18), 0, list.length - 1);
      go(t);
    }
  }
  var suppress = false;
  W.addEventListener('pointerup', endDrag);
  W.addEventListener('pointercancel', endDrag);
  stage.addEventListener('click', function (e) {
    if (suppress) return;
    var li = e.target.closest('.card'); if (!li) return;
    var it = items.filter(function (x) { return x.el === li; })[0], i = list.indexOf(it);
    if (i >= 0 && i !== sel) go(i);
  });
  /* roda do rato / trackpad horizontal */
  var wAcc = 0, wLast = 0;
  stage.addEventListener('wheel', function (e) {
    var dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (!dx || (!e.shiftKey && Math.abs(e.deltaX) < Math.abs(e.deltaY))) return;
    e.preventDefault();
    var now = performance.now(); if (now - wLast > 220) wAcc = 0;
    wAcc += dx; wLast = now;
    if (Math.abs(wAcc) > 50) { go(sel + (wAcc > 0 ? 1 : -1)); wAcc = 0; wLast = now + 200; }
  }, { passive: false });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(sel + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(sel - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(list.length - 1); }
  });
  $('#prev').addEventListener('click', function () { go(sel - 1); });
  $('#next').addEventListener('click', function () { go(sel + 1); });
  $$('.chip').forEach(function (c) { c.addEventListener('click', function () { setCat(c.dataset.cat); }); });
  W.addEventListener('resize', function () { measure(); render(); });

  measure();
  items.forEach(function (it, i) { it.btn.setAttribute('aria-current', i === sel ? 'true' : 'false'); });
  setInfo(items[sel], false);
  render();
  ScrollTrigger.create({ trigger: stage, start: 'top 88%', once: true, onEnter: function () { started = true; kick(); } });
  if (reduce) started = true;

  /* ---------- cursor (só desktop com rato) ---------- */
  var cursorEl = $('#cursor'), cursorState = function () {};
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    var xTo = gsap.quickTo(cursorEl, 'x', { duration: 0.45, ease: 'power3' }), yTo = gsap.quickTo(cursorEl, 'y', { duration: 0.45, ease: 'power3' });
    var lab = $('.cursor-label', cursorEl);
    W.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; xTo(e.clientX); yTo(e.clientY); cursorEl.classList.add('on'); }, { passive: true });
    d.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cursor]'), kind = t && t.getAttribute('data-cursor');
      cursorEl.classList.toggle('is-link', kind === 'link');
      cursorEl.classList.toggle('is-drag', kind === 'drag');
      if (kind === 'drag') lab.textContent = 'Arrastar';
    });
    d.documentElement.addEventListener('pointerleave', function () { cursorEl.classList.remove('on'); });
    cursorState = function (n, on) { cursorEl.classList.toggle('is-' + n, on); };
  }

  /* ---------- animações de scroll ---------- */
  var chars = [];
  function setupScroll() {
    gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
    $$('.s-cream').forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 36px', end: 'bottom 36px', onToggle: function (st) { $('#top').classList.toggle('on-cream', st.isActive); } }); });
    ScrollTrigger.create({ trigger: '#ramos', start: 'top 55%', end: 'bottom 45%', onToggle: function (s) { wa.classList.toggle('is-away', s.isActive); } });
    /* passos */
    var sl = $('#steps-list');
    ScrollTrigger.create({ trigger: sl, start: 'top 70%', end: 'bottom 62%', scrub: true, onUpdate: function (s) { sl.style.setProperty('--p', s.progress.toFixed(3)); } });
    $$('.step').forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 78%', toggleClass: { targets: s, className: 'on' } }); });
    if (reduce) { $$('[data-split],[data-reveal]').forEach(function (el) { el.classList.add('is-split'); }); $$('.step').forEach(function (s) { s.classList.add('on'); }); sl.style.setProperty('--p', 1); return; }

    /* hero: zoom/parallax lento + título que se afasta */
    if (!lite) {
      gsap.to('#hero-img', { scale: 1.3, yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.l1', { xPercent: -16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.l2', { xPercent: 16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(['#hero-sub', '#hero-meta'], { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: '12% top', end: '60% top', scrub: true } });
    } else {
      gsap.to('#hero-img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    /* manifesto — palavras acendem com o scroll */
    var mt = $('.mani-text'), mw = splitScrub(mt);
    gsap.fromTo(mw, { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: mt, start: 'top 82%', end: 'bottom 50%', scrub: 0.4 } });
    /* títulos com reveal por palavras */
    $$('[data-reveal=words]').forEach(function (el) {
      var inn = splitWords(el); gsap.set(inn, { yPercent: 118 });
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () { gsap.to(inn, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07 }); } });
    });
    $$('[data-reveal=fade]').forEach(function (el) {
      gsap.set(el, { y: 26, opacity: 0 });
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { gsap.to(el, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }); } });
    });
    /* imagens com máscara + parallax */
    $$('[data-mask]').forEach(function (m) {
      var mi = $('.mi', m), img = $('img', m);
      gsap.set(m, { clipPath: 'inset(100% 0% 0% 0%)' }); if (img) gsap.set(mi, { scale: 1.25 });
      ScrollTrigger.create({ trigger: m, start: 'top 88%', once: true, onEnter: function () {
        gsap.to(m, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' });
        if (img) gsap.to(mi, { scale: 1, duration: 2, ease: 'expo.out' });
      } });
      if (img && !lite) {
        var sp = +img.getAttribute('data-parallax') || 8;
        gsap.fromTo(img, { yPercent: -sp }, { yPercent: sp, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    });
    /* a faixa acelera com a velocidade do scroll */
    if (!lite) {
      var mq = $('.marquee-track'), an = mq.getAnimations()[0];
      if (an) ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: function (st) {
        var v = st.getVelocity(); an.playbackRate = (v < 0 ? -1 : 1) * (1 + Math.min(7, Math.abs(v) / 350));
        gsap.to(an, { playbackRate: 1, duration: 1.1, ease: 'power2.out', overwrite: true });
      } });
    }
    /* palavra do rodapé */
    gsap.fromTo('.foot-word', { yPercent: 25 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  /* ---------- entrada ---------- */
  function heroIntro(tl, at) {
    tl.fromTo('#hero-media', { scale: 1.32 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, at)
      .fromTo(chars, { yPercent: 118, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: 0.055 }, at + 0.05)
      .fromTo(['#hero-sub', '#hero-meta'], { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.12 }, at + 0.5)
      .fromTo('#top', { opacity: 0 }, { opacity: 1, duration: 0.8 }, at + 0.4);
  }
  function finish() {
    root.classList.remove('is-loading');
    var pre = $('#pre'); if (pre) pre.style.display = 'none';
    ScrollTrigger.refresh();
    if (lenis) lenis.start();
  }
  function startLenis() {
    if (!fine || reduce || lite) return;
    var s = d.createElement('script'); s.src = 'js/lenis.min.js';
    s.onload = function () {
      if (!W.Lenis) return;
      lenis = new W.Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      if (root.classList.contains('is-loading')) lenis.stop();
      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href'), t = id.length > 1 ? $(id) : null;
          if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.5 }); }
        });
      });
    };
    d.head.appendChild(s);
  }

  var heroChars = [].concat(splitChars($('.l1')), splitChars($('.l2')));
  chars = heroChars;
  setupScroll();
  startLenis();

  if (reduce) { finish(); return; }

  var pcs = splitChars($('#pre-name'), 'pc');
  gsap.set(pcs, { yPercent: 112 });
  gsap.set(['#hero-sub', '#hero-meta', '#top'], { opacity: 0 });
  gsap.set(chars, { yPercent: 118 });
  var started0 = false;
  function runIntro() {
    if (started0) return; started0 = true;
    var tl = gsap.timeline();
    tl.call(function () { W.__curtainEnd = Math.round(performance.now()); finish(); }, null, 1.15);
    tl.to('.pre-word small', { opacity: 1, duration: 0.35 }, 0)
      .to(pcs, { yPercent: 0, duration: 0.5, ease: 'expo.out', stagger: 0.04 }, 0.05)
      .to('.pre-line', { scaleX: 1, duration: 0.55, ease: 'power2.inOut' }, 0.1)
      .to('.pre-word', { yPercent: -35, opacity: 0, duration: 0.38, ease: 'power2.in' }, 0.5)
      .to('.pre-top', { yPercent: -101, duration: 0.65, ease: 'expo.inOut' }, 0.5)
      .to('.pre-bot', { yPercent: 101, duration: 0.65, ease: 'expo.inOut' }, 0.5);
    heroIntro(tl, 0.75);
    setTimeout(function () { if (root.classList.contains('is-loading')) finish(); }, 4200);
  }
  var fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 250); })]).then(runIntro);
  W.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
