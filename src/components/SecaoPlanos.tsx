import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Download,
  ExternalLink,
  Film,
  Gem,
  Loader2,
  Lock,
  Megaphone,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  QrCode,
  RefreshCw,
  Share2,
  Sparkles,
  Store,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SecaoVagasComercioModal } from './SecaoVagasComercio';
import {
  CATEGORIAS_COMERCIO,
  montarLinkCatalogoPublico,
  type AnuncioPlanoGerado,
  type AtualizacaoTempoRealIA,
  type CatalogoItem,
  type CategoriaComercio,
  type Comercio,
  type ContaUsuarioSaldo,
  type EventoTempoReal,
  type MeuPlanoStatus,
  type PlanoConfigItem,
  type Publicacao,
  type TrilhaVideoRubi,
  type VideoRubiGerado,
} from '../types';
import {
  TRILHAS_VIDEO_RUBI,
  rotuloTrilhaVideoRubi,
} from '../utils/audioVideoRubi';
import {
  baixarDataUrlImagem,
  dataUrlParaFile,
  formatarWhatsappExibicao,
  gerarBannersAnuncioPortal,
} from '../utils/bannerAnuncioHelper';
import { lerImagemComprimida } from '../utils/midiaHelper';
import {
  baixarVideoRubi,
  compartilharArquivoVideoRubi,
  dataUrlParaBlob,
  excluirVideoRubiServidorApi,
  gerarImagemCatalogoRubi,
  gerarVideoRubiServidorApi,
  lerImagemComprimidaRubi,
  montarNomeArquivoVideoRubi,
  prepararLinksDownloadVideoRubi,
  publicarVideoRubiServidorApi,
} from '../utils/videoRubiHelper';
import {
  removerRascunhoVideoPorIdentificadores,
  salvarRascunhoVideoEmIdentificadores,
} from '../utils/videoRascunhos';
import { AvatarUsuario } from './AvatarUsuario';
import { IndaNewsLogo } from './IndaNewsLogo';
import { PainelArquivosRubi } from './PainelArquivosRubi';
import { BarraVoltar } from './SecoesInternas';

type PlanoId = 'ouro' | 'rubi';
type FormaPagamento = 'pix' | 'cartao';

interface PlanoInfo {
  id: PlanoId;
  nome: string;
  duracao: string;
  parcelado: string;
  valorPix: string;
  beneficios: string[];
}

const PLANOS: PlanoInfo[] = [
  {
    id: 'ouro',
    nome: 'PLANO OURO',
    duracao: '6 meses de divulgação',
    parcelado: '6x R$49,90',
    valorPix: 'R$299,40',
    beneficios: [
      'Cadastro completo na vitrine oficial do INDAIÁ NEWS — Portal de Indaiatuba',
      'Criação de banner e imagem com IA para seus anúncios',
      'Destaque no carrossel de Histórias e nos Achados de Indaiatuba',
      'Participação no Cupom do Dia e visibilidade nas buscas do INDAIÁ NEWS',
      'Botão direto para o seu WhatsApp em todos os anúncios e publicações',
      'Monetização por alcance: acumule 20 pontos a cada 100 visualizações válidas no fechamento do mês',
    ],
  },
  {
    id: 'rubi',
    nome: 'PLANO RUBI',
    duracao: '12 meses completos · Mais Vantajoso',
    parcelado: '12x R$49,90',
    valorPix: 'R$598,80',
    beneficios: [
      'Todos os benefícios do Plano Ouro garantidos durante 1 ano inteiro',
      'Banner e imagem com IA, vídeos com IA e catálogo completo',
      'Prioridade máxima no Cupom do Dia, Sorteio Relâmpago e recomendações do INDAIÁ NEWS',
      'Publicações de anúncios, promoções e até 30 vídeos curtos por mês em tela cheia',
      'Selo de Comércio Verificado em Indaiatuba para atrair mais clientes',
      'Monetização acelerada por visualizações e suporte prioritário no Portal',
    ],
  },
];

interface SecaoPlanosProps {
  planosConfig?: PlanoConfigItem[];
  comercios?: Comercio[];
  tokenUsuario?: string;
  contaAtiva?: ContaUsuarioSaldo | null;
  meuPlano?: MeuPlanoStatus | null;
  representanteCodigo?: string;
  codigoIndicadorInicial?: string;
  onVoltar: () => void;
  onPedidoCriado?: () => void;
  onSalvarComercio?: (dados: {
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
    planoEscolhido?: 'ouro' | 'rubi';
  }) => Promise<void>;
  onAnuncioPublicado?: (payload: {
    publicacao: Publicacao;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onVideoRubiSalvo?: (payload: {
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
  }) => void;
  onVideoRubiPublicado?: (payload: {
    publicacao: Publicacao;
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onVideoRubiExcluido?: (payload: {
    videoId?: string;
    publicacoesRemovidas?: string[];
    comercios?: Comercio[];
  }) => void;
  onCatalogoPublicado?: (payload: {
    catalogo: CatalogoItem[];
    comercioId?: string;
    comercios?: Comercio[];
  }) => void;
  onAbrirCatalogo?: (comercioIdOuNome: string, catalogo?: CatalogoItem[]) => void;
  abaInicialRubi?: { aba: AbaModalRubi; nonce: number } | null;
  abrirCadastroInicial?: {
    nonce: number;
    planoId?: 'ouro' | 'rubi';
    forma?: FormaPagamento;
    renovar?: boolean;
  } | null;
  onCadastroInicialConsumido?: () => void;
  onIrEmpresas?: () => void;
  onIrEntrar?: () => void;
  ehComercioLogado?: boolean;
  onMeuPlanoAtualizado?: (status: MeuPlanoStatus) => void;
  onLogin?: (dados: { loginOuEmail: string; senha: string }) => Promise<void>;
  onIrCriarAnuncio: (rascunho?: {
    titulo: string;
    texto: string;
    precoPromocao: string;
  }) => void;
}

type AbaModalRubi = 'anuncio' | 'video' | 'catalogo' | 'meus_videos';

function normalizarDigitos(valor?: string): string {
  return (valor || '').replace(/\D/g, '');
}

export const SecaoPlanos: React.FC<SecaoPlanosProps> = ({
  planosConfig,
  comercios,
  tokenUsuario,
  contaAtiva,
  meuPlano,
  representanteCodigo,
  codigoIndicadorInicial = '',
  onVoltar,
  onPedidoCriado,
  onSalvarComercio,
  onAnuncioPublicado,
  onVideoRubiSalvo,
  onVideoRubiPublicado,
  onVideoRubiExcluido,
  onCatalogoPublicado,
  onAbrirCatalogo,
  abaInicialRubi,
  abrirCadastroInicial,
  onCadastroInicialConsumido,
  onIrEmpresas,
  onIrEntrar,
  ehComercioLogado,
  onMeuPlanoAtualizado,
  onLogin,
  onIrCriarAnuncio,
}) => {
  const planosExibidos = PLANOS.map((base) => {
    const custom = planosConfig?.find((p) => p.id === base.id);
    if (!custom) return base;
    return {
      ...base,
      nome: custom.nome || base.nome,
      duracao: custom.duracao || base.duracao,
      parcelado: custom.parcelado || base.parcelado,
      valorPix: custom.valorPix || base.valorPix,
      ativo: custom.ativo !== false,
    };
  }).filter((p) => ('ativo' in p ? p.ativo !== false : true));

  const comercioDaConta = React.useMemo(() => {
    if (!Array.isArray(comercios) || comercios.length === 0) return null;
    if (!contaAtiva?.id) return null;
    // Busca estritamente pelo ID da conta logada (nunca por WhatsApp ou nome de outro comércio)
    return comercios.find((c) => c.id === contaAtiva.id) || null;
  }, [comercios, contaAtiva?.id]);

  const catalogoServidor = React.useMemo<CatalogoItem[]>(() => {
    if (!contaAtiva?.id || meuPlano?.planoAtivo !== 'rubi') {
      return [];
    }
    if (Array.isArray(meuPlano?.catalogo) && meuPlano.catalogo.length > 0) {
      return meuPlano.catalogo.slice(0, 20);
    }
    if (
      comercioDaConta?.id === contaAtiva.id &&
      Array.isArray(comercioDaConta.catalogo) &&
      comercioDaConta.catalogo.length > 0
    ) {
      return comercioDaConta.catalogo.slice(0, 20);
    }
    return [];
  }, [contaAtiva?.id, meuPlano?.planoAtivo, meuPlano?.catalogo, comercioDaConta?.id, comercioDaConta?.catalogo]);

  const nomeComercioLogado =
    contaAtiva?.nome ||
    comercioDaConta?.nome ||
    meuPlano?.pedidoAtual?.nomeComercio ||
    '';
  const whatsappComercioLogado =
    contaAtiva?.whatsapp ||
    comercioDaConta?.whatsapp ||
    meuPlano?.pedidoAtual?.whatsapp ||
    '';
  const fotoComercioLogado = contaAtiva?.foto || comercioDaConta?.foto || '';

  const [modalIAPlano, setModalIAPlano] = useState<PlanoInfo | null>(null);
  const [abaModalRubi, setAbaModalRubi] = useState<AbaModalRubi>('anuncio');
  const [iaComercio, setIaComercio] = useState(() => nomeComercioLogado);
  const [iaWhatsapp, setIaWhatsapp] = useState(() => whatsappComercioLogado);
  const [iaCategoria, setIaCategoria] = useState<string>(CATEGORIAS_COMERCIO[0]);
  const [iaPrecoPromocao, setIaPrecoPromocao] = useState('');
  const [iaOferta, setIaOferta] = useState('');
  const [iaGerando, setIaGerando] = useState(false);
  const [iaErro, setIaErro] = useState('');
  const [iaResultado, setIaResultado] = useState<AnuncioPlanoGerado | null>(null);
  const [iaFormatoPreview, setIaFormatoPreview] = useState<'empresas' | 'status'>('status');
  const [iaSalvoNoSupabase, setIaSalvoNoSupabase] = useState(false);
  const [iaAvisoSalvamento, setIaAvisoSalvamento] = useState('');
  const [iaPublicando, setIaPublicando] = useState(false);
  const [iaErroPublicar, setIaErroPublicar] = useState('');
  const [iaPublicadoSucesso, setIaPublicadoSucesso] = useState(false);

  // Estados exclusivos Plano Rubi: Criar Vídeo (10s vertical animado com áudio)
  const [vidComercio, setVidComercio] = useState(() => nomeComercioLogado);
  const [vidLogoFoto, setVidLogoFoto] = useState('');
  const [vidTitulo, setVidTitulo] = useState('');
  const [vidPreco, setVidPreco] = useState('');
  const [vidTexto, setVidTexto] = useState('');
  const [vidWhatsapp, setVidWhatsapp] = useState(() => whatsappComercioLogado);
  const [vidMostrarWhatsapp, setVidMostrarWhatsapp] = useState(false);
  const [vidTrilhaAudio, setVidTrilhaAudio] = useState<TrilhaVideoRubi>('animada');
  const [vidLerVoz, setVidLerVoz] = useState(true);
  const [vidPreviewMudo, setVidPreviewMudo] = useState(false);
  const [vidPreviewTocando, setVidPreviewTocando] = useState(false);
  const vidPreviewRef = useRef<HTMLVideoElement | null>(null);
  const [vidGerando, setVidGerando] = useState(false);
  const [vidPosicaoFila, setVidPosicaoFila] = useState(0);
  const [vidProgresso, setVidProgresso] = useState(0);
  const [vidEtapa, setVidEtapa] = useState('Animando vídeo...');
  const [vidErro, setVidErro] = useState('');
  const [vidCotaLocal, setVidCotaLocal] = useState<{
    videosNoMes: number;
    limiteMensal: number;
    dataLiberacao: string;
  } | null>(null);

  const limiteVideosMes = vidCotaLocal?.limiteMensal ?? meuPlano?.limiteVideosMes ?? 30;
  const videosEsteMes = vidCotaLocal?.videosNoMes ?? meuPlano?.videosNoMes ?? 0;
  const limiteBannersMes = meuPlano?.limiteBannersMes ?? (meuPlano?.planoAtivo === 'rubi' ? 30 : 10);
  const bannersEsteMes = meuPlano?.bannersNoMes ?? 0;
  const dataLiberacaoVideos =
    vidCotaLocal?.dataLiberacao ?? meuPlano?.dataLiberacaoVideos ?? '';
  const atingiuLimiteVideos = videosEsteMes >= limiteVideosMes;
  const [vidResultado, setVidResultado] = useState<VideoRubiGerado | null>(
    () => meuPlano?.videoGerado || comercioDaConta?.videoRubi || null
  );
  const [vidSalvoMsg, setVidSalvoMsg] = useState('');
  const [vidBaixando, setVidBaixando] = useState(false);
  const [vidPublicando, setVidPublicando] = useState(false);
  const [vidExcluindo, setVidExcluindo] = useState(false);
  const [vidConfirmandoExclusao, setVidConfirmandoExclusao] = useState(false);
  const [vidLinksHttp, setVidLinksHttp] = useState<{
    nomeArquivo: string;
    downloadUrl?: string;
    streamUrl?: string;
  } | null>(null);
  const [vidAcaoInfo, setVidAcaoInfo] = useState<{
    tipo: 'sucesso' | 'aviso';
    mensagem: string;
    streamUrl?: string;
    downloadUrl?: string;
    nomeArquivo?: string;
  } | null>(null);

  // Estados exclusivos Plano Rubi: Criar Catálogo (até 20 produtos)
  const [catComercio, setCatComercio] = useState(() => nomeComercioLogado);
  const [catWhatsapp, setCatWhatsapp] = useState(() => whatsappComercioLogado);
  const [catItens, setCatItens] = useState<CatalogoItem[]>(() => catalogoServidor);
  const [catEditadoLocalmente, setCatEditadoLocalmente] = useState(false);
  const [catProdNome, setCatProdNome] = useState('');
  const [catProdPreco, setCatProdPreco] = useState('');
  const [catProdDesc, setCatProdDesc] = useState('');
  const [catProdFoto, setCatProdFoto] = useState('');
  const [catSalvando, setCatSalvando] = useState(false);
  const [catErro, setCatErro] = useState('');
  const [catSucessoMsg, setCatSucessoMsg] = useState('');
  const [catComercioIdSalvo, setCatComercioIdSalvo] = useState('');
  const [catBaixandoImg, setCatBaixandoImg] = useState(false);

  const totalCatalogo =
    meuPlano?.planoAtivo === 'rubi'
      ? catEditadoLocalmente
        ? catItens.length
        : catItens.length > 0
          ? catItens.length
          : catalogoServidor.length
      : 0;

  useEffect(() => {
    setCatEditadoLocalmente(false);
    setCatItens([]);
    setCatComercioIdSalvo('');
    setVidResultado(null);
    setVidCotaLocal(null);
    setVidLinksHttp(null);
    setVidAcaoInfo(null);
    setVidSalvoMsg('');
    setVidErro('');
    setIaResultado(null);
    setIaErro('');
    setIaPublicadoSucesso(false);
    setModalIAPlano(null);
    setPagamentoAberto(null);
    setModalBloqueioPlano(null);
  }, [contaAtiva?.id, tokenUsuario]);

  const vidPreviewBlobUrl = React.useMemo(() => {
    const raw = vidResultado?.videoUrl || '';
    if (!raw) return '';
    if (!raw.startsWith('data:') || typeof URL === 'undefined') {
      return raw;
    }
    try {
      const ext =
        vidResultado?.extensao ||
        (vidResultado?.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      const blob = dataUrlParaBlob(raw, mimeLimpo);
      return URL.createObjectURL(blob);
    } catch {
      return vidResultado?.streamUrl || '';
    }
  }, [vidResultado?.videoUrl, vidResultado?.mimeType, vidResultado?.extensao, vidResultado?.streamUrl]);

  useEffect(() => {
    setVidPreviewTocando(false);
    if (!vidPreviewBlobUrl || !vidPreviewBlobUrl.startsWith('blob:') || typeof URL === 'undefined') {
      return;
    }
    return () => {
      URL.revokeObjectURL(vidPreviewBlobUrl);
    };
  }, [vidPreviewBlobUrl]);

  useEffect(() => {
    const el = vidPreviewRef.current;
    if (!el) return;
    el.muted = vidPreviewMudo;
    el.defaultMuted = vidPreviewMudo;
    if (vidPreviewMudo) {
      el.setAttribute('muted', '');
    } else {
      el.removeAttribute('muted');
      el.volume = 1;
    }
  }, [vidPreviewMudo, vidPreviewBlobUrl, vidLinksHttp?.streamUrl]);

  useEffect(() => {
    if (!vidResultado?.videoUrl) {
      setVidLinksHttp(null);
      return;
    }
    if (vidResultado.downloadUrl && vidResultado.streamUrl) {
      setVidLinksHttp({
        nomeArquivo:
          vidResultado.nomeArquivoDownload || montarNomeArquivoVideoRubi(vidResultado),
        downloadUrl: vidResultado.downloadUrl,
        streamUrl: vidResultado.streamUrl,
      });
      return;
    }
    let cancelado = false;
    void prepararLinksDownloadVideoRubi(vidResultado, tokenUsuario).then((links) => {
      if (!cancelado) setVidLinksHttp(links);
    });
    return () => {
      cancelado = true;
    };
  }, [
    vidResultado?.id,
    vidResultado?.videoUrl,
    vidResultado?.downloadUrl,
    vidResultado?.streamUrl,
    vidResultado?.nomeArquivoDownload,
    vidResultado?.comercioNome,
    vidResultado?.extensao,
    tokenUsuario,
  ]);

  useEffect(() => {
    if (meuPlano?.planoAtivo !== 'rubi') {
      if (!catEditadoLocalmente) setCatItens([]);
      if (vidResultado) setVidResultado(null);
      return;
    }
    if (!catEditadoLocalmente) {
      setCatItens(catalogoServidor);
    }
    const vidFallback = meuPlano?.videoGerado || comercioDaConta?.videoRubi || null;
    if (vidFallback && !vidResultado) {
      setVidResultado(vidFallback);
    }
    if (meuPlano?.pedidoAtual?.comercioId || meuPlano?.pedidoAtual?.id || comercioDaConta?.id) {
      setCatComercioIdSalvo(
        (atual) =>
          atual ||
          meuPlano?.pedidoAtual?.comercioId ||
          meuPlano?.pedidoAtual?.usuarioId ||
          comercioDaConta?.id ||
          meuPlano?.pedidoAtual?.id ||
          ''
      );
    }
  }, [
    meuPlano?.planoAtivo,
    catalogoServidor,
    catEditadoLocalmente,
    meuPlano?.videoGerado,
    meuPlano?.pedidoAtual,
    comercioDaConta?.videoRubi,
    comercioDaConta?.id,
    vidResultado,
  ]);

  useEffect(() => {
    if (nomeComercioLogado) {
      setIaComercio((atual) => atual || nomeComercioLogado);
      setVidComercio((atual) => atual || nomeComercioLogado);
      setCatComercio((atual) => atual || nomeComercioLogado);
    }
    if (whatsappComercioLogado) {
      setIaWhatsapp((atual) => atual || whatsappComercioLogado);
      setVidWhatsapp((atual) => atual || whatsappComercioLogado);
      setCatWhatsapp((atual) => atual || whatsappComercioLogado);
    }
  }, [nomeComercioLogado, whatsappComercioLogado]);

  const [pagamentoAberto, setPagamentoAberto] = useState<{
    plano: PlanoInfo;
    forma: FormaPagamento;
  } | null>(null);
  const [modalLoginComercioAberto, setModalLoginComercioAberto] = useState(false);
  const [modalVagasComercioAberto, setModalVagasComercioAberto] = useState(false);
  const [loginComercioInput, setLoginComercioInput] = useState('');
  const [senhaComercioInput, setSenhaComercioInput] = useState('');
  const [loginComercioEntrando, setLoginComercioEntrando] = useState(false);
  const [loginComercioErro, setLoginComercioErro] = useState('');
  const [pagNomeComercio, setPagNomeComercio] = useState('');
  const [pagWhatsapp, setPagWhatsapp] = useState('');
  const [pagEnviando, setPagEnviando] = useState(false);
  const [pagConfirmado, setPagConfirmado] = useState(false);
  const [pagErro, setPagErro] = useState('');
  const [pixCopiado, setPixCopiado] = useState(false);

  const [verificandoAcessoPlano, setVerificandoAcessoPlano] = useState(false);
  const [planoVerificadoSessao, setPlanoVerificadoSessao] = useState<'ouro' | 'rubi' | null>(null);
  const [modalEscolhaAcesso, setModalEscolhaAcesso] = useState<{
    titulo: string;
    descricao: string;
    planoId?: 'ouro' | 'rubi';
  } | null>(null);
  const [modalBloqueioPlano, setModalBloqueioPlano] = useState<{
    tipo: 'exclusivo_rubi' | 'sem_plano' | 'pendente' | 'ja_ativo' | 'erro';
    titulo: string;
    mensagem: string;
    planoAtivoAtual?: 'ouro' | 'rubi' | null;
  } | null>(null);

  // Estado do fluxo guiado em 3 etapas: Cadastro -> Plano -> Pagamento -> Concluído
  const [wizardAberto, setWizardAberto] = useState(false);
  const [wizardEtapa, setWizardEtapa] = useState<
    'cadastro' | 'plano' | 'pagamento' | 'concluido'
  >('cadastro');
  const [wizNomeComercio, setWizNomeComercio] = useState('');
  const [wizResponsavel, setWizResponsavel] = useState('');
  const [wizWhatsapp, setWizWhatsapp] = useState('');
  const [wizCategoria, setWizCategoria] = useState<string>(
    CATEGORIAS_COMERCIO[0]
  );
  const [wizLoginOuEmail, setWizLoginOuEmail] = useState('');
  const [wizSenha, setWizSenha] = useState('');
  const [wizConfirmarSenha, setWizConfirmarSenha] = useState('');
  const [wizPlanoId, setWizPlanoId] = useState<'ouro' | 'rubi'>('ouro');
  const [wizFormaPagamento, setWizFormaPagamento] =
    useState<FormaPagamento>('pix');
  const [wizValidandoLogin, setWizValidandoLogin] = useState(false);
  const [wizEnviando, setWizEnviando] = useState(false);
  const [wizErro, setWizErro] = useState('');
  const [wizPixCopiado, setWizPixCopiado] = useState(false);
  const [wizLoginCriado, setWizLoginCriado] = useState('');
  const [wizLoginCopiado, setWizLoginCopiado] = useState(false);
  const [wizPedidoInfo, setWizPedidoInfo] = useState<{
    planoNome: string;
    valor: string;
    forma: FormaPagamento;
  } | null>(null);

  const [wizRepCodigo, setWizRepCodigo] = useState<string>(() => {
    const propRep = (representanteCodigo || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 30);
    if (propRep) return propRep;
    try {
      return (
        localStorage.getItem('portal_indaiatuba_rep_v1') ||
        sessionStorage.getItem('portal_indaiatuba_rep_v1') ||
        ''
      )
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 30);
    } catch {
      return '';
    }
  });

  const [wizRepTravado, setWizRepTravado] = useState<boolean>(() => {
    const propRep = (representanteCodigo || '').trim();
    if (propRep) return true;
    try {
      const salvo =
        localStorage.getItem('portal_indaiatuba_rep_v1') ||
        sessionStorage.getItem('portal_indaiatuba_rep_v1');
      return Boolean(salvo && salvo.trim());
    } catch {
      return false;
    }
  });

  const [wizRepInfo, setWizRepInfo] = useState<{ nome: string; aprovado: boolean } | null>(null);
  const [wizRepValidando, setWizRepValidando] = useState(false);
  const [wizRepErro, setWizRepErro] = useState('');

  const validarRepresentante = useCallback(async (codigo: string) => {
    const codLimpo = (codigo || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 30);
    if (!codLimpo) {
      setWizRepInfo(null);
      setWizRepErro('');
      return null;
    }
    setWizRepValidando(true);
    setWizRepErro('');
    try {
      const resp = await fetch(`/api/representantes/consultar/${encodeURIComponent(codLimpo)}`);
      const data = (await resp.json().catch(() => ({}))) as {
        existe?: boolean;
        aprovado?: boolean;
        codigo?: string;
        nome?: string;
        erro?: string;
      };
      if (!resp.ok || !data.existe) {
        setWizRepInfo(null);
        setWizRepErro('Código do representante não encontrado.');
        return null;
      }
      if (!data.aprovado) {
        setWizRepInfo({ nome: data.nome || 'Representante', aprovado: false });
        setWizRepErro('Representante com cadastro pendente de aprovação do ADM.');
        return null;
      }
      setWizRepInfo({ nome: data.nome || 'Representante Oficial', aprovado: true });
      setWizRepErro('');
      return data;
    } catch {
      setWizRepErro('Erro ao verificar código do representante.');
      return null;
    } finally {
      setWizRepValidando(false);
    }
  }, []);

  useEffect(() => {
    if (representanteCodigo && representanteCodigo.trim()) {
      const limpo = representanteCodigo
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 30);
      setWizRepCodigo(limpo);
      setWizRepTravado(true);
      void validarRepresentante(limpo);
    } else if (wizRepCodigo.trim()) {
      void validarRepresentante(wizRepCodigo.trim());
    }
  }, [representanteCodigo, validarRepresentante]);


  const ehComercioSessao =
    typeof ehComercioLogado === 'boolean'
      ? ehComercioLogado
      : Boolean(tokenUsuario && contaAtiva && contaAtiva.tipo !== 'Monetizador');

  const statusPedidoAtual = (meuPlano?.pedidoAtual?.status || '').toLowerCase();
  const pedidoAtualEhPendente =
    ehComercioSessao &&
    !meuPlano?.planoAtivo &&
    Boolean(meuPlano?.pedidoAtual) &&
    (statusPedidoAtual === 'aguardando_pagamento' || statusPedidoAtual === 'pendente');
  const planoPendenteTipo: 'ouro' | 'rubi' | null = pedidoAtualEhPendente
    ? meuPlano?.pedidoAtual?.planoTipo === 'rubi' ||
      (meuPlano?.pedidoAtual?.plano || '').toLowerCase().includes('rubi')
      ? 'rubi'
      : 'ouro'
    : null;

  // Nunca herda planoVerificadoSessao de sessão anterior: respeita sempre o plano do comércio logado agora
  const planoAtivoEfetivo: 'ouro' | 'rubi' | null = ehComercioSessao
    ? meuPlano?.planoAtivo || planoVerificadoSessao || null
    : null;

  const vencimentoAtivoTexto = (() => {
    if (!planoAtivoEfetivo) return '';
    const vencIso = meuPlano?.dataVencimento || meuPlano?.pedidoAtual?.vencimentoEm;
    if (vencIso) {
      const dt = new Date(vencIso);
      if (!Number.isNaN(dt.getTime())) return dt.toLocaleDateString('pt-BR');
    }
    const baseIso =
      meuPlano?.dataInicio ||
      meuPlano?.pedidoAtual?.ativadoEm ||
      meuPlano?.pedidoAtual?.criadoEm;
    if (baseIso) {
      const dt = new Date(baseIso);
      if (!Number.isNaN(dt.getTime())) {
        dt.setMonth(dt.getMonth() + (planoAtivoEfetivo === 'rubi' ? 12 : 6));
        return dt.toLocaleDateString('pt-BR');
      }
    }
    return '';
  })();

  const botoesCriacaoBloqueadosComercio = ehComercioSessao && !planoAtivoEfetivo;

  useEffect(() => {
    setPlanoVerificadoSessao(ehComercioSessao ? meuPlano?.planoAtivo || null : null);
  }, [ehComercioSessao, meuPlano?.planoAtivo, contaAtiva?.id, tokenUsuario]);

  const [planoSelecionadoCadastro, setPlanoSelecionadoCadastro] = useState<'ouro' | 'rubi' | null>(null);
  const [cadNome, setCadNome] = useState('');
  const [cadLogin, setCadLogin] = useState('');
  const [cadWhatsapp, setCadWhatsapp] = useState('');
  const [cadEmail, setCadEmail] = useState('');
  const [cadSenha, setCadSenha] = useState('');
  const [cadCategoria, setCadCategoria] = useState<CategoriaComercio>('Restaurantes');
  const [cadEndereco, setCadEndereco] = useState('');
  const [cadBairro, setCadBairro] = useState('');
  const [cadDescricao, setCadDescricao] = useState('');
  const [cadFoto, setCadFoto] = useState('');
  const [cadErro, setCadErro] = useState('');
  const [cadSalvando, setCadSalvando] = useState(false);
  const [pagInlineForma, setPagInlineForma] = useState<FormaPagamento>('pix');
  const [pagInlineEnviando, setPagInlineEnviando] = useState(false);
  const [pagInlineConfirmado, setPagInlineConfirmado] = useState(false);
  const [pagInlineErro, setPagInlineErro] = useState('');
  const [pagInlinePixCopiado, setPagInlinePixCopiado] = useState(false);
  const codigoIndicacaoTravado = (codigoIndicadorInicial || '').trim().toUpperCase();

  const abrirWizardCadastroPlano = (
    planoId?: 'ouro' | 'rubi',
    forma?: FormaPagamento
  ) => {
    setModalEscolhaAcesso(null);
    setModalIAPlano(null);
    setPagamentoAberto(null);
    setModalBloqueioPlano(null);
    setModalLoginComercioAberto(false);
    setWizErro('');
    setCadErro('');
    if (forma === 'pix' || forma === 'cartao') {
      setPagInlineForma(forma);
    }
    setPlanoSelecionadoCadastro(planoId === 'rubi' ? 'rubi' : 'ouro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!abrirCadastroInicial) return;
    onCadastroInicialConsumido?.();
    const planoIdAlvo: PlanoId = abrirCadastroInicial.planoId || 'ouro';
    const formaAlvo: FormaPagamento = abrirCadastroInicial.forma || 'pix';
    if (ehComercioSessao) {
      const planoAlvo = PLANOS.find((p) => p.id === planoIdAlvo) || PLANOS[0];
      setPagamentoAberto({ plano: planoAlvo, forma: formaAlvo });
      setPagNomeComercio((atual) => atual || contaAtiva?.nome || '');
      setPagWhatsapp((atual) => atual || contaAtiva?.whatsapp || '');
      setPagConfirmado(false);
      setPagErro('');
      setPixCopiado(false);
      return;
    }
    abrirWizardCadastroPlano(planoIdAlvo, formaAlvo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abrirCadastroInicial?.nonce]);

  const aoSelecionarFotoCadastro = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setCadFoto(url);
      setCadErro('');
    } catch (err) {
      setCadErro(err instanceof Error ? err.message : 'Não foi possível ler a imagem.');
    }
  };

  const salvarCadastroComercioInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planoSelecionadoCadastro) return;
    const loginLimpo = cadLogin.trim().toLowerCase().replace(/\s+/g, '');
    if (
      !cadNome.trim() ||
      loginLimpo.length < 3 ||
      !cadWhatsapp.trim() ||
      !cadEmail.trim() ||
      cadSenha.length < 4 ||
      !cadEndereco.trim() ||
      !cadDescricao.trim()
    ) {
      setCadErro(
        'Preencha nome do comércio, login (mínimo 3 caracteres), WhatsApp, e-mail, senha (mínimo 4 caracteres), endereço e descrição.'
      );
      return;
    }
    if (!onSalvarComercio) {
      setCadErro('Função de cadastro indisponível no momento.');
      return;
    }
    setCadSalvando(true);
    setCadErro('');
    try {
      const planoIdSalvo = planoSelecionadoCadastro;
      await onSalvarComercio({
        nome: cadNome.trim(),
        login: loginLimpo,
        whatsapp: cadWhatsapp.trim(),
        email: cadEmail.trim(),
        senha: cadSenha,
        categoria: cadCategoria,
        endereco: cadEndereco.trim(),
        bairro: cadBairro.trim() || 'Centro',
        descricao: cadDescricao.trim(),
        foto: cadFoto,
        representanteCodigo: wizRepCodigo.trim() || representanteCodigo || undefined,
        planoEscolhido: planoIdSalvo,
      });
      setPlanoSelecionadoCadastro(null);
      setCadNome('');
      setCadLogin('');
      setCadWhatsapp('');
      setCadEmail('');
      setCadSenha('');
      setCadEndereco('');
      setCadBairro('');
      setCadDescricao('');
      setCadFoto('');
      setPagInlineForma('pix');
      setPagInlineConfirmado(false);
      setPagInlineErro('');
      setPagInlinePixCopiado(false);
      onPedidoCriado?.();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setCadErro(err instanceof Error ? err.message : 'Erro ao salvar cadastro.');
    } finally {
      setCadSalvando(false);
    }
  };

  const confirmarPagamentoInline = async (
    plano: PlanoInfo,
    forma: FormaPagamento
  ) => {
    const nomeCom = (contaAtiva?.nome || meuPlano?.pedidoAtual?.nomeComercio || '').trim();
    const whatsCom = (contaAtiva?.whatsapp || meuPlano?.pedidoAtual?.whatsapp || '').trim();
    if (!nomeCom || !whatsCom) {
      setPagInlineErro('Informe nome do comércio e WhatsApp na sua conta antes de pagar.');
      return;
    }
    setPagInlineEnviando(true);
    setPagInlineErro('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/pedido', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          plano: plano.nome,
          formaPagamento: forma,
          valor: forma === 'pix' ? plano.valorPix : plano.parcelado,
          nomeComercio: nomeCom,
          whatsapp: whatsCom,
          representanteCodigo: wizRepCodigo.trim() || representanteCodigo || undefined,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível registrar a forma de pagamento.');
      }
      setPagInlineConfirmado(true);
      onPedidoCriado?.();
    } catch (err) {
      setPagInlineErro(err instanceof Error ? err.message : 'Erro ao registrar pagamento.');
    } finally {
      setPagInlineEnviando(false);
    }
  };

  const avancarParaPlano = async (e: React.FormEvent) => {
    e.preventDefault();
    const nome = wizNomeComercio.trim();
    const respNome = wizResponsavel.trim();
    const whatsDigitos = normalizarDigitos(wizWhatsapp);
    const loginLimpo = wizLoginOuEmail.trim();
    if (!nome) {
      setWizErro('Informe o nome do comércio.');
      return;
    }
    if (!respNome) {
      setWizErro('Informe o nome do responsável.');
      return;
    }
    if (whatsDigitos.length < 8) {
      setWizErro('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (!wizCategoria.trim()) {
      setWizErro('Selecione a categoria do comércio.');
      return;
    }
    if (!loginLimpo) {
      setWizErro('Informe um login ou e-mail para sua conta de Comércio.');
      return;
    }
    if (wizSenha.length < 4) {
      setWizErro('A senha deve ter pelo menos 4 caracteres.');
      return;
    }
    if (wizSenha !== wizConfirmarSenha) {
      setWizErro('A confirmação de senha não confere com a senha.');
      return;
    }

    setWizValidandoLogin(true);
    setWizErro('');
    try {
      const resp = await fetch('/api/planos/validar-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ loginOuEmail: loginLimpo }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        disponivel?: boolean;
      };
      if (!resp.ok || payload.disponivel === false) {
        setWizErro(
          payload.erro ||
            'Este login ou e-mail já está em uso. Escolha outro para continuar.'
        );
        return;
      }
      setWizardEtapa('plano');
    } catch (err) {
      setWizErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível validar o login agora. Tente novamente.'
      );
    } finally {
      setWizValidandoLogin(false);
    }
  };

  const finalizarCadastroEPedido = async (formaEscolhida: FormaPagamento) => {
    const listaPlanos = planosExibidos.length > 0 ? planosExibidos : PLANOS;
    const planoSel =
      listaPlanos.find((p) => p.id === wizPlanoId) || listaPlanos[0] || PLANOS[0];
    const valorEscolhido =
      formaEscolhida === 'pix' ? planoSel.valorPix : planoSel.parcelado;

    setWizFormaPagamento(formaEscolhida);
    setWizEnviando(true);
    setWizErro('');
    try {
      const resp = await fetch('/api/planos/cadastrar-e-pedir', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          nomeComercio: wizNomeComercio.trim(),
          responsavel: wizResponsavel.trim(),
          whatsapp: wizWhatsapp.trim(),
          categoria: wizCategoria.trim(),
          loginOuEmail: wizLoginOuEmail.trim(),
          senha: wizSenha,
          confirmarSenha: wizConfirmarSenha,
          plano: planoSel.nome,
          planoId: planoSel.id,
          formaPagamento: formaEscolhida,
          valor: valorEscolhido,
          representanteCodigo: wizRepCodigo.trim() || representanteCodigo || undefined,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        login?: string;
        loginInformado?: string;
      };
      if (!resp.ok) {
        throw new Error(
          payload.erro || 'Não foi possível concluir o cadastro e registrar o pedido.'
        );
      }
      setWizLoginCriado(
        payload.loginInformado || payload.login || wizLoginOuEmail.trim()
      );
      setWizPedidoInfo({
        planoNome: planoSel.nome,
        valor: valorEscolhido,
        forma: formaEscolhida,
      });
      setWizardEtapa('concluido');
      onPedidoCriado?.();
    } catch (err) {
      setWizErro(
        err instanceof Error
          ? err.message
          : 'Erro ao registrar cadastro e pedido no Supabase.'
      );
    } finally {
      setWizEnviando(false);
    }
  };

  const gerarCodigoPixPorPlano = (planoId: 'ouro' | 'rubi') =>
    planoId === 'rubi'
      ? '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-rubi5204000053039865406598.805802BR5925PORTAL COMERCIAL INDAIATUBA6304RUBI'
      : '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-ouro5204000053039865406299.405802BR5925PORTAL COMERCIAL INDAIATUBA6304OURO';

  const copiarPixWizard = async () => {
    try {
      await navigator.clipboard.writeText(gerarCodigoPixPorPlano(wizPlanoId));
      setWizPixCopiado(true);
      window.setTimeout(() => setWizPixCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  const copiarLoginWizard = async () => {
    if (!wizLoginCriado) return;
    try {
      await navigator.clipboard.writeText(wizLoginCriado);
      setWizLoginCopiado(true);
      window.setTimeout(() => setWizLoginCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  const rolarParaPlanos = () => {
    const el = document.getElementById('planos-assinatura-lista');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const verificarPlanoServidor = async (): Promise<MeuPlanoStatus | null> => {
    try {
      const headers: Record<string, string> = {};
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/meu', {
        credentials: 'include',
        cache: 'no-store',
        headers,
      });
      if (!resp.ok) {
        return null;
      }
      const payload = (await resp.json()) as MeuPlanoStatus;
      setPlanoVerificadoSessao(payload?.planoAtivo || null);
      onMeuPlanoAtualizado?.(payload);
      return payload;
    } catch {
      return null;
    }
  };

  const abrirModalIAComPlano = async (plano: PlanoInfo, abaInicial: AbaModalRubi = 'anuncio') => {
    // 1. Não logado como Comércio: nunca abre formulário nem Pix direto
    if (!ehComercioSessao) {
      setModalIAPlano(null);
      setPagamentoAberto(null);
      setModalBloqueioPlano(null);
      setModalEscolhaAcesso({
        titulo:
          abaInicial === 'video'
            ? 'Entrar ou assinar para Criar Vídeo'
            : abaInicial === 'catalogo'
            ? 'Entrar ou assinar para Criar Catálogo'
            : 'Entrar ou assinar para Criar Anúncio',
        descricao:
          'A criação de anúncios, vídeos e catálogos é liberada somente após entrar como Comércio ou fazer cadastro e assinar um plano com pagamento confirmado pelo ADM.',
        planoId: plano.id,
      });
      return;
    }

    // 2. Sempre confere login e plano ativo atual direto no Supabase (sem usar cache antigo)
    setModalEscolhaAcesso(null);
    setModalBloqueioPlano(null);
    setPagamentoAberto(null);
    setVerificandoAcessoPlano(true);
    let statusServidor: MeuPlanoStatus | null = null;
    try {
      statusServidor = await verificarPlanoServidor();
    } finally {
      setVerificandoAcessoPlano(false);
    }

    const planoAtivo = statusServidor?.planoAtivo || null;
    const rubiPlano = planosExibidos.find((p) => p.id === 'rubi') || PLANOS[1];
    const ouroPlano = planosExibidos.find((p) => p.id === 'ouro') || PLANOS[0];

    // 3. Sem plano ativo, pendente ou vencido: nunca abre formulário
    if (!planoAtivo) {
      setModalIAPlano(null);
      const statusPedido = (statusServidor?.pedidoAtual?.status || '').toLowerCase();
      if (statusPedido === 'aguardando_pagamento' || statusPedido === 'pendente') {
        const ehPedRubi =
          statusServidor?.pedidoAtual?.planoTipo === 'rubi' ||
          (statusServidor?.pedidoAtual?.plano || '').toLowerCase().includes('rubi');
        setModalBloqueioPlano({
          tipo: 'pendente',
          titulo: ehPedRubi
            ? 'Seu plano Rubi está Pendente'
            : 'Seu plano Ouro está Pendente',
          mensagem: ehPedRubi
            ? 'Seu plano Rubi Pendente, aguardando confirmação do ADM. A criação será liberada após a confirmação do pagamento.'
            : 'Seu plano Ouro Pendente, aguardando confirmação do ADM. A criação será liberada após a confirmação do pagamento.',
        });
      } else {
        setModalBloqueioPlano({
          tipo: 'sem_plano',
          titulo: 'Assine um plano para liberar a criação',
          mensagem:
            'Sua conta de Comércio ainda não possui plano ativo (ou o plano venceu). Assine o Plano Ouro ou Rubi e aguarde a confirmação do ADM para liberar a criação.',
        });
      }
      return;
    }

    // 4. Ouro ativo: libera SOMENTE Criar Anúncio; Vídeo e Catálogo ficam bloqueados como exclusivo Rubi
    if (
      planoAtivo === 'ouro' &&
      (abaInicial === 'video' || abaInicial === 'catalogo' || abaInicial === 'meus_videos')
    ) {
      setModalIAPlano(null);
      setModalBloqueioPlano({
        tipo: 'exclusivo_rubi',
        titulo: 'Bloqueado — exclusivo Rubi',
        mensagem:
          'Seu Plano Ouro ativo libera Criar Anúncio. Criar Vídeo, Criar Catálogo e Meus Vídeos são exclusivos do Plano Rubi ativo.',
        planoAtivoAtual: 'ouro',
      });
      return;
    }

    // 5. Plano ativo confirmado: nunca abre Pix, abre direto o formulário do plano dele
    const planoDestino = planoAtivo === 'rubi' ? rubiPlano : ouroPlano;
    const nomeInicial = nomeComercioLogado || statusServidor?.pedidoAtual?.nomeComercio || '';
    const whatsInicial = whatsappComercioLogado || statusServidor?.pedidoAtual?.whatsapp || '';

    setModalIAPlano(planoDestino);
    setAbaModalRubi(planoAtivo === 'rubi' ? abaInicial : 'anuncio');
    setIaComercio((atual) => atual || nomeInicial);
    setIaWhatsapp((atual) => atual || whatsInicial);
    setIaErro('');
    setIaErroPublicar('');
    setIaPublicadoSucesso(false);
    setIaAvisoSalvamento('');
    setIaSalvoNoSupabase(false);
    setIaResultado(null);
    setIaFormatoPreview('status');

    if (planoAtivo === 'rubi') {
      setVidComercio((atual) => atual || nomeInicial);
      setVidWhatsapp((atual) => atual || whatsInicial);
      setVidErro('');
      setVidSalvoMsg('');

      setCatComercio((atual) => atual || nomeInicial);
      setCatWhatsapp((atual) => atual || whatsInicial);
      setCatErro('');
      setCatSucessoMsg('');
      const catalogoAtual =
        Array.isArray(statusServidor?.catalogo) && statusServidor.catalogo.length > 0
          ? statusServidor.catalogo
          : catalogoServidor;
      if (!catEditadoLocalmente && catalogoAtual.length > 0 && catItens.length === 0) {
        setCatItens(catalogoAtual);
      }
    }
  };

  useEffect(() => {
    if (!abaInicialRubi) return;
    const rubiPlano =
      planosExibidos.find((p) => p.id === 'rubi') || PLANOS[1];
    void abrirModalIAComPlano(rubiPlano, abaInicialRubi.aba);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abaInicialRubi?.nonce]);

  const executarGeracaoAnuncio = async (forcarModeloPortal = false) => {
    const comercioLimpo = iaComercio.trim();
    const ofertaLimpa = iaOferta.trim();
    const whatsappLimpo = iaWhatsapp.trim() || contaAtiva?.whatsapp || '';

    if (!comercioLimpo || !ofertaLimpa) {
      setIaErro('Informe o nome do comércio e o que você deseja anunciar.');
      return;
    }

    setIaGerando(true);
    setIaErro('');
    setIaErroPublicar('');
    setIaPublicadoSucesso(false);
    setIaAvisoSalvamento('');
    setIaSalvoNoSupabase(false);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 30000);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }

      const planoAlvo: 'ouro' | 'rubi' =
        meuPlano?.planoAtivo === 'rubi' || modalIAPlano?.id === 'rubi' ? 'rubi' : 'ouro';

      const resp = await fetch('/api/planos/criar-com-ia', {
        method: 'POST',
        credentials: 'include',
        signal: controller.signal,
        headers,
        body: JSON.stringify({
          comercioNome: comercioLimpo,
          categoria: iaCategoria,
          oferta: ofertaLimpa,
          precoPromocao: iaPrecoPromocao.trim(),
          whatsapp: whatsappLimpo,
          plano: planoAlvo === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
          forcarModeloPortal,
        }),
      });

      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        titulo?: string;
        texto?: string;
        precoPromocao?: string;
        chamadaWhatsapp?: string;
        usouModeloPortal?: boolean;
      };

      if (!resp.ok) {
        throw new Error(
          payload.erro || 'Não foi possível gerar o anúncio com a IA neste momento.'
        );
      }

      const whatsDig = whatsappLimpo.replace(/\D/g, '');
      const whatsFormatado = whatsDig.length >= 10 ? formatarWhatsappExibicao(whatsappLimpo) : '';
      const tituloFinal =
        payload.titulo?.trim() ||
        (ofertaLimpa.length <= 52 ? ofertaLimpa : `${iaCategoria} em Indaiatuba`);
      const precoFinal =
        payload.precoPromocao?.trim() || iaPrecoPromocao.trim() || 'Oferta Especial';
      const textoFinal =
        payload.texto?.trim() ||
        `${ofertaLimpa}. Atendimento rápido e direto em Indaiatuba!`;
      const chamadaFinal = whatsFormatado
        ? `Chamar no WhatsApp ${whatsFormatado}`
        : payload.chamadaWhatsapp?.trim() || 'Chamar no WhatsApp';

      const banners = gerarBannersAnuncioPortal({
        comercioNome: comercioLimpo,
        categoria: iaCategoria,
        titulo: tituloFinal,
        texto: textoFinal,
        precoPromocao: precoFinal,
        chamadaWhatsapp: chamadaFinal,
        whatsapp: whatsappLimpo,
        plano: planoAlvo,
      });

      const anuncioCompleto: AnuncioPlanoGerado = {
        titulo: tituloFinal,
        texto: textoFinal,
        precoPromocao: precoFinal,
        chamadaWhatsapp: chamadaFinal,
        comercioNome: comercioLimpo,
        categoria: iaCategoria,
        whatsapp: whatsappLimpo,
        plano: planoAlvo,
        bannerEmpresas: banners.bannerEmpresas,
        bannerStatus: banners.bannerStatus,
        usouModeloPortal: Boolean(payload.usouModeloPortal || forcarModeloPortal),
        geradoEm: new Date().toISOString(),
        pedidoPlanoId: meuPlano?.pedidoAtual?.id,
      };

      setIaResultado(anuncioCompleto);

      // Persistir anúncio gerado no Supabase vinculado ao comércio e ao plano ativo
      try {
        const respSave = await fetch('/api/planos/salvar-anuncio-gerado', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify(anuncioCompleto),
        });
        const savePayload = (await respSave.json().catch(() => ({}))) as {
          ok?: boolean;
          salvoNoSupabase?: boolean;
          aviso?: string;
          erro?: string;
        };
        if (respSave.ok && savePayload.salvoNoSupabase) {
          setIaSalvoNoSupabase(true);
        } else if (savePayload.aviso || savePayload.erro) {
          setIaAvisoSalvamento(
            savePayload.aviso ||
              savePayload.erro ||
              'Prévia pronta; clique em Publicar no Portal para gravar na vitrine.'
          );
        }
      } catch {
        setIaAvisoSalvamento('Prévia gerada; ao publicar, ela será gravada na vitrine do Supabase.');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setIaErro(
          'Tempo limite de 30 segundos atingido. O carregamento foi interrompido para não travar — toque em "Gerar com Modelo Pronto do Portal" abaixo.'
        );
      } else {
        setIaErro(
          err instanceof Error
            ? err.message
            : 'Erro ao gerar anúncio com IA. Tente novamente ou use o Modelo Pronto do Portal.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIaGerando(false);
    }
  };

  const gerarAnuncioComIA = async (e: React.FormEvent) => {
    e.preventDefault();
    await executarGeracaoAnuncio(false);
  };

  const baixarBannerAtual = () => {
    if (!iaResultado) return;
    const slug = iaResultado.comercioNome
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'anuncio';
    if (iaFormatoPreview === 'status') {
      baixarDataUrlImagem(iaResultado.bannerStatus, `${slug}-status-whatsapp.jpg`);
    } else {
      baixarDataUrlImagem(iaResultado.bannerEmpresas, `${slug}-carrossel-empresas.jpg`);
    }
  };

  const compartilharNoWhatsapp = async () => {
    if (!iaResultado) return;
    const urlPortal = typeof window !== 'undefined' ? window.location.origin : '';
    const msgCompleta = [
      `*${iaResultado.comercioNome}* (${iaResultado.categoria})`,
      `🔥 *${iaResultado.titulo}*`,
      `💰 *${iaResultado.precoPromocao}*`,
      '',
      iaResultado.texto,
      '',
      `📲 ${iaResultado.chamadaWhatsapp}`,
      iaResultado.whatsapp ? `WhatsApp: ${iaResultado.whatsapp}` : '',
      urlPortal ? `Veja no INDAIÁ NEWS — Portal de Indaiatuba: ${urlPortal}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const imgAtual =
      iaFormatoPreview === 'status' ? iaResultado.bannerStatus : iaResultado.bannerEmpresas;
    const arquivo = dataUrlParaFile(
      imgAtual,
      iaFormatoPreview === 'status' ? 'banner-status.jpg' : 'banner-empresas.jpg'
    );

    if (
      arquivo &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      (!navigator.canShare || navigator.canShare({ files: [arquivo] }))
    ) {
      try {
        await navigator.share({
          title: iaResultado.titulo,
          text: msgCompleta,
          files: [arquivo],
        });
        return;
      } catch {
        // segue para wa.me
      }
    }

    const urlWa = `https://wa.me/?text=${encodeURIComponent(msgCompleta)}`;
    window.open(urlWa, '_blank', 'noopener,noreferrer');
  };

  const publicarAnuncioGeradoNoPortal = async () => {
    if (!iaResultado) return;

    setIaPublicando(true);
    setIaErroPublicar('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/publicar-anuncio', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(iaResultado),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        publicacao?: Publicacao;
        comercios?: Comercio[];
        tempoReal?: EventoTempoReal[];
        tempoRealIA?: AtualizacaoTempoRealIA[];
      };

      if (!resp.ok || !payload.publicacao) {
        throw new Error(
          payload.erro || 'Não foi possível salvar e publicar o anúncio no Supabase.'
        );
      }

      setIaPublicadoSucesso(true);
      setIaSalvoNoSupabase(true);
      onAnuncioPublicado?.({
        publicacao: payload.publicacao,
        comercios: payload.comercios,
        tempoReal: payload.tempoReal,
        tempoRealIA: payload.tempoRealIA,
      });
      onPedidoCriado?.();
      if (onIrEmpresas) {
        setModalIAPlano(null);
        onIrEmpresas();
      }
    } catch (err) {
      setIaErroPublicar(
        err instanceof Error
          ? err.message
          : 'Erro ao salvar anúncio no Supabase. Tente novamente.'
      );
    } finally {
      setIaPublicando(false);
    }
  };

  // --- FUNÇÕES EXCLUSIVAS PLANO RUBI: CRIAR VÍDEO (10s VERTICAL) ---
  const selecionarLogoVideoRubi = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimidaRubi(arq, 640);
      setVidLogoFoto(url);
      setVidErro('');
    } catch (err) {
      setVidErro(
        err instanceof Error ? err.message : 'Erro ao carregar logo ou foto.'
      );
    }
  };

  const gerarESalvarVideoRubi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (planoAtivoEfetivo !== 'rubi') {
      setVidErro('Bloqueado — exclusivo Rubi. Ative o Plano Rubi para criar vídeos.');
      setModalIAPlano(null);
      setModalBloqueioPlano({
        tipo: planoAtivoEfetivo === 'ouro' ? 'exclusivo_rubi' : 'sem_plano',
        titulo:
          planoAtivoEfetivo === 'ouro'
            ? 'Bloqueado — exclusivo Rubi'
            : 'Plano Rubi ativo necessário',
        mensagem:
          planoAtivoEfetivo === 'ouro'
            ? 'Seu Plano Ouro ativo libera Criar Anúncio. Criar Vídeo é exclusivo do Plano Rubi ativo.'
            : 'A criação de vídeo é liberada somente após entrar como Comércio com Plano Rubi ativo confirmado pelo ADM.',
        planoAtivoAtual: planoAtivoEfetivo,
      });
      return;
    }

    const nome = vidComercio.trim();
    const titulo = vidTitulo.trim();
    const preco = vidPreco.trim();
    const texto = vidTexto.trim();
    const whatsapp = vidWhatsapp.trim();

    if (!nome || (!texto && !titulo)) {
      setVidErro(
        'Preencha o nome da empresa e o Texto do vídeo para gerar o vídeo.'
      );
      return;
    }

    if (atingiuLimiteVideos) {
      setVidErro(
        `Você atingiu o limite de ${limiteVideosMes} vídeos neste mês.${
          dataLiberacaoVideos ? ` Novo limite libera em ${dataLiberacaoVideos}.` : ''
        } Anúncios e catálogos continuam liberados.`
      );
      return;
    }

    setVidGerando(true);
    setVidPosicaoFila(0);
    setVidProgresso(6);
    setVidEtapa('Enviando dados ao servidor...');
    setVidErro('');
    setVidSalvoMsg('');
    setVidAcaoInfo(null);
    setVidConfirmandoExclusao(false);
    setVidResultado(null);
    setVidPreviewMudo(false);

    try {
      const res = await gerarVideoRubiServidorApi({
        comercioNome: nome,
        logoFoto: vidLogoFoto || undefined,
        titulo,
        preco,
        texto,
        whatsapp,
        mostrarWhatsapp: vidMostrarWhatsapp,
        trilhaAudio: vidTrilhaAudio,
        lerTextoComVoz: vidLerVoz,
        comercioId: meuPlano?.pedidoAtual?.comercioId || contaAtiva?.id,
        pedidoPlanoId: meuPlano?.pedidoAtual?.id,
        tokenUsuario,
        onProgresso: (pct) => setVidProgresso(pct),
        onEtapa: (etapa) => setVidEtapa(etapa),
        onFilaStatus: ({ status, posicaoFila }) => {
          setVidPosicaoFila(status === 'na_fila' ? Math.max(1, posicaoFila) : 0);
        },
      });

      if (typeof res.videosNoMes === 'number') {
        setVidCotaLocal({
          videosNoMes: res.videosNoMes,
          limiteMensal: res.limiteMensal || 30,
          dataLiberacao: res.dataLiberacao || dataLiberacaoVideos,
        });
      }

      const salvo = res.videoGerado;
      const salvoRascunho: VideoRubiGerado = {
        ...salvo,
        rascunho: !salvo.publicacaoId,
      };
      void salvarRascunhoVideoEmIdentificadores(
        [
          contaAtiva?.id,
          catComercioIdSalvo,
          meuPlano?.pedidoAtual?.comercioId,
          meuPlano?.pedidoAtual?.id,
          salvoRascunho.pedidoPlanoId,
          salvoRascunho.whatsapp,
          catWhatsapp,
          vidWhatsapp,
          meuPlano?.pedidoAtual?.whatsapp,
          contaAtiva?.whatsapp,
          salvoRascunho.comercioNome,
          catComercio,
          vidComercio,
          meuPlano?.pedidoAtual?.nomeComercio,
          contaAtiva?.nome,
        ],
        salvoRascunho
      );

      setVidResultado(salvoRascunho);
      setVidPreviewMudo(false);
      setVidPreviewTocando(false);
      if (salvoRascunho.downloadUrl || salvoRascunho.streamUrl) {
        setVidLinksHttp({
          nomeArquivo:
            salvoRascunho.nomeArquivoDownload ||
            montarNomeArquivoVideoRubi(salvoRascunho),
          downloadUrl: salvoRascunho.downloadUrl,
          streamUrl: salvoRascunho.streamUrl,
        });
      }

      if (res.salvoNoSupabase) {
        setVidSalvoMsg('Vídeo MP4 salvo como Rascunho em Conta → Meus Vídeos!');
      } else if (res.avisoSalvamento) {
        setVidSalvoMsg(`Vídeo MP4 salvo como Rascunho no aparelho! (${res.avisoSalvamento})`);
      } else {
        setVidSalvoMsg('Vídeo MP4 salvo como Rascunho em Conta → Meus Vídeos!');
      }

      onVideoRubiSalvo?.({ videoGerado: salvoRascunho, comercios: res.comercios });
      onPedidoCriado?.();
    } catch (err) {
      setVidErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar o arquivo de vídeo MP4 no servidor.'
      );
    } finally {
      setVidPosicaoFila(0);
      setVidGerando(false);
    }
  };

  const obterVideoComLinks = (): VideoRubiGerado | null => {
    if (!vidResultado) return null;
    return {
      ...vidResultado,
      downloadUrl: vidResultado.downloadUrl || vidLinksHttp?.downloadUrl,
      streamUrl: vidResultado.streamUrl || vidLinksHttp?.streamUrl,
      nomeArquivoDownload:
        vidResultado.nomeArquivoDownload || vidLinksHttp?.nomeArquivo,
    };
  };

  const executarDownloadVideoRubi = async () => {
    const alvo = obterVideoComLinks();
    if (!alvo) return;
    setVidBaixando(true);
    setVidErro('');
    setVidAcaoInfo(null);
    try {
      const res = await baixarVideoRubi(alvo, tokenUsuario);
      setVidAcaoInfo({
        tipo: 'sucesso',
        mensagem: res.mensagem,
        streamUrl: res.streamUrl || vidLinksHttp?.streamUrl,
        downloadUrl: res.downloadUrl || vidLinksHttp?.downloadUrl,
        nomeArquivo: res.nomeArquivo,
      });
    } catch (err) {
      setVidErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível baixar o arquivo de vídeo. Tente abrir em nova aba.'
      );
    } finally {
      setVidBaixando(false);
    }
  };

  const compartilharVideoRubiWhatsapp = async () => {
    const alvo = obterVideoComLinks();
    if (!alvo) return;
    setVidErro('');
    setVidAcaoInfo(null);
    try {
      const res = await compartilharArquivoVideoRubi(alvo, tokenUsuario);
      if (res.cancelado) return;
      setVidAcaoInfo({
        tipo: res.enviadoComArquivo ? 'sucesso' : 'aviso',
        mensagem: res.mensagem,
        streamUrl: res.streamUrl || vidLinksHttp?.streamUrl,
        downloadUrl: res.downloadUrl || vidLinksHttp?.downloadUrl,
        nomeArquivo: res.nomeArquivo,
      });
    } catch (err) {
      setVidErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível compartilhar o arquivo de vídeo pelo navegador.'
      );
    }
  };

  const publicarVideoRubiNoPortal = async () => {
    const alvo = obterVideoComLinks();
    if (!alvo) return;
    setVidPublicando(true);
    setVidErro('');
    setVidAcaoInfo(null);
    try {
      const res = await publicarVideoRubiServidorApi({
        videoGerado: alvo,
        comercioId: meuPlano?.pedidoAtual?.comercioId || contaAtiva?.id,
        pedidoPlanoId: alvo.pedidoPlanoId || meuPlano?.pedidoAtual?.id,
        tokenUsuario,
      });
      const idsContaPub = [
        contaAtiva?.id,
        catComercioIdSalvo,
        meuPlano?.pedidoAtual?.comercioId,
        meuPlano?.pedidoAtual?.id,
        res.videoGerado.pedidoPlanoId,
        res.videoGerado.whatsapp,
        catWhatsapp,
        vidWhatsapp,
        meuPlano?.pedidoAtual?.whatsapp,
        contaAtiva?.whatsapp,
        res.videoGerado.comercioNome,
        catComercio,
        vidComercio,
        meuPlano?.pedidoAtual?.nomeComercio,
        contaAtiva?.nome,
      ];
      void removerRascunhoVideoPorIdentificadores(idsContaPub, res.videoGerado.id);
      if (alvo.id && alvo.id !== res.videoGerado.id) {
        void removerRascunhoVideoPorIdentificadores(idsContaPub, alvo.id);
      }
      setVidResultado(res.videoGerado);
      setVidSalvoMsg('Vídeo publicado no feed, em Empresas e em Minhas Publicações!');
      setVidAcaoInfo({
        tipo: 'sucesso',
        mensagem: 'Vídeo publicado no Portal! Ele permanece salvo em Minhas Publicações.',
        streamUrl: res.videoGerado.streamUrl || vidLinksHttp?.streamUrl,
        downloadUrl: res.videoGerado.downloadUrl || vidLinksHttp?.downloadUrl,
        nomeArquivo: res.videoGerado.nomeArquivoDownload || vidLinksHttp?.nomeArquivo,
      });
      onVideoRubiPublicado?.(res);
      onPedidoCriado?.();
    } catch (err) {
      setVidErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível publicar o vídeo no Portal.'
      );
    } finally {
      setVidPublicando(false);
    }
  };

  const confirmarExcluirVideoRubi = async () => {
    if (!vidResultado) return;
    setVidExcluindo(true);
    setVidErro('');
    setVidAcaoInfo(null);
    try {
      const res = await excluirVideoRubiServidorApi({
        videoId: vidResultado.id,
        publicacaoId: vidResultado.publicacaoId,
        pedidoPlanoId: vidResultado.pedidoPlanoId || meuPlano?.pedidoAtual?.id,
        comercioId: meuPlano?.pedidoAtual?.comercioId || contaAtiva?.id,
        comercioNome: vidResultado.comercioNome || vidComercio,
        whatsapp: vidResultado.whatsapp || vidWhatsapp,
        tokenUsuario,
      });
      const idRemovido = vidResultado.id;
      const idsContaDel = [
        contaAtiva?.id,
        catComercioIdSalvo,
        meuPlano?.pedidoAtual?.comercioId,
        meuPlano?.pedidoAtual?.id,
        vidResultado.pedidoPlanoId,
        vidResultado.whatsapp,
        catWhatsapp,
        vidWhatsapp,
        meuPlano?.pedidoAtual?.whatsapp,
        contaAtiva?.whatsapp,
        vidResultado.comercioNome,
        catComercio,
        vidComercio,
        meuPlano?.pedidoAtual?.nomeComercio,
        contaAtiva?.nome,
      ];
      void removerRascunhoVideoPorIdentificadores(idsContaDel, idRemovido);
      setVidResultado(null);
      setVidLinksHttp(null);
      setVidSalvoMsg('');
      setVidConfirmandoExclusao(false);
      onVideoRubiExcluido?.({
        videoId: idRemovido,
        publicacoesRemovidas: res.publicacoesRemovidas,
        comercios: res.comercios,
      });
      onPedidoCriado?.();
    } catch (err) {
      setVidErro(
        err instanceof Error ? err.message : 'Erro ao excluir o vídeo.'
      );
    } finally {
      setVidExcluindo(false);
    }
  };

  const tocarPreviaVideoComSom = () => {
    const el = vidPreviewRef.current;
    if (!el) return;
    setVidErro('');
    if (!el.paused && !el.muted && !vidPreviewMudo) {
      el.pause();
      return;
    }
    setVidPreviewMudo(false);
    el.muted = false;
    el.defaultMuted = false;
    el.removeAttribute('muted');
    el.volume = 1;
    if (el.readyState === 0) {
      el.load();
    }
    try {
      el.currentTime = 0;
    } catch {
      // segue se stream ainda inicializando
    }
    const prom = el.play();
    if (prom && typeof prom.catch === 'function') {
      prom.catch((err) => {
        setVidErro(
          err instanceof Error && err.message
            ? `Não foi possível iniciar a prévia com som (${err.message}). Toque no Play dentro do vídeo.`
            : 'Não foi possível iniciar a prévia com som. Toque no Play dentro do vídeo.'
        );
      });
    }
  };

  const alternarMudoPreviaVideo = (ev: React.MouseEvent) => {
    ev.stopPropagation();
    const el = vidPreviewRef.current;
    const proximoMudo = !vidPreviewMudo;
    setVidPreviewMudo(proximoMudo);
    if (el) {
      el.muted = proximoMudo;
      el.defaultMuted = proximoMudo;
      if (proximoMudo) {
        el.setAttribute('muted', '');
      } else {
        el.removeAttribute('muted');
        el.volume = 1;
        if (el.paused) {
          void el.play().catch(() => undefined);
        }
      }
    }
  };

  // --- FUNÇÕES EXCLUSIVAS PLANO RUBI: CRIAR CATÁLOGO (ATÉ 20 PRODUTOS) ---
  const selecionarFotoProdutoCatalogo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimidaRubi(arq, 640);
      setCatProdFoto(url);
      setCatErro('');
    } catch (err) {
      setCatErro(
        err instanceof Error ? err.message : 'Erro ao carregar foto do produto.'
      );
    }
  };

  const persistirCatalogoRubiNoSupabase = async (
    novaLista: CatalogoItem[],
    msgSucesso: string
  ): Promise<boolean> => {
    const nomeLimpo = catComercio.trim() || contaAtiva?.nome || '';
    const whatsLimpo = catWhatsapp.trim() || contaAtiva?.whatsapp || '';

    if (!nomeLimpo) {
      setCatErro('Informe o nome do comércio antes de salvar o catálogo.');
      return false;
    }

    setCatSalvando(true);
    setCatErro('');
    setCatSucessoMsg('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/catalogo', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          comercioNome: nomeLimpo,
          whatsapp: whatsLimpo,
          comercioId: meuPlano?.pedidoAtual?.comercioId || contaAtiva?.id,
          pedidoPlanoId: meuPlano?.pedidoAtual?.id,
          catalogo: novaLista.slice(0, 20),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        catalogo?: CatalogoItem[];
        comercioId?: string;
        comercios?: Comercio[];
      };
      if (!resp.ok) {
        throw new Error(
          payload.erro || 'Não foi possível salvar o catálogo no Supabase.'
        );
      }
      const listaFinal = Array.isArray(payload.catalogo)
        ? payload.catalogo
        : novaLista;
      setCatItens(listaFinal);
      if (payload.comercioId) {
        setCatComercioIdSalvo(payload.comercioId);
      }
      setCatSucessoMsg(msgSucesso);
      onCatalogoPublicado?.({
        catalogo: listaFinal,
        comercioId: payload.comercioId,
        comercios: payload.comercios,
      });
      onPedidoCriado?.();
      return true;
    } catch (err) {
      setCatErro(
        err instanceof Error
          ? err.message
          : 'Erro ao salvar catálogo no Supabase.'
      );
      return false;
    } finally {
      setCatSalvando(false);
    }
  };

  const adicionarProdutoAoCatalogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (catItens.length >= 20) {
      setCatErro('Limite máximo de 20 produtos atingido neste catálogo.');
      return;
    }
    const nomeProd = catProdNome.trim();
    const precoProd = catProdPreco.trim();
    if (!nomeProd || !precoProd) {
      setCatErro('Informe o nome e o preço do produto.');
      return;
    }
    const novoProduto: CatalogoItem = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: nomeProd,
      preco: precoProd,
      descricao: catProdDesc.trim() || undefined,
      foto: catProdFoto || undefined,
    };
    const proximaLista = [...catItens, novoProduto].slice(0, 20);
    setCatEditadoLocalmente(true);
    setCatItens(proximaLista);
    setCatProdNome('');
    setCatProdPreco('');
    setCatProdDesc('');
    setCatProdFoto('');
    await persistirCatalogoRubiNoSupabase(
      proximaLista,
      `Produto "${novoProduto.nome}" salvo no Catálogo Rubi (${proximaLista.length}/20)!`
    );
  };

  const removerProdutoDoCatalogo = async (id: string) => {
    const proxima = catItens.filter((it) => it.id !== id);
    setCatEditadoLocalmente(true);
    setCatItens(proxima);
    await persistirCatalogoRubiNoSupabase(
      proxima,
      'Produto removido e catálogo atualizado no Supabase.'
    );
  };

  const linkCatalogoAtual = montarLinkCatalogoPublico(
    catComercioIdSalvo ||
      meuPlano?.pedidoAtual?.comercioId ||
      meuPlano?.pedidoAtual?.id ||
      catComercio.trim()
  );

  const compartilharCatalogoRubiWhatsapp = () => {
    const nome = catComercio.trim() || 'Meu Comércio';
    const msg = [
      `🛍️ *Catálogo Oficial — ${nome}*`,
      catItens.length > 0
        ? `Veja nossos ${catItens.length} produtos disponíveis:`
        : '',
      ...catItens
        .slice(0, 5)
        .map((p) => `• ${p.nome}${p.preco ? ` — ${p.preco}` : ''}`),
      '',
      `📲 Acesse o catálogo e peça no WhatsApp:`,
      linkCatalogoAtual,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const baixarCatalogoRubiImagem = async () => {
    if (catItens.length === 0) return;
    setCatBaixandoImg(true);
    setCatErro('');
    try {
      const nome = catComercio.trim() || 'Comércio Rubi';
      const dataUrl = await gerarImagemCatalogoRubi({
        comercioNome: nome,
        whatsapp: catWhatsapp.trim(),
        itens: catItens,
      });
      const slug =
        nome
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'catalogo';
      baixarDataUrlImagem(dataUrl, `${slug}-catalogo-rubi.jpg`);
    } catch (err) {
      setCatErro(
        err instanceof Error ? err.message : 'Erro ao baixar imagem do catálogo.'
      );
    } finally {
      setCatBaixandoImg(false);
    }
  };

  const abrirPagamento = async (
    plano: PlanoInfo,
    forma: FormaPagamento,
    forcarRenovacao = false
  ) => {
    // Não logado como Comércio: nunca abre Pix/Cartão direto sem cadastro
    if (!ehComercioSessao) {
      abrirWizardCadastroPlano(plano.id, forma);
      return;
    }

    if (!forcarRenovacao) {
      setVerificandoAcessoPlano(true);
      let statusServidor: MeuPlanoStatus | null = null;
      try {
        statusServidor = await verificarPlanoServidor();
      } finally {
        setVerificandoAcessoPlano(false);
      }
      const ativo = statusServidor?.planoAtivo || null;
      if (ativo === 'rubi' || (ativo === 'ouro' && plano.id === 'ouro')) {
        setPagamentoAberto(null);
        setModalBloqueioPlano({
          tipo: 'ja_ativo',
          titulo: ativo === 'rubi' ? 'Plano Rubi já está ativo' : 'Plano Ouro já está ativo',
          mensagem:
            ativo === 'rubi'
              ? 'Seu comércio já possui o Plano Rubi ativo. Não é necessário pagar novamente nem gerar novo pedido — use direto Criar Anúncio, Criar Vídeo ou Criar Catálogo.'
              : 'Seu comércio já possui o Plano Ouro ativo. Não é necessário pagar novamente nem gerar novo pedido — use direto Criar Anúncio.',
          planoAtivoAtual: ativo,
        });
        return;
      }
    }

    setPagamentoAberto({ plano, forma });
    setPagNomeComercio((atual) => atual || contaAtiva?.nome || '');
    setPagWhatsapp((atual) => atual || contaAtiva?.whatsapp || '');
    setPagConfirmado(false);
    setPagErro('');
    setPixCopiado(false);
  };

  const confirmarPedidoPlano = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pagamentoAberto) return;
    if (!pagNomeComercio.trim() || !pagWhatsapp.trim()) {
      setPagErro('Informe o nome do seu comércio e seu WhatsApp para concluir.');
      return;
    }
    setPagEnviando(true);
    setPagErro('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/pedido', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          plano: pagamentoAberto.plano.nome,
          formaPagamento: pagamentoAberto.forma,
          valor:
            pagamentoAberto.forma === 'pix'
              ? pagamentoAberto.plano.valorPix
              : pagamentoAberto.plano.parcelado,
          nomeComercio: pagNomeComercio.trim(),
          whatsapp: pagWhatsapp.trim(),
          representanteCodigo: wizRepCodigo.trim() || representanteCodigo || undefined,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível registrar o pedido no Supabase.');
      }
      setPagConfirmado(true);
      onPedidoCriado?.();
    } catch (err) {
      setPagErro(err instanceof Error ? err.message : 'Erro ao confirmar pagamento.');
    } finally {
      setPagEnviando(false);
    }
  };

  const codigoPixCopiaECola =
    pagamentoAberto?.plano.id === 'rubi'
      ? '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-rubi5204000053039865406598.805802BR5925PORTAL COMERCIAL INDAIATUBA6304RUBI'
      : '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-ouro5204000053039865406299.405802BR5925PORTAL COMERCIAL INDAIATUBA6304OURO';

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(codigoPixCopiaECola);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo="Planos para Anunciar"
        subtitulo="Destaque seu comércio em toda Indaiatuba e venda mais todos os dias"
        onVoltar={onVoltar}
      />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 space-y-6">
        {ehComercioSessao && contaAtiva && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-600 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <p className="text-sm sm:text-base font-black text-emerald-950 truncate">
                Conta Comércio conectada: {contaAtiva.nome}
              </p>
            </div>
            {planoAtivoEfetivo === 'rubi' ? (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-700 text-white text-xs font-black uppercase">
                Plano Rubi Ativo
              </span>
            ) : planoAtivoEfetivo === 'ouro' ? (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-700 text-white text-xs font-black uppercase">
                Plano Ouro Ativo
              </span>
            ) : planoPendenteTipo === 'rubi' ? (
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-400 text-amber-950 text-xs font-black uppercase">
                Plano Rubi Pendente
              </span>
            ) : planoPendenteTipo === 'ouro' ? (
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-400 text-amber-950 text-xs font-black uppercase">
                Plano Ouro Pendente
              </span>
            ) : null}
          </div>
        )}
        {ehComercioSessao && planoAtivoEfetivo ? (
          planoAtivoEfetivo === 'rubi' ? (
            <div className="rounded-3xl bg-white border-2 border-emerald-500 p-5 sm:p-6 shadow-md space-y-4">
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base sm:text-lg font-black text-emerald-950">
                        Meu plano: Plano Rubi
                      </p>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-700 text-white uppercase">
                        Ativo
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-900 font-bold">
                      {vencimentoAtivoTexto
                        ? `Vencimento: ${vencimentoAtivoTexto}`
                        : 'Validade: 12 meses a partir da ativação'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black tabular-nums ${
                      atingiuLimiteVideos
                        ? 'bg-red-50 border-red-400 text-red-900'
                        : 'bg-white border-emerald-400 text-emerald-950'
                    }`}
                  >
                    Vídeos usados: {videosEsteMes} de {limiteVideosMes}
                  </div>
                  <div className="px-3.5 py-2 rounded-xl border-2 bg-white border-emerald-400 text-emerald-950 text-xs sm:text-sm font-black tabular-nums">
                    Banners usados: {bannersEsteMes} de {limiteBannersMes}
                  </div>
                  <button
                    type="button"
                    onClick={() => void abrirPagamento(PLANOS[1], 'pix', true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span>Renovar plano</span>
                  </button>
                </div>
              </div>

              {/* 4 BOTÕES GRANDES E SEPARADOS NA ORDEM: Criar Vídeo, Criar Catálogo, Criar Anúncio e Meus Vídeos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* 1. Criar Vídeo */}
                <button
                  type="button"
                  onClick={() => abrirModalIAComPlano(PLANOS[1], 'video')}
                  className="p-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-600 text-rose-950 shadow-sm hover:shadow-md flex flex-col justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Film className="w-5 h-5 text-amber-300" />
                    </div>
                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-rose-200 text-rose-900">
                      10s com áudio
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-rose-950">Criar Vídeo</p>
                    <p className="text-xs text-rose-900 font-semibold">
                      Vídeo 540x960 com logo, ofertas, música e voz
                    </p>
                  </div>
                </button>

                {/* 2. Criar Catálogo */}
                <button
                  type="button"
                  onClick={() => abrirModalIAComPlano(PLANOS[1], 'catalogo')}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-700 text-slate-950 shadow-sm hover:shadow-md flex flex-col justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <BookOpen className="w-5 h-5 text-sky-400" />
                    </div>
                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-200 text-slate-900">
                      {totalCatalogo} {totalCatalogo === 1 ? 'item' : 'itens'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">Criar Catálogo</p>
                    <p className="text-xs text-slate-700 font-medium">
                      Vitrine de produtos, preços e fotos para o WhatsApp
                    </p>
                  </div>
                </button>

                {/* 3. Criar Anúncio */}
                <button
                  type="button"
                  onClick={() => abrirModalIAComPlano(PLANOS[1], 'anuncio')}
                  className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-400 text-slate-950 shadow-sm hover:shadow-md flex flex-col justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                      <Megaphone className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-200 text-amber-950">
                      Banner oficial
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">Criar Anúncio</p>
                    <p className="text-xs text-slate-700 font-medium">
                      Banner com IA publicado no feed e em Empresas
                    </p>
                  </div>
                </button>

                {/* 4. Meus Vídeos */}
                <button
                  type="button"
                  onClick={() => abrirModalIAComPlano(PLANOS[1], 'meus_videos')}
                  className="p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border-2 border-purple-500 text-purple-950 shadow-sm hover:shadow-md flex flex-col justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="w-10 h-10 rounded-xl bg-purple-800 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Play className="w-5 h-5 text-amber-300 fill-amber-300" />
                    </div>
                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-200 text-purple-900">
                      Painel
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-purple-950">Meus Vídeos</p>
                    <p className="text-xs text-purple-900 font-medium">
                      Tocar prévia com som, baixar MP4 e gerenciar
                    </p>
                  </div>
                </button>
              </div>
              {tokenUsuario && (
                <button
                  type="button"
                  onClick={() => setModalVagasComercioAberto(true)}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Publicar Vaga (Indaiatuba e Região)</span>
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border-2 border-emerald-500 p-5 sm:p-6 shadow-md space-y-4">
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base sm:text-lg font-black text-emerald-950">
                        Meu plano: Plano Ouro
                      </p>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-700 text-white uppercase">
                        Ativo
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-900 font-bold">
                      {vencimentoAtivoTexto
                        ? `Vencimento: ${vencimentoAtivoTexto}`
                        : 'Validade: 6 meses a partir da ativação'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="px-3.5 py-2 rounded-xl border-2 bg-white border-emerald-400 text-emerald-950 text-xs sm:text-sm font-black tabular-nums">
                    Vídeos usados: {videosEsteMes} de {limiteVideosMes}
                  </div>
                  <div className="px-3.5 py-2 rounded-xl border-2 bg-white border-emerald-400 text-emerald-950 text-xs sm:text-sm font-black tabular-nums">
                    Banners usados: {bannersEsteMes} de {limiteBannersMes}
                  </div>
                  <button
                    type="button"
                    onClick={() => void abrirPagamento(PLANOS[0], 'pix', true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span>Renovar plano</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onIrCriarAnuncio()}
                  className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center gap-2 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  <span>Criar Anúncio</span>
                </button>
                {tokenUsuario && (
                  <button
                    type="button"
                    onClick={() => setModalVagasComercioAberto(true)}
                    className="min-h-[46px] px-5 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm sm:text-base font-black inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>Publicar Vaga</span>
                  </button>
                )}
              </div>
            </div>
          )
        ) : ehComercioSessao && meuPlano?.pedidoAtual &&
          (meuPlano.pedidoAtual.status === 'aguardando_pagamento' ||
            meuPlano.pedidoAtual.status === 'pendente') ? (() => {
          const ehRubiPendente =
            meuPlano.pedidoAtual.planoTipo === 'rubi' ||
            (meuPlano.pedidoAtual.plano || '').toLowerCase().includes('rubi');
          const planoPendenteObj =
            (planosExibidos.length > 0 ? planosExibidos : PLANOS).find(
              (p) => p.id === (ehRubiPendente ? 'rubi' : 'ouro')
            ) || (ehRubiPendente ? PLANOS[1] : PLANOS[0]);
          const vencPrevistoTexto = meuPlano.pedidoAtual.vencimentoEm
            ? new Date(meuPlano.pedidoAtual.vencimentoEm).toLocaleDateString('pt-BR')
            : '';
          const codigoPixInline = gerarCodigoPixPorPlano(planoPendenteObj.id);
          return (
            <div className="rounded-3xl bg-white border-2 border-amber-500 p-5 sm:p-6 shadow-md space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      Cadastro salvo! Conclua o pagamento do {planoPendenteObj.nome}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-slate-800">
                      {ehRubiPendente
                        ? 'Plano Rubi · 12 meses · 12x de R$ 49,90 no cartão ou R$ 598,80 no Pix'
                        : 'Plano Ouro · 6 meses · 6x de R$ 49,90 no cartão ou R$ 299,40 no Pix'}
                    </p>
                    <p className="text-xs font-bold text-amber-900">
                      Status: Aguardando pagamento / confirmação do ADM
                      {vencPrevistoTexto ? ` · Vencimento previsto: ${vencPrevistoTexto}` : ''}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPagInlineForma('pix');
                    setPagInlineErro('');
                  }}
                  className={`min-h-[54px] px-4 py-2.5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    pagInlineForma === 'pix'
                      ? 'bg-emerald-700 text-white shadow-md'
                      : 'bg-emerald-50 border-2 border-emerald-600 text-emerald-950 hover:bg-emerald-100'
                  }`}
                >
                  <QrCode className="w-5 h-5 shrink-0" />
                  <span>Pagar com Pix ({planoPendenteObj.valorPix})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPagInlineForma('cartao');
                    setPagInlineErro('');
                  }}
                  className={`min-h-[54px] px-4 py-2.5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    pagInlineForma === 'cartao'
                      ? 'bg-slate-900 text-amber-300 shadow-md'
                      : 'bg-slate-100 border-2 border-slate-400 text-slate-950 hover:bg-slate-200'
                  }`}
                >
                  <CreditCard className="w-5 h-5 shrink-0" />
                  <span>Pagar com Cartão ({planoPendenteObj.parcelado})</span>
                </button>
              </div>

              {pagInlineForma === 'pix' ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5">
                  <p className="text-sm font-black text-emerald-950">
                    Código Pix Copia e Cola ({planoPendenteObj.valorPix}):
                  </p>
                  <p className="text-xs font-mono bg-white p-2.5 rounded-xl border border-emerald-200 break-all text-slate-800">
                    {codigoPixInline}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(codigoPixInline);
                          setPagInlinePixCopiado(true);
                          window.setTimeout(() => setPagInlinePixCopiado(false), 2500);
                        } catch {
                          // ignora
                        }
                      }}
                      className="flex-1 min-h-[46px] px-4 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {pagInlinePixCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{pagInlinePixCopiado ? 'Código Pix Copiado!' : 'Copiar Código Pix'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={pagInlineEnviando}
                      onClick={() => void confirmarPagamentoInline(planoPendenteObj, 'pix')}
                      className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer disabled:opacity-60"
                    >
                      {pagInlineEnviando ? 'Registrando...' : `Confirmar Pix (${planoPendenteObj.valorPix})`}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <p className="text-sm font-black text-slate-950">
                    Parcelamento no Cartão: {planoPendenteObj.parcelado}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    Ao confirmar abaixo, sua opção por Cartão ({planoPendenteObj.parcelado}) fica registrada no pedido para o ADM enviar o link e liberar seus recursos após a confirmação do pagamento.
                  </p>
                  <button
                    type="button"
                    disabled={pagInlineEnviando}
                    onClick={() => void confirmarPagamentoInline(planoPendenteObj, 'cartao')}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black cursor-pointer disabled:opacity-60"
                  >
                    {pagInlineEnviando ? 'Registrando...' : `Confirmar Cartão (${planoPendenteObj.parcelado})`}
                  </button>
                </div>
              )}

              {pagInlineConfirmado && (
                <div className="rounded-xl bg-amber-50 border border-amber-400 p-3 text-xs sm:text-sm font-bold text-slate-950">
                  Forma de pagamento registrada! Assim que o ADM confirmar o pagamento, Criar Anúncio, Vídeo e Catálogo serão liberados automaticamente.
                </div>
              )}
              {pagInlineErro && (
                <p className="text-sm font-bold text-red-700">{pagInlineErro}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {['Criar Anúncio', 'Criar Vídeo', 'Criar Catálogo'].map((rotulo) => (
                  <div
                    key={rotulo}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                    <span>{rotulo} · Bloqueado</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })() : null}

        {ehComercioSessao && planoAtivoEfetivo === 'rubi' && (
          <PainelArquivosRubi
            comercioNome={
              catComercio ||
              vidComercio ||
              meuPlano?.pedidoAtual?.nomeComercio ||
              contaAtiva?.nome ||
              'Seu Comércio'
            }
            comercioId={
              catComercioIdSalvo ||
              meuPlano?.pedidoAtual?.comercioId ||
              meuPlano?.pedidoAtual?.id ||
              contaAtiva?.id
            }
            whatsapp={
              catWhatsapp ||
              vidWhatsapp ||
              meuPlano?.pedidoAtual?.whatsapp ||
              contaAtiva?.whatsapp
            }
            tokenUsuario={tokenUsuario}
            videoGerado={vidResultado}
            rascunhosServidor={meuPlano?.rascunhosVideos || []}
            catalogo={catItens}
            onAbrirCatalogo={
              onAbrirCatalogo
                ? () =>
                    onAbrirCatalogo(
                      catComercioIdSalvo ||
                        meuPlano?.pedidoAtual?.comercioId ||
                        meuPlano?.pedidoAtual?.id ||
                        catComercio ||
                        contaAtiva?.nome ||
                        '',
                      catItens
                    )
                : undefined
            }
            onIrCriarRubi={(aba) => abrirModalIAComPlano(PLANOS[1], aba)}
            onVideoRubiPublicado={(payload) => {
              setVidResultado(payload.videoGerado);
              onVideoRubiPublicado?.(payload);
              onPedidoCriado?.();
            }}
            onVideoRubiExcluido={(payload) => {
              if (!payload.videoId || vidResultado?.id === payload.videoId) {
                setVidResultado(null);
                setVidLinksHttp(null);
                setVidSalvoMsg('');
              }
              onVideoRubiExcluido?.(payload);
              onPedidoCriado?.();
            }}
          />
        )}

        {!ehComercioSessao && planoSelecionadoCadastro ? (
          <form
            onSubmit={salvarCadastroComercioInline}
            className="bg-white border-2 border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-lg"
          >
            <div
              className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
                planoSelecionadoCadastro === 'rubi'
                  ? 'bg-rose-50 border-rose-500'
                  : 'bg-amber-50 border-amber-500'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-slate-700">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Plano travado para este cadastro</span>
                </div>
                <p className="text-sm sm:text-base font-black text-slate-950">
                  {planoSelecionadoCadastro === 'rubi'
                    ? 'Plano escolhido: Rubi, 12 meses, 12x de R$ 49,90 ou R$ 598,80 no Pix'
                    : 'Plano escolhido: Ouro, 6 meses, 6x de R$ 49,90 ou R$ 299,40 no Pix'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlanoSelecionadoCadastro(null);
                  setCadErro('');
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-400 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Trocar plano</span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-3.5">
              <AvatarUsuario nome={cadNome || 'C'} foto={cadFoto} tamanho="xl" />
              <div className="space-y-2 text-center sm:text-left">
                <p className="text-sm font-bold text-slate-800">Foto ou logo do comércio (opcional)</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <label className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                    <Camera className="w-4 h-4 text-emerald-700" />
                    <span>{cadFoto ? 'Trocar foto da galeria' : 'Escolher foto da galeria'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={aoSelecionarFotoCadastro}
                      className="hidden"
                    />
                  </label>
                  {cadFoto && (
                    <button
                      type="button"
                      onClick={() => setCadFoto('')}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remover</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Nome do comércio ou profissional *
                </label>
                <input
                  type="text"
                  value={cadNome}
                  onChange={(e) => setCadNome(e.target.value)}
                  placeholder="Ex: Padaria Tradição de Indaiatuba"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Login *</label>
                <input
                  type="text"
                  value={cadLogin}
                  onChange={(e) =>
                    setCadLogin(e.target.value.replace(/\s+/g, '').toLowerCase())
                  }
                  placeholder="Ex: padaria.tradicao"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">WhatsApp *</label>
                <input
                  type="tel"
                  value={cadWhatsapp}
                  onChange={(e) => setCadWhatsapp(e.target.value)}
                  placeholder="Ex: 19991234567"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Categoria *</label>
                <select
                  value={cadCategoria}
                  onChange={(e) => setCadCategoria(e.target.value as CategoriaComercio)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950 bg-white"
                >
                  {CATEGORIAS_COMERCIO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">E-mail *</label>
                <input
                  type="email"
                  value={cadEmail}
                  onChange={(e) => setCadEmail(e.target.value)}
                  placeholder="comercio@exemplo.com"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha *</label>
                <input
                  type="password"
                  value={cadSenha}
                  onChange={(e) => setCadSenha(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Endereço *</label>
                <input
                  type="text"
                  value={cadEndereco}
                  onChange={(e) => setCadEndereco(e.target.value)}
                  placeholder="Rua, número - Indaiatuba"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Bairro</label>
                <input
                  type="text"
                  value={cadBairro}
                  onChange={(e) => setCadBairro(e.target.value)}
                  placeholder="Ex: Cidade Nova"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Descrição *</label>
              <textarea
                rows={3}
                value={cadDescricao}
                onChange={(e) => setCadDescricao(e.target.value)}
                placeholder="Conte o que seu comércio oferece, horários de atendimento e diferenciais..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            {codigoIndicacaoTravado && (
              <div className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-400 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-950 uppercase tracking-wide">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Código de indicação (travado)</span>
                </label>
                <input
                  type="text"
                  value={codigoIndicacaoTravado}
                  readOnly
                  tabIndex={-1}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-amber-300 text-base font-black text-slate-950 tracking-wider select-none"
                />
              </div>
            )}

            {wizRepCodigo && (
              <div className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-400 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-950 uppercase tracking-wide">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Código do representante (travado)</span>
                </label>
                <input
                  type="text"
                  value={wizRepCodigo}
                  readOnly
                  tabIndex={-1}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-amber-300 text-base font-black text-slate-950 tracking-wider select-none"
                />
              </div>
            )}

            {cadErro && <p className="text-sm font-bold text-red-700">{cadErro}</p>}

            <button
              type="submit"
              disabled={cadSalvando}
              className="w-full min-h-[52px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black cursor-pointer disabled:opacity-60"
            >
              {cadSalvando ? 'Salvando cadastro...' : 'Salvar Cadastro'}
            </button>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setLoginComercioInput('');
                  setSenhaComercioInput('');
                  setLoginComercioErro('');
                  setModalLoginComercioAberto(true);
                }}
                className="text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
              >
                Já tenho conta · Entrar com login e senha
              </button>
            </div>
          </form>
        ) : !(ehComercioSessao && planoAtivoEfetivo) ? (
        <>
        <div
          id="planos-assinatura-lista"
          className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
        >
          {(planosExibidos.length > 0 ? planosExibidos : PLANOS).map((plano) => {
            const ehRubi = plano.id === 'rubi';
            return (
              <div
                key={plano.id}
                className={`rounded-3xl overflow-hidden shadow-lg flex flex-col justify-between bg-white border-2 ${
                  ehRubi ? 'border-rose-600' : 'border-amber-500'
                }`}
              >
                <div>
                  <div
                    className={`p-5 text-white ${
                      ehRubi
                        ? 'bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600'
                        : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            ehRubi
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-950/15 text-slate-950'
                          }`}
                        >
                          {ehRubi ? (
                            <Gem className="w-6 h-6" />
                          ) : (
                            <Crown className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight leading-none">
                            {plano.nome}
                          </h2>
                          <p
                            className={`text-sm font-bold mt-1 ${
                              ehRubi ? 'text-amber-100' : 'text-slate-900'
                            }`}
                          >
                            {plano.duracao}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                      <p className="text-3xl sm:text-4xl font-black text-slate-950 tabular-nums leading-tight">
                        {plano.parcelado}
                      </p>
                      <p className="text-lg sm:text-xl font-extrabold text-emerald-700 tabular-nums">
                        ou {plano.valorPix} no Pix
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-base font-extrabold text-slate-950">
                        Todos os benefícios incluídos:
                      </p>
                      <ul className="space-y-2.5">
                        {plano.beneficios.map((beneficio) => (
                          <li
                            key={beneficio}
                            className="flex items-start gap-2.5 text-base text-slate-800 font-medium leading-snug"
                          >
                            <CheckCircle2
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                ehRubi ? 'text-rose-600' : 'text-amber-600'
                              }`}
                            />
                            <span>{beneficio}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0 space-y-3">
                  {ehComercioSessao && planoAtivoEfetivo === 'rubi' && ehRubi && (
                    <div className="rounded-xl bg-emerald-50 border-2 border-emerald-500 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-xs sm:text-sm font-black text-emerald-950 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>Seu plano Rubi está ativo</span>
                        </span>
                        {vencimentoAtivoTexto && (
                          <p className="text-[11px] sm:text-xs font-bold text-emerald-800">
                            Vencimento: {vencimentoAtivoTexto}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-black text-emerald-900 tabular-nums">
                        Vídeos: {videosEsteMes} de {limiteVideosMes} · Banners IA: {bannersEsteMes} de {limiteBannersMes}
                      </span>
                    </div>
                  )}
                  {ehComercioSessao && planoAtivoEfetivo === 'rubi' && !ehRubi && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-400 px-3.5 py-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-xs sm:text-sm font-black text-emerald-950">
                        Incluído no seu Plano Rubi Ativo
                      </span>
                    </div>
                  )}
                  {ehComercioSessao && planoAtivoEfetivo === 'ouro' && !ehRubi && (
                    <div className="rounded-xl bg-emerald-50 border-2 border-emerald-500 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-xs sm:text-sm font-black text-emerald-950 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>Seu plano Ouro está ativo</span>
                        </span>
                        {vencimentoAtivoTexto && (
                          <p className="text-[11px] sm:text-xs font-bold text-emerald-800">
                            Vencimento: {vencimentoAtivoTexto}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-black text-emerald-900 tabular-nums">
                        Banners com IA: {bannersEsteMes} de {limiteBannersMes}
                      </span>
                    </div>
                  )}
                  {ehComercioSessao && planoPendenteTipo === 'rubi' && ehRubi && (
                    <div className="rounded-xl bg-amber-50 border-2 border-amber-500 px-3.5 py-2.5 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-black text-slate-950">
                        Plano Rubi escolhido · aguardando pagamento / confirmação do ADM
                      </span>
                    </div>
                  )}
                  {ehComercioSessao && planoPendenteTipo === 'ouro' && !ehRubi && (
                    <div className="rounded-xl bg-amber-50 border-2 border-amber-500 px-3.5 py-2.5 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-black text-slate-950">
                        Plano Ouro escolhido · aguardando pagamento / confirmação do ADM
                      </span>
                    </div>
                  )}

                  {!ehComercioSessao ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCadErro('');
                        setPlanoSelecionadoCadastro(plano.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-full min-h-[54px] px-4 py-3 rounded-2xl text-base sm:text-lg font-black inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors ${
                        ehRubi
                          ? 'bg-rose-700 hover:bg-rose-800 text-white'
                          : 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                      }`}
                    >
                      {ehRubi ? (
                        <Gem className="w-5 h-5 shrink-0" />
                      ) : (
                        <Crown className="w-5 h-5 shrink-0" />
                      )}
                      <span>
                        {ehRubi ? 'Cadastrar no Plano Rubi' : 'Cadastrar no Plano Ouro'}
                      </span>
                    </button>
                  ) : !(
                      planoAtivoEfetivo === 'rubi' ||
                      (planoAtivoEfetivo === 'ouro' && !ehRubi)
                    ) && planoPendenteTipo !== plano.id ? (
                    <button
                      type="button"
                      onClick={() => abrirPagamento(plano, 'pix')}
                      className={`w-full min-h-[52px] px-4 py-3 rounded-2xl text-base font-black inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors ${
                        ehRubi
                          ? 'bg-rose-700 hover:bg-rose-800 text-white'
                          : 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                      }`}
                    >
                      {ehRubi ? (
                        <Gem className="w-5 h-5 shrink-0" />
                      ) : (
                        <Crown className="w-5 h-5 shrink-0" />
                      )}
                      <span>
                        {planoAtivoEfetivo === 'ouro' && ehRubi
                          ? 'Fazer upgrade para Plano Rubi'
                          : ehRubi
                            ? 'Escolher Plano Rubi'
                            : 'Escolher Plano Ouro'}
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        {!ehComercioSessao && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setLoginComercioInput('');
                setSenhaComercioInput('');
                setLoginComercioErro('');
                setModalLoginComercioAberto(true);
              }}
              className="text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
            >
              Já tenho conta · Entrar com login e senha
            </button>
          </div>
        )}
        </>
        ) : null}
      </div>

      {/* Modal Criar Anúncio / Vídeo Rubi / Catálogo Rubi */}
      {modalIAPlano &&
        ehComercioSessao &&
        (planoAtivoEfetivo === 'rubi' ||
          (planoAtivoEfetivo === 'ouro' && abaModalRubi === 'anuncio')) && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => {
            if (!iaGerando && !iaPublicando && !vidGerando && !catSalvando) {
              setModalIAPlano(null);
            }
          }}
        >
          <div
            className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0 ${
                modalIAPlano.id === 'rubi'
                  ? 'bg-gradient-to-r from-rose-800 to-rose-700'
                  : 'bg-emerald-900'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {modalIAPlano.id === 'rubi' ? (
                  <Gem className="w-5 h-5 text-amber-300 shrink-0" />
                ) : (
                  <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                )}
                <h3 className="text-base sm:text-lg font-black truncate">
                  {modalIAPlano.id === 'rubi'
                    ? 'Central Exclusiva · PLANO RUBI'
                    : `Criar Anúncio com IA · ${modalIAPlano.nome}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalIAPlano(null)}
                aria-label="Fechar janela"
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalIAPlano.id === 'rubi' && planoAtivoEfetivo === 'rubi' && (
              <div className="px-3 sm:px-5 pt-3 pb-2 bg-rose-50 border-b border-rose-200 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                {/* 1. Criar Vídeo */}
                <button
                  type="button"
                  onClick={() => setAbaModalRubi('video')}
                  className={`min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    abaModalRubi === 'video'
                      ? 'bg-rose-700 text-white shadow-xs'
                      : 'bg-white text-slate-800 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <Film className="w-4 h-4 shrink-0" />
                  <span>Criar Vídeo</span>
                </button>

                {/* 2. Criar Catálogo */}
                <button
                  type="button"
                  onClick={() => setAbaModalRubi('catalogo')}
                  className={`min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    abaModalRubi === 'catalogo'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-800 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Criar Catálogo ({totalCatalogo})</span>
                </button>

                {/* 3. Criar Anúncio */}
                <button
                  type="button"
                  onClick={() => setAbaModalRubi('anuncio')}
                  className={`min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    abaModalRubi === 'anuncio'
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-white text-slate-800 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Criar Anúncio</span>
                </button>

                {/* 4. Meus Vídeos */}
                <button
                  type="button"
                  onClick={() => setAbaModalRubi('meus_videos')}
                  className={`min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    abaModalRubi === 'meus_videos'
                      ? 'bg-purple-800 text-white shadow-xs'
                      : 'bg-white text-slate-800 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <Play className="w-4 h-4 shrink-0 fill-current" />
                  <span>Meus Vídeos</span>
                </button>
              </div>
            )}

            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              {(modalIAPlano.id !== 'rubi' || abaModalRubi === 'anuncio') && (
                <>
              <form onSubmit={gerarAnuncioComIA} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Nome do seu comércio *
                    </label>
                    <input
                      type="text"
                      value={iaComercio}
                      onChange={(e) => setIaComercio(e.target.value)}
                      placeholder="Ex: Pizzaria Bella Indaiá"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      WhatsApp com DDD *
                    </label>
                    <input
                      type="tel"
                      value={iaWhatsapp}
                      onChange={(e) => setIaWhatsapp(e.target.value)}
                      placeholder="Ex: (19) 99999-9999"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Categoria
                    </label>
                    <select
                      value={iaCategoria}
                      onChange={(e) => setIaCategoria(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950 bg-white"
                    >
                      {CATEGORIAS_COMERCIO.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Preço ou promoção (opcional)
                    </label>
                    <input
                      type="text"
                      value={iaPrecoPromocao}
                      onChange={(e) => setIaPrecoPromocao(e.target.value)}
                      placeholder="Ex: R$ 59,90 ou 20% OFF"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    O que você quer anunciar ou promover? *
                  </label>
                  <textarea
                    rows={3}
                    value={iaOferta}
                    onChange={(e) => setIaOferta(e.target.value)}
                    placeholder="Ex: Pizza grande + refrigerante por R$ 59,90 só hoje com entrega grátis"
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="submit"
                    disabled={iaGerando || !iaComercio.trim() || !iaOferta.trim()}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {iaGerando ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    <span>
                      {iaGerando
                        ? 'Criando anúncio com IA (limite 30s)...'
                        : 'Gerar Anúncio Agora'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={iaGerando || !iaComercio.trim() || !iaOferta.trim()}
                    onClick={() => void executarGeracaoAnuncio(true)}
                    className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-extrabold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    Modelo Pronto do Portal
                  </button>
                </div>
              </form>

              {iaErro && (
                <div className="rounded-2xl bg-red-50 border-2 border-red-300 p-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-red-900">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" />
                    <p className="text-sm font-bold leading-snug">{iaErro}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void executarGeracaoAnuncio(true)}
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                  >
                    Gerar com Modelo Pronto do Portal
                  </button>
                </div>
              )}

              {iaResultado && (
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-600 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-black text-emerald-950 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>
                        {iaResultado.usouModeloPortal
                          ? 'Anúncio gerado com Modelo Pronto do Portal'
                          : 'Anúncio e banners gerados com IA'}
                      </span>
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        iaResultado.plano === 'rubi'
                          ? 'bg-rose-700 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {iaResultado.plano === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                    </span>
                  </div>

                  {/* Status de salvamento no Supabase */}
                  {iaSalvoNoSupabase && (
                    <p className="text-xs font-bold text-emerald-800 bg-white/80 border border-emerald-300 rounded-lg px-3 py-1.5">
                      Anúncio salvo no Supabase vinculado ao seu comércio e plano.
                    </p>
                  )}
                  {iaAvisoSalvamento && !iaSalvoNoSupabase && (
                    <p className="text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-3 py-1.5">
                      {iaAvisoSalvamento}
                    </p>
                  )}

                  {/* Seletor de formato do banner visual */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIaFormatoPreview('status')}
                        className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                          iaFormatoPreview === 'status'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Quadrado · Status WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => setIaFormatoPreview('empresas')}
                        className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                          iaFormatoPreview === 'empresas'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Carrossel Empresas (16:10)
                      </button>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-slate-300 bg-slate-950/5 flex items-center justify-center p-2">
                      <img
                        src={
                          iaFormatoPreview === 'status'
                            ? iaResultado.bannerStatus
                            : iaResultado.bannerEmpresas
                        }
                        alt={
                          iaFormatoPreview === 'status'
                            ? 'Banner quadrado para Status do WhatsApp'
                            : 'Banner para Carrossel Empresas'
                        }
                        className={
                          iaFormatoPreview === 'status'
                            ? 'max-h-[340px] w-auto rounded-xl shadow-md object-contain'
                            : 'w-full h-auto rounded-xl shadow-md object-contain'
                        }
                      />
                    </div>
                  </div>

                  {/* Textos gerados */}
                  <div className="rounded-xl bg-white border border-emerald-200 p-3.5 space-y-1.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      {iaResultado.titulo}
                    </p>
                    <p className="text-sm font-extrabold text-emerald-800">
                      Promoção destaque: {iaResultado.precoPromocao}
                    </p>
                    <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                      {iaResultado.texto}
                    </p>
                    <p className="text-sm font-bold text-emerald-900 pt-1">
                      📲 {iaResultado.chamadaWhatsapp}
                    </p>
                  </div>

                  {iaErroPublicar && (
                    <div className="rounded-xl bg-red-50 border-2 border-red-300 p-3 flex items-start gap-2 text-red-900">
                      <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <p className="text-sm font-bold">{iaErroPublicar}</p>
                    </div>
                  )}

                  {iaPublicadoSucesso && (
                    <div className="rounded-xl bg-emerald-700 text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-extrabold">
                          Anúncio publicado! Já aparece em Empresas, Empresas em Destaque e na busca com selo{' '}
                          {iaResultado.plano === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}.
                        </span>
                      </div>
                      {onIrEmpresas && (
                        <button
                          type="button"
                          onClick={() => {
                            setModalIAPlano(null);
                            onIrEmpresas();
                          }}
                          className="min-h-[38px] px-3.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Store className="w-4 h-4" />
                          <span>Ver em Empresas</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Botões de ação exigidos: Baixar banner, Compartilhar no WhatsApp e Usar e Publicar no Portal */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={baixarBannerAtual}
                      className="min-h-[48px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Baixar banner</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void compartilharNoWhatsapp()}
                      className="min-h-[48px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 shrink-0" />
                      <span>Compartilhar no WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      disabled={iaPublicando || iaPublicadoSucesso}
                      onClick={() => void publicarAnuncioGeradoNoPortal()}
                      className="min-h-[48px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-65"
                    >
                      {iaPublicando ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {iaPublicando
                          ? 'Salvando e publicando...'
                          : iaPublicadoSucesso
                          ? 'Publicado no Portal'
                          : 'Usar e Publicar no Portal'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
                </>
              )}

              {/* ABA 2 EXCLUSIVA PLANO RUBI: CRIAR VÍDEO VERTICAL ANIMADO 10s */}
              {modalIAPlano.id === 'rubi' && abaModalRubi === 'video' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm font-bold text-rose-950">
                    Gerado direto no servidor do Portal (vertical 540x960, 10s, com áudio embutido): funciona leve no celular, sem tela preta e pronto para baixar, publicar e compartilhar no WhatsApp.
                  </div>

                  <form id="form-video-rubi" onSubmit={gerarESalvarVideoRubi} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Nome do comércio *
                        </label>
                        <input
                          type="text"
                          value={vidComercio}
                          onChange={(e) => setVidComercio(e.target.value)}
                          placeholder="Ex: RACE Indaiatuba"
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          WhatsApp (opcional · só se marcado)
                        </label>
                        <input
                          type="tel"
                          value={vidWhatsapp}
                          onChange={(e) => setVidWhatsapp(e.target.value)}
                          placeholder="Ex: (19) 99999-9999"
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {vidLogoFoto ? (
                          <img
                            src={vidLogoFoto}
                            alt="Logo do comércio"
                            className="w-14 h-14 rounded-xl object-contain border border-slate-300 shrink-0 bg-white p-1"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                            <Camera className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            Logo da empresa (opcional)
                          </p>
                          <p className="text-xs text-slate-600">
                            Sem imagem anexada, exibimos a logo oficial limpa e grande da empresa.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                          <Camera className="w-4 h-4 text-rose-700" />
                          <span>{vidLogoFoto ? 'Trocar logo' : 'Escolher logo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={selecionarLogoVideoRubi}
                            className="hidden"
                          />
                        </label>
                        {vidLogoFoto && (
                          <button
                            type="button"
                            onClick={() => setVidLogoFoto('')}
                            className="min-h-[40px] px-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Remover
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Título curto (opcional)
                        </label>
                        <input
                          type="text"
                          value={vidTitulo}
                          onChange={(e) => setVidTitulo(e.target.value)}
                          placeholder="Ex: Divulgue sua Empresa"
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Destaque ou preço (opcional)
                        </label>
                        <input
                          type="text"
                          value={vidPreco}
                          onChange={(e) => setVidPreco(e.target.value)}
                          placeholder="Ex: Planos Ouro e Rubi"
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        Texto do vídeo * (aparece na tela e a voz lê exatamente igual)
                      </label>
                      <textarea
                        rows={3}
                        value={vidTexto}
                        onChange={(e) => setVidTexto(e.target.value)}
                        placeholder="Escreva exatamente a frase que você quer na tela e na locução do vídeo..."
                        className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-emerald-400">
                      <input
                        type="checkbox"
                        checked={vidMostrarWhatsapp}
                        onChange={(e) => setVidMostrarWhatsapp(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                          Mostrar número de WhatsApp no final do vídeo (opcional)
                        </span>
                        <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                          Por padrão o vídeo fecha com CADASTRE-SE E DIVULGUE. Só exibimos o número se você marcar esta opção ou escrever WhatsApp no texto.
                        </p>
                      </div>
                    </label>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                          <Music className="w-4 h-4 text-rose-700 shrink-0" />
                          <span>Trilha sonora do vídeo (10s + efeitos)</span>
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          Embutida no arquivo
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {TRILHAS_VIDEO_RUBI.map((tr) => {
                          const selecionada = vidTrilhaAudio === tr.id;
                          return (
                            <button
                              key={tr.id}
                              type="button"
                              onClick={() => setVidTrilhaAudio(tr.id)}
                              className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                                selecionada
                                  ? 'bg-rose-700 border-rose-700 text-white shadow-xs'
                                  : 'bg-white border-slate-300 text-slate-800 hover:bg-rose-50'
                              }`}
                            >
                              <p className="text-xs sm:text-sm font-black leading-tight">
                                {tr.rotulo}
                              </p>
                              <p
                                className={`text-[10px] leading-tight mt-0.5 ${
                                  selecionada ? 'text-rose-100' : 'text-slate-500'
                                }`}
                              >
                                {tr.descricao}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-rose-300">
                        <input
                          type="checkbox"
                          checked={vidLerVoz}
                          onChange={(e) => setVidLerVoz(e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-rose-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                            <Mic className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                            <span>Ler Texto do vídeo com voz em português</span>
                          </span>
                          <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                            Voz em português lendo exatamente o Texto do vídeo por cima da música baixa.
                          </p>
                        </div>
                      </label>
                    </div>

                    <div
                      className={`rounded-xl border-2 p-3 flex flex-wrap items-center justify-between gap-2 ${
                        atingiuLimiteVideos
                          ? 'bg-red-50 border-red-300 text-red-950'
                          : 'bg-rose-50 border-rose-200 text-rose-950'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-black tabular-nums">
                        Vídeos este mês: {videosEsteMes} de {limiteVideosMes}
                      </p>
                      {atingiuLimiteVideos ? (
                        <p className="text-xs font-bold text-red-800">
                          Limite atingido!{' '}
                          {dataLiberacaoVideos
                            ? `Libera em ${dataLiberacaoVideos}.`
                            : 'Renova no próximo mês.'}{' '}
                          Anúncios e catálogos seguem liberados.
                        </p>
                      ) : (
                        <p className="text-[11px] font-semibold text-rose-800">
                          Um vídeo por vez na fila · erros não descontam do limite
                        </p>
                      )}
                    </div>

                    {vidGerando && vidPosicaoFila > 0 && (
                      <div
                        role="status"
                        className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3.5 flex items-center gap-2.5 text-amber-950"
                      >
                        <Loader2 className="w-5 h-5 animate-spin text-amber-700 shrink-0" />
                        <p className="text-sm font-black">
                          Você é o {vidPosicaoFila}º da fila, aguarde, seu vídeo começa sozinho.
                        </p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={vidGerando || atingiuLimiteVideos}
                      className="w-full min-h-[50px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {vidGerando ? (
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                      ) : (
                        <Film className="w-5 h-5 shrink-0" />
                      )}
                      <span>
                        {atingiuLimiteVideos
                          ? `Limite de ${limiteVideosMes} vídeos atingido${
                              dataLiberacaoVideos ? ` (libera em ${dataLiberacaoVideos})` : ''
                            }`
                          : vidGerando
                            ? vidPosicaoFila > 0
                              ? `Você é o ${vidPosicaoFila}º da fila, aguarde...`
                              : `${vidEtapa} (${vidProgresso}%)`
                            : 'Gerar Vídeo Vertical 10s'}
                      </span>
                    </button>
                  </form>

                  {vidErro && (
                    <div className="rounded-2xl bg-red-50 border-2 border-red-300 p-3.5 space-y-2 text-red-900">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                        <p className="text-sm font-bold leading-snug">{vidErro}</p>
                      </div>
                      <button
                        type="button"
                        disabled={vidGerando}
                        onClick={() => {
                          const form = document.getElementById('form-video-rubi') as HTMLFormElement | null;
                          form?.requestSubmit();
                        }}
                        className="min-h-[38px] px-3.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black cursor-pointer"
                      >
                        Tentar gerar novamente
                      </button>
                    </div>
                  )}

                  {vidResultado && (
                    <div className="rounded-2xl bg-rose-50/70 border-2 border-rose-500 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-black text-rose-950 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>Vídeo vertical de {vidResultado.duracaoSegundos}s pronto</span>
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 text-xs font-black inline-flex items-center gap-1">
                            <Music className="w-3 h-3" />
                            <span>
                              {vidResultado.trilhaAudio === 'sem_audio' && !vidResultado.comVoz
                                ? 'Sem áudio'
                                : `${rotuloTrilhaVideoRubi(vidResultado.trilhaAudio)}${
                                    vidResultado.comVoz ? ' + Voz' : ''
                                  }`}
                            </span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-lg bg-rose-700 text-white text-xs font-black">
                            Status WhatsApp (9:16)
                          </span>
                        </div>
                      </div>

                      {vidResultado.avisoVoz && (
                        <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3 flex items-start gap-2 text-amber-950">
                          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <p className="text-xs font-bold leading-snug">{vidResultado.avisoVoz}</p>
                        </div>
                      )}

                      {vidResultado.avisoFormato && (
                        <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3 flex items-start gap-2 text-amber-950">
                          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <p className="text-xs font-bold leading-snug">{vidResultado.avisoFormato}</p>
                        </div>
                      )}

                      {vidSalvoMsg && (
                        <p className="text-xs font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-lg px-3 py-1.5">
                          {vidSalvoMsg}
                        </p>
                      )}

                      <div className="relative rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center p-2">
                        <video
                          ref={vidPreviewRef}
                          key={vidResultado.id}
                          src={vidLinksHttp?.streamUrl || vidResultado.streamUrl || vidPreviewBlobUrl}
                          poster={vidResultado.posterUrl}
                          preload="auto"
                          controls
                          loop
                          playsInline
                          onLoadedMetadata={() => {
                            const el = vidPreviewRef.current;
                            if (!el) return;
                            el.muted = vidPreviewMudo;
                            el.defaultMuted = vidPreviewMudo;
                            if (!vidPreviewMudo) {
                              el.removeAttribute('muted');
                              el.volume = 1;
                            }
                          }}
                          onVolumeChange={() => {
                            const el = vidPreviewRef.current;
                            if (!el) return;
                            const estaMudo = el.muted || el.volume === 0;
                            setVidPreviewMudo((atual) => (atual === estaMudo ? atual : estaMudo));
                          }}
                          onPlay={() => {
                            setVidPreviewTocando(true);
                            const el = vidPreviewRef.current;
                            if (el) {
                              el.muted = vidPreviewMudo;
                              if (!vidPreviewMudo) {
                                el.removeAttribute('muted');
                                el.volume = 1;
                              }
                            }
                          }}
                          onPause={() => setVidPreviewTocando(false)}
                          onEnded={() => setVidPreviewTocando(false)}
                          onError={() => {
                            setVidPreviewTocando(false);
                            const el = vidPreviewRef.current;
                            const srcAtual = vidLinksHttp?.streamUrl || vidResultado.streamUrl || '';
                            if (el && srcAtual && vidPreviewBlobUrl && el.src !== vidPreviewBlobUrl) {
                              el.src = vidPreviewBlobUrl;
                              el.load();
                              return;
                            }
                            setVidErro(
                              'Não foi possível carregar este vídeo na prévia. Tente baixar o arquivo ou gerar novamente.'
                            );
                          }}
                          className="max-h-[400px] w-auto rounded-xl bg-slate-900"
                        />
                        {(vidResultado.trilhaAudio !== 'sem_audio' || vidResultado.comVoz) && (
                          <button
                            type="button"
                            onClick={alternarMudoPreviaVideo}
                            className="absolute top-3 right-3 min-h-[36px] px-3 rounded-xl bg-black/80 hover:bg-black text-white text-xs font-extrabold inline-flex items-center gap-1.5 border border-white/25 cursor-pointer shadow-md"
                          >
                            {vidPreviewMudo ? (
                              <>
                                <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                                <span>Mudo ligado</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Som ligado</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={tocarPreviaVideoComSom}
                          className="min-h-[40px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {vidPreviewTocando && !vidPreviewMudo ? (
                            <>
                              <Pause className="w-4 h-4 shrink-0" />
                              <span>Pausar prévia</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 shrink-0" />
                              <span>Tocar prévia com som</span>
                            </>
                          )}
                        </button>
                        <span className="text-[11px] font-bold text-slate-600">
                          {(vidResultado.extensao || 'mp4').toUpperCase()} Vertical{' '}
                          {vidResultado.largura || 540}x{vidResultado.altura || 960} · 24fps ·{' '}
                          {vidResultado.duracaoSegundos}s
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={vidBaixando}
                            onClick={() => void executarDownloadVideoRubi()}
                            className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                          >
                            {vidBaixando ? (
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                            ) : (
                              <Download className="w-4 h-4 shrink-0" />
                            )}
                            <span>
                              {vidBaixando
                                ? 'Preparando arquivo...'
                                : `Baixar vídeo ${(vidResultado.extensao || 'mp4').toUpperCase()}`}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void compartilharVideoRubiWhatsapp()}
                            className="min-h-[48px] px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Share2 className="w-4 h-4 shrink-0" />
                            <span>Compartilhar no WhatsApp</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={vidPublicando}
                            onClick={() => void publicarVideoRubiNoPortal()}
                            className="min-h-[46px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                          >
                            {vidPublicando ? (
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                            ) : (
                              <Megaphone className="w-4 h-4 shrink-0" />
                            )}
                            <span>
                              {vidPublicando
                                ? 'Publicando...'
                                : vidResultado.publicacaoId
                                  ? 'Publicado no Portal'
                                  : 'Publicar no Portal'}
                            </span>
                          </button>

                          {!vidConfirmandoExclusao ? (
                            <button
                              type="button"
                              disabled={vidExcluindo}
                              onClick={() => setVidConfirmandoExclusao(true)}
                              className="min-h-[46px] px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              <Trash2 className="w-4 h-4 shrink-0" />
                              <span>Excluir vídeo</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={vidExcluindo}
                                onClick={() => void confirmarExcluirVideoRubi()}
                                className="flex-1 min-h-[46px] px-3 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                              >
                                {vidExcluindo ? (
                                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                                ) : (
                                  <Trash2 className="w-4 h-4 shrink-0" />
                                )}
                                <span>{vidExcluindo ? 'Excluindo...' : 'Confirmar exclusão'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={vidExcluindo}
                                onClick={() => setVidConfirmandoExclusao(false)}
                                className="min-h-[46px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          )}
                        </div>

                        {vidAcaoInfo && (
                          <div
                            className={`rounded-xl border-2 p-3 space-y-2 ${
                              vidAcaoInfo.tipo === 'sucesso'
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : 'bg-amber-50 border-amber-400 text-amber-950'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  vidAcaoInfo.tipo === 'sucesso'
                                    ? 'text-emerald-700'
                                    : 'text-amber-700'
                                }`}
                              />
                              <div className="text-xs font-bold leading-snug">
                                <p>{vidAcaoInfo.mensagem}</p>
                                {vidAcaoInfo.nomeArquivo && (
                                  <p className="text-[11px] opacity-80 mt-0.5">
                                    Arquivo: {vidAcaoInfo.nomeArquivo}
                                  </p>
                                )}
                              </div>
                            </div>
                            {(vidAcaoInfo.streamUrl ||
                              vidLinksHttp?.streamUrl ||
                              vidPreviewBlobUrl) && (
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={
                                    vidAcaoInfo.streamUrl ||
                                    vidLinksHttp?.streamUrl ||
                                    vidPreviewBlobUrl
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[34px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-[11px] font-black inline-flex items-center gap-1.5 hover:bg-slate-50"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                  <span>Abrir vídeo em nova aba para salvar</span>
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ABA 3 EXCLUSIVA PLANO RUBI: CRIAR CATÁLOGO (ATÉ 20 PRODUTOS) */}
              {modalIAPlano.id === 'rubi' && abaModalRubi === 'catalogo' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 text-white p-3.5">
                    <div>
                      <p className="text-sm font-black">Catálogo Digital do Comércio</p>
                      <p className="text-xs text-slate-300">
                        Adicione até 20 produtos com foto, nome, preço e descrição. Salva direto no Supabase e libera o botão Ver Catálogo em Empresas.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black shrink-0 tabular-nums">
                      {catItens.length} / 20 produtos
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        Nome do comércio *
                      </label>
                      <input
                        type="text"
                        value={catComercio}
                        onChange={(e) => setCatComercio(e.target.value)}
                        placeholder="Ex: RACE Indaiatuba"
                        className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        WhatsApp para pedidos *
                      </label>
                      <input
                        type="tel"
                        value={catWhatsapp}
                        onChange={(e) => setCatWhatsapp(e.target.value)}
                        placeholder="Ex: (19) 99999-9999"
                        className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                  </div>

                  <form
                    onSubmit={adicionarProdutoAoCatalogo}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                  >
                    <p className="text-sm font-black text-slate-950">
                      Adicionar produto ({catItens.length}/20)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={catProdNome}
                        onChange={(e) => setCatProdNome(e.target.value)}
                        placeholder="Nome do produto *"
                        className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-950"
                      />
                      <input
                        type="text"
                        value={catProdPreco}
                        onChange={(e) => setCatProdPreco(e.target.value)}
                        placeholder="Preço (ex: R$ 79,90) *"
                        className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-950"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={catProdDesc}
                      onChange={(e) => setCatProdDesc(e.target.value)}
                      placeholder="Descrição do produto (opcional)"
                      className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <label className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                          <Camera className="w-4 h-4 text-rose-700" />
                          <span>{catProdFoto ? 'Foto adicionada' : 'Foto do produto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={selecionarFotoProdutoCatalogo}
                            className="hidden"
                          />
                        </label>
                        {catProdFoto && (
                          <img
                            src={catProdFoto}
                            alt="Prévia do produto"
                            className="w-10 h-10 rounded-lg object-contain bg-[#0B3D24] p-0.5 border border-slate-300"
                          />
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={catSalvando || catItens.length >= 20}
                        className="min-h-[44px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {catSalvando ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span>
                          {catItens.length >= 20
                            ? 'Limite de 20 atingido'
                            : catSalvando
                            ? 'Salvando...'
                            : 'Adicionar Produto'}
                        </span>
                      </button>
                    </div>
                  </form>

                  {catErro && (
                    <div className="rounded-xl bg-red-50 border-2 border-red-300 p-3 flex items-start gap-2 text-red-900">
                      <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <p className="text-sm font-bold">{catErro}</p>
                    </div>
                  )}

                  {catSucessoMsg && (
                    <div className="rounded-xl bg-emerald-50 border-2 border-emerald-400 p-3 flex items-center gap-2 text-emerald-950">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <p className="text-sm font-bold">{catSucessoMsg}</p>
                    </div>
                  )}

                  {catItens.length > 0 && (
                    <div className="space-y-3">
                      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white max-h-64 overflow-y-auto px-3">
                        {catItens.map((item, idx) => (
                          <div
                            key={item.id}
                            className="py-2.5 flex items-center justify-between gap-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-black text-slate-400 w-5 shrink-0">
                                {idx + 1}.
                              </span>
                              {item.foto ? (
                                <img
                                  src={item.foto}
                                  alt={item.nome}
                                  className="w-11 h-11 rounded-lg object-contain bg-[#0B3D24] p-0.5 border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                                  <BookOpen className="w-4 h-4" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold text-slate-950 truncate">
                                  {item.nome}{' '}
                                  {item.preco && (
                                    <span className="text-emerald-700 font-black">
                                      · {item.preco}
                                    </span>
                                  )}
                                </p>
                                {item.descricao && (
                                  <p className="text-xs text-slate-600 truncate">
                                    {item.descricao}
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={catSalvando}
                              onClick={() => void removerProdutoDoCatalogo(item.id)}
                              aria-label={`Remover ${item.nome}`}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-slate-800 break-all">
                        Link público do catálogo:{' '}
                        <span className="text-rose-800">{linkCatalogoAtual}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          disabled={catBaixandoImg}
                          onClick={() => void baixarCatalogoRubiImagem()}
                          className="min-h-[46px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          {catBaixandoImg ? (
                            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          ) : (
                            <Download className="w-4 h-4 shrink-0" />
                          )}
                          <span>Baixar catálogo</span>
                        </button>
                        <button
                          type="button"
                          onClick={compartilharCatalogoRubiWhatsapp}
                          className="min-h-[46px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Share2 className="w-4 h-4 shrink-0" />
                          <span>Compartilhar catálogo</span>
                        </button>
                        {onAbrirCatalogo && (
                          <button
                            type="button"
                            onClick={() => {
                              const alvo =
                                catComercioIdSalvo ||
                                meuPlano?.pedidoAtual?.comercioId ||
                                meuPlano?.pedidoAtual?.id ||
                                catComercio.trim();
                              setModalIAPlano(null);
                              onAbrirCatalogo(alvo, catItens);
                            }}
                            className="min-h-[46px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <ExternalLink className="w-4 h-4 shrink-0" />
                            <span>Ver Página do Catálogo</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ABA 4 EXCLUSIVA PLANO RUBI: MEUS VÍDEOS */}
              {modalIAPlano.id === 'rubi' && abaModalRubi === 'meus_videos' && (
                <div className="space-y-4">
                  <PainelArquivosRubi
                    comercioNome={
                      catComercio ||
                      vidComercio ||
                      meuPlano?.pedidoAtual?.nomeComercio ||
                      contaAtiva?.nome ||
                      'Seu Comércio'
                    }
                    comercioId={
                      catComercioIdSalvo ||
                      meuPlano?.pedidoAtual?.comercioId ||
                      meuPlano?.pedidoAtual?.id ||
                      contaAtiva?.id
                    }
                    whatsapp={
                      catWhatsapp ||
                      vidWhatsapp ||
                      meuPlano?.pedidoAtual?.whatsapp ||
                      contaAtiva?.whatsapp
                    }
                    tokenUsuario={tokenUsuario}
                    videoGerado={vidResultado}
                    rascunhosServidor={meuPlano?.rascunhosVideos || []}
                    catalogo={catItens}
                    onAbrirCatalogo={
                      onAbrirCatalogo
                        ? () =>
                            onAbrirCatalogo(
                              catComercioIdSalvo ||
                                meuPlano?.pedidoAtual?.comercioId ||
                                meuPlano?.pedidoAtual?.id ||
                                catComercio ||
                                contaAtiva?.nome ||
                                '',
                              catItens
                            )
                        : undefined
                    }
                    onIrCriarRubi={(aba) => setAbaModalRubi(aba)}
                    onVideoRubiPublicado={(payload) => {
                      setVidResultado(payload.videoGerado);
                      onVideoRubiPublicado?.(payload);
                      onPedidoCriado?.();
                    }}
                    onVideoRubiExcluido={(payload) => {
                      if (!payload.videoId || vidResultado?.id === payload.videoId) {
                        setVidResultado(null);
                      }
                      onVideoRubiExcluido?.(payload);
                      onPedidoCriado?.();
                    }}
                    fallbackVazio={
                      <div className="rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 p-8 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                          <Film className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-base font-black text-slate-950">
                            Nenhum vídeo salvo no painel
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                            Todo vídeo gerado fica salvo aqui como Rascunho para publicar, baixar ou excluir depois.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAbaModalRubi('video')}
                          className="min-h-[44px] px-5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-black text-sm inline-flex items-center gap-2 cursor-pointer shadow-md"
                        >
                          <Film className="w-4 h-4" />
                          <span>Criar Vídeo Agora</span>
                        </button>
                      </div>
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Pagamento Pix / Cartão */}
      {pagamentoAberto && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPagamentoAberto(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-900 text-white flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {pagamentoAberto.forma === 'pix' ? (
                    <QrCode className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <CreditCard className="w-5 h-5 text-amber-400" />
                  )}
                  <h3 className="text-lg font-black">
                    {pagamentoAberto.plano.nome} ·{' '}
                    {pagamentoAberto.forma === 'pix' ? 'Pagamento com Pix' : 'Pagamento com Cartão'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPagamentoAberto(null)}
                  aria-label="Fechar pagamento"
                  className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPagamentoAberto(null);
                  if (onIrEntrar) onIrEntrar();
                }}
                className="text-xs font-bold text-amber-300 hover:text-amber-200 hover:underline text-left inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Já tenho plano ativo, entrar como Comércio</span>
              </button>
            </div>

            <div className="p-5 space-y-4">
              {wizRepCodigo && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-amber-950 uppercase tracking-wide">
                        Código do Representante: <span className="text-slate-950">{wizRepCodigo}</span>
                      </p>
                      <p className="text-xs text-slate-700 truncate font-semibold">
                        Indicado por: <strong className="text-slate-950 font-black">{wizRepInfo?.nome || 'Representante'}</strong>
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 shrink-0 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Travado
                  </span>
                </div>
              )}

              {!pagConfirmado && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setPagamentoAberto({ ...pagamentoAberto, forma: 'pix' });
                      setPixCopiado(false);
                    }}
                    className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      pagamentoAberto.forma === 'pix'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>Pagar no Pix</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPagamentoAberto({ ...pagamentoAberto, forma: 'cartao' });
                    }}
                    className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      pagamentoAberto.forma === 'cartao'
                        ? 'bg-slate-900 text-amber-300 shadow-xs'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>Pagar no Cartão</span>
                  </button>
                </div>
              )}

              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-700">{pagamentoAberto.plano.duracao}</p>
                  <p className="text-2xl font-black text-emerald-800 tabular-nums">
                    {pagamentoAberto.forma === 'pix'
                      ? `${pagamentoAberto.plano.valorPix} no Pix`
                      : `${pagamentoAberto.plano.parcelado} no Cartão`}
                  </p>
                </div>
              </div>

              {pagamentoAberto.forma === 'pix' && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                  <p className="text-sm font-extrabold text-slate-900">
                    Código Pix Copia e Cola do Portal:
                  </p>
                  <p className="text-xs font-mono bg-white p-2.5 rounded-xl border border-slate-200 break-all text-slate-800">
                    {codigoPixCopiaECola}
                  </p>
                  <button
                    type="button"
                    onClick={copiarPix}
                    className="w-full min-h-[44px] rounded-xl bg-white hover:bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {pixCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{pixCopiado ? 'Código Pix Copiado!' : 'Copiar Código Pix'}</span>
                  </button>
                </div>
              )}

              {pagConfirmado ? (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-500 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-slate-950 font-black text-base">
                    <Clock className="w-6 h-6 text-amber-700 shrink-0" />
                    <span>Pedido registrado para {pagNomeComercio} ({pagamentoAberto.plano.nome})</span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    Pedido registrado, pague e aguarde confirmação do ADM para liberar a criação.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPagamentoAberto(null)}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-extrabold cursor-pointer"
                  >
                    Entendi, fechar
                  </button>
                </div>
              ) : (
                <form onSubmit={confirmarPedidoPlano} className="space-y-3">
                  <input
                    type="text"
                    value={pagNomeComercio}
                    onChange={(e) => setPagNomeComercio(e.target.value)}
                    placeholder="Nome do seu comércio *"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                  <input
                    type="tel"
                    value={pagWhatsapp}
                    onChange={(e) => setPagWhatsapp(e.target.value)}
                    placeholder="Seu WhatsApp com DDD *"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                  {pagErro && <p className="text-sm font-bold text-red-700">{pagErro}</p>}
                  <button
                    type="submit"
                    disabled={pagEnviando}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black cursor-pointer disabled:opacity-60"
                  >
                    {pagEnviando
                      ? 'Confirmando...'
                      : pagamentoAberto.forma === 'pix'
                      ? `Confirmar Pix (${pagamentoAberto.plano.valorPix})`
                      : `Confirmar Cartão (${pagamentoAberto.plano.parcelado})`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Sobreposição enquanto verifica login e plano ativo no Supabase */}
      {verificandoAcessoPlano && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl px-6 py-5 flex items-center gap-3">
            <Loader2 className="w-6 h-6 text-rose-700 animate-spin shrink-0" />
            <p className="text-sm sm:text-base font-black text-slate-950">
              Verificando seu plano ativo...
            </p>
          </div>
        </div>
      )}

      {/* Modal Escolha de Acesso (não logado como Comércio) */}
      {modalEscolhaAcesso && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalEscolhaAcesso(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-950">
                    {modalEscolhaAcesso.titulo}
                  </h3>
                  <p className="text-sm text-slate-700 font-medium mt-1">
                    {modalEscolhaAcesso.descricao}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalEscolhaAcesso(null)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-slate-800" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalEscolhaAcesso(null);
                  setLoginComercioInput('');
                  setSenhaComercioInput('');
                  setLoginComercioErro('');
                  setModalLoginComercioAberto(true);
                }}
                className="w-full min-h-[50px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Store className="w-5 h-5 text-amber-300 shrink-0" />
                <span>Entrar como Comércio</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const planoPreferido = modalEscolhaAcesso.planoId || 'ouro';
                  abrirWizardCadastroPlano(planoPreferido, 'pix');
                }}
                className="w-full min-h-[50px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Crown className="w-5 h-5 shrink-0" />
                <span>Fazer cadastro e assinar plano</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bloqueio por Plano (exclusivo Rubi / sem plano / pendente / plano já ativo) */}
      {modalBloqueioPlano && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalBloqueioPlano(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    modalBloqueioPlano.tipo === 'ja_ativo'
                      ? 'bg-emerald-100 text-emerald-800'
                      : modalBloqueioPlano.tipo === 'exclusivo_rubi'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {modalBloqueioPlano.tipo === 'ja_ativo' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : modalBloqueioPlano.tipo === 'pendente' ? (
                    <Clock className="w-6 h-6" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-950">
                    {modalBloqueioPlano.titulo}
                  </h3>
                  <p className="text-sm text-slate-700 font-medium mt-1">
                    {modalBloqueioPlano.mensagem}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalBloqueioPlano(null)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-slate-800" />
              </button>
            </div>

            {modalBloqueioPlano.tipo === 'ja_ativo' &&
              modalBloqueioPlano.planoAtivoAtual === 'rubi' && (
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setModalBloqueioPlano(null);
                      const rubiPlano = planosExibidos.find((p) => p.id === 'rubi') || PLANOS[1];
                      void abrirModalIAComPlano(rubiPlano, 'anuncio');
                    }}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Criar Anúncio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalBloqueioPlano(null);
                      const rubiPlano = planosExibidos.find((p) => p.id === 'rubi') || PLANOS[1];
                      void abrirModalIAComPlano(rubiPlano, 'video');
                    }}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    <span>Criar Vídeo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalBloqueioPlano(null);
                      const rubiPlano = planosExibidos.find((p) => p.id === 'rubi') || PLANOS[1];
                      void abrirModalIAComPlano(rubiPlano, 'catalogo');
                    }}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Criar Catálogo</span>
                  </button>
                </div>
              )}

            {modalBloqueioPlano.tipo === 'ja_ativo' &&
              modalBloqueioPlano.planoAtivoAtual === 'ouro' && (
                <button
                  type="button"
                  onClick={() => {
                    setModalBloqueioPlano(null);
                    const ouroPlano = planosExibidos.find((p) => p.id === 'ouro') || PLANOS[0];
                    void abrirModalIAComPlano(ouroPlano, 'anuncio');
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Criar Anúncio</span>
                </button>
              )}

            {(modalBloqueioPlano.tipo === 'exclusivo_rubi' ||
              modalBloqueioPlano.tipo === 'sem_plano') && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalBloqueioPlano(null);
                    rolarParaPlanos();
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gem className="w-4 h-4 text-amber-300" />
                  <span>
                    {modalBloqueioPlano.tipo === 'exclusivo_rubi'
                      ? 'Conhecer Plano Rubi'
                      : 'Ver planos e assinar'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalBloqueioPlano(null)}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            )}

            {modalBloqueioPlano.tipo === 'pendente' && (
              <button
                type="button"
                onClick={() => setModalBloqueioPlano(null)}
                className="w-full min-h-[46px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black cursor-pointer"
              >
                Entendi, aguardar confirmação
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal Cadastro e Assinatura em 3 Etapas (Cadastro -> Plano -> Pagamento) */}
      {wizardAberto &&
        (() => {
          const listaPlanosWizard =
            planosExibidos.length > 0 ? planosExibidos : PLANOS;
          const planoWizardAtual =
            listaPlanosWizard.find((p) => p.id === wizPlanoId) ||
            listaPlanosWizard[0] ||
            PLANOS[0];
          const codigoPixWizard = gerarCodigoPixPorPlano(planoWizardAtual.id);
          const ocupadoWizard = wizValidandoLogin || wizEnviando;

          return (
            <div
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
              onClick={() => (!ocupadoWizard ? setWizardAberto(false) : undefined)}
            >
              <div
                className="w-full max-w-lg bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-5 my-auto max-h-[92vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Cabeçalho */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-black text-slate-950 leading-tight">
                        {wizardEtapa === 'cadastro'
                          ? 'Cadastro do Comércio'
                          : wizardEtapa === 'plano'
                          ? 'Escolha seu Plano'
                          : wizardEtapa === 'pagamento'
                          ? 'Pagamento do Plano'
                          : 'Cadastro concluído'}
                      </h3>
                      <p className="text-xs text-slate-600 font-medium">
                        {wizardEtapa === 'concluido'
                          ? 'Aguardando confirmação do ADM'
                          : 'Siga as 3 etapas para criar sua conta e registrar seu pedido'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={ocupadoWizard}
                    onClick={() => setWizardAberto(false)}
                    aria-label="Fechar"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <X className="w-5 h-5 text-slate-800" />
                  </button>
                </div>

                {/* Indicador de etapas */}
                {wizardEtapa !== 'concluido' && (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'cadastro', label: '1. Cadastro' },
                      { id: 'plano', label: '2. Plano' },
                      { id: 'pagamento', label: '3. Pagamento' },
                    ].map((etapa, idx) => {
                      const ordemAtual =
                        wizardEtapa === 'cadastro'
                          ? 0
                          : wizardEtapa === 'plano'
                          ? 1
                          : 2;
                      const ativa = idx === ordemAtual;
                      const concluida = idx < ordemAtual;
                      return (
                        <div
                          key={etapa.id}
                          className={`text-center py-2 px-1.5 rounded-xl text-xs font-black border ${
                            ativa
                              ? 'bg-slate-900 text-amber-300 border-slate-900'
                              : concluida
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          {etapa.label}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ETAPA 1: CADASTRO DO COMÉRCIO */}
                {wizardEtapa === 'cadastro' && (
                  <form onSubmit={avancarParaPlano} className="space-y-3.5">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        Nome do comércio *
                      </label>
                      <input
                        type="text"
                        required
                        value={wizNomeComercio}
                        onChange={(e) => setWizNomeComercio(e.target.value)}
                        placeholder="Ex: Padaria Central Indaiatuba"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Responsável *
                        </label>
                        <input
                          type="text"
                          required
                          value={wizResponsavel}
                          onChange={(e) => setWizResponsavel(e.target.value)}
                          placeholder="Seu nome completo"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={wizWhatsapp}
                          onChange={(e) => setWizWhatsapp(e.target.value)}
                          placeholder="(19) 99999-9999"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        Categoria *
                      </label>
                      <select
                        required
                        value={wizCategoria}
                        onChange={(e) => setWizCategoria(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-950"
                      >
                        {CATEGORIAS_COMERCIO.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Código do Representante - Travado com cadeado se veio de link ?rep= ou storage; opcional editável caso contrário */}
                    {wizRepTravado && wizRepCodigo ? (
                      <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-3.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-amber-700" />
                            Código do Representante
                          </label>
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Travado no link
                          </span>
                        </div>
                        <p className="text-sm font-black text-slate-950">
                          {wizRepCodigo}
                          <span className="font-semibold text-slate-700 ml-1.5">
                            · Indicado por: <strong className="text-slate-950 font-black">{wizRepInfo?.nome || 'Representante'}</strong>
                          </span>
                        </p>
                        {wizRepErro && (
                          <p className="text-xs text-amber-700 font-bold flex items-center gap-1 pt-0.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            {wizRepErro}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <label className="block text-sm font-bold text-slate-800">
                            Código do Representante (opcional)
                          </label>
                          {wizRepValidando && (
                            <span className="text-xs text-amber-800 flex items-center gap-1 font-semibold">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              Verificando...
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={wizRepCodigo}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
                            setWizRepCodigo(val);
                            setWizRepErro('');
                            if (!val) {
                              setWizRepInfo(null);
                            }
                          }}
                          onBlur={() => {
                            if (wizRepCodigo.trim()) {
                              void validarRepresentante(wizRepCodigo.trim());
                            }
                          }}
                          placeholder="Ex: REP-JOS569 (se tiver)"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 uppercase"
                        />
                        {wizRepInfo && wizRepInfo.aprovado && (
                          <p className="text-xs text-emerald-800 font-bold mt-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            Indicado por: {wizRepInfo.nome} ({wizRepCodigo})
                          </p>
                        )}
                        {wizRepErro && (
                          <p className="text-xs text-amber-700 font-bold mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            {wizRepErro}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1">
                        Login ou E-mail *
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="username"
                        value={wizLoginOuEmail}
                        onChange={(e) => setWizLoginOuEmail(e.target.value)}
                        placeholder="Ex: padariacentral ou contato@loja.com"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Senha *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={4}
                          autoComplete="new-password"
                          value={wizSenha}
                          onChange={(e) => setWizSenha(e.target.value)}
                          placeholder="Mínimo 4 caracteres"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1">
                          Confirmar senha *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={4}
                          autoComplete="new-password"
                          value={wizConfirmarSenha}
                          onChange={(e) => setWizConfirmarSenha(e.target.value)}
                          placeholder="Repita a senha"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                        />
                      </div>
                    </div>

                    {wizErro && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{wizErro}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={wizValidandoLogin}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 transition-colors"
                    >
                      {wizValidandoLogin ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Validando login...</span>
                        </>
                      ) : (
                        <span>Continuar para escolher plano</span>
                      )}
                    </button>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setWizardAberto(false);
                          setLoginComercioInput('');
                          setSenhaComercioInput('');
                          setLoginComercioErro('');
                          setModalLoginComercioAberto(true);
                        }}
                        className="text-xs sm:text-sm font-extrabold text-slate-700 hover:text-slate-950 hover:underline cursor-pointer"
                      >
                        Já tenho conta de Comércio, entrar
                      </button>
                    </div>
                  </form>
                )}

                {/* ETAPA 2: ESCOLHA DO PLANO */}
                {wizardEtapa === 'plano' && (
                  <div className="space-y-4">
                    {/* Código do Representante travado com cadeado */}
                    {wizRepCodigo && (
                      <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-amber-950 uppercase tracking-wide">
                              Código do Representante: <span className="text-slate-950">{wizRepCodigo}</span>
                            </p>
                            <p className="text-xs text-slate-700 truncate font-semibold">
                              Indicado por: <strong className="text-slate-950 font-black">{wizRepInfo?.nome || 'Representante'}</strong>
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 shrink-0 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Travado
                        </span>
                      </div>
                    )}

                    <div className="space-y-3">
                      {listaPlanosWizard.map((plano) => {
                        const selecionado = wizPlanoId === plano.id;
                        const ehRubi = plano.id === 'rubi';
                        return (
                          <button
                            key={plano.id}
                            type="button"
                            onClick={() => {
                              setWizPlanoId(plano.id);
                              setWizErro('');
                            }}
                            className={`w-full text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                              selecionado
                                ? ehRubi
                                  ? 'border-rose-700 bg-rose-50/70 shadow-sm'
                                  : 'border-amber-500 bg-amber-50/80 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-slate-400'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {ehRubi ? (
                                  <Gem className="w-5 h-5 text-rose-700 shrink-0" />
                                ) : (
                                  <Crown className="w-5 h-5 text-amber-600 shrink-0" />
                                )}
                                <div>
                                  <p className="text-base font-black text-slate-950">
                                    {plano.nome}
                                  </p>
                                  <p className="text-xs font-bold text-slate-600">
                                    {plano.duracao}
                                  </p>
                                </div>
                              </div>
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${
                                  selecionado
                                    ? ehRubi
                                      ? 'bg-rose-700 border-rose-700 text-white'
                                      : 'bg-amber-500 border-amber-500 text-slate-950'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {selecionado && <Check className="w-3.5 h-3.5" />}
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                              <span className="font-black text-slate-950">
                                Pix: {plano.valorPix}
                              </span>
                              <span className="font-bold text-slate-700">
                                Cartão: {plano.parcelado}
                              </span>
                            </div>

                            <ul className="mt-2.5 space-y-1">
                              {plano.beneficios.map((ben, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-slate-700 font-medium flex items-start gap-1.5"
                                >
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                      ehRubi ? 'text-rose-700' : 'text-amber-600'
                                    }`}
                                  />
                                  <span>{ben}</span>
                                </li>
                              ))}
                            </ul>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setWizErro('');
                          setWizardEtapa('cadastro');
                        }}
                        className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-black cursor-pointer"
                      >
                        Voltar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWizErro('');
                          setWizardEtapa('pagamento');
                        }}
                        className="flex-1 min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black cursor-pointer transition-colors"
                      >
                        Continuar para pagamento
                      </button>
                    </div>
                  </div>
                )}

                {/* ETAPA 3: PAGAMENTO */}
                {wizardEtapa === 'pagamento' && (
                  <div className="space-y-4">
                    {/* Código do Representante travado com cadeado */}
                    {wizRepCodigo && (
                      <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-amber-950 uppercase tracking-wide">
                              Código do Representante: <span className="text-slate-950">{wizRepCodigo}</span>
                            </p>
                            <p className="text-xs text-slate-700 truncate font-semibold">
                              Indicado por: <strong className="text-slate-950 font-black">{wizRepInfo?.nome || 'Representante'}</strong>
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 shrink-0 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Travado
                        </span>
                      </div>
                    )}

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-slate-950">
                          {planoWizardAtual.nome}
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          {planoWizardAtual.duracao}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">
                        Comércio: <strong className="text-slate-950">{wizNomeComercio}</strong>
                      </p>
                      <p className="text-xs text-slate-700 font-medium">
                        Login: <strong className="text-slate-950">{wizLoginOuEmail}</strong>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={wizEnviando}
                        onClick={() => setWizFormaPagamento('pix')}
                        className={`min-h-[48px] px-3 rounded-xl border-2 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                          wizFormaPagamento === 'pix'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <QrCode className="w-4 h-4 shrink-0" />
                        <span>Pagar com Pix</span>
                      </button>
                      <button
                        type="button"
                        disabled={wizEnviando}
                        onClick={() => setWizFormaPagamento('cartao')}
                        className={`min-h-[48px] px-3 rounded-xl border-2 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                          wizFormaPagamento === 'cartao'
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span>Pagar com Cartão</span>
                      </button>
                    </div>

                    {wizFormaPagamento === 'pix' ? (
                      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-black text-emerald-950">
                            Valor no Pix: {planoWizardAtual.valorPix}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-900 font-medium">
                          Copie o código Pix abaixo para pagar após concluir o registro do pedido:
                        </p>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={codigoPixWizard}
                            className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl border border-emerald-300 bg-white text-xs text-slate-800 font-mono"
                          />
                          <button
                            type="button"
                            onClick={copiarPixWizard}
                            className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{wizPixCopiado ? 'Copiado!' : 'Copiar'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                        <p className="text-sm font-black text-slate-950">
                          Cartão: {planoWizardAtual.parcelado}
                        </p>
                        <p className="text-xs text-slate-700 font-medium">
                          Ao confirmar o pedido abaixo, seu cadastro será criado com status Pendente e o ADM enviará o link de pagamento no seu WhatsApp para confirmação e liberação do plano.
                        </p>
                      </div>
                    )}

                    {wizErro && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{wizErro}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={wizEnviando}
                        onClick={() => {
                          setWizErro('');
                          setWizardEtapa('plano');
                        }}
                        className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-black cursor-pointer disabled:opacity-60"
                      >
                        Voltar
                      </button>
                      <button
                        type="button"
                        disabled={wizEnviando}
                        onClick={() => void finalizarCadastroEPedido(wizFormaPagamento)}
                        className={`flex-1 min-h-[48px] px-4 rounded-xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 transition-colors ${
                          wizFormaPagamento === 'pix'
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {wizEnviando ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Salvando cadastro e pedido...</span>
                          </>
                        ) : wizFormaPagamento === 'pix' ? (
                          <span>Confirmar pedido Pix</span>
                        ) : (
                          <span>Confirmar pedido Cartão</span>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* ETAPA CONCLUÍDO (SEM botão Criar) */}
                {wizardEtapa === 'concluido' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
                      <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm sm:text-base font-black text-slate-950">
                          Cadastro feito, pague e aguarde confirmação do ADM. Seu login já está criado.
                        </p>
                        <p className="text-xs text-slate-700 font-medium">
                          Status do pedido: <strong>Pendente</strong>
                          {wizPedidoInfo
                            ? ` · ${wizPedidoInfo.planoNome} (${wizPedidoInfo.valor} — ${
                                wizPedidoInfo.forma === 'pix' ? 'Pix' : 'Cartão'
                              })`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                      <p className="text-xs font-bold text-slate-600">
                        Seu login de acesso (salvo no Supabase)
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm sm:text-base font-black text-slate-950 break-all">
                          {wizLoginCriado}
                        </span>
                        <button
                          type="button"
                          onClick={copiarLoginWizard}
                          className="min-h-[38px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{wizLoginCopiado ? 'Copiado!' : 'Copiar'}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        Use esse login e a senha escolhida após o ADM confirmar o pagamento e ativar seu plano.
                      </p>
                    </div>

                    {wizPedidoInfo?.forma === 'pix' && (
                      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2">
                        <p className="text-xs font-black text-emerald-950">
                          Código Pix Copia e Cola ({wizPedidoInfo.valor})
                        </p>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={codigoPixWizard}
                            className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl border border-emerald-300 bg-white text-xs text-slate-800 font-mono"
                          />
                          <button
                            type="button"
                            onClick={copiarPixWizard}
                            className="min-h-[38px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{wizPixCopiado ? 'Copiado!' : 'Copiar'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setWizardAberto(false);
                        setWizSenha('');
                        setWizConfirmarSenha('');
                      }}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black cursor-pointer"
                    >
                      Entendi, fechar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      {/* Modal Login de Comércio Direto */}
      {modalLoginComercioAberto && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => (!loginComercioEntrando ? setModalLoginComercioAberto(false) : undefined)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B3D24] px-5 py-3.5 border-b border-yellow-400/35 flex items-center justify-between gap-3">
              <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
              <button
                type="button"
                disabled={loginComercioEntrando}
                onClick={() => setModalLoginComercioAberto(false)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FACC15] text-[#0B3D24] flex items-center justify-center shrink-0 shadow-xs">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950">Entrar como Comércio</h3>
                <p className="text-xs text-slate-600 font-medium">Acesse sua conta com plano ativo</p>
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cred = loginComercioInput.trim();
                const senha = senhaComercioInput;
                if (!cred || !senha) {
                  setLoginComercioErro('Informe seu login ou e-mail e sua senha.');
                  return;
                }
                setLoginComercioEntrando(true);
                setLoginComercioErro('');
                try {
                  if (onLogin) {
                    await onLogin({ loginOuEmail: cred, senha });
                    setModalLoginComercioAberto(false);
                  } else {
                    throw new Error('Função de login indisponível.');
                  }
                } catch (err) {
                  setLoginComercioErro(
                    err instanceof Error ? err.message : 'Login, e-mail ou senha incorretos.'
                  );
                } finally {
                  setLoginComercioEntrando(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Login ou E-mail *
                </label>
                <input
                  type="text"
                  value={loginComercioInput}
                  onChange={(e) => setLoginComercioInput(e.target.value)}
                  placeholder="Ex: race ou contato@race.com"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-sm font-bold text-slate-800">Senha *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginComercioErro(
                        'Para recuperar sua senha, entre em contato com o suporte do ADM do Portal.'
                      );
                    }}
                    className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <input
                  type="password"
                  value={senhaComercioInput}
                  onChange={(e) => setSenhaComercioInput(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>

              {loginComercioErro && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
                >
                  {loginComercioErro}
                </div>
              )}

              <button
                type="submit"
                disabled={loginComercioEntrando}
                className="w-full min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-base font-black cursor-pointer shadow-md disabled:opacity-60 transition-colors"
              >
                {loginComercioEntrando ? 'Entrando...' : 'Entrar na Minha Conta Comércio'}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalLoginComercioAberto(false)}
                className="text-xs sm:text-sm font-extrabold text-slate-700 hover:text-slate-950 hover:underline cursor-pointer"
              >
                Ainda não tenho conta, ver planos
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {modalVagasComercioAberto && tokenUsuario && (
        <SecaoVagasComercioModal
          tokenUsuario={tokenUsuario}
          onFechar={() => setModalVagasComercioAberto(false)}
        />
      )}
    </div>
  );
};
