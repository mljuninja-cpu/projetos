# Fontes dos dados e fotos — demo Lezíria Burger

Proposta de site criada por MJ design. Não é o site oficial. Recolhido a 05-12-2026 só de páginas públicas, sem login.
Nenhuma foto foi gerada por IA. Melhorias nas fotos: ampliação (Real-ESRGAN x4 em ONNX, misturada 70/30 com ampliação clássica Lanczos), contraste +4 %, nitidez; sem retoques ao conteúdo da comida.

## Dados

| Dado | Valor no site | Fonte | Estado |
|---|---|---|---|
| Menu, descrições e preços | todos os pratos, entradas, batatas, sobremesa, bebidas | https://pedir.delivery/leziriaburger (site de pedidos do próprio restaurante, lido a 05-12-2026) | Real. No Uber Eats os preços são mais altos (ex.: Smash Kids 9,95 € vs 7,95 €) → o site usa os do site de pedidos e avisa |
| Menus (hambúrguer + batata + bebida) | só mencionado, sem preços | pedir.delivery | Preços incoerentes na fonte (ex.: "15.90 € 15.95 €") → deixados de fora |
| Telefone | 911 015 526 (+351 911 015 526) | restaurantes.com.pt/f/leziria-burger-21155, os-melhores-restaurantes.pt/leziria-burger-7883.html, negocios-tvedras.pt/empresa/3976 | Vários diretórios coincidem; a confirmar com o restaurante |
| Morada | Rua Ana Maria Bastos 5, Loja 19, 2560-306 Torres Vedras | Uber Eats (https://www.ubereats.com/pt/store/leziria-burger/cyUGSazYX7ikE7T9gELs5Q) e registo de empresa (negocios-tvedras.pt/empresa/3976, Lezíria Pub & Burguer Unipessoal Lda) | **A CONFIRMAR**: restaurantes.com.pt, os-melhores-restaurantes.pt, pt.mapich.com indicam "R. Joaquim dos Santos Vaquinhas, 2560-306" |
| Horário | todos os dias 12:00–15:00 e 19:00–23:00 | restaurantes.com.pt, os-melhores-restaurantes.pt | **A CONFIRMAR**: Uber Eats mostra 19:00–22:45 (entregas); um diretório (mymenuweb) diverge à segunda e domingo |
| "Aberto agora" | calculado no browser com este horário (hora de Lisboa) | idem | depende do horário acima |
| Avaliação Uber Eats | 4,7 · 500+ | página Uber Eats acima | Real |
| Avaliação Google | 4,5 · 237 avaliações; 10–15 € por pessoa | os-melhores-restaurantes.pt, restaurantes.com.pt (dados derivados do Google) | Indireto; a confirmar |
| Mr. Crispy "o mais vendido" | etiqueta no menu | pedir.delivery (nome do produto: "Mr. Crispy (o mais vendido)") | Real |
| "Pronto para ser servido" | título de secção | publicação do Instagram DbVfYbtAeF0 (28-07-2026) | Real (frase deles) |
| Natal em grupo: 10 pessoas no mínimo = 10 % de desconto; reservar | secção Natal | Instagram DgJEmydgYFB (24-11-2026), legenda "Traga a família, amigos ou colegas e celebre o Natal connosco! Faça já a sua reserva!" e cartaz | Real |
| **Menu Estudante 9,5 €** | cartão destacado, sem composição | **Só indicado por Mauro no briefing. Não encontrado em nenhuma fonte pública (pedir.delivery, Uber Eats, Instagram embed, diretórios)** | **A CONFIRMAR** (preço, composição, condições, dias) |
| Promoção "Mr Crispy 13,90 €" (Mr Crispy + batata + bebida, seg–qui ao jantar) | NÃO incluída no site | Instagram DfApf7BATLo (27-10-2026) | Pode estar caducada; deixada de fora |
| Instagram | https://www.instagram.com/leziriaburger/ | abre sem login ("A casa dos amantes de hambúrguer 🍔😄") | Real |
| Facebook | https://www.facebook.com/224282012212407 | página pública (pedem login para ver conteúdo; link da página) | Real, não verificado o conteúdo |
| Uber Eats | URL acima | idem | Real |
| Glovo | https://glovoapp.com/pt/pt/torres-vedras/stores/leziria-burger-trv | resultado de pesquisa; não aberto (anti-bot) | A confirmar |
| Pedir direto | https://pedir.delivery/leziriaburger | site de pedidos do restaurante | Real |
| Mapa | pesquisa Google Maps "Lezíria Burger Torres Vedras" (sem coordenadas) | — | Evita fixar morada errada |
| Restaurant Guru | não encontrado (a página prevista deu 404) | — | Não usado |
| Texto de apoio (pão brioche, blends 50/140 g, molhos caseiros) | hero e secções | descrições em pedir.delivery | Real |

## Fotos

| Ficheiro no site | Origem | Tratamento |
|---|---|---|
| img/hero.webp, hero-m.webp, og.jpg | Foto de capa do Uber Eats (og:image da página da loja, tb-static.uber.com/prod/image-proc/processed_images/f5613c9e…/c9252e6c….jpeg, 2880×2304). Sem texto por cima | reduzida para 1600/900 px, contraste +5 %, cor +5 %, nitidez; og.jpg = recorte 1200×630 |
| img/pronto.webp | Foto da publicação Instagram DbVfYbtAeF0 ("Pronto para ser servido", 1080×1350), recortada abaixo do letreiro promocional e acima do logótipo | recorte 1080×778, contraste +4 % |
| img/menu/*.webp (25 fotos: Mr. Crispy, Burger Crispy, Burger Gorgonzola, Double Egg Bacon, Smash Kids/Clássico/Crispy/Egg/Triplo Bacon, Cheese Burger, Cheese Bacon, X-Tudo, Double Cheese, Frango Salada, Frango Crispy, Veggie Especial, Vegan Tasty, Veggie Lezíria, Bolinha de queijo, Croquetes, Piscina de Cheddar, Batata Clássica, Batata Doce, Batata com Cheddar e Bacon, Brownie) | Fotos de produto do próprio restaurante em pedir.delivery (imagens.multipedidos.com.br/v/240/products/…/thumb_….webp). Só existem a 200 px; o original dá 403 e não foi contornado | Real-ESRGAN x4 + mistura, saída 440×440 |
| img/logo-light.webp, logo-yellow.webp, favicon.png, apple-touch-icon.png | Imagem de perfil do Instagram @leziriaburger (logótipo, 150×150) | ampliada com Real-ESRGAN, preto → transparência, recolorida (creme / amarelo da marca) |

Não usadas: cartazes do Instagram (gelados Fini, recrutamento, promoção Mr Crispy, "encerrados", Natal — têm texto/gráficos promocionais; o cartaz de Natal tem um hambúrguer que parece gerado por IA); fotos do Facebook e do Google Maps (exigem login/JS ou bloqueiam); fotos de bebidas e vinhos (produtos de terceiros).
