(()=>{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const WA='351924315494';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// menu
const b=$('.burger'),nav=$('#nav');
if(b){const close=()=>{b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menu');nav.classList.remove('open');document.body.style.overflow=''};
 b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');nav.classList.toggle('open',o);document.body.style.overflow=o?'hidden':'';if(o)nav.querySelector('a').focus()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();b.focus()}});
 $$('a',nav).forEach(a=>a.addEventListener('click',close));}
// reveals
if(reduce||!('IntersectionObserver'in window)){$$('.r').forEach(e=>e.classList.add('in'))}
else{document.documentElement.classList.add('js');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 $$('.r').forEach((e,i)=>{e.style.transitionDelay=(e.closest('.cards,.gp-grid,.g-grid')?(i%4)*80:0)+'ms';io.observe(e)})}
// gallery
const fb=$$('.g-filters button');
fb.forEach(btn=>btn.addEventListener('click',()=>{fb.forEach(x=>x.setAttribute('aria-pressed',x===btn));const f=btn.dataset.f;$$('.g-item').forEach(it=>it.classList.toggle('hide',f!=='todos'&&it.dataset.cat!==f))}));
const lb=$('#lb');
if(lb){$$('.g-open').forEach(o=>o.addEventListener('click',()=>{$('#lb-img').src=o.dataset.full;$('#lb-img').alt=o.dataset.cap;$('#lb-cap').textContent=o.dataset.cap;lb.showModal()}));
 $('.lb-x').addEventListener('click',()=>lb.close());lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});}
// form
const f=$('#book');
if(f){const d=$('#f-data');const t=new Date();t.setDate(t.getDate()+1);d.min=t.toISOString().slice(0,10);
 const rules=[['f-nome','e-nome',v=>v.trim().length>=2||'Escreve o teu nome.'],['f-tel','e-tel',v=>/^(\+?351)?\s?9\d([\s-]?\d){7}$/.test(v.trim())||'Indica um telemóvel português válido (9 dígitos).'],['f-email','e-email',v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||'Este email não parece válido.'],['f-serv','e-serv',v=>!!v||'Escolhe um serviço.'],['f-data','e-data',v=>(!!v&&v>=d.min)||'Escolhe um dia a partir de amanhã.']];
 const check=()=>{let first=null;for(const[i,e,fn]of rules){const el=$('#'+i),r=fn(el.value);const ok=r===true;el.setAttribute('aria-invalid',!ok);el.setAttribute('aria-describedby',e);$('#'+e).textContent=ok?'':r;if(!ok&&!first)first=el}
  const per=$('input[name=periodo]:checked');$('#e-periodo').textContent=per?'':'Escolhe um período.';if(!per&&!first)first=$('input[name=periodo]');
  const ok=$('#f-ok').checked;$('#e-ok').textContent=ok?'':'Precisamos da tua autorização para responder.';if(!ok&&!first)first=$('#f-ok');return first};
 rules.forEach(([i])=>$('#'+i).addEventListener('blur',()=>{if($('#'+i).getAttribute('aria-invalid'))check()}));
 f.addEventListener('submit',e=>{e.preventDefault();const bad=check();const res=$('#result');if(bad){res.innerHTML='';bad.focus();return}
  const msg=`Olá! Vi a demo do Nácar Nail Studio (plano Business) e testei o formulário de marcação (${$('#f-serv').value}). Quero um site assim.`;
  res.innerHTML=`<h3>Isto é uma demonstração.</h3><p>O formulário validou tudo, mas <b>nenhum pedido foi enviado</b> e nenhuma marcação foi feita. No site real, o estúdio recebia este pedido por email ou WhatsApp.</p><a class="btn btn-dark" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Quero um site assim</a>`;res.focus()});}
})();
