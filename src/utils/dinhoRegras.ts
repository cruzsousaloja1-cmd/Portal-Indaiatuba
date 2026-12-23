import type { Comercio, ServicoAutonomo } from '../types';

export type TipoAcaoDinho =
  | 'abrir_planos'
  | 'cadastrar_comercio'
  | 'cadastrar_servico'
  | 'abrir_servicos'
  | 'abrir_painel_profissional'
  | 'abrir_monetizar'
  | 'abrir_meu_saldo'
  | 'abrir_representante'
  | 'abrir_empresas'
  | 'abrir_cupom'
  | 'abrir_noticias';

export interface AcaoDinho {
  id: string;
  tipo: TipoAcaoDinho;
  rotulo: string;
  destaque?: 'primario' | 'ouro' | 'roxo' | 'esmeralda';
}

export interface LugarPublicoDinho {
  id: string;
  nome: string;
  categoria: string;
  endereco: string;
  bairro: string;
  horario?: string;
  urlMapa: string;
  palavrasChave: string[];
}

export interface PlanoResumoDinho {
  id: string;
  nome?: string;
  duracao?: string;
  parcelado?: string;
  valorPix?: string;
}

export interface RespostaRegraDinho {
  resposta: string;
  comerciosIds: string[];
  servicosIds: string[];
  lugares?: LugarPublicoDinho[];
  acoes: AcaoDinho[];
  intencao: string;
}

export interface ContextoBuscaDinho {
  comercios: Comercio[];
  servicos?: ServicoAutonomo[];
  planosConfig?: PlanoResumoDinho[];
}

export const LUGARES_PUBLICOS_INDAIATUBA: LugarPublicoDinho[] = [
  {
    id: 'upa-morada-do-sol',
    nome: 'UPA 24h – Jardim Morada do Sol',
    categoria: 'Saúde Pública',
    endereco: 'Av. Eng. Fábio Roberto Barnabé, 6020',
    bairro: 'Jardim Morada do Sol (CEP 13348-455)',
    horario: 'Atendimento 24 horas',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=UPA+24h+Av+Eng+Fabio+Roberto+Barnabe+6020+Indaiatuba+SP',
    palavrasChave: ['upa', 'upa 24h', 'pronto atendimento', 'morada do sol'],
  },
  {
    id: 'haoc-matriz',
    nome: 'Hospital Augusto de Oliveira Camargo (HAOC) – Matriz',
    categoria: 'Hospital',
    endereco: 'Av. Francisco de Paula Leite, 399',
    bairro: 'Jardim Santa Cruz (CEP 13344-115)',
    horario: 'Tel: (19) 3801-8200',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=HAOC+Av+Francisco+de+Paula+Leite+399+Indaiatuba+SP',
    palavrasChave: ['hospital', 'haoc', 'augusto de oliveira camargo', 'maternidade'],
  },
  {
    id: 'haoc-ps',
    nome: 'HAOC – Pronto-Socorro / Urgência',
    categoria: 'Hospital / Pronto-Socorro',
    endereco: 'Av. Nove de Dezembro, 70',
    bairro: 'Jardim Pedroso (CEP 13343-060)',
    horario: 'Urgência e emergência',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=HAOC+Pronto+Socorro+Av+Nove+de+Dezembro+70+Indaiatuba+SP',
    palavrasChave: ['hospital', 'haoc', 'pronto socorro', 'urgencia', 'emergencia'],
  },
  {
    id: 'prefeitura-indaiatuba',
    nome: 'Prefeitura Municipal de Indaiatuba',
    categoria: 'Órgão Público',
    endereco: 'Av. Eng. Fábio Roberto Barnabé, 2800',
    bairro: 'Jardim Esplanada II (CEP 13331-900)',
    horario: 'Segunda a sexta, das 8h às 17h · Tel: (19) 3834-9000',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Prefeitura+Municipal+Av+Eng+Fabio+Roberto+Barnabe+2800+Indaiatuba+SP',
    palavrasChave: ['prefeitura', 'paco municipal', 'prefeitura municipal'],
  },
  {
    id: 'camara-indaiatuba',
    nome: 'Câmara Municipal de Indaiatuba (Palácio Votura)',
    categoria: 'Órgão Público',
    endereco: 'Rua Humaitá, 1167',
    bairro: 'Centro (CEP 13339-140)',
    horario: 'Segunda a sexta, das 8h às 17h · Tel: (19) 3885-7700',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Camara+Municipal+Rua+Humaita+1167+Indaiatuba+SP',
    palavrasChave: ['camara', 'camara municipal', 'palacio votura', 'vereadores'],
  },
  {
    id: 'rodoviaria-indaiatuba',
    nome: 'Terminal Rodoviário de Indaiatuba (Ver. Maurílio Gonçalves Pinto)',
    categoria: 'Transporte',
    endereco: 'Rua dos Indaiás, 1791',
    bairro: 'Jardim Belo Horizonte (CEP 13342-120)',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Terminal+Rodoviario+Rua+dos+Indaias+1791+Indaiatuba+SP',
    palavrasChave: ['rodoviaria', 'terminal rodoviario', 'onibus'],
  },
  {
    id: 'parque-ecologico',
    nome: 'Parque Ecológico de Indaiatuba (Pref. Dr. Clain Ferrari)',
    categoria: 'Lazer / Parque',
    endereco: 'Av. Eng. Fábio Roberto Barnabé',
    bairro: 'Parque linear (corta vários bairros de Indaiatuba)',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Parque+Ecologico+Indaiatuba+SP',
    palavrasChave: ['parque', 'parque ecologico', 'clain ferrari', 'raia de remo'],
  },
  {
    id: 'feira-noturna-terca',
    nome: 'Feira Livre Noturna (Terça-feira)',
    categoria: 'Feira Livre',
    endereco: 'Rua Martinho Lutero, s/nº (Estacionamento do Parque Ecológico)',
    bairro: 'Jardim Paulista / Jardim Paulistano',
    horario: 'Terças-feiras, das 17h às 23h',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Rua+Martinho+Lutero+Indaiatuba+SP',
    palavrasChave: ['feira', 'feira livre', 'feira noturna', 'feira de terca'],
  },
  {
    id: 'feira-noturna-barco',
    nome: 'Feira Livre Noturna do Barco (Quarta-feira)',
    categoria: 'Feira Livre',
    endereco: 'Av. Eng. Fábio Roberto Barnabé (Estacionamento do Parque Ecológico)',
    bairro: 'Jardim do Vale 2 (próximo ao Parque da Criança / Barco)',
    horario: 'Quartas-feiras, das 17h às 23h',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Parque+da+Crianca+Barco+Av+Eng+Fabio+Roberto+Barnabe+Indaiatuba+SP',
    palavrasChave: ['feira', 'feira livre', 'feira noturna', 'feira do barco', 'feira de quarta'],
  },
];

export function normalizarTextoDinho(valor: string): string {
  return (valor || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PALAVRAS_IGNORADAS = new Set([
  'o',
  'a',
  'os',
  'as',
  'um',
  'uma',
  'uns',
  'umas',
  'de',
  'do',
  'da',
  'dos',
  'das',
  'em',
  'no',
  'na',
  'nos',
  'nas',
  'por',
  'para',
  'pra',
  'pro',
  'com',
  'sem',
  'que',
  'e',
  'ou',
  'eu',
  'voce',
  'me',
  'meu',
  'minha',
  'quero',
  'queria',
  'preciso',
  'procuro',
  'busco',
  'onde',
  'fica',
  'endereco',
  'qual',
  'quais',
  'como',
  'faco',
  'fazer',
  'tem',
  'algum',
  'alguma',
  'aqui',
  'indaiatuba',
  'portal',
  'perto',
  'bom',
  'boa',
  'mais',
  'muito',
  'ver',
  'saber',
  'pode',
  'ajuda',
  'ajudar',
  'favor',
  'porfavor',
  'oi',
  'ola',
  'bomdia',
  'boatarde',
  'boanoite',
  'dinho',
  'falar',
  'achar',
  'encontrar',
  'indicar',
  'indica',
]);

function obterPrecosPlanos(planosConfig?: PlanoResumoDinho[]) {
  const ouro = (planosConfig || []).find((p) => p.id === 'ouro');
  const rubi = (planosConfig || []).find((p) => p.id === 'rubi');

  return {
    ouroParcelado: ouro?.parcelado || '6x R$49,90',
    ouroPix: ouro?.valorPix || 'R$299,40',
    ouroDuracao: ouro?.duracao || '6 meses de divulgação',
    rubiParcelado: rubi?.parcelado || '12x R$49,90',
    rubiPix: rubi?.valorPix || 'R$598,80',
    rubiDuracao: rubi?.duracao || '12 meses completos',
  };
}

function contemAlgum(texto: string, termos: string[]): boolean {
  return termos.some((termo) => {
    const t = normalizarTextoDinho(termo);
    if (!t) return false;
    if (t.includes(' ')) return texto.includes(t);
    return new RegExp(`(^|\\s)${t}(\\s|$)`).test(texto) || (t.length >= 5 && texto.includes(t));
  });
}

function buscarItensPorTermos(
  termos: string[],
  comercios: Comercio[],
  servicos: ServicoAutonomo[]
): { comercios: Comercio[]; servicos: ServicoAutonomo[] } {
  const termosNorm = Array.from(
    new Set(termos.map((t) => normalizarTextoDinho(t)).filter((t) => t.length >= 3))
  );
  if (termosNorm.length === 0) {
    return { comercios: [], servicos: [] };
  }

  const pontuar = (base: string, titulo: string): number => {
    let score = 0;
    for (const termo of termosNorm) {
      if (titulo.includes(termo)) score += 4;
      else if (base.includes(termo)) score += 2;
    }
    return score;
  };

  const comerciosEncontrados = (comercios || [])
    .map((c) => {
      const titulo = normalizarTextoDinho(`${c.nome} ${c.categoria}`);
      const base = normalizarTextoDinho(
        `${c.nome} ${c.categoria} ${c.bairro} ${c.endereco} ${c.descricao || ''} ${c.anuncioTitulo || ''} ${c.anuncioTexto || ''}`
      );
      return { item: c, score: pontuar(base, titulo) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.item);

  const servicosEncontrados = (servicos || [])
    .filter((s) => !s.pausado && s.statusAprovacao === 'aprovado')
    .map((s) => {
      const titulo = normalizarTextoDinho(`${s.nome} ${s.profissao}`);
      const base = normalizarTextoDinho(
        `${s.nome} ${s.profissao} ${s.bairros} ${s.descricao || ''}`
      );
      return { item: s, score: pontuar(base, titulo) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.item);

  return { comercios: comerciosEncontrados, servicos: servicosEncontrados };
}

function buscarLugaresPublicos(norm: string): LugarPublicoDinho[] {
  return LUGARES_PUBLICOS_INDAIATUBA.filter((lugar) =>
    contemAlgum(norm, lugar.palavrasChave)
  );
}

export function buscarPorPerguntaLivreLocal(
  pergunta: string,
  contexto: ContextoBuscaDinho
): RespostaRegraDinho | null {
  const norm = normalizarTextoDinho(pergunta);
  const palavras = norm
    .split(' ')
    .filter((p) => p.length >= 3 && !PALAVRAS_IGNORADAS.has(p));

  if (palavras.length === 0) return null;

  const { comercios, servicos } = buscarItensPorTermos(
    palavras,
    contexto.comercios || [],
    contexto.servicos || []
  );

  if (comercios.length === 0 && servicos.length === 0) {
    return null;
  }

  const partes: string[] = [];
  if (comercios.length > 0 && servicos.length > 0) {
    partes.push(
      `Encontrei ${comercios.length} comércio(s) e ${servicos.length} profissional(is) em Indaiatuba que combinam com sua busca.`
    );
  } else if (comercios.length > 0) {
    partes.push(
      `Encontrei ${comercios.length} opção(ões) de comércio em Indaiatuba para você conferir.`
    );
  } else {
    partes.push(
      `Encontrei ${servicos.length} profissional(is) em Indaiatuba para o que você procura.`
    );
  }

  const acoes: AcaoDinho[] = [];
  if (comercios.length > 0) {
    acoes.push({
      id: 'ver-empresas-busca',
      tipo: 'abrir_empresas',
      rotulo: 'Ver Empresas',
      destaque: 'primario',
    });
  }
  if (servicos.length > 0) {
    acoes.push({
      id: 'ver-servicos-busca',
      tipo: 'abrir_servicos',
      rotulo: 'Ver Serviços',
      destaque: 'roxo',
    });
  }

  return {
    resposta: partes.join(' '),
    comerciosIds: comercios.map((c) => c.id),
    servicosIds: servicos.map((s) => s.id),
    acoes,
    intencao: 'busca_local',
  };
}

export function resolverRegraLocalDinho(
  pergunta: string,
  contexto: ContextoBuscaDinho
): RespostaRegraDinho | null {
  const norm = normalizarTextoDinho(pergunta);
  if (!norm) return null;

  const precos = obterPrecosPlanos(contexto.planosConfig);

  // 1) Lugares públicos oficiais de Indaiatuba (lista fixa verificada)
  const lugaresEncontrados = buscarLugaresPublicos(norm);
  const perguntaEndereco = contemAlgum(norm, [
    'onde fica',
    'endereco',
    'como chegar',
    'localizacao',
    'qual rua',
    'qual o endereco',
    'mapa',
  ]);
  const falaLugarPublicoNaoCadastrado =
    perguntaEndereco &&
    contemAlgum(norm, [
      'poupatempo',
      'delegacia',
      'forum',
      'cartorio',
      'estadio',
      'biblioteca',
      'teatro',
      'museu',
      'cemiterio',
      'correio',
      'correios',
      'inss',
      'detran',
      'ubs',
      'posto de saude',
      'escola',
      'creche',
      'praca',
      'aeroporto',
      'shopping',
      'bosque',
    ]);

  if (lugaresEncontrados.length > 0) {
    return {
      resposta:
        lugaresEncontrados.length === 1
          ? `Aqui está o endereço oficial de ${lugaresEncontrados[0].nome}. Toque em Como chegar para abrir no mapa.`
          : `Encontrei ${lugaresEncontrados.length} endereços oficiais em Indaiatuba. Toque em Como chegar para abrir no mapa.`,
      comerciosIds: [],
      servicosIds: [],
      lugares: lugaresEncontrados,
      acoes: [
        {
          id: 'ver-noticias-local',
          tipo: 'abrir_noticias',
          rotulo: 'Ver Notícias',
          destaque: 'primario',
        },
      ],
      intencao: 'lugar_publico',
    };
  }

  if (falaLugarPublicoNaoCadastrado) {
    const consultaLimpa = encodeURIComponent(`${pergunta.trim()} Indaiatuba SP`);
    return {
      resposta:
        'Esse endereço ainda não está na minha lista oficial fixa de Indaiatuba, e eu não invento endereço. Toque em Como chegar para pesquisar direto no mapa.',
      comerciosIds: [],
      servicosIds: [],
      lugares: [
        {
          id: 'mapa-busca-indaiatuba',
          nome: 'Pesquisar local no mapa',
          categoria: 'Mapa de Indaiatuba',
          endereco: pergunta.trim(),
          bairro: 'Indaiatuba - SP',
          urlMapa: `https://www.google.com/maps/search/?api=1&query=${consultaLimpa}`,
          palavrasChave: [],
        },
      ],
      acoes: [],
      intencao: 'lugar_publico_mapa',
    };
  }

  // 2) Divulgar / cadastrar serviço profissional (antes do painel profissional!)
  const falaDivulgarServico =
    contemAlgum(norm, [
      'cadastrar servico',
      'divulgar servico',
      'anunciar servico',
      'oferecer servico',
      'cadastrar meu servico',
      'divulgar meu servico',
      'anunciar meu servico',
      'oferecer meu servico',
      'trabalho como',
      'presto servico',
      'servico autonomo',
      'profissional autonomo',
    ]) ||
    (contemAlgum(norm, ['divulgar', 'cadastrar', 'anunciar', 'oferecer', 'colocar', 'postar']) &&
      contemAlgum(norm, [
        'servico',
        'servicos',
        'pedreiro',
        'servente',
        'pintor',
        'eletricista',
        'encanador',
        'diarista',
        'faxina',
        'mecanico',
        'autonomo',
      ]));

  if (falaDivulgarServico) {
    return {
      resposta:
        'O cadastro em Serviços é grátis! Você envia foto redonda do profissional, até 4 fotos do seu trabalho, vídeo opcional de até 60 segundos, WhatsApp, bairro e descrição. Depois da aprovação do ADM, seu anúncio já aparece com botão Chamar no WhatsApp.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'cad-servico',
          tipo: 'cadastrar_servico',
          rotulo: 'Cadastrar serviço',
          destaque: 'roxo',
        },
        {
          id: 'ver-servicos',
          tipo: 'abrir_servicos',
          rotulo: 'Ver Serviços',
          destaque: 'primario',
        },
      ],
      intencao: 'divulgar_servico',
    };
  }

  // 3) Painel do profissional já cadastrado
  const falaPainelProfissional = contemAlgum(norm, [
    'meu servico',
    'painel profissional',
    'trocar foto do servico',
    'trocar foto do meu servico',
    'editar meu servico',
    'pausar meu servico',
    'esqueci senha do servico',
    'criar senha do servico',
    'sou profissional',
  ]);
  if (falaPainelProfissional) {
    return {
      resposta:
        'Para gerenciar suas fotos, vídeo, descrição, preço, pausar ou reativar seu anúncio, entre em Sou Profissional, Meu Serviço usando seu WhatsApp e senha.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-painel-prof',
          tipo: 'abrir_painel_profissional',
          rotulo: 'Sou Profissional, Meu Serviço',
          destaque: 'roxo',
        },
        {
          id: 'cad-servico-prof',
          tipo: 'cadastrar_servico',
          rotulo: 'Cadastrar serviço',
          destaque: 'primario',
        },
      ],
      intencao: 'painel_profissional',
    };
  }

  // 4) Vantagens / postar / vale a pena / divulgar no Portal (visão completa!)
  const falaVantagensPostar = contemAlgum(norm, [
    'vantagem',
    'vantagens',
    'beneficio',
    'beneficios',
    'vale a pena',
    'por que anunciar',
    'porque anunciar',
    'por que divulgar',
    'porque divulgar',
    'por que postar',
    'porque postar',
    'postar no portal',
    'postar aqui',
    'quero postar',
    'como postar',
    'ganho postando',
    'ganhar postando',
    'o que ganha',
    'o que eu ganho',
  ]);
  const falaDivulgarGenerico =
    contemAlgum(norm, ['quero divulgar', 'como divulgar', 'como faco para divulgar', 'quero anunciar', 'como anunciar']) &&
    !contemAlgum(norm, ['comercio', 'empresa', 'loja', 'ouro', 'rubi', 'pix', 'cartao', 'pagar', 'preco', 'valor', 'quanto custa']);

  if (falaVantagensPostar || falaDivulgarGenerico) {
    return {
      resposta:
        `Veja as vantagens de participar e postar no Portal Comercial de Indaiatuba:\n` +
        `• Comércio Plano Ouro (${precos.ouroParcelado} ou ${precos.ouroPix} no Pix): anúncio com foto, banner com IA (até 10/mês), vitrine, destaque e WhatsApp direto.\n` +
        `• Comércio Plano Rubi (${precos.rubiParcelado} ou ${precos.rubiPix} no Pix): tudo do Ouro + vídeo com IA (até 30/mês), catálogo completo e selo verificado.\n` +
        `• Serviço Profissional: grátis, com foto redonda, até 4 fotos do trabalho e vídeo opcional de até 60s.\n` +
        `• Monetizador: ganha pontos postando, comentando, com visualizações e indicações (saldo no fechamento do mês).\n` +
        `• Representante: ganha 30% na primeira venda e 10% na renovação dos planos Ouro e Rubi.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'vant-comercio',
          tipo: 'cadastrar_comercio',
          rotulo: 'Cadastrar comércio',
          destaque: 'ouro',
        },
        {
          id: 'vant-servico',
          tipo: 'cadastrar_servico',
          rotulo: 'Cadastrar serviço',
          destaque: 'roxo',
        },
        {
          id: 'vant-monetizar',
          tipo: 'abrir_monetizar',
          rotulo: 'Quero monetizar',
          destaque: 'esmeralda',
        },
        {
          id: 'vant-rep',
          tipo: 'abrir_representante',
          rotulo: 'Ser representante',
          destaque: 'primario',
        },
      ],
      intencao: 'vantagens_portal',
    };
  }

  // 5) Representante / comissão (antes de preço para não misturar)
  const falaRepresentante = contemAlgum(norm, [
    'representante',
    'vender plano',
    'vender planos',
    'comissao',
    'comissoes',
    'painel do representante',
    'seja representante',
    'ser representante',
    'codigo de representante',
  ]);
  if (falaRepresentante) {
    return {
      resposta:
        'Representantes do Portal ganham 30% de comissão na primeira venda e 10% na renovação dos planos:\n' +
        '• Plano Ouro: R$89,82 na 1ª venda e R$29,94 na renovação.\n' +
        '• Plano Rubi: R$179,64 na 1ª venda e R$59,88 na renovação.\n' +
        'Acesse o Painel do Representante para ver seu código, vendas e comissões.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-rep',
          tipo: 'abrir_representante',
          rotulo: 'Painel do Representante',
          destaque: 'primario',
        },
      ],
      intencao: 'representante',
    };
  }

  // 6) Monetizar, pontos, saque e saldo (regra real do Portal)
  const falaMonetizar = contemAlgum(norm, [
    'monetizar',
    'monetizador',
    'ganhar dinheiro',
    'renda extra',
    'fazer dinheiro',
    'ganhar pontos',
    'meus pontos',
    'pontos',
    'meu saldo',
    'saldo',
    'sacar',
    'saque',
    'compartilhe e ganhe',
    'compartilhar e ganhar',
    'quero monetizar',
  ]);
  if (falaMonetizar && !contemAlgum(norm, ['plano ouro', 'plano rubi', 'pagar plano'])) {
    return {
      resposta:
        'Como funciona a monetização no Portal:\n' +
        '• 1ª postagem do dia: 50 pontos.\n' +
        '• 1º comentário do dia: 10 pontos.\n' +
        '• Visualizações válidas: 20 pontos a cada 100 visualizações (sem contar repetidas da própria pessoa).\n' +
        '• Indicação: 200 pontos quando o amigo indicado se cadastra e publica pela 1ª vez.\n' +
        '• Saque via Pix: somente no fechamento do mês, com mínimo de R$20,00 (abaixo disso acumula para o próximo mês).',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-meu-saldo',
          tipo: 'abrir_meu_saldo',
          rotulo: 'Meu Saldo',
          destaque: 'esmeralda',
        },
        {
          id: 'abrir-monetizador',
          tipo: 'abrir_monetizar',
          rotulo: 'Quero monetizar',
          destaque: 'primario',
        },
      ],
      intencao: 'monetizar',
    };
  }

  // 7) Preço, plano, Ouro, Rubi, pagar, Pix, cartão (sem inventar desconto!)
  const falaPlanosPrecos = contemAlgum(norm, [
    'preco',
    'precos',
    'plano',
    'planos',
    'ouro',
    'rubi',
    'pagar',
    'pagamento',
    'pix',
    'cartao',
    'quanto custa',
    'valor',
    'valores',
    'mensalidade',
    'divulgar',
    'divulgacao',
    'anunciar',
    'anuncio',
    'anuncios',
    'sou comercio',
    'cadastrar comercio',
    'cadastrar meu comercio',
    'cadastrar empresa',
    'colocar minha empresa',
    'colocar minha loja',
    'promover minha loja',
    'aparecer no portal',
    'quero vender',
  ]);
  if (falaPlanosPrecos) {
    return {
      resposta:
        `Preços oficiais dos planos do Portal Comercial de Indaiatuba (pagamento via Pix ou cartão, sem desconto promocional fora do que está no Portal):\n` +
        `• Plano Ouro (${precos.ouroDuracao}): ${precos.ouroParcelado} no cartão ou ${precos.ouroPix} no Pix — anúncio com foto, banners com IA (até 10/mês), destaque e WhatsApp.\n` +
        `• Plano Rubi (${precos.rubiDuracao}): ${precos.rubiParcelado} no cartão ou ${precos.rubiPix} no Pix — tudo do Ouro + catálogo completo, selo verificado e até 30 vídeos com IA por mês.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'ver-planos',
          tipo: 'abrir_planos',
          rotulo: 'Ver planos',
          destaque: 'primario',
        },
        {
          id: 'cad-comercio',
          tipo: 'cadastrar_comercio',
          rotulo: 'Cadastrar comércio',
          destaque: 'ouro',
        },
      ],
      intencao: 'planos_precos',
    };
  }

  // 8) Pedir corrida / entregas / mobilidade
  const falaEspecificoCorrida = contemAlgum(norm, [
    'corrida',
    'uber',
    '99',
    'taxi',
    'mototaxi',
    'motoboy',
    'entrega',
    'entregas',
    'mobilidade',
    'motorista',
    'transporte',
    'frete',
    'race',
  ]);
  if (falaEspecificoCorrida) {
    const encontrados = buscarItensPorTermos(
      ['mobilidade', 'corrida', 'entrega', 'motoboy', 'transporte', 'frete', 'race', 'taxi', 'moto'],
      contexto.comercios || [],
      contexto.servicos || []
    );
    const achou = encontrados.comercios.length > 0 || encontrados.servicos.length > 0;
    return {
      resposta: achou
        ? 'Encontrei opções de corrida, mobilidade e entregas cadastradas em Indaiatuba. Toque em WhatsApp para chamar direto ou abra o anúncio.'
        : 'Para pedir corrida ou entrega em Indaiatuba, confira os comércios e motoristas disponíveis em Empresas ou Serviços.',
      comerciosIds: encontrados.comercios.map((c) => c.id),
      servicosIds: encontrados.servicos.map((s) => s.id),
      acoes: [
        {
          id: 'ver-empresas-corrida',
          tipo: 'abrir_empresas',
          rotulo: 'Ver Empresas',
          destaque: 'primario',
        },
        {
          id: 'ver-servicos-corrida',
          tipo: 'abrir_servicos',
          rotulo: 'Ver Serviços',
          destaque: 'roxo',
        },
      ],
      intencao: 'corrida',
    };
  }

  // 9) Buscar profissional / categoria de serviço
  const falaBuscarServico = contemAlgum(norm, [
    'pedreiro',
    'servente',
    'pintor',
    'eletricista',
    'encanador',
    'diarista',
    'faxina',
    'mecanico',
    'jardineiro',
    'marceneiro',
    'serralheiro',
    'ar condicionado',
    'marido de aluguel',
    'servico',
    'servicos',
    'profissional',
    'profissionais',
  ]);
  if (falaBuscarServico) {
    const palavras = norm
      .split(' ')
      .filter((p) => p.length >= 3 && !PALAVRAS_IGNORADAS.has(p));
    const encontrados = buscarItensPorTermos(
      palavras.length > 0 ? palavras : ['servico'],
      contexto.comercios || [],
      contexto.servicos || []
    );
    return {
      resposta:
        encontrados.servicos.length > 0
          ? `Encontrei ${encontrados.servicos.length} profissional(is) cadastrados em Indaiatuba. Você também pode ver a lista completa em Serviços.`
          : 'Você pode encontrar pedreiros, pintores, eletricistas, encanadores, diaristas, mecânicos e outros profissionais cadastrados na aba Serviços.',
      comerciosIds: encontrados.comercios.map((c) => c.id),
      servicosIds: encontrados.servicos.map((s) => s.id),
      acoes: [
        {
          id: 'ver-servicos-cat',
          tipo: 'abrir_servicos',
          rotulo: 'Ver Serviços',
          destaque: 'roxo',
        },
        {
          id: 'cad-servico-cat',
          tipo: 'cadastrar_servico',
          rotulo: 'Cadastrar serviço',
          destaque: 'primario',
        },
      ],
      intencao: 'buscar_servico',
    };
  }

  // 10) Promoções / cupons / sorteios
  if (
    contemAlgum(norm, [
      'cupom',
      'cupons',
      'promocao',
      'promocoes',
      'desconto',
      'sorteio',
      'oferta',
      'ofertas',
    ])
  ) {
    return {
      resposta:
        'As promoções e cupons ativos do dia estão reunidos no Cupom do Dia. Toque abaixo para conferir agora.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-cupom',
          tipo: 'abrir_cupom',
          rotulo: 'Ver Cupom do Dia',
          destaque: 'ouro',
        },
        {
          id: 'ver-empresas-cupom',
          tipo: 'abrir_empresas',
          rotulo: 'Ver Empresas',
          destaque: 'primario',
        },
      ],
      intencao: 'cupom',
    };
  }

  // 11) Notícias / tempo real
  if (
    contemAlgum(norm, [
      'noticia',
      'noticias',
      'tempo real',
      'transito',
      'defesa civil',
      'guarda civil',
      'saae',
      'acontecendo',
    ])
  ) {
    return {
      resposta:
        'As notícias oficiais e atualizadas de Indaiatuba ficam na seção Notícias. Clique abaixo para ler.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-noticias',
          tipo: 'abrir_noticias',
          rotulo: 'Ver Notícias',
          destaque: 'primario',
        },
      ],
      intencao: 'noticias',
    };
  }

  // 12) Empresas / lojas / comércios / catálogo
  if (contemAlgum(norm, ['empresa', 'empresas', 'comercio', 'comercios', 'loja', 'lojas', 'catalogo'])) {
    return {
      resposta:
        'Você pode explorar todas as lojas e comércios aprovados de Indaiatuba na seção Empresas, ou cadastrar o seu nos planos Ouro e Rubi.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-empresas',
          tipo: 'abrir_empresas',
          rotulo: 'Ver Empresas',
          destaque: 'primario',
        },
        {
          id: 'cad-comercio-emp',
          tipo: 'cadastrar_comercio',
          rotulo: 'Cadastrar comércio',
          destaque: 'ouro',
        },
      ],
      intencao: 'empresas',
    };
  }

  // 13) Saudações e menu rápido
  const ehSaudacao = contemAlgum(norm, [
    'oi',
    'ola',
    'opa',
    'eai',
    'e ai',
    'bom dia',
    'boa tarde',
    'boa noite',
    'tudo bem',
    'menu',
    'ajuda',
    'opcoes',
  ]);
  if (ehSaudacao && norm.split(' ').length <= 5) {
    return {
      resposta:
        'Olá! Posso explicar as vantagens e planos do Portal, como monetizar, comissão de representante, endereços oficiais de Indaiatuba (UPA, HAOC, Prefeitura, Câmara, rodoviária, parque e feira), pedir corrida ou encontrar empresas e profissionais. Escolha um atalho ou me pergunte:',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'atalho-comercio',
          tipo: 'cadastrar_comercio',
          rotulo: 'Cadastrar comércio',
          destaque: 'ouro',
        },
        {
          id: 'atalho-servico',
          tipo: 'cadastrar_servico',
          rotulo: 'Cadastrar serviço',
          destaque: 'roxo',
        },
        {
          id: 'atalho-monetizar',
          tipo: 'abrir_monetizar',
          rotulo: 'Quero monetizar',
          destaque: 'esmeralda',
        },
        {
          id: 'atalho-rep',
          tipo: 'abrir_representante',
          rotulo: 'Ser representante',
          destaque: 'primario',
        },
      ],
      intencao: 'saudacao',
    };
  }

  return null;
}
