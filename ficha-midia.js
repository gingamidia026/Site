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

  ligar(document);
  document.addEventListener('selo:aberto', (evento) => ligar(evento.detail.copia));
})();
