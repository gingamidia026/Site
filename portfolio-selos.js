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
      video('video-saborizze-processo.mp4', 'Dos ingredientes à selagem', 'Vídeo da Saborizze em três passos: ingredientes, forno e selagem das marmitas'),
      video('video-saborizze-queijo.mp4', 'Queijo por cima', 'Mão com luva espalhando queijo ralado sobre a marmita')
    ],
    carros: [
      video('video-argo.mp4', 'Fiat Argo Drive 2024', 'Vídeo de anúncio do Fiat Argo Drive 2024 da Nova América Veículos'),
      video('video-kicks.mp4', 'Nissan Kicks 2023', 'Vídeo de anúncio do Nissan Kicks 2023 da Nova América Veículos'),
      video('video-tracker.mp4', 'Chevrolet Tracker Premier', 'Vídeo de anúncio do Chevrolet Tracker Premier da Nova América Veículos'),
      video('video-civic.mp4', 'Honda Civic LXR', 'Vídeo de anúncio do Honda Civic LXR da Nova América Veículos')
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

  document.addEventListener('selo:aberto', ({ detail }) => {
    const espaco = detail.copia.querySelector('.foto-espaco[data-galeria]');
    const itens = espaco && GALERIAS[espaco.dataset.galeria];
    if (itens) montar(espaco, itens);
  });

  // ao fechar a janela, para os vídeos e tira os sites
  const janela = document.getElementById('modalSelo');
  if (janela) {
    janela.addEventListener('close', () => {
      janela.querySelectorAll('.galeria video').forEach((v) => v.pause());
      janela.querySelectorAll('.galeria iframe').forEach((f) => f.remove());
    });
  }
})();
