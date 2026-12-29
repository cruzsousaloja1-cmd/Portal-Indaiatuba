import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Megaphone,
  Mic,
  Music,
  Pause,
  Play,
  Share2,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  STATUS_VIDEO_PUBLICADO,
  STATUS_VIDEO_RASCUNHO,
  normalizarStatusVideoPortal,
  type AtualizacaoTempoRealIA,
  type Comercio,
  type EventoTempoReal,
  type Publicacao,
  type TipoVideoPortal,
  type TrilhaVideoRubi,
  type VideoRubiGerado,
  type VozVideoPortal,
} from '../types';
import {
  rotuloTipoVideoPortal,
  rotuloTrilhaVideoRubi,
  rotuloVozVideoPortal,
  TIPOS_VIDEO_PORTAL,
  TRILHAS_VIDEO_RUBI,
  VOZES_VIDEO_PORTAL,
} from '../utils/audioVideoRubi';
import {
  removerRascunhoVideoPorIdentificadores,
  salvarRascunhoVideoEmIdentificadores,
} from '../utils/videoRascunhos';
import {
  baixarVideoRubi,
  compartilharArquivoVideoRubi,
  dataUrlParaBlob,
  excluirVideoRubiServidorApi,
  gerarVideoRubiServidorApi,
  lerImagemComprimidaRubi,
  montarNomeArquivoVideoRubi,
  publicarVideoRubiServidorApi,
} from '../utils/videoRubiHelper';

interface CriadorVideoPortalProps {
  modo: 'adm' | 'comercio';
  tokenAdm?: string;
  tokenUsuario?: string;
  comercioId?: string;
  pedidoPlanoId?: string;
  nomeInicial?: string;
  whatsappInicial?: string;
  logoInicial?: string;
  videosNoMes?: number;
  limiteMensal?: number;
  dataLiberacao?: string;
  onTokenAdmInvalido?: () => void;
  onAbrirMeusVideos?: () => void;
  onVideoGerado?: (payload: {
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
  }) => void;
  onVideoPublicado?: (payload: {
    publicacao: Publicacao;
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onVideoExcluido?: (payload: {
    videoId?: string;
    publicacoesRemovidas?: string[];
    comercios?: Comercio[];
  }) => void;
}

export const CriadorVideoPortal: React.FC<CriadorVideoPortalProps> = ({
  modo,
  tokenAdm,
  tokenUsuario,
  comercioId,
  pedidoPlanoId,
  nomeInicial,
  whatsappInicial = '',
  logoInicial = '',
  videosNoMes = 0,
  limiteMensal = 30,
  dataLiberacao = '',
  onTokenAdmInvalido,
  onAbrirMeusVideos,
  onVideoGerado,
  onVideoPublicado,
  onVideoExcluido,
}) => {
  const ehAdm = modo === 'adm';
  const [nomeEmpresa, setNomeEmpresa] = useState(
    () => (nomeInicial || '').trim() || (ehAdm ? 'INDAIÁ VIEWS' : '')
  );
  const [logoFoto, setLogoFoto] = useState(() => (ehAdm ? '' : logoInicial || ''));
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [preco, setPreco] = useState('');
  const [whatsapp, setWhatsapp] = useState(whatsappInicial);
  const [mostrarWhatsapp, setMostrarWhatsapp] = useState(false);

  const [tipoVideo, setTipoVideo] = useState<TipoVideoPortal>('animado');
  const [voz, setVoz] = useState<VozVideoPortal>('Kore');
  const [trilhaAudio, setTrilhaAudio] = useState<TrilhaVideoRubi>('animada');

  const [gerando, setGerando] = useState(false);
  const [posicaoFila, setPosicaoFila] = useState(0);
  const [progresso, setProgresso] = useState(0);
  const [etapa, setEtapa] = useState('Gerando seu vídeo, aguarde...');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const [cotaLocal, setCotaLocal] = useState<{
    videosNoMes: number;
    limiteMensal: number;
    dataLiberacao: string;
  } | null>(null);

  const [videoResultado, setVideoResultado] = useState<VideoRubiGerado | null>(null);
  const [mudoPreview, setMudoPreview] = useState(false);
  const [tocandoPreview, setTocandoPreview] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);

  const [baixando, setBaixando] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [confirmandoExcluir, setConfirmandoExcluir] = useState(false);
  const [acaoInfo, setAcaoInfo] = useState<{
    tipo: 'sucesso' | 'aviso';
    mensagem: string;
  } | null>(null);

  const videosUsadosMes = cotaLocal?.videosNoMes ?? videosNoMes;
  const limiteEfetivo = cotaLocal?.limiteMensal ?? limiteMensal;
  const liberacaoEfetiva = cotaLocal?.dataLiberacao ?? dataLiberacao;
  const atingiuLimite = !ehAdm && videosUsadosMes >= limiteEfetivo;

  useEffect(() => {
    if (!ehAdm && nomeInicial && !nomeEmpresa) {
      setNomeEmpresa(nomeInicial);
    }
  }, [ehAdm, nomeInicial, nomeEmpresa]);

  useEffect(() => {
    if (!ehAdm && whatsappInicial && !whatsapp) {
      setWhatsapp(whatsappInicial);
    }
  }, [ehAdm, whatsappInicial, whatsapp]);

  const blobVideoUrl = useMemo(() => {
    const raw = videoResultado?.videoUrl || '';
    if (!raw) return '';
    if (!raw.startsWith('data:') || typeof URL === 'undefined') {
      return raw;
    }
    try {
      const ext =
        videoResultado?.extensao ||
        (videoResultado?.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      return URL.createObjectURL(dataUrlParaBlob(raw, mimeLimpo));
    } catch {
      return videoResultado?.streamUrl || '';
    }
  }, [
    videoResultado?.videoUrl,
    videoResultado?.extensao,
    videoResultado?.mimeType,
    videoResultado?.streamUrl,
  ]);

  useEffect(() => {
    setTocandoPreview(false);
    setConfirmandoExcluir(false);
    if (!blobVideoUrl || !blobVideoUrl.startsWith('blob:') || typeof URL === 'undefined') {
      return;
    }
    return () => {
      URL.revokeObjectURL(blobVideoUrl);
    };
  }, [blobVideoUrl]);

  useEffect(() => {
    const el = videoPreviewRef.current;
    if (!el) return;
    el.muted = mudoPreview;
    el.defaultMuted = mudoPreview;
    if (mudoPreview) {
      el.setAttribute('muted', '');
    } else {
      el.removeAttribute('muted');
      el.volume = 1;
    }
  }, [mudoPreview, blobVideoUrl, videoResultado?.streamUrl]);

  const tokenAtivo = ehAdm ? tokenAdm : tokenUsuario;

  const selecionarLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErro('');
    try {
      const comprimida = await lerImagemComprimidaRubi(file, 840);
      setLogoFoto(comprimida);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : 'Não foi possível carregar a foto ou logo.'
      );
    }
  };

  const gerarVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gerando) return;

    const nomeLimpo = nomeEmpresa.trim() || (ehAdm ? 'INDAIÁ VIEWS' : '');
    const tituloLimpo = titulo.trim();
    const textoLimpo = texto.trim();

    if (!nomeLimpo) {
      setErro('Informe o nome exibido no vídeo.');
      return;
    }
    if (!tituloLimpo && !textoLimpo) {
      setErro('Escreva o título e o texto do vídeo para gerar.');
      return;
    }
    if (atingiuLimite) {
      setErro(
        `Você atingiu o limite de ${limiteEfetivo} vídeos neste mês.${
          liberacaoEfetiva ? ` Novo limite em ${liberacaoEfetiva}.` : ''
        }`
      );
      return;
    }

    setGerando(true);
    setPosicaoFila(0);
    setProgresso(6);
    setEtapa('Gerando seu vídeo, aguarde...');
    setErro('');
    setAviso('');
    setAcaoInfo(null);
    setConfirmandoExcluir(false);
    setVideoResultado(null);
    setMudoPreview(false);

    try {
      const res = await gerarVideoRubiServidorApi({
        comercioNome: nomeLimpo,
        logoFoto: logoFoto || undefined,
        titulo: tituloLimpo,
        preco: preco.trim(),
        texto: textoLimpo || tituloLimpo,
        whatsapp: whatsapp.trim(),
        mostrarWhatsapp,
        tipoVideo,
        voz,
        trilhaAudio,
        lerTextoComVoz: voz !== 'sem_voz',
        comercioId,
        pedidoPlanoId,
        tokenUsuario,
        modoAdm: ehAdm,
        tokenAdm,
        onProgresso: (pct) => setProgresso(pct),
        onEtapa: (msg) => setEtapa(msg),
        onFilaStatus: ({ status, posicaoFila: pos }) => {
          setPosicaoFila(status === 'na_fila' ? Math.max(1, pos) : 0);
        },
      });

      if (!ehAdm && typeof res.videosNoMes === 'number') {
        setCotaLocal({
          videosNoMes: res.videosNoMes,
          limiteMensal: res.limiteMensal || 30,
          dataLiberacao: res.dataLiberacao || liberacaoEfetiva,
        });
      }

      const statusNorm = normalizarStatusVideoPortal(res.videoGerado.statusVideo, true);
      const salvo: VideoRubiGerado = {
        ...res.videoGerado,
        statusVideo: statusNorm,
        rascunho: statusNorm === STATUS_VIDEO_RASCUNHO,
      };

      if (!ehAdm) {
        void salvarRascunhoVideoEmIdentificadores(
          [
            comercioId,
            pedidoPlanoId,
            salvo.pedidoPlanoId,
            whatsapp,
            salvo.whatsapp,
            nomeLimpo,
            salvo.comercioNome,
          ],
          salvo
        );
      }

      setVideoResultado(salvo);
      if (res.avisoVoz) {
        setAviso(res.avisoVoz);
      } else if (res.avisoSalvamento) {
        setAviso(res.avisoSalvamento);
      }
      onVideoGerado?.({ videoGerado: salvo, comercios: res.comercios });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar o vídeo. Tente novamente.';
      if (ehAdm && /sessão|autorizad|401/i.test(msg)) {
        onTokenAdmInvalido?.();
      }
      setErro(msg);
    } finally {
      setPosicaoFila(0);
      setGerando(false);
    }
  };

  const baixar = async () => {
    if (!videoResultado) return;
    setBaixando(true);
    setErro('');
    setAcaoInfo(null);
    try {
      const res = await baixarVideoRubi(videoResultado, tokenAtivo);
      setAcaoInfo({
        tipo: 'sucesso',
        mensagem: `${res.mensagem}${
          res.nomeArquivo ? ` (${res.nomeArquivo})` : ''
        }`,
      });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao baixar o vídeo.');
    } finally {
      setBaixando(false);
    }
  };

  const compartilharWhatsapp = async () => {
    if (!videoResultado) return;
    setErro('');
    setAcaoInfo(null);
    try {
      const res = await compartilharArquivoVideoRubi(videoResultado, tokenAtivo);
      if (res.cancelado) return;
      setAcaoInfo({
        tipo: res.enviadoComArquivo ? 'sucesso' : 'aviso',
        mensagem: res.mensagem,
      });
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível compartilhar no WhatsApp.'
      );
    }
  };

  const publicarNoPortal = async () => {
    if (!videoResultado) return;
    setPublicando(true);
    setErro('');
    setAcaoInfo(null);
    try {
      const res = await publicarVideoRubiServidorApi({
        videoGerado: videoResultado,
        comercioId,
        pedidoPlanoId: pedidoPlanoId || videoResultado.pedidoPlanoId,
        tokenUsuario,
        modoAdm: ehAdm,
        tokenAdm,
      });
      if (!ehAdm) {
        const ids = [
          comercioId,
          pedidoPlanoId,
          res.videoGerado.pedidoPlanoId,
          whatsapp,
          res.videoGerado.whatsapp,
          nomeEmpresa,
          res.videoGerado.comercioNome,
        ];
        void removerRascunhoVideoPorIdentificadores(ids, videoResultado.id);
        if (res.videoGerado.id !== videoResultado.id) {
          void removerRascunhoVideoPorIdentificadores(ids, res.videoGerado.id);
        }
      }
      setVideoResultado(res.videoGerado);
      setAcaoInfo({
        tipo: 'sucesso',
        mensagem: ehAdm
          ? 'Vídeo publicado! Já aparece nos Destaques e na página inicial do Portal.'
          : 'Vídeo publicado! Já aparece nos Destaques e no perfil do seu comércio.',
      });
      onVideoPublicado?.(res);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao publicar o vídeo no Portal.';
      if (ehAdm && /sessão|autorizad|401/i.test(msg)) {
        onTokenAdmInvalido?.();
      }
      setErro(msg);
    } finally {
      setPublicando(false);
    }
  };

  const excluirVideo = async () => {
    if (!videoResultado) return;
    setExcluindo(true);
    setErro('');
    setAcaoInfo(null);
    try {
      const idAlvo = videoResultado.id;
      const res = await excluirVideoRubiServidorApi({
        videoId: idAlvo,
        publicacaoId: videoResultado.publicacaoId,
        pedidoPlanoId: videoResultado.pedidoPlanoId || pedidoPlanoId,
        comercioId,
        comercioNome: videoResultado.comercioNome || nomeEmpresa,
        whatsapp: videoResultado.whatsapp || whatsapp,
        urlVideo: videoResultado.streamUrl || videoResultado.videoUrl,
        tokenUsuario,
        modoAdm: ehAdm,
        tokenAdm,
      });
      if (!ehAdm) {
        void removerRascunhoVideoPorIdentificadores(
          [comercioId, pedidoPlanoId, whatsapp, nomeEmpresa, videoResultado.comercioNome],
          idAlvo
        );
      }
      setVideoResultado(null);
      setConfirmandoExcluir(false);
      onVideoExcluido?.({
        videoId: idAlvo,
        publicacoesRemovidas: res.publicacoesRemovidas,
        comercios: res.comercios,
      });
      setAcaoInfo({
        tipo: 'sucesso',
        mensagem: 'Vídeo excluído com sucesso.',
      });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao excluir o vídeo.');
    } finally {
      setExcluindo(false);
    }
  };

  const alternarPlayComSom = () => {
    const el = videoPreviewRef.current;
    if (!el) return;
    setErro('');
    if (!el.paused && !el.muted && !mudoPreview) {
      el.pause();
      return;
    }
    setMudoPreview(false);
    el.muted = false;
    el.defaultMuted = false;
    el.removeAttribute('muted');
    el.volume = 1;
    if (el.readyState === 0) el.load();
    try {
      el.currentTime = 0;
    } catch {
      // ignora
    }
    const prom = el.play();
    if (prom && typeof prom.catch === 'function') {
      prom.catch(() => {
        setErro('Toque no Play dentro do vídeo para iniciar com som.');
      });
    }
  };

  const srcVideoAtivo =
    videoResultado?.streamUrl ||
    blobVideoUrl ||
    (videoResultado?.videoUrl && !videoResultado.videoUrl.startsWith('data:')
      ? videoResultado.videoUrl
      : '');

  const videoResultadoPublicado = Boolean(
    videoResultado &&
      (videoResultado.statusVideo === STATUS_VIDEO_PUBLICADO ||
        (Boolean(videoResultado.publicacaoId) &&
          !videoResultado.rascunho &&
          videoResultado.statusVideo !== STATUS_VIDEO_RASCUNHO))
  );

  return (
    <div className="rounded-2xl bg-white border-2 border-rose-500/80 p-4 sm:p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="text-lg sm:text-xl font-black text-slate-950 flex items-center gap-2">
            <Film className="w-5 h-5 text-rose-700 shrink-0" />
            <span>{ehAdm ? 'Criar Vídeo do Portal (ADM)' : 'Criar Vídeo (Plano Rubi)'}</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            {ehAdm
              ? 'Crie vídeos institucionais, promocionais ou animados do Portal com voz e música, sem necessidade de plano.'
              : 'Crie seu vídeo vertical com voz falando seu texto, música baixa ao fundo e sua logo oficial.'}
          </p>
        </div>

        {onAbrirMeusVideos && (
          <button
            type="button"
            onClick={onAbrirMeusVideos}
            className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            Ver Meus Vídeos
          </button>
        )}
      </div>

      <form id={`form-criador-video-${modo}`} onSubmit={gerarVideo} className="space-y-3.5">
        {/* Foto ou Logo */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {logoFoto ? (
              <img
                src={logoFoto}
                alt="Foto ou logo do vídeo"
                className="w-16 h-16 rounded-xl object-contain border border-slate-300 shrink-0 bg-white p-1"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center shrink-0">
                <Camera className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900">
                Enviar foto ou logo
              </p>
              <p className="text-xs text-slate-600">
                {logoFoto
                  ? 'Esta exatamente é a imagem/logo que aparecerá no vídeo.'
                  : ehAdm
                    ? 'Opcional: sem foto enviada, exibe a marca do Portal ou nome escolhido.'
                    : 'Envie sua logo ou produto (sem misturar imagem de outra empresa).'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-4 h-4 text-rose-700" />
              <span>{logoFoto ? 'Trocar foto/logo' : 'Enviar foto ou logo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={selecionarLogo}
                className="hidden"
              />
            </label>
            {logoFoto && (
              <button
                type="button"
                onClick={() => setLogoFoto('')}
                className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-red-50 border border-slate-300 text-red-700 text-xs font-extrabold cursor-pointer"
              >
                Remover
              </button>
            )}
          </div>
        </div>

        {/* Nome + WhatsApp */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1">
              {ehAdm ? 'Nome exibido no vídeo *' : 'Nome do comércio *'}
            </label>
            <input
              type="text"
              value={nomeEmpresa}
              onChange={(e) => setNomeEmpresa(e.target.value)}
              placeholder={ehAdm ? 'Ex: INDAIÁ VIEWS' : 'Ex: Nome da sua empresa'}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1">
              Destaque ou preço (opcional)
            </label>
            <input
              type="text"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="Ex: Só hoje · R$ 49,90"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
            />
          </div>
        </div>

        {/* Título + Texto */}
        <div>
          <label className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1">
            Título do vídeo *
          </label>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Super Promoção da Semana em Indaiatuba"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1">
            Texto do vídeo * (a voz lê exatamente este texto em português)
          </label>
          <textarea
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escreva a frase que vai aparecer no vídeo e ser falada pela voz..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
          />
        </div>

        {/* Tipo do vídeo */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Sparkles className="w-4 h-4 text-rose-700 shrink-0" />
            <span>Tipo do vídeo</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TIPOS_VIDEO_PORTAL.map((item) => {
              const ativo = tipoVideo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTipoVideo(item.id)}
                  className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    ativo
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-xs sm:text-sm font-black leading-tight">
                    {item.rotulo}
                  </p>
                  <p
                    className={`text-[10px] leading-tight mt-0.5 ${
                      ativo ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {item.descricao}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Escolha de Voz */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Mic className="w-4 h-4 text-rose-700 shrink-0" />
            <span>Escolher voz (português)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {VOZES_VIDEO_PORTAL.map((item) => {
              const ativo = voz === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVoz(item.id)}
                  className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    ativo
                      ? 'bg-rose-700 border-rose-700 text-white shadow-xs'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-rose-50'
                  }`}
                >
                  <p className="text-xs font-black leading-tight">{item.rotulo}</p>
                  <p
                    className={`text-[10px] leading-tight mt-0.5 ${
                      ativo ? 'text-rose-100' : 'text-slate-500'
                    }`}
                  >
                    {item.descricao}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Escolha de Música de fundo */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
              <Music className="w-4 h-4 text-rose-700 shrink-0" />
              <span>Música de fundo (baixa atrás da voz)</span>
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TRILHAS_VIDEO_RUBI.map((tr) => {
              const selecionada = trilhaAudio === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTrilhaAudio(tr.id)}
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
        </div>

        {/* WhatsApp opcional */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={mostrarWhatsapp}
              onChange={(e) => setMostrarWhatsapp(e.target.checked)}
              className="w-4 h-4 accent-emerald-700 shrink-0"
            />
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
              Mostrar WhatsApp no final do vídeo
            </span>
          </label>
          {mostrarWhatsapp && (
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp (Ex: 19 99999-9999)"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950 bg-white"
            />
          )}
        </div>

        {!ehAdm && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-rose-950">
            <span>
              Vídeos este mês: {videosUsadosMes} de {limiteEfetivo}
            </span>
            <span className="text-rose-700">
              {atingiuLimite
                ? liberacaoEfetiva
                  ? `Limite mensal atingido · libera em ${liberacaoEfetiva}`
                  : 'Limite mensal atingido'
                : 'Benefício ativo do Plano Rubi'}
            </span>
          </div>
        )}

        {gerando && (
          <div
            role="status"
            className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-2 text-amber-950"
          >
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-5 h-5 animate-spin text-amber-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-black">
                  Gerando seu vídeo, aguarde
                </p>
                <p className="text-xs font-bold text-amber-900">
                  {posicaoFila > 0
                    ? `Você é o ${posicaoFila}º da fila, aguarde, seu vídeo começa sozinho.`
                    : `${etapa} (${progresso}%)`}
                </p>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-amber-200 overflow-hidden">
              <div
                className="h-full bg-rose-700 transition-all duration-300"
                style={{ width: `${Math.max(8, Math.min(100, progresso))}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={gerando || atingiuLimite}
          className="w-full min-h-[50px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
        >
          {gerando ? (
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          ) : (
            <Film className="w-5 h-5 shrink-0" />
          )}
          <span>
            {gerando ? 'Gerando seu vídeo, aguarde...' : 'Gerar Vídeo'}
          </span>
        </button>
      </form>

      {erro && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border-2 border-red-300 p-3.5 space-y-2 text-red-900"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <p className="text-sm font-bold leading-snug">{erro}</p>
          </div>
          <button
            type="button"
            disabled={gerando}
            onClick={() => {
              const form = document.getElementById(
                `form-criador-video-${modo}`
              ) as HTMLFormElement | null;
              form?.requestSubmit();
            }}
            className="min-h-[38px] px-3.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black cursor-pointer"
          >
            Tentar gerar novamente
          </button>
        </div>
      )}

      {aviso && !erro && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs font-bold text-amber-950">
          {aviso}
        </div>
      )}

      {/* Vídeo pronto na tela para assistir antes de publicar */}
      {videoResultado && (
        <div className="rounded-2xl bg-rose-50/70 border-2 border-rose-500 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-black text-rose-950 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>
                Vídeo pronto ({videoResultado.duracaoSegundos}s) — assista antes de publicar
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 text-xs font-black">
                {rotuloTipoVideoPortal(videoResultado.tipoVideo)}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-rose-700 text-white text-xs font-black">
                {rotuloTrilhaVideoRubi(videoResultado.trilhaAudio)} ·{' '}
                {rotuloVozVideoPortal(videoResultado.voz)}
              </span>
            </div>
          </div>

          {srcVideoAtivo ? (
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 flex justify-center">
              <video
                ref={videoPreviewRef}
                key={videoResultado.id}
                src={srcVideoAtivo}
                poster={videoResultado.posterUrl}
                controls
                playsInline
                preload="auto"
                onLoadedMetadata={() => {
                  const el = videoPreviewRef.current;
                  if (!el) return;
                  el.muted = mudoPreview;
                  el.defaultMuted = mudoPreview;
                  if (!mudoPreview) {
                    el.removeAttribute('muted');
                    el.volume = 1;
                  }
                }}
                onVolumeChange={() => {
                  const el = videoPreviewRef.current;
                  if (!el) return;
                  const estaMudo = el.muted || el.volume === 0;
                  setMudoPreview((atual) => (atual === estaMudo ? atual : estaMudo));
                }}
                onPlay={() => {
                  setTocandoPreview(true);
                  const el = videoPreviewRef.current;
                  if (el && !mudoPreview) {
                    el.muted = false;
                    el.removeAttribute('muted');
                    el.volume = 1;
                  }
                }}
                onPause={() => setTocandoPreview(false)}
                onEnded={() => setTocandoPreview(false)}
                onError={() => {
                  setTocandoPreview(false);
                  const el = videoPreviewRef.current;
                  if (el && srcVideoAtivo !== blobVideoUrl && blobVideoUrl) {
                    el.src = blobVideoUrl;
                    el.load();
                    return;
                  }
                  setErro('Não foi possível reproduzir a prévia do vídeo. Tente baixar.');
                }}
                className="max-h-80 w-auto object-contain bg-black"
              />
              {(videoResultado.trilhaAudio !== 'sem_audio' || videoResultado.comVoz) && (
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    const proximo = !mudoPreview;
                    setMudoPreview(proximo);
                    const el = videoPreviewRef.current;
                    if (el) {
                      el.muted = proximo;
                      el.defaultMuted = proximo;
                      if (proximo) {
                        el.setAttribute('muted', '');
                      } else {
                        el.removeAttribute('muted');
                        el.volume = 1;
                        if (el.paused) void el.play().catch(() => undefined);
                      }
                    }
                  }}
                  className="absolute top-2 right-2 min-h-[34px] px-2.5 rounded-lg bg-black/80 hover:bg-black text-white text-xs font-extrabold inline-flex items-center gap-1 border border-white/25 cursor-pointer"
                >
                  {mudoPreview ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                      <span>Mudo</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Som ligado</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-center text-xs font-bold text-amber-950">
              Prévia indisponível neste navegador, use o botão Baixar para conferir o MP4.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={alternarPlayComSom}
              className="min-h-[38px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              {tocandoPreview && !mudoPreview ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausar prévia</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Assistir prévia com som</span>
                </>
              )}
            </button>
            <span className="text-xs font-bold text-slate-600 truncate">
              Arquivo: {montarNomeArquivoVideoRubi(videoResultado)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={baixando}
              onClick={() => void baixar()}
              className="min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {baixando ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>{baixando ? 'Baixando...' : 'Baixar'}</span>
            </button>

            <button
              type="button"
              onClick={() => void compartilharWhatsapp()}
              className="min-h-[44px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Compartilhar no WhatsApp</span>
            </button>

            <button
              type="button"
              disabled={publicando}
              onClick={() => void publicarNoPortal()}
              className="min-h-[44px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {publicando ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Megaphone className="w-4 h-4 shrink-0" />
              )}
              <span>
                {publicando
                  ? 'Publicando...'
                  : videoResultadoPublicado
                    ? 'Republicar no Portal'
                    : 'Publicar no Portal'}
              </span>
            </button>

            {!confirmandoExcluir ? (
              <button
                type="button"
                disabled={excluindo}
                onClick={() => setConfirmandoExcluir(true)}
                className="min-h-[44px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Excluir</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={() => void excluirVideo()}
                  className="flex-1 min-h-[44px] px-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black cursor-pointer disabled:opacity-60"
                >
                  {excluindo ? 'Excluindo...' : 'Confirmar'}
                </button>
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={() => setConfirmandoExcluir(false)}
                  className="min-h-[44px] px-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-bold cursor-pointer"
                >
                  Voltar
                </button>
              </div>
            )}
          </div>

          {acaoInfo && (
            <div
              className={`rounded-xl border p-3 text-xs sm:text-sm font-bold flex items-start gap-2 ${
                acaoInfo.tipo === 'sucesso'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>{acaoInfo.mensagem}</span>
            </div>
          )}
        </div>
      )}

      {!videoResultado && acaoInfo && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-400 p-3 text-xs sm:text-sm font-bold text-emerald-950">
          {acaoInfo.mensagem}
        </div>
      )}
    </div>
  );
};
