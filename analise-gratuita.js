// Análise gratuita do Google e do Instagram (pedido de Dominique Oliveira, 20/12/2026).
// O botão [data-analise] do primeiro bloco abre uma janela com três campos (empresa, cidade, @ do Instagram).
// No envio monta a mensagem e abre o WhatsApp pela rota de medição (rota-whatsapp.js, window.GingaRota), como os outros formulários.
// O número vem do primeiro link wa.me da página, nunca escrito aqui. Sem GingaRota, abre o WhatsApp direto.
(function () {
    'use strict';

    var botoes = document.querySelectorAll('[data-analise]');
    if (!botoes.length) return;

    var numero = (function () {
        var a = document.querySelector('a[href*="wa.me/"]');
        var m = a ? /wa\.me\/(\d+)/.exec(a.href) : null;
        return m ? m[1] : '';
    })();

    var janela = null;
    var origemDoFoco = null;

    var limpar = function (v, max) {
        return String(v || '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);
    };

    var campo = function (id, rotulo, dica, extra) {
        return '<div class="analise-campo"><label for="' + id + '">' + rotulo + '</label>' +
            '<input id="' + id + '" name="' + id + '" type="text" ' + (extra || '') + ' required maxlength="80" placeholder="' + dica + '"></div>';
    };

    var criar = function () {
        var d = document.createElement('dialog');
        d.className = 'analise-janela';
        d.setAttribute('aria-labelledby', 'analise-titulo');
        d.innerHTML =
            '<form class="analise-form" novalidate>' +
            '<button class="analise-fechar" type="button" aria-label="Fechar">&times;</button>' +
            '<h2 id="analise-titulo" class="analise-titulo">Análise gratuita do seu Google e do seu Instagram</h2>' +
            '<p class="analise-texto">Informe o nome da empresa, a cidade e o @ do Instagram. A Ginga analisa os perfis e envia a análise pelo WhatsApp em até 24 horas, sem custo.</p>' +
            campo('analise-empresa', 'Nome da empresa', 'Nome como aparece no Google', 'autocomplete="organization"') +
            campo('analise-cidade', 'Cidade', 'Cidade onde atende', 'autocomplete="address-level2"') +
            campo('analise-insta', '@ do Instagram', '@seuperfil', 'autocapitalize="none" autocorrect="off" spellcheck="false"') +
            '<p class="form-aviso analise-aviso" role="alert"></p>' +
            '<button class="botao botao-principal analise-enviar" type="submit">Enviar pelo WhatsApp</button>' +
            '<p class="analise-lgpd">Usamos estes dados só para preparar a análise e responder pelo WhatsApp.</p>' +
            '</form>';
        document.body.appendChild(d);
        d.querySelector('.analise-fechar').addEventListener('click', function () { d.close(); });
        d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
        d.addEventListener('close', function () { if (origemDoFoco) origemDoFoco.focus(); });
        d.querySelector('form').addEventListener('submit', enviar);
        return d;
    };

    var enviar = function (e) {
        e.preventDefault();
        var f = e.currentTarget;
        var aviso = f.querySelector('.analise-aviso');
        var empresa = limpar(f.elements['analise-empresa'].value, 80);
        var cidade = limpar(f.elements['analise-cidade'].value, 60);
        var insta = limpar(f.elements['analise-insta'].value, 40).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@+/, '').replace(/\s+/g, '');
        var falta = !empresa ? 'a empresa' : !cidade ? 'a cidade' : !insta ? 'o @ do Instagram' : '';
        if (!falta) {
            if (!/^[A-Za-z0-9._]{1,30}$/.test(insta)) falta = 'um @ do Instagram válido, sem espaços';
            else falta = '';
            if (falta) { aviso.textContent = 'Informe ' + falta + '.'; f.elements['analise-insta'].focus(); return; }
        } else {
            aviso.textContent = 'Informe ' + falta + '.';
            f.elements[!empresa ? 'analise-empresa' : !cidade ? 'analise-cidade' : 'analise-insta'].focus();
            return;
        }
        aviso.textContent = '';
        var b = origemDoFoco || botoes[0];
        var codigo = b.dataset.codigo || 'analise';
        var texto = 'Olá! Quero a análise gratuita do meu Google e Instagram. Empresa: ' + empresa + '. Cidade: ' + cidade + '. Instagram: @' + insta + '. (código ' + codigo + ')';
        var url = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
        if (window.GingaRota) {
            window.GingaRota.enviarFormulario({ url: url, botao: b.dataset.botao || 'analise-gratuita', codigo: codigo.slice(0, 20) });
        } else {
            window.open(url, '_blank', 'noopener');
        }
    };

    Array.prototype.forEach.call(botoes, function (b) {
        b.addEventListener('click', function () {
            janela = janela || criar();
            origemDoFoco = b;
            if (!janela.open) janela.showModal();
            janela.querySelector('input').focus();
        });
    });
})();
