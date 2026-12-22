// Página de academias (/academias-e-estudios/) · Ginga Mídia
// Troca o código da mensagem do WhatsApp pelo valor de ?origem= (ex.: ?origem=AN01), para a Ginga
// reconhecer de qual anúncio veio a conversa. Só aceita letras, números e hífen, até 20 caracteres;
// o valor nunca entra no HTML, só no endereço do link. Mesmo método do saude/script.js.
(function () {
    'use strict';

    var numero = '5516996076565';
    var formatoValido = /^[A-Za-z0-9-]{1,20}$/;

    var codigoPadrao = document.body.getAttribute('data-codigo-padrao') || 'academias';
    var texto = document.body.getAttribute('data-mensagem') || 'Olá! Vim pela página de academias e estúdios e quero a análise gratuita e o vídeo de consultoria da Ginga.';

    var codigo = codigoPadrao;
    try {
        var origem = new URLSearchParams(window.location.search).get('origem');
        if (origem && formatoValido.test(origem)) codigo = origem;
    } catch (erro) {
        codigo = codigoPadrao;
    }

    var endereco = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto + ' (código ' + codigo + ')');

    var links = document.querySelectorAll('a.zap');
    for (var i = 0; i < links.length; i++) links[i].setAttribute('href', endereco);

    // o formulário em carta leva o mesmo código na mensagem
    var formularios = document.querySelectorAll('form[data-codigo]');
    for (var j = 0; j < formularios.length; j++) formularios[j].setAttribute('data-codigo', codigo);
})();
