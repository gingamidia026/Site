// Páginas de alimentação (/alimentacao/ e /alimentacao/fotos/) · Ginga Mídia
// Um arquivo só para todas as áreas: o código padrão e a mensagem de cada página vêm dos atributos
// data-codigo-padrao e data-mensagem do <body> (gravados por infra/gerar-alimentacao.py).
// Troca o código da mensagem do WhatsApp pelo valor de ?origem= (ex.: ?origem=AN01), para a Ginga
// reconhecer de qual anúncio veio a conversa. Só aceita letras, números e hífen, até 20 caracteres;
// o valor nunca entra no HTML, só no endereço do link.
(function () {
    'use strict';

    var numero = '5516996076565';
    var formatoValido = /^[A-Za-z0-9-]{1,20}$/;

    var codigoPadrao = document.body.getAttribute('data-codigo-padrao') || 'alimentacao';
    var texto = document.body.getAttribute('data-mensagem') || 'Olá! Quero uma proposta da Ginga.';

    var codigo = codigoPadrao;
    try {
        var origem = new URLSearchParams(window.location.search).get('origem');
        if (origem && formatoValido.test(origem)) {
            codigo = origem;
        }
    } catch (erro) {
        codigo = codigoPadrao;
    }

    var mensagem = texto + ' (código ' + codigo + ')';
    var endereco = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensagem);

    var links = document.querySelectorAll('a.zap');
    for (var i = 0; i < links.length; i++) {
        links[i].setAttribute('href', endereco);
    }

    // o formulário em carta leva o mesmo código na mensagem
    var formularios = document.querySelectorAll('form[data-codigo]');
    for (var j = 0; j < formularios.length; j++) {
        formularios[j].setAttribute('data-codigo', codigo);
    }
})();
