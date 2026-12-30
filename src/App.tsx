import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Car,
  Crown,
  ExternalLink,
  Flame,
  Gem,
  Home,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { AvatarUsuario } from './components/AvatarUsuario';
import { BotaoInstalarApp } from './components/BotaoInstalarApp';
import { CapaInicioHero } from './components/CapaInicioHero';
import { DinhoChat } from './components/DinhoChat';
import {
  IndaNewsLogo,
  MARCA_SLOGAN,
  MARCA_SUBTITULO,
} from './components/IndaNewsLogo';
import { PublicacaoCard } from './components/PublicacaoCard';
import { SecaoAdm } from './components/SecaoAdm';
import { SecaoCadastroEscolha } from './components/SecaoCadastroEscolha';
import { SecaoCatalogoComercio } from './components/SecaoCatalogoComercio';
import { SecaoEditarCadastro, type DadosEditarPerfilForm } from './components/SecaoEditarCadastro';
import { EmpresaFotoOuIniciais } from './components/EmpresaFotoOuIniciais';
import { SecaoEmpregos, type AbaEmpregos } from './components/SecaoEmpregos';
import { SecaoMeuSaldo } from './components/SecaoMeuSaldo';
import { SecaoMonetizar, type TopGanhadorItem } from './components/SecaoMonetizar';
import { SecaoPlanos } from './components/SecaoPlanos';
import { SecaoPainelProfissional } from './components/SecaoProfissional';
import { SecaoPainelRepresentante } from './components/SecaoRepresentantes';
import {
  SecaoCriadorLocal,
  SecaoMeusGanhosCriador,
  SecaoTarefasPontos,
} from './components/SecaoRendaExtra';
import {
  CardServicoPublico,
  CarrosselServicosAutonomos,
  SecaoOferecerServico,
  SecaoServicos,
  ordenarServicosPublicos,
} from './components/SecaoServicos';
import {
  ModalAnuncio,
  SecaoColunistas,
  SecaoComercios,
  SecaoVideos,
  SecaoVozDoPovo,
  TelaAnuncio,
  TelaCadastro,
} from './components/SecoesInternas';
import {
  AchadosIndaiatubaCarousel,
  CupomDoDiaCard,
  SorteioRelampagoCard,
  TopEmpresasSemanaCard,
} from './components/SecoesAtracao';
import {
  BannerPlanosCarrossel,
  FaixaCategoriasHome,
  SecaoEmpresasListagemHome,
  SecaoNoticiasHome,
  type AcaoCategoriaHome,
} from './components/SecoesHomeNova';
import {
  CarrosselDestaquesHome,
  type ItemDestaqueHome,
} from './components/CarrosselDestaquesHome';
import { ModalDestaquePostagem } from './components/ModalDestaquePostagem';
import {
  MenuLateralPortal,
  type FiltroGuiaComercial,
} from './components/MenuLateralPortal';
import {
  ModaisInstitucionaisFooter,
  type TipoModalFooter,
} from './components/ModaisInstitucionaisFooter';
import {
  removerRascunhoVideoPorIdentificadores,
  salvarRascunhoVideoEmIdentificadores,
} from './utils/videoRascunhos';
import { ordenarNoticiasPorRelevanciaEData } from './utils/noticiasRelevancia';
import { SecaoAcontecendoAgora } from './components/TempoRealIA';
import { RelogioClimaTopo } from './components/ClimaIndaiatubaCompacto';
import { SecaoImoveis } from './components/SecaoImoveis';
import {
  CabecalhoSegmentoPortal,
  SecaoSegmentoClassificados,
  SecaoSegmentoCupons,
  SecaoSegmentoEmpresa,
  SecaoSegmentoEscolas,
  SecaoSegmentoEspecialistas,
  SecaoSegmentoEventos,
  SecaoSegmentoOrcamentos,
  SecaoSegmentoServicosPublicos,
  SecaoSegmentoTurismo,
} from './components/SecaoSegmentoPortal';
import { TelaTransicaoSegmento } from './components/TelaTransicaoSegmento';
import {
  ModalDenunciaSocial,
  type AlvoDenunciaSocial,
} from './components/ModalDenunciaSocial';
import { SecaoFeedCidade } from './components/SecaoFeedCidade';
import { SecaoPerfilPessoa } from './components/SecaoPerfilPessoa';
import { ModalAnuncioCarrossel } from './components/ModalAnuncioCarrossel';
import { ModalBuscaLupa } from './components/ModalBuscaLupa';
import {
  ehSegmentoEmpresaId,
  MAPA_SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from './config/segmentosPortal';
import { DADOS_INICIAIS } from './data/seedData';
import {
  corrigirMarcaIndaiaNews,
  ehComercioPagoConfirmado,
  ehPublicacaoSistemaOuLixoCliente,
  formatarMoedaBRL,
  montarLinkIndicacaoPublico,
  type AnuncioProdutoMorador,
  type AtualizacaoTempoRealIA,
  type CapaInicioConfig,
  type CatalogoItem,
  type CategoriaComercio,
  type CategoriaNoticiaReal,
  type Comercio,
  type ContaUsuarioSaldo,
  type CurriculoSalvo,
  type EstatisticasVisitas,
  type EventoTempoReal,
  type MeuPlanoStatus,
  type MonetizadorPerfil,
  type NoticiasEstadoPublico,
  type OrigemVisualizacaoComercio,
  type PedidoPlano,
  type PortalData,
  type Publicacao,
  type SecaoAtiva,
  type VagasEstadoPublico,
  type SorteioRelampagoEstado,
  type VideoRubiGerado,
} from './types';

const CHAVE_CACHE_PORTAL = 'portal_indaiatuba_dados_v1';
const CHAVE_REACOES = 'portal_indaiatuba_reacoes_v1';
const CHAVE_VISITANTE_ID = 'portal_indaiatuba_visitante_v1';
const CHAVE_TAB_ID = 'portal_indaiatuba_aba_v1';
const CHAVE_VISITAS_CACHE = 'portal_indaiatuba_visitas_v1';
const CHAVE_SORTEIO_PARTICIPACAO = 'portal_indaiatuba_sorteio_hoje_v1';
const CHAVE_MONETIZADOR = 'portal_indaiatuba_monetizador_v1';

function dataHojeLocal(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function obterOuCriarId(armazenamento: Storage, chave: string, prefixo: string): string {
  try {
    const existente = armazenamento.getItem(chave);
    if (existente) return existente;
    const novo =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `${prefixo}-${crypto.randomUUID()}`
        : `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    armazenamento.setItem(chave, novo);
    return novo;
  } catch {
    return `${prefixo}-${Date.now()}`;
  }
}

interface ReacoesUsuario {
  curtidas: string[];
  amadas: string[];
  apoiadas: string[];
}

function carregarReacoesLocais(): ReacoesUsuario {
  try {
    const raw = localStorage.getItem(CHAVE_REACOES);
    if (raw) {
      const parsed = JSON.parse(raw) as ReacoesUsuario;
      return {
        curtidas: Array.isArray(parsed.curtidas) ? parsed.curtidas : [],
        amadas: Array.isArray(parsed.amadas) ? parsed.amadas : [],
        apoiadas: Array.isArray(parsed.apoiadas) ? parsed.apoiadas : [],
      };
    }
  } catch {
    // ignora falha de armazenamento local
  }
  return { curtidas: [], amadas: [], apoiadas: [] };
}

const CHAVE_REF_INDICACAO_LEGADO = 'portal_indaiatuba_ref_v1';
const CHAVE_REP_INDICACAO_LEGADO = 'portal_indaiatuba_rep_v1';

function limparCodigosLegadoStorage(): void {
  try {
    localStorage.removeItem(CHAVE_REF_INDICACAO_LEGADO);
    localStorage.removeItem(CHAVE_REP_INDICACAO_LEGADO);
  } catch {
    // ignora
  }
  try {
    sessionStorage.removeItem(CHAVE_REF_INDICACAO_LEGADO);
    sessionStorage.removeItem(CHAVE_REP_INDICACAO_LEGADO);
  } catch {
    // ignora
  }
}

function lerRefDaUrlApenas(): { codigo: string; veioDaUrl: boolean } {
  try {
    const href = window.location.href || '';
    let ref = '';
    const params = new URLSearchParams(window.location.search);
    ref = (params.get('ref') || '').trim();
    if (!ref && window.location.hash.includes('ref=')) {
      const hashQuery = window.location.hash.split('?')[1] || window.location.hash.replace(/^#/, '');
      ref = (new URLSearchParams(hashQuery).get('ref') || '').trim();
    }
    if (!ref) {
      const match = href.match(/[?&#]ref=([A-Za-z0-9_-]+)/i);
      if (match?.[1]) ref = match[1].trim();
    }
    ref = ref.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
    if (ref) {
      return { codigo: ref, veioDaUrl: true };
    }
    return { codigo: '', veioDaUrl: false };
  } catch {
    return { codigo: '', veioDaUrl: false };
  }
}

function lerRepDaUrlApenas(): { codigo: string; veioDaUrl: boolean } {
  try {
    const href = window.location.href || '';
    let rep = '';
    const params = new URLSearchParams(window.location.search);
    rep = (params.get('rep') || '').trim();
    if (!rep && window.location.hash.includes('rep=')) {
      const hashQuery = window.location.hash.split('?')[1] || window.location.hash.replace(/^#/, '');
      rep = (new URLSearchParams(hashQuery).get('rep') || '').trim();
    }
    if (!rep) {
      const match = href.match(/[?&#]rep=([A-Za-z0-9_-]+)/i);
      if (match?.[1]) rep = match[1].trim();
    }
    rep = rep.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
    if (rep) {
      return { codigo: rep, veioDaUrl: true };
    }
    return { codigo: '', veioDaUrl: false };
  } catch {
    return { codigo: '', veioDaUrl: false };
  }
}

function lerCatalogoDaUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const cat = (params.get('catalogo') || '').trim();
    if (cat) return cat;
    if (window.location.hash.includes('catalogo=')) {
      const hashQuery =
        window.location.hash.split('?')[1] || window.location.hash.replace(/^#/, '');
      return (new URLSearchParams(hashQuery).get('catalogo') || '').trim();
    }
  } catch {
    // ignora
  }
  return '';
}

export default function App() {
  const refInicial = useRef<{ codigo: string; veioDaUrl: boolean } | null>(null);
  if (refInicial.current === null) {
    limparCodigosLegadoStorage();
    refInicial.current = lerRefDaUrlApenas();
  }
  const repInicial = useRef<{ codigo: string; veioDaUrl: boolean } | null>(null);
  if (repInicial.current === null) {
    repInicial.current = lerRepDaUrlApenas();
  }
  const catalogoInicialUrl = useRef<string | null>(null);
  if (catalogoInicialUrl.current === null) {
    catalogoInicialUrl.current = lerCatalogoDaUrl();
  }

  const [dados, setDados] = useState<PortalData>(() => {
    const idsComerciosFake = new Set(['com-1', 'com-2', 'com-3', 'com-4', 'com-5', 'com-6', 'com-7']);
    const idsPubsFake = new Set([
      'pub-1',
      'pub-2',
      'pub-3',
      'pub-4',
      'pub-col-1',
      'pub-col-2',
      'pub-voz-1',
      'pub-voz-2',
      'pub-1797624698232',
    ]);
    const ehNomeTesteCache = (nome?: string): boolean => {
      const n = String(nome || '').trim().toLowerCase();
      if (!n) return false;
      return (
        n.includes('comercio invalido') ||
        n.includes('comércio inválido') ||
        n.includes('padaria teste rep') ||
        n.includes('teste rep verificacao') ||
        n.includes('teste rep verificação') ||
        n.includes('loja de teste')
      );
    };
    try {
      const salvo = localStorage.getItem(CHAVE_CACHE_PORTAL);
      if (salvo) {
        const parsed = JSON.parse(salvo) as PortalData;
        if (Array.isArray(parsed.comercios) && Array.isArray(parsed.publicacoes)) {
          return {
            ...parsed,
            comercios: parsed.comercios.filter(
              (c) => !idsComerciosFake.has(c.id) && !ehNomeTesteCache(c.nome)
            ),
            publicacoes: parsed.publicacoes.filter(
              (p) => !idsPubsFake.has(p.id) && !ehNomeTesteCache(p.autorNome)
            ),
            tempoReal: [],
            tempoRealIA: [],
            servicos: Array.isArray(parsed.servicos) ? parsed.servicos : [],
          };
        }
      }
    } catch {
      // ignora cache inválido
    }
    return DADOS_INICIAIS;
  });

  const [secaoAtiva, setSecaoAtiva] = useState<SecaoAtiva>(() =>
    catalogoInicialUrl.current
      ? 'catalogo_comercio'
      : repInicial.current?.veioDaUrl || refInicial.current?.veioDaUrl
      ? 'cadastro'
      : 'inicio'
  );
  const [comercioModal, setComercioModal] = useState<Comercio | null>(null);
  const [autoPlayVideoModal, setAutoPlayVideoModal] = useState(false);
  const [destaqueAberto, setDestaqueAberto] = useState<{
    item: ItemDestaqueHome;
    scrollY: number;
  } | null>(null);
  const [catalogoAlvo, setCatalogoAlvo] = useState<{
    comercio: Comercio | null;
    catalogo: CatalogoItem[];
    carregando: boolean;
    erro: string;
  } | null>(null);
  const [abaInicialRubiModal, setAbaInicialRubiModal] = useState<{
    aba: 'anuncio' | 'video' | 'catalogo' | 'meus_videos';
    nonce: number;
  } | null>(null);
  const [abrirCadastroPlanoModal, setAbrirCadastroPlanoModal] = useState<{
    nonce: number;
    planoId?: 'ouro' | 'rubi';
    forma?: 'pix' | 'cartao';
    renovar?: boolean;
  } | null>(null);
  const [reacoes, setReacoes] = useState<ReacoesUsuario>(carregarReacoesLocais);
  const [menuTresPontosAberto, setMenuTresPontosAberto] = useState(false);
  const [buscaPortal, setBuscaPortal] = useState('');
  const [filtroGuiaComercial, setFiltroGuiaComercial] = useState<FiltroGuiaComercial | null>(null);
  const [modalFooter, setModalFooter] = useState<TipoModalFooter | null>(null);
  const [categoriaFaixaAtiva, setCategoriaFaixaAtiva] = useState<AcaoCategoriaHome>('inicio');
  const [segmentoTransicao, setSegmentoTransicao] = useState<SegmentoPortalId | null>(null);
  const timerTransicaoSegmentoRef = useRef<number | null>(null);
  const [filtroCategoriaNoticia, setFiltroCategoriaNoticia] =
    useState<CategoriaNoticiaReal | null>(null);
  const [noticiasReais, setNoticiasReais] = useState<NoticiasEstadoPublico | null>(null);
  const [vagasEstado, setVagasEstado] = useState<VagasEstadoPublico | null>(null);
  const [carregandoVagas, setCarregandoVagas] = useState(false);
  const [abaInicialEmpregos, setAbaInicialEmpregos] = useState<AbaEmpregos>('vagas');
  const [tokenCandidato, setTokenCandidato] = useState('');
  const [curriculoSalvo, setCurriculoSalvo] = useState<CurriculoSalvo | null>(null);
  const [capaInicio, setCapaInicio] = useState<CapaInicioConfig | null>(null);
  const [atualizandoNoticias, setAtualizandoNoticias] = useState(false);
  const [visitas, setVisitas] = useState<EstatisticasVisitas>(() => {
    try {
      const raw = localStorage.getItem(CHAVE_VISITAS_CACHE);
      if (raw) {
        const parsed = JSON.parse(raw) as EstatisticasVisitas;
        if (typeof parsed.totalVisitas === 'number') {
          return {
            onlineAgora: Math.max(1, parsed.onlineAgora || 1),
            visitasHoje: Math.max(1, parsed.visitasHoje || 1),
            totalVisitas: Math.max(1, parsed.totalVisitas || 1),
          };
        }
      }
    } catch {
      // ignora cache inválido
    }
    return { onlineAgora: 1, visitasHoje: 1, totalVisitas: 1 };
  });
  const [abaInicialCuponsAchados, setAbaInicialCuponsAchados] = useState<'cupons' | 'achados'>('cupons');
  const [abaInicialCadastro, setAbaInicialCadastro] = useState<
    'comercio' | 'monetizador' | 'servicos' | 'representante' | 'especialista'
  >(() => (refInicial.current?.veioDaUrl && !repInicial.current?.veioDaUrl ? 'monetizador' : 'comercio'));
  const [abaCadastroNonce, setAbaCadastroNonce] = useState(0);
  const [categoriaServicoInicial, setCategoriaServicoInicial] = useState<string>('');
  const [categoriaComercioInicial, setCategoriaComercioInicial] = useState<string>('');
  const [categoriaComercioTravada, setCategoriaComercioTravada] = useState<boolean>(false);
  const [modoEspecialistaInicial, setModoEspecialistaInicial] = useState<'cadastro' | 'login'>('cadastro');
  const [participandoSorteio, setParticipandoSorteio] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(CHAVE_SORTEIO_PARTICIPACAO);
      if (raw) {
        const parsed = JSON.parse(raw) as { data?: string; participando?: boolean };
        return parsed.data === dataHojeLocal() && Boolean(parsed.participando);
      }
    } catch {
      // ignora
    }
    return false;
  });
  const [enviandoSorteio, setEnviandoSorteio] = useState(false);
  const [rascunhoAnuncioIA, setRascunhoAnuncioIA] = useState<{
    titulo: string;
    texto: string;
    precoPromocao: string;
  } | null>(null);
  const [monetizador, setMonetizador] = useState<MonetizadorPerfil | null>(null);
  const [comercioLogado, setComercioLogado] = useState<ContaUsuarioSaldo | null>(null);
  const [meuPlano, setMeuPlano] = useState<MeuPlanoStatus | null>(null);
  const [topGanhadores, setTopGanhadores] = useState<TopGanhadorItem[]>([]);
  const [tokenUsuario, setTokenUsuario] = useState<string>('');
  const [tokenAdm, setTokenAdm] = useState<string>('');
  const [abaInicialAdm, setAbaInicialAdm] = useState<
    { aba: 'visitas' | 'criar_video' | 'meus_videos'; nonce: number } | undefined
  >(undefined);
  const [tokenProfissional, setTokenProfissional] = useState<string>('');
  const [temSessaoRepresentante, setTemSessaoRepresentante] = useState<boolean>(() => {
    try {
      return Boolean((localStorage.getItem('portal_indaiatuba_rep_token_v1') || '').trim());
    } catch {
      return false;
    }
  });
  const [repPainelNonce, setRepPainelNonce] = useState(0);
  const [mensagemSucessoConta, setMensagemSucessoConta] = useState<string>('');
  const [avisoFeed, setAvisoFeed] = useState<string>('');
  const [avisoEmpresas, setAvisoEmpresas] = useState<string>('');
  const [perfilPessoaAlvo, setPerfilPessoaAlvo] = useState<string>('');
  const [origemEditarPerfil, setOrigemEditarPerfil] = useState<SecaoAtiva | null>(null);
  const [abrirComposerFeedNonce, setAbrirComposerFeedNonce] = useState<number>(0);
  const [lupaAberta, setLupaAberta] = useState(false);
  const [termoLupaInicial, setTermoLupaInicial] = useState('');
  const [denunciaAlvo, setDenunciaAlvo] = useState<AlvoDenunciaSocial | null>(null);
  const [publicacaoEditando, setPublicacaoEditando] = useState<
    PortalData['publicacoes'][number] | null
  >(null);
  const [chavePublicacoes, setChavePublicacoes] = useState(0);
  const [modalAnuncioCarrossel, setModalAnuncioCarrossel] = useState<{
    aberto: boolean;
    produto?: AnuncioProdutoMorador | null;
    renovar?: boolean;
  }>({ aberto: false });
  const [refreshMeusAnunciosNonce, setRefreshMeusAnunciosNonce] = useState(0);
  const [codigoRefUrl, setCodigoRefUrl] = useState<string>(
    () => refInicial.current?.codigo || ''
  );
  const [codigoRepUrl, setCodigoRepUrl] = useState<string>(
    () => repInicial.current?.codigo || ''
  );

  const filaVisualizacoesRef = useRef<Set<string>>(new Set());
  const timerVisualizacoesRef = useRef<number | null>(null);
  const ultimaVisitaEmpresaRef = useRef<Map<string, number>>(new Map());
  const tokenUsuarioRef = useRef<string>('');
  const feedPortalRef = useRef<HTMLElement | null>(null);
  const storiesContainerRef = useRef<HTMLDivElement | null>(null);
  const storiesPosRef = useRef(0);
  const arrastandoMouseRef = useRef(false);
  const inicioMouseXRef = useRef(0);
  const inicioScrollLeftRef = useRef(0);
  const moveuArrasteRef = useRef(false);
  const tocandoRef = useRef(false);
  const iaEmAndamentoRef = useRef(false);

  useEffect(() => {
    tokenUsuarioRef.current = tokenUsuario;
  }, [tokenUsuario]);

  const carregarDadosPortal = useCallback(async () => {
    try {
      const res = await fetch('/api/portal');
      if (!res.ok) return;
      const remoto = (await res.json()) as PortalData | null;
      if (remoto && Array.isArray(remoto.publicacoes)) {
        const publicacoesOrdenadas = [...remoto.publicacoes].sort((a, b) => {
          const ta = Date.parse(a.criadoEm || '') || 0;
          const tb = Date.parse(b.criadoEm || '') || 0;
          return tb - ta;
        });
        const normalizado: PortalData = {
          ...remoto,
          comercios: Array.isArray(remoto.comercios) ? remoto.comercios : [],
          publicacoes: publicacoesOrdenadas,
          tempoReal: Array.isArray(remoto.tempoReal) ? remoto.tempoReal : [],
          tempoRealIA: Array.isArray(remoto.tempoRealIA) ? remoto.tempoRealIA : [],
          servicos: Array.isArray(remoto.servicos) ? remoto.servicos : [],
          cupons: Array.isArray(remoto.cupons) ? remoto.cupons : [],
          eventos: Array.isArray(remoto.eventos) ? remoto.eventos : [],
          produtosVender: Array.isArray(remoto.produtosVender) ? remoto.produtosVender : [],
        };
        setDados(normalizado);
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(normalizado));
        } catch {
          // ignora limite de armazenamento local quando houver muitos dados
        }
        if (remoto.visitas) {
          const v: EstatisticasVisitas = {
            onlineAgora: Math.max(1, remoto.visitas.onlineAgora || 1),
            visitasHoje: Math.max(1, remoto.visitas.visitasHoje || 1),
            totalVisitas: Math.max(1, remoto.visitas.totalVisitas || 1),
          };
          setVisitas(v);
          try {
            localStorage.setItem(CHAVE_VISITAS_CACHE, JSON.stringify(v));
          } catch {
            // ignora
          }
        }
        const meuId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
        if (remoto.sorteioRelampago && Array.isArray(remoto.sorteioRelampago.participantesIds)) {
          if (remoto.sorteioRelampago.participantesIds.includes(meuId)) {
            setParticipandoSorteio(true);
          }
        }
        if (Array.isArray(remoto.topGanhadores)) {
          setTopGanhadores(remoto.topGanhadores);
        }
        if (remoto.noticiasReais) {
          setNoticiasReais(remoto.noticiasReais);
        }
        if (remoto.capaInicio) {
          setCapaInicio(remoto.capaInicio);
        }
      }
    } catch {
      // mantém dados em cache local quando sem rede
    }
  }, []);

  useEffect(() => {
    carregarDadosPortal();
  }, [carregarDadosPortal]);

  const contaAtiva: ContaUsuarioSaldo | null = monetizador || comercioLogado;
  const usuarioLogado = Boolean(tokenUsuario && contaAtiva);

  useEffect(() => {
    try {
      localStorage.removeItem(CHAVE_MONETIZADOR);
    } catch {
      // ignora
    }
    let ativo = true;
    fetch('/api/usuarios/eu', {
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          payload: {
            tokenUsuario?: string;
            tipo?: 'Monetizador' | 'Comercio' | 'Colunista';
            monetizador?: MonetizadorPerfil;
            usuario?: ContaUsuarioSaldo;
            topGanhadores?: TopGanhadorItem[];
          } | null
        ) => {
          if (!ativo || !payload || !payload.tokenUsuario) return;
          setTokenUsuario(payload.tokenUsuario);
          if (payload.tipo === 'Monetizador' && payload.monetizador) {
            setComercioLogado(null);
            setMonetizador(payload.monetizador);
          } else if (payload.usuario) {
            setMonetizador(null);
            setComercioLogado(payload.usuario);
          }
          if (Array.isArray(payload.topGanhadores)) {
            setTopGanhadores(payload.topGanhadores);
          }
        }
      )
      .catch(() => {
        // sem sessão ativa
      });
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!contaAtiva?.id || !tokenUsuario) return;
    let ativo = true;
    fetch(`/api/monetizadores/${contaAtiva.id}`, {
      credentials: 'include',
      headers: { Authorization: `Bearer ${tokenUsuario}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          payload: {
            monetizador?: MonetizadorPerfil;
            contaSaldo?: ContaUsuarioSaldo;
            topGanhadores?: TopGanhadorItem[];
          } | null
        ) => {
          if (!ativo || !payload) return;
          if (payload.monetizador) {
            setMonetizador(payload.monetizador);
          } else if (payload.contaSaldo) {
            setComercioLogado(payload.contaSaldo);
          }
          if (Array.isArray(payload.topGanhadores)) {
            setTopGanhadores(payload.topGanhadores);
          }
        }
      )
      .catch(() => {
        // ignora falha momentânea
      });
    return () => {
      ativo = false;
    };
  }, [contaAtiva?.id, tokenUsuario]);

  const [verificandoMeuPlano, setVerificandoMeuPlano] = useState(false);
  const reqMeuPlanoRef = useRef(0);

  const carregarMeuPlano = useCallback(async () => {
    const reqId = ++reqMeuPlanoRef.current;
    if (!tokenUsuario) {
      setMeuPlano(null);
      setVerificandoMeuPlano(false);
      return;
    }
    setVerificandoMeuPlano(true);
    try {
      const resp = await fetch('/api/planos/meu', {
        credentials: 'include',
        cache: 'no-store',
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (!resp.ok) {
        if (reqId === reqMeuPlanoRef.current) {
          setMeuPlano(null);
        }
        return;
      }
      const payload = (await resp.json()) as MeuPlanoStatus;
      if (reqId === reqMeuPlanoRef.current) {
        setMeuPlano(payload);
      }
    } catch {
      // ignora falha momentânea
    } finally {
      if (reqId === reqMeuPlanoRef.current) {
        setVerificandoMeuPlano(false);
      }
    }
  }, [tokenUsuario]);

  useEffect(() => {
    setMeuPlano(null);
    void carregarMeuPlano();
  }, [carregarMeuPlano, contaAtiva?.id]);

  const registrarVisualizacaoEmpresa = useCallback(
    async (
      comercioId?: string,
      origem: OrigemVisualizacaoComercio = 'pagina'
    ) => {
      const idLimpo = String(comercioId || '').trim();
      if (!idLimpo) return;
      const agora = Date.now();
      const chaveLocal = `${idLimpo}:${origem}`;
      const ultimo = ultimaVisitaEmpresaRef.current.get(chaveLocal) || 0;
      if (agora - ultimo < 5000) return;
      ultimaVisitaEmpresaRef.current.set(chaveLocal, agora);

      try {
        const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (tokenUsuarioRef.current) {
          headers.Authorization = `Bearer ${tokenUsuarioRef.current}`;
          headers['X-Requested-With'] = 'XMLHttpRequest';
        }
        const resp = await fetch(
          `/api/comercios/${encodeURIComponent(idLimpo)}/visualizacao`,
          {
            method: 'POST',
            credentials: 'include',
            headers,
            body: JSON.stringify({ visitanteId, origem }),
          }
        );
        if (!resp.ok) return;
        const payload = (await resp.json().catch(() => ({}))) as {
          topEmpresasSemana?: PortalData['topEmpresasSemana'];
        };
        if (Array.isArray(payload.topEmpresasSemana)) {
          setDados((prev) => {
            const atualizado: PortalData = {
              ...prev,
              topEmpresasSemana: payload.topEmpresasSemana,
            };
            try {
              localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
            } catch {
              // ignora
            }
            return atualizado;
          });
        }
      } catch {
        // ignora falha de rede para visualização de empresa
      }
    },
    []
  );

  const abrirPaginaCatalogo = useCallback(
    async (comercioOuId: Comercio | string, catalogoOpcional?: CatalogoItem[]) => {
      const alvoId =
        typeof comercioOuId === 'string'
          ? comercioOuId.trim()
          : comercioOuId.id || comercioOuId.nome;
      if (!alvoId) return;

      const encontradoLocal =
        typeof comercioOuId === 'string'
          ? dados.comercios.find(
              (c) =>
                c.id === alvoId ||
                c.nome.toLowerCase() === alvoId.toLowerCase()
            ) || null
          : comercioOuId;

      const itensIniciais =
        Array.isArray(catalogoOpcional) && catalogoOpcional.length > 0
          ? catalogoOpcional.slice(0, 20)
          : Array.isArray(encontradoLocal?.catalogo)
          ? encontradoLocal!.catalogo!.slice(0, 20)
          : [];

      setComercioModal(null);
      setCatalogoAlvo({
        comercio: encontradoLocal,
        catalogo: itensIniciais,
        carregando: itensIniciais.length === 0,
        erro: '',
      });
      setSecaoAtiva('catalogo_comercio');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (encontradoLocal?.id) {
        void registrarVisualizacaoEmpresa(encontradoLocal.id, 'pagina');
      }

      try {
        const urlAtual = new URL(window.location.href);
        urlAtual.searchParams.set('catalogo', alvoId);
        window.history.replaceState({}, '', urlAtual.toString());
      } catch {
        // ignora
      }

      try {
        const resp = await fetch(`/api/catalogo/${encodeURIComponent(alvoId)}`);
        const payload = (await resp.json().catch(() => ({}))) as {
          comercio?: Comercio | null;
          catalogo?: CatalogoItem[];
          erro?: string;
        };
        if (!resp.ok) {
          setCatalogoAlvo((prev) => ({
            comercio: prev?.comercio || encontradoLocal,
            catalogo: prev?.catalogo || itensIniciais,
            carregando: false,
            erro:
              itensIniciais.length > 0
                ? ''
                : payload.erro || 'Catálogo não encontrado para este comércio.',
          }));
          return;
        }
        const comercioFinal = payload.comercio || encontradoLocal;
        if (comercioFinal?.id && comercioFinal.id !== encontradoLocal?.id) {
          void registrarVisualizacaoEmpresa(comercioFinal.id, 'pagina');
        }
        setCatalogoAlvo({
          comercio: comercioFinal,
          catalogo:
            Array.isArray(payload.catalogo) && payload.catalogo.length > 0
              ? payload.catalogo
              : itensIniciais,
          carregando: false,
          erro: '',
        });
      } catch {
        setCatalogoAlvo((prev) => ({
          comercio: prev?.comercio || encontradoLocal,
          catalogo: prev?.catalogo || itensIniciais,
          carregando: false,
          erro:
            itensIniciais.length > 0
              ? ''
              : 'Erro de conexão ao carregar o catálogo.',
        }));
      }
    },
    [dados.comercios, registrarVisualizacaoEmpresa]
  );

  useEffect(() => {
    if (catalogoInicialUrl.current) {
      void abrirPaginaCatalogo(catalogoInicialUrl.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let ativo = true;
    const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
    const tabId = obterOuCriarId(window.sessionStorage, CHAVE_TAB_ID, 'aba');

    const aplicarVisitas = (dadosVisitas?: EstatisticasVisitas) => {
      if (!ativo || !dadosVisitas) return;
      const normalizado: EstatisticasVisitas = {
        onlineAgora: Math.max(1, dadosVisitas.onlineAgora || 1),
        visitasHoje: Math.max(0, dadosVisitas.visitasHoje || 0),
        totalVisitas: Math.max(0, dadosVisitas.totalVisitas || 0),
      };
      setVisitas(normalizado);
      try {
        localStorage.setItem(CHAVE_VISITAS_CACHE, JSON.stringify(normalizado));
      } catch {
        // ignora
      }
    };

    fetch('/api/visitas/registrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitanteId, tabId }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((payload: EstatisticasVisitas | null) => {
        if (payload) aplicarVisitas(payload);
      })
      .catch(() => {
        // mantém cache local se sem rede
      });

    const enviarBatimento = () => {
      if (document.visibilityState !== 'visible') return;
      fetch('/api/visitas/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tabId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((payload: EstatisticasVisitas | null) => {
          if (payload) aplicarVisitas(payload);
        })
        .catch(() => {
          // ignora falha momentânea
        });
    };

    const intervaloOnline = window.setInterval(enviarBatimento, 15000);
    document.addEventListener('visibilitychange', enviarBatimento);

    const aoSair = () => {
      try {
        const corpo = new Blob([JSON.stringify({ tabId })], { type: 'application/json' });
        navigator.sendBeacon('/api/visitas/sair', corpo);
      } catch {
        // ignora
      }
    };
    window.addEventListener('pagehide', aoSair);

    return () => {
      ativo = false;
      window.clearInterval(intervaloOnline);
      document.removeEventListener('visibilitychange', enviarBatimento);
      window.removeEventListener('pagehide', aoSair);
    };
  }, []);

  useEffect(() => {
    if (secaoAtiva !== 'inicio') return;
    let frameId = 0;
    let ultimoTempo = performance.now();
    let rolandoPagina = false;
    let timerRolagem = 0;

    const aoRolarPagina = () => {
      rolandoPagina = true;
      window.clearTimeout(timerRolagem);
      timerRolagem = window.setTimeout(() => {
        rolandoPagina = false;
      }, 180);
    };

    window.addEventListener('scroll', aoRolarPagina, { passive: true });

    const animar = (agora: number) => {
      const dt = Math.min(64, agora - ultimoTempo);
      ultimoTempo = agora;
      const el = storiesContainerRef.current;
      if (el && !arrastandoMouseRef.current && !tocandoRef.current && !rolandoPagina) {
        const bloco = el.scrollWidth / 3;
        if (bloco > 0) {
          if (Math.abs(el.scrollLeft - storiesPosRef.current) > 2.5) {
            storiesPosRef.current = el.scrollLeft;
          }
          storiesPosRef.current += (dt * 44) / 1000;
          if (storiesPosRef.current >= bloco) {
            storiesPosRef.current -= bloco;
          }
          el.scrollLeft = storiesPosRef.current;
        }
      }
      frameId = window.requestAnimationFrame(animar);
    };

    frameId = window.requestAnimationFrame(animar);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', aoRolarPagina);
      window.clearTimeout(timerRolagem);
    };
  }, [secaoAtiva]);

  const persistirDadosLocal = useCallback((novo: PortalData) => {
    setDados(novo);
    try {
      localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(novo));
    } catch {
      // ignora limite de armazenamento
    }
  }, []);

  const persistirReacoes = useCallback((novas: ReacoesUsuario) => {
    setReacoes(novas);
    try {
      localStorage.setItem(CHAVE_REACOES, JSON.stringify(novas));
    } catch {
      // ignora limite de armazenamento
    }
  }, []);

  const buscarNoticiasReais = useCallback(async () => {
    if (iaEmAndamentoRef.current) return;
    iaEmAndamentoRef.current = true;
    setAtualizandoNoticias(true);
    try {
      const resp = await fetch('/api/noticias');
      if (!resp.ok) return;
      const payload = (await resp.json()) as NoticiasEstadoPublico;
      if (payload && Array.isArray(payload.noticias)) {
        setNoticiasReais(payload);
      }
    } catch {
      // mantém últimas notícias salvas
    } finally {
      iaEmAndamentoRef.current = false;
      setAtualizandoNoticias(false);
    }
  }, []);

  const carregarVagasPortal = useCallback(async (forcar = false) => {
    setCarregandoVagas(true);
    try {
      const resp = await fetch(forcar ? '/api/empregos/vagas?forcar=1' : '/api/empregos/vagas');
      if (!resp.ok) return;
      const payload = (await resp.json()) as VagasEstadoPublico;
      if (payload && Array.isArray(payload.vagas)) {
        setVagasEstado(payload);
      }
    } catch {
      // mantém últimas vagas salvas
    } finally {
      setCarregandoVagas(false);
    }
  }, []);

  // Carrega vagas reais ao abrir o app (servidor respeita cache de 1h) e ao entrar em Empregos
  useEffect(() => {
    void carregarVagasPortal();
  }, [carregarVagasPortal]);

  useEffect(() => {
    if (secaoAtiva === 'empregos') {
      void carregarVagasPortal();
    }
  }, [secaoAtiva, carregarVagasPortal]);

  // Busca automática de notícias reais ao abrir o app (o servidor respeita o intervalo de 15 min)
  useEffect(() => {
    void buscarNoticiasReais();
    const intervaloBusca = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void buscarNoticiasReais();
      }
    }, 15 * 60 * 1000);
    return () => {
      window.clearInterval(intervaloBusca);
    };
  }, [buscarNoticiasReais]);

  const curtidasSet = useMemo(() => new Set(reacoes.curtidas), [reacoes.curtidas]);
  const amadasSet = useMemo(() => new Set(reacoes.amadas), [reacoes.amadas]);
  const apoiadasSet = useMemo(() => new Set(reacoes.apoiadas), [reacoes.apoiadas]);

  const publicacoesVideos = useMemo(
    () =>
      dados.publicacoes.filter(
        (p) =>
          p.tipo === 'video' ||
          (p.midiaTipo === 'video' && p.tipo !== 'voz_do_povo' && p.tipo !== 'colunista')
      ),
    [dados.publicacoes]
  );

  const publicacoesColunistas = useMemo(
    () => dados.publicacoes.filter((p) => p.tipo === 'colunista'),
    [dados.publicacoes]
  );

  const publicacoesVozDoPovo = useMemo(
    () => dados.publicacoes.filter((p) => p.tipo === 'voz_do_povo'),
    [dados.publicacoes]
  );

  const storiesComercios = useMemo(() => {
    const itensComFoto = dados.comercios.filter((c) => Boolean(c.foto));
    return itensComFoto.slice(0, 8);
  }, [dados.comercios]);

  const registrarVisualizacao = useCallback((id: string) => {
    filaVisualizacoesRef.current.add(id);
    if (timerVisualizacoesRef.current) {
      window.clearTimeout(timerVisualizacoesRef.current);
    }
    timerVisualizacoesRef.current = window.setTimeout(async () => {
      const ids = Array.from(filaVisualizacoesRef.current);
      filaVisualizacoesRef.current.clear();
      if (ids.length === 0) return;

      try {
        const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (tokenUsuarioRef.current) {
          headers.Authorization = `Bearer ${tokenUsuarioRef.current}`;
          headers['X-Requested-With'] = 'XMLHttpRequest';
        }
        const resp = await fetch('/api/publicacoes/visualizar', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({ ids, visitanteId }),
        });
        if (resp.ok) {
          const payload = (await resp.json()) as {
            visualizacoes?: Record<string, number>;
            topEmpresasSemana?: PortalData['topEmpresasSemana'];
          };
          if (payload.visualizacoes || Array.isArray(payload.topEmpresasSemana)) {
            setDados((prev) => {
              const atualizado: PortalData = {
                ...prev,
                publicacoes: payload.visualizacoes
                  ? prev.publicacoes.map((p) =>
                      payload.visualizacoes?.[p.id] !== undefined
                        ? { ...p, visualizacoes: payload.visualizacoes[p.id] }
                        : p
                    )
                  : prev.publicacoes,
                topEmpresasSemana: Array.isArray(payload.topEmpresasSemana)
                  ? payload.topEmpresasSemana
                  : prev.topEmpresasSemana,
              };
              try {
                localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
              } catch {
                // ignora
              }
              return atualizado;
            });
          }
        }
      } catch {
        // ignora falha de rede para visualizações
      }
    }, 650);
  }, []);

  const alternarReacao = useCallback(
    async (id: string, tipo: 'curtir' | 'amei' | 'apoiar') => {
      const listaAtual =
        tipo === 'curtir'
          ? reacoes.curtidas
          : tipo === 'amei'
          ? reacoes.amadas
          : reacoes.apoiadas;
      const jaMarcada = listaAtual.includes(id);
      const delta = jaMarcada ? -1 : 1;

      const novaLista = jaMarcada
        ? listaAtual.filter((item) => item !== id)
        : [...listaAtual, id];

      const novasReacoes: ReacoesUsuario = {
        ...reacoes,
        curtidas: tipo === 'curtir' ? novaLista : reacoes.curtidas,
        amadas: tipo === 'amei' ? novaLista : reacoes.amadas,
        apoiadas: tipo === 'apoiar' ? novaLista : reacoes.apoiadas,
      };
      persistirReacoes(novasReacoes);

      setDados((prev) => {
        const atualizado: PortalData = {
          ...prev,
          publicacoes: prev.publicacoes.map((p) => {
            if (p.id !== id) return p;
            if (tipo === 'curtir') return { ...p, curtidas: Math.max(0, p.curtidas + delta) };
            if (tipo === 'amei') return { ...p, amei: Math.max(0, p.amei + delta) };
            return { ...p, apoiar: Math.max(0, p.apoiar + delta) };
          }),
        };
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
        } catch {
          // ignora
        }
        return atualizado;
      });

      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (tokenUsuario) {
          headers.Authorization = `Bearer ${tokenUsuario}`;
          headers['X-Requested-With'] = 'XMLHttpRequest';
        }
        const resp = await fetch(`/api/publicacoes/${id}/reacao`, {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({ tipo, delta }),
        });
        if (resp.ok) {
          const payload = (await resp.json().catch(() => ({}))) as {
            publicacao?: Publicacao;
          };
          if (payload.publicacao) {
            setDados((prev) => ({
              ...prev,
              publicacoes: prev.publicacoes.map((p) => (p.id === id ? payload.publicacao! : p)),
            }));
          }
        }
      } catch {
        // mantém atualização local
      }
    },
    [reacoes, persistirReacoes, tokenUsuario]
  );

  const compartilharPublicacaoComPontos = useCallback(
    async (pub: Publicacao): Promise<{ pontosCreditados?: number }> => {
      const codigoInd = contaAtiva?.codigoIndicacao;
      const linkCompartilhar = codigoInd
        ? montarLinkIndicacaoPublico(codigoInd)
        : typeof window !== 'undefined'
        ? window.location.origin
        : 'https://portal-indaiatuba.onrender.com';
      const ehPostFeed = pub.tipo === 'feed_social';
      const nomeShare = ehPostFeed
        ? 'INDAIÁ VIEWS'
        : 'INDAIÁ NEWS — Portal de Indaiatuba';
      const textoShare = `${pub.autorNome} no ${nomeShare}: ${(pub.titulo || pub.texto).slice(0, 90)}${codigoInd ? ` · Meu código ${codigoInd}` : ''}\n${linkCompartilhar}`;

      try {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          await navigator.share({
            title: pub.titulo || `${pub.autorNome} · ${ehPostFeed ? 'INDAIÁ VIEWS' : 'INDAIÁ NEWS'}`,
            text: textoShare,
            url: linkCompartilhar,
          });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(textoShare);
        }
      } catch {
        // usuário pode fechar diálogo de share ou copiar fallback
      }

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (tokenUsuario) {
          headers.Authorization = `Bearer ${tokenUsuario}`;
        }
        const resp = await fetch(`/api/publicacoes/${encodeURIComponent(pub.id)}/compartilhar`, {
          method: 'POST',
          credentials: 'include',
          headers,
        });
        if (resp.ok) {
          const payload = (await resp.json().catch(() => ({}))) as {
            publicacao?: Publicacao;
            pontosCreditados?: number;
            monetizador?: MonetizadorPerfil;
            contaSaldo?: ContaUsuarioSaldo;
          };
          if (payload.publicacao) {
            setDados((prev) => ({
              ...prev,
              publicacoes: prev.publicacoes.map((p) =>
                p.id === pub.id ? { ...p, compartilhamentos: payload.publicacao!.compartilhamentos } : p
              ),
            }));
          }
          if (payload.monetizador) {
            setMonetizador(payload.monetizador);
          } else if (payload.contaSaldo) {
            setComercioLogado(payload.contaSaldo);
          }
          return { pontosCreditados: Number(payload.pontosCreditados || 0) };
        }
      } catch {
        // ignora erro de rede
      }
      return { pontosCreditados: 0 };
    },
    [contaAtiva?.codigoIndicacao, tokenUsuario]
  );

  const enviarComentario = useCallback(
    async (
      id: string,
      texto: string
    ): Promise<{
      ganhouMissaoHoje?: boolean;
      pontosMissao?: number;
      pontosComentarioPost?: number;
    }> => {
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario && contaAtiva?.id) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 20000);
      let resp: Response;
      try {
        resp = await fetch(`/api/publicacoes/${id}/comentar`, {
          method: 'POST',
          credentials: 'include',
          signal: controller.signal,
          headers,
          body: JSON.stringify({ texto, visitanteId }),
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new Error('O envio demorou mais que o normal. Atualize a página para conferir seu comentário.');
        }
        throw new Error('Erro de conexão ao enviar o comentário. Tente novamente.');
      } finally {
        window.clearTimeout(timeoutId);
      }

      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        bloqueado?: boolean;
        bloqueado24h?: boolean;
        comentario?: PortalData['publicacoes'][number]['comentarios'][number];
        publicacao?: PortalData['publicacoes'][number];
        missaoProcessada?: boolean;
        ganhouMissaoHoje?: boolean;
        pontosMissao?: number;
        pontosComentarioPost?: number;
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
      };

      if (!resp.ok || !payload.comentario) {
        throw new Error(
          payload.erro ||
            (payload.bloqueado
              ? 'Comentário não permitido.'
              : 'Não foi possível publicar o comentário.')
        );
      }

      const comentarioNovo = payload.comentario;
      const pubAtualizada = payload.publicacao;

      setDados((prev) => {
        const atualizado: PortalData = {
          ...prev,
          publicacoes: prev.publicacoes.map((p) => {
            if (p.id !== id) return p;
            if (pubAtualizada) return pubAtualizada;
            const jaExiste = p.comentarios.some((c) => c.id === comentarioNovo.id);
            return jaExiste ? p : { ...p, comentarios: [...p.comentarios, comentarioNovo] };
          }),
        };
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
        } catch {
          // ignora limite de armazenamento
        }
        return atualizado;
      });

      if (payload.monetizador) {
        setMonetizador(payload.monetizador);
      } else if (payload.contaSaldo) {
        setComercioLogado(payload.contaSaldo);
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }

      return {
        ganhouMissaoHoje: Boolean(payload.ganhouMissaoHoje),
        pontosMissao: Number(payload.pontosMissao || 0),
        pontosComentarioPost: Number(payload.pontosComentarioPost || 0),
      };
    },
    [contaAtiva?.id, tokenUsuario]
  );

  const editarComentario = useCallback(
    async (publicacaoId: string, comentarioId: string, texto: string): Promise<void> => {
      if (!tokenUsuario) {
        throw new Error('Faça login para editar seu comentário.');
      }
      const resp = await fetch(
        `/api/publicacoes/${encodeURIComponent(publicacaoId)}/comentarios/${encodeURIComponent(comentarioId)}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            Authorization: `Bearer ${tokenUsuario}`,
          },
          body: JSON.stringify({ texto }),
        }
      );
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        publicacao?: PortalData['publicacoes'][number];
      };
      if (!resp.ok || !payload.publicacao) {
        throw new Error(payload.erro || 'Não foi possível editar o comentário.');
      }
      const pubAtualizada = payload.publicacao;
      setDados((prev) => {
        const atualizado: PortalData = {
          ...prev,
          publicacoes: prev.publicacoes.map((p) =>
            p.id === publicacaoId ? pubAtualizada : p
          ),
        };
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
        } catch {
          // ignora limite
        }
        return atualizado;
      });
    },
    [tokenUsuario]
  );

  const excluirComentario = useCallback(
    async (publicacaoId: string, comentarioId: string): Promise<void> => {
      const headers: Record<string, string> = {
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenAdm) {
        headers['x-adm-token'] = tokenAdm;
        if (!tokenUsuario) {
          headers.Authorization = `Bearer ${tokenAdm}`;
        }
      }
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      if (!tokenUsuario && !tokenAdm) {
        throw new Error('Faça login para excluir este comentário.');
      }
      const resp = await fetch(
        `/api/publicacoes/${encodeURIComponent(publicacaoId)}/comentarios/${encodeURIComponent(comentarioId)}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers,
        }
      );
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        publicacao?: PortalData['publicacoes'][number];
      };
      if (!resp.ok || !payload.publicacao) {
        throw new Error(payload.erro || 'Não foi possível excluir o comentário.');
      }
      const pubAtualizada = payload.publicacao;
      setDados((prev) => {
        const atualizado: PortalData = {
          ...prev,
          publicacoes: prev.publicacoes.map((p) =>
            p.id === publicacaoId ? pubAtualizada : p
          ),
        };
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
        } catch {
          // ignora limite
        }
        return atualizado;
      });
    },
    [tokenAdm, tokenUsuario]
  );

  const salvarComercio = useCallback(
    async (novo: {
      nome: string;
      login: string;
      whatsapp: string;
      email: string;
      senha: string;
      categoria: CategoriaComercio;
      endereco: string;
      bairro: string;
      descricao: string;
      foto: string;
      codigoIndicador?: string;
      representanteCodigo?: string;
      planoEscolhido?: 'ouro' | 'rubi';
    }) => {
      const codigoIndEnvio = (novo.codigoIndicador || '').trim().toUpperCase();
      const codigoRepEnvio = (novo.representanteCodigo || '').trim().toUpperCase();
      const resp = await fetch('/api/comercios', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          ...novo,
          codigoIndicador: codigoIndEnvio || undefined,
          representanteCodigo: codigoRepEnvio || undefined,
          planoEscolhido: novo.planoEscolhido || undefined,
        }),
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Erro ao salvar comércio no Supabase.');
      }
      const payload = (await resp.json()) as {
        comercio: Comercio;
        publicacao: PortalData['publicacoes'][number];
        tempoRealIA?: AtualizacaoTempoRealIA[];
        tokenUsuario?: string;
        usuario?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
        pedidoPlano?: PedidoPlano | null;
      };
      if (payload.tokenUsuario && payload.usuario) {
        setTokenUsuario(payload.tokenUsuario);
        setComercioLogado(payload.usuario);
        setMonetizador(null);
      }
      if (payload.pedidoPlano) {
        setMeuPlano({
          pedidoAtual: payload.pedidoPlano,
          planoAtivo: null,
          catalogo: [],
        });
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }

      persistirDadosLocal({
        ...dados,
        comercios: [payload.comercio, ...dados.comercios],
        publicacoes: [payload.publicacao, ...dados.publicacoes],
        tempoReal: [
          {
            id: `tr-${Date.now()}`,
            texto: `${payload.comercio.nome} acabou de se cadastrar em ${payload.comercio.categoria}`,
            horario: 'Agora',
          },
          ...dados.tempoReal,
        ],
        tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
      });
      if (payload.tokenUsuario) {
        window.setTimeout(() => {
          void carregarMeuPlano();
        }, 120);
      }
    },
    [carregarMeuPlano, dados, persistirDadosLocal]
  );

  const publicarAnuncio = useCallback(
    async (anuncio: {
      modoPublicacao: 'publicacao' | 'comercio';
      comercioId?: string;
      autorNome: string;
      categoria?: string;
      whatsapp?: string;
      titulo: string;
      texto: string;
      precoPromocao?: string;
      midiaTipo: 'foto' | 'video' | 'nenhum';
      midiaUrl: string;
    }): Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number }> => {
      if (!tokenUsuario || !contaAtiva?.id) {
        setSecaoAtiva('cadastro_escolha');
        throw new Error('Faça seu cadastro ou entre na sua conta antes de publicar.');
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuario}`,
        'X-Requested-With': 'XMLHttpRequest',
      };
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const resp = await fetch('/api/publicacoes', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          ...anuncio,
          visitanteId,
          tipo: anuncio.midiaTipo === 'video' ? 'video' : 'anuncio',
        }),
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Erro ao publicar no Portal.');
      }
      const payload = (await resp.json()) as {
        publicacao: PortalData['publicacoes'][number];
        comercios?: Comercio[];
        tempoReal: PortalData['tempoReal'];
        tempoRealIA?: AtualizacaoTempoRealIA[];
      };

      const novoPortal: PortalData = {
        ...dados,
        comercios: Array.isArray(payload.comercios) ? payload.comercios : dados.comercios,
        publicacoes: [payload.publicacao, ...dados.publicacoes],
        tempoReal: payload.tempoReal || dados.tempoReal,
        tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
      };
      persistirDadosLocal(novoPortal);
      setChavePublicacoes((n) => n + 1);

      let ganhouMissaoHoje = false;
      let pontosMissao = 0;
      const jaPostouHoje = monetizador
        ? monetizador.missoesConcluidasHoje.includes('postar')
        : false;
      if (!jaPostouHoje) {
        try {
          const rMissao = await fetch(`/api/monetizadores/${contaAtiva.id}/missao`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              Authorization: `Bearer ${tokenUsuario}`,
            },
            body: JSON.stringify({ missaoId: 'postar' }),
          });
          if (rMissao.ok) {
            const resPayload = (await rMissao.json()) as {
              jaConcluidaHoje?: boolean;
              pontosAdicionados?: number;
              monetizador?: MonetizadorPerfil;
              contaSaldo?: ContaUsuarioSaldo;
              topGanhadores?: TopGanhadorItem[];
            };
            if (resPayload.monetizador) {
              setMonetizador(resPayload.monetizador);
            } else if (resPayload.contaSaldo) {
              setComercioLogado(resPayload.contaSaldo);
            }
            if (Array.isArray(resPayload.topGanhadores)) {
              setTopGanhadores(resPayload.topGanhadores);
            }
            if (!resPayload.jaConcluidaHoje && Number(resPayload.pontosAdicionados || 0) > 0) {
              ganhouMissaoHoje = true;
              pontosMissao = Number(resPayload.pontosAdicionados || 50);
            }
          }
        } catch {
          // ignora falha momentânea na missão sem impedir a exibição no feed
        }
      }

      setRascunhoAnuncioIA(null);
      setAvisoFeed(
        ganhouMissaoHoje
          ? `Publicação no ar! Missão 1 concluída hoje (+${pontosMissao} pontos).`
          : 'Publicação enviada! Já está aparecendo no feed do Portal.'
      );
      setSecaoAtiva('inicio');
      window.setTimeout(() => {
        feedPortalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return { ganhouMissaoHoje, pontosMissao };
    },
    [dados, contaAtiva?.id, monetizador, tokenUsuario, persistirDadosLocal]
  );

  const iniciarEdicaoPublicacao = useCallback(
    (pub: PortalData['publicacoes'][number]) => {
      if (!usuarioLogado || !contaAtiva?.id) {
        setSecaoAtiva('cadastro_escolha');
        return;
      }
      setPublicacaoEditando(pub);
      setRascunhoAnuncioIA(null);
      setSecaoAtiva('anuncio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [usuarioLogado, contaAtiva?.id]
  );

  const salvarEdicaoPublicacao = useCallback(
    async (
      id: string,
      editado: {
        titulo: string;
        texto: string;
        categoria?: string;
        midiaTipo: 'foto' | 'video' | 'nenhum';
        midiaUrl: string;
      }
    ) => {
      if (!tokenUsuario || !contaAtiva?.id) {
        throw new Error('Faça login para salvar alterações na publicação.');
      }
      const resp = await fetch(`/api/publicacoes/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(editado),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        publicacao?: PortalData['publicacoes'][number];
        comercios?: PortalData['comercios'];
        erro?: string;
      };
      if (!resp.ok || !payload.publicacao) {
        throw new Error(payload.erro || 'Não foi possível salvar as alterações.');
      }
      persistirDadosLocal({
        ...dados,
        publicacoes: dados.publicacoes.map((p) => (p.id === id ? payload.publicacao! : p)),
        ...(Array.isArray(payload.comercios) ? { comercios: payload.comercios } : {}),
      });
      setChavePublicacoes((n) => n + 1);
      setPublicacaoEditando(null);
      setAvisoFeed('Publicação atualizada com sucesso!');
      setSecaoAtiva('inicio');
      window.setTimeout(() => {
        feedPortalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    },
    [dados, tokenUsuario, contaAtiva?.id, persistirDadosLocal]
  );

  const excluirPublicacao = useCallback(
    async (id: string) => {
      if (!tokenUsuario || !contaAtiva?.id) {
        throw new Error('Faça login para excluir sua publicação.');
      }
      const resp = await fetch(`/api/publicacoes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        comercios?: PortalData['comercios'];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível excluir a publicação.');
      }
      persistirDadosLocal({
        ...dados,
        publicacoes: dados.publicacoes.filter((p) => p.id !== id),
        ...(Array.isArray(payload.comercios) ? { comercios: payload.comercios } : {}),
      });
      setChavePublicacoes((n) => n + 1);
      setAvisoFeed('Publicação excluída com sucesso.');
    },
    [dados, tokenUsuario, contaAtiva?.id, persistirDadosLocal]
  );

  const salvarEdicaoFeedInline = useCallback(
    async (
      pub: PortalData['publicacoes'][number],
      editado: {
        titulo: string;
        texto: string;
        midiaTipo: 'foto' | 'video' | 'nenhum';
        midiaUrl: string;
        videoUrl?: string;
      }
    ) => {
      if (!tokenUsuario || !contaAtiva?.id) {
        throw new Error('Faça login para editar sua publicação.');
      }
      const resp = await fetch(`/api/publicacoes/${pub.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(editado),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        publicacao?: PortalData['publicacoes'][number];
        comercios?: PortalData['comercios'];
        erro?: string;
      };
      if (!resp.ok || !payload.publicacao) {
        throw new Error(payload.erro || 'Não foi possível salvar a edição.');
      }
      const atualizada: PortalData['publicacoes'][number] = {
        ...payload.publicacao,
        criadoEm: pub.criadoEm,
      };
      persistirDadosLocal({
        ...dados,
        publicacoes: dados.publicacoes.map((p) => (p.id === pub.id ? atualizada : p)),
        ...(Array.isArray(payload.comercios) ? { comercios: payload.comercios } : {}),
      });
      setChavePublicacoes((n) => n + 1);
    },
    [dados, tokenUsuario, contaAtiva?.id, persistirDadosLocal]
  );

  const excluirPublicacaoAdm = useCallback(
    async (id: string) => {
      if (!tokenAdm) {
        throw new Error('Sessão ADM necessária.');
      }
      const resp = await fetch(`/api/adm/publicacoes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenAdm}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Não foi possível excluir a publicação.');
      }
      persistirDadosLocal({
        ...dados,
        publicacoes: dados.publicacoes.filter((p) => p.id !== id),
      });
      setChavePublicacoes((n) => n + 1);
    },
    [dados, tokenAdm, persistirDadosLocal]
  );

  const atualizarFotoPerfilRapido = useCallback(
    async (novaFotoDataUrl: string) => {
      if (!tokenUsuario || !contaAtiva) {
        throw new Error('Faça login para adicionar sua foto.');
      }
      const resp = await fetch('/api/usuarios/perfil', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          nome: contaAtiva.nome,
          whatsapp: contaAtiva.whatsapp,
          email: contaAtiva.email || '',
          cidade: contaAtiva.cidade || 'Indaiatuba',
          bairro: contaAtiva.bairro || '',
          rua: 'rua' in contaAtiva ? contaAtiva.rua || '' : '',
          numero: 'numero' in contaAtiva ? contaAtiva.numero || '' : '',
          cep: 'cep' in contaAtiva ? contaAtiva.cep || '' : '',
          foto: novaFotoDataUrl,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        monetizador?: MonetizadorPerfil;
        usuario?: ContaUsuarioSaldo;
        publicacoes?: PortalData['publicacoes'];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível salvar sua foto.');
      }
      if (payload.monetizador) setMonetizador(payload.monetizador);
      if (payload.usuario) setComercioLogado(payload.usuario);
      if (Array.isArray(payload.publicacoes)) {
        persistirDadosLocal({ ...dados, publicacoes: payload.publicacoes });
      }
      setMensagemSucessoConta('Foto do perfil atualizada!');
    },
    [dados, tokenUsuario, contaAtiva, persistirDadosLocal]
  );

  const publicarColunista = useCallback(
    async (col: {
      autorNome: string;
      profissao: string;
      whatsapp: string;
      titulo: string;
      texto: string;
      midiaUrl?: string;
    }) => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
        headers['X-Requested-With'] = 'XMLHttpRequest';
      }
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const resp = await fetch('/api/publicacoes', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          ...col,
          visitanteId,
          tipo: 'colunista',
          categoria: 'Profissionais Liberais',
          midiaTipo: col.midiaUrl ? 'foto' : 'nenhum',
        }),
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Erro ao publicar coluna.');
      }
      const payload = (await resp.json()) as {
        publicacao: PortalData['publicacoes'][number];
        tempoReal: PortalData['tempoReal'];
        tempoRealIA?: AtualizacaoTempoRealIA[];
      };
      persistirDadosLocal({
        ...dados,
        publicacoes: [payload.publicacao, ...dados.publicacoes],
        tempoReal: payload.tempoReal || dados.tempoReal,
        tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
      });
      setChavePublicacoes((n) => n + 1);
      if (contaAtiva?.id && tokenUsuario) {
        const jaPostouHoje = monetizador
          ? monetizador.missoesConcluidasHoje.includes('postar')
          : false;
        if (!jaPostouHoje) {
          fetch(`/api/monetizadores/${contaAtiva.id}/missao`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              Authorization: `Bearer ${tokenUsuario}`,
            },
            body: JSON.stringify({ missaoId: 'postar' }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then(
              (
                resPayload: {
                  monetizador?: MonetizadorPerfil;
                  contaSaldo?: ContaUsuarioSaldo;
                  topGanhadores?: TopGanhadorItem[];
                } | null
              ) => {
                if (resPayload?.monetizador) setMonetizador(resPayload.monetizador);
                else if (resPayload?.contaSaldo) setComercioLogado(resPayload.contaSaldo);
                if (Array.isArray(resPayload?.topGanhadores)) {
                  setTopGanhadores(resPayload.topGanhadores);
                }
              }
            )
            .catch(() => {
              // ignora
            });
        }
      }
    },
    [dados, contaAtiva?.id, monetizador, tokenUsuario, persistirDadosLocal]
  );

  const publicarVoz = useCallback(
    async (voz: {
      autorNome: string;
      bairro: string;
      subtipoVoz: 'Reclamação' | 'Elogio';
      texto: string;
      midiaUrl?: string;
      videoUrl?: string;
    }) => {
      const midiaTipo = voz.midiaUrl ? 'foto' : voz.videoUrl ? 'video' : 'nenhum';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
        headers['X-Requested-With'] = 'XMLHttpRequest';
      }
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const resp = await fetch('/api/publicacoes', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          ...voz,
          visitanteId,
          tipo: 'voz_do_povo',
          midiaTipo,
        }),
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Erro ao publicar na Voz do Povo.');
      }
      const payload = (await resp.json()) as {
        publicacao: PortalData['publicacoes'][number];
        tempoReal: PortalData['tempoReal'];
        tempoRealIA?: AtualizacaoTempoRealIA[];
      };
      persistirDadosLocal({
        ...dados,
        publicacoes: [payload.publicacao, ...dados.publicacoes],
        tempoReal: payload.tempoReal || dados.tempoReal,
        tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
      });
      setChavePublicacoes((n) => n + 1);
    },
    [dados, tokenUsuario, persistirDadosLocal]
  );

  const abrirSecao = (secao: SecaoAtiva) => {
    setMenuTresPontosAberto(false);
    setMensagemSucessoConta('');
    setPublicacaoEditando(null);
    if (secao !== 'cadastro') {
      setCategoriaComercioTravada(false);
      setCategoriaComercioInicial('');
    }
    if (secao !== 'catalogo_comercio') {
      try {
        const urlAtual = new URL(window.location.href);
        if (urlAtual.searchParams.has('catalogo')) {
          urlAtual.searchParams.delete('catalogo');
          window.history.replaceState({}, '', urlAtual.toString());
        }
      } catch {
        // ignora
      }
    }
    if (secao === 'anuncio' && !usuarioLogado) {
      setSecaoAtiva('cadastro_escolha');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const secaoDestino: SecaoAtiva =
      secao === 'cadastro' && tokenUsuario && monetizador && !comercioLogado
        ? 'monetizar'
        : secao;
    setSecaoAtiva(secaoDestino);
    if (secao === 'inicio' || secao === 'feed') {
      void carregarDadosPortal();
    }
    if (secao === 'inicio') {
      void buscarNoticiasReais();
    }
    if (secao === 'acontecendo_agora') {
      void buscarNoticiasReais();
    }
    if (secao === 'meu_saldo' || secao === 'monetizar' || secao === 'cadastro') {
      void atualizarMonetizadorEmMemoria();
    }
    if (secao === 'cadastro' || secao === 'monetizar' || secao === 'planos' || secao === 'anuncio') {
      void carregarMeuPlano();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirPerfilPessoa = (identificador: string) => {
    const idLimpo = (identificador || '').trim();
    if (!idLimpo) return;
    setPerfilPessoaAlvo(idLimpo);
    abrirSecao('perfil_pessoa');
  };

  const irParaCadastroMonetizador = () => {
    setAbaInicialCadastro('monetizador');
    setAbaCadastroNonce((n) => n + 1);
    abrirSecao('monetizar');
  };

  const cadastrarMonetizador = useCallback(
    async (formDados: {
      nome: string;
      login?: string;
      whatsapp: string;
      cpf?: string;
      rua?: string;
      numero?: string;
      bairro?: string;
      cep?: string;
      email: string;
      cidade: string;
      senha: string;
      foto?: string;
      codigoIndicador?: string;
      representanteCodigo?: string;
    }) => {
      const resp = await fetch('/api/monetizadores/cadastrar', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(formDados),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        monetizador?: MonetizadorPerfil;
        tokenUsuario?: string;
        topGanhadores?: TopGanhadorItem[];
        erro?: string;
      };
      if (!resp.ok || !payload.monetizador) {
        throw new Error(payload.erro || 'Não foi possível concluir seu cadastro.');
      }
      if (payload.tokenUsuario) {
        setTokenUsuario(payload.tokenUsuario);
      }
      limparCodigosLegadoStorage();
      setComercioLogado(null);
      setMonetizador(payload.monetizador);
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }
      abrirSecao('feed');
    },
    []
  );

  const entrarUsuario = useCallback(
    async (credenciais: { loginOuEmail: string; senha: string }) => {
      const resp = await fetch('/api/usuarios/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(credenciais),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        tokenUsuario?: string;
        tipo?: 'Monetizador' | 'Comercio' | 'Colunista';
        monetizador?: MonetizadorPerfil;
        comercio?: Comercio;
        usuario?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
        erro?: string;
      };
      if (!resp.ok || !payload.tokenUsuario) {
        throw new Error(payload.erro || 'Login, e-mail ou senha incorretos.');
      }
      // Limpa completamente a sessão anterior de Comércio/Monetizador antes de carregar a nova conta
      reqMeuPlanoRef.current += 1;
      setMeuPlano(null);
      setVerificandoMeuPlano(true);
      setPublicacaoEditando(null);
      setRascunhoAnuncioIA(null);
      setAbaInicialRubiModal(null);
      setAbrirCadastroPlanoModal(null);
      setChavePublicacoes((n) => n + 1);
      try {
        localStorage.removeItem(CHAVE_MONETIZADOR);
      } catch {
        // ignora
      }
      setMensagemSucessoConta('');
      setTokenUsuario(payload.tokenUsuario);
      if (payload.tipo === 'Monetizador' && payload.monetizador) {
        setComercioLogado(null);
        setMonetizador(payload.monetizador);
        setSecaoAtiva((atual) => (atual === 'cadastro' ? 'monetizar' : atual));
      } else if (payload.usuario) {
        setMonetizador(null);
        setComercioLogado(payload.usuario);
        setSecaoAtiva((atual) => (atual === 'monetizar' ? 'cadastro' : atual));
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }
    },
    []
  );

  const sairConta = useCallback(() => {
    reqMeuPlanoRef.current += 1;
    setTokenUsuario('');
    setMonetizador(null);
    setComercioLogado(null);
    setMeuPlano(null);
    setVerificandoMeuPlano(false);
    setPublicacaoEditando(null);
    setRascunhoAnuncioIA(null);
    setAbaInicialRubiModal(null);
    setAbrirCadastroPlanoModal(null);
    setChavePublicacoes((n) => n + 1);
    setMensagemSucessoConta('');
    try {
      localStorage.removeItem(CHAVE_MONETIZADOR);
    } catch {
      // ignora
    }
    fetch('/api/usuarios/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    }).catch(() => {
      // ignora
    });
  }, []);

  const sairContaVoltarInicio = useCallback(() => {
    sairConta();
    setMenuTresPontosAberto(false);
    setSecaoAtiva('inicio');
    setCategoriaFaixaAtiva('inicio');
  }, [sairConta]);

  const sairRepresentante = useCallback(() => {
    let tokenRep = '';
    try {
      tokenRep = (localStorage.getItem('portal_indaiatuba_rep_token_v1') || '').trim();
      localStorage.removeItem('portal_indaiatuba_rep_token_v1');
    } catch {
      // ignora
    }
    setTemSessaoRepresentante(false);
    setRepPainelNonce((n) => n + 1);
    if (tokenRep) {
      fetch('/api/representantes/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenRep}`,
          'X-Representante-Token': tokenRep,
        },
      }).catch(() => {
        // ignora
      });
    }
    setMenuTresPontosAberto(false);
    setSecaoAtiva('inicio');
    setCategoriaFaixaAtiva('inicio');
  }, []);

  const sairAdm = useCallback(() => {
    setTokenAdm('');
    setMenuTresPontosAberto(false);
    setSecaoAtiva('inicio');
    setCategoriaFaixaAtiva('inicio');
  }, []);

  const editarCadastroUsuario = useCallback(
    async (form: DadosEditarPerfilForm) => {
      if (!tokenUsuario || !contaAtiva) {
        throw new Error('Faça login para editar seu perfil.');
      }
      const resp = await fetch('/api/usuarios/perfil', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify(form),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        tipo?: 'Monetizador' | 'Comercio' | 'Colunista';
        monetizador?: MonetizadorPerfil;
        usuario?: ContaUsuarioSaldo;
        comercios?: Comercio[];
        publicacoes?: PortalData['publicacoes'];
        cupons?: PortalData['cupons'];
        cupomDoDia?: PortalData['cupomDoDia'];
        achados?: PortalData['achados'];
        topEmpresasSemana?: PortalData['topEmpresasSemana'];
        topGanhadores?: TopGanhadorItem[];
        mensagem?: string;
        erro?: string;
      };
      if (!resp.ok || (!payload.monetizador && !payload.usuario)) {
        throw new Error(payload.erro || 'Não foi possível atualizar seu perfil.');
      }

      if (payload.monetizador) {
        setComercioLogado(null);
        setMonetizador(payload.monetizador);
      } else if (payload.usuario) {
        setMonetizador(null);
        setComercioLogado(payload.usuario);
      }

      setDados((prev) => {
        const atualizado: PortalData = {
          ...prev,
          comercios: Array.isArray(payload.comercios) ? payload.comercios : prev.comercios,
          publicacoes: Array.isArray(payload.publicacoes)
            ? payload.publicacoes
            : prev.publicacoes,
          cupons: Array.isArray(payload.cupons) ? payload.cupons : prev.cupons,
          cupomDoDia:
            payload.cupomDoDia !== undefined ? payload.cupomDoDia : prev.cupomDoDia,
          achados: Array.isArray(payload.achados) ? payload.achados : prev.achados,
          topEmpresasSemana: Array.isArray(payload.topEmpresasSemana)
            ? payload.topEmpresasSemana
            : prev.topEmpresasSemana,
        };
        try {
          localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
        } catch {
          // ignora
        }
        return atualizado;
      });

      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }

      setChavePublicacoes((n) => n + 1);
      setMensagemSucessoConta(payload.mensagem || 'Perfil atualizado com sucesso');
      if (origemEditarPerfil === 'perfil_pessoa' && (payload.monetizador?.id || payload.usuario?.id || contaAtiva.id)) {
        setPerfilPessoaAlvo(payload.monetizador?.id || payload.usuario?.id || contaAtiva.id);
        setOrigemEditarPerfil(null);
        setSecaoAtiva('perfil_pessoa');
      } else {
        setSecaoAtiva(payload.monetizador ? 'monetizar' : 'cadastro');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void carregarDadosPortal();
    },
    [tokenUsuario, contaAtiva, carregarDadosPortal, origemEditarPerfil]
  );

  const atualizarMonetizadorEmMemoria = useCallback(async () => {
    if (!contaAtiva?.id || !tokenUsuario) return;
    try {
      const resp = await fetch(`/api/monetizadores/${contaAtiva.id}`, {
        credentials: 'include',
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (!resp.ok) return;
      const payload = (await resp.json()) as {
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
      };
      if (payload.monetizador) {
        setMonetizador(payload.monetizador);
      } else if (payload.contaSaldo) {
        setComercioLogado(payload.contaSaldo);
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }
    } catch {
      // ignora
    }
  }, [contaAtiva?.id, tokenUsuario]);

  const sacarViaPix = useCallback(
    async ({ chavePix, valor }: { chavePix: string; valor: number }) => {
      if (!contaAtiva?.id || !tokenUsuario) {
        throw new Error('Faça login na sua conta para solicitar saque via Pix.');
      }
      const resp = await fetch(`/api/monetizadores/${contaAtiva.id}/sacar-pix`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({ chavePix, valor }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
        erro?: string;
      };
      if (!resp.ok || (!payload.monetizador && !payload.contaSaldo)) {
        throw new Error(payload.erro || 'Não foi possível solicitar o saque via Pix.');
      }
      if (payload.monetizador) {
        setMonetizador(payload.monetizador);
      } else if (payload.contaSaldo) {
        setComercioLogado(payload.contaSaldo);
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }
    },
    [contaAtiva?.id, tokenUsuario]
  );

  const abrirCriacaoPromocaoEmpresa = useCallback(
    (aba: 'cupons' | 'achados') => {
      if (
        comercioLogado &&
        (meuPlano?.planoAtivo === 'ouro' || meuPlano?.planoAtivo === 'rubi')
      ) {
        setAbaInicialCuponsAchados(aba);
        abrirSecao('cadastro');
        window.setTimeout(() => {
          document
            .getElementById('painel-cupons-achados-comercio')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 140);
        return;
      }
      if (comercioLogado) {
        abrirSecao('planos');
        return;
      }
      abrirSecao('cadastro');
    },
    [comercioLogado, meuPlano?.planoAtivo]
  );

  useEffect(() => {
    const comercioId = comercioModal?.id;
    if (!comercioId) return;
    void registrarVisualizacaoEmpresa(
      comercioId,
      autoPlayVideoModal ? 'video' : 'pagina'
    );
  }, [comercioModal?.id, autoPlayVideoModal, registrarVisualizacaoEmpresa]);

  useEffect(() => {
    const item = destaqueAberto?.item;
    if (!item) return;
    const cid =
      item.comercio?.id ||
      item.publicacao?.comercioId ||
      item.publicacao?.usuarioId ||
      '';
    if (cid) {
      void registrarVisualizacaoEmpresa(
        cid,
        item.tipo === 'Vídeo' ? 'video' : 'anuncio'
      );
    }
    if (item.publicacao?.id) {
      registrarVisualizacao(item.publicacao.id);
    }
  }, [destaqueAberto?.item, registrarVisualizacao, registrarVisualizacaoEmpresa]);

  const participarSorteioRelampago = useCallback(async () => {
    if (enviandoSorteio) return;
    setEnviandoSorteio(true);
    try {
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tokenUsuario) headers.Authorization = `Bearer ${tokenUsuario}`;
      const resp = await fetch('/api/sorteio-relampago/participar', {
        method: 'POST',
        headers,
        body: JSON.stringify({ visitanteId }),
      });
      if (!resp.ok) return;
      const payload = (await resp.json()) as {
        participando?: boolean;
        sorteioRelampago?: SorteioRelampagoEstado;
      };
      if (payload.participando) {
        setParticipandoSorteio(true);
        try {
          localStorage.setItem(
            CHAVE_SORTEIO_PARTICIPACAO,
            JSON.stringify({ data: dataHojeLocal(), participando: true })
          );
        } catch {
          // ignora
        }
        void atualizarMonetizadorEmMemoria();
      }
      if (payload.sorteioRelampago) {
        setDados((prev) => ({ ...prev, sorteioRelampago: payload.sorteioRelampago }));
      }
    } finally {
      setEnviandoSorteio(false);
    }
  }, [enviandoSorteio, tokenUsuario, atualizarMonetizadorEmMemoria]);

  const irParaCupomDoDia = useCallback(() => {
    setSecaoAtiva('inicio');
    setMenuTresPontosAberto(false);
    window.setTimeout(() => {
      const el = document.getElementById('secao-cupom-do-dia');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  }, []);

  const sorteioAtual: SorteioRelampagoEstado | null = useMemo(() => {
    if (dados.sorteioRelampago && dados.sorteioRelampago.premio?.trim()) {
      return dados.sorteioRelampago;
    }
    return null;
  }, [dados.sorteioRelampago]);

  const saldoEstimadoUsuario = useMemo(
    () => (usuarioLogado ? Math.max(0, Number(contaAtiva?.saldoEstimadoMes || 0)) : 0),
    [usuarioLogado, contaAtiva?.saldoEstimadoMes]
  );

  const minhaEmpresaOuroOuRubi = useMemo(() => {
    if (!usuarioLogado) return false;
    if (meuPlano?.planoAtivo === 'ouro' || meuPlano?.planoAtivo === 'rubi') return true;
    if (comercioLogado?.id) {
      const comp = dados.comercios.find((c) => c.id === comercioLogado.id);
      if (comp && ehComercioPagoConfirmado(comp)) return true;
    }
    return false;
  }, [usuarioLogado, meuPlano?.planoAtivo, comercioLogado?.id, dados.comercios]);

  const comerciosPagos = useMemo(
    () => (dados.comercios || []).filter((c) => ehComercioPagoConfirmado(c)),
    [dados.comercios]
  );

  const idsComerciosPagos = useMemo(
    () => new Set(comerciosPagos.map((c) => c.id)),
    [comerciosPagos]
  );

  const cupomDoDiaPago = useMemo(() => {
    if (!dados.cupomDoDia) return null;
    return idsComerciosPagos.has(dados.cupomDoDia.comercioId) ? dados.cupomDoDia : null;
  }, [dados.cupomDoDia, idsComerciosPagos]);

  const achadosPagos = useMemo(
    () =>
      (dados.achados || []).filter(
        (a) =>
          (!a.statusAprovacao || a.statusAprovacao === 'aprovado') &&
          idsComerciosPagos.has(a.comercioId)
      ),
    [dados.achados, idsComerciosPagos]
  );

  const rankingTopEmpresasPago = useMemo(
    () => (dados.topEmpresasSemana || []).filter((r) => idsComerciosPagos.has(r.comercioId)),
    [dados.topEmpresasSemana, idsComerciosPagos]
  );

  const publicacoesHomePagasOuAdm = useMemo(
    () =>
      (dados.publicacoes || []).filter((pub) => {
        if (ehPublicacaoSistemaOuLixoCliente(pub)) return false;
        if (pub.tipo === 'feed_social') return false;
        const ehVideoPub =
          pub.tipo === 'video' || pub.midiaTipo === 'video' || Boolean(pub.videoUrl);
        if (ehVideoPub && (pub.statusVideo === 'rascunho' || pub.videoInvalido)) {
          return false;
        }
        const donoId = pub.comercioId || pub.usuarioId || '';
        const comercioDono = donoId
          ? (dados.comercios || []).find((c) => c.id === donoId)
          : undefined;
        if (comercioDono && ehVideoPub) {
          const vencMs = comercioDono.planoVencimentoEm
            ? Date.parse(comercioDono.planoVencimentoEm)
            : NaN;
          const planoVencido = Number.isFinite(vencMs) && vencMs <= Date.now();
          const cicloBloqueado =
            comercioDono.statusCicloComercio === 'vencido' ||
            comercioDono.statusCicloComercio === 'aguardando_pagamento' ||
            comercioDono.statusCicloComercio === 'pendente_aprovacao';
          if (
            comercioDono.statusAprovacao !== 'aprovado' ||
            comercioDono.planoPagoConfirmado !== true ||
            cicloBloqueado ||
            planoVencido
          ) {
            return false;
          }
          if (comercioDono.planoDestaque === 'rubi' || comercioDono.planoDestaque === 'ouro') {
            return true;
          }
        }
        if (
          pub.usuarioId === 'adm-portal' ||
          pub.comercioId === 'adm-portal' ||
          pub.id.startsWith('pub-adm-') ||
          Boolean(pub.destaqueAdm)
        ) {
          return true;
        }
        return Boolean(
          (pub.comercioId && idsComerciosPagos.has(pub.comercioId)) ||
            (pub.usuarioId && idsComerciosPagos.has(pub.usuarioId))
        );
      }),
    [dados.publicacoes, dados.comercios, idsComerciosPagos]
  );

  const noticiasAdmHome = useMemo<NoticiasEstadoPublico | null>(() => {
    const somenteAdm = (noticiasReais?.noticias || []).filter(
      (n) => n.fonteId === 'adm-portal' || n.fonteId === 'adm'
    );
    if (!noticiasReais && somenteAdm.length === 0) return null;
    return {
      noticias: somenteAdm,
      fontes: noticiasReais?.fontes || [],
      fontesIndisponiveis: [],
      atualizadoEm: noticiasReais?.atualizadoEm || '',
      atualizadoHora: noticiasReais?.atualizadoHora || '',
    };
  }, [noticiasReais]);

  const publicacoesFiltradasHome = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    const ordenadas = [...publicacoesHomePagasOuAdm].sort(
      (a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0)
    );
    if (!termo) return ordenadas;
    return ordenadas.filter((pub) =>
      `${pub.titulo || ''} ${pub.texto || ''} ${pub.autorNome || ''} ${pub.categoria || ''} ${pub.bairro || ''}`
        .toLowerCase()
        .includes(termo)
    );
  }, [publicacoesHomePagasOuAdm, buscaPortal]);

  const empresasDestaque = useMemo(() => {

    const normDig = (w?: string) => {
      const d = (w || '').replace(/\D/g, '');
      return d.length > 11 && d.startsWith('55') ? d.slice(2) : d;
    };
    const ehFotoBanner = (url?: string) =>
      Boolean(url && (url.startsWith('data:image/') || url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')));

    const ehVideoValidoUrl = (url?: string) => {
      const u = (url || '').trim();
      if (!u) return false;
      const lower = u.toLowerCase();
      if (lower.startsWith('blob:') || lower.includes('/api/planos/video-rubi/')) return false;
      return (
        lower.startsWith('data:video/') ||
        lower.startsWith('http://') ||
        lower.startsWith('https://') ||
        u.startsWith('/api/comercios/')
      );
    };
    const ehVideoObjetoValido = (v?: VideoRubiGerado | null): v is VideoRubiGerado => {
      if (!v || v.videoInvalido) return false;
      return ehVideoValidoUrl(v.streamUrl) || ehVideoValidoUrl(v.videoUrl);
    };
    const tsVideo = (v?: VideoRubiGerado | null) =>
      Date.parse(v?.publicadoEm || v?.criadoEm || '') || 0;

    // Indexa a foto/banner e o vídeo mais recente publicado por comércio
    const fotoMaisRecentePorChave = new Map<string, { url: string; ts: number }>();
    const videoMaisRecentePorChave = new Map<string, { video: VideoRubiGerado; ts: number }>();
    for (const pub of dados.publicacoes || []) {
      const ts = Date.parse(pub.criadoEm || '') || 0;
      const dig = normDig(pub.whatsapp);
      const nomeL = (pub.autorNome || '').trim().toLowerCase();
      const chaves = [
        pub.comercioId ? `id:${pub.comercioId}` : '',
        pub.usuarioId ? `id:${pub.usuarioId}` : '',
        dig.length >= 8 ? `w:${dig}` : '',
        nomeL ? `n:${nomeL}` : '',
      ].filter(Boolean);

      if ((pub.tipo === 'anuncio' || pub.tipo === 'comercio') && pub.midiaTipo === 'foto' && ehFotoBanner(pub.midiaUrl)) {
        for (const ch of chaves) {
          const atual = fotoMaisRecentePorChave.get(ch);
          if (!atual || ts >= atual.ts) {
            fotoMaisRecentePorChave.set(ch, { url: pub.midiaUrl!, ts });
          }
        }
      }

      const ehPubVideo = pub.tipo === 'video' || pub.midiaTipo === 'video';
      const urlVidPub = (pub.videoUrl || pub.midiaUrl || '').trim();
      if (ehPubVideo && !pub.videoInvalido && ehVideoValidoUrl(urlVidPub)) {
        const videoPub: VideoRubiGerado = {
          id: pub.id,
          comercioNome: pub.autorNome,
          whatsapp: pub.whatsapp || '',
          titulo: pub.titulo || `${pub.autorNome} — Vídeo`,
          preco: pub.precoPromocao || '',
          texto: pub.texto || '',
          posterUrl: ehFotoBanner(pub.autorFoto) ? pub.autorFoto : undefined,
          videoUrl: urlVidPub,
          streamUrl: urlVidPub,
          mimeType: 'video/mp4',
          extensao: 'mp4',
          duracaoSegundos: 10,
          largura: 540,
          altura: 960,
          trilhaAudio: 'animada',
          comVoz: true,
          imagemConfirmada: true,
          temAudioConfirmado: true,
          publicacaoId: pub.id,
          publicadoEm: pub.criadoEm,
          criadoEm: pub.criadoEm,
        };
        for (const ch of chaves) {
          const atualVid = videoMaisRecentePorChave.get(ch);
          if (!atualVid || ts >= atualVid.ts) {
            videoMaisRecentePorChave.set(ch, { video: videoPub, ts });
          }
        }
      }
    }

    const todos = dados.comercios || [];
    const mapa = new Map<string, Comercio>();
    const indice = new Map<string, string>();

    for (const c of todos) {
      if (!c || !ehComercioPagoConfirmado(c)) continue;
      const dig = normDig(c.whatsapp);
      const nomeL = (c.nome || '').trim().toLowerCase();
      const chaves = [
        c.id ? `id:${c.id}` : '',
        dig.length >= 8 ? `w:${dig}` : '',
        nomeL ? `n:${nomeL}` : '',
      ].filter(Boolean);

      let fotoPubMaisNova: { url: string; ts: number } | undefined;
      let videoPubMaisNovo: { video: VideoRubiGerado; ts: number } | undefined;
      for (const ch of chaves) {
        const cand = fotoMaisRecentePorChave.get(ch);
        if (cand && (!fotoPubMaisNova || cand.ts > fotoPubMaisNova.ts)) {
          fotoPubMaisNova = cand;
        }
        const candVid = videoMaisRecentePorChave.get(ch);
        if (candVid && (!videoPubMaisNovo || candVid.ts > videoPubMaisNovo.ts)) {
          videoPubMaisNovo = candVid;
        }
      }
      const tsCom = Date.parse(c.criadoEm || '') || 0;
      const fotoEfetiva =
        fotoPubMaisNova && (!ehFotoBanner(c.foto) || fotoPubMaisNova.ts >= tsCom)
          ? fotoPubMaisNova.url
          : c.foto;
      const vidExistenteValido = ehVideoObjetoValido(c.videoRubi) ? c.videoRubi! : undefined;
      const vidEfetivo =
        videoPubMaisNovo &&
        (!vidExistenteValido || videoPubMaisNovo.ts >= tsVideo(vidExistenteValido))
          ? videoPubMaisNovo.video
          : vidExistenteValido;
      const itemAtualizado: Comercio = {
        ...c,
        ...(fotoEfetiva ? { foto: fotoEfetiva } : {}),
        ...(vidEfetivo ? { videoRubi: vidEfetivo } : {}),
      };

      let keyExistente: string | undefined;
      for (const ch of chaves) {
        if (indice.has(ch)) {
          keyExistente = indice.get(ch);
          break;
        }
      }
      if (keyExistente && mapa.has(keyExistente)) {
        const atual = mapa.get(keyExistente)!;
        const tsAtual = Date.parse(atual.criadoEm || '') || 0;
        const maisNovo = tsCom >= tsAtual ? itemAtualizado : atual;
        const outro = tsCom >= tsAtual ? atual : itemAtualizado;
        const vMaisNovo = ehVideoObjetoValido(maisNovo.videoRubi) ? maisNovo.videoRubi : undefined;
        const vOutro = ehVideoObjetoValido(outro.videoRubi) ? outro.videoRubi : undefined;
        const vidMesclado =
          vMaisNovo && vOutro
            ? tsVideo(vMaisNovo) >= tsVideo(vOutro)
              ? vMaisNovo
              : vOutro
            : vMaisNovo || vOutro;
        mapa.set(keyExistente, {
          ...outro,
          ...maisNovo,
          foto: maisNovo.foto || outro.foto,
          videoRubi: vidMesclado ?? null,
          planoDestaque:
            maisNovo.planoDestaque === 'rubi' || outro.planoDestaque === 'rubi'
              ? 'rubi'
              : maisNovo.planoDestaque || outro.planoDestaque,
        });
        for (const ch of chaves) indice.set(ch, keyExistente);
      } else {
        const keyPrincipal = c.id || chaves[0] || `com:${mapa.size}`;
        mapa.set(keyPrincipal, itemAtualizado);
        for (const ch of chaves) indice.set(ch, keyPrincipal);
      }
    }

    const listaFinal = Array.from(mapa.values());
    return listaFinal.sort((a, b) => {
      const va = ehVideoObjetoValido(a.videoRubi);
      const vb = ehVideoObjetoValido(b.videoRubi);
      if (va && !vb) return -1;
      if (!va && vb) return 1;
      if (va && vb) {
        const ta = tsVideo(a.videoRubi);
        const tb = tsVideo(b.videoRubi);
        if (ta !== tb) return tb - ta;
      }
      const pa = a.planoDestaque === 'rubi' ? 2 : a.planoDestaque === 'ouro' ? 1 : 0;
      const pb = b.planoDestaque === 'rubi' ? 2 : b.planoDestaque === 'ouro' ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return 0;
    });
  }, [dados.comercios, dados.publicacoes]);

  const servicosAprovados = useMemo(
    () => ordenarServicosPublicos(dados.servicos || []),
    [dados.servicos]
  );

  const servicosFiltradosBusca = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    if (!termo) return [];
    return servicosAprovados.filter((item) =>
      `${item.nome || ''} ${item.profissao || ''} ${item.descricao || ''} ${item.bairros || ''}`
        .toLowerCase()
        .includes(termo)
    );
  }, [servicosAprovados, buscaPortal]);

  const buscaPortalNorm = useMemo(
    () =>
      String(buscaPortal || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim(),
    [buscaPortal]
  );

  const buscaCorrespondeTransporte = useMemo(
    () =>
      Boolean(buscaPortalNorm) &&
      /transporte|mobilidade|corrida|motorista|motoboy|taxi|frete|mudanca|guincho|locacao|uber|\b99\b/.test(
        buscaPortalNorm
      ),
    [buscaPortalNorm]
  );

  const comerciosFiltradosBusca = useMemo(() => {
    const termo = buscaPortalNorm;
    if (!termo) return [];
    return comerciosPagos.filter((item) => {
      const txtNorm = `${item.nome || ''} ${item.categoria || ''} ${item.bairro || ''} ${item.endereco || ''} ${item.anuncioTitulo || ''} ${item.anuncioTexto || ''} ${item.descricao || ''} ${item.planoDestaque ? `plano ${item.planoDestaque}` : ''}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      if (txtNorm.includes(termo)) return true;
      if (buscaCorrespondeTransporte) {
        const catNorm = String(item.categoria || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
        return (
          catNorm.includes('motorista') ||
          catNorm.includes('motoboy') ||
          catNorm.includes('taxi') ||
          catNorm.includes('transporte') ||
          catNorm.includes('frete') ||
          catNorm.includes('guincho') ||
          catNorm.includes('locacao de veiculos')
        );
      }
      return false;
    });
  }, [comerciosPagos, buscaPortalNorm, buscaCorrespondeTransporte]);

  const produtosCarrosselFiltradosBusca = useMemo(() => {
    const termo = buscaPortalNorm;
    if (!termo) return [];
    const agora = Date.now();
    return (dados.produtosVender || []).filter((item) => {
      if (!item.pago || item.estornado || item.vendido || item.statusAprovacao !== 'aprovado') {
        return false;
      }
      const exp = Date.parse(item.expiraEm || '');
      if (Number.isFinite(exp) && exp <= agora) return false;
      const txtNorm = `${item.titulo || ''} ${item.categoria || ''} ${item.bairro || ''} ${item.descricao || ''} ${item.preco || ''} ${item.autorNome || ''} produto carrossel`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return txtNorm.includes(termo);
    });
  }, [dados.produtosVender, buscaPortalNorm]);

  const achadosFiltradosBusca = useMemo(() => {
    const termo = buscaPortalNorm;
    if (!termo) return [];
    return (dados.achados || []).filter((a) => {
      if (a.statusAprovacao && a.statusAprovacao !== 'aprovado') return false;
      const txtNorm = `${a.titulo || ''} ${a.comercioCategoria || ''} ${a.comercioNome || ''} ${a.comercioBairro || ''} ${a.precoNovo || ''} achados oferta produto`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return txtNorm.includes(termo);
    });
  }, [dados.achados, buscaPortalNorm]);

  const vagasFiltradasBusca = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    if (!termo) return [];
    return (vagasEstado?.vagas || []).filter((v) => {
      const origemStr = String(v.origem || '').toLowerCase();
      if (origemStr.includes('campinas') || origemStr.includes('monte_mor')) return false;
      const cidadeTxt = `${v.bairroOuCidade || ''} ${v.fonteNome || ''}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      if (/\bcampinas\b|\bmonte mor\b/.test(cidadeTxt)) return false;
      return `${v.titulo || ''} ${v.empresa || ''} ${v.bairroOuCidade || ''} ${v.resumoIA || ''} ${v.requisitos || ''} ${v.area || ''} ${v.tipoContrato || ''}`
        .toLowerCase()
        .includes(termo);
    });
  }, [vagasEstado?.vagas, buscaPortal]);

  const noticiasFiltradasBusca = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    if (!termo) return [];
    const filtradas = (noticiasReais?.noticias || []).filter((n) =>
      `${n.titulo || ''} ${n.resumo || ''} ${n.categoria || ''} ${n.fonteNome || ''}`
        .toLowerCase()
        .includes(termo)
    );
    return ordenarNoticiasPorRelevanciaEData(filtradas);
  }, [noticiasReais?.noticias, buscaPortal]);

  const categoriaFaixaExibida = useMemo<AcaoCategoriaHome | null>(() => {
    if (secaoAtiva === 'comercios') return 'empresas';
    if (secaoAtiva === 'servicos' || secaoAtiva === 'oferecer_servico') return 'servicos';
    if (secaoAtiva === 'acontecendo_agora') return 'noticias';
    if (secaoAtiva === 'empregos') return 'vagas';
    if (secaoAtiva === 'eventos') return 'eventos';
    if (secaoAtiva === 'cupons') return 'cupons';
    if (secaoAtiva === 'especialistas') return 'especialistas';
    if (secaoAtiva === 'classificados') return 'classificados';
    if (secaoAtiva === 'turismo') return 'turismo';
    if (ehSegmentoEmpresaId(secaoAtiva)) return secaoAtiva;
    if (secaoAtiva === 'servicos_publicos') return 'servicos_publicos';
    if (secaoAtiva === 'escolas') return 'escolas';
    if (secaoAtiva === 'orcamentos') return 'orcamentos';
    if (secaoAtiva === 'imoveis') return 'imoveis';
    if (secaoAtiva === 'voz_do_povo') return 'voz_do_povo';
    if (secaoAtiva === 'inicio' && categoriaFaixaAtiva !== 'inicio') {
      return categoriaFaixaAtiva;
    }
    return null;
  }, [secaoAtiva, categoriaFaixaAtiva]);

  const rolarParaElemento = useCallback((id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  useEffect(() => {
    return () => {
      if (timerTransicaoSegmentoRef.current !== null) {
        window.clearTimeout(timerTransicaoSegmentoRef.current);
      }
    };
  }, []);

  const abrirDestinoSegmento = useCallback(
    (categoria: AcaoCategoriaHome) => {
      switch (categoria) {
        case 'inicio':
          setFiltroCategoriaNoticia(null);
          setFiltroGuiaComercial(null);
          setBuscaPortal('');
          abrirSecao('inicio');
          break;
        case 'empresas':
          setFiltroGuiaComercial(null);
          abrirSecao('comercios');
          break;
        case 'vagas':
          setBuscaPortal('');
          setAbaInicialEmpregos('vagas');
          abrirSecao('empregos');
          break;
        case 'eventos':
          setBuscaPortal('');
          abrirSecao('eventos');
          break;
        case 'noticias':
          setBuscaPortal('');
          setFiltroCategoriaNoticia(null);
          abrirSecao('acontecendo_agora');
          break;
        case 'cupons':
          abrirSecao('cupons');
          break;
        case 'servicos':
          abrirSecao('servicos');
          break;
        case 'especialistas':
          abrirSecao('especialistas');
          break;
        case 'classificados':
          setBuscaPortal('');
          abrirSecao('classificados');
          break;
        case 'turismo':
          setBuscaPortal('');
          abrirSecao('turismo');
          break;
        case 'servicos_publicos':
          setBuscaPortal('');
          abrirSecao('servicos_publicos');
          break;
        case 'escolas':
          setBuscaPortal('');
          abrirSecao('escolas');
          break;
        case 'orcamentos':
          setBuscaPortal('');
          abrirSecao('orcamentos');
          break;
        case 'imoveis':
          setBuscaPortal('');
          abrirSecao('imoveis');
          break;
        case 'voz_do_povo':
          abrirSecao('voz_do_povo');
          break;
        default:
          if (ehSegmentoEmpresaId(categoria)) {
            setBuscaPortal('');
            abrirSecao(categoria);
          }
          break;
      }
    },
    []
  );

  const aoSelecionarCategoriaHome = useCallback(
    (categoria: AcaoCategoriaHome) => {
      setMenuTresPontosAberto(false);

      // Voltar para o Início nunca mostra tela colorida
      if (categoria === 'inicio') {
        if (timerTransicaoSegmentoRef.current !== null) {
          window.clearTimeout(timerTransicaoSegmentoRef.current);
          timerTransicaoSegmentoRef.current = null;
        }
        setSegmentoTransicao(null);
        setCategoriaFaixaAtiva('inicio');
        abrirDestinoSegmento('inicio');
        return;
      }

      // Tocar no mesmo segmento já aberto não repete a tela colorida
      if (categoria === categoriaFaixaExibida) {
        return;
      }

      setCategoriaFaixaAtiva(categoria);

      const ehSegmentoComTela =
        categoria in MAPA_SEGMENTOS_PORTAL;

      if (!ehSegmentoComTela) {
        abrirDestinoSegmento(categoria);
        return;
      }

      if (timerTransicaoSegmentoRef.current !== null) {
        window.clearTimeout(timerTransicaoSegmentoRef.current);
      }

      setSegmentoTransicao(categoria as SegmentoPortalId);
      timerTransicaoSegmentoRef.current = window.setTimeout(() => {
        timerTransicaoSegmentoRef.current = null;
        abrirDestinoSegmento(categoria);
        setSegmentoTransicao(null);
      }, 1000);
    },
    [abrirDestinoSegmento, categoriaFaixaExibida]
  );

  const aoAlterarBuscaPortal = useCallback(
    (valor: string) => {
      setBuscaPortal(valor);
      if (valor.trim() && secaoAtiva !== 'inicio') {
        setSecaoAtiva('inicio');
        setCategoriaFaixaAtiva('inicio');
        setFiltroCategoriaNoticia(null);
      }
    },
    [secaoAtiva]
  );

  const aoEnviarBuscaPortal = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (buscaCorrespondeTransporte) {
        setBuscaPortal('');
        aoSelecionarCategoriaHome('transporte');
        return;
      }
      setSecaoAtiva('inicio');
      setCategoriaFaixaAtiva('inicio');
      setFiltroCategoriaNoticia(null);
      if (buscaPortal.trim()) {
        rolarParaElemento('resultados-busca-portal');
      }
    },
    [buscaPortal, buscaCorrespondeTransporte, aoSelecionarCategoriaHome, rolarParaElemento]
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-100 text-slate-900 flex flex-col">
      {/* TOPO VERDE ESCURO: Logo oficial grande à esquerda, Buscar no Portal, Clima/Hora, Conta e Menu 3 riscos à direita */}
      <header className="sticky top-0 z-40 w-full bg-[#0B3D24] border-b border-yellow-400/30 shadow-md">
        <div className="w-full max-w-6xl mx-auto px-2 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-1 sm:gap-3">
          {/* Esquerda: Logo oficial grande INDAIÁ NEWS sem quadrado em volta */}
          <button
            type="button"
            onClick={() => aoSelecionarCategoriaHome('inicio')}
            aria-label="INDAIÁ NEWS — Portal de Indaiatuba - Início"
            className="flex items-center min-w-0 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl py-0.5"
          >
            <img
              src="/logo-indaia-news.svg"
              alt="INDAIÁ NEWS"
              className="h-11 sm:h-[56px] w-auto max-w-[172px] sm:max-w-[245px] object-contain shrink-0 block select-none"
            />
          </button>

          {/* Centro vazio no topo limpo — busca paga fica na Lupa do rodapé */}
          <div className="flex-1" />

          {/* Direita: Temperatura + Hora compactas e Menu 3 riscos visível */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <RelogioClimaTopo />

            <button
              type="button"
              onClick={() => {
                try {
                  setTemSessaoRepresentante(
                    Boolean((localStorage.getItem('portal_indaiatuba_rep_token_v1') || '').trim())
                  );
                } catch {
                  // ignora
                }
                setMenuTresPontosAberto((v) => !v);
              }}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#145C37] hover:bg-[#196E42] border border-white/65 text-white flex items-center justify-center cursor-pointer shrink-0 shadow-xs transition-colors"
              aria-label="Abrir menu lateral"
              aria-expanded={menuTresPontosAberto}
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />
            </button>
          </div>
        </div>
      </header>

      {/* MENU LATERAL 3 RISCOS (abre da esquerda com Guia Comercial, busca e sociais) */}
      <MenuLateralPortal
        aberto={menuTresPontosAberto}
        onFechar={() => setMenuTresPontosAberto(false)}
        buscaInicial={buscaPortal}
        onBuscar={(termo) => {
          setTermoLupaInicial(String(termo || '').trim());
          setLupaAberta(true);
        }}
        usuarioLogado={usuarioLogado}
        nomeContaAtiva={contaAtiva?.nome}
        monetizadorAtivo={Boolean(monetizador)}
        comercioTipo={comercioLogado?.tipo}
        temSessaoRepresentante={temSessaoRepresentante}
        temSessaoAdm={Boolean(tokenAdm)}
        onIrMinhaConta={() =>
          abrirSecao(
            usuarioLogado
              ? monetizador
                ? 'monetizar'
                : 'cadastro'
              : 'cadastro_escolha'
          )
        }
        onIrInicio={() => {
          setCategoriaFaixaAtiva('inicio');
          setFiltroGuiaComercial(null);
          abrirSecao('inicio');
        }}
        onIrNoticias={() => {
          setCategoriaFaixaAtiva('noticias');
          abrirSecao('acontecendo_agora');
        }}
        onIrOrcamentos={() => {
          setCategoriaFaixaAtiva('orcamentos');
          abrirSecao('orcamentos');
        }}
        onIrEspecialistas={() => {
          setCategoriaFaixaAtiva('especialistas');
          abrirSecao('especialistas');
        }}
        onIrGuiaCategoria={(filtro) => {
          setFiltroGuiaComercial(filtro);
          setCategoriaFaixaAtiva('empresas');
          abrirSecao('comercios');
        }}
        onIrVagas={() => {
          setCategoriaFaixaAtiva('vagas');
          setAbaInicialEmpregos('vagas');
          abrirSecao('empregos');
        }}
        onIrCurriculo={() => {
          setCategoriaFaixaAtiva('vagas');
          setAbaInicialEmpregos('curriculo');
          abrirSecao('empregos');
        }}
        onIrCupons={() => {
          setCategoriaFaixaAtiva('cupons');
          abrirSecao('cupons');
        }}
        onIrVozDoPovo={() => {
          setCategoriaFaixaAtiva('voz_do_povo');
          abrirSecao('voz_do_povo');
        }}
        onIrPlanos={() => abrirSecao('planos')}
        onIrRepresentante={() => abrirSecao('painel_representante')}
        onIrAdm={() => {
          setAbaInicialAdm({ aba: 'visitas', nonce: Date.now() });
          abrirSecao('adm');
        }}
        onIrAdmCriarVideo={() => {
          setAbaInicialAdm({ aba: 'criar_video', nonce: Date.now() });
          abrirSecao('adm');
        }}
        onIrAdmMeusVideos={() => {
          setAbaInicialAdm({ aba: 'meus_videos', nonce: Date.now() });
          abrirSecao('adm');
        }}
        onSairConta={sairContaVoltarInicio}
        onSairRepresentante={sairRepresentante}
        onSairAdm={sairAdm}
      />

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full bg-slate-100 overflow-visible pb-24">
        {/* Carrossel horizontal de botões redondos grandes dos 9 segmentos em TODAS as páginas */}
        <FaixaCategoriasHome
          ativa={categoriaFaixaExibida}
          onSelecionar={aoSelecionarCategoriaHome}
        />

        {secaoAtiva === 'inicio' && (
          <div className="w-full">
            {/* Resultados unificados da busca do topo exibidos imediatamente ao digitar */}
            {buscaPortal.trim().length > 0 && (
              <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 pb-2">
                <div id="resultados-busca-portal" className="space-y-4 scroll-mt-24">
                  <div className="bg-white border border-emerald-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                        Busca no Portal
                      </p>
                      <h2 className="text-base sm:text-lg font-black text-slate-950">
                        Resultados para &ldquo;{buscaPortal.trim()}&rdquo;
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBuscaPortal('')}
                      className="min-h-[36px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Limpar busca</span>
                    </button>
                  </div>

                  {buscaCorrespondeTransporte && (
                    <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                          <Car className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                            Segmento do Portal
                          </p>
                          <p className="text-base font-black text-slate-950">
                            Transporte e Mobilidade
                          </p>
                          <p className="text-xs font-medium text-slate-700">
                            Motorista de Aplicativo, Motoboy Entregas, Táxi, Transporte Escolar, Frete, Guincho e Locação
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBuscaPortal('');
                          aoSelecionarCategoriaHome('transporte');
                        }}
                        className="min-h-[42px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black cursor-pointer shrink-0"
                      >
                        Abrir Transporte
                      </button>
                    </div>
                  )}

                  {!buscaCorrespondeTransporte &&
                    comerciosFiltradosBusca.length === 0 &&
                    produtosCarrosselFiltradosBusca.length === 0 &&
                    achadosFiltradosBusca.length === 0 &&
                    servicosFiltradosBusca.length === 0 &&
                    vagasFiltradasBusca.length === 0 &&
                    noticiasFiltradasBusca.length === 0 && (
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2 shadow-xs">
                        <p className="text-base font-black text-slate-900">
                          Nenhum resultado encontrado para &ldquo;{buscaPortal.trim()}&rdquo;.
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600">
                          Tente buscar outro produto, empresa, bairro, serviço ou palavra-chave.
                        </p>
                      </div>
                    )}

                  {/* Produtos pagos no Carrossel do Topo e Achados */}
                  {(produtosCarrosselFiltradosBusca.length > 0 || achadosFiltradosBusca.length > 0) && (
                    <section aria-label="Produtos encontrados no Carrossel e Achados" className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight inline-flex items-center gap-2">
                          <ShoppingBag className="w-5 h-5 text-emerald-700 shrink-0" />
                          <span>
                            Produtos no Carrossel e Achados (
                            {produtosCarrosselFiltradosBusca.length + achadosFiltradosBusca.length})
                          </span>
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setBuscaPortal('');
                              rolarParaElemento('secao-destaques-home');
                            }}
                            className="min-h-[36px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
                          >
                            Ir para Carrossel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setBuscaPortal('');
                              aoSelecionarCategoriaHome('cupons');
                            }}
                            className="min-h-[36px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer whitespace-nowrap"
                          >
                            Ver Achados
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {produtosCarrosselFiltradosBusca.slice(0, 6).map((prod) => (
                          <article
                            key={`prod-busca-${prod.id}`}
                            className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
                          >
                            <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                              <img
                                src={prod.foto}
                                alt={prod.titulo}
                                className="w-full h-full object-cover object-center block"
                              />
                              <span className="absolute top-2 left-2 z-20 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black shadow-sm">
                                Anúncio de morador
                              </span>
                            </div>
                            <div className="p-3.5 space-y-2">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 truncate">
                                  {prod.categoria} · {prod.bairro}
                                </p>
                                <h4 className="text-base font-black text-slate-950 truncate">
                                  {prod.titulo}
                                </h4>
                                <p className="text-lg font-black text-emerald-700">{prod.preco}</p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDestaqueAberto({
                                      item: {
                                        chave: `morador-${prod.id}`,
                                        plano: 'morador',
                                        tipo: 'Anúncio',
                                        nomeEmpresa: prod.autorNome || 'Morador de Indaiatuba',
                                        titulo: prod.titulo,
                                        texto:
                                          prod.descricao ||
                                          `${prod.categoria} · ${prod.preco} · ${prod.bairro} · Indaiatuba.`,
                                        imagemUrl: prod.foto,
                                        dataIso: prod.criadoEm,
                                        timestamp: Date.parse(prod.criadoEm) || Date.now(),
                                        produtoMorador: prod,
                                      },
                                      scrollY: window.scrollY,
                                    });
                                  }}
                                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                                >
                                  Ver no Carrossel
                                </button>
                                <a
                                  href={`https://wa.me/55${String(prod.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Vi seu anúncio "${prod.titulo}" (${prod.preco}) no Carrossel do INDAIÁ NEWS.`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[40px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            </div>
                          </article>
                        ))}
                        {achadosFiltradosBusca.slice(0, 4).map((achado) => {
                          const comAchado = dados.comercios.find((c) => c.id === achado.comercioId);
                          return (
                            <article
                              key={`achado-busca-${achado.id}`}
                              className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
                            >
                              <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                                <EmpresaFotoOuIniciais
                                  foto={achado.foto || comAchado?.foto}
                                  nome={achado.comercioNome || achado.titulo}
                                  modo="card"
                                />
                                <span className="absolute top-2 left-2 z-20 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black shadow-sm">
                                  Achados
                                </span>
                              </div>
                              <div className="p-3.5 space-y-2">
                                <div>
                                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-red-700 truncate">
                                    {achado.comercioNome} · {achado.comercioBairro || 'Indaiatuba'}
                                  </p>
                                  <h4 className="text-base font-black text-slate-950 truncate">
                                    {achado.titulo}
                                  </h4>
                                  <p className="text-lg font-black text-emerald-700">
                                    {formatarMoedaBRL(achado.precoNovo)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (comAchado) {
                                      setComercioModal(comAchado);
                                    } else {
                                      setBuscaPortal('');
                                      aoSelecionarCategoriaHome('cupons');
                                    }
                                  }}
                                  className="w-full min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer"
                                >
                                  Ver nos Achados
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Empresas encontradas */}
                  {comerciosFiltradosBusca.length > 0 && (
                    <section aria-label="Empresas encontradas" className="space-y-3">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                          Empresas encontradas ({comerciosFiltradosBusca.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => aoSelecionarCategoriaHome('empresas')}
                          className="min-h-[36px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          Ver todas
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {comerciosFiltradosBusca.slice(0, 6).map((comercio) => (
                          <article
                            key={comercio.id}
                            className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
                          >
                            <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                              <EmpresaFotoOuIniciais
                                foto={comercio.foto}
                                nome={comercio.nome}
                                modo="card"
                              />
                              {(comercio.planoDestaque === 'ouro' ||
                                comercio.planoDestaque === 'rubi') && (
                                <span
                                  className={`absolute top-2 left-2 z-20 px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 shadow-sm ${
                                    comercio.planoDestaque === 'rubi'
                                      ? 'bg-rose-700 text-white'
                                      : 'bg-amber-400 text-slate-950'
                                  }`}
                                >
                                  {comercio.planoDestaque === 'rubi' ? (
                                    <Gem className="w-3.5 h-3.5 shrink-0" />
                                  ) : (
                                    <Crown className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  <span>DESTAQUE</span>
                                </span>
                              )}
                            </div>
                            <div className="p-3.5 space-y-2">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 truncate">
                                  {comercio.categoria} · {comercio.bairro ? `${comercio.bairro} · Indaiatuba` : 'Indaiatuba'}
                                </p>
                                <h4 className="text-base font-black text-slate-950 truncate">
                                  {corrigirMarcaIndaiaNews(comercio.nome)}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => setComercioModal(comercio)}
                                className="w-full min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                              >
                                Ver Anúncio
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Serviços encontrados */}
                  {servicosFiltradosBusca.length > 0 && (
                    <section aria-label="Serviços encontrados" className="space-y-3">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                          Serviços encontrados ({servicosFiltradosBusca.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => aoSelecionarCategoriaHome('servicos')}
                          className="min-h-[36px] px-3.5 rounded-xl bg-[#16366B] hover:bg-[#0F254A] text-white text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          Ver todos
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {servicosFiltradosBusca.slice(0, 6).map((servico) => (
                          <CardServicoPublico key={servico.id} servico={servico} />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Vagas encontradas */}
                  {vagasFiltradasBusca.length > 0 && (
                    <section aria-label="Vagas encontradas" className="space-y-3">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                          Vagas encontradas ({vagasFiltradasBusca.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setAbaInicialEmpregos('vagas');
                            setCategoriaFaixaAtiva('vagas');
                            abrirSecao('empregos');
                          }}
                          className="min-h-[36px] px-3.5 rounded-xl bg-[#1E3A8A] hover:bg-[#122D5C] text-white text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          Ver todas
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {vagasFiltradasBusca.slice(0, 6).map((v) => (
                          <article
                            key={v.id}
                            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-2"
                          >
                            <div className="space-y-1">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-[#1E3A8A] text-[10px] font-black uppercase">
                                {v.tipoContrato || 'Vaga'}
                              </span>
                              <h4 className="text-base font-black text-slate-950 line-clamp-2">
                                {v.titulo}
                              </h4>
                              <p className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                                <span>{v.empresa} · {v.bairroOuCidade || 'Indaiatuba'}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAbaInicialEmpregos('vagas');
                                setCategoriaFaixaAtiva('vagas');
                                abrirSecao('empregos');
                              }}
                              className="w-full min-h-[38px] px-3 rounded-xl bg-[#1E3A8A] hover:bg-[#122D5C] text-white text-xs font-black cursor-pointer"
                            >
                              Ver vaga
                            </button>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Notícias encontradas */}
                  {noticiasFiltradasBusca.length > 0 && (
                    <section aria-label="Notícias encontradas" className="space-y-3">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                          Notícias encontradas ({noticiasFiltradasBusca.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => abrirSecao('acontecendo_agora')}
                          className="min-h-[36px] px-3.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          Ver todas
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {noticiasFiltradasBusca.slice(0, 6).map((n) => (
                          <article
                            key={n.id}
                            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-2"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                                <span className="text-[#DC2626] uppercase inline-flex items-center gap-1">
                                  <Newspaper className="w-3 h-3" />
                                  <span>{n.categoria}</span>
                                </span>
                                <span className="text-slate-500 truncate">{n.fonteNome}</span>
                              </div>
                              <h4 className="text-sm font-black text-slate-950 line-clamp-2">
                                {n.titulo}
                              </h4>
                              <p className="text-[11px] font-semibold text-slate-500">{n.dataHoraFormatada}</p>
                            </div>
                            <a
                              href={n.linkOriginal}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-100 hover:bg-[#1A386B] text-[#1A386B] hover:text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span>Ler na fonte</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            )}

            {/* Carrossel horizontal de Destaques (Vídeos Rubi, banners/anúncios Ouro e Rubi, destaques do ADM e Anúncios pagos de moradores) */}
            <CarrosselDestaquesHome
              comercios={empresasDestaque}
              publicacoes={publicacoesHomePagasOuAdm}
              produtosMoradores={dados.produtosVender || []}
              pausado={Boolean(destaqueAberto || comercioModal || segmentoTransicao)}
              onVerComercio={(comercio) => setComercioModal(comercio)}
              onAbrirDestaque={(item) => {
                setDestaqueAberto({ item, scrollY: window.scrollY });
              }}
              onAbrirPublicacao={() => {
                abrirSecao('feed');
              }}
              onVisualizarEmpresa={registrarVisualizacaoEmpresa}
            />

            {/* Novidades logo abaixo dos Destaques (somente empresas pagas e confirmadas) */}
            <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 space-y-5">
              <CupomDoDiaCard
                cupomDoDia={cupomDoDiaPago}
                comercios={comerciosPagos}
                onVerComercio={(comercio) => setComercioModal(comercio)}
                onCriarCupom={() => abrirCriacaoPromocaoEmpresa('cupons')}
                onVisualizarEmpresa={registrarVisualizacaoEmpresa}
              />

              <AchadosIndaiatubaCarousel
                achados={achadosPagos}
                comercios={comerciosPagos}
                onVerComercio={(comercio) => setComercioModal(comercio)}
                onCriarAchado={() => abrirCriacaoPromocaoEmpresa('achados')}
                onVisualizarEmpresa={registrarVisualizacaoEmpresa}
              />

              <TopEmpresasSemanaCard
                ranking={rankingTopEmpresasPago}
                comercios={comerciosPagos}
                onVerComercio={(comercio) => setComercioModal(comercio)}
                onVerEmpresas={() => aoSelecionarCategoriaHome('empresas')}
                onAnunciar={() => abrirSecao('planos')}
              />
            </div>

            {/* Capa de Indaiatuba trocável no ADM (foto ou vídeo) */}
            <CapaInicioHero
              capa={capaInicio || dados.capaInicio}
              busca={buscaPortal}
              onBuscaChange={setBuscaPortal}
              onBuscarSubmit={aoEnviarBuscaPortal}
              onIrEmpresas={() => aoSelecionarCategoriaHome('empresas')}
              onIrServicos={() => aoSelecionarCategoriaHome('servicos')}
              onIrEmpregos={() => {
                setAbaInicialEmpregos('vagas');
                setCategoriaFaixaAtiva('vagas');
                abrirSecao('empregos');
              }}
              onIrNoticias={() => abrirSecao('acontecendo_agora')}
            />

            <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-5 space-y-6">

              {/* Banner carrossel grande com setas dos lados para Planos Ouro e Rubi (somente para quem ainda não é assinante) */}
              {!meuPlano?.planoAtivo && (
                <BannerPlanosCarrossel
                  planosConfig={dados.planosConfig}
                  onVerPlanos={() => abrirSecao('planos')}
                  onQueroMonetizar={() => abrirSecao('monetizar')}
                />
              )}



              {/* Notícias na primeira página: somente postadas pelo ADM do Portal */}
              <SecaoNoticiasHome
                estadoNoticias={noticiasAdmHome}
                comercios={comerciosPagos}
                atualizandoNoticias={false}
                filtroTexto={buscaPortal}
                filtroCategoria={filtroCategoriaNoticia}
                onSelecionarCategoria={(cat) => setFiltroCategoriaNoticia(cat)}
                onLimparFiltroCategoria={() => {
                  setFiltroCategoriaNoticia(null);
                  setCategoriaFaixaAtiva('noticias');
                }}
                onVerTodas={() => abrirSecao('acontecendo_agora')}
                ocultarSeVazio
              />

              {/* Seção LISTAGEM / Outras empresas (somente empresas pagas e ativas) */}
              <SecaoEmpresasListagemHome
                comercios={comerciosPagos}
                onVerComercio={(comercio) => setComercioModal(comercio)}
                onVerTodas={() => aoSelecionarCategoriaHome('empresas')}
                onAnunciar={() => abrirSecao('planos')}
              />

              {/* Sorteio Relâmpago (só aparece se houver sorteio real configurado no ADM) */}
              {sorteioAtual && (
                <SorteioRelampagoCard
                  sorteio={sorteioAtual}
                  visitas={visitas}
                  participando={participandoSorteio}
                  enviando={enviandoSorteio}
                  onParticipar={participarSorteioRelampago}
                />
              )}

              {/* Instalar como App */}
              <BotaoInstalarApp />
            </div>
          </div>
        )}

        {secaoAtiva === 'acontecendo_agora' && (
          <div>
            <CabecalhoSegmentoPortal segmentoId="noticias" />
            <SecaoAcontecendoAgora
              estadoNoticias={noticiasReais}
              comercios={dados.comercios}
              atualizandoAuto={atualizandoNoticias}
              onVoltar={() => aoSelecionarCategoriaHome('inicio')}
              onAtualizar={buscarNoticiasReais}
            />
          </div>
        )}

        {secaoAtiva === 'videos' && (
          <SecaoVideos
            videos={publicacoesVideos}
            onVoltar={() => aoSelecionarCategoriaHome('inicio')}
            onIrAnuncio={() => abrirSecao('anuncio')}
            curtidasIds={curtidasSet}
            amadasIds={amadasSet}
            apoiadasIds={apoiadasSet}
            onCurtir={(id) => alternarReacao(id, 'curtir')}
            onAmei={(id) => alternarReacao(id, 'amei')}
            onApoiar={(id) => alternarReacao(id, 'apoiar')}
            onComentar={enviarComentario}
            onVisualizar={registrarVisualizacao}
            codigoIndicacaoUsuario={usuarioLogado ? contaAtiva?.codigoIndicacao : undefined}
            usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
            usuarioLogadoNome={usuarioLogado ? contaAtiva?.nome : undefined}
            usuarioLogadoFoto={usuarioLogado ? contaAtiva?.foto : undefined}
            onSolicitarLogin={() => abrirSecao('cadastro_escolha')}
            onEditar={iniciarEdicaoPublicacao}
            onExcluir={excluirPublicacao}
          />
        )}

        {secaoAtiva === 'comercios' && (
          <div>
            <CabecalhoSegmentoPortal
              segmentoId="empresas"
              onAnunciar={() => abrirSecao('planos')}
            />
            <SecaoComercios
              comercios={dados.comercios}
              filtroGuiaInicial={filtroGuiaComercial}
              onLimparFiltroGuia={() => setFiltroGuiaComercial(null)}
              avisoSucesso={avisoEmpresas}
              onFecharAvisoSucesso={() => setAvisoEmpresas('')}
              onVoltar={() => aoSelecionarCategoriaHome('inicio')}
              onVerAnuncio={(comercio) => {
                setAutoPlayVideoModal(false);
                setComercioModal(comercio);
              }}
              onVerVideoRubi={(comercio) => {
                setAutoPlayVideoModal(true);
                setComercioModal(comercio);
              }}
              onVerCatalogo={(comercio) => {
                void abrirPaginaCatalogo(comercio, comercio.catalogo);
              }}
              onIrCadastro={() => {
                setCategoriaComercioTravada(false);
                setCategoriaComercioInicial('');
                setAbaInicialCadastro('comercio');
                setAbaCadastroNonce(Date.now());
                abrirSecao('cadastro');
              }}
              onIrPlanos={() => abrirSecao('planos')}
              comercioLogado={tokenUsuario ? comercioLogado : null}
              planoAtivo={meuPlano?.planoAtivo || null}
            />
          </div>
        )}

        {secaoAtiva === 'catalogo_comercio' && (
          <SecaoCatalogoComercio
            comercio={catalogoAlvo?.comercio || null}
            catalogo={catalogoAlvo?.catalogo || []}
            carregando={Boolean(catalogoAlvo?.carregando)}
            erro={catalogoAlvo?.erro || ''}
            onVoltar={() => abrirSecao('comercios')}
          />
        )}

        {secaoAtiva === 'servicos' && (
          <div>
            <CabecalhoSegmentoPortal segmentoId="servicos" />
            <SecaoServicos
              servicos={servicosAprovados}
              onVoltar={() => aoSelecionarCategoriaHome('inicio')}
              onOferecerServico={() => abrirSecao('oferecer_servico')}
              onVerPlanos={() => abrirSecao('planos')}
            />
          </div>
        )}

        {secaoAtiva === 'oferecer_servico' && (
          <SecaoOferecerServico
            key={`${tokenUsuario || 'anon'}-${monetizador ? 'mon' : 'usr'}`}
            tokenUsuario={tokenUsuario}
            ehMonetizador={Boolean(tokenUsuario && monetizador)}
            nomeInicial={contaAtiva?.nome || ''}
            whatsappInicial={contaAtiva?.whatsapp || ''}
            fotoInicial={contaAtiva?.foto}
            categoriaInicial={categoriaServicoInicial}
            codigoIndicadorInicial={codigoRefUrl}
            representanteCodigoInicial={codigoRepUrl}
            onVoltar={() => abrirSecao('servicos')}
            onVerPlanos={() => abrirSecao('planos')}
            onEntrarConta={() => abrirSecao('cadastro_escolha')}
            onEntrarMeuServico={() => abrirSecao('painel_profissional')}
          />
        )}

        {secaoAtiva === 'painel_profissional' && (
          <SecaoPainelProfissional
            tokenProfissional={tokenProfissional}
            onTokenChange={setTokenProfissional}
            onVoltar={() => abrirSecao(tokenProfissional ? 'servicos' : 'cadastro_escolha')}
            onPortalAtualizado={() => {
              void carregarDadosPortal();
            }}
            onIrCadastrarServico={() => abrirSecao('oferecer_servico')}
          />
        )}

        {secaoAtiva === 'empregos' && (
          <div>
            <CabecalhoSegmentoPortal segmentoId="vagas" />
            <SecaoEmpregos
              abaInicial={abaInicialEmpregos}
              vagasEstado={vagasEstado}
              carregandoVagas={carregandoVagas}
              onRecarregarVagas={(forcar) => carregarVagasPortal(Boolean(forcar))}
              tokenCandidato={tokenCandidato}
              onTokenCandidatoChange={setTokenCandidato}
              curriculoSalvo={curriculoSalvo}
              onCurriculoSalvoChange={setCurriculoSalvo}
              onVoltar={() => aoSelecionarCategoriaHome('inicio')}
              onIrCadastroEmpresa={() => abrirSecao('cadastro_escolha')}
            />
          </div>
        )}

        {secaoAtiva === 'eventos' && (
          <SecaoSegmentoEventos
            eventosPortal={dados.eventos || []}
            noticias={noticiasReais?.noticias || []}
            comercios={dados.comercios}
            usuarioLogado={Boolean(usuarioLogado && tokenUsuario)}
            tokenUsuario={tokenUsuario}
            onEventoCriado={(eventosAtualizados) => {
              persistirDadosLocal({ ...dados, eventos: eventosAtualizados });
            }}
            onIrCadastro={() => abrirSecao('cadastro')}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'cupons' && (
          <SecaoSegmentoCupons
            cupons={dados.cupons || []}
            comercios={dados.comercios}
            usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
            usuarioLogadoTipo={usuarioLogado ? contaAtiva?.tipo : undefined}
            planoAtivoEmpresa={meuPlano?.planoAtivo || null}
            tokenUsuario={tokenUsuario}
            onCupomCriado={(cuponsAtualizados) => {
              persistirDadosLocal({ ...dados, cupons: cuponsAtualizados });
            }}
            onIrCadastro={() => abrirSecao('cadastro')}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'especialistas' && (
          <SecaoSegmentoEspecialistas
            servicos={servicosAprovados}
            comercios={dados.comercios}
            especialistas={dados.especialistas || []}
            onQueroSerEspecialista={() => {
              setAbaInicialCadastro('especialista');
              setModoEspecialistaInicial('cadastro');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
            onEntrarEspecialista={() => {
              setAbaInicialCadastro('especialista');
              setModoEspecialistaInicial('login');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'classificados' && (
          <SecaoSegmentoClassificados
            publicacoes={dados.publicacoes}
            comercios={dados.comercios}
            onPostar={() => abrirSecao('anuncio')}
            onVerComercio={(comercio) => setComercioModal(comercio)}
            curtidasIds={curtidasSet}
            amadasIds={amadasSet}
            apoiadasIds={apoiadasSet}
            onCurtir={(id) => alternarReacao(id, 'curtir')}
            onAmei={(id) => alternarReacao(id, 'amei')}
            onApoiar={(id) => alternarReacao(id, 'apoiar')}
            onComentar={enviarComentario}
            onVisualizar={registrarVisualizacao}
            codigoIndicacaoUsuario={usuarioLogado ? contaAtiva?.codigoIndicacao : undefined}
            usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
            usuarioLogadoNome={usuarioLogado ? contaAtiva?.nome : undefined}
            usuarioLogadoFoto={usuarioLogado ? contaAtiva?.foto : undefined}
            onSolicitarLogin={() => abrirSecao('cadastro_escolha')}
            onEditar={iniciarEdicaoPublicacao}
            onExcluir={excluirPublicacao}
          />
        )}

        {secaoAtiva === 'turismo' && (
          <SecaoSegmentoTurismo
            noticias={noticiasReais?.noticias || []}
            comercios={dados.comercios}
            onVerComercio={(comercio) => setComercioModal(comercio)}
            onCadastrarComercio={() => {
              setAbaInicialCadastro('comercio');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
          />
        )}

        {ehSegmentoEmpresaId(secaoAtiva) && (
          <SecaoSegmentoEmpresa
            segmentoId={secaoAtiva}
            comercios={dados.comercios}
            noticias={noticiasReais?.noticias || []}
            onVerComercio={(comercio) => setComercioModal(comercio)}
            onCadastrarEmpresa={(categoriaSegmento) => {
              setCategoriaComercioInicial(categoriaSegmento);
              setCategoriaComercioTravada(true);
              abrirSecao('planos');
            }}
          />
        )}

        {secaoAtiva === 'servicos_publicos' && <SecaoSegmentoServicosPublicos />}

        {secaoAtiva === 'escolas' && (
          <SecaoSegmentoEscolas
            comercios={dados.comercios}
            onVerComercio={(comercio) => setComercioModal(comercio)}
            onCadastrarEscola={() => {
              setAbaInicialCadastro('comercio');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
          />
        )}

        {secaoAtiva === 'orcamentos' && (
          <SecaoSegmentoOrcamentos
            comercios={dados.comercios}
            servicos={servicosAprovados}
            especialistas={dados.especialistas || []}
            onOferecerServico={(categoria) => {
              setCategoriaServicoInicial(categoria || '');
              setAbaInicialCadastro('servicos');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'imoveis' && (
          <SecaoImoveis
            comercios={dados.comercios}
            onVoltar={() => aoSelecionarCategoriaHome('inicio')}
            onAbrirPlanos={() => abrirSecao('planos')}
          />
        )}

        {(secaoAtiva === 'painel_representante' || secaoAtiva === 'seja_representante') && (
          <SecaoPainelRepresentante
            key={repPainelNonce}
            codigoIndicadorInicial={codigoRefUrl}
            representanteCodigoInicial={codigoRepUrl}
            onVoltar={() => abrirSecao('inicio')}
            onSair={sairRepresentante}
            onSessaoChange={setTemSessaoRepresentante}
          />
        )}

        {secaoAtiva === 'criador_local' && (
          <SecaoCriadorLocal
            tokenUsuario={tokenUsuario}
            nomeInicial={contaAtiva?.nome || ''}
            whatsappInicial={contaAtiva?.whatsapp || ''}
            onVoltar={() =>
              abrirSecao(
                usuarioLogado ? (monetizador ? 'monetizar' : 'cadastro') : 'inicio'
              )
            }
            onEntrarConta={() => abrirSecao('cadastro_escolha')}
            onAbrirMeusGanhos={() => abrirSecao('meus_ganhos')}
          />
        )}

        {secaoAtiva === 'meus_ganhos' && (
          <SecaoMeusGanhosCriador
            tokenUsuario={tokenUsuario}
            onVoltar={() =>
              abrirSecao(
                usuarioLogado ? (monetizador ? 'monetizar' : 'cadastro') : 'inicio'
              )
            }
            onAbrirCriadorLocal={() => abrirSecao('criador_local')}
            onEntrarConta={() => abrirSecao('cadastro_escolha')}
          />
        )}

        {secaoAtiva === 'tarefas_pontos' && (
          <SecaoTarefasPontos
            tokenUsuario={tokenUsuario}
            onVoltar={() =>
              abrirSecao(
                usuarioLogado ? (monetizador ? 'monetizar' : 'cadastro') : 'inicio'
              )
            }
            onEntrarConta={() => abrirSecao('cadastro_escolha')}
          />
        )}

        {secaoAtiva === 'colunistas' && (
          <SecaoColunistas
            publicacoes={publicacoesColunistas}
            onVoltar={() => abrirSecao('inicio')}
            onPublicarColunista={publicarColunista}
            curtidasIds={curtidasSet}
            amadasIds={amadasSet}
            apoiadasIds={apoiadasSet}
            onCurtir={(id) => alternarReacao(id, 'curtir')}
            onAmei={(id) => alternarReacao(id, 'amei')}
            onApoiar={(id) => alternarReacao(id, 'apoiar')}
            onComentar={enviarComentario}
            onVisualizar={registrarVisualizacao}
            codigoIndicacaoUsuario={usuarioLogado ? contaAtiva?.codigoIndicacao : undefined}
            usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
            usuarioLogadoNome={usuarioLogado ? contaAtiva?.nome : undefined}
            usuarioLogadoFoto={usuarioLogado ? contaAtiva?.foto : undefined}
            onSolicitarLogin={() => abrirSecao('cadastro_escolha')}
            onEditar={iniciarEdicaoPublicacao}
            onExcluir={excluirPublicacao}
          />
        )}

        {secaoAtiva === 'voz_do_povo' && (
          <SecaoVozDoPovo
            publicacoes={publicacoesVozDoPovo}
            onVoltar={() => aoSelecionarCategoriaHome('inicio')}
            onPublicarVoz={publicarVoz}
            curtidasIds={curtidasSet}
            amadasIds={amadasSet}
            apoiadasIds={apoiadasSet}
            onCurtir={(id) => alternarReacao(id, 'curtir')}
            onAmei={(id) => alternarReacao(id, 'amei')}
            onApoiar={(id) => alternarReacao(id, 'apoiar')}
            onComentar={enviarComentario}
            onVisualizar={registrarVisualizacao}
            codigoIndicacaoUsuario={usuarioLogado ? contaAtiva?.codigoIndicacao : undefined}
            usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
            usuarioLogadoNome={usuarioLogado ? contaAtiva?.nome : undefined}
            usuarioLogadoFoto={usuarioLogado ? contaAtiva?.foto : undefined}
            onSolicitarLogin={() => abrirSecao('cadastro_escolha')}
            onEditar={iniciarEdicaoPublicacao}
            onExcluir={excluirPublicacao}
          />
        )}

        {secaoAtiva === 'monetizar' && (
          <SecaoMonetizar
            monetizador={tokenUsuario ? monetizador : null}
            topGanhadores={topGanhadores}
            codigoIndicadorInicial={codigoRefUrl}
            representanteCodigoInicial={codigoRepUrl}
            onVoltar={() => abrirSecao('inicio')}
            onCadastrar={cadastrarMonetizador}
            onLogin={entrarUsuario}
            onIrPostar={() => abrirSecao('anuncio')}
            onIrComentar={() => abrirSecao('inicio')}
            onAbrirMeuSaldo={() => abrirSecao('meu_saldo')}
            onEditarCadastro={() => abrirSecao('editar_cadastro')}
            onOferecerServico={() => abrirSecao('oferecer_servico')}
            onCriadorLocal={() => abrirSecao('criador_local')}
            onMeusGanhos={() => abrirSecao('meus_ganhos')}
            onTarefasPontos={() => abrirSecao('tarefas_pontos')}
            mensagemSucessoConta={mensagemSucessoConta}
            onSairConta={sairContaVoltarInicio}
            tokenUsuario={tokenUsuario}
            chavePublicacoes={chavePublicacoes}
            onEditarPublicacao={iniciarEdicaoPublicacao}
            onExcluirPublicacao={excluirPublicacao}
            onPortalAtualizado={() => {
              void carregarDadosPortal();
            }}
            onAbrirAnunciarCarrossel={() => {
              if (!usuarioLogado || !tokenUsuario) {
                irParaCadastroMonetizador();
                return;
              }
              setModalAnuncioCarrossel({ aberto: true, produto: null, renovar: false });
            }}
            onContinuarPagamentoAnuncio={(produto) => {
              setModalAnuncioCarrossel({ aberto: true, produto, renovar: false });
            }}
            onRenovarAnuncio={(produto) => {
              setModalAnuncioCarrossel({ aberto: true, produto, renovar: true });
            }}
            refreshMeusAnunciosNonce={refreshMeusAnunciosNonce}
            meuPlano={meuPlano}
            onAbrirCatalogo={(idOuNome, itens) => {
              void abrirPaginaCatalogo(idOuNome, itens);
            }}
            onAbrirRubiAba={(aba) => {
              setAbaInicialRubiModal({ aba, nonce: Date.now() });
              abrirSecao('planos');
            }}
            onVideoRubiPublicado={(payload) => {
              void removerRascunhoVideoPorIdentificadores(
                [
                  contaAtiva?.id,
                  meuPlano?.pedidoAtual?.comercioId,
                  meuPlano?.pedidoAtual?.id,
                  payload.videoGerado.pedidoPlanoId,
                  payload.videoGerado.whatsapp,
                  contaAtiva?.whatsapp,
                  payload.videoGerado.comercioNome,
                  contaAtiva?.nome,
                ],
                payload.videoGerado.id
              );
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: (prev.rascunhosVideos || []).filter(
                        (v) => v.id !== payload.videoGerado.id
                      ),
                    }
                  : {
                      planoAtivo: 'rubi',
                      pedidoAtual: null,
                      catalogo: [],
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: [],
                    }
              );
              const atualizado: PortalData = {
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes: [
                  payload.publicacao,
                  ...dados.publicacoes.filter((p) => p.id !== payload.publicacao.id),
                ],
                tempoReal: payload.tempoReal || dados.tempoReal,
                tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
              };
              persistirDadosLocal(atualizado);
              setChavePublicacoes((n) => n + 1);
            }}
            onVideoRubiExcluido={(payload) => {
              if (payload.videoId) {
                void removerRascunhoVideoPorIdentificadores(
                  [
                    contaAtiva?.id,
                    meuPlano?.pedidoAtual?.comercioId,
                    meuPlano?.pedidoAtual?.id,
                    contaAtiva?.whatsapp,
                    contaAtiva?.nome,
                  ],
                  payload.videoId
                );
              }
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado:
                        !payload.videoId || prev.videoGerado?.id === payload.videoId
                          ? null
                          : prev.videoGerado,
                      rascunhosVideos: payload.videoId
                        ? (prev.rascunhosVideos || []).filter((v) => v.id !== payload.videoId)
                        : [],
                    }
                  : prev
              );
              const removidas = new Set(payload.publicacoesRemovidas || []);
              persistirDadosLocal({
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes:
                  removidas.size > 0
                    ? dados.publicacoes.filter((p) => !removidas.has(p.id))
                    : dados.publicacoes,
              });
              setChavePublicacoes((n) => n + 1);
            }}
          />
        )}

        {secaoAtiva === 'meu_saldo' && (
          <SecaoMeuSaldo
            monetizador={usuarioLogado ? contaAtiva : null}
            temSessaoAtiva={usuarioLogado}
            onVoltar={() => abrirSecao('inicio')}
            onIndicarAgora={() => abrirSecao('monetizar')}
            onIrEntrar={() => abrirSecao('cadastro_escolha')}
            onSacarPix={sacarViaPix}
            onSairConta={sairContaVoltarInicio}
          />
        )}

        {secaoAtiva === 'planos' && (
          <SecaoPlanos
            key={contaAtiva?.id || 'anon'}
            planosConfig={dados.planosConfig}
            comercios={dados.comercios}
            tokenUsuario={tokenUsuario}
            contaAtiva={contaAtiva}
            ehComercioLogado={Boolean(tokenUsuario && comercioLogado)}
            meuPlano={meuPlano}
            representanteCodigo={codigoRepUrl}
            codigoIndicadorInicial={codigoRefUrl}
            categoriaInicial={categoriaComercioInicial}
            categoriaTravada={categoriaComercioTravada}
            abaInicialRubi={abaInicialRubiModal}
            abrirCadastroInicial={abrirCadastroPlanoModal}
            onCadastroInicialConsumido={() => setAbrirCadastroPlanoModal(null)}
            onVoltar={() => abrirSecao('inicio')}
            onIrEntrar={() => abrirSecao('cadastro_escolha')}
            onMeuPlanoAtualizado={(status) => setMeuPlano(status)}
            onLogin={entrarUsuario}
            onSalvarComercio={salvarComercio}
            onPedidoCriado={() => {
              void carregarMeuPlano();
            }}
            onAnuncioPublicado={(payload) => {
              const atualizado: PortalData = {
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes: [
                  payload.publicacao,
                  ...dados.publicacoes.filter((p) => p.id !== payload.publicacao.id),
                ],
                tempoReal: payload.tempoReal || dados.tempoReal,
                tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
              };
              persistirDadosLocal(atualizado);
              setChavePublicacoes((n) => n + 1);
              setAvisoEmpresas(
                `Anúncio de ${payload.publicacao.autorNome} publicado no Portal com sucesso!`
              );
            }}
            onVideoRubiSalvo={(payload) => {
              const videoRascunho = {
                ...payload.videoGerado,
                rascunho: !payload.videoGerado.publicacaoId,
              };
              void salvarRascunhoVideoEmIdentificadores(
                [
                  contaAtiva?.id,
                  meuPlano?.pedidoAtual?.comercioId,
                  meuPlano?.pedidoAtual?.id,
                  videoRascunho.pedidoPlanoId,
                  videoRascunho.whatsapp,
                  contaAtiva?.whatsapp,
                  videoRascunho.comercioNome,
                  contaAtiva?.nome,
                ],
                videoRascunho
              );
              setMeuPlano((prev) => {
                const atuais = prev?.rascunhosVideos || [];
                const novosRascunhos = [
                  videoRascunho,
                  ...atuais.filter((v) => v.id !== videoRascunho.id),
                ].slice(0, 12);
                if (!prev) {
                  return {
                    planoAtivo: 'rubi',
                    pedidoAtual: null,
                    catalogo: [],
                    videoGerado: videoRascunho,
                    rascunhosVideos: novosRascunhos,
                  };
                }
                return {
                  ...prev,
                  videoGerado: prev.videoGerado?.publicacaoId
                    ? prev.videoGerado
                    : videoRascunho,
                  rascunhosVideos: novosRascunhos,
                };
              });
              // Não publica rascunho em dados.comercios[].videoRubi até clicar em Publicar no Portal
              if (payload.videoGerado.publicacaoId) {
                const listaBase = Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios;
                const digVid = (payload.videoGerado.whatsapp || '').replace(/\D/g, '');
                const nomeVid = (payload.videoGerado.comercioNome || '').trim().toLowerCase();
                const comerciosAtualizados = listaBase.map((c) => {
                  const digC = (c.whatsapp || '').replace(/\D/g, '');
                  const bate =
                    (contaAtiva?.id && c.id === contaAtiva.id) ||
                    (digVid.length >= 8 && digC === digVid) ||
                    (nomeVid && c.nome.trim().toLowerCase() === nomeVid);
                  if (!bate) return c;
                  if (c.videoRubi?.id === payload.videoGerado.id && c.videoRubi?.streamUrl) {
                    return c;
                  }
                  return { ...c, videoRubi: payload.videoGerado };
                });
                persistirDadosLocal({ ...dados, comercios: comerciosAtualizados });
              }
            }}
            onVideoRubiPublicado={(payload) => {
              void removerRascunhoVideoPorIdentificadores(
                [
                  contaAtiva?.id,
                  meuPlano?.pedidoAtual?.comercioId,
                  meuPlano?.pedidoAtual?.id,
                  payload.videoGerado.pedidoPlanoId,
                  payload.videoGerado.whatsapp,
                  contaAtiva?.whatsapp,
                  payload.videoGerado.comercioNome,
                  contaAtiva?.nome,
                ],
                payload.videoGerado.id
              );
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: (prev.rascunhosVideos || []).filter(
                        (v) => v.id !== payload.videoGerado.id
                      ),
                    }
                  : {
                      planoAtivo: 'rubi',
                      pedidoAtual: null,
                      catalogo: [],
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: [],
                    }
              );
              const atualizado: PortalData = {
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes: [
                  payload.publicacao,
                  ...dados.publicacoes.filter((p) => p.id !== payload.publicacao.id),
                ],
                tempoReal: payload.tempoReal || dados.tempoReal,
                tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
              };
              persistirDadosLocal(atualizado);
              setChavePublicacoes((n) => n + 1);
              setAvisoEmpresas(
                `Vídeo Rubi de ${payload.publicacao.autorNome} publicado no Portal com sucesso!`
              );
            }}
            onVideoRubiExcluido={(payload) => {
              if (payload.videoId) {
                void removerRascunhoVideoPorIdentificadores(
                  [
                    contaAtiva?.id,
                    meuPlano?.pedidoAtual?.comercioId,
                    meuPlano?.pedidoAtual?.id,
                    contaAtiva?.whatsapp,
                    contaAtiva?.nome,
                  ],
                  payload.videoId
                );
              }
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado:
                        !payload.videoId || prev.videoGerado?.id === payload.videoId
                          ? null
                          : prev.videoGerado,
                      rascunhosVideos: payload.videoId
                        ? (prev.rascunhosVideos || []).filter((v) => v.id !== payload.videoId)
                        : [],
                    }
                  : prev
              );
              const removidas = new Set(payload.publicacoesRemovidas || []);
              persistirDadosLocal({
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes:
                  removidas.size > 0
                    ? dados.publicacoes.filter((p) => !removidas.has(p.id))
                    : dados.publicacoes,
              });
              setChavePublicacoes((n) => n + 1);
            }}
            onCatalogoPublicado={(payload) => {
              setMeuPlano((prev) =>
                prev
                  ? { ...prev, catalogo: payload.catalogo }
                  : {
                      planoAtivo: 'rubi',
                      pedidoAtual: null,
                      catalogo: payload.catalogo,
                    }
              );
              if (Array.isArray(payload.comercios)) {
                persistirDadosLocal({ ...dados, comercios: payload.comercios });
              }
            }}
            onAbrirCatalogo={(idOuNome, itens) => {
              void abrirPaginaCatalogo(idOuNome, itens);
            }}
            onIrEmpresas={() => {
              setCategoriaFaixaAtiva('empresas');
              abrirSecao('comercios');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onIrCriarAnuncio={(rascunho) => {
              setRascunhoAnuncioIA(rascunho || null);
              abrirSecao('anuncio');
            }}
          />
        )}

        {secaoAtiva === 'cadastro_escolha' && (
          <SecaoCadastroEscolha
            onVoltar={() => abrirSecao('inicio')}
            onEscolherMonetizar={() => abrirSecao('monetizar')}
            onEscolherComercio={() => abrirSecao('planos')}
            onEscolherProfissional={() => abrirSecao('painel_profissional')}
          />
        )}

        {secaoAtiva === 'cadastro' && (
          <TelaCadastro
            key={tokenUsuario && comercioLogado ? comercioLogado.id : 'anon-comercio'}
            onVoltar={() => abrirSecao('inicio')}
            onSalvarComercio={salvarComercio}
            onCadastrarMonetizador={cadastrarMonetizador}
            codigoIndicadorInicial={codigoRefUrl}
            onIrMonetizar={() => abrirSecao('monetizar')}
            onLogin={entrarUsuario}
            comercioLogado={tokenUsuario ? comercioLogado : null}
            representanteCodigoInicial={codigoRepUrl}
            onAbrirMeuSaldo={() => abrirSecao('meu_saldo')}
            onEditarCadastro={() => abrirSecao('editar_cadastro')}
            onOferecerServico={() => abrirSecao('oferecer_servico')}
            onCriadorLocal={() => abrirSecao('criador_local')}
            onMeusGanhos={() => abrirSecao('meus_ganhos')}
            onTarefasPontos={() => abrirSecao('tarefas_pontos')}
            mensagemSucessoConta={mensagemSucessoConta}
            onSairConta={sairContaVoltarInicio}
            tokenUsuario={tokenUsuario}
            chavePublicacoes={chavePublicacoes}
            onEditarPublicacao={iniciarEdicaoPublicacao}
            onExcluirPublicacao={excluirPublicacao}
            onPortalAtualizado={() => {
              void carregarDadosPortal();
            }}
            onIrPostar={() => abrirSecao('anuncio')}
            meuPlano={meuPlano}
            verificandoPlano={verificandoMeuPlano}
            abaInicialCuponsAchados={abaInicialCuponsAchados}
            abaInicialCadastro={abaInicialCadastro}
            abaCadastroNonce={abaCadastroNonce}
            categoriaServicoInicial={categoriaServicoInicial}
            categoriaComercioInicial={categoriaComercioInicial}
            categoriaComercioTravada={categoriaComercioTravada}
            modoEspecialistaInicial={modoEspecialistaInicial}
            onIrCriarAnuncio={() => abrirSecao('anuncio')}
            onPedidoCriado={() => {
              void carregarMeuPlano();
            }}
            onAbrirPlanos={(planoEscolhido, renovar) => {
              if (planoEscolhido === 'ouro' || planoEscolhido === 'rubi') {
                setAbrirCadastroPlanoModal({
                  nonce: Date.now(),
                  planoId: planoEscolhido,
                  forma: 'pix',
                  renovar: Boolean(renovar),
                });
              }
              abrirSecao('planos');
            }}
            onAbrirCatalogo={(idOuNome, itens) => {
              void abrirPaginaCatalogo(idOuNome, itens);
            }}
            onAbrirRubiAba={(aba) => {
              setAbaInicialRubiModal({ aba, nonce: Date.now() });
              abrirSecao('planos');
            }}
            onVideoRubiPublicado={(payload) => {
              void removerRascunhoVideoPorIdentificadores(
                [
                  contaAtiva?.id,
                  meuPlano?.pedidoAtual?.comercioId,
                  meuPlano?.pedidoAtual?.id,
                  payload.videoGerado.pedidoPlanoId,
                  payload.videoGerado.whatsapp,
                  contaAtiva?.whatsapp,
                  payload.videoGerado.comercioNome,
                  contaAtiva?.nome,
                ],
                payload.videoGerado.id
              );
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: (prev.rascunhosVideos || []).filter(
                        (v) => v.id !== payload.videoGerado.id
                      ),
                    }
                  : {
                      planoAtivo: 'rubi',
                      pedidoAtual: null,
                      catalogo: [],
                      videoGerado: payload.videoGerado,
                      rascunhosVideos: [],
                    }
              );
              const atualizado: PortalData = {
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes: [
                  payload.publicacao,
                  ...dados.publicacoes.filter((p) => p.id !== payload.publicacao.id),
                ],
                tempoReal: payload.tempoReal || dados.tempoReal,
                tempoRealIA: payload.tempoRealIA || dados.tempoRealIA,
              };
              persistirDadosLocal(atualizado);
              setChavePublicacoes((n) => n + 1);
            }}
            onVideoRubiExcluido={(payload) => {
              if (payload.videoId) {
                void removerRascunhoVideoPorIdentificadores(
                  [
                    contaAtiva?.id,
                    meuPlano?.pedidoAtual?.comercioId,
                    meuPlano?.pedidoAtual?.id,
                    contaAtiva?.whatsapp,
                    contaAtiva?.nome,
                  ],
                  payload.videoId
                );
              }
              setMeuPlano((prev) =>
                prev
                  ? {
                      ...prev,
                      videoGerado:
                        !payload.videoId || prev.videoGerado?.id === payload.videoId
                          ? null
                          : prev.videoGerado,
                      rascunhosVideos: payload.videoId
                        ? (prev.rascunhosVideos || []).filter((v) => v.id !== payload.videoId)
                        : [],
                    }
                  : prev
              );
              const removidas = new Set(payload.publicacoesRemovidas || []);
              persistirDadosLocal({
                ...dados,
                comercios: Array.isArray(payload.comercios)
                  ? payload.comercios
                  : dados.comercios,
                publicacoes:
                  removidas.size > 0
                    ? dados.publicacoes.filter((p) => !removidas.has(p.id))
                    : dados.publicacoes,
              });
              setChavePublicacoes((n) => n + 1);
            }}
          />
        )}

        {secaoAtiva === 'editar_cadastro' && usuarioLogado && contaAtiva && (
          <SecaoEditarCadastro
            usuario={contaAtiva}
            comercio={dados.comercios.find((c) => c.id === contaAtiva.id) || null}
            onVoltar={() => {
              if (origemEditarPerfil === 'perfil_pessoa') {
                setPerfilPessoaAlvo(contaAtiva.id);
                setOrigemEditarPerfil(null);
                abrirSecao('perfil_pessoa');
              } else {
                abrirSecao(monetizador ? 'monetizar' : 'cadastro');
              }
            }}
            onSalvar={editarCadastroUsuario}
          />
        )}

        {secaoAtiva === 'adm' && (
          <SecaoAdm
            key={tokenAdm ? 'adm-logado' : 'adm-deslogado'}
            tokenAdm={tokenAdm}
            onTokenChange={setTokenAdm}
            onVoltar={() => abrirSecao('inicio')}
            onSairAdm={sairAdm}
            abaInicial={abaInicialAdm}
            onPortalAtualizado={() => {
              void carregarDadosPortal();
              void carregarMeuPlano();
            }}
            onCadastrosZerados={() => {
              sairConta();
              setTokenProfissional('');
              try {
                localStorage.removeItem(CHAVE_CACHE_PORTAL);
                localStorage.removeItem(CHAVE_SORTEIO_PARTICIPACAO);
                localStorage.removeItem(CHAVE_MONETIZADOR);
                localStorage.removeItem('portal_indaiatuba_rep_token_v1');
              } catch {
                // ignora
              }
              setTemSessaoRepresentante(false);
              setRepPainelNonce((n) => n + 1);
              setDados(structuredClone(DADOS_INICIAIS));
              setTopGanhadores([]);
              setParticipandoSorteio(false);
              setChavePublicacoes((n) => n + 1);
              void carregarDadosPortal();
            }}
          />
        )}

        {secaoAtiva === 'anuncio' &&
          (usuarioLogado && contaAtiva ? (
            <TelaAnuncio
              key={publicacaoEditando?.id || 'nova-publicacao'}
              usuarioLogado={contaAtiva}
              comercios={dados.comercios}
              publicacaoEditando={publicacaoEditando}
              rascunhoInicial={rascunhoAnuncioIA}
              planoAtivo={meuPlano?.planoAtivo || null}
              verificandoPlano={verificandoMeuPlano}
              pedidoPlanoStatus={meuPlano?.pedidoAtual?.status || null}
              catalogoInicial={meuPlano?.catalogo || []}
              tokenUsuario={tokenUsuario}
              onCatalogoSalvo={(itens: CatalogoItem[]) => {
                setMeuPlano((prev) => (prev ? { ...prev, catalogo: itens } : prev));
              }}
              onIrPlanos={() => {
                if (!comercioLogado) {
                  setAbrirCadastroPlanoModal({
                    nonce: Date.now(),
                    planoId: 'ouro',
                    forma: 'pix',
                  });
                }
                abrirSecao('planos');
              }}
              onIrEntrarComercio={() => abrirSecao('cadastro')}
              onVoltar={() => {
                setPublicacaoEditando(null);
                setRascunhoAnuncioIA(null);
                abrirSecao('inicio');
              }}
              onPublicarAnuncio={publicarAnuncio}
              onSalvarEdicao={salvarEdicaoPublicacao}
            />
          ) : (
            <SecaoCadastroEscolha
              onVoltar={() => abrirSecao('inicio')}
              onEscolherMonetizar={() => abrirSecao('monetizar')}
              onEscolherComercio={() => abrirSecao('planos')}
              onEscolherProfissional={() => abrirSecao('painel_profissional')}
            />
          ))}

        {secaoAtiva === 'feed' && (
          <SecaoFeedCidade
            publicacoes={dados.publicacoes}
            comercios={dados.comercios}
            curtidasUsuarioIds={reacoes.curtidas}
            usuarioLogado={usuarioLogado}
            tokenUsuario={tokenUsuario}
            contaAtiva={contaAtiva}
            onIrCadastroMonetizador={irParaCadastroMonetizador}
            onAbrirMinhaConta={() =>
              abrirSecao(monetizador ? 'monetizar' : 'cadastro')
            }
            onAbrirAnunciarCarrossel={() => {
              if (!usuarioLogado || !tokenUsuario) {
                irParaCadastroMonetizador();
                return;
              }
              setModalAnuncioCarrossel({ aberto: true, produto: null, renovar: false });
            }}
            onAbrirPerfilPessoa={abrirPerfilPessoa}
            onVerEmpresa={(comercio) => setComercioModal(comercio)}
            onAlternarCurtida={(pubId) => {
              void alternarReacao(pubId, 'curtir');
            }}
            onEnviarComentario={enviarComentario}
            onEditarComentario={editarComentario}
            onExcluirComentario={excluirComentario}
            onCompartilharPublicacao={compartilharPublicacaoComPontos}
            onRegistrarVisualizacao={registrarVisualizacao}
            onAbrirDenuncia={(alvo) => setDenunciaAlvo(alvo)}
            onPublicacaoCriada={(payload) => {
              if (payload.publicacao) {
                persistirDadosLocal({
                  ...dados,
                  publicacoes: [
                    payload.publicacao,
                    ...dados.publicacoes.filter((p) => p.id !== payload.publicacao!.id),
                  ],
                });
              }
              if (payload.monetizador) setMonetizador(payload.monetizador);
              else if (payload.contaSaldo) setComercioLogado(payload.contaSaldo);
            }}
            onExcluirMinhaPublicacao={excluirPublicacao}
            ehAdm={Boolean(tokenAdm)}
            onEditarMinhaPublicacao={salvarEdicaoFeedInline}
            onExcluirAdmPublicacao={excluirPublicacaoAdm}
            abrirComposerNonce={abrirComposerFeedNonce}
          />
        )}

        {secaoAtiva === 'perfil_pessoa' && (
          <SecaoPerfilPessoa
            identificador={perfilPessoaAlvo}
            usuarioLogado={usuarioLogado}
            tokenUsuario={tokenUsuario}
            tokenAdm={tokenAdm}
            contaAtiva={contaAtiva}
            curtidasUsuarioIds={reacoes.curtidas}
            onVoltar={() => abrirSecao('feed')}
            onIrCadastroMonetizador={irParaCadastroMonetizador}
            onAbrirAnunciarCarrossel={() => {
              if (!usuarioLogado || !tokenUsuario) {
                irParaCadastroMonetizador();
                return;
              }
              setModalAnuncioCarrossel({ aberto: true, produto: null, renovar: false });
            }}
            onContinuarPagamentoAnuncio={(produto) => {
              setModalAnuncioCarrossel({ aberto: true, produto, renovar: false });
            }}
            onRenovarAnuncio={(produto) => {
              setModalAnuncioCarrossel({ aberto: true, produto, renovar: true });
            }}
            onPortalAtualizado={() => {
              void carregarDadosPortal();
            }}
            refreshMeusAnunciosNonce={refreshMeusAnunciosNonce}
            onAbrirPerfilPessoa={abrirPerfilPessoa}
            onAlternarCurtida={(pubId) => {
              void alternarReacao(pubId, 'curtir');
            }}
            onEnviarComentario={enviarComentario}
            onEditarComentario={editarComentario}
            onExcluirComentario={excluirComentario}
            onCompartilharPublicacao={compartilharPublicacaoComPontos}
            onRegistrarVisualizacao={registrarVisualizacao}
            onAbrirDenuncia={(alvo) => setDenunciaAlvo(alvo)}
            onExcluirMinhaPublicacao={excluirPublicacao}
            ehAdm={Boolean(tokenAdm)}
            onEditarMinhaPublicacao={salvarEdicaoFeedInline}
            onExcluirAdmPublicacao={excluirPublicacaoAdm}
            onAtualizarFotoPerfil={atualizarFotoPerfilRapido}
            temComercioOuroOuRubi={minhaEmpresaOuroOuRubi}
            onEditarPerfil={() => {
              setOrigemEditarPerfil('perfil_pessoa');
              abrirSecao('editar_cadastro');
            }}
            onAbrirMinhaEmpresa={() => {
              setAbaInicialCadastro('comercio');
              setAbaCadastroNonce(Date.now());
              abrirSecao('cadastro');
            }}
            onAbrirMeuSaldo={() => abrirSecao('meu_saldo')}
            onSairConta={sairConta}
          />
        )}
      </main>

      {/* RODAPÉ DA PÁGINA */}
      <footer className="bg-[#0B3D24] border-t-2 border-[#FACC15]/45 py-8 pb-28 sm:pb-24 px-4 text-center text-white">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <IndaNewsLogo tamanho="md" comFundo={false} />
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#FACC15]">
              {MARCA_SUBTITULO}
            </p>
            <p className="text-sm text-white/90 font-medium max-w-md">
              {MARCA_SLOGAN}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://www.instagram.com/portal.indaianews"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram do INDAIÁ NEWS"
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent('Olá! Estou no INDAIÁ NEWS — Portal de Indaiatuba.')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp do INDAIÁ NEWS"
              className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/50 text-white flex items-center justify-center transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <a
              href="https://www.facebook.com/indaianews/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook do INDAIÁ NEWS"
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors"
            >
              <Share2 className="w-5 h-5" />
            </a>
            <button
              type="button"
              onClick={() => setModalFooter('fale_conosco')}
              className="min-h-[40px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Fale conosco</span>
            </button>
          </div>

          <div className="pt-3 border-t border-white/15 w-full max-w-2xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-emerald-100/90">
            <p className="font-semibold">
              © 2026 INDAIÁ NEWS — Portal de Indaiatuba. Todos os direitos reservados.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 font-bold">
              <button
                type="button"
                onClick={() => setModalFooter('termos')}
                className="hover:text-[#FACC15] underline underline-offset-4 cursor-pointer"
              >
                Termos de Uso
              </button>
              <button
                type="button"
                onClick={() => setModalFooter('privacidade')}
                className="hover:text-[#FACC15] underline underline-offset-4 cursor-pointer"
              >
                Privacidade
              </button>
              <button
                type="button"
                onClick={() => setModalFooter('cookies')}
                className="hover:text-[#FACC15] underline underline-offset-4 cursor-pointer"
              >
                Cookies
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* RODAPÉ FIXO: somente Início, Feed e Lupa */}
      <nav
        aria-label="Navegação principal do rodapé"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.1)] pb-safe"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-3 items-center h-16 px-2">
          <button
            type="button"
            onClick={() => aoSelecionarCategoriaHome('inicio')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'inicio'
                ? 'text-[#DC2626]'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Home className="w-6 h-6 shrink-0" />
            <span
              className={`text-xs leading-tight whitespace-nowrap ${
                secaoAtiva === 'inicio' ? 'font-black underline underline-offset-4' : 'font-bold'
              }`}
            >
              Início
            </span>
          </button>

          <button
            type="button"
            onClick={() => abrirSecao('feed')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'feed' || secaoAtiva === 'perfil_pessoa' || secaoAtiva === 'editar_cadastro'
                ? 'text-[#059669]'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Flame className="w-6 h-6 shrink-0" />
            <span
              className={`text-xs leading-tight whitespace-nowrap ${
                secaoAtiva === 'feed' || secaoAtiva === 'perfil_pessoa' || secaoAtiva === 'editar_cadastro'
                  ? 'font-black underline underline-offset-4'
                  : 'font-bold'
              }`}
            >
              Feed
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTermoLupaInicial('');
              setLupaAberta(true);
            }}
            aria-label="Abrir busca paga"
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              lupaAberta
                ? 'text-[#0B3D24]'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Search className="w-6 h-6 shrink-0 stroke-[2.5]" />
            <span
              className={`text-xs leading-tight whitespace-nowrap ${
                lupaAberta ? 'font-black underline underline-offset-4' : 'font-bold'
              }`}
            >
              Lupa
            </span>
          </button>
        </div>
      </nav>

      {/* Personagem flutuante fixo do Dinho em todas as páginas */}
      <DinhoChat
        comercios={dados.comercios}
        servicos={servicosAprovados}
        planosConfig={dados.planosConfig}
        cupomConfig={dados.cupomConfig || null}
        noticiasReais={(noticiasReais?.noticias || []).map((n) => ({
          id: n.id,
          titulo: n.titulo,
          categoria: n.categoria,
          fonteNome: n.fonteNome,
        }))}
        vagasReais={vagasEstado?.vagas || []}
        onVerAnuncio={(comercio) => setComercioModal(comercio)}
        onIrCupomDoDia={irParaCupomDoDia}
        onExecutarAcao={(tipo) => {
          switch (tipo) {
            case 'abrir_inicio':
              aoSelecionarCategoriaHome('inicio');
              break;
            case 'abrir_planos':
              abrirSecao('planos');
              break;
            case 'cadastrar_comercio':
              setAbrirCadastroPlanoModal({
                nonce: Date.now(),
                planoId: 'ouro',
                forma: 'pix',
              });
              abrirSecao('planos');
              break;
            case 'cadastrar_servico':
              abrirSecao('oferecer_servico');
              break;
            case 'abrir_servicos':
              abrirSecao('servicos');
              break;
            case 'abrir_painel_profissional':
              abrirSecao('painel_profissional');
              break;
            case 'abrir_monetizar':
              abrirSecao('monetizar');
              break;
            case 'abrir_meu_saldo':
              abrirSecao('meu_saldo');
              break;
            case 'abrir_representante':
              abrirSecao('painel_representante');
              break;
            case 'abrir_empresas':
              abrirSecao('comercios');
              break;
            case 'abrir_noticias':
              abrirSecao('acontecendo_agora');
              break;
            case 'abrir_voz_do_povo':
              aoSelecionarCategoriaHome('voz_do_povo');
              break;
            case 'abrir_classificados':
              aoSelecionarCategoriaHome('classificados');
              break;
            case 'abrir_vagas':
              setAbaInicialEmpregos('vagas');
              setCategoriaFaixaAtiva('vagas');
              abrirSecao('empregos');
              break;
            case 'criar_curriculo':
              setAbaInicialEmpregos('curriculo');
              setCategoriaFaixaAtiva('vagas');
              abrirSecao('empregos');
              break;
            case 'abrir_turismo':
              aoSelecionarCategoriaHome('turismo');
              break;
            case 'abrir_conta':
              abrirSecao(
                tokenUsuario
                  ? monetizador
                    ? 'monetizar'
                    : 'cadastro'
                  : tokenProfissional
                    ? 'painel_profissional'
                    : 'cadastro_escolha'
              );
              break;
            case 'abrir_cupom':
              irParaCupomDoDia();
              break;
          }
        }}
      />

      {/* Modal Ver Destaque (postagem completa + Voltar para a mesma posição dos Destaques) */}
      <ModalDestaquePostagem
        item={destaqueAberto?.item || null}
        onVoltar={() => {
          const scrollPos = destaqueAberto?.scrollY ?? 0;
          setDestaqueAberto(null);
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: scrollPos, behavior: 'auto' });
          });
        }}
        onVerEmpresa={(comercio) => {
          setDestaqueAberto(null);
          setComercioModal(comercio);
        }}
      />

      {/* Modal Ver Anúncio */}
      <ModalAnuncio
        comercio={comercioModal}
        autoPlayVideo={autoPlayVideoModal}
        onFechar={() => {
          setAutoPlayVideoModal(false);
          setComercioModal(null);
        }}
        onVerCatalogo={(comercio) => {
          void abrirPaginaCatalogo(comercio, comercio.catalogo);
        }}
      />

      {/* Modais Fale Conosco, Termos, Privacidade e Cookies do rodapé */}
      <ModaisInstitucionaisFooter
        tipo={modalFooter}
        onFechar={() => setModalFooter(null)}
      />

      {/* Modal Denunciar publicação ou comentário */}
      <ModalDenunciaSocial
        alvo={denunciaAlvo}
        tokenUsuario={tokenUsuario}
        onFechar={() => setDenunciaAlvo(null)}
      />

      {/* Modal Anunciar Produto Pago no Carrossel do Topo */}
      <ModalAnuncioCarrossel
        aberto={modalAnuncioCarrossel.aberto}
        usuarioLogado={usuarioLogado}
        tokenUsuario={tokenUsuario}
        contaAtiva={contaAtiva}
        produtoInicial={modalAnuncioCarrossel.produto || null}
        modoRenovar={Boolean(modalAnuncioCarrossel.renovar)}
        onFechar={() => setModalAnuncioCarrossel({ aberto: false })}
        onIrCadastroMonetizador={() => {
          setModalAnuncioCarrossel({ aberto: false });
          irParaCadastroMonetizador();
        }}
        onSucessoAtualizar={() => {
          setRefreshMeusAnunciosNonce((n) => n + 1);
          void carregarDadosPortal();
        }}
      />

      {/* Modal Lupa — Busca paga de empresas, produtos no carrossel, serviços e segmentos */}
      <ModalBuscaLupa
        aberto={lupaAberta}
        termoInicial={termoLupaInicial}
        comerciosPagos={comerciosPagos}
        produtosMoradores={dados.produtosVender || []}
        achadosPagos={achadosPagos}
        servicosPagos={servicosAprovados}
        onFechar={() => setLupaAberta(false)}
        onAbrirSegmento={(segId) => aoSelecionarCategoriaHome(segId)}
        onVerComercio={(comercio) => setComercioModal(comercio)}
        onVerProdutoCarrossel={(prod) => {
          setDestaqueAberto({
            item: {
              chave: `morador-${prod.id}`,
              plano: 'morador',
              tipo: 'Anúncio',
              nomeEmpresa: prod.autorNome || 'Morador de Indaiatuba',
              titulo: prod.titulo,
              texto:
                prod.descricao ||
                `${prod.categoria} · ${prod.preco} · ${prod.bairro} · Indaiatuba.`,
              imagemUrl: prod.foto,
              dataIso: prod.criadoEm,
              timestamp: Date.parse(prod.criadoEm) || Date.now(),
              produtoMorador: prod,
            },
            scrollY: window.scrollY,
          });
        }}
      />

      {/* Tela cheia colorida de transição (1 segundo) ao trocar de segmento */}
      <TelaTransicaoSegmento segmentoId={segmentoTransicao} />
    </div>
  );
}
