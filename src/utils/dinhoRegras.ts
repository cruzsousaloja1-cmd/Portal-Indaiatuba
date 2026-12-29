import {
  CATEGORIAS_COMERCIO,
  SAQUE_MINIMO_PIX,
  VALORES_COMISSAO_REPRESENTANTE,
  type Comercio,
  type CupomDoDiaConfig,
  type ServicoAutonomo,
  type VagaEmpregoItem,
} from '../types';

export type TipoAcaoDinho =
  | 'abrir_inicio'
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
  | 'abrir_noticias'
  | 'abrir_voz_do_povo'
  | 'abrir_classificados'
  | 'abrir_vagas'
  | 'criar_curriculo'
  | 'abrir_turismo'
  | 'abrir_conta';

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

export interface FaqDinhoItem {
  id: string;
  pergunta: string;
  palavrasChave: string[];
  resposta: string;
  acaoTipo?: TipoAcaoDinho;
  acaoRotulo?: string;
  ativo: boolean;
  atualizadoEm?: string;
}

export interface PerguntaSemRespostaDinho {
  id: string;
  texto: string;
  vezes: number;
  ultimaEm: string;
  status: 'pendente' | 'aprovada' | 'descartada';
}

export interface DinhoConfigDb {
  faqs: FaqDinhoItem[];
  lugares: LugarPublicoDinho[];
  perguntasSemResposta: PerguntaSemRespostaDinho[];
  atualizadoEm?: string;
}

export interface PlanoResumoDinho {
  id: string;
  nome?: string;
  duracao?: string;
  parcelado?: string;
  valorPix?: string;
}

export interface NoticiaResumoDinho {
  id?: string;
  titulo: string;
  categoria?: string;
  fonteNome?: string;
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
  cupomConfig?: CupomDoDiaConfig | null;
  noticiasReais?: NoticiaResumoDinho[];
  vagasReais?: VagaEmpregoItem[];
  saqueMinimoPix?: number;
  limiteBannersOuro?: number;
  limiteBannersRubi?: number;
  limiteVideosRubi?: number;
  faqsAdm?: FaqDinhoItem[];
  lugaresAdm?: LugarPublicoDinho[];
}

export const OPCOES_ACAO_DINHO: Array<{ tipo: TipoAcaoDinho; rotulo: string }> = [
  { tipo: 'abrir_inicio', rotulo: 'Abrir Início' },
  { tipo: 'abrir_planos', rotulo: 'Ver Planos (Ouro e Rubi)' },
  { tipo: 'cadastrar_comercio', rotulo: 'Cadastrar comércio' },
  { tipo: 'abrir_empresas', rotulo: 'Ver Empresas' },
  { tipo: 'abrir_servicos', rotulo: 'Ver Serviços' },
  { tipo: 'cadastrar_servico', rotulo: 'Cadastrar serviço' },
  { tipo: 'abrir_painel_profissional', rotulo: 'Sou Profissional, Meu Serviço' },
  { tipo: 'abrir_monetizar', rotulo: 'Quero monetizar' },
  { tipo: 'abrir_meu_saldo', rotulo: 'Meu Saldo' },
  { tipo: 'abrir_representante', rotulo: 'Painel do Representante' },
  { tipo: 'abrir_noticias', rotulo: 'Ver Notícias' },
  { tipo: 'abrir_cupom', rotulo: 'Ver Cupons' },
  { tipo: 'abrir_classificados', rotulo: 'Ver Classificados' },
  { tipo: 'abrir_vagas', rotulo: 'Ver Vagas' },
  { tipo: 'criar_curriculo', rotulo: 'Criar currículo grátis' },
  { tipo: 'abrir_turismo', rotulo: 'Ver Turismo' },
  { tipo: 'abrir_voz_do_povo', rotulo: 'Abrir Voz do Povo' },
  { tipo: 'abrir_conta', rotulo: 'Abrir Conta' },
];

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

export const FAQS_PADRAO_DINHO: FaqDinhoItem[] = [];

export function normalizarTextoDinho(valor: string): string {
  return (valor || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pareceDadosSensiveisDinho(texto: string): boolean {
  const bruto = texto || '';
  const digitos = bruto.replace(/\D/g, '');
  const norm = normalizarTextoDinho(bruto);
  // CPF (11 dígitos), cartão (13-19 dígitos), ou envio explícito de senha/cvv/token
  if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(bruto)) return true;
  if (/\b(?:\d[\s-]?){13,19}\b/.test(bruto)) return true;
  if (
    digitos.length >= 6 &&
    contemAlgum(norm, ['minha senha e', 'senha e', 'meu cpf e', 'cpf e', 'cvv', 'codigo de seguranca'])
  ) {
    return true;
  }
  return false;
}

export function sanitizarPerguntaParaLogDinho(texto: string): string | null {
  const limpa = (texto || '').trim().replace(/\s+/g, ' ').slice(0, 180);
  if (limpa.length < 3) return null;
  if (pareceDadosSensiveisDinho(limpa)) return null;
  return limpa;
}

function formatarReais(valor: number): string {
  return `R$${valor.toFixed(2).replace('.', ',')}`;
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
  'funciona',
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
  'hoje',
]);

function obterDadosPlanos(contexto: ContextoBuscaDinho) {
  const ouro = (contexto.planosConfig || []).find((p) => p.id === 'ouro');
  const rubi = (contexto.planosConfig || []).find((p) => p.id === 'rubi');

  return {
    ouroParcelado: ouro?.parcelado || '6x R$49,90',
    ouroPix: ouro?.valorPix || formatarReais(VALORES_COMISSAO_REPRESENTANTE.ouro.valorPlano),
    ouroDuracao: ouro?.duracao || '6 meses de divulgação',
    rubiParcelado: rubi?.parcelado || '12x R$49,90',
    rubiPix: rubi?.valorPix || formatarReais(VALORES_COMISSAO_REPRESENTANTE.rubi.valorPlano),
    rubiDuracao: rubi?.duracao || '12 meses completos',
    limiteBannersOuro: contexto.limiteBannersOuro ?? 10,
    limiteBannersRubi: contexto.limiteBannersRubi ?? 30,
    limiteVideosRubi: contexto.limiteVideosRubi ?? 30,
    saqueMinimo: formatarReais(contexto.saqueMinimoPix ?? SAQUE_MINIMO_PIX),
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

function buscarLugaresPublicos(
  norm: string,
  lugaresBase: LugarPublicoDinho[]
): LugarPublicoDinho[] {
  return lugaresBase.filter((lugar) => {
    const termos = [
      ...(lugar.palavrasChave || []),
      normalizarTextoDinho(lugar.nome),
    ].filter((t) => t.length >= 3);
    return contemAlgum(norm, termos);
  });
}

function buscarFaqAdm(
  norm: string,
  faqsAdm?: FaqDinhoItem[]
): RespostaRegraDinho | null {
  if (!Array.isArray(faqsAdm) || faqsAdm.length === 0) return null;

  const ativas = faqsAdm.filter((f) => f && f.ativo && f.resposta?.trim());
  for (const faq of ativas) {
    const pergNorm = normalizarTextoDinho(faq.pergunta || '');
    const chaves = (faq.palavrasChave || [])
      .map((k) => normalizarTextoDinho(k))
      .filter((k) => k.length >= 3);

    const batePergunta = pergNorm.length >= 4 && (norm === pergNorm || norm.includes(pergNorm));
    const bateChaves = chaves.length > 0 && contemAlgum(norm, chaves);

    if (batePergunta || bateChaves) {
      const acoes: AcaoDinho[] = faq.acaoTipo
        ? [
            {
              id: `faq-acao-${faq.id}`,
              tipo: faq.acaoTipo,
              rotulo:
                faq.acaoRotulo?.trim() ||
                OPCOES_ACAO_DINHO.find((o) => o.tipo === faq.acaoTipo)?.rotulo ||
                'Abrir',
              destaque: 'primario',
            },
          ]
        : [];
      return {
        resposta: faq.resposta.trim(),
        comerciosIds: [],
        servicosIds: [],
        acoes,
        intencao: 'faq_adm',
      };
    }
  }
  return null;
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
      `Encontrei ${comercios.length} empresa(s) e ${servicos.length} profissional(is) cadastrados em Indaiatuba.`
    );
  } else if (comercios.length > 0) {
    partes.push(
      `Encontrei ${comercios.length} empresa(s) real(is) cadastrada(s) em Indaiatuba.`
    );
  } else {
    partes.push(
      `Encontrei ${servicos.length} profissional(is) real(is) cadastrado(s) em Indaiatuba.`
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

  // 0) Proteção: nunca pedir/aceitar senha, CPF ou dados de pagamento no chat
  if (pareceDadosSensiveisDinho(pergunta)) {
    return {
      resposta:
        'Por segurança, nunca envie senha, CPF, número de cartão ou dados de pagamento aqui no chat. Use sempre as telas oficiais de Conta e Planos do Portal.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-conta-segura',
          tipo: 'abrir_conta',
          rotulo: 'Abrir Conta',
          destaque: 'primario',
        },
      ],
      intencao: 'alerta_seguranca',
    };
  }

  // 1) FAQs aprovadas pelo ADM (prioridade máxima; Dinho só usa o que o ADM aprovou)
  const faqAdm = buscarFaqAdm(norm, contexto.faqsAdm);
  if (faqAdm) return faqAdm;

  const dados = obterDadosPlanos(contexto);
  const comerciosLista = Array.isArray(contexto.comercios) ? contexto.comercios : [];
  const servicosAtivos = (contexto.servicos || []).filter(
    (s) => !s.pausado && s.statusAprovacao === 'aprovado'
  );
  const noticiasLista = Array.isArray(contexto.noticiasReais) ? contexto.noticiasReais : [];
  const lugaresBase =
    Array.isArray(contexto.lugaresAdm) && contexto.lugaresAdm.length > 0
      ? contexto.lugaresAdm
      : LUGARES_PUBLICOS_INDAIATUBA;

  // 2) Lugares públicos oficiais de Indaiatuba (lista fixa / editável no ADM)
  const lugaresEncontrados = buscarLugaresPublicos(norm, lugaresBase);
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
          ? `Endereço oficial de ${lugaresEncontrados[0].nome}. Toque em Como chegar para abrir no mapa.`
          : `Encontrei ${lugaresEncontrados.length} endereços oficiais cadastrados em Indaiatuba. Toque em Como chegar para abrir no mapa.`,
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
        'Não tenho esse endereço na minha lista oficial de Indaiatuba e não invento dados. Toque em Como chegar para buscar no mapa.',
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

  // 3) Dados vivos: contagens reais, categorias reais, cupom real
  if (
    contemAlgum(norm, [
      'quantas empresas',
      'quantos comercios',
      'quantas lojas',
      'quantos profissionais',
      'quantos servicos',
      'quantas noticias',
      'quantidade de empresas',
      'total de empresas',
    ])
  ) {
    return {
      resposta:
        `Hoje o Portal tem dados reais carregados:\n` +
        `• Empresas cadastradas e aprovadas: ${comerciosLista.length}\n` +
        `• Profissionais ativos em Serviços: ${servicosAtivos.length}\n` +
        `• Notícias publicadas na lista atual: ${noticiasLista.length}\n` +
        `• Cupom do Dia ativo: ${contexto.cupomConfig?.comercioId ? '1 cupom disponível' : 'nenhum ativo agora'}.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'vivos-emp', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'primario' },
        { id: 'vivos-srv', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'roxo' },
        { id: 'vivos-not', tipo: 'abrir_noticias', rotulo: 'Ver Notícias', destaque: 'esmeralda' },
      ],
      intencao: 'dados_vivos_contagem',
    };
  }

  if (contemAlgum(norm, ['quais categorias', 'categorias existem', 'lista de categorias', 'tem categoria'])) {
    const categoriasExistentes = Array.from(
      new Set([
        ...CATEGORIAS_COMERCIO,
        ...comerciosLista.map((c) => c.categoria).filter(Boolean),
      ])
    );
    return {
      resposta: `Categorias de empresas disponíveis no Portal: ${categoriasExistentes.join(', ')}. Em Serviços também há Pedreiro, Servente, Pintor, Eletricista, Encanador, Diarista, Mecânico e Outros.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'cat-emp', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'primario' },
        { id: 'cat-srv', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'roxo' },
      ],
      intencao: 'dados_vivos_categorias',
    };
  }

  // 4) Conta: entrar, sair, esqueci senha de cada tipo, trocar WhatsApp, excluir conta
  const falaConta = contemAlgum(norm, [
    'esqueci senha',
    'esqueci a senha',
    'recuperar senha',
    'redefinir senha',
    'trocar senha',
    'excluir conta',
    'apagar conta',
    'deletar conta',
    'cancelar conta',
    'trocar whatsapp',
    'mudar whatsapp',
    'alterar whatsapp',
    'como sair',
    'fazer logout',
    'como entrar',
    'fazer login',
    'minha conta',
    'onde fica a conta',
  ]);
  if (falaConta && !contemAlgum(norm, ['meu servico', 'painel profissional'])) {
    return {
      resposta:
        'Sobre sua Conta no Portal:\n' +
        '• Entrar/Sair: toque em Conta no menu inferior (ou no seu painel ativo e em Sair).\n' +
        '• Esqueci senha: Comércio/Monetizador/Representante pedem ajuda ao ADM se perderem o acesso; Profissional sem senha usa o primeiro acesso em Sou Profissional, Meu Serviço (confirmando pelo WhatsApp cadastrado).\n' +
        '• Trocar WhatsApp: Profissional altera no painel (volta para aprovação do ADM). Comércio altera no perfil ou com o ADM.\n' +
        '• Excluir conta: por segurança, solicite a exclusão direto ao ADM. Nunca envie senha ou CPF aqui no chat.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'conta-btn', tipo: 'abrir_conta', rotulo: 'Abrir Conta', destaque: 'primario' },
        {
          id: 'conta-prof-btn',
          tipo: 'abrir_painel_profissional',
          rotulo: 'Sou Profissional, Meu Serviço',
          destaque: 'roxo',
        },
      ],
      intencao: 'conta_suporte',
    };
  }

  // 5) Editar comércio / logo / foto / WhatsApp / renovação / sem pagar sem acesso
  const falaEditarOuRenovarComercio = contemAlgum(norm, [
    'editar comercio',
    'trocar logo',
    'trocar foto do comercio',
    'renovar plano',
    'renovacao',
    'sem pagar',
    'nao paguei',
    'limite de banner',
    'limite banner',
    'quantos banners',
    'quantos videos',
    'catalogo so rubi',
    'video so rubi',
    'como funciona comercio',
    'passo a passo comercio',
  ]);
  if (falaEditarOuRenovarComercio) {
    return {
      resposta:
        `Regras do Comércio no Portal:\n` +
        `• Passo a passo: escolha Ouro ou Rubi, envie o cadastro, faça o pagamento (Pix ou cartão) e aguarde aprovação do ADM. Sem pagamento aprovado não libera acesso.\n` +
        `• Banners com IA: até ${dados.limiteBannersOuro}/mês no Ouro e até ${dados.limiteBannersRubi}/mês no Rubi.\n` +
        `• Vídeo com IA e Catálogo: exclusivos do Plano Rubi (até ${dados.limiteVideosRubi} vídeos/mês).\n` +
        `• Edição de foto/logo/WhatsApp: pela sua conta de comércio ou solicitando ao ADM.\n` +
        `• Renovação: ao vencer o período (6 meses Ouro / 12 meses Rubi), renove direto na tela de Planos.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'edit-planos', tipo: 'abrir_planos', rotulo: 'Ver Planos', destaque: 'primario' },
        { id: 'edit-conta', tipo: 'abrir_conta', rotulo: 'Abrir Conta', destaque: 'ouro' },
      ],
      intencao: 'comercio_regras',
    };
  }

  // 6) Divulgar / cadastrar serviço profissional (antes do painel profissional!)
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
        'Serviço profissional é grátis! No cadastro você coloca foto redonda, até 4 fotos do trabalho, vídeo opcional de até 60s, WhatsApp e cria sua senha. Após aprovação do ADM, seu anúncio aparece em Serviços. Depois, você entra em Sou Profissional, Meu Serviço para trocar foto, vídeo ou pausar quando quiser.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'cad-servico', tipo: 'cadastrar_servico', rotulo: 'Cadastrar serviço', destaque: 'roxo' },
        { id: 'ver-servicos', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'primario' },
      ],
      intencao: 'divulgar_servico',
    };
  }

  // 7) Painel do profissional já cadastrado
  const falaPainelProfissional = contemAlgum(norm, [
    'meu servico',
    'painel profissional',
    'trocar foto do servico',
    'trocar foto do meu servico',
    'trocar video',
    'editar meu servico',
    'pausar meu servico',
    'pausar servico',
    'esqueci senha do servico',
    'criar senha do servico',
    'sou profissional',
  ]);
  if (falaPainelProfissional) {
    return {
      resposta:
        'Em Sou Profissional, Meu Serviço você entra com WhatsApp e senha para trocar foto redonda, 4 fotos do trabalho, vídeo até 60s, descrição, preço, pausar ou reativar. Mudar nome, profissão ou WhatsApp volta para conferência do ADM.',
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

  // 8) O que é o Portal / para quem serve / como funciona cada área
  const falaSobrePortal = contemAlgum(norm, [
    'o que e o portal',
    'que portal e esse',
    'para que serve',
    'pra que serve',
    'para quem serve',
    'como funciona o portal',
    'o que tem no portal',
    'como usar o portal',
    'como funciona a busca',
    'como voce funciona',
    'quem e voce',
    'o que e o dinho',
  ]);
  if (falaSobrePortal) {
    return {
      resposta:
        'O INDAIÁ VIEWS — Portal de Indaiatuba conecta moradores, empresas e profissionais da cidade em um só lugar:\n' +
        '• Início: capa da cidade, busca, destaques, feed e notícias.\n' +
        '• Empresas e Serviços: comércios (Ouro/Rubi) e profissionais autônomos grátis.\n' +
        '• Notícias, Vagas, Turismo e Classificados: notícias automáticas de fontes oficiais e publicações locais.\n' +
        '• Cupons e Voz do Povo: promoções do dia e espaço para reclamar ou elogiar.\n' +
        '• Dinho: eu ajudo com informações reais e botões para cada tela.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'sobre-inicio', tipo: 'abrir_inicio', rotulo: 'Abrir Início', destaque: 'primario' },
        { id: 'sobre-emp', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'ouro' },
        { id: 'sobre-srv', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'roxo' },
      ],
      intencao: 'sobre_portal',
    };
  }

  // 9) Voz do Povo (como reclamar e elogiar)
  if (contemAlgum(norm, ['voz do povo', 'reclamar', 'reclamacao', 'elogiar', 'elogio', 'denuncia', 'sugestao bairro'])) {
    return {
      resposta:
        'Na seção Voz do Povo você pode publicar reclamações, elogios e pedidos sobre bairros de Indaiatuba para dar visibilidade à comunidade. Toque abaixo para abrir.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-voz', tipo: 'abrir_voz_do_povo', rotulo: 'Abrir Voz do Povo', destaque: 'primario' },
      ],
      intencao: 'voz_do_povo',
    };
  }

  // 10) Classificados
  if (contemAlgum(norm, ['classificado', 'classificados', 'vender usado', 'desapego'])) {
    return {
      resposta:
        'Na seção Classificados você acompanha anúncios publicados no feed da cidade. Para publicar o seu, entre na sua Conta ou cadastre um comércio para ter destaque.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-classif', tipo: 'abrir_classificados', rotulo: 'Ver Classificados', destaque: 'primario' },
        { id: 'classif-conta', tipo: 'abrir_conta', rotulo: 'Abrir Conta', destaque: 'ouro' },
      ],
      intencao: 'classificados',
    };
  }

  // 11) Vagas / Empregos / Currículo (somente dados reais!)
  if (
    contemAlgum(norm, [
      'vaga',
      'vagas',
      'emprego',
      'empregos',
      'curriculo',
      'contratar',
      'aprendiz',
      'pcd',
      'sem experiencia',
      'primeiro emprego',
    ])
  ) {
    const vagasReais = contexto.vagasReais || [];
    const pediuCurriculo = contemAlgum(norm, ['curriculo', 'como fazer curriculo', 'montar curriculo']);
    if (pediuCurriculo) {
      return {
        resposta:
          'Você pode montar seu currículo grátis com IA aqui no Portal! Preencha apenas seus dados reais (nome, WhatsApp, cargo, experiência, cursos e habilidades). A IA organiza o texto sem inventar nada, você baixa em PDF e envia para as vagas.',
        comerciosIds: [],
        servicosIds: [],
        acoes: [
          { id: 'criar-curriculo', tipo: 'criar_curriculo', rotulo: 'Criar currículo grátis', destaque: 'esmeralda' },
          { id: 'abrir-vagas-cur', tipo: 'abrir_vagas', rotulo: 'Ver Vagas', destaque: 'primario' },
        ],
        intencao: 'curriculo',
      };
    }

    const querSemExp = contemAlgum(norm, ['sem experiencia', 'primeiro emprego']);
    const querPcd = contemAlgum(norm, ['pcd', 'deficiencia']);
    const querAprendiz = contemAlgum(norm, ['aprendiz', 'jovem aprendiz']);
    const palavrasStop = new Set([
      'vaga', 'vagas', 'emprego', 'empregos', 'de', 'da', 'do', 'em', 'indaiatuba',
      'tem', 'alguma', 'algum', 'quero', 'procuro', 'busco', 'para', 'com', 'sem',
      'experiencia', 'primeiro', 'jovem', 'aprendiz', 'pcd', 'hoje', 'agora', 'aberta', 'abertas',
    ]);
    const termosBusca = norm
      .split(/[^a-z0-9]+/)
      .filter((p) => p.length >= 3 && !palavrasStop.has(p));

    const filtradas = vagasReais.filter((v) => {
      if (querSemExp && !v.semExperiencia) return false;
      if (querPcd && !v.pcd) return false;
      if (querAprendiz && !v.jovemAprendiz) return false;
      if (termosBusca.length > 0) {
        const textoVaga = normalizarTextoDinho(
          `${v.titulo} ${v.area} ${v.empresa} ${v.bairroOuCidade} ${v.requisitos}`
        );
        return termosBusca.some((t) => textoVaga.includes(t));
      }
      return true;
    });

    if (filtradas.length > 0) {
      const top = filtradas.slice(0, 4);
      const listaTxt = top
        .map(
          (v) =>
            `• ${v.titulo}${v.quantidade && v.quantidade > 1 ? ` (${v.quantidade} vagas)` : ''} — ${v.fonteNome}${v.salario && v.salario !== 'A combinar' ? ` · ${v.salario}` : ''}`
        )
        .join('\n');
      return {
        resposta: `Encontrei ${filtradas.length} vaga(s) real(is) agora:\n${listaTxt}\nToque em Ver Vagas para filtrar ou em Criar currículo grátis para se candidatar.`,
        comerciosIds: [],
        servicosIds: [],
        acoes: [
          { id: 'abrir-vagas', tipo: 'abrir_vagas', rotulo: 'Ver Vagas', destaque: 'primario' },
          { id: 'criar-cur-vaga', tipo: 'criar_curriculo', rotulo: 'Criar currículo grátis', destaque: 'esmeralda' },
        ],
        intencao: 'vagas',
      };
    }

    return {
      resposta:
        vagasReais.length > 0
          ? `Não encontrei vaga aberta agora com esse filtro nas fontes oficiais (${vagasReais.length} vagas carregadas no total). Veja todas as oportunidades ou deixe seu currículo pronto grátis com IA!`
          : 'As vagas reais do PAT Indaiatuba, Prefeitura e Empresas do Portal ficam na seção Empregos. Você também pode criar seu currículo grátis com IA!',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-vagas', tipo: 'abrir_vagas', rotulo: 'Ver Vagas', destaque: 'primario' },
        { id: 'criar-cur-vaga', tipo: 'criar_curriculo', rotulo: 'Criar currículo grátis', destaque: 'esmeralda' },
      ],
      intencao: 'vagas',
    };
  }

  // 12) Turismo
  if (contemAlgum(norm, ['turismo', 'passear', 'ponto turistico', 'pontos turisticos', 'o que fazer em indaiatuba'])) {
    return {
      resposta:
        'Na seção Turismo você encontra destaques de lazer e notícias da cidade. Também tenho endereços oficiais do Parque Ecológico e das Feiras Livres se você pedir!',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-turismo', tipo: 'abrir_turismo', rotulo: 'Ver Turismo', destaque: 'esmeralda' },
      ],
      intencao: 'turismo',
    };
  }

  // 13) Vantagens / postar / vale a pena / divulgar no Portal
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
        `Vantagens de postar e participar do INDAIÁ VIEWS — Portal de Indaiatuba:\n` +
        `• Comércio Ouro (${dados.ouroParcelado} ou ${dados.ouroPix} no Pix): foto, até ${dados.limiteBannersOuro} banners IA/mês, vitrine e WhatsApp.\n` +
        `• Comércio Rubi (${dados.rubiParcelado} ou ${dados.rubiPix} no Pix): tudo do Ouro + catálogo e até ${dados.limiteVideosRubi} vídeos IA/mês.\n` +
        `• Serviço Profissional: grátis, com foto redonda, 4 fotos e vídeo até 60s.\n` +
        `• Monetizador: ganha pontos postando, comentando, com visualizações e indicações.\n` +
        `• Representante: ganha 40% na 1ª venda e 40% na renovação (após pagamento confirmado pelo ADM).`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'vant-comercio', tipo: 'cadastrar_comercio', rotulo: 'Cadastrar comércio', destaque: 'ouro' },
        { id: 'vant-servico', tipo: 'cadastrar_servico', rotulo: 'Cadastrar serviço', destaque: 'roxo' },
        { id: 'vant-monetizar', tipo: 'abrir_monetizar', rotulo: 'Quero monetizar', destaque: 'esmeralda' },
        { id: 'vant-rep', tipo: 'abrir_representante', rotulo: 'Ser representante', destaque: 'primario' },
      ],
      intencao: 'vantagens_portal',
    };
  }

  // 14) Representante / comissão
  const falaRepresentante = contemAlgum(norm, [
    'representante',
    'vender plano',
    'vender planos',
    'comissao',
    'comissoes',
    'a receber',
    'codigo travado',
    'compartilhar link',
    'painel do representante',
    'seja representante',
    'ser representante',
    'codigo de representante',
  ]);
  if (falaRepresentante) {
    return {
      resposta:
        `Representante do Portal:\n` +
        `• Comissão: 40% na 1ª venda e 40% na renovação (só vira saldo após confirmação do pagamento pelo ADM).\n` +
        `• Ouro: ${formatarReais(VALORES_COMISSAO_REPRESENTANTE.ouro.comissaoPrimeira)} (1ª) / ${formatarReais(VALORES_COMISSAO_REPRESENTANTE.ouro.comissaoRenovacao)} (renovação).\n` +
        `• Rubi: ${formatarReais(VALORES_COMISSAO_REPRESENTANTE.rubi.comissaoPrimeira)} (1ª) / ${formatarReais(VALORES_COMISSAO_REPRESENTANTE.rubi.comissaoRenovacao)} (renovação).\n` +
        `• Código travado: no Painel você copia seu link e acompanha valores a receber e pagos.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-rep', tipo: 'abrir_representante', rotulo: 'Painel do Representante', destaque: 'primario' },
      ],
      intencao: 'representante',
    };
  }

  // 15) Monetizar, pontos, saque e saldo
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
    'link de indicacao',
    'indicar amigo',
    'compartilhe e ganhe',
    'compartilhar e ganhar',
    'quero monetizar',
  ]);
  if (falaMonetizar && !contemAlgum(norm, ['plano ouro', 'plano rubi', 'pagar plano'])) {
    return {
      resposta:
        `Como funciona o Monetizador:\n` +
        `• 1ª postagem do dia: 50 pontos | 1º comentário do dia: 10 pontos.\n` +
        `• Visualizações válidas: 20 pontos a cada 100 visualizações.\n` +
        `• Link de indicação: 200 pontos quando o amigo se cadastra e publica.\n` +
        `• Conversão e saque Pix: no fechamento do mês, mínimo de ${dados.saqueMinimo} (abaixo disso acumula para o próximo mês).`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-meu-saldo', tipo: 'abrir_meu_saldo', rotulo: 'Meu Saldo', destaque: 'esmeralda' },
        { id: 'abrir-monetizador', tipo: 'abrir_monetizar', rotulo: 'Quero monetizar', destaque: 'primario' },
      ],
      intencao: 'monetizar',
    };
  }

  // 16) Preço, plano, Ouro, Rubi, pagar, Pix, cartão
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
        `Preços oficiais atuais (Pix ou cartão, sem inventar desconto):\n` +
        `• Plano Ouro (${dados.ouroDuracao}): ${dados.ouroParcelado} no cartão ou ${dados.ouroPix} no Pix — foto, até ${dados.limiteBannersOuro} banners IA/mês, vitrine e WhatsApp.\n` +
        `• Plano Rubi (${dados.rubiDuracao}): ${dados.rubiParcelado} no cartão ou ${dados.rubiPix} no Pix — tudo do Ouro + catálogo e até ${dados.limiteVideosRubi} vídeos IA/mês.\n` +
        `Sem pagamento aprovado não libera acesso.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'ver-planos', tipo: 'abrir_planos', rotulo: 'Ver planos', destaque: 'primario' },
        { id: 'cad-comercio', tipo: 'cadastrar_comercio', rotulo: 'Cadastrar comércio', destaque: 'ouro' },
      ],
      intencao: 'planos_precos',
    };
  }

  // 17) Pedir corrida / entregas / mobilidade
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
      comerciosLista,
      servicosAtivos
    );
    const achou = encontrados.comercios.length > 0 || encontrados.servicos.length > 0;
    return {
      resposta: achou
        ? 'Encontrei opções reais de corrida, mobilidade e entrega em Indaiatuba. Toque em WhatsApp para chamar direto.'
        : 'Não achei uma empresa de corrida cadastrada agora na lista local. Confira Empresas e Serviços para ver novidades.',
      comerciosIds: encontrados.comercios.map((c) => c.id),
      servicosIds: encontrados.servicos.map((s) => s.id),
      acoes: [
        { id: 'ver-empresas-corrida', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'primario' },
        { id: 'ver-servicos-corrida', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'roxo' },
      ],
      intencao: 'corrida',
    };
  }

  // 18) Promoções / cupons (lê cupomConfig real!)
  if (contemAlgum(norm, ['cupom', 'cupons', 'promocao', 'promocoes', 'desconto', 'sorteio', 'oferta', 'ofertas'])) {
    const temCupom = Boolean(contexto.cupomConfig?.comercioId);
    const detalhesCupom = [
      contexto.cupomConfig?.titulo,
      contexto.cupomConfig?.precoNovo ? `por ${contexto.cupomConfig.precoNovo}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    const msgCupom = temCupom
      ? `Há um Cupom do Dia ativo agora${detalhesCupom ? `: ${detalhesCupom}` : ''}. Toque em Ver Cupons para resgatar e usar no comércio.`
      : 'Não há cupom ativo no momento. Toque em Ver Cupons ou Empresas para acompanhar novas ofertas reais.';
    return {
      resposta: msgCupom,
      comerciosIds: contexto.cupomConfig?.comercioId ? [contexto.cupomConfig.comercioId] : [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-cupom', tipo: 'abrir_cupom', rotulo: 'Ver Cupons', destaque: 'ouro' },
        { id: 'ver-empresas-cupom', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'primario' },
      ],
      intencao: 'cupom',
    };
  }

  // 19) Notícias automáticas de fontes reais
  if (contemAlgum(norm, ['noticia', 'noticias', 'tempo real', 'transito', 'defesa civil', 'guarda civil', 'saae', 'acontecendo'])) {
    return {
      resposta:
        `As Notícias de Indaiatuba atualizam automaticamente de fontes reais (Prefeitura, Câmara, Defesa Civil, Guarda Civil, SAAE e jornais locais). ` +
        `Agora há ${noticiasLista.length} notícia(s) carregada(s).`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-noticias', tipo: 'abrir_noticias', rotulo: 'Ver Notícias', destaque: 'primario' },
      ],
      intencao: 'noticias',
    };
  }

  // 20) Buscar profissional / categoria de serviço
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
      comerciosLista,
      servicosAtivos
    );
    return {
      resposta:
        encontrados.servicos.length > 0
          ? `Encontrei ${encontrados.servicos.length} profissional(is) cadastrado(s) em Indaiatuba.`
          : 'Não achei esse profissional agora na lista carregada. Abra Serviços para ver todos ou cadastre o seu grátis.',
      comerciosIds: encontrados.comercios.map((c) => c.id),
      servicosIds: encontrados.servicos.map((s) => s.id),
      acoes: [
        { id: 'ver-servicos-cat', tipo: 'abrir_servicos', rotulo: 'Ver Serviços', destaque: 'roxo' },
        { id: 'cad-servico-cat', tipo: 'cadastrar_servico', rotulo: 'Cadastrar serviço', destaque: 'primario' },
      ],
      intencao: 'buscar_servico',
    };
  }

  // 21) Empresas / lojas / comércios / catálogo
  if (contemAlgum(norm, ['empresa', 'empresas', 'comercio', 'comercios', 'loja', 'lojas', 'catalogo'])) {
    return {
      resposta:
        `Temos ${comerciosLista.length} empresa(s) carregada(s) em Indaiatuba agora. Toque em Ver Empresas para buscar por nome, categoria ou bairro.`,
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'abrir-empresas', tipo: 'abrir_empresas', rotulo: 'Ver Empresas', destaque: 'primario' },
        { id: 'cad-comercio-emp', tipo: 'cadastrar_comercio', rotulo: 'Cadastrar comércio', destaque: 'ouro' },
      ],
      intencao: 'empresas',
    };
  }

  // 22) Saudações e menu rápido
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
        'Olá! Sou o Dinho do INDAIÁ VIEWS. Posso explicar tudo sobre o Portal de Indaiatuba (Ouro/Rubi, Serviços grátis, Monetizador, Representante, Conta, Notícias, Cupons, Vagas, Voz do Povo), mostrar dados reais ou endereços oficiais da cidade. Escolha um atalho:',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        { id: 'atalho-comercio', tipo: 'cadastrar_comercio', rotulo: 'Cadastrar comércio', destaque: 'ouro' },
        { id: 'atalho-servico', tipo: 'cadastrar_servico', rotulo: 'Cadastrar serviço', destaque: 'roxo' },
        { id: 'atalho-monetizar', tipo: 'abrir_monetizar', rotulo: 'Quero monetizar', destaque: 'esmeralda' },
        { id: 'atalho-rep', tipo: 'abrir_representante', rotulo: 'Ser representante', destaque: 'primario' },
      ],
      intencao: 'saudacao',
    };
  }

  return null;
}
