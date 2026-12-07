import os
from pathlib import Path
OUT=str(Path(__file__).resolve().parents[1])
WA='https://wa.me/351924315494?text='+'Ol%C3%A1!%20Vi%20a%20demo%20do%20N%C3%A1car%20Nail%20Studio%20(plano%20Business)%20e%20quero%20um%20site%20assim.'
WAICON='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"/></svg>'
NAV=[('/', 'Início'),('/servicos/','Serviços e preços'),('/galeria/','Galeria'),('/sobre/','Sobre'),('/marcacao/','Marcação')]
def img(n,alt,ws,big,sizes,cls='',lazy=True,w=None,h=None):
    ss=', '.join(f'/img/{n}-{x}.webp {x}w' for x in ws)
    return f'<img{(" class=%s"%cls) if cls else ""} src="/img/{n}-{ws[0]}.webp" srcset="{ss}" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}"{" loading=\"lazy\"" if lazy else " fetchpriority=\"high\""} decoding="async">'
def page(path,title,desc,body,active,preload=''):
    nav=''.join(f'<a href="{h}"{" aria-current=\"page\"" if h==active else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#f6f0ea">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="/img/studio-960.webp">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23f6f0ea'/%3E%3Cellipse cx='32' cy='30' rx='11' ry='16' fill='%23b77f86'/%3E%3C/svg%3E">
<link rel="preload" href="/fonts/italiana-normal.woff2" as="font" type="font/woff2" crossorigin>
{preload}<link rel="stylesheet" href="/style.css?v=1">
</head>
<body>
<a class="skip" href="#conteudo">Saltar para o conteúdo</a>
<div class="demo-bar" role="note"><span><b>Demonstração conceptual — MJ Design</b><span class="hide-s"> · Negócio fictício · Exemplo do plano Business</span></span><a href="https://mjdesign-site.pages.dev/" rel="noopener">Ver a MJ design</a></div>
<header class="hdr">
  <a class="logo" href="/" aria-label="Nácar Nail Studio, início"><span class="logo-n">Nácar</span><span class="logo-s">nail studio</span></a>
  <nav class="nav" id="nav" aria-label="Principal">{nav}</nav>
  <a class="btn btn-dark btn-s hdr-cta" href="/marcacao/">Marcar</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menu"><span></span><span></span></button>
</header>
<main id="conteudo">
{body}
</main>
<footer class="ftr">
  <div class="ftr-top">
    <p class="ftr-logo">Nácar<span>nail studio</span></p>
    <nav aria-label="Rodapé">{''.join(f'<a href="{h}">{t}</a>' for h,t in NAV)}</nav>
  </div>
  <p class="ftr-demo">Demonstração conceptual criada pela <a href="https://mjdesign-site.pages.dev/" rel="noopener">MJ design</a> para mostrar o plano Business: até cinco páginas, formulário de marcação, WhatsApp e animações suaves. O estúdio, os preços e os horários são fictícios; as imagens foram geradas por IA.</p>
</footer>
<a class="wa-float" href="{WA}" target="_blank" rel="noopener" aria-label="WhatsApp da MJ design (demonstração)">{WAICON}</a>
<script src="/app.js?v=1" defer></script>
</body>
</html>'''
    d=os.path.join(OUT,path.strip('/')); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'index.html'),'w').write(html)

def cta(t='Pronta para umas unhas que duram?'):
    return f'''<section class="cta r"><p class="kicker">Marcação</p><h2>{t}</h2><p>Escolhe o serviço e o dia que preferes. Confirmamos a hora contigo.</p><div class="btns"><a class="btn btn-dark" href="/marcacao/">Pedir marcação</a><a class="btn btn-line" href="/servicos/">Ver preços</a></div></section>'''

SERV=[('Manicure','manicure',[('Manicure clássica','Limagem, cutículas, hidratação e verniz tradicional.','45 min','15 €'),('Verniz gel','Cor intensa e brilho que dura até três semanas.','60 min','22 €'),('Remoção de gel','Remoção cuidada, sem agredir a unha natural.','20 min','8 €')]),
      ('Extensões','extensoes',[('Extensão em gel','Comprimento e forma à tua escolha, acabamento natural.','120 min','40 €'),('Manutenção','Preenchimento e equilíbrio da extensão.','90 min','30 €'),('Reparação de unha','Por unha, para quando algo corre mal.','10 min','3 €')]),
      ('Nail art','nailart',[('French refinado','Linha fina, clássica ou em cor.','+15 min','+6 €'),('Detalhe minimalista','Linhas, pontos ou um pormenor em dourado.','+10 min','+4 €'),('Chrome / pérola','Efeito espelhado ou nacarado.','+10 min','+5 €')]),
      ('Pés','pes',[('Pedicure spa','Esfoliação, hidratação e massagem.','60 min','25 €'),('Verniz gel nos pés','Cor que aguenta o verão inteiro.','45 min','20 €')])]

# HOME
home=f'''<section class="hero">
  <div class="hero-txt">
    <p class="kicker r">Nail studio · por marcação</p>
    <h1 class="r">Unhas que<br><em>contam</em> a tua<br>história.</h1>
    <p class="lead r">Manicure, gel e nail art feitos com calma, num espaço pensado para seres bem tratada. Do nude perfeito ao detalhe que ninguém esquece.</p>
    <div class="btns r"><a class="btn btn-dark" href="/marcacao/">Pedir marcação</a><a class="btn btn-line" href="/galeria/">Ver galeria</a></div>
  </div>
  <div class="hero-art">
    <div class="arch a1">{img('nude','Mão com unhas amendoadas em gel nude e um anel dourado fino sobre seda',[600,864],864,'(min-width:900px) 30vw, 60vw',lazy=False,w=864,h=1152)}</div>
    <div class="arch a2">{img('french','Unhas compridas com francesinha branca fina e pequenas pérolas',[600,1024],1024,'(min-width:900px) 20vw, 40vw',w=1024,h=1024)}</div>
    <p class="hero-tag"><em>Nácar</em> — o brilho suave do interior da concha.</p>
  </div>
</section>
<section class="marquee" aria-hidden="true"><div><span>Manicure</span><i></i><span>Verniz gel</span><i></i><span>Extensões</span><i></i><span>Nail art</span><i></i><span>Pedicure spa</span><i></i><span>Manicure</span><i></i><span>Verniz gel</span><i></i><span>Extensões</span><i></i><span>Nail art</span><i></i><span>Pedicure spa</span><i></i></div></section>
<section class="sec intro">
  <div class="intro-img r">{img('studio','Estúdio de unhas em tons creme e rosa com mesa curva branca, espelho em arco e prateleiras de vernizes',[960,1920],1920,'(min-width:900px) 55vw, 100vw',w=1920,h=1080)}</div>
  <div class="intro-txt r"><p class="kicker">O estúdio</p><h2>Um momento só <em>teu</em>.</h2><p>Luz natural, cadeiras confortáveis e tempo para fazer bem. Cada marcação tem o seu espaço, sem pressas entre clientes.</p><a class="link" href="/sobre/">Conhecer o estúdio</a></div>
</section>
<section class="sec svc-preview">
  <div class="sec-head r"><p class="kicker">Serviços</p><h2>Escolhe o teu <em>ritual</em></h2></div>
  <div class="cards">
    <a class="card r" href="/servicos/#manicure"><span class="card-n">01</span><h3>Manicure &amp; gel</h3><p>Do clássico ao gel que dura semanas.</p><span class="card-p">desde 15 €</span></a>
    <a class="card r" href="/servicos/#extensoes"><span class="card-n">02</span><h3>Extensões</h3><p>Forma e comprimento à tua medida.</p><span class="card-p">desde 30 €</span></a>
    <a class="card r" href="/servicos/#nailart"><span class="card-n">03</span><h3>Nail art</h3><p>Detalhes finos, minimalistas e elegantes.</p><span class="card-p">desde 4 €</span></a>
    <a class="card r" href="/servicos/#pes"><span class="card-n">04</span><h3>Pedicure spa</h3><p>Pés cuidados e prontos para sandálias.</p><span class="card-p">desde 20 €</span></a>
  </div>
</section>
<section class="sec gal-preview">
  <div class="sec-head row r"><div><p class="kicker">Galeria</p><h2>Trabalhos <em>recentes</em></h2></div><a class="link" href="/galeria/">Ver galeria completa</a></div>
  <div class="gp-grid">
    <figure class="r">{img('burgundy','Unhas curtas quadradas em gel bordeaux a segurar uma chávena de café',[600,864],864,'(min-width:900px) 30vw, 50vw',w=864,h=1152)}</figure>
    <figure class="r">{img('art','Unhas rosa leitoso com uma linha dourada fina numa unha',[600,1024],1024,'(min-width:900px) 30vw, 50vw',w=1024,h=1024)}</figure>
    <figure class="r">{img('pearl','Unhas ovais com efeito pérola a tocar em ranúnculos brancos',[600,864],864,'(min-width:900px) 30vw, 50vw',w=864,h=1152)}</figure>
  </div>
</section>
{cta()}'''
page('/','Nácar Nail Studio · Demonstração conceptual MJ design','Demonstração conceptual de um website de cinco páginas para um estúdio de unhas, criada pela MJ design para ilustrar o plano Business.',home,'/',preload='<link rel="preload" as="image" href="/img/nude-600.webp" imagesrcset="/img/nude-600.webp 600w, /img/nude-864.webp 864w" imagesizes="(min-width:900px) 30vw, 60vw">\n')

# SERVICOS
blocks=''
for t,anchor,items in SERV:
    rows=''.join(f'<li><div><h3>{n}</h3><p>{d}</p></div><span class="dur">{du}</span><span class="pr">{p}</span></li>' for n,d,du,p in items)
    blocks+=f'<section class="svc-block r" id="{anchor}"><h2>{t}</h2><ul class="svc-list" role="list">{rows}</ul></section>'
serv=f'''<section class="page-hero"><p class="kicker r">Serviços e preços</p><h1 class="r">Tudo o que <em>fazemos</em>,<br>com preço à vista.</h1><p class="lead r">Os tempos são aproximados. Se tiveres dúvidas sobre o serviço certo para ti, pergunta na marcação.</p></section>
<div class="svc-wrap"><nav class="svc-nav r" aria-label="Categorias de serviços">{''.join(f'<a href="#{a}">{t}</a>' for t,a,_ in SERV)}</nav><div>{blocks}<p class="note r">Preços ilustrativos desta demonstração. No site real aparecem os preços do teu estúdio.</p></div></div>
<section class="sec split"><div class="r">{img('bottles','Cinco frascos de verniz em nude, rosa, bordeaux, branco e malva com tampas douradas',[700,1152],1152,'(min-width:900px) 45vw, 100vw',w=1152,h=864)}</div><div class="r"><p class="kicker">Cor</p><h2>Uma carta de cores <em>sempre atual</em>.</h2><p>Dos nudes intemporais aos tons da estação. No estúdio ajudamos-te a escolher o que combina contigo.</p></div></section>
{cta('Já sabes o que queres?')}'''
page('/servicos/','Serviços e preços · Nácar Nail Studio (demonstração)','Manicure, verniz gel, extensões, nail art e pedicure, com preços e duração. Demonstração conceptual da MJ design.',serv,'/servicos/')

# GALERIA
G=[('nude','manicure','Gel nude amendoado','Mão com unhas amendoadas em gel nude sobre seda bege',[600,864],864,1152),
   ('french','nailart','Francesinha com pérolas','Unhas compridas com francesinha branca e pequenas pérolas',[600,1024],1024,1024),
   ('burgundy','manicure','Bordeaux curto','Unhas curtas em gel bordeaux a segurar uma chávena branca',[600,864],864,1152),
   ('art','nailart','Linha dourada','Unhas rosa leitoso com uma linha dourada fina',[600,1024],1024,1024),
   ('pearl','nailart','Efeito pérola','Unhas ovais com efeito pérola sobre ranúnculos brancos',[600,864],864,1152),
   ('bottles','estudio','A carta de cores','Frascos de verniz em tons nude, rosa, bordeaux, branco e malva',[700,1152],1152,864),
   ('detail','estudio','Ferramentas esterilizadas','Ferramentas de manicure em tabuleiro rosa dourado com toalha e copo de água',[700,1152],1152,864),
   ('studio','estudio','O estúdio','Estúdio de unhas em tons creme com mesa curva e vernizes',[960,1920],1920,1080)]
figs=''.join(f'<figure class="g-item r" data-cat="{c}"><button type="button" class="g-open" data-full="/img/{n}-{ws[-1]}.webp" data-cap="{cap}" aria-label="Ampliar: {cap}">{img(n,alt,ws,0,"(min-width:900px) 30vw, 50vw",w=w,h=h)}</button><figcaption>{cap}</figcaption></figure>' for n,c,cap,alt,ws,w,h in G)
gal=f'''<section class="page-hero"><p class="kicker r">Galeria</p><h1 class="r">Detalhes que se <em>notam</em>.</h1><p class="lead r">Uma seleção de estilos. Toca numa imagem para a veres em grande.</p></section>
<div class="g-filters r" role="group" aria-label="Filtrar galeria"><button type="button" aria-pressed="true" data-f="todos">Todos</button><button type="button" aria-pressed="false" data-f="manicure">Manicure e gel</button><button type="button" aria-pressed="false" data-f="nailart">Nail art</button><button type="button" aria-pressed="false" data-f="estudio">Estúdio</button></div>
<section class="g-grid" aria-live="polite">{figs}</section>
<p class="note center">Imagens de demonstração geradas por IA. No site real usamos fotografias dos teus trabalhos.</p>
<dialog class="lb" id="lb" aria-label="Imagem ampliada"><button type="button" class="lb-x" aria-label="Fechar">×</button><img alt="" id="lb-img"><p id="lb-cap"></p></dialog>
{cta()}'''
page('/galeria/','Galeria · Nácar Nail Studio (demonstração)','Galeria de estilos de manicure, gel e nail art. Demonstração conceptual da MJ design.',gal,'/galeria/')

# SOBRE
sobre=f'''<section class="page-hero"><p class="kicker r">Sobre</p><h1 class="r">Feito com <em>calma</em>,<br>pensado ao pormenor.</h1></section>
<section class="sec split"><div class="r">{img('detail','Ferramentas de manicure em tabuleiro rosa dourado, toalha creme e um copo de água com limão',[700,1152],1152,'(min-width:900px) 45vw, 100vw',w=1152,h=864)}</div><div class="r"><p class="kicker">A nossa forma de trabalhar</p><h2>Unhas bonitas começam por <em>unhas saudáveis</em>.</h2><p>Preparamos a unha natural com cuidado antes de qualquer cor. Usamos ferramentas esterilizadas e materiais próprios para cada serviço, e explicamos-te como manter o resultado em casa.</p></div></section>
<section class="sec values"><div class="sec-head r"><p class="kicker">O que nos guia</p><h2>Três <em>promessas</em> simples</h2></div><div class="cards three">
<div class="card r"><span class="card-n">01</span><h3>Higiene</h3><p>Ferramentas esterilizadas e material descartável sempre que possível.</p></div>
<div class="card r"><span class="card-n">02</span><h3>Tempo</h3><p>Marcações espaçadas, para que nunca te sintas apressada.</p></div>
<div class="card r"><span class="card-n">03</span><h3>Honestidade</h3><p>Dizemos-te o que resulta melhor nas tuas unhas, mesmo que seja o serviço mais simples.</p></div></div></section>
<section class="sec visit r"><div><p class="kicker">Visita</p><h2>Onde estamos</h2><p>No site real aqui aparecem a morada, o mapa e o estacionamento mais próximo. Este estúdio é fictício: não tem morada nem telefone.</p></div><dl class="hours"><div><dt>Segunda a sexta</dt><dd>10h00 – 20h00</dd></div><div><dt>Sábado</dt><dd>10h00 – 16h00</dd></div><div><dt>Domingo</dt><dd>Encerrado</dd></div><p class="small">Horário ilustrativo.</p></dl></section>
{cta()}'''
page('/sobre/','Sobre · Nácar Nail Studio (demonstração)','A forma de trabalhar do estúdio: higiene, tempo e honestidade. Demonstração conceptual da MJ design.',sobre,'/sobre/')

# MARCACAO
opts=''.join(f'<option>{n}</option>' for _,_,it in SERV for n,_,_,_ in it)
marc=f'''<section class="page-hero"><p class="kicker r">Marcação</p><h1 class="r">Reserva o teu <em>momento</em>.</h1><p class="lead r">Envia o pedido e confirmamos a hora contigo. Também podes falar connosco pelo WhatsApp.</p></section>
<section class="book">
<form class="form r" id="book" novalidate>
  <div class="demo-note" role="note"><b>Formulário de demonstração.</b> Funciona e valida os campos, mas não envia nada. No site real, os pedidos chegam ao email ou ao WhatsApp do estúdio.</div>
  <div class="f2">
    <div class="field"><label for="f-nome">Nome *</label><input id="f-nome" name="nome" autocomplete="name" required><p class="err" id="e-nome"></p></div>
    <div class="field"><label for="f-tel">Telemóvel *</label><input id="f-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="9xx xxx xxx" required><p class="err" id="e-tel"></p></div>
  </div>
  <div class="field"><label for="f-email">Email <span class="opt">(opcional)</span></label><input id="f-email" name="email" type="email" autocomplete="email"><p class="err" id="e-email"></p></div>
  <div class="field"><label for="f-serv">Serviço *</label><select id="f-serv" name="servico" required><option value="">Escolhe um serviço</option>{opts}</select><p class="err" id="e-serv"></p></div>
  <div class="f2">
    <div class="field"><label for="f-data">Dia preferido *</label><input id="f-data" name="data" type="date" required><p class="err" id="e-data"></p></div>
    <fieldset class="field"><legend>Período *</legend><div class="chips"><label><input type="radio" name="periodo" value="Manhã" required><span>Manhã</span></label><label><input type="radio" name="periodo" value="Tarde"><span>Tarde</span></label><label><input type="radio" name="periodo" value="Fim do dia"><span>Fim do dia</span></label></div><p class="err" id="e-periodo"></p></fieldset>
  </div>
  <div class="field"><label for="f-msg">Notas <span class="opt">(opcional)</span></label><textarea id="f-msg" name="notas" rows="4" placeholder="Ex.: quero remover o gel antigo, tenho uma referência de cor…"></textarea></div>
  <label class="check"><input type="checkbox" id="f-ok" required><span>Aceito que os meus dados sejam usados para responder a este pedido.</span></label><p class="err" id="e-ok"></p>
  <button class="btn btn-dark btn-full" type="submit">Pedir marcação</button>
  <div class="result" id="result" role="status" aria-live="polite" tabindex="-1"></div>
</form>
<aside class="book-side r">
  <h2>Preferes falar já?</h2><p>No site real este botão abre o WhatsApp do estúdio com a mensagem pronta.</p>
  <a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WAICON}<span>Falar com a MJ design</span></a>
  <p class="small">Demonstração: este botão fala com a MJ design, não com um estúdio.</p>
  {img('pearl','Unhas com efeito pérola sobre ranúnculos brancos',[600,864],864,'(min-width:900px) 30vw, 90vw',w=864,h=1152)}
</aside>
</section>'''
page('/marcacao/','Marcação · Nácar Nail Studio (demonstração)','Formulário de pedido de marcação com validação. Demonstração conceptual da MJ design.',marc,'/marcacao/')

# 404
page('/404-tmp/','Página não encontrada · Nácar (demonstração)','Página não encontrada.','<section class="page-hero"><p class="kicker">Erro 404</p><h1>Esta página <em>não existe</em>.</h1><div class="btns"><a class="btn btn-dark" href="/">Voltar ao início</a></div></section>','')
os.replace(OUT+'/404-tmp/index.html',OUT+'/404.html'); os.rmdir(OUT+'/404-tmp')
print('ok')
