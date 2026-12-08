// Aviso de privacidade · Ginga Mídia (LGPD).
// O aviso explica a medição de visitas e cliques e a tag do Google (tag-google.js, medição de anúncios)
// e deixa recusar. A escolha fica só neste aparelho (localStorage, chave "ginga-medicao": "aceita" ou "recusada").
// Contrato para o script de medição (feito à parte): só medir se window.GingaMedicao.permitida() for verdadeiro,
// e escutar o evento "ginga:medicao" no document, que avisa quando a pessoa muda de ideia.
(function () {
    'use strict';

    var CHAVE = 'ginga-medicao';
    // o endereço parte do próprio script, que fica na raiz do site, valendo para o início e para as landings
    var PAGINA_PRIVACIDADE = new URL('privacidade/', document.currentScript.src).href;
    var escolha = function () {
        try { return localStorage.getItem(CHAVE); } catch (erro) { return null; }
    };
    var guardar = function (valor) {
        try { localStorage.setItem(CHAVE, valor); } catch (erro) { /* sem armazenamento: vale só nesta visita */ }
        document.documentElement.setAttribute('data-medicao', valor);
        document.dispatchEvent(new CustomEvent('ginga:medicao', { detail: { escolha: valor } }));
    };

    // sem escolha ainda, a medição fica desligada até a pessoa aceitar
    window.GingaMedicao = { permitida: function () { return escolha() === 'aceita'; } };
    if (escolha()) document.documentElement.setAttribute('data-medicao', escolha());

    var aviso;
    var montar = function () {
        aviso = document.createElement('div');
        aviso.className = 'aviso-privacidade';
        aviso.setAttribute('role', 'region');
        aviso.setAttribute('aria-label', 'Aviso de privacidade');
        aviso.hidden = true;

        var texto = document.createElement('p');
        texto.append('Usamos a tag do Google para medir os nossos anúncios: sem o seu aceite, ela não grava cookies e não identifica você. Se aceitar, contamos visitas e cliques e medimos os anúncios com cookies. Sem anúncios personalizados. ');
        var link = document.createElement('a');
        link.href = PAGINA_PRIVACIDADE;
        link.textContent = 'Privacidade';
        texto.append(link, '.');

        var botoes = document.createElement('div');
        botoes.className = 'aviso-botoes';
        var aceitar = document.createElement('button');
        aceitar.type = 'button'; aceitar.className = 'aviso-aceitar'; aceitar.textContent = 'Tudo bem';
        var recusar = document.createElement('button');
        recusar.type = 'button'; recusar.className = 'aviso-recusar'; recusar.textContent = 'Recusar';
        var fechar = function (valor) { guardar(valor); aviso.hidden = true; };
        aceitar.addEventListener('click', function () { fechar('aceita'); });
        recusar.addEventListener('click', function () { fechar('recusada'); });
        botoes.append(aceitar, recusar);

        aviso.append(texto, botoes);
        document.body.append(aviso);
    };

    var abrir = function (comFoco) {
        if (!aviso) montar();
        aviso.hidden = false;
        if (comFoco === true) aviso.querySelector('button').focus({ preventScroll: true });
    };

    var iniciar = function () {
        if (!escolha()) abrir();
        document.addEventListener('click', function (e) {
            if (e.target.closest('[data-abrir-aviso]')) abrir(true);
        });
    };
    if (document.readyState !== 'loading') iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
