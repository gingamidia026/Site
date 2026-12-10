#!/usr/bin/env python3
"""Gerador das páginas de alimentação · Ginga Mídia (/alimentacao/ e /alimentacao/fotos/).

Lê infra/alimentacao-paginas.json (texto de cada página) e infra/molde-alimentacao.html (o molde único, com
infra/molde-alimentacao-portfolio.html como trecho repetível) e grava alimentacao/index.html (página de slug vazio)
e alimentacao/<slug>/index.html. Acrescenta as páginas novas ao sitemap.xml. Só biblioteca padrão.
Nasceu do gerar-saude.py (mesma ideia, molde próprio, porque a alimentação não tem regra de conselho profissional);
a segunda leva (/alimentacao/pizzaria/ etc.) nasce acrescentando uma página ao JSON.

Uso, a partir da pasta do site:
    python3 infra/gerar-alimentacao.py            grava as páginas e atualiza o sitemap
    python3 infra/gerar-alimentacao.py --conferir só confere os dados, sem gravar nada
    python3 infra/gerar-alimentacao.py --estrito  sai com erro se ficar algum marcador [FALTA: ...]

Regras: campo obrigatório que falta vira o marcador visível [FALTA: campo] e um aviso aqui (dado-inventado); todo
texto do JSON é escapado para HTML; blocos opcionais do molde ({{#nome}}...{{/nome}}) entram só se o nome está em "blocos".
Autor: Dominique-Oliveira-Claude🤖🧡 · 10/12/2026
"""
import html
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import quote

RAIZ_SITE = Path(__file__).resolve().parent.parent
DADOS = RAIZ_SITE / 'infra' / 'alimentacao-paginas.json'
MOLDE = RAIZ_SITE / 'infra' / 'molde-alimentacao.html'
PORTFOLIO = RAIZ_SITE / 'infra' / 'molde-alimentacao-portfolio.html'
SITEMAP = RAIZ_SITE / 'sitemap.xml'

CAMPOS_TEXTO = ['seo_titulo', 'seo_descricao', 'og_descricao', 'h1', 'hero_apoio', 'hero_linha', 'botao_topo', 'codigo',
                'mensagem_whats', 'origem_form', 'placeholder_form', 'final_titulo', 'portfolio_texto', 'passos_titulo']
FORMATO_CODIGO = re.compile(r'^[A-Za-z0-9-]{1,20}$')   # o mesmo de rota-whatsapp.js
FORMATO_SLUG = re.compile(r'^[a-z0-9-]*$')
FORMATO_BOTAO = re.compile(r'^[a-z0-9-]{1,40}$')       # o mesmo da caixa (FORMATO_BOTAO do worker.js)
LIMITE_DESCRICAO = 165

avisos = []


def esc(texto):
    return html.escape(str(texto), quote=True)


def rotulo(pagina):
    return pagina.get('slug') or '(alimentação em geral)'


def marcador(pagina, campo):
    avisos.append('%s: falta o campo "%s"' % (rotulo(pagina), campo))
    return '[FALTA: %s]' % campo


def texto(pagina, campo):
    valor = pagina.get(campo)
    if not isinstance(valor, str) or not valor.strip():
        return esc(marcador(pagina, campo))
    return esc(valor.strip())


def lista(pagina, campo):
    valor = pagina.get(campo)
    if not isinstance(valor, list) or not valor:
        return '                <li>%s</li>' % esc(marcador(pagina, campo))
    return '\n'.join('                <li>%s</li>' % esc(item) for item in valor)


def caminho(pagina):
    return '/alimentacao/%s/' % pagina['slug'] if pagina['slug'] else '/alimentacao/'


def montar_pagina(molde, portfolio, comum, pagina):
    slug = pagina['slug']
    raiz = '../../' if slug else '../'
    ativos = '../' if slug else ''
    codigo = pagina.get('codigo', '')
    if not FORMATO_CODIGO.match(codigo or ''):
        avisos.append('%s: "codigo" fora do formato (letras, números e hífen, até 20)' % rotulo(pagina))
    prefixo = pagina.get('prefixo', '')
    if not FORMATO_BOTAO.match(prefixo + '-formulario'):
        avisos.append('%s: "prefixo" inválido para o nome do botão da rota' % rotulo(pagina))
    desc = pagina.get('seo_descricao', '')
    if len(desc) > LIMITE_DESCRICAO:
        avisos.append('%s: seo_descricao com %d caracteres (limite %d)' % (rotulo(pagina), len(desc), LIMITE_DESCRICAO))
    msg = pagina.get('mensagem_whats') or ''
    wa = 'https://wa.me/%s?text=%s' % (comum['numero_whatsapp'], quote('%s (código %s)' % (msg, codigo), safe=''))

    saida = molde.replace('{{>portfolio}}', portfolio.rstrip('\n'))
    blocos = set(pagina.get('blocos') or [])
    # blocos opcionais: entram só se listados em "blocos"
    saida = re.sub(r'\{\{#(\w+)\}\}\n(.*?)\{\{/\1\}\}\n',
                   lambda m: m.group(2) if m.group(1) in blocos else '', saida, flags=re.S)

    duvidas = []
    for item in pagina.get('duvidas') or []:
        duvidas.append(comum[item] if isinstance(item, str) else item)
    duvidas_html = '\n'.join(
        '                <details>\n                    <summary>%s</summary>\n                    <p>%s</p>\n                </details>' % (esc(p), esc(r))
        for p, r in duvidas)
    passos = pagina.get('passos') or []
    passos_html = '\n'.join(
        '                <li><span class="passo-numero" aria-hidden="true">%d</span><div><h3>%s</h3><p>%s</p></div></li>' % (i, esc(t), esc(d))
        for i, (t, d) in enumerate(passos, 1)) or '                <li>%s</li>' % esc(marcador(pagina, 'passos'))
    servicos_html = '\n'.join(
        '                <div><dt>%s</dt><dd>%s</dd></div>' % (esc(n), esc(d)) for n, d in (pagina.get('servicos') or []))
    galeria_html = '\n'.join(
        '                <li><img src="%sImagens/Alimentacao/%s" alt="%s" width="1000" height="1000" loading="lazy"></li>' % (raiz, esc(arq), esc(alt))
        for arq, alt in comum['galeria'])

    valores = {
        'raiz': raiz, 'ativos': ativos, 'caminho': caminho(pagina), 'prefixo': esc(prefixo),
        'wa': esc(wa), 'mensagem_whats': esc(msg), 'data': date.today().isoformat(),
        'duvidas': duvidas_html, 'passos': passos_html, 'servicos': servicos_html, 'galeria': galeria_html,
        'fotos_chamada': texto(pagina, 'fotos_chamada') if 'servicos' in blocos else '',
        'paraque_texto': texto(pagina, 'paraque_texto') if 'paraque' in blocos else '',
    }
    for campo in CAMPOS_TEXTO:
        valores.setdefault(campo, texto(pagina, campo))
    valores['codigo'] = esc(codigo)

    for campo in ('dores', 'ginga_faz', 'restaurante_faz', 'paraque'):
        if '{{lista:%s}}' % campo in saida:
            saida = saida.replace('{{lista:%s}}' % campo, lista(pagina, campo))
    for chave, valor in valores.items():
        saida = saida.replace('{{%s}}' % chave, valor)

    sobra = re.findall(r'\{\{[^}]*\}\}', saida)
    if sobra:
        raise SystemExit('Molde com campo sem valor: %s' % sorted(set(sobra)))
    return saida


def atualizar_sitemap(caminhos):
    """Acrescenta ao sitemap.xml as páginas geradas que ainda não estão lá, sem mexer nas outras linhas."""
    base = 'https://gingamidia.com'
    xml = SITEMAP.read_text(encoding='utf-8')
    achadas = re.findall(r'<url>.*?</url>', xml, flags=re.S)
    existentes = {re.search(r'<loc>(.*?)</loc>', u).group(1): u for u in achadas}
    hoje = date.today().isoformat()
    for c in caminhos:
        existentes[base + c] = '<url><loc>%s%s</loc><lastmod>%s</lastmod></url>' % (base, c, hoje)
    novas = ['  ' + existentes[k] for k in sorted(existentes)]
    cabeca = xml[:xml.index('<url>')].rstrip() + '\n'
    SITEMAP.write_text(cabeca + '\n'.join(novas) + '\n</urlset>\n', encoding='utf-8')


def main():
    conferir = '--conferir' in sys.argv
    estrito = '--estrito' in sys.argv
    dados = json.loads(DADOS.read_text(encoding='utf-8'))
    molde = MOLDE.read_text(encoding='utf-8')
    portfolio = PORTFOLIO.read_text(encoding='utf-8')
    comum = dados['comum']
    caminhos, usados = [], set()
    for pagina in dados['paginas']:
        slug = pagina.get('slug', '')
        if not FORMATO_SLUG.match(slug):
            raise SystemExit('slug inválido: %r' % slug)
        if slug in usados:
            raise SystemExit('slug repetido: %r' % slug)
        usados.add(slug)
        if not pagina.get('publicada'):
            print('pulada (não publicada): %s' % rotulo(pagina))
            continue
        conteudo = montar_pagina(molde, portfolio, comum, pagina)
        destino = RAIZ_SITE / 'alimentacao' / slug / 'index.html' if slug else RAIZ_SITE / 'alimentacao' / 'index.html'
        if not conferir:
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(conteudo, encoding='utf-8')
        caminhos.append(caminho(pagina))
        print('%s %s' % ('conferida' if conferir else 'gravada', destino.relative_to(RAIZ_SITE)))
    if not conferir:
        atualizar_sitemap(caminhos)
        print('sitemap.xml atualizado')
    for aviso in avisos:
        print('AVISO ' + aviso)
    if estrito and avisos:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
