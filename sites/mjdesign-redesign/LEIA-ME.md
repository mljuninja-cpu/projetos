# MJ design · site (redesign 2026-12)

Site estático em HTML, CSS e JavaScript sem frameworks (GSAP + ScrollTrigger + Lenis já incluídos em js/vendor).

## Estrutura
- index.html — página principal (secções: hero, marca, portefólio, serviços, porquê, processo, sobre, contacto)
- css/styles.css — sistema visual (tons .ta/.tb, tema claro/escuro em html[data-theme])
- js/projects.js — DADOS DO PORTEFÓLIO (acrescentar projetos aqui)
- js/app.js — comportamento (menu, tema, filtros, modal, formulário, animações). No topo: CONFIG.FORM_ENDPOINT
- js/legal.js — tema nas páginas legais
- privacidade/, termos/, 404.html, robots.txt, sitemap.xml, site.webmanifest, _headers
- img/projetos/ — capturas dos demos (desktop 800/1600 px e telemóvel)
- fonts/ — Space Grotesk e Inter (variáveis, subconjunto latino, licença SIL OFL)

## Acrescentar um projeto
1. Põe as capturas em img/projetos/ (nome-d0-800.webp, nome-d0-1600.webp, ..., nome-m0.webp).
2. Acrescenta um bloco em js/projects.js.
3. Corre `node scripts/build.mjs preview` (gera os cartões e os filtros no index.html e a pasta para publicar).
   Os filtros só mostram categorias com projetos.

## Ativar o envio do formulário por email (Formspree)
1. Cria conta em https://formspree.io e um formulário novo com o teu email.
2. Copia o endpoint (ex.: https://formspree.io/f/abcdwxyz).
3. Em js/app.js, CONFIG.FORM_ENDPOINT = 'https://formspree.io/f/abcdwxyz'.
4. Faz um envio de teste e confirma o email do Formspree.
Enquanto estiver vazio, o formulário valida tudo e oferece enviar o pedido pelo WhatsApp (nada é simulado).

## Testar localmente
Nesta pasta: `python3 -m http.server 8765` e abrir http://127.0.0.1:8765/

## Publicar
O comando `node scripts/build.mjs preview` (ou `producao`) actualiza o `index.html` e copia o site para `../mjdesign-redesign-publicar/<alvo>/`.
- Pré-visualização (noindex): alvo `preview` → https://redesign.mjdesign-site.pages.dev
- Produção: alvo `producao`, só depois de aprovado.
