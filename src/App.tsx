import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Crown,
  Gem,
  Handshake,
  Home,
  LogOut,
  Megaphone,
  Menu,
  Store,
  Tv,
  User,
  Users,
  Wallet,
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
import { SecaoEditarCadastro } from './components/SecaoEditarCadastro';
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
  CupomDoDiaCard,
  SorteioRelampagoCard,
} from './components/SecoesAtracao';
import {
  BannerPlanosCarrossel,
  CarrosselComerciosHome,
  FaixaCategoriasHome,
  SecaoNoticiasHome,
  type AcaoCategoriaHome,
} from './components/SecoesHomeNova';
import {
  CarrosselDestaquesHome,
  type ItemDestaqueHome,
} from './components/CarrosselDestaquesHome';
import { ModalDestaquePostagem } from './components/ModalDestaquePostagem';
import {
  normalizarChaveContaVideo,
  removerRascunhoVideoLocal,
  salvarRascunhoVideoLocal,
} from './utils/videoRascunhos';
import { SecaoAcontecendoAgora } from './components/TempoRealIA';
import { RelogioClimaTopo } from './components/ClimaIndaiatubaCompacto';
import {
  CabecalhoSegmentoPortal,
  SecaoSegmentoClassificados,
  SecaoSegmentoCupons,
  SecaoSegmentoEspecialistas,
  SecaoSegmentoEventos,
} from './components/SecaoSegmentoPortal';
import { TelaTransicaoSegmento } from './components/TelaTransicaoSegmento';
import {
  MAPA_SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from './config/segmentosPortal';
import { DADOS_INICIAIS } from './data/seedData';
import {
  formatarMoedaBRL,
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
  type PortalData,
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
const CHAVE_CUPOM_RESGATE = 'portal_indaiatuba_cupom_hoje_v1';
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

const CHAVE_REF_INDICACAO = 'portal_indaiatuba_ref_v1';

function lerRefDaUrlOuStorage(): { codigo: string; veioDaUrl: boolean } {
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
      try {
        localStorage.setItem(CHAVE_REF_INDICACAO, ref);
      } catch {
        // ignora
      }
      try {
        sessionStorage.setItem(CHAVE_REF_INDICACAO, ref);
      } catch {
        // ignora
      }
      return { codigo: ref, veioDaUrl: true };
    }
    const salvo = (
      localStorage.getItem(CHAVE_REF_INDICACAO) ||
      sessionStorage.getItem(CHAVE_REF_INDICACAO) ||
      ''
    )
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 30);
    return { codigo: salvo, veioDaUrl: false };
  } catch {
    return { codigo: '', veioDaUrl: false };
  }
}

const CHAVE_REP_INDICACAO = 'portal_indaiatuba_rep_v1';

function lerRepDaUrlOuStorage(): { codigo: string; veioDaUrl: boolean } {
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
      try {
        localStorage.setItem(CHAVE_REP_INDICACAO, rep);
      } catch {
        // ignora
      }
      try {
        sessionStorage.setItem(CHAVE_REP_INDICACAO, rep);
      } catch {
        // ignora
      }
      return { codigo: rep, veioDaUrl: true };
    }
    const salvo = (
      localStorage.getItem(CHAVE_REP_INDICACAO) ||
      sessionStorage.getItem(CHAVE_REP_INDICACAO) ||
      ''
    )
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 30);
    return { codigo: salvo, veioDaUrl: false };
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
    refInicial.current = lerRefDaUrlOuStorage();
  }
  const repInicial = useRef<{ codigo: string; veioDaUrl: boolean } | null>(null);
  if (repInicial.current === null) {
    repInicial.current = lerRepDaUrlOuStorage();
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
      : repInicial.current?.veioDaUrl
      ? 'cadastro'
      : refInicial.current?.veioDaUrl
      ? 'monetizar'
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
  } | null>(null);
  const [reacoes, setReacoes] = useState<ReacoesUsuario>(carregarReacoesLocais);
  const [menuTresPontosAberto, setMenuTresPontosAberto] = useState(false);
  const [buscaPortal, setBuscaPortal] = useState('');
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
  const [codigoCupomHoje, setCodigoCupomHoje] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(CHAVE_CUPOM_RESGATE);
      if (raw) {
        const parsed = JSON.parse(raw) as { data?: string; codigo?: string };
        if (parsed.data === dataHojeLocal() && parsed.codigo) return parsed.codigo;
      }
    } catch {
      // ignora
    }
    return '';
  });
  const [resgatandoCupom, setResgatandoCupom] = useState(false);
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
  const [publicacaoEditando, setPublicacaoEditando] = useState<
    PortalData['publicacoes'][number] | null
  >(null);
  const [chavePublicacoes, setChavePublicacoes] = useState(0);
  const [codigoRefUrl, setCodigoRefUrl] = useState<string>(
    () => refInicial.current?.codigo || ''
  );
  const [codigoRepUrl, setCodigoRepUrl] = useState<string>(
    () => repInicial.current?.codigo || ''
  );

  const filaVisualizacoesRef = useRef<Set<string>>(new Set());
  const timerVisualizacoesRef = useRef<number | null>(null);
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
        const hoje = dataHojeLocal();
        if (Array.isArray(remoto.cupomResgates)) {
          const meuResgate = remoto.cupomResgates.find(
            (r) => r.visitanteId === meuId && r.data === hoje
          );
          if (meuResgate?.codigo) {
            setCodigoCupomHoje(meuResgate.codigo);
          }
        }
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
        setCatalogoAlvo({
          comercio: payload.comercio || encontradoLocal,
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
    [dados.comercios]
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

  const carregarVagasPortal = useCallback(async () => {
    setCarregandoVagas(true);
    try {
      const resp = await fetch('/api/empregos/vagas');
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
          };
          if (payload.visualizacoes) {
            setDados((prev) => {
              const atualizado: PortalData = {
                ...prev,
                publicacoes: prev.publicacoes.map((p) =>
                  payload.visualizacoes?.[p.id] !== undefined
                    ? { ...p, visualizacoes: payload.visualizacoes[p.id] }
                    : p
                ),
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
        await fetch(`/api/publicacoes/${id}/reacao`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tipo, delta }),
        });
      } catch {
        // mantém atualização local
      }
    },
    [reacoes, persistirReacoes]
  );

  const enviarComentario = useCallback(
    async (
      id: string,
      texto: string
    ): Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number }> => {
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario && contaAtiva?.id) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 25000);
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
          throw new Error('A verificação demorou demais. Tente enviar o comentário novamente.');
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
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
      };

      if (!resp.ok || !payload.comentario) {
        throw new Error(
          payload.erro ||
            (payload.bloqueado
              ? 'Comentário não permitido. Respeite as pessoas.'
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
      };
    },
    [contaAtiva?.id, tokenUsuario]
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
      representanteCodigo?: string;
    }) => {
      const codigoRepEnvio = (novo.representanteCodigo || codigoRepUrl || '').trim().toUpperCase();
      const resp = await fetch('/api/comercios', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          ...novo,
          representanteCodigo: codigoRepEnvio || undefined,
        }),
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(err.erro || 'Erro ao salvar comércio no Supabase.');
      }
      // O código de representante continua salvo no aparelho para renovações futuras gerarem 10% para o mesmo representante
      const payload = (await resp.json()) as {
        comercio: Comercio;
        publicacao: PortalData['publicacoes'][number];
        tempoRealIA?: AtualizacaoTempoRealIA[];
        tokenUsuario?: string;
        usuario?: ContaUsuarioSaldo;
        topGanhadores?: TopGanhadorItem[];
      };
      if (payload.tokenUsuario && payload.usuario) {
        setTokenUsuario(payload.tokenUsuario);
        setComercioLogado(payload.usuario);
        setMonetizador(null);
      }
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }

      persistirDadosLocal({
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
    },
    [codigoRepUrl, dados, persistirDadosLocal]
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
    setSecaoAtiva(secao);
    if (secao === 'inicio') {
      void carregarDadosPortal();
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

  const cadastrarMonetizador = useCallback(
    async (formDados: {
      nome: string;
      login: string;
      whatsapp: string;
      email: string;
      cidade: string;
      senha: string;
      foto?: string;
      codigoIndicador?: string;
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
        throw new Error(payload.erro || 'Não foi possível concluir seu cadastro no Supabase.');
      }
      if (payload.tokenUsuario) {
        setTokenUsuario(payload.tokenUsuario);
      }
      try {
        localStorage.removeItem(CHAVE_REF_INDICACAO);
      } catch {
        // ignora
      }
      try {
        sessionStorage.removeItem(CHAVE_REF_INDICACAO);
      } catch {
        // ignora
      }
      setCodigoRefUrl('');
      setComercioLogado(null);
      setMonetizador(payload.monetizador);
      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }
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
    async (form: {
      nome: string;
      whatsapp: string;
      foto?: string;
      novaSenha?: string;
    }) => {
      if (!tokenUsuario || !contaAtiva) {
        throw new Error('Faça login para editar seu cadastro.');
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
        topGanhadores?: TopGanhadorItem[];
        mensagem?: string;
        erro?: string;
      };
      if (!resp.ok || (!payload.monetizador && !payload.usuario)) {
        throw new Error(payload.erro || 'Não foi possível atualizar seu cadastro.');
      }

      if (payload.monetizador) {
        setComercioLogado(null);
        setMonetizador(payload.monetizador);
      } else if (payload.usuario) {
        setMonetizador(null);
        setComercioLogado(payload.usuario);
      }

      if (Array.isArray(payload.comercios)) {
        setDados((prev) => {
          const atualizado: PortalData = { ...prev, comercios: payload.comercios! };
          try {
            localStorage.setItem(CHAVE_CACHE_PORTAL, JSON.stringify(atualizado));
          } catch {
            // ignora
          }
          return atualizado;
        });
      }

      if (Array.isArray(payload.topGanhadores)) {
        setTopGanhadores(payload.topGanhadores);
      }

      setMensagemSucessoConta(payload.mensagem || 'Cadastro atualizado com sucesso');
      setSecaoAtiva(payload.monetizador ? 'monetizar' : 'cadastro');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [tokenUsuario, contaAtiva]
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

  const resgatarCupomDoDia = useCallback(async (comercio: Comercio) => {
    if (resgatandoCupom) return;
    setResgatandoCupom(true);
    try {
      const visitanteId = obterOuCriarId(window.localStorage, CHAVE_VISITANTE_ID, 'vis');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tokenUsuario) headers.Authorization = `Bearer ${tokenUsuario}`;
      const resp = await fetch('/api/cupom-do-dia/resgatar', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          visitanteId,
          comercioId: comercio.id,
          comercioNome: comercio.nome,
        }),
      });
      if (!resp.ok) return;
      const payload = (await resp.json()) as {
        resgate?: PortalData['cupomResgates'] extends (infer T)[] | undefined ? T : never;
      };
      if (payload.resgate?.codigo) {
        setCodigoCupomHoje(payload.resgate.codigo);
        try {
          localStorage.setItem(
            CHAVE_CUPOM_RESGATE,
            JSON.stringify({ data: dataHojeLocal(), codigo: payload.resgate.codigo })
          );
        } catch {
          // ignora
        }
        setDados((prev) => ({
          ...prev,
          cupomResgates: [
            payload.resgate!,
            ...(prev.cupomResgates || []).filter((r) => r.codigo !== payload.resgate!.codigo),
          ],
        }));
        void atualizarMonetizadorEmMemoria();
      }
    } finally {
      setResgatandoCupom(false);
    }
  }, [resgatandoCupom, tokenUsuario, atualizarMonetizadorEmMemoria]);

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

  const totalResgatesCupomHoje = useMemo(() => {
    const hoje = dataHojeLocal();
    return (dados.cupomResgates || []).filter((r) => r.data === hoje).length;
  }, [dados.cupomResgates]);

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

  const publicacoesFiltradasHome = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    const ordenadas = [...dados.publicacoes].sort(
      (a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0)
    );
    if (!termo) return ordenadas;
    return ordenadas.filter((pub) =>
      `${pub.titulo || ''} ${pub.texto || ''} ${pub.autorNome || ''} ${pub.categoria || ''} ${pub.bairro || ''}`
        .toLowerCase()
        .includes(termo)
    );
  }, [dados.publicacoes, buscaPortal]);

  const empresasDestaque = useMemo(() => {
    const categoriasServicos = new Set([
      'Serviços',
      'Oficinas',
      'Profissionais Liberais',
      'Barbearias',
      'Salões de Beleza',
    ]);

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
      if (!c) continue;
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

    const unicos = Array.from(mapa.values());
    const empresas = unicos.filter((c) => !categoriasServicos.has(c.categoria));
    const listaFinal = empresas.length > 0 ? empresas : unicos;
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

  const comerciosFiltradosBusca = useMemo(() => {
    const termo = buscaPortal.trim().toLowerCase();
    if (!termo) return [];
    return (dados.comercios || []).filter((item) =>
      `${item.nome || ''} ${item.categoria || ''} ${item.bairro || ''} ${item.endereco || ''} ${item.anuncioTitulo || ''} ${item.anuncioTexto || ''} ${item.descricao || ''} ${item.planoDestaque ? `plano ${item.planoDestaque}` : ''}`
        .toLowerCase()
        .includes(termo)
    );
  }, [dados.comercios, buscaPortal]);

  const categoriaFaixaExibida = useMemo<AcaoCategoriaHome | null>(() => {
    if (secaoAtiva === 'comercios') return 'empresas';
    if (secaoAtiva === 'servicos' || secaoAtiva === 'oferecer_servico') return 'servicos';
    if (secaoAtiva === 'acontecendo_agora') return 'noticias';
    if (secaoAtiva === 'empregos') return 'vagas';
    if (secaoAtiva === 'eventos') return 'eventos';
    if (secaoAtiva === 'cupons') return 'cupons';
    if (secaoAtiva === 'especialistas') return 'especialistas';
    if (secaoAtiva === 'classificados') return 'classificados';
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
          setBuscaPortal('');
          abrirSecao('inicio');
          break;
        case 'empresas':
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
          setFiltroCategoriaNoticia(null);
          setBuscaPortal('Parque');
          abrirSecao('inicio');
          rolarParaElemento('secao-noticias-home');
          break;
        case 'voz_do_povo':
          abrirSecao('voz_do_povo');
          break;
      }
    },
    [rolarParaElemento]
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
      }, 1200);
    },
    [abrirDestinoSegmento, categoriaFaixaExibida]
  );

  const aoEnviarBuscaPortal = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setSecaoAtiva('inicio');
      setFiltroCategoriaNoticia(null);
      if (buscaPortal.trim()) {
        rolarParaElemento('secao-noticias-home');
      }
    },
    [buscaPortal, rolarParaElemento]
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* TOPO VERDE ESCURO: Logo INDAIÁ NEWS maior à esquerda, Conta e Menu 3 linhas à direita */}
      <header className="sticky top-0 z-40 bg-[#0B3D24] border-b border-yellow-400/30 shadow-md">
        <div className="max-w-6xl mx-auto px-2 sm:px-6 h-16 sm:h-[68px] flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Esquerda: Logo INDAIÁ NEWS + Mostrador automático de hora e temperatura */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => aoSelecionarCategoriaHome('inicio')}
              aria-label="INDAIÁ NEWS — Portal de Indaiatuba - Início"
              className="flex items-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl py-1"
            >
              <IndaNewsLogo tamanho="md" comFundo={false} />
            </button>

            <RelogioClimaTopo />
          </div>

          {/* Direita: Ícone Conta e Menu de 3 linhas */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0 relative">
            <button
              type="button"
              onClick={() =>
                abrirSecao(
                  usuarioLogado
                    ? monetizador
                      ? 'monetizar'
                      : 'cadastro'
                    : 'cadastro_escolha'
                )
              }
              aria-label={usuarioLogado ? 'Minha conta' : 'Entrar ou cadastrar'}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 border border-yellow-300/40 text-white flex items-center justify-center cursor-pointer overflow-hidden shrink-0 transition-colors"
            >
              {usuarioLogado && contaAtiva ? (
                <AvatarUsuario
                  nome={contaAtiva.nome}
                  foto={contaAtiva.foto}
                  tamanho="sm"
                  className="w-full h-full border-0"
                />
              ) : (
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>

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
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl hover:bg-white/15 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              aria-label="Menu de seções"
              aria-expanded={menuTresPontosAberto}
            >
              <Menu className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
            </button>

            {menuTresPontosAberto && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuTresPontosAberto(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-64 max-h-[82vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl overflow-x-hidden pb-1.5">
                  <div className="bg-[#0B3D24] px-4 py-3 border-b border-yellow-400/40">
                    <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriaFaixaAtiva('inicio');
                      abrirSecao('inicio');
                    }}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Home className="w-5 h-5 text-emerald-800 shrink-0" />
                    <span>Início</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirSecao('planos')}
                    className="w-full px-4 py-3 text-left text-base font-black text-slate-950 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 border-y border-amber-500 flex items-center gap-3 cursor-pointer shadow-xs"
                  >
                    <Megaphone className="w-5 h-5 text-amber-950 shrink-0" />
                    <span>Anunciar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      abrirSecao(
                        usuarioLogado
                          ? monetizador
                            ? 'monetizar'
                            : 'cadastro'
                          : 'cadastro_escolha'
                      )
                    }
                    className="w-full px-4 py-3 text-left text-base font-black text-white bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 hover:from-emerald-800 hover:to-emerald-800 border-b border-emerald-800 flex items-center gap-3 cursor-pointer shadow-xs"
                  >
                    <User className="w-5 h-5 text-white shrink-0" />
                    <span>{usuarioLogado ? 'Minha Conta' : 'Cadastro'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirSecao('videos')}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Tv className="w-5 h-5 text-emerald-800 shrink-0" />
                    <span>Vídeos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriaFaixaAtiva('empresas');
                      abrirSecao('comercios');
                    }}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Store className="w-5 h-5 text-emerald-800 shrink-0" />
                    <span>Comércios</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriaFaixaAtiva('vagas');
                      setAbaInicialEmpregos('vagas');
                      abrirSecao('empregos');
                    }}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-sky-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Briefcase className="w-5 h-5 text-[#123366] shrink-0" />
                    <span>Empregos e Currículo IA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      abrirSecao('colunistas');
                    }}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Users className="w-5 h-5 text-emerald-800 shrink-0" />
                    <span>Colunistas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriaFaixaAtiva('voz_do_povo');
                      abrirSecao('voz_do_povo');
                    }}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Bell className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>Voz do Povo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirSecao('painel_representante')}
                    className="w-full px-4 py-3 text-left text-base font-bold text-slate-950 hover:bg-amber-50 flex items-center gap-3 cursor-pointer"
                  >
                    <Handshake className="w-5 h-5 text-[#123366] shrink-0" />
                    <span>Painel do Representante</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirSecao('adm')}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-50 border-t border-slate-100 cursor-pointer"
                  >
                    <span>ADM</span>
                  </button>
                  {(usuarioLogado || temSessaoRepresentante || Boolean(tokenAdm)) && (
                    <div className="border-t border-slate-200 mt-1 pt-1 bg-rose-50/50">
                      {usuarioLogado && Boolean(monetizador) && (
                        <button
                          type="button"
                          onClick={sairContaVoltarInicio}
                          className="w-full px-4 py-2.5 text-left text-sm font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Sair (Monetizador)</span>
                        </button>
                      )}
                      {usuarioLogado && !monetizador && Boolean(comercioLogado) && (
                        <button
                          type="button"
                          onClick={sairContaVoltarInicio}
                          className="w-full px-4 py-2.5 text-left text-sm font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>
                            Sair ({comercioLogado?.tipo === 'Colunista' ? 'Colunista' : 'Comércio'})
                          </span>
                        </button>
                      )}
                      {temSessaoRepresentante && (
                        <button
                          type="button"
                          onClick={sairRepresentante}
                          className="w-full px-4 py-2.5 text-left text-sm font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Sair (Representante)</span>
                        </button>
                      )}
                      {Boolean(tokenAdm) && (
                        <button
                          type="button"
                          onClick={sairAdm}
                          className="w-full px-4 py-2.5 text-left text-sm font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Sair (ADM)</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full bg-slate-100 overflow-visible pb-8">
        {/* Carrossel horizontal de botões redondos grandes dos 9 segmentos em TODAS as páginas */}
        <FaixaCategoriasHome
          ativa={categoriaFaixaExibida}
          onSelecionar={aoSelecionarCategoriaHome}
        />

        {secaoAtiva === 'inicio' && (
          <div className="w-full space-y-4">
            {/* Carrossel horizontal de Destaques (Vídeos Rubi, banners/anúncios Ouro e Rubi e destaques do ADM) */}
            <CarrosselDestaquesHome
              comercios={empresasDestaque}
              publicacoes={dados.publicacoes}
              onVerComercio={(comercio) => setComercioModal(comercio)}
              onAbrirDestaque={(item) => {
                setDestaqueAberto({ item, scrollY: window.scrollY });
              }}
              onAbrirPublicacao={() => {
                feedPortalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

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

              {/* Resultados de Empresas na busca do topo */}
              {buscaPortal.trim().length > 0 && comerciosFiltradosBusca.length > 0 && (
                <section aria-label="Empresas encontradas" className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                        Busca no portal
                      </p>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                        Empresas encontradas
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => aoSelecionarCategoriaHome('empresas')}
                      className="min-h-[38px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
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
                          {comercio.foto ? (
                            <>
                              <img
                                src={comercio.foto}
                                alt=""
                                aria-hidden="true"
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
                              />
                              <img
                                src={comercio.foto}
                                alt={comercio.nome}
                                referrerPolicy="no-referrer"
                                className="relative z-10 w-full h-full object-contain"
                              />
                            </>
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-emerald-800 to-teal-700 flex items-center justify-center text-amber-200">
                              <Store className="w-9 h-9" />
                            </div>
                          )}
                          {(comercio.planoDestaque === 'ouro' ||
                            comercio.planoDestaque === 'rubi') && (
                            <span
                              className={`absolute top-2 left-2 px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 shadow-sm ${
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
                              <span>
                                {comercio.planoDestaque === 'rubi'
                                  ? 'Plano Rubi'
                                  : 'Plano Ouro'}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="p-3.5 space-y-2">
                          <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 truncate">
                              {comercio.categoria} · {comercio.bairro}
                            </p>
                            <h3 className="text-base font-black text-slate-950 truncate">
                              {comercio.nome}
                            </h3>
                            {comercio.anuncioTitulo && (
                              <p className="text-xs font-semibold text-slate-600 line-clamp-1">
                                {comercio.anuncioTitulo}
                              </p>
                            )}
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

              {/* Resultados de Serviços na busca do topo */}
              {buscaPortal.trim().length > 0 && servicosFiltradosBusca.length > 0 && (
                <section aria-label="Serviços encontrados" className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-amber-700">
                        Busca no portal
                      </p>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                        Serviços encontrados
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => aoSelecionarCategoriaHome('servicos')}
                      className="min-h-[38px] px-4 rounded-xl bg-[#16366B] hover:bg-[#0F254A] text-white text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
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

              {/* Seção Notícias reais com botão "Ver todas" */}
              <SecaoNoticiasHome
                estadoNoticias={noticiasReais}
                comercios={dados.comercios}
                atualizandoNoticias={atualizandoNoticias}
                filtroTexto={buscaPortal}
                filtroCategoria={filtroCategoriaNoticia}
                onLimparFiltroCategoria={() => {
                  setFiltroCategoriaNoticia(null);
                  setCategoriaFaixaAtiva('noticias');
                }}
                onVerTodas={() => abrirSecao('acontecendo_agora')}
              />


              {/* Serviços autônomos (carrossel horizontal contínuo suave) */}
              <CarrosselServicosAutonomos
                servicos={servicosAprovados}
                onVerTodos={() => aoSelecionarCategoriaHome('servicos')}
                onOferecerServico={() => abrirSecao('oferecer_servico')}
              />

              {/* Cupom do Dia (mostra cupom ativo ou aviso quando acessado via botão Cupons) */}
              {dados.cupomConfig?.comercioId ? (
                <CupomDoDiaCard
                  comercios={dados.comercios}
                  cupomConfig={dados.cupomConfig}
                  visitas={visitas}
                  codigoResgatado={codigoCupomHoje}
                  totalResgatesHoje={totalResgatesCupomHoje}
                  resgatando={resgatandoCupom}
                  onResgatar={resgatarCupomDoDia}
                  onVerComercio={(comercio) => setComercioModal(comercio)}
                />
              ) : (
                categoriaFaixaAtiva === 'cupons' && (
                  <section
                    id="secao-cupom-do-dia"
                    aria-label="Cupons de Indaiatuba"
                    className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-center space-y-1.5 scroll-mt-24"
                  >
                    <h2 className="text-lg sm:text-xl font-black text-amber-950">
                      Cupons do Dia
                    </h2>
                    <p className="text-sm font-medium text-amber-900">
                      Nenhum cupom ativo no momento. Volte em breve para conferir novas ofertas de Indaiatuba.
                    </p>
                  </section>
                )
              )}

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

              {/* Feed de Publicações do Portal */}
              <section
                ref={feedPortalRef}
                id="feed-portal"
                aria-label="Feed do Portal"
                className="space-y-3 pt-1 scroll-mt-20"
              >
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                      Publicações do Portal
                    </h2>
                    <p className="text-sm font-semibold text-slate-600">
                      {buscaPortal.trim()
                        ? `Resultados para "${buscaPortal.trim()}"`
                        : 'Novidades, ofertas e vídeos postados em Indaiatuba'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirSecao('anuncio')}
                    className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Postar Agora
                  </button>
                </div>

                {avisoFeed && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 text-base font-black flex items-center justify-between gap-3">
                    <span>{avisoFeed}</span>
                    <button
                      type="button"
                      onClick={() => setAvisoFeed('')}
                      className="px-3 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-sm font-extrabold cursor-pointer shrink-0"
                    >
                      Fechar
                    </button>
                  </div>
                )}

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  {publicacoesFiltradasHome.length === 0 ? (
                    <div className="p-6 text-center space-y-3">
                      <p className="text-base font-black text-slate-950">
                        {buscaPortal.trim()
                          ? `Nenhuma publicação encontrada para "${buscaPortal.trim()}".`
                          : 'Publique aqui e ganhe pontos'}
                      </p>
                      <p className="text-sm text-slate-600 max-w-md mx-auto">
                        {buscaPortal.trim()
                          ? 'Tente outro termo ou limpe a busca.'
                          : 'Cadastre-se no Portal para divulgar seu comércio, novidade ou dica real de Indaiatuba e somar pontos.'}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {buscaPortal.trim() ? (
                          <button
                            type="button"
                            onClick={() => setBuscaPortal('')}
                            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
                          >
                            Limpar busca
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => abrirSecao(usuarioLogado ? 'anuncio' : 'cadastro_escolha')}
                            className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                          >
                            {usuarioLogado ? 'Publicar agora' : 'Cadastre-se e publique'}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    publicacoesFiltradasHome.map((pub) => (
                      <PublicacaoCard
                        key={pub.id}
                        publicacao={pub}
                        curtidaPorMim={curtidasSet.has(pub.id)}
                        amadaPorMim={amadasSet.has(pub.id)}
                        apoiadaPorMim={apoiadasSet.has(pub.id)}
                        onCurtir={(id) => alternarReacao(id, 'curtir')}
                        onAmei={(id) => alternarReacao(id, 'amei')}
                        onApoiar={(id) => alternarReacao(id, 'apoiar')}
                        onComentar={enviarComentario}
                        onVisualizar={registrarVisualizacao}
                        codigoIndicacaoUsuario={
                          usuarioLogado ? contaAtiva?.codigoIndicacao : undefined
                        }
                        usuarioLogadoId={usuarioLogado ? contaAtiva?.id : undefined}
                        usuarioLogadoNome={usuarioLogado ? contaAtiva?.nome : undefined}
                        usuarioLogadoFoto={usuarioLogado ? contaAtiva?.foto : undefined}
                        onSolicitarLogin={() => abrirSecao('cadastro_escolha')}
                        onEditar={iniciarEdicaoPublicacao}
                        onExcluir={excluirPublicacao}
                      />
                    ))
                  )}
                </div>
              </section>

              {/* Instalar como App */}
              <BotaoInstalarApp />
            </div>
          </div>
        )}

        {secaoAtiva === 'acontecendo_agora' && (
          <div>
            <CabecalhoSegmentoPortal
              segmentoId="noticias"
              onAnunciar={() => abrirSecao('planos')}
            />
            <SecaoAcontecendoAgora
              estadoNoticias={noticiasReais}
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
              onIrCadastro={() => abrirSecao('cadastro')}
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
            <CabecalhoSegmentoPortal
              segmentoId="servicos"
              onAnunciar={() => abrirSecao('planos')}
            />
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
            <CabecalhoSegmentoPortal
              segmentoId="vagas"
              onAnunciar={() => abrirSecao('planos')}
            />
            <SecaoEmpregos
              abaInicial={abaInicialEmpregos}
              vagasEstado={vagasEstado}
              carregandoVagas={carregandoVagas}
              onRecarregarVagas={() => carregarVagasPortal()}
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
            noticias={noticiasReais?.noticias || []}
            publicacoes={dados.publicacoes}
            comercios={dados.comercios}
            onAnunciar={() => abrirSecao('planos')}
            onPostar={() => abrirSecao('anuncio')}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'cupons' && (
          <SecaoSegmentoCupons
            comercios={dados.comercios}
            publicacoes={dados.publicacoes}
            cupomConfig={dados.cupomConfig}
            visitas={visitas}
            codigoCupomHoje={codigoCupomHoje}
            totalResgatesCupomHoje={totalResgatesCupomHoje}
            resgatandoCupom={resgatandoCupom}
            onResgatarCupom={resgatarCupomDoDia}
            onVerComercio={(comercio) => setComercioModal(comercio)}
            onAnunciar={() => abrirSecao('planos')}
          />
        )}

        {secaoAtiva === 'especialistas' && (
          <SecaoSegmentoEspecialistas
            servicos={servicosAprovados}
            comercios={dados.comercios}
            onAnunciar={() => abrirSecao('planos')}
            onOferecerServico={() => abrirSecao('oferecer_servico')}
            onVerComercio={(comercio) => setComercioModal(comercio)}
          />
        )}

        {secaoAtiva === 'classificados' && (
          <SecaoSegmentoClassificados
            publicacoes={dados.publicacoes}
            comercios={dados.comercios}
            onAnunciar={() => abrirSecao('planos')}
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

        {(secaoAtiva === 'painel_representante' || secaoAtiva === 'seja_representante') && (
          <SecaoPainelRepresentante
            key={repPainelNonce}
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
          <div>
            <CabecalhoSegmentoPortal
              segmentoId="voz_do_povo"
              onAnunciar={() => abrirSecao('planos')}
            />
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
          </div>
        )}

        {secaoAtiva === 'monetizar' && (
          <SecaoMonetizar
            monetizador={tokenUsuario ? monetizador : null}
            topGanhadores={topGanhadores}
            codigoIndicadorInicial={codigoRefUrl}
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
            meuPlano={meuPlano}
            onAbrirCatalogo={(idOuNome, itens) => {
              void abrirPaginaCatalogo(idOuNome, itens);
            }}
            onAbrirRubiAba={(aba) => {
              setAbaInicialRubiModal({ aba, nonce: Date.now() });
              abrirSecao('planos');
            }}
            onVideoRubiPublicado={(payload) => {
              const chaveConta = normalizarChaveContaVideo([
                meuPlano?.pedidoAtual?.comercioId ||
                  meuPlano?.pedidoAtual?.id ||
                  contaAtiva?.id,
                payload.videoGerado.whatsapp || contaAtiva?.whatsapp,
                payload.videoGerado.comercioNome || contaAtiva?.nome,
              ]);
              void removerRascunhoVideoLocal(chaveConta, payload.videoGerado.id);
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
                const chaveConta = normalizarChaveContaVideo([
                  meuPlano?.pedidoAtual?.comercioId ||
                    meuPlano?.pedidoAtual?.id ||
                    contaAtiva?.id,
                  contaAtiva?.whatsapp,
                  contaAtiva?.nome,
                ]);
                void removerRascunhoVideoLocal(chaveConta, payload.videoId);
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
            abaInicialRubi={abaInicialRubiModal}
            abrirCadastroInicial={abrirCadastroPlanoModal}
            onCadastroInicialConsumido={() => setAbrirCadastroPlanoModal(null)}
            onVoltar={() => abrirSecao('inicio')}
            onIrEntrar={() => abrirSecao('cadastro_escolha')}
            onMeuPlanoAtualizado={(status) => setMeuPlano(status)}
            onLogin={entrarUsuario}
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
              const chaveConta = normalizarChaveContaVideo([
                meuPlano?.pedidoAtual?.comercioId ||
                  meuPlano?.pedidoAtual?.id ||
                  contaAtiva?.id,
                videoRascunho.whatsapp || contaAtiva?.whatsapp,
                videoRascunho.comercioNome || contaAtiva?.nome,
              ]);
              void salvarRascunhoVideoLocal(chaveConta, videoRascunho);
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
              const chaveConta = normalizarChaveContaVideo([
                meuPlano?.pedidoAtual?.comercioId ||
                  meuPlano?.pedidoAtual?.id ||
                  contaAtiva?.id,
                payload.videoGerado.whatsapp || contaAtiva?.whatsapp,
                payload.videoGerado.comercioNome || contaAtiva?.nome,
              ]);
              void removerRascunhoVideoLocal(chaveConta, payload.videoGerado.id);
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
                const chaveConta = normalizarChaveContaVideo([
                  meuPlano?.pedidoAtual?.comercioId ||
                    meuPlano?.pedidoAtual?.id ||
                    contaAtiva?.id,
                  contaAtiva?.whatsapp,
                  contaAtiva?.nome,
                ]);
                void removerRascunhoVideoLocal(chaveConta, payload.videoId);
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
            onIrCriarAnuncio={() => abrirSecao('anuncio')}
            onAbrirPlanos={() => abrirSecao('planos')}
            onAbrirCatalogo={(idOuNome, itens) => {
              void abrirPaginaCatalogo(idOuNome, itens);
            }}
            onAbrirRubiAba={(aba) => {
              setAbaInicialRubiModal({ aba, nonce: Date.now() });
              abrirSecao('planos');
            }}
            onVideoRubiPublicado={(payload) => {
              const chaveConta = normalizarChaveContaVideo([
                meuPlano?.pedidoAtual?.comercioId ||
                  meuPlano?.pedidoAtual?.id ||
                  contaAtiva?.id,
                payload.videoGerado.whatsapp || contaAtiva?.whatsapp,
                payload.videoGerado.comercioNome || contaAtiva?.nome,
              ]);
              void removerRascunhoVideoLocal(chaveConta, payload.videoGerado.id);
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
                const chaveConta = normalizarChaveContaVideo([
                  meuPlano?.pedidoAtual?.comercioId ||
                    meuPlano?.pedidoAtual?.id ||
                    contaAtiva?.id,
                  contaAtiva?.whatsapp,
                  contaAtiva?.nome,
                ]);
                void removerRascunhoVideoLocal(chaveConta, payload.videoId);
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
            onVoltar={() => abrirSecao(monetizador ? 'monetizar' : 'cadastro')}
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
            onPortalAtualizado={() => {
              void carregarDadosPortal();
              void carregarMeuPlano();
            }}
            onCadastrosZerados={() => {
              sairConta();
              setTokenProfissional('');
              try {
                localStorage.removeItem(CHAVE_CACHE_PORTAL);
                localStorage.removeItem(CHAVE_CUPOM_RESGATE);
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
              setCodigoCupomHoje('');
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
      </main>

      {/* RODAPÉ */}
      <footer className="bg-[#0B3D24] border-t border-yellow-400/35 py-7 pb-24 px-4 text-center">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-2">
          <IndaNewsLogo tamanho="md" comFundo={false} />
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#FACC15]">
            {MARCA_SUBTITULO}
          </p>
          <p className="text-sm text-white/90 font-medium max-w-md">
            {MARCA_SLOGAN}
          </p>
        </div>
      </footer>

      {/* RODAPÉ FIXO: Início, Empresas, Conta, Meu Saldo */}
      <nav
        aria-label="Navegação principal do rodapé"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] pb-safe"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-4 items-center h-16 px-1">
          <button
            type="button"
            onClick={() => aoSelecionarCategoriaHome('inicio')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'inicio'
                ? 'text-rose-600'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            <span
              className={`text-[11px] leading-tight whitespace-nowrap ${
                secaoAtiva === 'inicio' ? 'font-black underline underline-offset-4' : 'font-semibold'
              }`}
            >
              Início
            </span>
          </button>

          <button
            type="button"
            onClick={() => aoSelecionarCategoriaHome('empresas')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'comercios'
                ? 'text-emerald-700'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Store className="w-5 h-5 shrink-0" />
            <span
              className={`text-[11px] leading-tight whitespace-nowrap ${
                secaoAtiva === 'comercios' ? 'font-black underline underline-offset-4' : 'font-semibold'
              }`}
            >
              Empresas
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              abrirSecao(
                usuarioLogado
                  ? monetizador
                    ? 'monetizar'
                    : 'cadastro'
                  : tokenProfissional
                    ? 'painel_profissional'
                    : 'cadastro_escolha'
              )
            }
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'monetizar' ||
              secaoAtiva === 'cadastro' ||
              secaoAtiva === 'cadastro_escolha' ||
              secaoAtiva === 'painel_profissional'
                ? 'text-[#123366]'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <User className="w-5 h-5 shrink-0" />
            <span
              className={`text-[11px] leading-tight whitespace-nowrap ${
                secaoAtiva === 'monetizar' ||
                secaoAtiva === 'cadastro' ||
                secaoAtiva === 'cadastro_escolha' ||
                secaoAtiva === 'painel_profissional'
                  ? 'font-black underline underline-offset-4'
                  : 'font-semibold'
              }`}
            >
              Conta
            </span>
          </button>

          <button
            type="button"
            onClick={() => abrirSecao('meu_saldo')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              secaoAtiva === 'meu_saldo'
                ? 'text-emerald-700'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Wallet className="w-5 h-5 shrink-0" />
            <span
              className={`text-[11px] leading-tight whitespace-nowrap ${
                secaoAtiva === 'meu_saldo' ? 'font-black underline underline-offset-4' : 'font-semibold'
              }`}
            >
              {usuarioLogado ? formatarMoedaBRL(saldoEstimadoUsuario) : 'Meu Saldo'}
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

      {/* Tela cheia colorida de transição (1,2 segundo) ao trocar de segmento */}
      <TelaTransicaoSegmento segmentoId={segmentoTransicao} />
    </div>
  );
}
