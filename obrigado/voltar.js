// Página /obrigado/ · Ginga Mídia. O link "Voltar ao site" leva à página de onde a pessoa veio (?de=inicio, odonto, estetica, saude, saude-<área>, alimentacao, alimentacao-fotos, advocacia ou academias).
// O valor do endereço nunca entra na página: só escolhe um destino de uma lista fixa.
(function () {
    'use strict';
    var destinos = { inicio: '/', odonto: '/odonto/', estetica: '/estetica/', saude: '/saude/', alimentacao: '/alimentacao/', 'alimentacao-fotos': '/alimentacao/fotos/', advocacia: '/advocacia/', academias: '/academias-e-estudios/' };
    var voltar = document.getElementById('voltar');
    if (!voltar) return;
    var de = new URLSearchParams(window.location.search).get('de');
    if (de && Object.prototype.hasOwnProperty.call(destinos, de)) {
        voltar.setAttribute('href', destinos[de]);
    } else {
        // páginas da saúde: saude-<área> leva a /saude/<área>/ (só letras minúsculas, números e hífen)
        var saude = de ? /^saude-([a-z0-9-]{1,30})$/.exec(de) : null;
        if (saude) voltar.setAttribute('href', '/saude/' + saude[1] + '/');
    }
})();
