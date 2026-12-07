# Sites

Portefólio de websites em HTML, CSS e JavaScript (vanilla). A Torre Alva e a Casa Viva incluem cenas 3D com Three.js, já empacotado no próprio site (sem CDN).

Todas as ligações abaixo foram verificadas a 7 de Dezembro de 2026 e responderam HTTP 200.

**Nota:** as demonstrações usam dados fictícios, salvo a Lezíria Burger, que é uma proposta de site (não é o site oficial do restaurante). Os nomes de negócio nos demos não representam clientes reais.

| Site | O que é | Plano / tecnologia | Ligação | Captura |
| --- | --- | --- | --- | --- |
| [MJ design](mjdesign/) | Site da marca: websites para negócios em Torres Vedras. Este é o site que está no ar. | HTML, CSS, JS (GSAP, Lenis) | [mjdesign-site.pages.dev](https://mjdesign-site.pages.dev/) | ![MJ design](mjdesign/screenshot.jpg) |
| [MJ design · redesign](mjdesign-redesign/) | Redesign do site da marca (pré-visualização, ainda não substitui o site em produção). Portefólio, planos, FAQ e formulário. | HTML, CSS, JS (GSAP, Lenis). Script de build em `scripts/build.mjs`. | [redesign.mjdesign-site.pages.dev](https://redesign.mjdesign-site.pages.dev/) | ![Redesign MJ design](mjdesign-redesign/screenshot.jpg) |
| [Barbearia Lâmina](barbearia-lamina/) | Demonstração conceptual de uma barbearia. | Plano **Starter** (249 €). HTML, CSS, JS. | [barbearia-lamina-demo.pages.dev](https://barbearia-lamina-demo.pages.dev/) | ![Barbearia Lâmina](barbearia-lamina/screenshot.jpg) |
| [Nácar Nail Studio](nacar-unhas/) | Demonstração conceptual de um estúdio de unhas, com várias páginas (serviços, galeria, marcação). | Plano **Business** (449 €). HTML, CSS, JS. Gerador em `src/gen_unhas.py`. | [nacar-unhas-demo.pages.dev](https://nacar-unhas-demo.pages.dev/) | ![Nácar Nail Studio](nacar-unhas/screenshot.jpg) |
| [Solene](solene-loja/) | Demonstração conceptual de uma loja de roupa (catálogo, lookbook, produto, carrinho). | Plano **Premium** (749 €). HTML, CSS, JS. Gerador em `src/gen_roupa.py`. | [solene-loja-demo.pages.dev](https://solene-loja-demo.pages.dev/) | ![Solene](solene-loja/screenshot.jpg) |
| [Torre Alva](torre-alva/) | Demonstração conceptual de um edifício residencial: a torre reage ao rato por piso e, ao entrar num apartamento, há uma maquete 3D e um passeio em primeira pessoa. | HTML, CSS, JS + **Three.js**. Fonte do 3D em `src/tour3d.src.js`. | [torre-alva-demo.pages.dev](https://torre-alva-demo.pages.dev/) | ![Torre Alva](torre-alva/screenshot.jpg) |
| [Casa Viva](casa-viva/) | Demonstração conceptual de imobiliária: casa 3D interactiva («Casa da Encosta»), com visita às divisões. | HTML, CSS, JS + **Three.js**. Fonte em `src/app.js` e `src/tex.js`. | [casa-viva-demo.pages.dev](https://casa-viva-demo.pages.dev/) | ![Casa Viva](casa-viva/screenshot.jpg) |
| [A Courela](courela/) | Demonstração conceptual de uma hamburgueria da lezíria, em Torres Vedras. Fotografias geradas por IA; morada, Instagram e WhatsApp fictícios. | HTML, CSS, JS. | [courela-demo.pages.dev](https://courela-demo.pages.dev/) | ![A Courela](courela/screenshot.jpg) |
| [Atelier Pétala](atelier-petala/) | Demonstração conceptual de um atelier de flores (Lisboa), com scroll imersivo. Fotografias de Unsplash e Pexels. | HTML, CSS, JS (GSAP, Lenis). Fonte em `src/app.src.js`. | [atelier-petala-demo.pages.dev](https://atelier-petala-demo.pages.dev/) | ![Atelier Pétala](atelier-petala/screenshot.jpg) |
| [Lezíria Burger](leziria-burger/) | **Proposta de site / demonstração conceptual** para um restaurante real de Torres Vedras. **Não é o site oficial.** Menu, preços e fotos a partir de páginas públicas; ver `fontes.md`. | HTML, CSS, JS. | [leziria-burger-demo.pages.dev](https://leziria-burger-demo.pages.dev/) | ![Lezíria Burger](leziria-burger/screenshot.jpg) |

## Como abrir cada site

Dentro da pasta do site:

```bash
python3 -m http.server 8765
```

Abre http://127.0.0.1:8765/. Alguns efeitos (3D, scroll) precisam deste servidor local.
