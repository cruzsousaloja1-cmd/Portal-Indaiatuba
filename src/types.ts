export const CATEGORIAS_COMERCIO = [
  'Pizzaria',
  'Restaurantes',
  'Lanchonetes',
  'Bares',
  'Academia',
  'Mercado e Mercearia',
  'Padaria',
  'Farmácia',
  'Pet Shop',
  'Salão de Beleza',
  'Barbearia',
  'Oficina e Autopeças',
  'Loja de Roupas',
  'Calçados',
  'Móveis e Eletro',
  'Material de Construção',
  'Imobiliária',
  'Escola Particular',
  'Clínica e Saúde',
  'Hotel e Pousada',
  'Adega e Bebidas',
  'Lanche e Delivery',
  'Motorista de Aplicativo',
  'Motoboy Entregas',
  'Táxi',
  'Transporte Escolar',
  'Frete e Mudança',
  'Guincho 24h',
  'Locação de Veículos',
] as const;

export const CATEGORIAS_TRANSPORTE = [
  'Motorista de Aplicativo',
  'Motoboy Entregas',
  'Táxi',
  'Transporte Escolar',
  'Frete e Mudança',
  'Guincho 24h',
  'Locação de Veículos',
] as const;

export type CategoriaComercio = (typeof CATEGORIAS_COMERCIO)[number];

export function ehCategoriaTransporte(categoria?: string | null): boolean {
  const norm = normalizarTextoCategoria(categoria);
  if (!norm) return false;
  return CATEGORIAS_TRANSPORTE.some((cat) => normalizarTextoCategoria(cat) === norm);
}

export const CATEGORIAS_SERVICO = [
  'Pedreiro',
  'Servente',
  'Pintor',
  'Eletricista',
  'Encanador',
  'Marceneiro',
  'Serralheiro',
  'Vidraceiro',
  'Gesseiro',
  'Azulejista',
  'Jardineiro',
  'Diarista',
  'Mudança e Frete',
  'Assistência Técnica',
  'Advogado',
  'Contador',
  'Saúde e Clínica',
  'Pizzaria',
  'Restaurante',
  'Lanchonete',
  'Bar',
  'Academia',
  'Oficina',
  'Pet Shop',
  'Salão de Beleza',
  'Barbearia',
  'Imobiliária',
  'Outro',
] as const;

export type CategoriaServico = (typeof CATEGORIAS_SERVICO)[number];

function normalizarTextoCategoria(valor?: string | null): string {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function ehContaPortalOuAdm(info: {
  id?: string | null;
  nome?: string | null;
  email?: string | null;
  login?: string | null;
}): boolean {
  const id = normalizarTextoCategoria(info.id);
  const nome = normalizarTextoCategoria(info.nome);
  const email = normalizarTextoCategoria(info.email);
  const login = normalizarTextoCategoria(info.login);

  if (
    nome.includes('indaia views') ||
    nome.includes('inda views') ||
    nome.includes('indaia news') ||
    nome.includes('inda news') ||
    nome.includes('portal de indaiatuba') ||
    nome === 'portal indaiatuba' ||
    nome === 'adm' ||
    nome === 'admin' ||
    nome === 'administrador' ||
    nome.includes('administracao') ||
    nome.includes('adm indaia') ||
    nome.includes('conta adm') ||
    nome.includes('suporte indaia')
  ) {
    return true;
  }
  if (email.includes('indaianews') || email.startsWith('admin@') || email.startsWith('adm@')) {
    return true;
  }
  if (
    login === 'adm' ||
    login === 'admin' ||
    login === 'administrador' ||
    login.includes('indaianews') ||
    login.includes('indaia_news')
  ) {
    return true;
  }
  if (
    id === 'com-adm' ||
    id === 'adm' ||
    id.startsWith('adm-') ||
    id.includes('indaia-news')
  ) {
    return true;
  }
  return false;
}

export function ehComercioPagoConfirmado(c: Comercio): boolean {
  if (ehContaPortalOuAdm({ id: c.id, nome: c.nome, login: c.loginCriado })) return false;
  if (c.statusAprovacao !== 'aprovado') return false;
  if (c.planoPagoConfirmado !== true) return false;
  if (c.statusCicloComercio === 'vencido' || c.statusCicloComercio === 'aguardando_pagamento' || c.statusCicloComercio === 'pendente_aprovacao') {
    return false;
  }
  if (c.planoVencimentoEm) {
    const vencMs = Date.parse(c.planoVencimentoEm);
    if (Number.isFinite(vencMs) && vencMs <= Date.now()) return false;
  }
  return c.planoDestaque === 'rubi' || c.planoDestaque === 'ouro';
}

export function ehComercioElegivelDestaques(c: Comercio): boolean {
  if (!c) return false;
  if (c.statusAprovacao !== 'aprovado') return false;
  if (c.statusCicloComercio === 'vencido') return false;
  if (c.planoVencimentoEm) {
    const vencMs = Date.parse(c.planoVencimentoEm);
    if (Number.isFinite(vencMs) && vencMs <= Date.now()) return false;
  }
  return c.planoDestaque === 'rubi' || c.planoDestaque === 'ouro' || c.planoPagoConfirmado === true;
}

export function normalizarCategoriaComercioSegmento(
  categoriaBruta?: string | null
): CategoriaComercio | null {
  const catNorm = normalizarTextoCategoria(categoriaBruta);
  if (!catNorm) return null;

  for (const cat of CATEGORIAS_COMERCIO) {
    if (normalizarTextoCategoria(cat) === catNorm) {
      return cat;
    }
  }

  const mapaLegado: Record<string, CategoriaComercio> = {
    pizzaria: 'Pizzaria',
    pizzarias: 'Pizzaria',
    restaurante: 'Restaurantes',
    restaurantes: 'Restaurantes',
    marmita: 'Restaurantes',
    marmitas: 'Restaurantes',
    churrascaria: 'Restaurantes',
    lanchonete: 'Lanchonetes',
    lanchonetes: 'Lanchonetes',
    lanche: 'Lanche e Delivery',
    lanches: 'Lanche e Delivery',
    delivery: 'Lanche e Delivery',
    'lanche e delivery': 'Lanche e Delivery',
    bar: 'Bares',
    bares: 'Bares',
    boteco: 'Bares',
    academia: 'Academia',
    academias: 'Academia',
    fitness: 'Academia',
    mercado: 'Mercado e Mercearia',
    mercados: 'Mercado e Mercearia',
    supermercado: 'Mercado e Mercearia',
    mercearia: 'Mercado e Mercearia',
    padaria: 'Padaria',
    panificadora: 'Padaria',
    farmacia: 'Farmácia',
    drogaria: 'Farmácia',
    'pet shop': 'Pet Shop',
    petshop: 'Pet Shop',
    veterinaria: 'Pet Shop',
    'salao de beleza': 'Salão de Beleza',
    'saloes de beleza': 'Salão de Beleza',
    salao: 'Salão de Beleza',
    barbearia: 'Barbearia',
    barbearias: 'Barbearia',
    oficina: 'Oficina e Autopeças',
    oficinas: 'Oficina e Autopeças',
    autopecas: 'Oficina e Autopeças',
    mecanica: 'Oficina e Autopeças',
    'loja de roupas': 'Loja de Roupas',
    roupas: 'Loja de Roupas',
    moda: 'Loja de Roupas',
    calcados: 'Calçados',
    calcado: 'Calçados',
    sapataria: 'Calçados',
    'moveis e eletro': 'Móveis e Eletro',
    moveis: 'Móveis e Eletro',
    eletro: 'Móveis e Eletro',
    'material de construcao': 'Material de Construção',
    construcao: 'Material de Construção',
    imobiliaria: 'Imobiliária',
    imobiliarias: 'Imobiliária',
    'escola particular': 'Escola Particular',
    colegio: 'Escola Particular',
    'clinica e saude': 'Clínica e Saúde',
    clinica: 'Clínica e Saúde',
    saude: 'Clínica e Saúde',
    'hotel e pousada': 'Hotel e Pousada',
    hotel: 'Hotel e Pousada',
    pousada: 'Hotel e Pousada',
    'adega e bebidas': 'Adega e Bebidas',
    adega: 'Adega e Bebidas',
    bebidas: 'Adega e Bebidas',
    transporte: 'Motorista de Aplicativo',
    mobilidade: 'Motorista de Aplicativo',
    corrida: 'Motorista de Aplicativo',
    corridas: 'Motorista de Aplicativo',
    'motorista de aplicativo': 'Motorista de Aplicativo',
    motorista: 'Motorista de Aplicativo',
    uber: 'Motorista de Aplicativo',
    '99': 'Motorista de Aplicativo',
    'motoboy entregas': 'Motoboy Entregas',
    motoboy: 'Motoboy Entregas',
    entrega: 'Motoboy Entregas',
    entregas: 'Motoboy Entregas',
    'táxi': 'Táxi',
    taxi: 'Táxi',
    'transporte escolar': 'Transporte Escolar',
    perua: 'Transporte Escolar',
    'frete e mudança': 'Frete e Mudança',
    'frete e mudanca': 'Frete e Mudança',
    frete: 'Frete e Mudança',
    freteiro: 'Frete e Mudança',
    mudanca: 'Frete e Mudança',
    'guincho 24h': 'Guincho 24h',
    guincho: 'Guincho 24h',
    'locação de veículos': 'Locação de Veículos',
    'locacao de veiculos': 'Locação de Veículos',
    locacao: 'Locação de Veículos',
  };

  return mapaLegado[catNorm] || null;
}

export function mapearCategoriaOrcamento(
  categoriaBruta?: string | null,
  contextoExtra?: string | null
): CategoriaServico {
  const catNorm = normalizarTextoCategoria(categoriaBruta);

  // Correspondência exata com a lista unificada
  for (const cat of CATEGORIAS_SERVICO) {
    if (normalizarTextoCategoria(cat) === catNorm) {
      return cat;
    }
  }

  // Mapeamento de categorias antigas de Serviços, Especialistas e Comércios
  const mapaLegado: Record<string, CategoriaServico> = {
    freteiro: 'Mudança e Frete',
    mudanca: 'Mudança e Frete',
    'mudanca e frete': 'Mudança e Frete',
    corretor: 'Imobiliária',
    imobiliaria: 'Imobiliária',
    mecanico: 'Oficina',
    borracheiro: 'Oficina',
    oficinas: 'Oficina',
    cabeleireiro: 'Salão de Beleza',
    manicure: 'Salão de Beleza',
    'beleza e estetica': 'Salão de Beleza',
    'saloes de beleza': 'Salão de Beleza',
    barbearias: 'Barbearia',
    cuidadora: 'Saúde e Clínica',
    saude: 'Saúde e Clínica',
    direito: 'Advogado',
    educacao: 'Outro',
    pizzarias: 'Pizzaria',
    restaurantes: 'Restaurante',
    lanchonetes: 'Lanchonete',
    lanches: 'Lanchonete',
    marmitas: 'Restaurante',
    outros: 'Outro',
  };
  if (catNorm && mapaLegado[catNorm]) {
    return mapaLegado[catNorm];
  }

  // Classificação por palavra-chave no texto (categoria + nome + descrição)
  const texto = normalizarTextoCategoria(`${categoriaBruta || ''} ${contextoExtra || ''}`);
  if (/pizzaria/.test(texto)) return 'Pizzaria';
  if (/restaurante|marmit|churrascaria/.test(texto)) return 'Restaurante';
  if (/lanchonete|hamburguer|pastelaria|salgad|lanche/.test(texto)) return 'Lanchonete';
  if (/\bbar\b|boteco|choperia|cervejaria|adega/.test(texto)) return 'Bar';
  if (/academia|fitness|crossfit|pilates|musculacao/.test(texto)) return 'Academia';
  if (/pet ?shop|veterinari|banho e tosa/.test(texto)) return 'Pet Shop';
  if (/barbearia|barbeiro/.test(texto)) return 'Barbearia';
  if (/salao|beleza|estetica|cabeleireir|manicure|sobrancelha|depilac/.test(texto)) {
    return 'Salão de Beleza';
  }
  if (/imobiliari|corretor|imoveis/.test(texto)) return 'Imobiliária';
  if (/advogad|juridic|direito|\boab\b/.test(texto)) return 'Advogado';
  if (/contador|contabil/.test(texto)) return 'Contador';
  if (/saude|clinic|medic|dentist|odonto|psicolog|fisio|nutri|enferm|terap|fono/.test(texto)) {
    return 'Saúde e Clínica';
  }
  if (/assistencia tecnica|conserto|celular|informatica|computador|notebook|geladeira|maquina de lavar|tecnic/.test(texto)) {
    return 'Assistência Técnica';
  }
  if (/oficina|mecanico|funilaria|borrach|auto eletric|pneu/.test(texto)) return 'Oficina';
  if (/mudanca|frete|carreto|transporte/.test(texto)) return 'Mudança e Frete';
  if (/vidraceir|vidracaria|vidro|box/.test(texto)) return 'Vidraceiro';
  if (/gesseir|gesso|drywall/.test(texto)) return 'Gesseiro';
  if (/azulejist|piso|porcelanato|revestiment/.test(texto)) return 'Azulejista';
  if (/serralheir|serralheria|portao|grade/.test(texto)) return 'Serralheiro';
  if (/marcen|moveis planejados/.test(texto)) return 'Marceneiro';
  if (/encanad|hidraulic|vazament/.test(texto)) return 'Encanador';
  if (/eletricist|eletric|disjuntor/.test(texto)) return 'Eletricista';
  if (/pintor|pintura/.test(texto)) return 'Pintor';
  if (/pedreir|reforma|construcao|alvenaria/.test(texto)) return 'Pedreiro';
  if (/servente/.test(texto)) return 'Servente';
  if (/jardin|paisagism|poda/.test(texto)) return 'Jardineiro';
  if (/diarist|faxin|limpeza/.test(texto)) return 'Diarista';

  return 'Outro';
}

export type PlanoDestaqueServico = 'basico' | 'ouro' | 'rubi';

export interface ServicoAutonomo {
  id: string;
  usuarioId?: string;
  autorNome?: string;
  nome: string;
  profissao: CategoriaServico | string;
  descricao: string;
  bairros: string;
  whatsapp: string;
  precoAPartir?: string;
  fotoProfissional?: string;
  foto?: string;
  fotos?: string[];
  videoUrl?: string;
  videoDuracaoSeg?: number;
  planoDestaque: PlanoDestaqueServico;
  statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  pausado?: boolean;
  visualizacoes?: number;
  contatosWhatsapp?: number;
  temSenha?: boolean;
  indicadoPor?: string;
  representanteCodigo?: string;
  codigoIndicacao?: string;
  criadoEm: string;
}

export const CATEGORIAS_TEMPO_REAL_IA = [
  'Comércios',
  'Promoções',
  'Trânsito',
  'Clima',
  'Eventos',
  'Vagas',
  'Saúde',
  'Segurança',
  'Esportes',
  'Voz do Povo',
] as const;

export type CategoriaTempoRealIA = (typeof CATEGORIAS_TEMPO_REAL_IA)[number];

export interface AtualizacaoTempoRealIA {
  id: string;
  hora: string;
  categoria: CategoriaTempoRealIA;
  titulo: string;
  texto: string;
  criadoEm: string;
}

export const CATEGORIAS_NOTICIAS_REAIS = [
  'Cidade',
  'Meio Ambiente',
  'Trânsito',
  'Saúde',
  'Educação',
  'Esporte',
  'Cultura',
  'Comércio',
  'Empregos',
  'Segurança',
] as const;

export type CategoriaNoticiaReal = (typeof CATEGORIAS_NOTICIAS_REAIS)[number];

export interface PeriodoPrevisaoClima {
  rotulo: 'Manhã' | 'Tarde' | 'Noite';
  temperaturaC: number;
  chuvaPct: number;
  weatherCode: number;
  condicao: string;
}

export interface DiaPrevisaoClima {
  rotulo: 'Hoje' | 'Amanhã';
  dataIso: string;
  minimaC?: number;
  maximaC?: number;
  periodos: PeriodoPrevisaoClima[];
}

export interface ClimaIndaiatubaPublico {
  ok: true;
  cidade: string;
  dataIso?: string;
  temperaturaC: number;
  maximaC?: number;
  minimaC?: number;
  chuvaPct: number;
  sensacaoC?: number;
  umidadePct?: number;
  ventoKmh?: number;
  weatherCode?: number;
  condicao?: string;
  atualizadoHora?: string;
  previsao?: DiaPrevisaoClima[];
}

export interface NoticiaRealItem {
  id: string;
  titulo: string;
  resumo: string;
  categoria: CategoriaNoticiaReal;
  fonteId: string;
  fonteNome: string;
  fonteDominio: string;
  linkOriginal: string;
  linkNormalizado: string;
  fotoUrl?: string;
  dataOriginalIso: string;
  dataHoraFormatada: string;
  horaOriginal: string;
  fixadaUrgente?: boolean;
  publicadoAutomaticoEm: string;
}

export interface StatusFonteNoticia {
  id: string;
  nome: string;
  dominio: string;
  tipo: 'oficial' | 'jornal_local' | 'jornal_regional';
  urlFeed: string;
  bloqueada: boolean;
  status: 'ok' | 'indisponivel' | 'bloqueada';
  ultimoErro?: string;
  itensColetados: number;
  ultimaTentativaEm?: string;
  ultimaVezOkEm?: string;
  ultimaVezOkFormatada?: string;
}

export interface NoticiasEstadoPublico {
  noticias: NoticiaRealItem[];
  atualizadoEm: string;
  atualizadoHora: string;
  fontesIndisponiveis: string[];
  avisoIndisponibilidade?: string;
  fontes: StatusFonteNoticia[];
}

export interface CapaInicioConfig {
  tipo: 'foto' | 'video';
  url: string;
  titulo: string;
  subtitulo: string;
  atualizadoEm?: string;
}

export type SecaoAtiva =
  | 'inicio'
  | 'monetizar'
  | 'planos'
  | 'acontecendo_agora'
  | 'videos'
  | 'comercios'
  | 'servicos'
  | 'oferecer_servico'
  | 'painel_profissional'
  | 'seja_representante'
  | 'painel_representante'
  | 'criador_local'
  | 'tarefas_pontos'
  | 'meus_ganhos'
  | 'colunistas'
  | 'voz_do_povo'
  | 'anuncio'
  | 'cadastro'
  | 'cadastro_escolha'
  | 'meu_saldo'
  | 'editar_cadastro'
  | 'catalogo_comercio'
  | 'empregos'
  | 'eventos'
  | 'cupons'
  | 'especialistas'
  | 'classificados'
  | 'turismo'
  | 'academia'
  | 'servicos_publicos'
  | 'escolas'
  | 'pizzarias'
  | 'restaurantes'
  | 'lanchonetes'
  | 'bares'
  | 'mercado'
  | 'padaria'
  | 'farmacia'
  | 'pet_shop'
  | 'salao_beleza'
  | 'barbearia'
  | 'oficina'
  | 'loja_roupas'
  | 'calcados'
  | 'moveis_eletro'
  | 'material_construcao'
  | 'imobiliaria'
  | 'escola_particular'
  | 'clinica_saude'
  | 'hotel_pousada'
  | 'adega_bebidas'
  | 'lanche_delivery'
  | 'transporte'
  | 'orcamentos'
  | 'servicos'
  | 'imoveis'
  | 'voz_do_povo'
  | 'feed'
  | 'perfil_pessoa'
  | 'adm';

export type StatusRepresentante = 'pendente' | 'aprovado' | 'rejeitado';
export type TipoVendaRepresentante = 'primeira_venda' | 'renovacao';
export type StatusComissaoRepresentante = 'a_receber' | 'paga';

export const VALORES_COMISSAO_REPRESENTANTE = {
  ouro: {
    nome: 'Plano Ouro',
    valorPlano: 299.4,
    percentualPrimeira: 40,
    percentualRenovacao: 40,
    comissaoPrimeira: 119.76,
    comissaoRenovacao: 119.76,
  },
  rubi: {
    nome: 'Plano Rubi',
    valorPlano: 598.8,
    percentualPrimeira: 40,
    percentualRenovacao: 40,
    comissaoPrimeira: 239.52,
    comissaoRenovacao: 239.52,
  },
} as const;

export interface RepresentantePerfil {
  id: string;
  usuarioId: string;
  nome: string;
  whatsapp: string;
  regiao: string;
  chavePix?: string;
  login?: string;
  email?: string;
  foto?: string;
  codigo: string;
  statusAprovacao: StatusRepresentante;
  criadoEm: string;
  aprovadoEm?: string;
  recusadoEm?: string;
  motivoRecusa?: string;
  ativo?: boolean;
  aprovado?: boolean;
  indicadoPor?: string;
  representanteCodigo?: string;
  codigoIndicacao?: string;
}

export interface ComissaoRepresentante {
  id: string;
  representanteId: string;
  representanteCodigo: string;
  comercioId: string;
  comercioNome: string;
  pedidoPlanoId?: string;
  plano: 'ouro' | 'rubi';
  tipoVenda: TipoVendaRepresentante;
  valorPlano: number;
  percentual: number;
  valorComissao: number;
  status: StatusComissaoRepresentante;
  criadoEm: string;
  pagaEm?: string;
}

export interface ComercioRepresentanteResumo {
  id: string;
  nome: string;
  categoria: string;
  bairro: string;
  statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  criadoEm: string;
  pagouOuroRubi: boolean;
  ultimoPlanoPago?: 'ouro' | 'rubi';
}

export interface ResumoPainelRepresentante {
  representante: RepresentantePerfil | null;
  linkCompartilhamento?: string;
  comerciosCadastrados: ComercioRepresentanteResumo[];
  comissoes: ComissaoRepresentante[];
  comissaoAReceber: number;
  comissaoJaPaga: number;
  totalVendasConfirmadas: number;
}

export const BONUS_COMERCIO_VALORES = {
  ouro: 30,
  rubi: 60,
} as const;

export const HABILIDADES_CRIADOR = [
  { id: 'foto', rotulo: 'Foto' },
  { id: 'video', rotulo: 'Vídeo' },
  { id: 'banner', rotulo: 'Banner' },
  { id: 'redes_sociais', rotulo: 'Redes Sociais' },
] as const;

export type HabilidadeCriador = (typeof HABILIDADES_CRIADOR)[number]['id'];

export const TIPOS_PEDIDO_CRIADOR = [
  { id: 'fotos_produtos', rotulo: 'Fotos de produtos' },
  { id: 'video_curto', rotulo: 'Vídeo curto' },
  { id: 'banner', rotulo: 'Banner' },
] as const;

export type TipoPedidoCriador = (typeof TIPOS_PEDIDO_CRIADOR)[number]['id'];

export type StatusPedidoCriador =
  | 'pendente_adm'
  | 'atribuido'
  | 'entregue'
  | 'aprovado'
  | 'rejeitado';

export interface CriadorLocalPerfil {
  id: string;
  usuarioId: string;
  nome: string;
  whatsapp: string;
  bairro: string;
  habilidades: HabilidadeCriador[];
  portfolioUrl?: string;
  portfolioFoto?: string;
  chavePix?: string;
  statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  criadoEm: string;
  aprovadoEm?: string;
}

export interface PedidoCriadorLocal {
  id: string;
  comercioId: string;
  comercioUsuarioId?: string;
  comercioNome: string;
  planoComercio: 'ouro' | 'rubi';
  tipoPedido: TipoPedidoCriador;
  descricao: string;
  criadorId?: string;
  criadorNome?: string;
  valorTarefa?: number;
  linkEntrega?: string;
  status: StatusPedidoCriador;
  motivoRejeicao?: string;
  saqueStatus?: 'nao_solicitado' | 'solicitado' | 'pago';
  saqueChavePix?: string;
  saquePagoEm?: string;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface ResumoCriadorLocal {
  criador: CriadorLocalPerfil | null;
  pedidosAtribuidos: PedidoCriadorLocal[];
  meusPedidosComercio: PedidoCriadorLocal[];
  comercioElegivel?: { id: string; nome: string; plano: 'ouro' | 'rubi' } | null;
  ganhosEmAberto: number;
  ganhosLiberados: number;
  ganhosPagos: number;
}

export interface TarefaDivulgacao {
  id: string;
  titulo: string;
  descricao: string;
  pontos: number;
  prazo: string;
  ativa: boolean;
  criadoEm: string;
}

export type StatusEnvioTarefa = 'aceita' | 'enviada' | 'aprovada' | 'recusada';

export interface EnvioTarefaUsuario {
  id: string;
  tarefaId: string;
  tarefaTitulo: string;
  pontos: number;
  usuarioId: string;
  usuarioNome: string;
  provaUrl?: string;
  provaTexto?: string;
  provaFoto?: string;
  status: StatusEnvioTarefa;
  motivoRecusa?: string;
  criadoEm: string;
  enviadoEm?: string;
  analisadoEm?: string;
}

export interface BonusComercioRegistro {
  id: string;
  indicadorId: string;
  indicadorNome: string;
  indicadorCodigo: string;
  comercioId: string;
  comercioNome: string;
  pedidoPlanoId?: string;
  plano: 'ouro' | 'rubi';
  valorBonus: number;
  status: 'a_pagar' | 'pago';
  criadoEm: string;
  pagoEm?: string;
}

export type TipoPublicacao =
  | 'comercio'
  | 'anuncio'
  | 'video'
  | 'colunista'
  | 'voz_do_povo'
  | 'feed_social';

export const TIPOS_POST_FEED = [
  { id: 'foto_video', rotulo: 'Foto ou Vídeo', descricao: 'Compartilhe fotos ou vídeos da cidade' },
  { id: 'texto', rotulo: 'Texto', descricao: 'Conte novidades, avisos ou ideias para o bairro' },
  { id: 'achado_perdido', rotulo: 'Achado e Perdido', descricao: 'Ajude a encontrar documentos, objetos ou pets' },
  { id: 'doacao', rotulo: 'Doação', descricao: 'Doe móveis, roupas, alimentos ou itens úteis' },
] as const;

export type TipoPostFeed = (typeof TIPOS_POST_FEED)[number]['id'];

export const CATEGORIAS_PRODUTO_MORADOR = [
  'Celular',
  'Móvel',
  'Roupa',
  'Bicicleta',
  'Eletrodoméstico',
  'Outros',
] as const;

export type CategoriaProdutoMorador = (typeof CATEGORIAS_PRODUTO_MORADOR)[number];

export type DuracaoAnuncioCarrossel = '3d' | '7d' | '15d';

export const PLANOS_ANUNCIO_CARROSSEL: ReadonlyArray<{
  id: DuracaoAnuncioCarrossel;
  dias: 3 | 7 | 15;
  preco: number;
  rotulo: string;
  valorTexto: string;
}> = [
  { id: '3d', dias: 3, preco: 9.9, rotulo: '3 dias', valorTexto: 'R$ 9,90' },
  { id: '7d', dias: 7, preco: 19.9, rotulo: '7 dias', valorTexto: 'R$ 19,90' },
  { id: '15d', dias: 15, preco: 29.9, rotulo: '15 dias', valorTexto: 'R$ 29,90' },
] as const;

export interface AnuncioProdutoMorador {
  id: string;
  usuarioId: string;
  autorNome: string;
  autorFoto?: string;
  autorBairro?: string;
  autorCodigoInd?: string;
  titulo: string;
  descricao: string;
  preco: string;
  categoria: CategoriaProdutoMorador;
  bairro: string;
  whatsapp: string;
  foto: string;
  duracaoId?: DuracaoAnuncioCarrossel;
  duracaoDias?: 3 | 7 | 15;
  valorNumerico?: number;
  formaPagamento?: 'pix' | 'cartao';
  pago?: boolean;
  pagoEm?: string;
  ordemPagamentoTs?: number;
  asaasPaymentId?: string;
  asaasCustomerId?: string;
  asaasStatus?: string;
  pixQrCode?: string;
  pixCopiaECola?: string;
  cobrancaVencimentoEm?: string;
  estornado?: boolean;
  estornoEm?: string;
  estornoId?: string;
  estornoErro?: string;
  statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  vendido: boolean;
  vendidoEm?: string;
  criadoEm: string;
  aprovadoEm?: string;
  expiraEm: string;
  publicacaoFeedId?: string;
}

export interface DenunciaSocial {
  id: string;
  tipoAlvo: 'publicacao' | 'comentario' | 'produto_vender';
  alvoId: string;
  comentarioId?: string;
  autorAlvoId?: string;
  autorAlvoNome?: string;
  trechoConteudo: string;
  motivo: string;
  denuncianteId?: string;
  denuncianteNome?: string;
  status: 'pendente' | 'removida' | 'ignorada';
  criadoEm: string;
  analisadoEm?: string;
}

export interface PerfilSocialPrivado {
  pontosHoje?: number;
  pontosMes?: number;
  saldo?: number;
  saldoEstimadoMes?: number;
  cpf?: string;
  whatsapp?: string;
  email?: string;
  codigoIndicacao?: string;
  endereco?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  cep?: string;
  extrato?: Array<{
    id: string;
    tipo: string;
    descricao: string;
    pontos?: number;
    valor?: number;
    data: string;
  }>;
  atividades?: string[];
  notificacoes?: Array<{
    id: string;
    texto: string;
    criadoEm?: string;
  }>;
  pagamentos?: Array<{
    id: string;
    origem: 'plano' | 'anuncio_carrossel';
    descricao: string;
    valor: string;
    status: string;
    criadoEm: string;
  }>;
  anuncios?: AnuncioProdutoMorador[];
}

export interface PerfilSocialPublico {
  id: string;
  tipo: 'Monetizador' | 'Comercio' | 'Colunista';
  nome: string;
  foto?: string;
  bairro?: string;
  cidade?: string;
  codigoIndicacao?: string;
  categoria?: string;
  whatsapp?: string;
  planoDestaque?: 'ouro' | 'rubi';
  seguidoresCount: number;
  seguindoCount: number;
  euSigo: boolean;
  ehDonoOuAdm?: boolean;
  dadosPrivados?: PerfilSocialPrivado;
  publicacoes: Publicacao[];
  produtosVender: AnuncioProdutoMorador[];
}

export interface Comercio {
  id: string;
  nome: string;
  whatsapp: string;
  categoria: CategoriaComercio;
  endereco: string;
  bairro: string;
  descricao: string;
  horarioFuncionamento?: string;
  foto: string;
  lat: number;
  lng: number;
  anuncioTitulo?: string;
  anuncioTexto?: string;
  anuncioPreco?: string;
  planoDestaque?: 'ouro' | 'rubi';
  planoPagoConfirmado?: boolean;
  statusCicloComercio?: StatusComercioCiclo;
  planoInicioEm?: string;
  planoVencimentoEm?: string;
  catalogo?: CatalogoItem[];
  videoRubi?: VideoRubiGerado | null;
  indicadoPor?: string;
  representanteCodigo?: string;
  codigoIndicacao?: string;
  statusAprovacao?: 'pendente' | 'aprovado' | 'rejeitado';
  temLogin?: boolean;
  loginCriado?: string;
  criadoEm: string;
}

export interface Comentario {
  id: string;
  usuarioId?: string;
  tipoAutor?: 'visitante' | 'cadastrado';
  autor: string;
  autorFoto?: string;
  texto: string;
  criadoEm: string;
  editadoEm?: string;
  pendenteRevisaoAdm?: boolean;
  motivoRevisaoAdm?: string;
  statusModeracao?: 'ok' | 'pendente_revisao' | 'flag_ia';
}

export interface ComentarioBloqueadoAdm {
  id: string;
  publicacaoId: string;
  texto: string;
  tipoAutor: 'visitante' | 'cadastrado';
  usuarioId?: string;
  autorNome?: string;
  motivo?: string;
  categoria?: string;
  origemBloqueio?: 'regra' | 'ia';
  criadoEm: string;
}

export type StatusVideoPortal = 'rascunho' | 'publicado';

export const STATUS_VIDEO_RASCUNHO: StatusVideoPortal = 'rascunho';
export const STATUS_VIDEO_PUBLICADO: StatusVideoPortal = 'publicado';

export function normalizarStatusVideoPortal(
  valor?: string | null,
  fallbackRascunho = false
): StatusVideoPortal {
  const bruto = String(valor || '')
    .trim()
    .toLowerCase();
  if (bruto === 'rascunho' || bruto.includes('rascunho')) return 'rascunho';
  if (bruto === 'publicado' || bruto.startsWith('publicado')) return 'publicado';
  return fallbackRascunho ? 'rascunho' : 'publicado';
}

export interface Publicacao {
  id: string;
  tipo: TipoPublicacao;
  usuarioId?: string;
  comercioId?: string;
  autorNome: string;
  autorFoto?: string;
  categoria?: string;
  profissao?: string;
  bairro?: string;
  subtipoVoz?: 'Reclamação' | 'Elogio';
  whatsapp?: string;
  endereco?: string;
  titulo?: string;
  texto: string;
  precoPromocao?: string;
  midiaTipo: 'foto' | 'video' | 'nenhum';
  midiaUrl?: string;
  videoUrl?: string;
  videoInvalido?: boolean;
  videoRoteiro?: string[];
  statusVideo?: StatusVideoPortal;
  curtidas: number;
  amei: number;
  apoiar: number;
  visualizacoes: number;
  compartilhamentos?: number;
  tipoPostFeed?: TipoPostFeed;
  autorCodigoInd?: string;
  autorBairro?: string;
  produtoVenderId?: string;
  blocos100ViewsCreditados?: number;
  destaqueAdm?: boolean;
  comentarios: Comentario[];
  criadoEm: string;
}

export interface EventoTempoReal {
  id: string;
  texto: string;
  horario: string;
}

export interface EstatisticasVisitas {
  onlineAgora: number;
  visitasHoje: number;
  totalVisitas: number;
  dataHoje?: string;
  visitantesHojeIds?: string[];
}

export interface CupomResgate {
  codigo: string;
  visitanteId: string;
  comercioId: string;
  comercioNome: string;
  data: string;
  criadoEm: string;
}

export interface SorteioRelampagoEstado {
  data: string;
  premio: string;
  horario: string;
  participantesIds: string[];
  totalParticipantes: number;
  ganhadorCodigo?: string;
  sorteadoEm?: string;
}

export interface CupomDoDiaConfig {
  comercioId: string;
  titulo?: string;
  precoAntigo?: string;
  precoNovo?: string;
}

export interface PlanoConfigItem {
  id: 'ouro' | 'rubi';
  nome: string;
  duracao: string;
  parcelado: string;
  valorPix: string;
  ativo: boolean;
}

export type StatusPedidoPlano =
  | 'aguardando_pagamento'
  | 'ativo'
  | 'vencido'
  | 'recusado'
  | 'pendente'
  | 'pago'
  | 'cancelado';

export type StatusComercioCiclo =
  | 'pendente_aprovacao'
  | 'aguardando_pagamento'
  | 'pago_ativo'
  | 'vencido';

export const PRECOS_PLANOS_ASAAS = {
  ouro: {
    id: 'ouro' as const,
    nome: 'PLANO OURO',
    rotulo: 'Plano Ouro',
    valorPix: 299.4,
    valorTotal: 299.4,
    parcelas: 6,
    valorParcela: 49.9,
    mesesValidade: 6,
    textoPix: 'R$ 299,40',
    textoCartao: '6x de R$ 49,90',
  },
  rubi: {
    id: 'rubi' as const,
    nome: 'PLANO RUBI',
    rotulo: 'Plano Rubi',
    valorPix: 598.8,
    valorTotal: 598.8,
    parcelas: 12,
    valorParcela: 49.9,
    mesesValidade: 12,
    textoPix: 'R$ 598,80',
    textoCartao: '12x de R$ 49,90',
  },
} as const;

export interface CatalogoItem {
  id: string;
  nome: string;
  preco: string;
  descricao?: string;
  foto?: string;
}

export interface AnuncioPlanoGerado {
  id?: string;
  titulo: string;
  texto: string;
  precoPromocao: string;
  chamadaWhatsapp: string;
  comercioNome: string;
  categoria: string;
  whatsapp: string;
  plano: 'ouro' | 'rubi';
  bannerEmpresas: string;
  bannerStatus: string;
  usouModeloPortal?: boolean;
  geradoEm: string;
  pedidoPlanoId?: string;
}

export type TrilhaVideoRubi = 'animada' | 'calma' | 'loja_promocao' | 'sem_audio';

export type TipoVideoPortal = 'animado' | 'promocao' | 'institucional' | 'produto';

export type VozVideoPortal = 'Kore' | 'Aoede' | 'Puck' | 'Charon' | 'sem_voz';

export interface VideoRubiGerado {
  id: string;
  comercioNome: string;
  whatsapp: string;
  titulo: string;
  preco: string;
  texto: string;
  logoFoto?: string;
  posterUrl?: string;
  videoUrl: string;
  mimeType: string;
  extensao: 'mp4' | 'webm';
  duracaoSegundos: number;
  largura?: number;
  altura?: number;
  tipoVideo?: TipoVideoPortal;
  voz?: VozVideoPortal;
  origemAdm?: boolean;
  trilhaAudio?: TrilhaVideoRubi;
  comVoz?: boolean;
  imagemConfirmada?: boolean;
  temAudioConfirmado?: boolean;
  avisoVoz?: string;
  avisoFormato?: string;
  downloadUrl?: string;
  streamUrl?: string;
  nomeArquivoDownload?: string;
  publicacaoId?: string;
  publicadoEm?: string;
  rascunho?: boolean;
  statusVideo?: StatusVideoPortal;
  videoInvalido?: boolean;
  avisoVideoInvalido?: string;
  historicoVideosMes?: Array<{ id: string; criadoEm: string }>;
  criadoEm: string;
  pedidoPlanoId?: string;
}

export interface PedidoPlano {
  id: string;
  plano: string;
  planoTipo?: 'ouro' | 'rubi';
  formaPagamento: 'pix' | 'cartao';
  valor: string;
  nomeComercio: string;
  whatsapp: string;
  comercioId?: string;
  usuarioId?: string;
  indicadoPor?: string;
  representanteCodigo?: string;
  status?: StatusPedidoPlano;
  pago?: boolean;
  catalogo?: CatalogoItem[];
  anuncioGerado?: AnuncioPlanoGerado | null;
  videoGerado?: VideoRubiGerado | null;
  rascunhosVideos?: VideoRubiGerado[];
  temLogin?: boolean;
  loginCriado?: string;
  criadoEm: string;
  ativadoEm?: string;
  vencimentoEm?: string;
  atualizadoEm?: string;
  asaasPaymentId?: string;
  asaasCustomerId?: string;
  asaasStatus?: string;
  parcelas?: number;
  valorParcela?: number;
  valorNumerico?: number;
  pixCopiaECola?: string;
  pixQrCode?: string;
  cobrancaVencimentoEm?: string;
  comissaoValor?: number;
  confirmadoPor?: string;
  confirmadoEm?: string;
  origemConfirmacao?: 'webhook_asaas' | 'manual_adm';
}

export interface MeuPlanoStatus {
  pedidoAtual: PedidoPlano | null;
  planoAtivo: 'ouro' | 'rubi' | null;
  statusCicloComercio?: StatusComercioCiclo;
  dataInicio?: string;
  dataVencimento?: string;
  diasParaVencer?: number | null;
  vencendoEm7Dias?: boolean;
  asaasConfigurado?: boolean;
  catalogo: CatalogoItem[];
  videoGerado?: VideoRubiGerado | null;
  rascunhosVideos?: VideoRubiGerado[];
  videosNoMes?: number;
  limiteVideosMes?: number;
  dataLiberacaoVideos?: string;
  bannersNoMes?: number;
  limiteBannersMes?: number;
  bannersRestantes?: number;
}

export interface PagamentoPlanoAdmItem {
  id: string;
  comercioId?: string;
  comercioNome: string;
  whatsapp: string;
  plano: 'ouro' | 'rubi';
  planoRotulo: string;
  valor: string;
  valorNumerico: number;
  formaPagamento: 'pix' | 'cartao';
  parcelas: number;
  valorParcela?: number;
  status: StatusPedidoPlano;
  statusRotulo: string;
  pago: boolean;
  dataCriacao: string;
  dataInicio?: string;
  dataVencimento?: string;
  representanteCodigo?: string;
  comissaoValor: number;
  asaasPaymentId?: string;
  asaasStatus?: string;
  confirmadoPor?: string;
  confirmadoEm?: string;
  origemConfirmacao?: 'webhook_asaas' | 'manual_adm';
}

export interface PagamentoMonetizador {
  id: string;
  monetizadorId: string;
  monetizadorNome: string;
  tipo: 'pagamento' | 'bonus';
  valor: number;
  observacao?: string;
  status: 'pago' | 'pendente';
  criadoEm: string;
}

export type OrigemExtrato =
  | 'Indicação'
  | 'Views'
  | 'Sorteio'
  | 'Cupom'
  | 'Tarefa'
  | 'Bônus Comércio';

export const SAQUE_MINIMO_PIX = 20;

export interface FundoMonetizacaoConfig {
  mesReferencia: string;
  receitaPlanosMes: number;
  percentualFundo: number;
  fundoDistribuivel: number;
  totalPontosMes: number;
  valorMilPontosEstimado?: number;
  atualizadoEm?: string;
  ultimoFechamentoEm?: string;
  ultimoValorDistribuido?: number;
  ultimoTotalPontos?: number;
}

export interface MovimentoSaldo {
  id: string;
  chaveUnica?: string;
  data: string;
  origem: OrigemExtrato;
  descricao: string;
  valor: number;
  pontos?: number;
  unidade?: 'BRL' | 'pontos';
  status: 'liberado' | 'pendente';
}

export interface PedidoSaquePix {
  id: string;
  monetizadorId: string;
  monetizadorNome: string;
  chavePix: string;
  valor: number;
  status: 'pendente' | 'pago';
  criadoEm: string;
}

export interface IndicadoResumo {
  id: string;
  nome: string;
  foto?: string;
  dataCadastro: string;
  publicou: boolean;
  pontosGanhos: number;
  status: string;
}

export interface ContaUsuarioSaldo {
  id: string;
  tipo: 'Monetizador' | 'Comercio' | 'Colunista';
  nome: string;
  login?: string;
  whatsapp: string;
  email: string;
  cidade?: string;
  cpf?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  cep?: string;
  endereco?: string;
  horarioFuncionamento?: string;
  foto?: string;
  codigoIndicacao: string;
  statusAprovacao?: 'pendente' | 'aprovado' | 'rejeitado';
  saldo: number;
  saldoPendente?: number;
  pontosHoje?: number;
  pontosMes?: number;
  saldoEstimadoMes?: number;
  valorMilPontosEstimado?: number;
  percentualFundo?: number;
  mesReferencia?: string;
  totalPontosMes?: number;
  extrato?: MovimentoSaldo[];
  meusIndicados?: IndicadoResumo[];
}

export interface MonetizadorPerfil {
  id: string;
  tipo: 'Monetizador';
  nome: string;
  login?: string;
  whatsapp: string;
  email: string;
  cidade: string;
  cpf?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  cep?: string;
  endereco?: string;
  foto?: string;
  codigoIndicacao: string;
  indicadoPor?: string;
  representanteCodigo?: string;
  indicacaoBonificada?: boolean;
  saldo: number;
  saldoPendente?: number;
  pontosHoje?: number;
  pontosMes?: number;
  saldoEstimadoMes?: number;
  valorMilPontosEstimado?: number;
  percentualFundo?: number;
  mesReferencia?: string;
  totalPontosMes?: number;
  indicadosCount: number;
  meusIndicados?: IndicadoResumo[];
  missoesConcluidasHoje: string[];
  dataMissoes: string;
  extrato?: MovimentoSaldo[];
  statusAprovacao?: 'pendente' | 'aprovado' | 'rejeitado';
  ehSombraRepresentante?: boolean;
  criadoEm: string;
}

export interface CupomEmpresa {
  id: string;
  comercioId: string;
  comercioNome: string;
  comercioFoto?: string;
  comercioCategoria?: string;
  comercioWhatsapp?: string;
  comercioBairro?: string;
  planoComercio?: 'ouro' | 'rubi';
  titulo: string;
  desconto: string;
  codigo: string;
  validade: string; // YYYY-MM-DD
  regras?: string;
  linkUrl?: string;
  statusAprovacao?: 'pendente' | 'aprovado' | 'pausado' | 'vencido';
  pausado?: boolean;
  criadoEm: string;
}

export interface CupomDoDiaDestaque extends CupomEmpresa {
  planoComercio: 'ouro' | 'rubi';
  dataReferencia: string; // YYYY-MM-DD (America/Sao_Paulo)
}

export interface AchadoIndaiatuba {
  id: string;
  comercioId: string;
  comercioNome: string;
  comercioFoto?: string;
  comercioBairro?: string;
  comercioCategoria?: string;
  comercioWhatsapp?: string;
  planoComercio?: 'ouro' | 'rubi';
  titulo: string;
  foto: string;
  precoAntigo: number;
  precoNovo: number;
  descontoPercentual: number;
  validade: string; // YYYY-MM-DD
  linkUrl?: string;
  statusAprovacao: 'pendente' | 'aprovado' | 'pausado' | 'vencido';
  criadoEm: string;
}

export type OrigemVisualizacaoComercio =
  | 'pagina'
  | 'anuncio'
  | 'video'
  | 'cupom'
  | 'achado';

export interface TopEmpresaSemanaItem {
  posicao: number;
  comercioId: string;
  nome: string;
  categoria: string;
  bairro: string;
  foto: string;
  plano: 'ouro' | 'rubi';
  viewsPagina: number;
  viewsAnuncios: number;
  viewsVideos?: number;
  viewsCupons?: number;
  viewsAchados?: number;
  totalViews: number;
}

export interface EventoPortal {
  id: string;
  titulo: string;
  categoria: 'Cultura' | 'Shows e Feiras' | 'Esportes';
  data: string; // YYYY-MM-DD
  hora: string; // HH:MM
  local: string;
  cidade: string;
  descricao: string;
  imagem?: string;
  fonteNome?: string;
  linkOriginal?: string;
  usuarioId?: string;
  criadoEm: string;
}

export interface PortalData {
  comercios: Comercio[];
  publicacoes: Publicacao[];
  tempoReal: EventoTempoReal[];
  tempoRealIA: AtualizacaoTempoRealIA[];
  visitas?: EstatisticasVisitas;
  cupomResgates?: CupomResgate[];
  sorteioRelampago?: SorteioRelampagoEstado;
  cupomConfig?: CupomDoDiaConfig;
  cupomDoDia?: CupomDoDiaDestaque | null;
  cupons?: CupomEmpresa[];
  achados?: AchadoIndaiatuba[];
  topEmpresasSemana?: TopEmpresaSemanaItem[];
  eventos?: EventoPortal[];
  planosConfig?: PlanoConfigItem[];
  fundoMonetizacao?: FundoMonetizacaoConfig;
  topGanhadores?: Array<{ id: string; nome: string; cidade: string; saldo: number; foto?: string }>;
  servicos?: ServicoAutonomo[];
  especialistas?: EspecialistaPerfil[];
  noticiasReais?: NoticiasEstadoPublico;
  capaInicio?: CapaInicioConfig;
  destaquesAdmIds?: string[];
  produtosVender?: AnuncioProdutoMorador[];
}

export const AREAS_ESPECIALISTA = CATEGORIAS_SERVICO;

export type AreaEspecialista = (typeof AREAS_ESPECIALISTA)[number];

export interface EspecialistaPerfil {
  id: string;
  nome: string;
  area: AreaEspecialista | string;
  whatsapp: string;
  email: string;
  foto?: string;
  descricao: string;
  fotosTrabalhos?: string[];
  videoApresentacaoUrl?: string;
  querVideoIa?: boolean;
  statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  pagamentoConfirmado: boolean;
  videoIaCriado?: boolean;
  videoIaTitulo?: string;
  videoIaRoteiro?: string[];
  videoIaCriadoEm?: string;
  codigoIndicacao?: string;
  indicadoPor?: string;
  representanteCodigo?: string;
  criadoEm: string;
  aprovadoEm?: string;
  recusadoEm?: string;
}

export function calcularPontosPublicacao(visualizacoes: number): number {
  const blocos = Math.floor(Math.max(0, visualizacoes) / 100);
  return blocos * 20;
}

export function corrigirMojibakeUtf8(str?: string | null): string {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/Ã¡/g, 'á')
    .replace(/Ã /g, 'à')
    .replace(/Ã¢/g, 'â')
    .replace(/Ã£/g, 'ã')
    .replace(/Ã©/g, 'é')
    .replace(/Ãª/g, 'ê')
    .replace(/Ã­/g, 'í')
    .replace(/Ã³/g, 'ó')
    .replace(/Ã´/g, 'ô')
    .replace(/Ãµ/g, 'õ')
    .replace(/Ãº/g, 'ú')
    .replace(/Ã§/g, 'ç')
    .replace(/Ã/g, 'Á')
    .replace(/Ã€/g, 'À')
    .replace(/Ã‚/g, 'Â')
    .replace(/Ãƒ/g, 'Ã')
    .replace(/Ã‰/g, 'É')
    .replace(/ÃŠ/g, 'Ê')
    .replace(/Ã/g, 'Í')
    .replace(/Ã“/g, 'Ó')
    .replace(/Ã”/g, 'Ô')
    .replace(/Ã•/g, 'Õ')
    .replace(/Ãš/g, 'Ú')
    .replace(/Ã‡/g, 'Ç');
}

export function sanitizarTextoPortuguesComAcento(valor?: string | null): string {
  if (!valor || typeof valor !== 'string') return '';
  let res = corrigirMojibakeUtf8(valor).normalize('NFC');
  // Remove dígitos espúrios colados a palavras acentuadas (ex.: só4 -> só, promoção4 -> promoção, vídeo2 -> vídeo)
  res = res.replace(
    /([a-zA-Z\u00C0-\u017F]*[\u00C0-\u017F][a-zA-Z\u00C0-\u017F]*)[0-9]+(?=[\s.,;:!?\-_/()"'“”«»]|$)/gu,
    '$1'
  );
  // Remove dígitos espúrios colados imediatamente após vogal ou caractere acentuado
  res = res.replace(
    /(?<=[áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ])[0-9]+(?=[\s.,;:!?\-_/()"'“”«»]|$)/gu,
    ''
  );
  return res;
}

export function corrigirMarcaIndaiaNews(valor: string): string {
  if (!valor) return valor;
  const base = sanitizarTextoPortuguesComAcento(valor);
  return base
    .replace(/INDAI[AÁ]\s*[-_]?\s*N+E+U+W+S+/gi, 'INDAIÁ NEWS')
    .replace(/INDAIA\s*[-_]?\s*NEWS/gi, 'INDAIÁ NEWS')
    .replace(/IND[AÁ]IA\s*[-_]?\s*NEUWS/gi, 'INDAIÁ NEWS')
    .replace(/INDA\s*[-_]?\s*(?:NEUWS|NEWS)/gi, 'INDAIÁ NEWS')
    .replace(/INDAI[AÁ]\s*[-_]?\s*VIEWS/gi, 'INDAIÁ NEWS')
    .replace(/INDA\s*[-_]?\s*VIEWS/gi, 'INDAIÁ NEWS')
    .replace(/NEUWS/gi, 'NEWS')
    .replace(/INDAIÁ\s+NEWS/gi, 'INDAIÁ NEWS');
}

export function formatarMoedaBRL(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
}

export function formatarWhatsappLink(numero: string, mensagem?: string): string {
  const digitos = numero.replace(/\D/g, '');
  const comDdi = digitos.startsWith('55') ? digitos : `55${digitos}`;
  const texto = mensagem ? `?text=${encodeURIComponent(mensagem)}` : '';
  return `https://wa.me/${comDdi}${texto}`;
}

export function normalizarCpfDigitos(valor?: string | null): string {
  return String(valor || '').replace(/\D/g, '').slice(0, 11);
}

export function formatarCpf(valor: string): string {
  const d = normalizarCpfDigitos(valor);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

export function validarCpfStrict(cpfRaw?: string | null): boolean {
  const cpf = normalizarCpfDigitos(cpfRaw);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(cpf[i]) * (10 - i);
  }
  let dig1 = (soma * 10) % 11;
  if (dig1 === 10) dig1 = 0;
  if (dig1 !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(cpf[i]) * (11 - i);
  }
  let dig2 = (soma * 10) % 11;
  if (dig2 === 10) dig2 = 0;
  return dig2 === Number(cpf[10]);
}

export function formatarCep(valor: string): string {
  const d = String(valor || '').replace(/\D/g, '').slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5, 8)}`;
}

export function formatarWhatsappInput(valor: string): string {
  const d = String(valor || '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
}

export function ehPublicacaoSistemaOuLixoCliente(pub?: Partial<Publicacao> | null): boolean {
  if (!pub) return true;
  const id = String(pub.id || '').trim().toLowerCase();
  const tipo = String(pub.tipo || '').trim().toLowerCase();
  const tipoFeed = String((pub as { tipoPostFeed?: string }).tipoPostFeed || '').trim().toLowerCase();
  const autor = String(pub.autorNome || '').trim().toLowerCase();
  const titulo = String(pub.titulo || '').trim().toLowerCase();
  const texto = String(pub.texto || '').trim();

  if (
    id.startsWith('cfg-') ||
    id.startsWith('sistema-') ||
    id === 'sistema-vagas-publicas-cache'
  ) {
    return true;
  }
  if (
    [
      'vagas_publicas_cache',
      'vaga_empresa_portal',
      'curriculo_candidato',
      'candidatura_vaga',
      'noticia_real',
      'config_noticias',
      'config_capa',
      'config_destaques_adm',
      'servico_autonomo',
      'especialista_perfil',
    ].includes(tipo)
  ) {
    return true;
  }
  if (tipoFeed === 'vender_produto' || tipoFeed === 'servico') {
    return true;
  }
  if (autor === 'sistema vagas' || autor === 'sistema') {
    return true;
  }
  if (titulo.includes('cache de vagas')) {
    return true;
  }
  if (
    (texto.startsWith('{') || texto.startsWith('[')) &&
    (texto.includes('"vagas":') ||
      texto.includes('"chaveDeduplicacao"') ||
      texto.includes('"fontesIndisponiveis"') ||
      texto.includes('"fontes":'))
  ) {
    return true;
  }
  return false;
}

export const LINK_PUBLICO_PORTAL = 'https://portal-indaiatuba.onrender.com';

export function montarLinkIndicacaoPublico(codigoIndicacao?: string): string {
  const codigoLimpo = (codigoIndicacao || '').trim().toUpperCase();
  if (!codigoLimpo) return LINK_PUBLICO_PORTAL;
  return `${LINK_PUBLICO_PORTAL}/?ref=${encodeURIComponent(codigoLimpo)}`;
}

export function montarLinkRepresentantePublico(codigoRepresentante?: string): string {
  const codigoLimpo = (codigoRepresentante || '').trim().toUpperCase();
  if (!codigoLimpo) return LINK_PUBLICO_PORTAL;
  return `${LINK_PUBLICO_PORTAL}/?rep=${encodeURIComponent(codigoLimpo)}`;
}

export function montarLinkCatalogoPublico(comercioIdOuSlug?: string): string {
  const idLimpo = (comercioIdOuSlug || '').trim();
  const base =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : LINK_PUBLICO_PORTAL;
  if (!idLimpo) return base;
  return `${base}/?catalogo=${encodeURIComponent(idLimpo)}`;
}

export function montarMensagemIndicacao(codigoIndicacao: string): string {
  const codigoLimpo = codigoIndicacao.trim().toUpperCase();
  const link = montarLinkIndicacaoPublico(codigoLimpo);
  return `Oi! Entre no INDAIÁ NEWS — Portal de Indaiatuba com meu código ${codigoLimpo} para ganhar dinheiro postando e participando de sorteios:\n${link}`;
}

export const AREAS_VAGA_EMPREGO = [
  'Construção Civil',
  'Atendimento e Vendas',
  'Indústria e Produção',
  'Logística e Transporte',
  'Alimentação e Cozinha',
  'Administrativo e Financeiro',
  'Saúde e Cuidados',
  'Limpeza e Conservação',
  'Manutenção e Elétrica',
  'Tecnologia e TI',
  'Educação',
  'Serviços Gerais',
  'Outros',
] as const;

export type AreaVagaEmprego = (typeof AREAS_VAGA_EMPREGO)[number];

export type OrigemVagaEmprego =
  | 'pat_indaiatuba'
  | 'prefeitura_indaiatuba'
  | 'pat_salto'
  | 'prefeitura_salto'
  | 'pat_itu'
  | 'prefeitura_itu'
  | 'pat_elias_fausto'
  | 'prefeitura_elias_fausto'
  | 'pat_monte_mor'
  | 'prefeitura_monte_mor'
  | 'pat_campinas'
  | 'prefeitura_campinas'
  | 'empresa_portal';

export interface VagaEmpregoItem {
  id: string;
  titulo: string;
  empresa: string;
  bairroOuCidade: string;
  salario?: string;
  quantidade?: number;
  experiencia?: string;
  escolaridade?: string;
  requisitos: string;
  resumoIA?: string;
  area: AreaVagaEmprego;
  semExperiencia: boolean;
  pcd: boolean;
  jovemAprendiz: boolean;
  origem: OrigemVagaEmprego;
  fonteNome: string;
  fonteLink?: string;
  dataPublicacao: string;
  dataFormatada: string;
  empresaPortalId?: string;
  empresaPortalPlano?: 'ouro' | 'rubi';
  whatsappEmpresa?: string;
  emailEmpresa?: string;
  statusAprovacao?: 'pendente' | 'aprovado' | 'rejeitado';
  tipoContrato?: 'CLT' | 'Temporário' | 'Estágio' | 'Autônomo';
  chaveDeduplicacao: string;
}

export interface StatusFonteVaga {
  id: string;
  nome: string;
  url: string;
  status: 'ok' | 'indisponivel' | 'somente_link_oficial';
  itensColetados: number;
  ultimoErro?: string;
  ultimaTentativaEm?: string;
  observacao?: string;
}

export interface VagasEstadoPublico {
  vagas: VagaEmpregoItem[];
  atualizadoEm: string;
  atualizadoHora: string;
  fontes: StatusFonteVaga[];
  fontesIndisponiveis: string[];
  avisoIndisponibilidade?: string;
}

export interface CurriculoEmpregoAnterior {
  empresa: string;
  cargo: string;
  periodo: string;
  atividades: string;
}

export interface CurriculoDadosForm {
  nome: string;
  whatsapp: string;
  email: string;
  bairro: string;
  cargoDesejado: string;
  experiencia: string;
  empregosAnteriores: CurriculoEmpregoAnterior[];
  cursos: string;
  escolaridade: string;
  habilidades: string;
  fotoUrl?: string;
}

export interface CurriculoSalvo extends CurriculoDadosForm {
  id: string;
  whatsappNormalizado: string;
  resumoProfissional: string;
  textoFormatado: string;
  criadoEm: string;
  atualizadoEm: string;
}

export type StatusCandidatura = 'enviada' | 'visualizada' | 'em_contato';
export type CanalCandidatura = 'whatsapp' | 'email' | 'painel_empresa' | 'link_externo';

export interface CandidaturaVagaItem {
  id: string;
  candidatoId: string;
  candidatoNome: string;
  candidatoWhatsapp: string;
  candidatoEmail?: string;
  vagaId: string;
  vagaTitulo: string;
  empresa: string;
  origem: OrigemVagaEmprego;
  via: CanalCandidatura;
  empresaPortalId?: string;
  status: StatusCandidatura;
  criadoEm: string;
  dataFormatada: string;
  curriculoResumo?: string;
  curriculoTexto?: string;
  curriculoSnapshot?: CurriculoDadosForm;
}

