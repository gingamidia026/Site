// "Alguns trabalhos": cada selo ampliado vira uma galeria do trabalho real.
// Fotos e vídeos passam por setas, deslize do dedo, teclado (← →) e miniaturas;
// o site abre de verdade, dentro de um celular desenhado.
// Material de clientes publicado com autorização confirmada por Dominique (25/11 e 30/11/2026).
(() => {
  'use strict';

  const PASTA = 'Imagens/Vitrine%20do%20hero%20-%20interna/';
  const LIMIAR_DESLIZE = 40;   // distância mínima do deslize do dedo (px)
  const LARGURA_SITE = 390;    // o site abre na largura de um celular e é reduzido para caber

  const foto = (arquivo, titulo, alt) => ({ tipo: 'foto', arquivo, titulo, alt });
  const video = (arquivo, titulo, alt) => ({ tipo: 'video', arquivo, capa: arquivo.replace('.mp4', '.webp'), titulo, alt });

  const GALERIAS = {
    fotos: [
      foto('foto-saborizze-lasanha.webp', 'Lasanha', 'Fatia de lasanha gratinada com folhas de manjericão'),
      foto('foto-saborizze-frango.webp', 'Frango com arroz e legumes', 'Coxa de frango assada com arroz amarelo e legumes'),
      foto('foto-saborizze-abobrinha.webp', 'Rolinhos de abobrinha', 'Rolinhos de abobrinha gratinados com molho de tomate'),
      foto('foto-saborizze-macarrao.webp', 'Macarrão ao molho', 'Macarrão ao molho de tomate com queijo ralado e salsinha'),
      foto('foto-saborizze-producao.webp', 'Marmitas na produção', 'Marmita com queijo e salsinha na frente de outras marmitas')
    ],
    reels: [
      video('video-saborizze-molho.mp4', 'Molho sobre o nhoque', 'Concha despejando molho de carne sobre o nhoque na marmita'),
      video('video-saborizze-processo.mp4', 'Do preparo à selagem', 'Vídeo da Saborizze em quatro passos: preparo, forno, ultracongelamento e selagem das marmitas'),
      video('video-saborizze-queijo.mp4', 'Queijo por cima', 'Mão com luva espalhando queijo ralado sobre a marmita')
    ],
    carros: [
      video('video-argo.mp4', 'Fiat Argo Drive 2024', 'Vídeo de anúncio do Fiat Argo Drive 2024 da Nova América Veículos'),
      video('video-kicks.mp4', 'Nissan Kicks 2023', 'Vídeo de anúncio do Nissan Kicks 2023 da Nova América Veículos'),
      video('video-tracker.mp4', 'Chevrolet Tracker Premier', 'Vídeo de anúncio do Chevrolet Tracker Premier da Nova América Veículos'),
      video('video-civic.mp4', 'Honda Civic LXR', 'Vídeo de anúncio do Honda Civic LXR da Nova América Veículos')
    ],
    posts: [
      foto('post-na-feirao.webp', 'Feirão: transferência grátis', 'Publicação da Nova América Veículos: feirão de sexta e sábado com transferência grátis em qualquer carro comprado'),
      foto('post-na-nota-google.webp', 'Nota 5,0 no Google', 'Publicação da Nova América Veículos com a nota 5,0 no Google e a frase "Quem conhece, recomenda"'),
      foto('post-na-como-achar.webp', 'Como achar a loja no Google', 'Publicação da Nova América Veículos com o passo a passo para achar a loja no Google e ler as avaliações'),
      foto('post-na-convite.webp', 'Convite para a visita', 'Publicação da Nova América Veículos convidando para conhecer a loja, com mais de 20 carros esperando'),
      foto('post-na-financie.webp', 'Financie com as melhores condições', 'Publicação da Nova América Veículos sobre financiamento do Nissan Kicks')
    ],
    ginga: [
      video('video-ginga-anuncio-whatsapp.mp4', 'Do anúncio ao WhatsApp', 'Vídeo da Ginga Mídia que mostra em quatro passos como o anúncio leva o cliente ao WhatsApp'),
      video('video-ginga-site.mp4', 'Apresentação do site', 'Vídeo da Ginga Mídia que apresenta o site e o relatório do anúncio')
    ],
    catalogo: [
      foto('catalogo-na-kicks.webp', 'Nissan Kicks', 'Capa do catálogo de WhatsApp da Nova América Veículos: Nissan Kicks'),
      foto('catalogo-na-tracker.webp', 'Chevrolet Tracker Premier', 'Capa do catálogo de WhatsApp da Nova América Veículos: Chevrolet Tracker Premier'),
      foto('catalogo-na-argo.webp', 'Fiat Argo Drive', 'Capa do catálogo de WhatsApp da Nova América Veículos: Fiat Argo Drive'),
      foto('catalogo-na-onix.webp', 'Chevrolet Onix LT 1.4', 'Capa do catálogo de WhatsApp da Nova América Veículos: Chevrolet Onix LT 1.4'),
      foto('catalogo-na-civic.webp', 'Honda Civic', 'Capa do catálogo de WhatsApp da Nova América Veículos: Honda Civic')
    ],
    carrossel: [
      foto('post-ginga-capa.webp', 'O que a Ginga faz diferente', 'Capa do carrossel da Ginga Mídia: o que a Ginga faz diferente com o seu negócio'),
      foto('post-ginga-time.webp', 'Um só time para tudo', 'Lâmina do carrossel da Ginga Mídia: um só time para tudo'),
      foto('post-ginga-proposta.webp', 'Proposta por escrito', 'Lâmina do carrossel da Ginga Mídia: proposta por escrito'),
      foto('post-ginga-etapa.webp', 'Você aprova cada etapa', 'Lâmina do carrossel da Ginga Mídia: você aprova cada etapa'),
      foto('post-ginga-resumo.webp', 'Resumo todo mês', 'Lâmina do carrossel da Ginga Mídia: resumo todo mês'),
      foto('post-ginga-final.webp', 'Vamos conversar?', 'Lâmina final do carrossel da Ginga Mídia: vamos conversar?')
    ],
    site: [
      { tipo: 'site', endereco: 'https://www.advogadasabrina.com.br/', capa: 'site-sabrina-celular.webp', titulo: 'No celular: toque e role o site', alt: 'Site da advogada Sabrina Conrado aberto no celular' },
      foto('site-sabrina.webp', 'No computador', 'Site da advogada Sabrina Conrado no computador')
    ]
  };

  const el = (tag, classe, atributos = {}) => {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    Object.entries(atributos).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  };

  const criarTela = (item) => {
    const tela = el('div', `galeria-tela galeria-tela-${item.tipo}`);
    if (item.tipo === 'foto') {
      tela.append(el('img', '', { src: PASTA + item.arquivo, alt: item.alt, decoding: 'async' }));
    } else if (item.tipo === 'video') {
      const v = el('video', '', { src: PASTA + item.arquivo, poster: PASTA + item.capa, 'aria-label': item.alt, preload: 'metadata', playsinline: '' });
      Object.assign(v, { controls: true, loop: true, muted: true, playsInline: true });
      tela.append(v);
    } else {
      const celular = el('div', 'galeria-celular');
      const quadro = el('iframe', '', { src: item.endereco, title: item.alt, loading: 'lazy', referrerpolicy: 'no-referrer' });
      const capa = el('img', 'galeria-celular-capa', { src: PASTA + item.capa, alt: '' });
      celular.append(capa, quadro);
      quadro.addEventListener('load', () => capa.remove(), { once: true });
      const ajustar = () => {
        const largura = celular.clientWidth;
        if (!largura) return;
        const escala = largura / LARGURA_SITE;
        quadro.style.transform = `scale(${escala})`;
        quadro.style.height = `${celular.clientHeight / escala}px`;
      };
      if ('ResizeObserver' in window) new ResizeObserver(ajustar).observe(celular);
      requestAnimationFrame(ajustar);
      tela.append(celular);
    }
    return tela;
  };

  const montar = (espaco, itens) => {
    const galeria = el('div', 'galeria', { role: 'group', 'aria-roledescription': 'galeria', tabindex: '0' });
    const palco = el('div', 'galeria-palco');
    const anterior = el('button', 'galeria-seta galeria-anterior', { type: 'button', 'aria-label': 'Trabalho anterior' });
    const proximo = el('button', 'galeria-seta galeria-proximo', { type: 'button', 'aria-label': 'Próximo trabalho' });
    anterior.textContent = '‹';
    proximo.textContent = '›';
    const legenda = el('p', 'galeria-legenda', { 'aria-live': 'polite' });
    const miniaturas = el('div', 'galeria-miniaturas');
    let atual = -1;

    const botoes = itens.map((item, i) => {
      const b = el('button', 'galeria-miniatura', { type: 'button', 'aria-label': `Ver ${item.titulo}` });
      b.append(el('img', '', { src: PASTA + (item.capa || item.arquivo), alt: '', loading: 'lazy' }));
      if (item.tipo === 'video') b.classList.add('galeria-miniatura-video');
      b.addEventListener('click', () => mostrar(i));
      miniaturas.append(b);
      return b;
    });

    const mostrar = (i) => {
      const n = (i + itens.length) % itens.length;
      if (n === atual) return;
      atual = n;
      palco.querySelectorAll('video').forEach((v) => v.pause());
      const tela = criarTela(itens[n]);
      palco.replaceChildren(tela);
      const v = tela.querySelector('video');
      if (v && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {});
      legenda.textContent = `${itens[n].titulo} · ${n + 1} de ${itens.length}`;
      botoes.forEach((b, j) => b.setAttribute('aria-current', j === n ? 'true' : 'false'));
    };

    anterior.addEventListener('click', () => mostrar(atual - 1));
    proximo.addEventListener('click', () => mostrar(atual + 1));
    galeria.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(atual - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(atual + 1); }
    });

    // deslize do dedo; não atrapalha os controles do vídeo nem o site aberto
    let inicioX = null;
    palco.addEventListener('pointerdown', (e) => { inicioX = e.pointerType === 'mouse' ? null : e.clientX; });
    palco.addEventListener('pointerup', (e) => {
      if (inicioX === null) return;
      const dx = e.clientX - inicioX;
      inicioX = null;
      if (Math.abs(dx) >= LIMIAR_DESLIZE) mostrar(atual + (dx < 0 ? 1 : -1));
    });

    if (itens.length < 2) { anterior.hidden = true; proximo.hidden = true; miniaturas.hidden = true; }
    const quadro = el('div', 'galeria-quadro');
    quadro.append(palco, anterior, proximo);
    galeria.append(quadro, legenda, miniaturas);
    espaco.replaceWith(galeria);
    mostrar(0);
  };

  // ---------- selos fechados: fotos e vídeos se alternam sozinhos, como na vitrine do topo ----------
  // Vídeo toca mudo e em laço, só com o selo à vista; sem baixar nada antes da vez dele.
  // O primeiro item de cada galeria é a capa que já está no HTML. Menos movimento: fica a capa.
  const rodizios = [];
  document.querySelectorAll('.grade-portfolio .foto-espaco[data-galeria]').forEach((espaco, n) => {
    const itens = GALERIAS[espaco.dataset.galeria];
    if (!itens || itens.length < 2 || itens.some((i) => i.tipo === 'site') || !window.RodizioMidia) return;
    const controle = window.RodizioMidia.rodar(espaco, [{
      tela: espaco,
      atraso: (n % 4) * 350,   // os selos não trocam todos juntos
      itens: itens.map((i) => ({
        tipo: i.tipo,
        arquivo: PASTA + i.arquivo,
        capa: i.capa ? PASTA + i.capa : undefined
      }))
    }], { periodoFoto: 3000, periodoVideo: 5000 });
    if (controle) rodizios.push(controle);
  });

  document.addEventListener('selo:aberto', ({ detail }) => {
    rodizios.forEach((c) => c(true));   // com a janela aberta, os selos de trás ficam parados
    const espaco = detail.copia.querySelector('.foto-espaco[data-galeria]');
    const itens = espaco && GALERIAS[espaco.dataset.galeria];
    if (itens) montar(espaco, itens);
  });

  // ao fechar a janela, para os vídeos e tira os sites
  const janela = document.getElementById('modalSelo');
  if (janela) {
    janela.addEventListener('close', () => {
      rodizios.forEach((c) => c(false));
      janela.querySelectorAll('.galeria video').forEach((v) => v.pause());
      janela.querySelectorAll('.galeria iframe').forEach((f) => f.remove());
    });
  }
})();
