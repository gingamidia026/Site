// Tag do Google (Gerenciador de Tags GTM-T4J9W23F) · Ginga Mídia.
// Pedido de Dominique Oliveira em 08/12/2026: modo de consentimento avançado do Google.
// Este arquivo roda ANTES do gtm.js (carregado logo abaixo no <head> de cada página, para o verificador do Google achar)
// e fica num arquivo próprio porque a política de segurança (CSP) das páginas não aceita script escrito dentro do HTML.
// Antes do aceite: tudo negado. A tag carrega, não grava cookies e só manda ao Google avisos sem identificação.
// No "Tudo bem" do aviso (cookies.js, chave "ginga-medicao"): libera medição e anúncios, sem anúncios personalizados
// (remarketing), que pedem consentimento de marketing separado. Recusar, "Não rastrear" ou Global Privacy Control: fica negado.
(function () {
    'use strict';

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;

    var NEGADO = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
    var LIBERADO = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'granted' };

    var navegadorPedePrivacidade = function () {
        return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
    };
    var aceita = function () {
        try { return localStorage.getItem('ginga-medicao') === 'aceita'; } catch (erro) { return false; }
    };
    var liberar = function () { return aceita() && !navegadorPedePrivacidade(); };

    gtag('consent', 'default', NEGADO);
    gtag('set', 'ads_data_redaction', true);
    if (liberar()) gtag('consent', 'update', LIBERADO);

    // trecho entregue pela Dominique (o gtm.js vem na tag seguinte do HTML)
    gtag('js', new Date());

    document.addEventListener('ginga:medicao', function () {
        gtag('consent', 'update', liberar() ? LIBERADO : NEGADO);
    });
})();
