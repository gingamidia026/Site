// Vitrine do início, parte dos anúncios: relatório do Google Ads da Sabrina
// Registra a prévia (dentro do selo) e a versão cheia (no selo ampliado) em window.VitrinePartes;
// o vitrine.js liga tudo. Ajudantes comuns em window.VitrineUtil (el, reais, inteiro).
// O relatório é parado (sem botões): um gráfico só com investimento, cliques e impressões por semana
// e, embaixo, a leitura dos números em texto para quem nunca viu um relatório de anúncio.
(() => {
  const { el, reais, inteiro } = window.VitrineUtil;
  
  // Gráfico seguindo as regras de gráfico da Ginga (30/11/2026): o título diz a conclusão, só o dado que importa
  // (a última semana) tem cor, o resto fica em cinza, sem grade e sem legenda, e cada valor vem escrito na barra.
  // A série é o custo de cada clique por semana (investimento da semana dividido pelos cliques da semana).
  const cpcDe = (s) => s.custo / s.cliques;
  const maiorCpc = (r) => Math.max(...r.semanas.map(cpcDe));
  // quanto o clique ficou mais barato da primeira à última semana, em %
  const quedaDoClique = (r) => Math.round((1 - cpcDe(r.semanas[r.semanas.length - 1]) / cpcDe(r.semanas[0])) * 100);

  const previaRelatorio = (r) => {
    const topo = maiorCpc(r) * 1.4; // folga em cima para o rótulo do valor
    const ultima = r.semanas.length - 1;
    const caixa = el('div', 'vitrine-previa previa-relatorio');
    caixa.setAttribute('role', 'img');
    caixa.setAttribute('aria-label', `Relatório do anúncio: o clique ficou ${quedaDoClique(r)}% mais barato, de ${reais(cpcDe(r.semanas[0]))} para ${reais(cpcDe(r.semanas[ultima]))}. ${reais(r.total.custo)} investidos, ${inteiro(r.total.cliques)} cliques e ${inteiro(r.total.impressoes)} impressões em ${r.semanas.length} semanas, de ${r.periodo}.`);
    const cabeca = el('div', 'previa-rel-topo');
    cabeca.append(el('span', 'previa-rel-rotulo', 'Relatório · Google Ads'), el('span', 'previa-rel-valor', `O clique ficou ${quedaDoClique(r)}% mais barato`));

    const plano = el('div', 'previa-rel-plano');
    r.semanas.forEach((s, i) => {
      const coluna = el('span', 'previa-rel-coluna');
      const barra = el('span', 'previa-rel-barra' + (i === ultima ? ' destaque' : ''));
      barra.style.setProperty('--h', (cpcDe(s) / topo) * 100 + '%');
      // só a primeira e a última barra levam o valor: o resto é cinza e fica sem rótulo
      if (i === 0 || i === ultima) barra.append(el('span', 'previa-rel-barra-valor', reais(cpcDe(s))));
      coluna.append(barra);
      plano.append(coluna);
    });

    const rodape = el('div', 'previa-rel-rodape');
    const cliques = el('span', 'previa-rel-cliques');
    cliques.append(el('b', '', inteiro(r.total.cliques)), ' cliques por ', el('b', '', reais(r.total.custo)));
    rodape.append(cliques);
    caixa.append(cabeca, plano, rodape);
    return caixa;
  };

  // ---------- gráfico único: custo de cada clique, semana a semana ----------
  const graficoSemanas = (r) => {
    const topo = maiorCpc(r) * 1.14;
    const ultima = r.semanas.length - 1;
    const figura = el('figure', 'rel-grafico');
    figura.append(el('h4', 'rel-subtitulo', `Cada clique custou ${reais(cpcDe(r.semanas[0]))} na primeira semana e ${reais(cpcDe(r.semanas[ultima]))} na última`));

    const desenho = el('div', 'rel-desenho');
    desenho.setAttribute('aria-hidden', 'true');
    desenho.style.setProperty('--semanas', r.semanas.length);
    const plano = el('div', 'rel-plano');
    r.semanas.forEach((s, i) => {
      const coluna = el('div', 'rel-coluna');
      const barra = el('span', 'rel-barra' + (i === ultima ? ' destaque' : ''));
      barra.style.setProperty('--h', (cpcDe(s) / topo) * 100 + '%');
      barra.append(el('span', 'rel-barra-valor', reais(cpcDe(s))));
      coluna.append(barra);
      plano.append(coluna);
    });

    const datas = el('div', 'rel-faixa rel-datas');
    r.semanas.forEach(s => datas.append(el('span', '', s.rotulo)));
    desenho.append(plano, datas, el('p', 'rel-faixa-nome', 'Dia em que a semana começou'));

    // os mesmos números em tabela, para leitor de tela
    // a tabela fica dentro de uma caixa escondida: tabela não encolhe a 1 px e criava rolagem lateral
    const tabela = el('table');
    tabela.append(el('caption', '', `Custo por clique, investimento, cliques e impressões por semana, de ${r.periodo}`));
    const cabecalho = el('tr');
    ['Semana que começou em', 'Custo por clique', 'Investimento', 'Cliques', 'Impressões'].forEach(t => {
      const th = el('th', '', t);
      th.scope = 'col';
      cabecalho.append(th);
    });
    const corpo = el('tbody');
    corpo.append(cabecalho);
    r.semanas.forEach(s => {
      const tr = el('tr');
      const th = el('th', '', s.rotulo);
      th.scope = 'row';
      tr.append(th, el('td', '', reais(cpcDe(s))), el('td', '', reais(s.custo)), el('td', '', inteiro(s.cliques)), el('td', '', inteiro(s.impressoes)));
      corpo.append(tr);
    });
    tabela.append(corpo);

    const soLeitor = el('div', 'rel-so-leitor');
    soLeitor.append(tabela);
    figura.append(desenho, soLeitor);
    return figura;
  };

  // ---------- leitura dos números em texto ----------
  const analise = (r) => {
    const t = r.total;
    const primeira = r.semanas[0];
    const ultima = r.semanas[r.semanas.length - 1];
    const caixa = el('section', 'rel-analise');
    caixa.append(el('h4', 'rel-subtitulo', 'O que esses números querem dizer'));

    const lista = el('dl', 'rel-leitura');
    const linha = (valor, nome, texto) => {
      const item = el('div', 'rel-leitura-item');
      const dt = el('dt');
      dt.append(el('span', 'rel-leitura-valor', valor), el('span', 'rel-leitura-nome', nome));
      item.append(dt, el('dd', '', texto));
      lista.append(item);
    };
    linha(reais(t.custo), 'investidos', `Valor pago ao Google pelos anúncios em ${r.semanas.length} semanas, de ${r.periodo}. Em média, ${reais(t.custo / r.semanas.length)} por semana.`);
    linha(inteiro(t.impressoes), 'impressões', 'Vezes em que o anúncio apareceu para alguém que pesquisava no Google sobre trabalho sem carteira assinada.');
    linha(inteiro(t.cliques), 'cliques', `Cada clique é uma visita à página da advogada, feita por uma pessoa que procurava esse serviço. A cada 100 vezes em que o anúncio apareceu, ele recebeu cerca de ${Math.round(t.ctr)} cliques.`);
    linha(reais(t.cpc), 'por clique', `Custo médio para levar cada pessoa interessada até a página. O valor caiu ao longo do período: ${reais(primeira.custo / primeira.cliques)} por clique na primeira semana e ${reais(ultima.custo / ultima.cliques)} na última.`);

    caixa.append(lista);
    if (r.estimativa) caixa.append(estimativaDeClientes(r));
    return caixa;
  };

  // ---------- quanto rendeu: pessoas interessadas e pedidos de atendimento estimados ----------
  // A campanha não informa quantas pessoas contrataram a advogada nem o valor de um caso (regra dado-inventado).
  // O que é certo aparece primeiro; o resto é estimativa, com a suposição e a fonte escritas na tela.
  // A taxa de pedidos vem de fonte pública (r.estimativa.fonte). A conta para em pedidos: contratos não têm fonte.
  const estimativaDeClientes = (r) => {
    const t = r.total;
    const e = r.estimativa;
    const umACada = Math.round(100 / e.taxaDePedidos);
    const pedidos = Math.round(t.cliques * e.taxaDePedidos / 100);
    const taxa = e.taxaDePedidos.toLocaleString('pt-BR');
    const fonte = `${e.fonte.nome}, ${e.fonte.relatorio}, ${e.fonte.ano}`;

    const caixa = el('div', 'rel-estimativa');
    caixa.append(el('h4', 'rel-subtitulo', 'Quanto isso rendeu'));

    const lista = el('dl', 'rel-leitura rel-leitura-estimativa');
    const linha = (selo, valor, nome, texto) => {
      const item = el('div', 'rel-leitura-item');
      const dt = el('dt');
      dt.append(el('span', 'rel-selo-estimativa', selo), el('span', 'rel-leitura-valor', valor), el('span', 'rel-leitura-nome', nome));
      item.append(dt, el('dd', '', texto));
      lista.append(item);
    };
    linha('Dado da campanha', inteiro(t.cliques), 'pessoas interessadas', `Foi o que o investimento de ${reais(t.custo)} rendeu: ${inteiro(t.cliques)} visitas à página da advogada, feitas por pessoas que procuravam esse serviço. O Google Ads mostra quem viu e quem clicou, mas não informa quantas dessas pessoas contrataram a advogada.`);
    linha('Estimativa', `Cerca de ${inteiro(pedidos)}`, 'pedidos de atendimento', `Em anúncios de pesquisa de advogados e serviços jurídicos, em média ${taxa}% dos cliques, ou 1 em cada ${umACada}, viram um pedido de atendimento por telefone, formulário ou mensagem (${fonte}). Se esta campanha seguiu essa média, os ${inteiro(t.cliques)} cliques podem ter rendido cerca de ${inteiro(pedidos)} pedidos.`);

    const aviso = el('p', 'rel-estimativa-aviso', `A média é de campanhas de outros escritórios, atendidos por uma empresa dos Estados Unidos. O resultado real depende do atendimento e de cada caso. Fonte da média: `);
    const link = el('a', '', `${e.fonte.relatorio} ${e.fonte.ano}, ${e.fonte.nome}`);
    link.href = e.fonte.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    aviso.append(link, ' (página em inglês).');
    caixa.append(lista, aviso);
    return caixa;
  };

  const relatorioInterativo = (r) => {
    const caixa = el('div', 'vitrine vitrine-relatorio');

    const cab = el('div', 'rel-cabecalho');
    cab.append(el('p', 'rel-rotulo', `Relatório de anúncio · ${r.rede}`), el('h3', 'rel-titulo', r.campanha), el('p', 'rel-periodo', `${r.cliente} · ${r.periodo}`));

    // os três números do período, parados (sem botão)
    const numeros = el('dl', 'rel-numeros');
    [[reais(r.total.custo), 'Investimento'], [inteiro(r.total.cliques), 'Cliques'], [inteiro(r.total.impressoes), 'Impressões']].forEach(([valor, nome]) => {
      const item = el('div', 'rel-numero');
      item.append(el('dt', 'rel-numero-nome', nome), el('dd', 'rel-numero-valor', valor));
      numeros.append(item);
    });

    // como o anúncio aparecia no Google
    const anuncio = el('div', 'rel-anuncio');
    anuncio.append(el('h4', 'rel-subtitulo', 'O anúncio no Google'));
    const cartao = el('div', 'rel-anuncio-cartao');
    cartao.append(el('span', 'rel-anuncio-patrocinado', 'Patrocinado'), el('span', 'rel-anuncio-endereco', r.anuncio.endereco), el('span', 'rel-anuncio-titulo', r.anuncio.titulo), el('span', 'rel-anuncio-texto', r.anuncio.texto));
    anuncio.append(cartao);

    const fonte = el('p', 'rel-fonte', `Números do Google Ads, conferidos em ${r.lidoEm}. Período de ${r.periodo}, em semanas completas.`);

    caixa.append(cab, numeros, graficoSemanas(r), analise(r), anuncio, fonte);
    return caixa;
  };

  window.VitrinePartes.relatorio = { previa: (d, pasta) => previaRelatorio(d), cheia: (d, pasta) => relatorioInterativo(d) };
})();
