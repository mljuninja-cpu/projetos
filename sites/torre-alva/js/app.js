(() => {
document.documentElement.classList.remove('no-js');
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)');
/* ---- Medições reais da imagem torre (480×1210 px) ---- */
const IMG = { w: 480, h: 1210, top: 61.7, ground: 1040, left: 58, right: 421 };
const N = 18;

/* ---- Dados fictícios: uma casa por piso (índice = piso - 1) ---- */
const FLOORS = [
 ['T2',118,2,2,685000,'vendido'],['T2',118,2,2,695000,'vendido'],['T2',121,2,2,710000,'reservado'],
 ['T3',164,3,2,890000,'vendido'],['T3',164,3,2,905000,'disponivel'],['T3',166,3,2,920000,'reservado'],
 ['T3',166,3,2,935000,'disponivel'],['T3',168,3,2,955000,'vendido'],['T3',168,3,2,970000,'disponivel'],
 ['T4',206,4,3,1180000,'disponivel'],['T4',206,4,3,1200000,'reservado'],['T4',208,4,3,1220000,'disponivel'],
 ['T4',208,4,3,1245000,'vendido'],['T4',212,4,3,1270000,'disponivel'],['T4',212,4,3,1295000,'disponivel'],
 ['T4',228,4,3,1390000,'reservado'],['T4',228,4,3,1420000,'disponivel'],['Penthouse',262,4,3,null,'disponivel']
].map(([tip,area,q,wc,preco,estado],i)=>({piso:i+1,tip,area,q,wc,preco,estado,plan:tip==='Penthouse'?'PH':tip}));
const EST = {disponivel:'Disponível',reservado:'Reservado',vendido:'Vendido'};
const EUR = new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const price = f => f.estado==='vendido' ? '—' : (f.preco ? EUR.format(f.preco) : 'Sob consulta');
const $ = s => document.querySelector(s);

/* ---- Plantas (unidades: 120 × 62 interior, varanda/terraço por baixo; escala por tipologia) ---- */
const PLANS = {
 T2:{area:118,rooms:[[0,0,44,62,'Sala e cozinha'],[44,26,76,9,'Entrada'],[44,0,22,26,'WC'],[66,0,30,26,'Quarto'],[96,0,24,26,'Lavandaria'],[44,35,36,27,'Suite'],[80,35,18,27,'Closet'],[98,35,22,27,'WC suite']],out:[0,62,120,10,'Varanda',0,'bal']},
 T3:{area:165,rooms:[[0,0,30,30,'Cozinha'],[0,30,52,32,'Sala'],[30,22,90,8,'Entrada'],[30,0,18,22,'WC'],[48,0,26,22,'Quarto 2'],[74,0,26,22,'Quarto 3'],[100,0,20,22,'Arrumos'],[52,30,36,32,'Suite'],[88,30,14,32,'Closet'],[102,30,18,32,'WC suite']],out:[0,62,120,10,'Varanda',0,'bal']},
 T4:{area:208,rooms:[[0,0,28,28,'Cozinha'],[0,28,56,34,'Sala'],[28,20,92,8,'Entrada'],[28,0,14,20,'WC'],[42,0,22,20,'Quarto 2'],[64,0,22,20,'Quarto 3'],[86,0,22,20,'Quarto 4'],[108,0,12,20,'WC'],[56,28,32,34,'Suite'],[88,28,14,34,'Closet'],[102,28,18,34,'WC suite']],out:[0,62,120,10,'Varanda',0,'bal']},
 PH:{area:262,rooms:[[0,0,30,26,'Cozinha'],[0,26,60,36,'Sala'],[30,18,90,8,'Entrada'],[30,0,14,18,'WC'],[44,0,24,18,'Quarto 2'],[68,0,22,18,'Quarto 3'],[90,0,10,18,'WC'],[100,0,20,18,'Quarto 4'],[60,26,30,36,'Suite'],[90,26,12,36,'Closet'],[102,26,18,36,'WC suite']],out:[0,62,120,22,'Terraço',0,'ter']}
};
for (const p of Object.values(PLANS)) { p.s = Math.sqrt(p.area/7440); p.out[5] = p.out[6]==='ter' ? 140 : Math.round(p.out[2]*p.out[3]*p.s*p.s); }
const m2 = (p,w,h) => Math.max(1, Math.round(w*h*p.s*p.s));
/* portas: cada divisão liga-se à sua "mãe" (sala/entrada, suite, closet) */
function doorsFor(p){
  const R = p.rooms.map(([x,y,w,h,n],i)=>({i,x,y,w,h,n}));
  const sh = (a,b) => {
    for (const [A,B] of [[a,b],[b,a]]) {
      if (A.x+A.w===B.x){ const a0=Math.max(A.y,B.y),a1=Math.min(A.y+A.h,B.y+B.h); if (a1-a0>0.5) return {o:'v',c:B.x,a0,a1}; }
      if (A.y+A.h===B.y){ const a0=Math.max(A.x,B.x),a1=Math.min(A.x+A.w,B.x+B.w); if (a1-a0>0.5) return {o:'h',c:B.y,a0,a1}; }
    } return null; };
  const find = (r,names) => { for (const n of names) for (const q of R) if (q!==r && (q.n===n || (n==='Sala*' && /^Sala/.test(q.n))) && sh(r,q)) return q; return null; };
  const out = [];
  for (const r of R) {
    let par = null, wide = false;
    if (r.n==='Entrada') { par = find(r,['Sala*']); wide = true; }
    else if (/^Sala/.test(r.n)) continue;
    else if (r.n==='Cozinha') { par = find(r,['Sala']); wide = true; }
    else if (r.n==='WC suite') par = find(r,['Suite','Closet']);
    else if (r.n==='Closet') par = find(r,['Suite']);
    else par = find(r,['Entrada','Sala*']) || R.find(q=>q!==r && sh(r,q));
    if (!par) continue;
    const g = sh(r,par), len = g.a1-g.a0, dw = 0.9/p.s;
    const w = wide ? Math.min(len - 0.3/p.s, 2.6/p.s) : Math.min(dw, len-0.2/p.s);
    const m = wide ? (g.a0+g.a1)/2 : (g.o==='h' ? g.a1 - w/2 - 0.25/p.s : g.a0 + w/2 + 0.25/p.s);
    out.push({o:g.o,c:g.c,m,w,wide,a:r.i,b:par.i});
  }
  return out;
}
function planSVG(f){
  const p = PLANS[f.plan], o = p.out, H = 62 + o[3];
  const lbl = (cx,cy,w,n,a) => { const fs = Math.min(3.2, (w*0.86)/(n.length*0.6)); return `<text class="pl-t" x="${cx}" y="${cy}" text-anchor="middle" style="font-size:${fs.toFixed(2)}px">${n}</text><text class="pl-a" x="${cx}" y="${cy+fs+0.6}" text-anchor="middle" style="font-size:${Math.min(2.6,fs*0.85).toFixed(2)}px">${a} m²</text>`; };
  let s = `<svg viewBox="-6 -10 132 ${H+20}" role="img" aria-label="Planta ilustrativa do piso ${f.piso}, ${f.tip}">`;
  s += `<rect class="pl-${o[6]}" x="${o[0]}" y="${o[1]}" width="${o[2]}" height="${o[3]}"/>` + lbl(60,62+o[3]/2,120,o[4],o[5]);
  for (const [x,y,w,h,n] of p.rooms){ s += `<rect class="pl-room" x="${x}" y="${y}" width="${w}" height="${h}"/>` + (h>=8 ? lbl(x+w/2,y+h/2-(h<12?0.6:0),w,n,m2(p,w,h)) : ''); }
  for (const d of doorsFor(p)) s += d.o==='v' ? `<line class="pl-door" x1="${d.c}" y1="${d.m-d.w/2}" x2="${d.c}" y2="${d.m+d.w/2}"/>` : `<line class="pl-door" x1="${d.m-d.w/2}" y1="${d.c}" x2="${d.m+d.w/2}" y2="${d.c}"/>`;
  s += `<rect class="pl-out" x="0" y="0" width="120" height="62"/>`;
  for (let x=6; x<120; x+=30) s += `<line class="pl-win" x1="${x}" y1="62" x2="${x+18}" y2="62"/><line class="pl-win" x1="${x}" y1="0" x2="${x+18}" y2="0"/>`;
  s += `<text class="pl-n" x="0" y="-4">PISO ${f.piso} · ${f.tip.toUpperCase()}</text><text class="pl-n" x="120" y="${H+7}" text-anchor="end">VISTA RIO ↓</text></svg>`;
  return s;
}

/* ---- Divisões e materiais ---- */
const ROOMS = {
 sala:{n:'Sala',img:'sala',alt:'Sala com sofá de linho, mesa de pedra e janelas para a varanda com vista de rio',m:[['Pavimento','Soalho de carvalho natural, tábua larga'],['Paredes','Estuque liso em branco quente'],['Caixilharia','Alumínio com corte térmico e vidro duplo']]},
 cozinha:{n:'Cozinha',img:'cozinha',alt:'Cozinha com ilha de mármore branco, armários cinza mate e torneira em latão',m:[['Bancada','Mármore branco com veio suave'],['Móveis','Lacado mate, sem puxadores'],['Equipamento','Encastrado, com placa de indução']]},
 quarto:{n:'Suite',img:'quarto',alt:'Quarto com cama de linho claro, parede em carvalho e janela até ao teto',m:[['Pavimento','Soalho de carvalho natural'],['Roupeiros','Embutidos, em carvalho'],['Janelas','Do chão ao teto, com cortinado em linho']]},
 wc:{n:'Casa de banho',img:'wc',alt:'Casa de banho em pedra calcária com móvel suspenso de carvalho e duche em vidro',m:[['Revestimento','Pedra calcária de grande formato'],['Móvel','Suspenso, em carvalho, com lavatório em pedra'],['Torneiras','Latão escovado']]},
 terraco:{n:'Terraço',img:'terraco',alt:'Terraço amplo com sofá de exterior, mesa de jantar e vista para o rio ao anoitecer',m:[['Pavimento','Pedra clara antiderrapante'],['Guarda','Vidro laminado transparente'],['Extras','Pontos de água e luz, floreiras']]}
};
const roomsFor = f => f.plan==='PH' ? ['terraco','sala','cozinha','quarto','wc'] : ['sala','cozinha','quarto','wc'];

/* ---- Explorador ---- */
const stage = $('#stage'), img = $('#torre'), band = $('#band'), ticks = $('#ticks'), panel = $('#panel');
const exp = $('#explorar'), linkPath = $('#linkPath'), linkDot = $('#linkDot');
let level = 12, geo = null, lastPT = 'mouse';
ticks.innerHTML = FLOORS.map(f=>`<li style="background:var(--${f.estado==='disponivel'?'ok':f.estado==='reservado'?'res':'sold'})"></li>`).join('');
function layout(){
  const W = stage.clientWidth, H = stage.clientHeight, s = H / IMG.h, sx = W / IMG.w;
  geo = { s, top: IMG.top*s, fh: (IMG.ground-IMG.top)/N*s, l: IMG.left*sx - 2, w: (IMG.right-IMG.left)*sx + 4, W, H };
  band.style.left = geo.l+'px'; band.style.width = geo.w+'px'; band.style.height = geo.fh+'px';
  [...ticks.children].forEach((li,i)=>{ li.style.top = (geo.top + (N-(i+1))*geo.fh + geo.fh/2)+'px'; });
  ticks.style.right = Math.max(2,(W - (geo.l+geo.w))/2 - 3)+'px';
  place(); line();
}
const floorTop = L => geo.top + (N-L)*geo.fh;
function place(){ band.style.transform = `translateY(${floorTop(level)}px)`; }
function line(){
  const er = exp.getBoundingClientRect(), sr = stage.getBoundingClientRect(), pr = panel.getBoundingClientRect(), nr = $('#pNum').getBoundingClientRect();
  const x1 = sr.left - er.left + geo.l + geo.w, y1 = sr.top - er.top + floorTop(level) + geo.fh/2;
  const x2 = pr.left - er.left, y2 = nr.top - er.top + nr.height/2;
  if (x2 - x1 < 8) { linkPath.setAttribute('d',''); linkDot.setAttribute('r',0); return; }
  const k = x1 + Math.min(28,(x2-x1)*.3);
  linkPath.setAttribute('d',`M${x1} ${y1} H${k} L${x2-10} ${y2} H${x2}`);
  linkDot.setAttribute('cx',x1); linkDot.setAttribute('cy',y1); linkDot.setAttribute('r',3.5);
}
function setLevel(L){
  L = Math.max(1, Math.min(N, L)); if (L === level && geo) { return; }
  level = L; const f = FLOORS[L-1];
  $('#pNum').textContent = String(L).padStart(2,'0');
  $('#pTip').textContent = f.tip; $('#pArea').textContent = f.area; $('#pQ').textContent = f.q; $('#pWc').textContent = f.wc;
  $('#pPreco').textContent = price(f);
  const b = $('#pEstado'); b.textContent = EST[f.estado]; b.className = 'badge b-'+f.estado;
  stage.setAttribute('aria-valuenow', L);
  stage.setAttribute('aria-valuetext', `Piso ${L}, ${f.tip}, ${f.area} metros quadrados, ${EST[f.estado]}`);
  place(); line();
}
function levelFromY(clientY){
  const y = clientY - stage.getBoundingClientRect().top;
  return N - Math.floor((y - geo.top) / geo.fh);           // receita: N - floor((y - topo)/altura)
}
stage.addEventListener('pointermove', e => { if (e.pointerType==='mouse') setLevel(levelFromY(e.clientY)); });
stage.addEventListener('pointerdown', e => { lastPT = e.pointerType; });
stage.addEventListener('click', () => { if (lastPT==='mouse') openFloor(); });
// toque: deslizar faz scroll; tocar escolhe o piso; manter o dedo ~0,2 s e arrastar percorre os pisos
let tch = null;
stage.addEventListener('touchstart', e => {
  const t = e.touches[0]; prefetch3D();
  tch = { x:t.clientX, y:t.clientY, moved:false, active:false, timer:setTimeout(()=>{ if (tch && !tch.moved){ tch.active = true; stage.classList.add('scrub'); setLevel(levelFromY(tch.y)); } }, 220) };
}, {passive:true});
stage.addEventListener('touchmove', e => {
  if (!tch) return; const t = e.touches[0];
  if (tch.active){ e.preventDefault(); setLevel(levelFromY(t.clientY)); return; }
  if (Math.abs(t.clientY-tch.y) > 8 || Math.abs(t.clientX-tch.x) > 8){ tch.moved = true; clearTimeout(tch.timer); }
}, {passive:false});
const tEnd = () => { if (!tch) return; clearTimeout(tch.timer); if (!tch.moved && !tch.active) setLevel(levelFromY(tch.y)); stage.classList.remove('scrub'); tch = null; };
stage.addEventListener('touchend', tEnd); stage.addEventListener('touchcancel', () => { if (tch) clearTimeout(tch.timer); stage.classList.remove('scrub'); tch = null; });
stage.addEventListener('keydown', e => {
  const m = {ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5}[e.key];
  if (m){ e.preventDefault(); setLevel(level+m); }
  else if (e.key==='Home'){ e.preventDefault(); setLevel(1); }
  else if (e.key==='End'){ e.preventDefault(); setLevel(N); }
  else if (e.key==='Enter' || e.key===' '){ e.preventDefault(); openFloor(); }
});
$('#up').onclick = () => setLevel(level+1); $('#down').onclick = () => setLevel(level-1);
$('#openFloor').onclick = () => openFloor();
new ResizeObserver(layout).observe(stage);
addEventListener('resize', () => geo && line());
if (img.complete) layout(); else img.addEventListener('load', layout);

/* ---- Vista do piso ---- */
const fv = $('#fv'); let opener = null, curRoom = 'sala', anim = null;
let NOGL = false;
const LOW = !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2));
let view = null, T3 = null, t3mod = null, t3floor = 0;
function initView(){
  if (view) return;
  try { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); NOGL = !g; if (g && g.getExtension('WEBGL_lose_context')) g.getExtension('WEBGL_lose_context').loseContext(); } catch(e){ NOGL = true; }
  view = (NOGL || RM.matches || LOW) ? 'plan' : 'tour';
  $('#vTour').disabled = NOGL;
  if (NOGL) $('#t3Note').textContent = 'O tour 3D precisa de WebGL, que este navegador não tem. Veja a planta e as fotos.';
  else if (RM.matches) $('#t3Note').textContent = 'Movimento reduzido ativo: abrimos a planta. O tour 3D (sem voos de câmara) está no separador «Tour 3D».';
  else if (LOW) $('#t3Note').textContent = 'Neste dispositivo abrimos a planta primeiro. O tour 3D está no separador «Tour 3D».';
}
const T3URL = '/js/tour3d.js?v=1';
function prefetch3D(){ if (prefetch3D.done) return; prefetch3D.done = true; const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = T3URL; document.head.appendChild(l); }
stage.addEventListener('pointerenter', prefetch3D); stage.addEventListener('focus', prefetch3D); $('#openFloor').addEventListener('pointerenter', prefetch3D);
function fillFloor(){
  const f = FLOORS[level-1];
  $('#fvKicker').textContent = `Piso ${f.piso} de ${N}`;
  $('#fvTitle').textContent = `${f.tip} · ${f.area} m²${f.plan==='PH'?' + terraço':''}`;
  $('#plan').innerHTML = planSVG(f);
  $('#fvData').innerHTML = `<div><dt>Quartos</dt><dd>${f.q}</dd></div><div><dt>WC</dt><dd>${f.wc}</dd></div><div><dt>Área</dt><dd>${f.area} m²</dd></div><div><dt>${f.plan==='PH'?'Terraço':'Varanda'}</dt><dd>${PLANS[f.plan].out[5]} m²</dd></div><div><dt>Preço</dt><dd>${price(f)}</dd></div><div><dt>Estado</dt><dd><span class="badge b-${f.estado}">${EST[f.estado]}</span></dd></div>`;
  $('#fvVisit').textContent = f.estado==='vendido' ? 'Pedir visita a um piso semelhante' : 'Pedir visita a este piso';
  $('#fvPrev').disabled = f.piso===1; $('#fvNext').disabled = f.piso===N;
  const rs = roomsFor(f); if (!rs.includes(curRoom)) curRoom = rs[0];
  $('#tabs').innerHTML = rs.map(k=>`<button type="button" role="tab" id="tab-${k}" aria-controls="room" aria-selected="${k===curRoom}" tabindex="${k===curRoom?0:-1}" data-k="${k}">${ROOMS[k].n}</button>`).join('');
  showRoom(curRoom);
  setView(view);
}
function showRoom(k){
  curRoom = k; const r = ROOMS[k];
  [...$('#tabs').children].forEach(b=>{ const on=b.dataset.k===k; b.setAttribute('aria-selected',on); b.tabIndex=on?0:-1; });
  $('#room').setAttribute('aria-labelledby','tab-'+k);
  $('#room').innerHTML = `<img src="/img/${r.img}-1152.webp" srcset="/img/${r.img}-600.webp 600w, /img/${r.img}-1152.webp 1152w" sizes="(min-width:820px) 60vw, 92vw" width="1152" height="864" alt="${r.alt}" loading="lazy"><div class="mat"><h3>${r.n}</h3><dl>${r.m.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>Acabamentos indicativos. Imagem ilustrativa gerada por IA.</p></div>`;
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showRoom(b.dataset.k); });
$('#tabs').addEventListener('keydown', e => {
  const bs=[...$('#tabs').children], i=bs.findIndex(b=>b.dataset.k===curRoom), d={ArrowRight:1,ArrowLeft:-1}[e.key];
  if (d){ const n=bs[(i+d+bs.length)%bs.length]; showRoom(n.dataset.k); n.focus(); }
});
/* --- tour 3D --- */
function setView(v){
  view = v;
  $('#vTour').setAttribute('aria-selected', v==='tour'); $('#vPlan').setAttribute('aria-selected', v==='plan');
  $('#vTour').tabIndex = v==='tour'?0:-1; $('#vPlan').tabIndex = v==='plan'?0:-1;
  $('#paneTour').hidden = v!=='tour'; $('#panePlan').hidden = v!=='plan';
  if (v==='tour' && !fv.hidden) start3D(); else if (v!=='tour') stop3D();
}
$('#vTour').onclick = () => setView('tour'); $('#vPlan').onclick = () => setView('plan');
function stop3D(){ if (T3){ T3.dispose(); T3 = null; } $('#t3Card').hidden = true; }
function cardHTML(c){ const r = ROOMS[c.key]; return `<p class="t3-k">${c.i+1} / ${c.total}</p><h3>${r.n}</h3><dl>${r.m.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; }
async function start3D(){
  if (NOGL) return;
  if (T3 && t3floor === level) return; stop3D();
  const L = level, f = FLOORS[L-1], p = PLANS[f.plan];
  $('#t3Load').hidden = false; $('#t3Stage').classList.remove('ready');
  try { t3mod = t3mod || await import(T3URL); } catch(e){ $('#t3Load').textContent = 'Não foi possível carregar o 3D. Veja a planta.'; return; }
  if (fv.hidden || view!=='tour' || level !== L) return;
  T3 = t3mod.start($('#t3View'), { plan:p, doors:doorsFor(p), s:p.s, level:L, rooms:ROOMS, reduced:RM.matches, lowPower:LOW,
    onCard: c => { const el = $('#t3Card'); if (!c){ el.hidden = true; return; } el.innerHTML = cardHTML(c); el.hidden = false; },
    onState: st => { $('#t3Play').textContent = st.playing ? '❚❚' : '▶'; $('#t3Play').setAttribute('aria-label', st.playing?'Pausa':'Reproduzir');
      $('#t3Room').textContent = st.mode==='overview' ? 'Maquete' : st.mode==='free' ? 'Passeio livre' : (st.mode==='walk'||st.mode==='fly') ? 'A caminhar…' : (ROOMS[{Sala:'sala',Cozinha:'cozinha',Suite:'quarto','WC suite':'wc','Terraço':'terraco'}[st.names[st.stop]]]||{}).n || ''; 
      $('#t3Over').hidden = st.mode==='overview'; $('#t3Enter').hidden = st.mode!=='overview'; },
    onFlash: () => { const fl = $('#t3Flash'); fl.classList.add('on'); setTimeout(()=>fl.classList.remove('on'), 380); }
  });
  t3floor = L; window.__t3 = T3;
  $('#t3Load').hidden = true; $('#t3Stage').classList.add('ready');
}
$('#t3Play').onclick = () => { if (!T3) return; ($('#t3Play').textContent==='▶') ? T3.play() : T3.pause(); };
$('#t3Next').onclick = () => T3 && T3.next(); $('#t3Prev').onclick = () => T3 && T3.prev();
$('#t3Over').onclick = () => T3 && T3.overview(); $('#t3Enter').onclick = () => T3 && T3.enter();
function openFloor(){
  if (!fv.hidden) return;
  opener = document.activeElement; prefetch3D();
  const show = () => { initView(); fv.hidden = false; document.body.style.overflow='hidden'; fillFloor(); requestAnimationFrame(()=>fv.classList.add('on')); $('#fvClose').focus({preventScroll:true}); };
  if (RM.matches || !img.animate) { show(); return; }
  const cy = floorTop(level) + geo.fh/2;
  img.style.transformOrigin = `${geo.l+geo.w/2}px ${cy}px`;
  band.style.opacity = 0;
  anim = img.animate([{transform:'scale(1)',filter:'blur(0)'},{transform:'scale(2.2)',filter:'blur(0)',offset:.45},{transform:'scale(6)',filter:'blur(1.5px)'}],{duration:1200,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  setTimeout(show, 620);
  setTimeout(()=>{ if(anim){anim.cancel(); anim=null;} band.style.opacity=1; }, 1700);
}
function closeFloor(){
  stop3D();
  fv.classList.remove('on'); document.body.style.overflow='';
  setTimeout(()=>{ fv.hidden = true; }, RM.matches?0:350);
  if (!RM.matches && img.animate){
    band.style.opacity = 0;
    img.animate([{transform:'scale(6)'},{transform:'scale(1)'}],{duration:800,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>band.style.opacity=1;
  }
  (opener && opener.focus ? opener : stage).focus({preventScroll:true});
}
$('#fvClose').onclick = closeFloor;
$('#fvPrev').onclick = () => { setLevel(level-1); fillFloor(); if ($('#fvPrev').disabled) $('#fvNext').focus(); };
$('#fvNext').onclick = () => { setLevel(level+1); fillFloor(); if ($('#fvNext').disabled) $('#fvPrev').focus(); };
$('#fvVisit').onclick = e => { e.preventDefault(); stop3D(); $('#fPiso').value = String(level); fv.classList.remove('on'); fv.hidden = true; document.body.style.overflow=''; $('#visita').scrollIntoView({behavior:RM.matches?'auto':'smooth'}); setTimeout(()=>$('#form [name=nome]').focus({preventScroll:true}),RM.matches?0:700); };
document.addEventListener('keydown', e => {
  if (fv.hidden) return;
  if (e.key==='Escape') { e.preventDefault(); closeFloor(); return; }
  if (e.key!=='Tab') return;
  const f=[...fv.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter(x=>x.offsetParent);
  const a=f[0], z=f[f.length-1];
  if (!fv.contains(document.activeElement)) { e.preventDefault(); a.focus(); return; }
  if (e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus(); }
});

/* ---- Galeria + lightbox ---- */
const GAL = [['sala','Sala com vista de rio'],['cozinha','Cozinha com ilha de mármore'],['quarto','Suite com parede em carvalho'],['terraco','Terraço da penthouse ao anoitecer'],['wc','Casa de banho em pedra calcária'],['piscina','Piscina no terraço do edifício'],['lobby','Átrio de entrada']];
$('#galGrid').innerHTML = GAL.map(([k,a])=>`<button type="button" class="r" data-k="${k}" aria-label="Ampliar: ${a}"><img src="/img/${k}-600.webp" srcset="/img/${k}-600.webp 600w, /img/${k}-1152.webp 1152w" sizes="(min-width:820px) 50vw, 50vw" width="1152" height="864" alt="${a}" loading="lazy" decoding="async"></button>`).join('');
const lb = $('#lb');
$('#galGrid').addEventListener('click', e => { const b=e.target.closest('button'); if(!b) return; const i=b.querySelector('img'); $('#lbImg').src=`/img/${b.dataset.k}-1152.webp`; $('#lbImg').alt=i.alt; lb.showModal(); });
$('#lbX').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target===lb) lb.close(); });

/* ---- Formulário (demonstração: nunca envia) ---- */
const form = $('#form'), sel = $('#fPiso');
sel.insertAdjacentHTML('beforeend', FLOORS.map(f=>`<option value="${f.piso}">Piso ${f.piso} · ${f.tip} · ${EST[f.estado]}</option>`).join(''));
const MSG = { nome:'Escreva o seu nome.', email:'Indique um email válido.', tel:'Indique um telefone válido (só números).', ok:'É preciso aceitar para podermos responder.' };
function check(el){
  if (!MSG[el.name]) return true;
  const ok = el.checkValidity() && (el.name!=='nome' || el.value.trim().length>=2);
  el.setAttribute('aria-invalid', !ok);
  const err = el.closest('label').querySelector('.err'); if (err) err.textContent = ok ? '' : MSG[el.name];
  return ok;
}
form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')==='true') check(e.target); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const els = [...form.elements].filter(x=>MSG[x.name]); let first = null;
  for (const el of els) if (!check(el) && !first) first = el;
  if (first) { first.focus(); return; }
  form.reset(); els.forEach(x=>x.removeAttribute('aria-invalid'));
  const ok = $('#fOk'); ok.hidden = false; ok.focus();
});

/* ---- Revelar ao rolar ---- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} }),{rootMargin:'0px 0px -8% 0px'}) : null;
document.querySelectorAll('.r').forEach(el => io ? io.observe(el) : el.classList.add('in'));
})();
