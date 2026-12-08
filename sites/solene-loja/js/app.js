(()=>{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const WA='351924315494';
const P=window.PRODUCTS||[],byId=Object.fromEntries(P.map(p=>[p.id,p]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const eur=n=>n.toLocaleString('pt-PT')+' €';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=(p,w=480)=>`<img src="/img/${p.img}-${w}.webp" width="864" height="1152" alt="${esc(p.name+' '+p.color.toLowerCase())}" loading="lazy" decoding="async">`;
/* header */
const hdr=$('.hdr');const solid=()=>hdr.classList.toggle('solid',scrollY>30);solid();addEventListener('scroll',solid,{passive:true});
/* menu */
const bg=$('.burger'),nav=$('#nav');
const closeMenu=()=>{bg.setAttribute('aria-expanded','false');bg.setAttribute('aria-label','Abrir menu');nav.classList.remove('open');hdr.classList.remove('menu-open');document.documentElement.classList.remove('no-scroll')};
bg.addEventListener('click',()=>{const o=bg.getAttribute('aria-expanded')!=='true';if(!o)return closeMenu();bg.setAttribute('aria-expanded','true');bg.setAttribute('aria-label','Fechar menu');nav.classList.add('open');hdr.classList.add('menu-open');document.documentElement.classList.add('no-scroll');nav.querySelector('a').focus()});
/* cart store */
const KEY='solene-demo-cart';
let cart=[];try{cart=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}render()};
const add=(id,size)=>{const p=byId[id];if(!p)return;size=size||(p.sizes.length===1?p.sizes[0]:(p.sizes[Math.floor(p.sizes.length/2)]));const it=cart.find(c=>c.id===id&&c.size===size);it?it.q++:cart.push({id,size,q:1});save();toast(`${p.name} (${size}) foi para o saco.`);const c=$('.cart-count');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')};
const total=()=>cart.reduce((s,c)=>s+(byId[c.id]?.price||0)*c.q,0);
const row=(c,i)=>{const p=byId[c.id];if(!p)return'';return`<div class="ci">${img(p)}<div><p class="ci-n">${esc(p.name)}</p><p class="ci-m">${esc(p.color)} · Tamanho ${esc(c.size)}</p><div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Menos uma unidade de ${esc(p.name)}">−</button><span aria-label="Quantidade">${c.q}</span><button type="button" data-q="${i}" data-d="1" aria-label="Mais uma unidade de ${esc(p.name)}">+</button></div></div><div class="ci-r"><span>${eur(p.price*c.q)}</span><button type="button" class="ci-x" data-x="${i}">Remover</button></div></div>`};
function render(){const n=cart.reduce((s,c)=>s+c.q,0);$$('.cart-count').forEach(e=>e.textContent=n);
 const html=cart.map(row).join('');$('.cart-items').innerHTML=html;$('.cart-total').textContent=eur(total());
 const cp=$('#cp-items');if(cp){cp.innerHTML=html;$('#cp-sub').textContent=eur(total())}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-q],[data-x]');if(!t)return;
 if(t.dataset.add){add(t.dataset.add);return}
 if(t.dataset.q){const c=cart[+t.dataset.q];c.q+=+t.dataset.d;if(c.q<1)cart.splice(+t.dataset.q,1);save()}
 if(t.dataset.x){cart.splice(+t.dataset.x,1);save()}});
/* drawer */
const drawer=$('#cart'),veil=$('.cart-veil'),cb=$('.cart-btn');let lastF=null;
const openCart=()=>{lastF=document.activeElement;drawer.classList.add('open');drawer.removeAttribute('inert');drawer.setAttribute('aria-hidden','false');veil.hidden=false;cb.setAttribute('aria-expanded','true');$('.cart-x').focus()};
const closeCart=()=>{drawer.classList.remove('open');drawer.setAttribute('inert','');drawer.setAttribute('aria-hidden','true');veil.hidden=true;cb.setAttribute('aria-expanded','false');lastF&&lastF.focus()};
cb.addEventListener('click',openCart);$('.cart-x').addEventListener('click',closeCart);veil.addEventListener('click',closeCart);
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(drawer.classList.contains('open'))closeCart();else if(nav.classList.contains('open')){closeMenu();bg.focus()}});
let tt;const toast=m=>{const t=$('.toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)};
/* shop filters */
const grid=$('#grid');
if(grid){const q=new URLSearchParams(location.search);let cat=q.get('c')||'todos';if(!['todos',...Object.keys(window.CATS||{})].includes(cat))cat='todos';
 const ty=$('#f-type'),so=$('#f-sort'),cards=$$('.pc',grid);
 const apply=()=>{$$('.chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));let n=0;
  cards.forEach(c=>{const ok=(cat==='todos'||c.dataset.cat===cat)&&(!ty.value||c.dataset.type===ty.value);c.classList.toggle('out',!ok);if(ok)n++});
  const s=so.value;const sorted=[...cards].sort((a,b)=>s?(s==='asc'?1:-1)*(a.dataset.price-b.dataset.price):P.findIndex(p=>a.querySelector('[data-add]').dataset.add===p.id)-P.findIndex(p=>b.querySelector('[data-add]').dataset.add===p.id));
  sorted.forEach(c=>grid.appendChild(c));
  $('#count').textContent=n===1?'1 peça':n+' peças';$('#empty').hidden=n>0;
  const u=new URL(location);cat==='todos'?u.searchParams.delete('c'):u.searchParams.set('c',cat);history.replaceState(null,'',u)};
 $$('.chips button').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.c;apply()}));ty.addEventListener('change',apply);so.addEventListener('change',apply);
 $('#reset').addEventListener('click',()=>{cat='todos';ty.value='';so.value='';apply()});apply();}
/* product page */
const pdp=$('#pdp');
if(pdp){const id=new URLSearchParams(location.search).get('p');const p=byId[id]||byId[pdp.dataset.default];
 document.title=`${p.name} · Solene (demonstração)`;
 $('#pdp-name').textContent=p.name;$('#pdp-color').textContent=p.color;$('#pdp-price').textContent=eur(p.price);$('#pdp-desc').textContent=p.desc;$('#pdp-type').textContent=p.type;$('#pdp-comp').textContent='Composição: '+p.comp+'.';$('#pdp-fit').textContent='Corte: '+p.fit;
 const looks={hero:['hero',960,'1920 1080'],look1:['look1',600,'864 1152'],look2:['look2',600,'864 1152'],look3:['look3',600,'864 1152']};
 let g=`<img src="/img/${p.img}-864.webp" srcset="/img/${p.img}-480.webp 480w, /img/${p.img}-864.webp 864w" sizes="(min-width:900px) 50vw, 100vw" width="864" height="1152" alt="${esc(p.name+' '+p.color.toLowerCase()+', fotografia de produto')}" fetchpriority="high">`;
 if(p.look){const[l,w,d]=looks[p.look];const[W,H]=d.split(' ');g+=`<img src="/img/${l}-${w}.webp" width="${W}" height="${H}" alt="${esc(p.name)} num visual do lookbook" loading="lazy" style="object-position:50% 30%">`}
 $('#pdp-gal').innerHTML=g;
 $('#pdp-sizes').innerHTML=p.sizes.map((s,i)=>`<label><input type="radio" name="size" value="${s}"${p.sizes.length===1?' checked':''}><span>${s}</span></label>`).join('');
 $('#pdp-add').addEventListener('click',()=>{const s=$('input[name=size]:checked');if(!s){$('#size-err').textContent='Escolhe um tamanho.';$('input[name=size]').focus();return}$('#size-err').textContent='';add(p.id,s.value);openCart()});
 const rel=P.filter(x=>x.id!==p.id&&(x.cat===p.cat||x.cat==='acessorios')).slice(0,4);
 $('#related').innerHTML=rel.map(x=>`<article class="pc"><a href="/produto/?p=${x.id}" class="pc-link"><span class="pc-img">${img(x)}</span><span class="pc-meta"><span class="pc-n">${esc(x.name)}</span><span class="pc-c">${esc(x.color)}</span><span class="pc-p">${eur(x.price)}</span></span></a><button type="button" class="pc-add" data-add="${x.id}" aria-label="Adicionar ${esc(x.name)} ao saco">+</button></article>`).join('');}
/* checkout demo */
const co=$('#checkout');
if(co)co.addEventListener('click',()=>{const r=$('#cp-res');const n=cart.reduce((s,c)=>s+c.q,0);
 const msg=`Olá! Vi a demo da loja Solene (plano Premium) e testei o carrinho (${n} artigos, ${eur(total())}). Quero uma loja assim.`;
 r.innerHTML=n?`<h3>Isto é uma demonstração.</h3><p><b>Nada foi comprado</b> e nenhum pagamento foi pedido. Numa loja real, este botão abria o checkout com MB WAY, Multibanco ou cartão.</p><a class="btn btn-dark" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Quero uma loja assim</a>`:`<p>O saco está vazio. <a href="/loja/">Ver a coleção</a></p>`;r.focus()});
/* contact demo */
const cf=$('#cform');
if(cf)cf.addEventListener('submit',e=>{e.preventDefault();const R=[['c-nome','ce-nome',v=>v.trim().length>=2||'Escreve o teu nome.'],['c-email','ce-email',v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||'Indica um email válido.'],['c-msg','ce-msg',v=>v.trim().length>=10||'Escreve uma mensagem com pelo menos 10 caracteres.']];
 let first=null;for(const[i,er,fn]of R){const el=$('#'+i),r=fn(el.value),ok=r===true;el.setAttribute('aria-invalid',!ok);el.setAttribute('aria-describedby',er);$('#'+er).textContent=ok?'':r;if(!ok&&!first)first=el}
 const res=$('#cres');if(first){res.innerHTML='';first.focus();return}
 res.innerHTML=`<h3>Isto é uma demonstração.</h3><p>A mensagem <b>não foi enviada</b>. No site real chegava ao email da loja.</p><a class="btn btn-dark" href="https://wa.me/${WA}?text=${encodeURIComponent('Olá! Vi a demo da loja Solene (plano Premium) e quero um site assim.')}" target="_blank" rel="noopener">Quero um site assim</a>`;res.focus()});
render();
/* motion */
const go=()=>{if(reduce||!window.gsap)return;const G=window.gsap;G.registerPlugin(window.ScrollTrigger);
 let lenis=null;if(window.Lenis){lenis=new Lenis({lerp:.1});lenis.on('scroll',ScrollTrigger.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
 const ht=$$('.hero-t .ln>span');if(ht.length){G.from(ht,{yPercent:110,duration:1.3,ease:'expo.out',stagger:.12,delay:.15});G.from('.hero .eyebrow,.hero-foot',{opacity:0,y:20,duration:1,delay:.6,stagger:.1})}
 $$('[data-parallax]').forEach(el=>{const i=el.querySelector('img');G.fromTo(i,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}})});
 $$('[data-scrub]').forEach(el=>{const ws=el.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(Boolean).map(w=>/^\s+$/.test(w)?w:`<span class="w">${w}</span>`).join('');el.innerHTML=ws;
  G.fromTo(el.querySelectorAll('.w'),{opacity:.18},{opacity:1,stagger:.05,ease:'none',scrollTrigger:{trigger:el,start:'top 80%',end:'bottom 45%',scrub:true}})});
 $$('.rail .pc,.grid .pc,.cat,.perks>div,.values>div,.fq').forEach(el=>G.from(el,{opacity:0,y:40,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
 const tr=$('#hs-track');if(tr&&matchMedia('(min-width:900px)').matches){document.documentElement.classList.add('js-hs');ScrollTrigger.refresh();
  G.to(tr,{x:()=>-(tr.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'#hs',pin:true,scrub:1,end:()=>'+='+(tr.scrollWidth-innerWidth),invalidateOnRefresh:true}});
  $$('.lk-img img',tr).forEach(i=>G.fromTo(i,{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:'#hs',start:'top top',end:()=>'+='+(tr.scrollWidth-innerWidth),scrub:true}}))}
 if(lenis){$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(t){e.preventDefault();lenis.scrollTo(t,{offset:-80})}}))}
};
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
