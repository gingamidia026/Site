// Rota do WhatsApp e eventos de conversão do site da Ginga Mídia (início, /odonto/, /estetica/, /saude/, /alimentacao/, /advocacia/ e /academias-e-estudios/).
// Pedido de Dominique Oliveira em 08/12/2026. Método e motivos: skill trafego-pago, references/rota-whatsapp.md.
//
// O que faz:
//  1. Todo clique num botão de WhatsApp (link wa.me) empurra no dataLayer o evento "clique_whatsapp" (campos pagina e botao).
//     Nesse site o clique abre a janela da carta (script.js e landing-formulario.js); o WhatsApp só abre no envio do formulário.
//  2. O envio do formulário (o do bloco da página e o da carta) empurra "formulario_enviado", abre o WhatsApp PELA ROTA da
//     caixa de correio da medição (<caixa>/w/ginga/<botão>), que grava botão, página e identificador do Google (gclid) e
//     manda a pessoa ao WhatsApp da Ginga com o mesmo texto e um código invisível no fim. O número nunca aparece na tela
//     (nem aqui): o destino sai só da caixa. A aba do site segue para /obrigado/ (com ?origem= e a página de origem).
//  3. Guarda o gclid (gbraid, wbraid) por 90 dias neste navegador e cria o código da visita (só da aba).
//
// Privacidade (LGPD): a rota, o gclid guardado e o código da visita só valem depois do "Tudo bem" no aviso de cookies
// (localStorage "ginga-medicao" = "aceita", o mesmo contrato do tag-google.js) e com "Não rastrear" e o Global Privacy
// Control desligados. Sem isso o WhatsApp abre direto, como antes. Os eventos do dataLayer sempre saem: quem decide o que o
// Google grava é o modo de consentimento (tag-google.js). Sem bibliotecas externas.
//
// A caixa aceita texto de até 1000 caracteres, sem quebra de linha (aqui a quebra vira espaço). Acima disso (raro) o WhatsApp
// abre direto, com o texto inteiro e sem registro do clique.
(function () {
    'use strict';
    try {
        if (window.GingaRota) return;

        var CAIXA = 'https://ginga-medicao-caixa.ginga-midia.workers.dev';
        var CLIENTE = 'ginga';
        var MAX_TEXTO = 1000; // o mesmo limite da caixa (LIMITE_TEXTO_ROTA no worker.js)
        var DIAS_GUARDA = 90;
        var CHAVE_ACEITE = 'ginga-medicao';
        var CHAVE_GUARDA = 'gm_cliques_google';
        var CHAVE_VISITA = 'gm_visita_ginga';
        var CHAVE_SAUDE = 'gm_rota_ok';
        var FORMATO_ID = /^[A-Za-z0-9_-]{10,200}$/;
        var FORMATO_CODIGO = /^[A-Za-z0-9-]{1,20}$/;
        var ESPERA_EVENTO_MS = 800;

        window.dataLayer = window.dataLayer || [];

        var nav = window.navigator || {};
        var privacidade = function () {
            return nav.globalPrivacyControl === true || nav.doNotTrack === '1' || window.doNotTrack === '1';
        };
        var armazem = function (nome) {
            try { return window[nome] || null; } catch (erro) { return null; }
        };
        var permitida = function () {
            var ls = armazem('localStorage');
            var aceita = false;
            try { aceita = !!ls && ls.getItem(CHAVE_ACEITE) === 'aceita'; } catch (erro) { aceita = false; }
            return aceita && !privacidade();
        };

        var empurrar = function (evento, dados) {
            var item = { event: evento };
            for (var k in dados) if (Object.prototype.hasOwnProperty.call(dados, k)) item[k] = dados[k];
            window.dataLayer.push(item);
            return item;
        };

        var slug = function (texto) {
            var s = String(texto == null ? '' : texto).toLowerCase();
            try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (erro) { /* sem normalize: segue */ }
            return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/g, '');
        };

        var caminhoDaPagina = function () {
            var p = String((window.location && window.location.pathname) || '/').replace(/[^A-Za-z0-9\-._~\/]/g, '_');
            return p.charAt(0) === '/' && p.length <= 200 ? p : '/';
        };

        // ---------- identificador do clique do Google (90 dias, só com aceite) ----------

        var busca = new URLSearchParams((window.location && window.location.search) || '');
        var daUrl = null; // o que veio no endereço desta página (fica na memória até a pessoa aceitar)
        ['gclid', 'gbraid', 'wbraid'].forEach(function (nome) {
            var v = busca.get(nome);
            if (v && FORMATO_ID.test(v)) { daUrl = daUrl || {}; daUrl[nome] = v; }
        });

        var guardarDaUrl = function () {
            if (!daUrl || !permitida()) return;
            var ls = armazem('localStorage');
            if (!ls) return;
            try {
                var novo = { em: Date.now() };
                for (var k in daUrl) novo[k] = daUrl[k];
                ls.setItem(CHAVE_GUARDA, JSON.stringify(novo)); // um anúncio novo troca o registro: vale o clique mais recente
            } catch (erro) { /* sem armazenamento: segue sem guardar */ }
        };

        var identificadorDoGoogle = function () {
            var g = null;
            var ls = armazem('localStorage');
            try {
                var texto = ls && ls.getItem(CHAVE_GUARDA);
                g = texto ? JSON.parse(texto) : null;
                if (g && (typeof g.em !== 'number' || Date.now() - g.em > DIAS_GUARDA * 86400000)) {
                    ls.removeItem(CHAVE_GUARDA);
                    g = null;
                }
            } catch (erro) { g = null; }
            g = g || daUrl;
            if (!g) return null;
            var tipos = ['gclid', 'gbraid', 'wbraid'];
            for (var i = 0; i < tipos.length; i++) if (g[tipos[i]] && FORMATO_ID.test(g[tipos[i]])) return { tipo: tipos[i], id: g[tipos[i]] };
            return null;
        };

        // ---------- código da visita (só desta aba) ----------

        var codigoDaVisita = function () {
            var ss = armazem('sessionStorage');
            try {
                var atual = ss && ss.getItem(CHAVE_VISITA);
                if (atual && /^[a-f0-9]{20}$/.test(atual)) return atual;
                var v = new Uint8Array(10);
                window.crypto.getRandomValues(v);
                var novo = Array.prototype.map.call(v, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
                if (ss) ss.setItem(CHAVE_VISITA, novo);
                return novo;
            } catch (erro) { return ''; }
        };

        // ---------- a rota ----------

        var rotaViva = true; // a caixa respondeu à verificação; se não, o WhatsApp abre direto
        try {
            var ss0 = armazem('sessionStorage');
            var ultimaBoa = ss0 ? Number(ss0.getItem(CHAVE_SAUDE)) || 0 : 0;
            if (window.fetch && permitida() && Date.now() - ultimaBoa > 300000) {
                window.fetch(CAIXA + '/saude', { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(
                    function () { try { if (ss0) ss0.setItem(CHAVE_SAUDE, String(Date.now())); } catch (erro) { /* segue */ } },
                    function () { rotaViva = false; }
                );
            }
        } catch (erro) { /* sem verificação: a rota fica ligada */ }

        var enderecoDaRota = function (botao, texto) {
            var q = [];
            var v = codigoDaVisita();
            if (v) q.push('v=' + encodeURIComponent(v));
            q.push('c=' + encodeURIComponent(caminhoDaPagina()));
            var g = identificadorDoGoogle();
            if (g) q.push('tipo=' + g.tipo, 'id=' + encodeURIComponent(g.id));
            if (texto) q.push('txt=' + encodeURIComponent(texto));
            return CAIXA + '/w/' + CLIENTE + '/' + botao + '?' + q.join('&');
        };

        // Recebe o link wa.me que o site montou e devolve o endereço a abrir: a rota da caixa, ou o próprio link.
        var destinoDoWhatsapp = function (linkWa, botao) {
            try {
                if (!rotaViva || !permitida()) return linkWa;
                var u = new URL(linkWa, window.location.href);
                if (u.hostname !== 'wa.me') return linkWa;
                // a caixa recusa texto com quebra de linha ou outro caractere de controle (e cairia no texto padrão): vira espaço
                var texto = (u.searchParams.get('text') || '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/ {2,}/g, ' ').trim();
                var nome = slug(botao) || 'site';
                if (texto.length > MAX_TEXTO) return linkWa; // não cabe na rota (raro): abre direto, com o texto inteiro
                return enderecoDaRota(nome, texto);
            } catch (erro) {
                return linkWa;
            }
        };

        // ---------- clique nos botões de WhatsApp ----------

        var ultimoBotao = '';

        // Página de advocacia (16/12/2026): cada botão tem código próprio, marcado no HTML com data-botao
        // (advocacia-abertura, advocacia-resultados, advocacia-flutuante, advocacia-equipe-ana,
        // advocacia-equipe-dominique e, no formulário do fim da página, advocacia-formulario).
        // Se um botão novo entrar sem data-botao, o nome que sair abaixo ganha o prefixo "advocacia-",
        // para nunca se misturar com os botões das outras páginas. Os códigos das outras páginas não mudam.
        // Página de academias (19/12/2026): mesma regra, com o prefixo "academias-" (academias-abertura, academias-setor,
        // academias-diagnostico, academias-flutuante, academias-equipe-ana, academias-equipe-dominique, academias-formulario).
        var prefixoDaPagina = function () {
            var achado = /^\/(advocacia|academias-e-estudios|academias)(?:\/|$)/.exec(caminhoDaPagina());
            // /academias-e-estudios/ (22/12/2026) mantém o prefixo "academias-", para os códigos de medição não mudarem
            return achado ? (achado[1] === 'academias-e-estudios' ? 'academias' : achado[1]) + '-' : '';
        };
        var comPrefixoDaPagina = function (nome) {
            var prefixo = prefixoDaPagina();
            if (!prefixo || nome.indexOf(prefixo) === 0) return nome;
            return slug(prefixo + nome) || prefixo.slice(0, -1);
        };

        var nomeDoBotao = function (link) {
            return comPrefixoDaPagina(nomeDoBotaoBase(link));
        };
        var nomeDoBotaoBase = function (link) {
            try {
                var marcado = link.closest('[data-botao]');
                if (marcado && slug(marcado.getAttribute('data-botao'))) return slug(marcado.getAttribute('data-botao'));
                if (link.closest('.whats-flutuante')) return 'flutuante';
                var secao = link.closest('section, header, footer, nav');
                if (secao) {
                    // nome curto da seção: o id do título sem "titulo-" (ex.: hero, proposta, equipe), o id dela ou o tipo (rodape, topo)
                    var rotulo = (secao.getAttribute('aria-labelledby') || '').replace(/^titulo-/, '');
                    var tipo = { FOOTER: 'rodape', HEADER: 'topo', NAV: 'menu' }[secao.tagName] || '';
                    var nome = slug(rotulo) || slug(secao.id) || tipo || slug(secao.className.split(' ')[0]);
                    if (nome) return nome;
                }
                return slug(link.textContent) || 'site';
            } catch (erro) { return 'site'; }
        };

        document.addEventListener('click', function (e) {
            try {
                var link = e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
                if (!link) return;
                ultimoBotao = nomeDoBotao(link);
                empurrar('clique_whatsapp', { pagina: caminhoDaPagina(), botao: ultimoBotao });
            } catch (erro) { /* a medição nunca atrapalha o clique */ }
        }, true);

        // ---------- envio do formulário ----------

        var paginaDeOrigem = function () {
            var p = caminhoDaPagina();
            if (p.indexOf('/odonto') === 0) return 'odonto';
            if (p.indexOf('/estetica') === 0) return 'estetica';
            // /saude/ e /saude/<área>/ (páginas geradas por infra/gerar-saude.py): saude ou saude-<área>
            var saude = /^\/saude(?:\/([a-z0-9-]{1,30}))?\/?$/.exec(p);
            if (saude) return saude[1] ? 'saude-' + saude[1] : 'saude';
            // /alimentacao/ e /alimentacao/fotos/ (infra/gerar-alimentacao.py)
            if (/^\/alimentacao\/?$/.test(p)) return 'alimentacao';
            if (/^\/alimentacao\/fotos\/?$/.test(p)) return 'alimentacao-fotos';
            // /advocacia/ (16/12/2026)
            if (/^\/advocacia\/?$/.test(p)) return 'advocacia';
            // /academias/ (19/12/2026)
            if (/^\/academias(-e-estudios)?\/?$/.test(p)) return 'academias';
            return 'inicio';
        };

        var enderecoDoObrigado = function (codigo) {
            var q = [];
            if (codigo && FORMATO_CODIGO.test(codigo)) q.push('origem=' + encodeURIComponent(codigo));
            q.push('de=' + paginaDeOrigem());
            return '/obrigado/?' + q.join('&');
        };

        // opcoes: url (o link wa.me montado pelo formulário), botao (vazio na carta: vale o botão que a abriu), codigo (data-codigo)
        var enviarFormulario = function (opcoes) {
            var botao = comPrefixoDaPagina(opcoes.botao || ultimoBotao || 'carta'); // fora de /advocacia/ e /academias/ o nome não muda
            // o WhatsApp abre primeiro, dentro do toque da pessoa (o navegador não bloqueia)
            window.open(destinoDoWhatsapp(opcoes.url, botao), '_blank', 'noopener');

            var seguiu = false;
            var seguir = function () {
                if (seguiu) return;
                seguiu = true;
                window.location.assign(enderecoDoObrigado(opcoes.codigo));
            };
            // espera a tag do Google terminar o aviso (ou 0,8 s) antes de sair da página
            var item = { pagina: caminhoDaPagina(), botao: botao, eventCallback: seguir, eventTimeout: ESPERA_EVENTO_MS };
            if (opcoes.codigo && FORMATO_CODIGO.test(opcoes.codigo)) item.origem = opcoes.codigo;
            empurrar('formulario_enviado', item);
            window.setTimeout(seguir, ESPERA_EVENTO_MS + 200);
        };

        window.GingaRota = { enviarFormulario: enviarFormulario };

        // guarda o gclid quando a pessoa aceita (na hora ou com a página já aberta)
        document.addEventListener('DOMContentLoaded', guardarDaUrl);
        document.addEventListener('ginga:medicao', guardarDaUrl);
    } catch (erro) {
        /* o site segue com os links originais */
    }
})();
