#!/usr/bin/env python3
"""Gerador das páginas de destino da saúde · Ginga Mídia.

Lê infra/saude-areas.json (textos por área) e infra/molde-saude.html (o molde único) e grava
saude/index.html (área de slug vazio) e saude/<slug>/index.html (uma por área publicada).
Também acrescenta as páginas novas ao sitemap.xml. Sem dependências externas (só a biblioteca padrão).

Uso, a partir da pasta do site:
    python3 infra/gerar-saude.py            grava as páginas e atualiza o sitemap
    python3 infra/gerar-saude.py --conferir só confere os dados, sem gravar nada
    python3 infra/gerar-saude.py --estrito  sai com erro se ficar algum marcador [FALTA: ...]

Regras:
- /odonto/ e /estetica/ continuam feitas à mão e não passam por aqui.
- Campo obrigatório que falta no JSON vira o marcador visível [FALTA: campo] na página e um aviso aqui
  (regra dado-inventado: nunca preencher com palavra inventada).
- Área com "publicada": false só é lida; nenhuma página é gerada.
- Todo texto do JSON é escapado para HTML; não escreva etiquetas no JSON.
Autor: Dominique-Oliveira-Claude🤖🧡 · 08/12/2026
"""
import html
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import quote

RAIZ_SITE = Path(__file__).resolve().parent.parent
DADOS = RAIZ_SITE / 'infra' / 'saude-areas.json'
MOLDE = RAIZ_SITE / 'infra' / 'molde-saude.html'
SITEMAP = RAIZ_SITE / 'sitemap.xml'

CAMPOS_TEXTO = [
    'nome', 'codigo', 'seo_titulo', 'seo_descricao', 'og_descricao', 'h1', 'oferta_de', 'area_de', 'mensagem_whats',
    'origem_form', 'placeholder_form', 'dores_titulo', 'quem_faz_titulo', 'regras_titulo', 'regras_intro',
    'peca_chamada', 'peca_acao', 'peca_rodape', 'regras_fontes', 'agendados_rotulo', 'ajuste_exemplo',
    'frente_nova_titulo', 'frente_nova_publico', 'frente_nova_caso',
]
CAMPOS_LISTA = ['dores', 'ginga_faz', 'clinica_faz', 'conferencia', 'confere']
FORMATO_CODIGO = re.compile(r'^[A-Za-z0-9-]{1,20}$')   # o mesmo de rota-whatsapp.js
FORMATO_SLUG = re.compile(r'^[a-z0-9-]*$')

avisos = []


def esc(texto):
    return html.escape(str(texto), quote=True)


def marcador(area, campo):
    avisos.append('%s: falta o campo "%s"' % (area.get('slug') or '(saúde em geral)', campo))
    return '[FALTA: %s]' % campo


def texto(area, campo):
    valor = area.get(campo)
    if not isinstance(valor, str) or not valor.strip():
        return esc(marcador(area, campo))
    return esc(valor.strip())


def itens(area, campo, classe_padrao=None):
    valor = area.get(campo)
    if not isinstance(valor, list) or not valor:
        return '                <li>%s</li>' % esc(marcador(area, campo))
    linhas = []
    for item in valor:
        if classe_padrao:  # pares [classe, texto]
            classe, conteudo = item
            linhas.append('                        <li class="%s">%s</li>' % (esc(classe), esc(conteudo)))
        else:
            linhas.append('                <li>%s</li>' % esc(item))
    return '\n'.join(linhas)


def caminho_da_area(area):
    return '/saude/%s/' % area['slug'] if area['slug'] else '/saude/'


def montar_pagina(molde, comum, area):
    slug = area['slug']
    raiz = '../../' if slug else '../'
    ativos = '../' if slug else ''
    codigo = area.get('codigo', '')
    if not FORMATO_CODIGO.match(codigo or ''):
        avisos.append('%s: "codigo" fora do formato (letras, números e hífen, até 20)' % (slug or 'saude'))
    msg = area.get('mensagem_whats') or ''
    wa = 'https://wa.me/%s?text=%s' % (comum['numero_whatsapp'], quote('%s (código %s)' % (msg, codigo), safe=''))
    peca_acao = area.get('peca_acao') or ''

    conselhos = area.get('conselhos') or []
    conselhos_html = '\n'.join(
        '                <div><dt>%s</dt><dd>%s</dd></div>' % (esc(a), esc(b)) for a, b in conselhos)

    duvidas = list(comum['duvidas']) + list(area.get('duvidas_extra') or [])
    duvidas_html = '\n'.join(
        '                <details>\n                    <summary>%s</summary>\n                    <p>%s</p>\n                </details>' % (esc(p), esc(r))
        for p, r in duvidas)

    saida = molde
    # bloco opcional: só entra se a área tem tabela de conselhos
    saida = re.sub(r'\{\{#conselhos\}\}\n(.*?)\{\{/conselhos\}\}\n',
                   (lambda m: m.group(1)) if conselhos else '', saida, flags=re.S)

    valores = {
        'raiz': raiz, 'ativos': ativos, 'caminho': caminho_da_area(area),
        'wa': esc(wa), 'mensagem_whats': esc(msg), 'data': date.today().isoformat(),
        'peca_acao_minuscula': esc(peca_acao[:1].lower() + peca_acao[1:]) if peca_acao else esc(marcador(area, 'peca_acao')),
        'conselhos': conselhos_html, 'duvidas': duvidas_html,
    }
    for campo in CAMPOS_TEXTO:
        valores.setdefault(campo, texto(area, campo))
    valores['codigo'] = esc(codigo)
    valores['mensagem_whats'] = esc(msg)

    for campo in CAMPOS_LISTA:
        saida = saida.replace('{{lista:%s}}' % campo, itens(area, campo))
    saida = saida.replace('{{lista_classe:anotacoes}}', itens(area, 'anotacoes', classe_padrao=True))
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
        existentes.setdefault(base + c, '<url><loc>%s%s</loc><lastmod>%s</lastmod></url>' % (base, c, hoje))
    novas = ['  ' + existentes[k] for k in sorted(existentes)]
    cabeca = xml[:xml.index('<url>')].rstrip() + '\n'
    SITEMAP.write_text(cabeca + '\n'.join(novas) + '\n</urlset>\n', encoding='utf-8')


def main():
    conferir = '--conferir' in sys.argv
    estrito = '--estrito' in sys.argv
    dados = json.loads(DADOS.read_text(encoding='utf-8'))
    molde = MOLDE.read_text(encoding='utf-8')
    comum = dados['comum']
    caminhos, usados = [], set()
    for area in dados['areas']:
        slug = area.get('slug', '')
        if not FORMATO_SLUG.match(slug):
            raise SystemExit('slug inválido: %r' % slug)
        if slug in usados:
            raise SystemExit('slug repetido: %r' % slug)
        usados.add(slug)
        if not area.get('publicada'):
            print('pulada (não publicada): %s' % (slug or 'saúde em geral'))
            continue
        pagina = montar_pagina(molde, comum, area)
        destino = RAIZ_SITE / 'saude' / slug / 'index.html' if slug else RAIZ_SITE / 'saude' / 'index.html'
        if not conferir:
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(pagina, encoding='utf-8')
        caminhos.append(caminho_da_area(area))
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
