// Página /obrigado/ · Ginga Mídia. O link "Voltar ao site" leva à página de onde a pessoa veio (?de=inicio, odonto ou estetica).
// O valor do endereço nunca entra na página: só escolhe um destino de uma lista fixa.
(function () {
    'use strict';
    var destinos = { inicio: '/', odonto: '/odonto/', estetica: '/estetica/' };
    var voltar = document.getElementById('voltar');
    if (!voltar) return;
    var de = new URLSearchParams(window.location.search).get('de');
    if (de && Object.prototype.hasOwnProperty.call(destinos, de)) voltar.setAttribute('href', destinos[de]);
})();
