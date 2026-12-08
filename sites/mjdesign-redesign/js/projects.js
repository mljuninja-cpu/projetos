/* MJ design · Portefólio
   Para acrescentar um projeto: copia um bloco, muda os campos e põe as imagens em /img/projetos/.
   - category: tem de existir em PROJECT_CATEGORIES (os filtros sem projetos não aparecem).
   - concept: true = demonstração com dados fictícios (aparece a etiqueta "Conceito").
   - featured: true = projeto principal (um por plano); false = aparece em "Outros conceitos".
   - plan: plano que o projeto ilustra (Starter, Business, Premium).
   - images.desktop: capturas 16:10 em dois tamanhos (-800 e -1600). images.mobile: capturas 390×844 do telemóvel. */
window.PROJECT_CATEGORIES = {
  empresarial: 'Websites empresariais',
  restauracao: 'Restauração',
  ecommerce: 'E-commerce',
  landing: 'Landing pages'
};

window.PROJECTS = [
  {
    slug: 'barbearia-lamina',
    name: 'Barbearia Lâmina',
    business: 'Barbearia',
    category: 'empresarial',
    plan: 'Starter',
    featured: true,
    concept: true,
    url: 'https://barbearia-lamina-demo.pages.dev/',
    domain: 'barbearia-lamina-demo.pages.dev',
    summary: 'Um website de uma página, escuro e dourado, com serviços, preços, horário e marcação direta pelo WhatsApp.',
    description: 'Conceito que mostra o que inclui o plano Starter: uma única página, pensada primeiro para o telemóvel, com apresentação, serviços e preços, horário e contactos. O botão de WhatsApp está sempre à mão para o cliente marcar.',
    features: ['Website de uma página', 'Serviços e preços bem visíveis', 'Botão de WhatsApp sempre à mão', 'Design adaptado ao telemóvel e SEO básico'],
    tech: ['HTML', 'CSS'],
    images: { desktop: ['lamina-d0', 'lamina-d1', 'lamina-d2'], mobile: ['lamina-m0', 'lamina-m1'] },
    alt: 'Website conceito Barbearia Lâmina, uma barbearia fictícia'
  },
  {
    slug: 'nacar-nail-studio',
    name: 'Nácar Nail Studio',
    business: 'Estética de unhas',
    category: 'empresarial',
    plan: 'Business',
    featured: true,
    concept: true,
    url: 'https://nacar-unhas-demo.pages.dev/',
    domain: 'nacar-unhas-demo.pages.dev',
    summary: 'Cinco páginas delicadas, com galeria filtrável, lista de serviços e um formulário de marcação validado.',
    description: 'Conceito que mostra o que inclui o plano Business: até cinco páginas (início, serviços, galeria, sobre e marcação), animações suaves e um formulário de marcação com validação. Na demonstração, o formulário não envia nada.',
    features: ['Cinco páginas', 'Formulário de marcação com validação', 'Galeria com filtros e ampliação', 'Animações suaves e SEO em todas as páginas'],
    tech: ['HTML', 'CSS', 'JavaScript'],
    images: { desktop: ['nacar-d0', 'nacar-d1', 'nacar-d2'], mobile: ['nacar-m0', 'nacar-m1'] },
    alt: 'Website conceito Nácar Nail Studio, um estúdio de unhas fictício'
  },
  {
    slug: 'solene',
    name: 'Solene',
    business: 'Loja de roupa',
    category: 'ecommerce',
    plan: 'Premium',
    featured: true,
    concept: true,
    url: 'https://solene-loja-demo.pages.dev/',
    domain: 'solene-loja-demo.pages.dev',
    summary: 'Uma loja editorial com catálogo filtrável, página de produto, carrinho e lookbook com animações avançadas.',
    description: 'Conceito que mostra o que inclui o plano Premium: oito páginas com design exclusivo, catálogo com filtros, página de produto com tamanhos, carrinho de demonstração, lookbook com scroll horizontal e perguntas frequentes. Nada é vendido: o carrinho é só uma demonstração.',
    features: ['Oito páginas com design exclusivo', 'Catálogo com filtros e página de produto', 'Carrinho de demonstração', 'Animações avançadas com GSAP e Lenis'],
    tech: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Lenis'],
    images: { desktop: ['solene-d0', 'solene-d1', 'solene-d2'], mobile: ['solene-m0', 'solene-m1'] },
    alt: 'Website conceito Solene, uma loja de roupa fictícia'
  },
  {
    slug: 'atelier-petala',
    name: 'Atelier Pétala',
    business: 'Florista',
    category: 'empresarial',
    concept: true,
    url: 'https://atelier-petala-demo.pages.dev/',
    domain: 'atelier-petala-demo.pages.dev',
    summary: 'Um website editorial para uma florista de bairro, com os ramos à vista e a encomenda a um toque do WhatsApp.',
    description: 'Conceito para uma florista que vive do que é fresco. Tipografia elegante, fotografia em grande e uma montra de ramos com preço. O visitante escolhe o ramo e a encomenda segue para o WhatsApp com a mensagem já escrita.',
    features: ['Montra de ramos com preços', 'Encomenda com mensagem pronta no WhatsApp', 'Informação de recolha, entrega e visita', 'Animações suaves ao longo do scroll'],
    tech: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Lenis'],
    images: {
      desktop: ['petala-d0', 'petala-d1', 'petala-d2'],
      mobile: ['petala-m0', 'petala-m1']
    },
    alt: 'Website conceito Atelier Pétala, uma florista fictícia'
  },
  {
    slug: 'a-courela',
    name: 'A Courela',
    business: 'Hamburgueria',
    category: 'restauracao',
    concept: true,
    url: 'https://courela-demo.pages.dev/',
    domain: 'courela-demo.pages.dev',
    summary: 'Ementa com preços, carrinho e pedido enviado por WhatsApp, num ambiente escuro e quente como a grelha.',
    description: 'Conceito para uma hamburgueria local. A ementa abre-se como uma história, do campo à grelha, e o cliente monta o pedido no carrinho. No fim, o pedido completo chega ao restaurante pelo WhatsApp, sem plataformas intermédias.',
    features: ['Ementa com preços e fotografias', 'Carrinho com total atualizado', 'Pedido completo enviado por WhatsApp', 'Horário e localização à mão'],
    tech: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Lenis'],
    images: {
      desktop: ['courela-d0', 'courela-d1', 'courela-d2'],
      mobile: ['courela-m0', 'courela-m1']
    },
    alt: 'Website conceito A Courela, uma hamburgueria fictícia'
  },
  {
    slug: 'casa-viva',
    name: 'Casa Viva',
    business: 'Imobiliária',
    category: 'empresarial',
    concept: true,
    url: 'https://casa-viva-scroll-demo.pages.dev/',
    domain: 'casa-viva-scroll-demo.pages.dev',
    summary: 'A apresentação de um imóvel que se percorre com o scroll, divisão a divisão, até ao pedido de visita.',
    description: 'Conceito para uma imobiliária que quer mostrar cada casa como um lugar e não como uma ficha. A casa revela-se ao longo do scroll, com as divisões, as áreas e as fotografias, e termina num pedido de visita por WhatsApp.',
    features: ['Animação do imóvel ao longo do scroll', 'Divisões com fotografias e áreas', 'Pedido de visita por WhatsApp', 'Experiência adaptada ao telemóvel'],
    tech: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Lenis'],
    images: {
      desktop: ['casa-d0', 'casa-d1', 'casa-d2'],
      mobile: ['casa-m0', 'casa-m1']
    },
    alt: 'Website conceito Casa Viva, uma imobiliária fictícia'
  }
];
