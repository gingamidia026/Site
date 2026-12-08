// Tag do Google (Gerenciador de Tags GTM-T4J9W23F) · Ginga Mídia.
// Pedido de Dominique Oliveira em 08/12/2026. Fica num arquivo próprio porque a política de segurança (CSP)
// das páginas não aceita script escrito dentro do HTML.
// LGPD: a tag só carrega depois que a pessoa toca em "Tudo bem" no aviso (cookies.js, chave "ginga-medicao").
// Com "Não rastrear" ou Global Privacy Control ligado no navegador, nada carrega.
// Modo de consentimento do Google: tudo negado por padrão; no aceite, libera medição e anúncios,
// sem personalização de anúncios (remarketing), que pede consentimento de marketing separado.
(function () {
    'use strict';

    var ID = 'GTM-T4J9W23F';
    var carregada = false;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;

    var NEGADO = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
    gtag('consent', 'default', NEGADO);

    var navegadorPedePrivacidade = function () {
        return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
    };
    var aceita = function () {
        try { return localStorage.getItem('ginga-medicao') === 'aceita'; } catch (erro) { return false; }
    };

    var carregar = function () {
        if (carregada || navegadorPedePrivacidade()) return;
        carregada = true;
        gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'granted' });
        // trecho entregue pela Dominique
        gtag('js', new Date());
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
        document.head.appendChild(s);
    };

    if (aceita()) carregar();
    document.addEventListener('ginga:medicao', function (e) {
        var escolha = e.detail && e.detail.escolha;
        if (escolha === 'aceita') carregar();
        else if (carregada) gtag('consent', 'update', NEGADO);
    });
})();
