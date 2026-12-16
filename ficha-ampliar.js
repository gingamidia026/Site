// Fichas da equipe ampliadas nas landing pages (odonto e estética), igual ao início (script.js):
// clicar na ficha (ou no botão "Ver mais", pelo teclado) abre a ficha inteira na janela da página.
// A janela é a mesma da carta do WhatsApp (landing-formulario.js), que já cuida de fechar.
// O evento selo:aberto deixa o ficha-midia.js trocar os celulares pelos vídeos e pelos sites de verdade.
(function () {
    'use strict';

    var modal = document.getElementById('modalSelo');
    var modalConteudo = document.getElementById('modalConteudo');
    var modalFechar = document.getElementById('modalFechar');
    if (!modal || !modalConteudo || !modalFechar) return;

    // Guarda a ficha aberta para devolver o foco do teclado ao "Ver mais" dela quando a janela fecha
    var fichaAberta = null;
    modal.addEventListener('close', function () {
        var botao = fichaAberta && fichaAberta.querySelector('.ver-mais');
        fichaAberta = null;
        // depois do landing-formulario.js, que devolve o foco ao último link do WhatsApp
        if (botao) setTimeout(function () { botao.focus({ preventScroll: true }); }, 0);
    });

    var abrirFicha = function (ficha) {
        fichaAberta = ficha;
        var copia = ficha.cloneNode(true);
        copia.querySelectorAll('[hidden]').forEach(function (el) { el.removeAttribute('hidden'); });
        copia.querySelectorAll('.ver-mais').forEach(function (el) { el.remove(); });
        copia.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
        copia.removeAttribute('data-ampliar');

        modalConteudo.className = 'modal-conteudo modal-ficha';
        modalConteudo.replaceChildren(copia);
        modalConteudo.scrollTop = 0;
        document.dispatchEvent(new CustomEvent('selo:aberto', { detail: { selo: ficha, copia: copia, conteudo: modalConteudo } }));

        var nome = copia.querySelector('.ficha-nome');
        modal.setAttribute('aria-label', nome ? nome.textContent : 'Detalhes');
        document.body.classList.add('modal-aberto');
        modal.classList.remove('fechando');
        if (!modal.open) modal.showModal();
        modalFechar.focus();
    };

    document.querySelectorAll('.ficha[data-ampliar]').forEach(function (ficha) {
        ficha.addEventListener('click', function (e) {
            // o link do WhatsApp dentro da ficha segue para a carta (landing-formulario.js)
            if (e.target.closest('a')) return;
            abrirFicha(ficha);
        });
    });
})();
