// Rodízio de fotos e vídeos dentro de uma tela, no jeito da vitrine do início (vitrine-portfolio.js):
// o vídeo toca mudo e em laço, sem baixar nada antes da vez dele; a foto e o vídeo trocam sozinhos com um
// deslize curto; tudo só anda com a peça à vista e a aba aberta, e fica parado para quem pede menos movimento.
// Usado pelos celulares da ficha da Ana (ficha-midia.js) e pelos selos de "Alguns trabalhos" (portfolio-selos.js).
// Item: { tipo: 'foto' | 'video', arquivo, capa (só vídeo) }, com o endereço já completo.
(() => {
  'use strict';

  const DURACAO = 420;    // fade com deslize curto (ms)
  const SAIDA = 'cubic-bezier(.23, 1, .32, 1)';
  const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const criarSlide = (item, alt = '') => {
    const slide = document.createElement('div');
    slide.className = `rodizio-slide rodizio-slide-${item.tipo}`;
    if (item.tipo === 'video') {
      const video = document.createElement('video');
      video.poster = item.capa;
      Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none' });
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.dataset.origem = item.arquivo;   // só vira src na hora de tocar
      // a capa fica no fundo e o vídeo só aparece quando o primeiro quadro toca (sem piscar preto)
      // (url() dentro de variável CSS vale a partir da folha de estilo, por isso o endereço vai completo)
      slide.style.setProperty('--fundo', `url("${new URL(item.capa, document.baseURI).href}")`);
      video.classList.add('rodizio-aguarda');
      video.addEventListener('playing', () => video.classList.remove('rodizio-aguarda'));
      slide.append(video);
    } else {
      const img = document.createElement('img');
      img.src = item.arquivo;
      img.alt = alt;
      img.decoding = 'async';
      img.draggable = false;
      slide.append(img);
    }
    return slide;
  };

  const tocar = (slide) => {
    const video = slide && slide.querySelector('video');
    if (!video) return;
    if (!video.getAttribute('src') && video.dataset.origem) video.src = video.dataset.origem;
    video.play().catch(() => {});
  };
  const pausar = (slide) => {
    const video = slide && slide.querySelector('video');
    if (video) video.pause();
  };
  // tira a tela do lugar e solta o arquivo do vídeo, para o navegador parar de baixar
  const soltar = (slide) => {
    const video = slide.querySelector('video');
    if (video) {
      video.pause();
      if (video.getAttribute('src')) { video.removeAttribute('src'); video.load(); }
    }
    slide.remove();
  };

  // partes: [{ tela, itens, atraso }]; a tela recebe os slides (a capa que já está nela sai).
  // opcoes: { periodoFoto, periodoVideo } em ms. Devolve uma função que para (true) ou solta (false) por fora,
  // ou null quando não há o que rodar (menos movimento, um item só).
  const rodar = (observado, partes, { periodoFoto = 3200, periodoVideo = 3200 } = {}) => {
    if (menosMovimento() || !partes.length) return null;
    const estados = partes.map(({ tela, itens, atraso = 0 }) => {
      const t = { tela, itens, atraso, i: 0, timer: 0, slide: criarSlide(itens[0]) };
      tela.replaceChildren(t.slide);
      return t;
    });
    const dura = (t) => (t.itens[t.i].tipo === 'video' ? periodoVideo : periodoFoto);

    let ativo = false;
    const trocar = (t) => {
      t.i = (t.i + 1) % t.itens.length;
      const novo = criarSlide(t.itens[t.i]);
      const velho = t.slide;
      t.tela.append(novo);
      t.slide = novo;
      novo.animate(
        [{ opacity: 0, transform: 'translateX(14%)' }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: DURACAO, easing: SAIDA }
      );
      velho.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURACAO, fill: 'forwards' })
        .finished.then(() => soltar(velho), () => soltar(velho));
      if (ativo) tocar(novo);
    };
    const agendar = (t, espera) => {
      clearTimeout(t.timer);
      t.timer = setTimeout(() => { trocar(t); agendar(t, dura(t)); }, espera);
    };
    const ligar = () => {
      if (ativo) return;
      ativo = true;
      estados.forEach((t) => { tocar(t.slide); agendar(t, dura(t) + t.atraso); });
    };
    const desligar = () => {
      if (!ativo) return;
      ativo = false;
      estados.forEach((t) => { clearTimeout(t.timer); pausar(t.slide); });
    };

    let visivel = !('IntersectionObserver' in window);
    let parado = false;
    const atualizar = () => (visivel && !parado && !document.hidden ? ligar() : desligar());
    if (!visivel) {
      new IntersectionObserver((entradas) => {
        visivel = entradas[entradas.length - 1].isIntersecting;
        atualizar();
      }, { threshold: 0.35 }).observe(observado);
    }
    document.addEventListener('visibilitychange', atualizar);
    atualizar();
    return (valor) => { parado = valor; atualizar(); };
  };

  window.RodizioMidia = { rodar };
})();
