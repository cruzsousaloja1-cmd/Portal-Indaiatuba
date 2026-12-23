import type { Comercio, ServicoAutonomo } from '../types';

export type TipoAcaoDinho =
  | 'abrir_planos'
  | 'cadastrar_comercio'
  | 'cadastrar_servico'
  | 'abrir_servicos'
  | 'abrir_painel_profissional'
  | 'abrir_monetizar'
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
  acoes: AcaoDinho[];
  intencao: string;
}

export interface ContextoBuscaDinho {
  comercios: Comercio[];
  servicos?: ServicoAutonomo[];
  planosConfig?: PlanoResumoDinho[];
}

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
    (contemAlgum(norm, ['divulgar', 'cadastrar', 'anunciar', 'oferecer', 'colocar']) &&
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
        'Para divulgar seu trabalho em Serviços, clique em Quero cadastrar meu serviço. Você informa nome, categoria, WhatsApp, bairro, descrição, foto redonda, até 4 fotos do trabalho e vídeo opcional de até 60 segundos. Após aprovação do ADM, seu card já aparece com botão Chamar no WhatsApp.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'cad-servico',
          tipo: 'cadastrar_servico',
          rotulo: 'Quero cadastrar meu serviço',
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
          rotulo: 'Quero cadastrar meu serviço',
          destaque: 'primario',
        },
      ],
      intencao: 'painel_profissional',
    };
  }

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
        'Você pode acompanhar suas vendas, comissões e links exclusivos direto no Painel do Representante. Clique no botão abaixo para abrir agora.',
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

  const falaMonetizar = contemAlgum(norm, [
    'monetizar',
    'monetizador',
    'ganhar dinheiro',
    'renda extra',
    'fazer dinheiro',
    'ganhar pontos',
    'meus pontos',
    'meu saldo',
    'sacar pix',
    'saque pix',
    'compartilhe e ganhe',
    'compartilhar e ganhar',
    'quero monetizar',
  ]);
  if (falaMonetizar) {
    return {
      resposta:
        'Para ganhar dinheiro compartilhando publicações e cumprindo missões, abra a área do Monetizador. Lá você acompanha seus pontos e o saldo disponível.',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'abrir-monetizador',
          tipo: 'abrir_monetizar',
          rotulo: 'Abrir Monetizador',
          destaque: 'esmeralda',
        },
      ],
      intencao: 'monetizar',
    };
  }

  const falaDivulgarComercio = contemAlgum(norm, [
    'divulgar',
    'divulgacao',
    'anunciar',
    'anuncio',
    'anuncios',
    'plano ouro',
    'plano rubi',
    'planos',
    'quanto custa',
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
  if (falaDivulgarComercio) {
    const pediuSoComercio = contemAlgum(norm, [
      'comercio',
      'empresa',
      'loja',
      'negocio',
      'ouro',
      'rubi',
      'plano',
      'planos',
    ]);
    const resumo =
      `Para divulgar seu comércio no Portal Comercial de Indaiatuba, temos dois planos em Sou Comércio:\n` +
      `• Plano Ouro (${precos.ouroDuracao}): ${precos.ouroParcelado} ou ${precos.ouroPix} no Pix — vitrine oficial, destaque, criação de banners com IA (até 10/mês) e botão WhatsApp.\n` +
      `• Plano Rubi (${precos.rubiDuracao}): ${precos.rubiParcelado} ou ${precos.rubiPix} no Pix — tudo do Ouro, catálogo completo, selo verificado e até 30 vídeos com IA por mês.`;

    const complemento = pediuSoComercio
      ? ''
      : ' Se você presta serviços autônomos (pedreiro, pintor, eletricista, diarista e outros), também pode cadastrar seu serviço.';

    const acoes: AcaoDinho[] = [
      {
        id: 'cad-comercio',
        tipo: 'cadastrar_comercio',
        rotulo: 'Cadastrar meu comércio',
        destaque: 'ouro',
      },
      {
        id: 'abrir-planos',
        tipo: 'abrir_planos',
        rotulo: 'Sou Comércio (Ouro e Rubi)',
        destaque: 'primario',
      },
    ];
    if (!pediuSoComercio) {
      acoes.push({
        id: 'cad-servico-alt',
        tipo: 'cadastrar_servico',
        rotulo: 'Quero cadastrar meu serviço',
        destaque: 'roxo',
      });
    }

    return {
      resposta: resumo + complemento,
      comerciosIds: [],
      servicosIds: [],
      acoes,
      intencao: 'divulgar_comercio',
    };
  }

  const falaCorrida = contemAlgum(norm, [
    'corrida',
    'pedir corrida',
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
    'viagem',
    'levar',
    'buscar',
  ]);
  const falaEspecificoCorrida =
    contemAlgum(norm, [
      'corrida',
      'uber',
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
  if (falaCorrida && falaEspecificoCorrida) {
    const encontrados = buscarItensPorTermos(
      ['mobilidade', 'corrida', 'entrega', 'motoboy', 'transporte', 'frete', 'race', 'taxi', 'moto'],
      contexto.comercios || [],
      contexto.servicos || []
    );
    const achou = encontrados.comercios.length > 0 || encontrados.servicos.length > 0;
    return {
      resposta: achou
        ? 'Encontrei opções de corrida, mobilidade e entregas em Indaiatuba. Toque em WhatsApp para chamar direto ou abra o anúncio.'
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
          ? `Encontrei ${encontrados.servicos.length} profissional(is) em Indaiatuba. Você também pode ver a lista completa em Serviços.`
          : 'Você pode encontrar pedreiros, pintores, eletricistas, encanadores, diaristas, mecânicos e outros profissionais direto na aba Serviços.',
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
          rotulo: 'Quero cadastrar meu serviço',
          destaque: 'primario',
        },
      ],
      intencao: 'buscar_servico',
    };
  }

  if (contemAlgum(norm, ['cupom', 'cupons', 'promocao', 'promocoes', 'desconto', 'sorteio', 'oferta', 'ofertas'])) {
    return {
      resposta:
        'As ofertas e cupons ativos do dia estão reunidos no Cupom do Dia. Toque abaixo para conferir agora.',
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

  if (contemAlgum(norm, ['noticia', 'noticias', 'tempo real', 'transito', 'prefeitura', 'defesa civil', 'guarda civil', 'saae', 'acontecendo'])) {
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

  if (contemAlgum(norm, ['empresa', 'empresas', 'comercio', 'comercios', 'loja', 'lojas', 'catalogo'])) {
    return {
      resposta:
        'Você pode explorar todas as lojas e comércios aprovados de Indaiatuba na seção Empresas, ou divulgar o seu negócio nos planos Ouro e Rubi.',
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
          rotulo: 'Cadastrar meu comércio',
          destaque: 'ouro',
        },
      ],
      intencao: 'empresas',
    };
  }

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
        'Olá! Posso ajudar você a divulgar seu comércio ou serviço, ganhar com monetização, acessar o painel do representante, pedir corrida ou encontrar empresas em Indaiatuba. Escolha um atalho abaixo ou me pergunte:',
      comerciosIds: [],
      servicosIds: [],
      acoes: [
        {
          id: 'atalho-comercio',
          tipo: 'abrir_planos',
          rotulo: 'Sou Comércio (Ouro e Rubi)',
          destaque: 'ouro',
        },
        {
          id: 'atalho-servico',
          tipo: 'cadastrar_servico',
          rotulo: 'Quero cadastrar meu serviço',
          destaque: 'roxo',
        },
        {
          id: 'atalho-monetizar',
          tipo: 'abrir_monetizar',
          rotulo: 'Abrir Monetizador',
          destaque: 'esmeralda',
        },
        {
          id: 'atalho-rep',
          tipo: 'abrir_representante',
          rotulo: 'Painel do Representante',
          destaque: 'primario',
        },
      ],
      intencao: 'saudacao',
    };
  }

  return null;
}
