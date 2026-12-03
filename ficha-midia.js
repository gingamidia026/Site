// Vídeos de trabalhos reais dentro das fichas da equipe (início e landing pages).
// Cada vídeo começa parado, só com a capa, e sem baixar nada (preload="none").
// Toca mudo, em laço, enquanto aparece na tela; para quando sai. Quem pede menos
// movimento no aparelho vê só a capa. Na ficha ampliada (selo:aberto, do script.js)
// a cópia ganha o mesmo comportamento.
// Os celulares desenhados da Ana (figure[data-rodizio]) ficam retos e tocam um vídeo só cada um,
// na página e na janela ampliada (03/12/2026, pedido da Dominique: sem rodízio nem tela colorida).
(() => {
  'use strict';

  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  const observador = 'IntersectionObserver' in window
    ? new IntersectionObserver((entradas) => {
        entradas.forEach(({ target: video, isIntersecting }) => {
          if (isIntersecting && !menosMovimento.matches) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.35 })
    : null;

  const ligar = (raiz) => {
    if (!observador) return;
    raiz.querySelectorAll('video[data-ficha-video]').forEach((video) => {
      video.muted = true; // o navegador só deixa tocar sozinho sem som
      observador.observe(video);
    });
  };

  // ---------- celulares da ficha da Ana: um vídeo só em cada celular ----------
  // Na ficha da página e na ampliada, cada celular fica reto (o Firefox do celular pinta a tela de cor lisa
  // quando o vídeo está dentro de um elemento inclinado) e toca um vídeo só, mudo e em laço, sem rodízio.
  // A capa parada fica por baixo e o vídeo só aparece quando o primeiro quadro toca.
  // Na página, o vídeo só baixa e toca com a ficha à vista; na janela, toca logo.
  const VIDEOS = { saborizze: ['processo', 'molho'] };   // um por celular, da esquerda para a direita

  const videoUnico = (figura, naJanela) => {
    const nomes = VIDEOS[figura.dataset.rodizio];
    const pasta = figura.dataset.pasta;
    if (!nomes || !pasta) return;
    figura.querySelectorAll('.ficha-celular-tela').forEach((tela, k) => {
      if (!nomes[k]) return;
      const original = tela.querySelector('img[data-video]');
      if (original && !tela.dataset.alt) tela.dataset.alt = original.alt;
      const base = `${pasta}video-saborizze-${nomes[k]}`;
      const capa = document.createElement('img');
      capa.src = `${base}.webp`;
      capa.alt = '';
      capa.decoding = 'async';
      const video = document.createElement('video');
      Object.assign(video, { muted: true, loop: true, playsInline: true, preload: naJanela ? 'auto' : 'none' });
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.poster = capa.src;
      video.src = `${base}.mp4`;
      video.setAttribute('aria-label', tela.dataset.alt || 'Vídeo feito pela Ana para a Saborizze');
      video.classList.add('ficha-video-aguarda');
      video.addEventListener('playing', () => video.classList.remove('ficha-video-aguarda'), { once: true });
      tela.replaceChildren(capa, video);
      tela.closest('.ficha-celular')?.classList.add('ficha-celular-video');
      if (menosMovimento.matches) {
        if (naJanela) video.controls = true;   // quem pede menos movimento escolhe quando tocar
        video.classList.remove('ficha-video-aguarda');
      } else if (naJanela || !observador) {
        video.play().catch(() => {});
      } else {
        observador.observe(video);             // toca só com a ficha à vista
      }
    });
  };

  // ---------- ficha ampliada: tudo interativo, como a vitrine ----------
  // vídeos com controles (som, pausa, avanço); telas de site viram o site de verdade,
  // dentro do celular desenhado; barras do gráfico mostram os cliques de cada semana.
  const LARGURA_SITE = 390;   // o site abre na largura de um celular e é reduzido para caber na tela

  const sitesDeVerdade = (copia) => {
    copia.querySelectorAll('.ficha-celular-tela[data-ficha-site]').forEach((tela) => {
      const imagem = tela.querySelector('img');
      const quadro = document.createElement('iframe');
      quadro.src = tela.dataset.fichaSite;
      quadro.title = imagem ? imagem.alt : 'Site no celular';
      quadro.loading = 'lazy';
      quadro.referrerPolicy = 'no-referrer';
      const ajustar = () => {
        const largura = tela.clientWidth;
        if (!largura) return;
        const escala = largura / LARGURA_SITE;
        quadro.style.transform = `scale(${escala})`;
        quadro.style.height = `${tela.clientHeight / escala}px`;
      };
      // a imagem parada fica à vista até o site carregar; o site entra por cima, invisível, e aparece pronto
      quadro.classList.add('ficha-site-carregando');
      tela.append(quadro);
      quadro.addEventListener('load', () => {
        quadro.classList.remove('ficha-site-carregando');
        setTimeout(() => imagem && imagem.remove(), 400);
      }, { once: true });
      if ('ResizeObserver' in window) new ResizeObserver(ajustar).observe(tela);
      requestAnimationFrame(ajustar);
    });
    // aviso perto dos celulares: as telas são os sites de verdade
    copia.querySelectorAll('.ficha-celulares').forEach((figura) => {
      if (!figura.querySelector('[data-ficha-site]') || figura.querySelector('.ficha-interativo')) return;
      const aviso = document.createElement('p');
      aviso.className = 'ficha-interativo';
      aviso.textContent = 'Interativo: role e toque nos sites';
      figura.classList.add('ficha-com-aviso');
      figura.append(aviso);
    });
  };

  const graficoInterativo = (copia) => {
    copia.querySelectorAll('.ficha-grafico').forEach((grafico) => {
      const detalhe = grafico.querySelector('.ficha-grafico-detalhe');
      const barras = grafico.querySelectorAll('rect[data-cliques]');
      if (!detalhe || !barras.length) return;
      detalhe.hidden = false;
      const mostrar = (barra) => {
        barras.forEach((b) => b.classList.toggle('ativo', b === barra));
        detalhe.textContent = `Semana de ${barra.dataset.semana}: ${barra.dataset.cliques} cliques`;
      };
      barras.forEach((barra) => {
        barra.setAttribute('tabindex', '0');
        barra.setAttribute('role', 'button');
        barra.setAttribute('aria-label', `Semana de ${barra.dataset.semana}: ${barra.dataset.cliques} cliques`);
        ['pointerenter', 'click', 'focus'].forEach((tipo) => barra.addEventListener(tipo, () => mostrar(barra)));
      });
    });
  };

  const fichaAmpliada = (copia) => {
    if (!copia.classList || !copia.classList.contains('ficha')) return;
    // nos celulares desenhados, a ficha fechada mostra só a capa (o Firefox do celular
    // não desenha vídeo dentro do celular inclinado); ampliada, a capa vira o vídeo
    copia.querySelectorAll('figure:not([data-rodizio]) img[data-video]').forEach((capa) => {
      const video = document.createElement('video');
      video.src = capa.dataset.video;
      video.poster = capa.currentSrc || capa.src;
      video.setAttribute('aria-label', capa.alt);
      video.dataset.fichaVideo = '';
      Object.assign(video, { muted: true, loop: true, playsInline: true });
      capa.closest('.ficha-celular')?.classList.add('ficha-celular-video');
      capa.replaceWith(video);
    });
    copia.querySelectorAll('video[data-ficha-video]').forEach((video) => {
      video.controls = true;
      video.preload = 'metadata';
    });
    sitesDeVerdade(copia);
    graficoInterativo(copia);
  };

  // celulares da ficha da Ana na página
  document.querySelectorAll('figure[data-rodizio]').forEach((f) => videoUnico(f, false));

  // dica de clique: a mesma etiqueta postal "Clique aqui" dos selos da vitrine do início (vitrine.js),
  // com o cursor desenhado que faz o gesto de clicar. Só decoração: a ficha inteira já é clicável.
  // Na janela ampliada o CSS a esconde (.modal-conteudo .dica-clique).
  const dicaDeClique = () => {
    const NS = 'http://www.w3.org/2000/svg';
    const svgEl = (tag, classe, attrs) => {
      const e = document.createElementNS(NS, tag);
      e.setAttribute('class', classe);
      Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
      return e;
    };
    const span = (classe, texto) => {
      const e = document.createElement('span');
      e.className = classe;
      if (texto) e.textContent = texto;
      return e;
    };
    const dica = span('dica-clique');
    dica.setAttribute('aria-hidden', 'true');
    const canhoto = span('dica-clique-canhoto');
    const svg = svgEl('svg', 'dica-clique-icone', { viewBox: '0 0 28 28', focusable: 'false' });
    svg.append(
      svgEl('circle', 'dica-clique-anel', { cx: '8', cy: '8', r: '6' }),
      svgEl('path', 'dica-clique-cursor', { d: 'M8 6v15l4-3.5 2.8 6.5 2.8-1.2-2.8-6.4H20z' })
    );
    canhoto.append(svg);
    dica.append(canhoto, span('dica-clique-texto', 'Clique aqui'));
    return dica;
  };
  document.querySelectorAll('.ficha[data-ampliar]').forEach((ficha) => {
    if (!ficha.querySelector(':scope > .dica-clique')) ficha.append(dicaDeClique());
  });

  ligar(document);
  document.addEventListener('selo:aberto', (evento) => {
    const copia = evento.detail.copia;
    document.querySelectorAll('figure[data-rodizio] video').forEach((v) => v.pause());
    // a cópia vem com as telas do momento do clique: na janela, cada celular toca um vídeo só
    copia.querySelectorAll('figure[data-rodizio]').forEach((f) => videoUnico(f, true));
    fichaAmpliada(copia);
    ligar(copia);
  });

  // ao fechar a janela, para os vídeos e tira os sites (a janela só esconde o conteúdo)
  const janela = document.getElementById('modalSelo');
  if (janela) {
    janela.addEventListener('close', () => {
      janela.querySelectorAll('video').forEach((v) => v.pause());
      janela.querySelectorAll('.ficha-celular-tela iframe').forEach((f) => f.remove());
      // os vídeos da ficha na página voltam a tocar se ela estiver à vista
      if (observador) document.querySelectorAll('figure[data-rodizio] video').forEach((v) => { observador.unobserve(v); observador.observe(v); });
    });
  }
})();
