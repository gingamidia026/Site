// Vídeos de trabalhos reais dentro das fichas da equipe (início e landing pages).
// Cada vídeo começa parado, só com a capa, e sem baixar nada (preload="none").
// Toca mudo, em laço, enquanto aparece na tela; para quando sai. Quem pede menos
// movimento no aparelho vê só a capa. Na ficha ampliada (selo:aberto, do script.js)
// a cópia ganha o mesmo comportamento.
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
      tela.append(quadro);
      // a imagem fica por baixo até o site carregar
      quadro.addEventListener('load', () => imagem && imagem.remove(), { once: true });
      if ('ResizeObserver' in window) new ResizeObserver(ajustar).observe(tela);
      requestAnimationFrame(ajustar);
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
    copia.querySelectorAll('img[data-video]').forEach((capa) => {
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

  ligar(document);
  document.addEventListener('selo:aberto', (evento) => {
    fichaAmpliada(evento.detail.copia);
    ligar(evento.detail.copia);
  });

  // ao fechar a janela, para os vídeos e tira os sites (a janela só esconde o conteúdo)
  const janela = document.getElementById('modalSelo');
  if (janela) {
    janela.addEventListener('close', () => {
      janela.querySelectorAll('video').forEach((v) => v.pause());
      janela.querySelectorAll('.ficha-celular-tela iframe').forEach((f) => f.remove());
    });
  }
})();
