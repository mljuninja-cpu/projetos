(function(){
 var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
 var hdr=$('#hdr');
 function onS(){hdr.classList.toggle('is-solid',scrollY>40)}onS();addEventListener('scroll',onS,{passive:true});
 /* aberto agora (hora de Lisboa) */
 function openNow(){
  var t=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Lisbon'}));var m=t.getHours()*60+t.getMinutes();
  var o=(m>=720&&m<900)||(m>=1140&&m<1380);var el=$('#openNow');
  el.textContent=o?'Aberto agora · Torres Vedras':'Fechado agora · Torres Vedras';el.parentNode.classList.toggle('is-open',o);
 }
 openNow();
 /* tabs */
 var tabs=$$('.tabs button');
 tabs.forEach(function(b){b.addEventListener('click',function(){
  tabs.forEach(function(x){var on=x===b;x.classList.toggle('is-on',on);x.setAttribute('aria-selected',on)});
  $$('.panel').forEach(function(p){p.hidden=p.id!==b.getAttribute('aria-controls')});
  var p=document.getElementById(b.getAttribute('aria-controls'));
  if(window.gsap&&!rm){gsap.fromTo($$('.dish,.drinks li,.grp',p),{y:22,opacity:0},{y:0,opacity:1,duration:.5,stagger:.04,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})}
  if(window.ScrollTrigger)ScrollTrigger.refresh();
 })});
 tabs.forEach(function(b,i){b.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n){var t=tabs[(i+n+tabs.length)%tabs.length];t.focus();t.click()}})});
 if(!window.gsap||rm){return}
 gsap.registerPlugin(ScrollTrigger);
 var lenis;
 try{lenis=new Lenis({duration:1.05,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}catch(e){}
 $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id.length<2)return;var el=$(id);if(!el)return;e.preventDefault();var y=el.getBoundingClientRect().top+scrollY-56;lenis?lenis.scrollTo(y,{duration:1.2}):scrollTo({top:y,behavior:'smooth'})})});
 /* intro hero */
 var tl=gsap.timeline({defaults:{ease:'power3.out'}});
 tl.from('.ln>span',{yPercent:110,duration:.9,stagger:.12},.05)
   .from('[data-h]',{y:24,opacity:0,duration:.7,stagger:.1},.3)
   .from('.frame img',{scale:1.12,duration:1.4},0)
   .from('.chip',{scale:.6,opacity:0,duration:.6,stagger:.15,ease:'back.out(2)'},.9)
   .from('.hdr',{yPercent:-100,duration:.6},.2);
 /* parallax suave */
 gsap.to('.frame img',{yPercent:6,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 gsap.to('.stu__img img',{yPercent:-6,scale:1.1,ease:'none',scrollTrigger:{trigger:'.stu__img',start:'top bottom',end:'bottom top',scrub:true}});
 /* reveals */
 ScrollTrigger.batch('[data-r]',{start:'top 90%',once:true,onEnter:function(els){gsap.fromTo(els,{y:36,opacity:0},{y:0,opacity:1,duration:.8,stagger:.08,ease:'power3.out',clearProps:'transform,opacity'})}});
 gsap.set('[data-r]',{opacity:0,y:36});
 /* contador 9,5 */
 var c=$('#cnt');if(c){var o={v:0};ScrollTrigger.create({trigger:c,start:'top 85%',once:true,onEnter:function(){gsap.to(o,{v:9.5,duration:1.2,ease:'power2.out',onUpdate:function(){c.textContent=o.v.toFixed(1).replace('.',',')},onComplete:function(){c.textContent='9,5'}})}})}
 /* botões magnéticos só com rato */
 if(matchMedia('(pointer:fine)').matches){$$('.hero__cta .btn,.nat .btn').forEach(function(b){b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.28,duration:.3})});b.addEventListener('mouseleave',function(){gsap.to(b,{x:0,y:0,duration:.5,ease:'elastic.out(1,.5)'})})})}
 addEventListener('load',function(){ScrollTrigger.refresh()});
 setTimeout(function(){$$('[data-r]').forEach(function(e){if(getComputedStyle(e).opacity==='0'&&e.getBoundingClientRect().top<innerHeight)gsap.to(e,{opacity:1,y:0,duration:.5})})},3500);
})();
