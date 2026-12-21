// Análise gratuita do Google e do Instagram (pedido de Dominique Oliveira, 20/12/2026; versão C, formulário visível).
// O primeiro bloco de cada página traz um formulário com um campo só, o @ do Instagram (form[data-analise-form]).
// O código da página fica no botão de envio (data-codigo), porque os script.js das landings regravam o data-codigo de todo form[data-codigo].
// Os outros botões [data-analise] abrem uma janela com o mesmo campo e o mesmo texto.
// No envio monta a mensagem e abre o WhatsApp pela rota de medição (rota-whatsapp.js, window.GingaRota), como os outros formulários.
// O número vem do primeiro link wa.me da página, nunca escrito aqui. Sem GingaRota, abre o WhatsApp direto.
(function () {
    'use strict';

    var botoes = document.querySelectorAll('[data-analise]');
    var formularios = document.querySelectorAll('form[data-analise-form]');
    if (!botoes.length && !formularios.length) return;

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

    // Valida o @, mostra o aviso (textContent) e, se estiver certo, abre o WhatsApp pela rota de medição.
    var enviarAnalise = function (campo, aviso, origem) {
        var insta = limpar(campo.value, 40).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@+/, '').replace(/\s+/g, '');
        var falta = !insta ? 'o @ do Instagram' : !/^[A-Za-z0-9._]{1,30}$/.test(insta) ? 'um @ do Instagram válido, sem espaços' : '';
        if (falta) {
            aviso.textContent = 'Informe ' + falta + '.';
            campo.focus();
            return;
        }
        aviso.textContent = '';
        var codigo = origem.dataset.codigo || 'analise';
        var texto = 'Olá! Quero a análise gratuita do meu Google e Instagram. Instagram: @' + insta + '. (código ' + codigo + ')';
        var url = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
        if (window.GingaRota) {
            window.GingaRota.enviarFormulario({ url: url, botao: origem.dataset.botao || 'analise-gratuita', codigo: codigo.slice(0, 20) });
        } else {
            window.open(url, '_blank', 'noopener');
        }
    };

    var criar = function () {
        var d = document.createElement('dialog');
        d.className = 'analise-janela';
        d.setAttribute('aria-labelledby', 'analise-titulo');
        d.innerHTML =
            '<form class="analise-form" novalidate>' +
            '<button class="analise-fechar" type="button" aria-label="Fechar">&times;</button>' +
            '<h2 id="analise-titulo" class="analise-titulo">Análise <span class="tarja"><span>gratuita</span></span> do seu Google e do seu Instagram</h2>' +
            '<p class="analise-texto">Informe o @ do Instagram. A Ginga analisa os perfis e envia a análise pelo WhatsApp em até 24 horas, sem custo.</p>' +
            '<div class="analise-campo"><label for="analise-janela-insta">@ do Instagram</label>' +
            '<input id="analise-janela-insta" name="analise-insta" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="80" placeholder="@seuperfil"></div>' +
            '<p class="form-aviso analise-aviso" role="alert"></p>' +
            '<button class="botao botao-principal analise-enviar" type="submit">Receber a análise pelo WhatsApp</button>' +
            '<p class="analise-lgpd">Pedimos o nome da empresa e a cidade na conversa do WhatsApp.</p>' +
            '</form>';
        document.body.appendChild(d);
        d.querySelector('.analise-fechar').addEventListener('click', function () { d.close(); });
        d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
        d.addEventListener('close', function () { if (origemDoFoco) origemDoFoco.focus(); });
        d.querySelector('form').addEventListener('submit', function (e) {
            e.preventDefault();
            var f = e.currentTarget;
            enviarAnalise(f.elements['analise-insta'], f.querySelector('.analise-aviso'), origemDoFoco || botoes[0]);
        });
        return d;
    };

    Array.prototype.forEach.call(formularios, function (f) {
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            enviarAnalise(f.elements['analise-insta'], f.querySelector('.analise-aviso'), f.querySelector('button[type=submit]'));
        });
    });

    Array.prototype.forEach.call(botoes, function (b) {
        b.addEventListener('click', function () {
            janela = janela || criar();
            origemDoFoco = b;
            if (!janela.open) janela.showModal();
            janela.querySelector('input').focus();
        });
    });
})();
