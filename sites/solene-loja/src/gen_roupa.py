import os, json
from pathlib import Path
OUT=str(Path(__file__).resolve().parents[1])
WA='https://wa.me/351924315494?text='+'Ol%C3%A1!%20Vi%20a%20demo%20da%20loja%20Solene%20(plano%20Premium)%20e%20quero%20um%20site%20assim.'
WAICON='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"/></svg>'
P=[
 dict(id='blazer-linho',name='Blazer de linho',color='Areia',cat='mulher',type='Casacos',price=129,img='p-blazer',look='hero',sizes=['XS','S','M','L','XL'],desc='Corte amplo e ombro descaído, em linho lavado que ganha caráter com o uso. Para usar aberto sobre uma t-shirt ou com a calça a condizer.',comp='100% linho',fit='Oversized. Se preferires mais ajustado, escolhe um tamanho abaixo.'),
 dict(id='vestido-cetim',name='Vestido de cetim',color='Oliva',cat='mulher',type='Vestidos',price=89,img='p-dress',look='look1',sizes=['XS','S','M','L'],desc='Vestido midi traçado com laço na cintura. O cetim cai com leveza e acompanha o movimento.',comp='100% viscose com acabamento acetinado',fit='Ajustável pelo laço. Veste normal.'),
 dict(id='polo-malha',name='Polo de malha aberta',color='Ecru',cat='homem',type='Malhas',price=59,img='p-polo',look='look2',sizes=['S','M','L','XL'],desc='Malha rendada fresca, gola clássica e três botões. Para os dias em que a camisa é demais.',comp='100% algodão',fit='Regular. Veste normal.'),
 dict(id='calca-pregas',name='Calça de pregas',color='Cinza mescla',cat='mulher',type='Calças',price=79,img='p-trousers',look='look3',sizes=['34','36','38','40','42'],desc='Cintura subida, pregas duplas e perna larga até ao chão. Alfaiataria descontraída.',comp='Mistura de lã e poliéster reciclado',fit='Perna larga. Veste normal na cintura.'),
 dict(id='camisa-popelina',name='Camisa de popelina',color='Branco',cat='mulher',type='Camisas',price=55,img='p-shirt',look='look3',sizes=['XS','S','M','L','XL'],desc='A camisa branca que resolve qualquer manhã. Corte solto e bainha arredondada.',comp='100% algodão popelina',fit='Solto. Veste normal.'),
 dict(id='tote-pele',name='Saco tote em pele',color='Caramelo',cat='acessorios',type='Malas',price=119,img='p-bag',look='look3',sizes=['Único'],desc='Tote estruturado com asas reforçadas. Cabe o portátil, o casaco e o resto do dia.',comp='Pele de vaca com curtimenta vegetal',fit='42 × 30 × 14 cm'),
 dict(id='camisola-la',name='Camisola de lã',color='Aveia',cat='homem',type='Malhas',price=75,img='p-knit',look=None,sizes=['S','M','L','XL'],desc='Malha grossa e macia, gola redonda canelada. Para o primeiro frio a sério.',comp='70% lã, 30% alpaca',fit='Regular. Veste normal.'),
 dict(id='sandalias-tiras',name='Sandálias de tiras',color='Caramelo',cat='acessorios',type='Calçado',price=69,img='p-sandals',look='look1',sizes=['36','37','38','39','40','41'],desc='Tiras cruzadas em pele macia e sola fina. Para andar a cidade inteira.',comp='Pele e sola de borracha',fit='Calça o teu número habitual.'),
]
CATS={'mulher':'Mulher','homem':'Homem','acessorios':'Acessórios'}

open(OUT+'/js/products.js','w').write('window.PRODUCTS='+json.dumps(P,ensure_ascii=False)+';window.CATS='+json.dumps(CATS,ensure_ascii=False)+';')
NAV=[('/loja/','Loja'),('/lookbook/','Lookbook'),('/sobre/','Sobre'),('/faq/','FAQ'),('/contactos/','Contactos')]
def im(n,alt,ws,sizes,w,h,lazy=True,cls=''):
    ss=', '.join(f'/img/{n}-{x}.webp {x}w' for x in ws)
    return f'<img{(" class=\"%s\""%cls) if cls else ""} src="/img/{n}-{ws[0]}.webp" srcset="{ss}" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}"{" loading=\"lazy\"" if lazy else " fetchpriority=\"high\""} decoding="async">'
def pimg(p,sizes='(min-width:900px) 25vw, 50vw',lazy=True): return im(p['img'],f"{p['name']} {p['color'].lower()}",[480,864],sizes,864,1152,lazy)
def card(p):
    return f'''<article class="pc" data-cat="{p['cat']}" data-type="{p['type']}" data-price="{p['price']}"><a href="/produto/?p={p['id']}" class="pc-link"><span class="pc-img">{pimg(p)}</span><span class="pc-meta"><span class="pc-n">{p['name']}</span><span class="pc-c">{p['color']}</span><span class="pc-p">{p['price']} €</span></span></a><button type="button" class="pc-add" data-add="{p['id']}" aria-label="Adicionar {p['name']} ao carrinho">+</button></article>'''
def page(path,title,desc,body,active='',extra_js='',preload='',cls=''):
    nav=''.join(f'<a href="{h}"{" aria-current=\"page\"" if h==active else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#f2efea">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="/img/hero-960.webp">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23141311'/%3E%3Ctext x='32' y='45' font-family='Georgia' font-size='40' fill='%23f2efea' text-anchor='middle'%3ES%3C/text%3E%3C/svg%3E">
<link rel="preload" href="/fonts/bodoni-normal.woff2" as="font" type="font/woff2" crossorigin>
{preload}<link rel="stylesheet" href="/style.css?v=1">
</head>
<body class="{cls}">
<a class="skip" href="#conteudo">Saltar para o conteúdo</a>
<div class="demo-bar" role="note"><span><b>Demonstração conceptual — MJ Design</b><span class="hide-s"> · Loja fictícia, nada é vendido · Exemplo do plano Premium</span></span><a href="https://mjdesign-site.pages.dev/" rel="noopener">Ver a MJ design</a></div>
<header class="hdr">
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menu"><span></span><span></span></button>
  <nav class="nav" id="nav" aria-label="Principal">{nav}</nav>
  <a class="logo" href="/" aria-label="Solene, início">SOLENE</a>
  <button class="cart-btn" type="button" aria-controls="cart" aria-expanded="false"><span>Saco</span> <span class="cart-count" aria-live="polite">0</span><span class="sr"> artigos no saco</span></button>
</header>
<main id="conteudo">
{body}
</main>
<footer class="ftr">
  <div class="ftr-big" aria-hidden="true">SOLENE</div>
  <div class="ftr-cols">
    <div><p class="ftr-h">Loja</p><a href="/loja/?c=mulher">Mulher</a><a href="/loja/?c=homem">Homem</a><a href="/loja/?c=acessorios">Acessórios</a></div>
    <div><p class="ftr-h">Marca</p><a href="/lookbook/">Lookbook</a><a href="/sobre/">Sobre</a></div>
    <div><p class="ftr-h">Ajuda</p><a href="/faq/">Perguntas frequentes</a><a href="/contactos/">Contactos</a><a href="/carrinho/">Saco de compras</a></div>
    <div class="ftr-demo"><p class="ftr-h">Demonstração</p><p>Loja fictícia criada pela <a href="https://mjdesign-site.pages.dev/" rel="noopener">MJ design</a> para mostrar o plano Premium: até oito páginas, catálogo com filtros, página de produto, carrinho de demonstração e animações avançadas. Nada aqui é vendido; produtos, preços e políticas são ilustrativos e as imagens foram geradas por IA.</p></div>
  </div>
</footer>
<aside class="cart" id="cart" aria-label="Saco de compras" aria-hidden="true" inert>
  <div class="cart-in">
    <div class="cart-h"><p class="cart-t">O teu saco</p><button type="button" class="cart-x" aria-label="Fechar saco">×</button></div>
    <div class="cart-items"></div>
    <div class="cart-f"><p class="cart-sum"><span>Subtotal</span><b class="cart-total">0 €</b></p><p class="cart-note">Carrinho de demonstração: nada é comprado nem pago.</p><a class="btn btn-dark btn-full" href="/carrinho/">Ver saco e finalizar</a></div>
  </div>
</aside>
<div class="cart-veil" hidden></div>
<div class="toast" role="status" aria-live="polite"></div>
<a class="wa-float" href="{WA}" target="_blank" rel="noopener" aria-label="WhatsApp da MJ design (demonstração)">{WAICON}</a>
<script src="/js/products.js?v=1" defer></script>
{extra_js}<script src="/js/app.js?v=1" defer></script>
</body>
</html>'''
    d=os.path.join(OUT,path.strip('/')); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'index.html'),'w').write(html)
ANIM='<script src="/js/vendor/gsap.min.js" defer></script>\n<script src="/js/vendor/ScrollTrigger.min.js" defer></script>\n<script src="/js/vendor/lenis.min.js" defer></script>\n'
byid={p['id']:p for p in P}

# HOME
home=f'''<section class="hero">
  <div class="hero-media" data-parallax><picture><source media="(max-width:700px)" srcset="/img/hero-m-810.webp" width="810" height="1080"><img src="/img/hero-960.webp" srcset="/img/hero-960.webp 960w, /img/hero-1920.webp 1920w" sizes="100vw" width="1920" height="1080" alt="Mulher a caminhar numa rua caiada ao sol com blazer e calça de linho cor de areia" fetchpriority="high" decoding="async"></picture></div>
  <div class="hero-txt">
    <p class="eyebrow">Coleção Verão · Edição demonstração</p>
    <h1 class="hero-t" aria-label="Vestir devagar."><span class="ln"><span>Vestir</span></span><span class="ln"><span><em>devagar.</em></span></span></h1>
    <div class="hero-foot"><p>Peças de linho, algodão e pele, desenhadas para durar mais do que uma estação.</p><a class="btn btn-light" href="/loja/">Explorar a loja</a></div>
  </div>
</section>
<section class="sec statement"><p class="st" data-scrub>Menos peças, <em>melhor escolhidas</em>. Tecidos naturais, cortes que atravessam estações e uma paleta que combina consigo mesma.</p></section>
<section class="sec newin">
  <div class="sec-head"><h2 class="h2">Novidades</h2><a class="link" href="/loja/">Ver tudo · {len(P)} peças</a></div>
  <div class="rail">{''.join(card(p) for p in P[:6])}</div>
</section>
<section class="cats">
  <a class="cat" href="/loja/?c=mulher"><span class="cat-img">{im('look1','Mulher de vestido de cetim verde-oliva encostada a uma parede cor de areia',[600,864],'(min-width:900px) 33vw, 100vw',864,1152)}</span><span class="cat-t">Mulher</span></a>
  <a class="cat" href="/loja/?c=homem"><span class="cat-img">{im('look2','Homem de polo de malha ecru sentado em degraus de pedra junto ao mar',[600,864],'(min-width:900px) 33vw, 100vw',864,1152)}</span><span class="cat-t">Homem</span></a>
  <a class="cat" href="/loja/?c=acessorios"><span class="cat-img">{im('p-bag','Saco tote em pele caramelo',[480,864],'(min-width:900px) 33vw, 100vw',864,1152)}</span><span class="cat-t">Acessórios</span></a>
</section>
<section class="lb-teaser">
  <div class="lbt-img" data-parallax>{im('look3','Mulher de camisa branca e calça cinzenta com saco de pele num pátio com oliveira',[600,864],'(min-width:900px) 45vw, 100vw',864,1152)}</div>
  <div class="lbt-txt"><p class="eyebrow">Lookbook</p><h2 class="h2">Luz de <em>fim de tarde</em></h2><p>Três histórias, fotografadas entre ruas caiadas, pátios e o mar.</p><a class="btn btn-dark" href="/lookbook/">Ver o lookbook</a></div>
</section>
<section class="sec perks"><div><h3>Envio ilustrativo</h3><p>Na loja real: prazos e portes definidos por ti.</p></div><div><h3>Trocas simples</h3><p>Política de trocas explicada numa página clara.</p></div><div><h3>Pagamento seguro</h3><p>Integração com MB WAY, Multibanco ou cartão, no site real.</p></div></section>'''
page('/','Solene · Loja de roupa (demonstração conceptual MJ design)','Demonstração conceptual de uma loja online de roupa com catálogo, página de produto e carrinho, criada pela MJ design para ilustrar o plano Premium.',home,'',ANIM,'<link rel="preload" as="image" href="/img/hero-m-810.webp" media="(max-width:700px)">\n<link rel="preload" as="image" href="/img/hero-960.webp" imagesrcset="/img/hero-960.webp 960w, /img/hero-1920.webp 1920w" imagesizes="100vw" media="(min-width:701px)">\n','home')

# LOJA
types=sorted({p['type'] for p in P})
loja=f'''<section class="page-hero"><p class="eyebrow">Loja</p><h1 class="h1">Coleção</h1></section>
<div class="shop">
  <div class="toolbar">
    <div class="chips" role="group" aria-label="Filtrar por categoria"><button type="button" data-c="todos" aria-pressed="true">Tudo</button>{''.join(f'<button type="button" data-c="{k}" aria-pressed="false">{v}</button>' for k,v in CATS.items())}</div>
    <div class="selects"><label class="sel"><span>Tipo</span><select id="f-type"><option value="">Todos</option>{''.join(f'<option>{t}</option>' for t in types)}</select></label>
    <label class="sel"><span>Ordenar</span><select id="f-sort"><option value="">Destaques</option><option value="asc">Preço: mais baixo</option><option value="desc">Preço: mais alto</option></select></label></div>
  </div>
  <p class="count" id="count" aria-live="polite">{len(P)} peças</p>
  <div class="grid" id="grid">{''.join(card(p) for p in P)}</div>
  <p class="empty" id="empty" hidden>Nenhuma peça com estes filtros. <button type="button" class="link" id="reset">Limpar filtros</button></p>
</div>'''
page('/loja/','Loja · Solene (demonstração)','Catálogo com filtros por categoria e tipo e ordenação por preço. Demonstração conceptual da MJ design.',loja,'/loja/')

# PRODUTO (template rendered by JS, default first product for no-JS)
p0=P[0]
prod=f'''<section class="pdp" id="pdp" data-default="{p0['id']}">
  <div class="pdp-gal" id="pdp-gal">{pimg(p0,'(min-width:900px) 50vw, 100vw',False)}</div>
  <div class="pdp-info">
    <nav class="crumbs" aria-label="Caminho"><a href="/loja/">Loja</a> / <span id="pdp-type">{p0['type']}</span></nav>
    <h1 class="pdp-t" id="pdp-name">{p0['name']}</h1>
    <p class="pdp-c" id="pdp-color">{p0['color']}</p>
    <p class="pdp-p" id="pdp-price">{p0['price']} €</p>
    <p class="pdp-d" id="pdp-desc">{p0['desc']}</p>
    <fieldset class="sizes"><legend>Tamanho</legend><div id="pdp-sizes"></div><p class="err" id="size-err"></p></fieldset>
    <button type="button" class="btn btn-dark btn-full" id="pdp-add">Adicionar ao saco</button>
    <p class="pdp-demo">Demonstração: o saco funciona, mas nada é comprado.</p>
    <div class="acc">
      <details open><summary>Composição e corte</summary><p id="pdp-comp"></p><p id="pdp-fit"></p></details>
      <details><summary>Cuidados</summary><p>Lavar à mão ou a 30 °C, secar na horizontal e passar a ferro a temperatura média. (Texto ilustrativo.)</p></details>
      <details><summary>Envios e trocas</summary><p>Na loja real aqui aparecem os prazos, os portes e a política de trocas da marca. <a href="/faq/">Ver perguntas frequentes</a>.</p></details>
    </div>
  </div>
</section>
<section class="sec related"><div class="sec-head"><h2 class="h2">Combina com</h2></div><div class="rail" id="related"></div></section>'''
page('/produto/',f"{p0['name']} · Solene (demonstração)",'Página de produto com galeria, tamanhos e carrinho de demonstração. Demonstração conceptual da MJ design.',prod,'/loja/')

# LOOKBOOK
LB=[('hero','01','Rua caiada','Blazer e calça de linho areia, t-shirt branca.',['blazer-linho'],1920,1080,[960,1920]),
    ('look1','02','Parede de areia','Vestido de cetim oliva e sandálias de tiras.',['vestido-cetim','sandalias-tiras'],864,1152,[600,864]),
    ('look2','03','Degraus do mar','Polo de malha ecru e calça cinza clara.',['polo-malha'],864,1152,[600,864]),
    ('look3','04','Pátio da oliveira','Camisa de popelina, calça de pregas e tote em pele.',['camisa-popelina','calca-pregas','tote-pele'],864,1152,[600,864])]
slides=''.join(f'''<figure class="lk"><div class="lk-img">{im(n,t+': '+d,ws,'(min-width:900px) 40vw, 100vw',w,h)}</div><figcaption><span class="lk-n">{num}</span><span class="lk-t">{t}</span><span class="lk-d">{d}</span><span class="lk-shop">{' · '.join(f'<a href="/produto/?p={i}">{byid[i]["name"]}</a>' for i in ids)}</span></figcaption></figure>''' for n,num,t,d,ids,w,h,ws in LB)
look=f'''<section class="page-hero"><p class="eyebrow">Lookbook · Verão</p><h1 class="h1">Luz de <em>fim de tarde</em></h1><p class="lead">Quatro imagens, quatro formas de usar a coleção. Toca nos nomes para ver cada peça.</p></section>
<section class="hs" id="hs"><div class="hs-track" id="hs-track">{slides}<div class="lk lk-end"><p class="h2">Gostaste?</p><a class="btn btn-dark" href="/loja/">Ver a coleção</a></div></div></section>'''
page('/lookbook/','Lookbook · Solene (demonstração)','Lookbook com scroll horizontal animado. Demonstração conceptual da MJ design.',look,'/lookbook/',ANIM)

# SOBRE
sobre=f'''<section class="page-hero"><p class="eyebrow">Sobre</p><h1 class="h1">Uma loja pequena,<br><em>com tempo</em>.</h1></section>
<section class="sec about"><div class="about-img" data-parallax>{im('loja','Interior de uma loja minimalista com arara de madeira, peças de linho, banco de travertino e janela em arco',[700,1152],'(min-width:900px) 50vw, 100vw',1152,864)}</div>
<div class="about-txt"><p class="st" data-scrub>A Solene é uma marca imaginada para esta demonstração: uma loja de bairro com coleção própria, poucas peças e muita atenção ao tecido.</p><p>No site real, esta página conta a história verdadeira da tua marca: quem a criou, onde se fazem as peças e o que a torna diferente. Sem números inventados, só o que é real.</p></div></section>
<section class="sec values"><div><span>01</span><h3>Tecidos naturais</h3><p>Linho, algodão, lã e pele, escolhidos pelo toque e pela duração.</p></div><div><span>02</span><h3>Pequenas séries</h3><p>Produção curta para evitar excessos e saldos sem fim.</p></div><div><span>03</span><h3>Feito para durar</h3><p>Cortes simples que se usam muitos anos, não uma estação.</p></div></section>'''
page('/sobre/','Sobre · Solene (demonstração)','A história de uma marca de roupa fictícia. Demonstração conceptual da MJ design.',sobre,'/sobre/',ANIM)

# FAQ
FAQ=[('Quanto tempo demora a entrega?','Na loja real, aqui indicas os teus prazos (por exemplo, para Portugal continental e ilhas). Nesta demonstração nenhum envio é feito.'),
     ('Posso trocar ou devolver uma peça?','Sim, numa loja real a lei portuguesa dá 14 dias para devolver compras online. A política de trocas da tua marca fica explicada aqui, passo a passo.'),
     ('Como escolho o tamanho?','Cada produto tem uma nota sobre o corte. Numa loja real também acrescentamos uma tabela de medidas por peça.'),
     ('Que formas de pagamento aceitam?','A loja real pode aceitar MB WAY, Multibanco, cartão ou PayPal, conforme o serviço de pagamentos escolhido. Esta demonstração não aceita pagamentos.'),
     ('Os dados que deixo no site estão seguros?','Num site real usamos ligação segura (HTTPS) e só pedimos os dados necessários para a encomenda, de acordo com o RGPD.'),
     ('Esta loja existe?','Não. A Solene é uma loja fictícia criada pela MJ design para mostrar como pode ser uma loja online do plano Premium.')]
faq=f'''<section class="page-hero"><p class="eyebrow">Ajuda</p><h1 class="h1">Perguntas <em>frequentes</em></h1><p class="lead">Respostas de exemplo: numa loja real, cada uma descreve as regras da tua marca.</p></section>
<section class="faq">{''.join(f'<details class="fq"><summary>{q}</summary><p>{a}</p></details>' for q,a in FAQ)}</section>'''
page('/faq/','Perguntas frequentes · Solene (demonstração)','Perguntas frequentes sobre envios, trocas, tamanhos e pagamentos. Demonstração conceptual da MJ design.',faq,'/faq/')

# CONTACTOS
cont=f'''<section class="page-hero"><p class="eyebrow">Contactos</p><h1 class="h1">Fala <em>connosco</em></h1></section>
<section class="contact">
<form class="form" id="cform" novalidate>
  <p class="demo-note" role="note"><b>Formulário de demonstração.</b> Valida os campos mas não envia mensagens.</p>
  <div class="field"><label for="c-nome">Nome *</label><input id="c-nome" autocomplete="name" required><p class="err" id="ce-nome"></p></div>
  <div class="field"><label for="c-email">Email *</label><input id="c-email" type="email" autocomplete="email" required><p class="err" id="ce-email"></p></div>
  <div class="field"><label for="c-ass">Assunto</label><select id="c-ass"><option>Dúvida sobre uma peça</option><option>Encomenda</option><option>Trocas e devoluções</option><option>Outro</option></select></div>
  <div class="field"><label for="c-msg">Mensagem *</label><textarea id="c-msg" rows="5" required></textarea><p class="err" id="ce-msg"></p></div>
  <button class="btn btn-dark btn-full" type="submit">Enviar mensagem</button>
  <div class="result" id="cres" role="status" aria-live="polite" tabindex="-1"></div>
</form>
<div class="c-info"><h2 class="h3">Loja física</h2><p>No site real: morada, horário e mapa da tua loja. A Solene é fictícia e não tem morada nem telefone.</p><h2 class="h3">WhatsApp</h2><p>Este botão fala com a MJ design, que criou esta demonstração.</p><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WAICON}<span>Falar com a MJ design</span></a></div>
</section>'''
page('/contactos/','Contactos · Solene (demonstração)','Formulário de contacto de demonstração. Demonstração conceptual da MJ design.',cont,'/contactos/')

# CARRINHO
cart='''<section class="page-hero"><p class="eyebrow">Saco de compras</p><h1 class="h1">O teu <em>saco</em></h1></section>
<section class="cartpage"><div id="cp-items" class="cp-items"></div>
<aside class="cp-sum"><p class="cart-sum"><span>Subtotal</span><b id="cp-sub">0 €</b></p><p class="cart-sum"><span>Envio</span><span>Calculado no checkout real</span></p><button type="button" class="btn btn-dark btn-full" id="checkout">Finalizar compra</button><div class="result" id="cp-res" role="status" aria-live="polite" tabindex="-1"></div><p class="cart-note">Carrinho de demonstração. Nenhum pagamento é pedido e nada é comprado.</p></aside></section>'''
page('/carrinho/','Saco de compras · Solene (demonstração)','Carrinho de compras de demonstração. Demonstração conceptual da MJ design.',cart,'')

page('/404-tmp/','Página não encontrada · Solene (demonstração)','Página não encontrada.','<section class="page-hero"><p class="eyebrow">Erro 404</p><h1 class="h1">Esta página <em>não existe</em>.</h1><p><a class="btn btn-dark" href="/loja/">Ir para a loja</a></p></section>')
os.replace(OUT+'/404-tmp/index.html',OUT+'/404.html'); os.rmdir(OUT+'/404-tmp')
print('ok')
