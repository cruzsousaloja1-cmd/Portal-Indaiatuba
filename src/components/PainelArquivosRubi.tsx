import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Film,
  Gem,
  Loader2,
  Megaphone,
  Pause,
  Play,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  STATUS_VIDEO_PUBLICADO,
  STATUS_VIDEO_RASCUNHO,
  montarLinkCatalogoPublico,
  type AtualizacaoTempoRealIA,
  type CatalogoItem,
  type Comercio,
  type EventoTempoReal,
  type Publicacao,
  type VideoRubiGerado,
} from '../types';
import {
  rotuloTipoVideoPortal,
  rotuloTrilhaVideoRubi,
  rotuloVozVideoPortal,
} from '../utils/audioVideoRubi';
import { baixarDataUrlImagem } from '../utils/bannerAnuncioHelper';
import {
  EVENTO_RASCUNHOS_VIDEO_ATUALIZADO,
  listarRascunhosVideosPorIdentificadores,
  mesclarVideosUnicos,
  normalizarChaveContaVideo,
  removerRascunhoVideoPorIdentificadores,
  salvarRascunhoVideoLocal,
} from '../utils/videoRascunhos';
import {
  baixarVideoRubi,
  compartilharArquivoVideoRubi,
  dataUrlParaBlob,
  excluirVideoRubiServidorApi,
  gerarImagemCatalogoRubi,
  montarNomeArquivoVideoRubi,
  prepararLinksDownloadVideoRubi,
  publicarVideoRubiServidorApi,
} from '../utils/videoRubiHelper';

const ehVideoPublicadoPainel = (v?: VideoRubiGerado | null): boolean => {
  if (!v) return false;
  if (v.statusVideo === STATUS_VIDEO_PUBLICADO) return true;
  if (v.statusVideo === STATUS_VIDEO_RASCUNHO || v.rascunho) return false;
  return Boolean(v.publicacaoId);
};

interface PainelArquivosRubiProps {
  comercioNome: string;
  comercioId?: string;
  whatsapp?: string;
  tokenUsuario?: string;
  videoGerado?: VideoRubiGerado | null;
  rascunhosServidor?: VideoRubiGerado[];
  catalogo?: CatalogoItem[];
  onAbrirCatalogo?: () => void;
  onIrCriarRubi?: (aba: 'video' | 'catalogo') => void;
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
  fallbackVazio?: React.ReactNode;
  mostrarSeVazio?: boolean;
}

interface CardVideoSalvoProps {
  video: VideoRubiGerado;
  comercioNome: string;
  comercioId?: string;
  whatsapp?: string;
  tokenUsuario?: string;
  contaKey: string;
  onIrCriarRubi?: (aba: 'video' | 'catalogo') => void;
  onPublicado: (payload: {
    publicacao: Publicacao;
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onExcluido: (payload: {
    videoId: string;
    publicacoesRemovidas?: string[];
    comercios?: Comercio[];
  }) => void;
}

const CardVideoSalvo: React.FC<CardVideoSalvoProps> = ({
  video,
  comercioNome,
  comercioId,
  whatsapp = '',
  tokenUsuario,
  contaKey,
  onIrCriarRubi,
  onPublicado,
  onExcluido,
}) => {
  const [mudoVideo, setMudoVideo] = useState(false);
  const [tocandoVideo, setTocandoVideo] = useState(false);
  const [baixandoVideo, setBaixandoVideo] = useState(false);
  const [publicandoVideo, setPublicandoVideo] = useState(false);
  const [excluindoVideo, setExcluindoVideo] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [erroVideo, setErroVideo] = useState('');
  const [linksVideoHttp, setLinksVideoHttp] = useState<{
    nomeArquivo: string;
    downloadUrl?: string;
    streamUrl?: string;
  } | null>(null);
  const [acaoVideoInfo, setAcaoVideoInfo] = useState<{
    tipo: 'sucesso' | 'aviso';
    mensagem: string;
    streamUrl?: string;
    nomeArquivo?: string;
  } | null>(null);
  const videoPainelRef = useRef<HTMLVideoElement | null>(null);

  const blobVideoUrl = useMemo(() => {
    const raw = video?.videoUrl || '';
    if (!raw) return '';
    if (!raw.startsWith('data:') || typeof URL === 'undefined') {
      return raw;
    }
    try {
      const ext =
        video?.extensao ||
        (video?.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      const blob = dataUrlParaBlob(raw, mimeLimpo);
      return URL.createObjectURL(blob);
    } catch {
      return video?.streamUrl || '';
    }
  }, [video?.videoUrl, video?.mimeType, video?.extensao, video?.streamUrl]);

  useEffect(() => {
    setTocandoVideo(false);
    setConfirmandoExclusao(false);
    if (!blobVideoUrl || !blobVideoUrl.startsWith('blob:') || typeof URL === 'undefined') {
      return;
    }
    return () => {
      URL.revokeObjectURL(blobVideoUrl);
    };
  }, [blobVideoUrl]);

  useEffect(() => {
    const el = videoPainelRef.current;
    if (!el) return;
    el.muted = mudoVideo;
    el.defaultMuted = mudoVideo;
    if (mudoVideo) {
      el.setAttribute('muted', '');
    } else {
      el.removeAttribute('muted');
      el.volume = 1;
    }
  }, [mudoVideo, blobVideoUrl, linksVideoHttp?.streamUrl]);

  useEffect(() => {
    if (!video?.videoUrl) {
      setLinksVideoHttp(null);
      return;
    }
    if (video.downloadUrl && video.streamUrl) {
      setLinksVideoHttp({
        nomeArquivo:
          video.nomeArquivoDownload || montarNomeArquivoVideoRubi(video),
        downloadUrl: video.downloadUrl,
        streamUrl: video.streamUrl,
      });
      return;
    }
    let cancelado = false;
    void prepararLinksDownloadVideoRubi(video, tokenUsuario).then((links) => {
      if (!cancelado) setLinksVideoHttp(links);
    });
    return () => {
      cancelado = true;
    };
  }, [
    video,
    tokenUsuario,
  ]);

  const nomeExibicao = comercioNome || video?.comercioNome || 'Seu Comércio';
  const srcVideoAtivo =
    linksVideoHttp?.streamUrl || video?.streamUrl || blobVideoUrl;
  const jaPublicado = ehVideoPublicadoPainel(video);

  const obterVideoComLinks = (): VideoRubiGerado => ({
    ...video,
    downloadUrl: video.downloadUrl || linksVideoHttp?.downloadUrl,
    streamUrl: video.streamUrl || linksVideoHttp?.streamUrl,
    nomeArquivoDownload:
      video.nomeArquivoDownload || linksVideoHttp?.nomeArquivo,
  });

  const baixarVideoPainel = async () => {
    const alvo = obterVideoComLinks();
    setBaixandoVideo(true);
    setErroVideo('');
    setAcaoVideoInfo(null);
    try {
      const res = await baixarVideoRubi(alvo, tokenUsuario);
      setAcaoVideoInfo({
        tipo: 'sucesso',
        mensagem: res.mensagem,
        streamUrl: res.streamUrl || linksVideoHttp?.streamUrl,
        nomeArquivo: res.nomeArquivo,
      });
    } catch (err) {
      setErroVideo(
        err instanceof Error
          ? err.message
          : 'Não foi possível baixar o vídeo. Tente abrir em nova aba.'
      );
    } finally {
      setBaixandoVideo(false);
    }
  };

  const compartilharVideo = async () => {
    const alvo = obterVideoComLinks();
    setErroVideo('');
    setAcaoVideoInfo(null);
    try {
      const res = await compartilharArquivoVideoRubi(alvo, tokenUsuario);
      if (res.cancelado) return;
      setAcaoVideoInfo({
        tipo: res.enviadoComArquivo ? 'sucesso' : 'aviso',
        mensagem: res.mensagem,
        streamUrl: res.streamUrl || linksVideoHttp?.streamUrl,
        nomeArquivo: res.nomeArquivo,
      });
    } catch (err) {
      setErroVideo(
        err instanceof Error ? err.message : 'Erro ao compartilhar arquivo de vídeo.'
      );
    }
  };

  const publicarVideoNoPortal = async () => {
    const alvo = obterVideoComLinks();
    setPublicandoVideo(true);
    setErroVideo('');
    setAcaoVideoInfo(null);
    try {
      const res = await publicarVideoRubiServidorApi({
        videoGerado: alvo,
        comercioId: comercioId || alvo.pedidoPlanoId,
        pedidoPlanoId: alvo.pedidoPlanoId,
        tokenUsuario,
      });
      // Ao publicar, remove da lista local de rascunhos (ele fica em Minhas Publicações)
      const idsLimpar = [contaKey, comercioId, whatsapp, comercioNome, video.pedidoPlanoId];
      await removerRascunhoVideoPorIdentificadores(idsLimpar, video.id);
      if (res.videoGerado.id && res.videoGerado.id !== video.id) {
        await removerRascunhoVideoPorIdentificadores(idsLimpar, res.videoGerado.id);
      }
      setAcaoVideoInfo({
        tipo: 'sucesso',
        mensagem: 'Vídeo publicado! Agora ele aparece nos Destaques, no feed e em Minhas Publicações.',
        streamUrl: res.videoGerado.streamUrl || linksVideoHttp?.streamUrl,
        nomeArquivo:
          res.videoGerado.nomeArquivoDownload || linksVideoHttp?.nomeArquivo,
      });
      onPublicado(res);
    } catch (err) {
      setErroVideo(
        err instanceof Error
          ? err.message
          : 'Não foi possível publicar o vídeo no Portal.'
      );
    } finally {
      setPublicandoVideo(false);
    }
  };

  const confirmarExcluirVideo = async () => {
    setExcluindoVideo(true);
    setErroVideo('');
    setAcaoVideoInfo(null);
    try {
      await removerRascunhoVideoPorIdentificadores(
        [contaKey, comercioId, whatsapp, comercioNome, video.pedidoPlanoId],
        video.id
      );
      let publicacoesRemovidas: string[] | undefined;
      let comercios: Comercio[] | undefined;
      try {
        const res = await excluirVideoRubiServidorApi({
          videoId: video.id,
          publicacaoId: video.publicacaoId,
          pedidoPlanoId: video.pedidoPlanoId,
          comercioId,
          comercioNome: nomeExibicao,
          whatsapp: whatsapp || video.whatsapp,
          tokenUsuario,
        });
        publicacoesRemovidas = res.publicacoesRemovidas;
        comercios = res.comercios;
      } catch {
        // Se for apenas rascunho local ainda não sincronizado, já foi removido do navegador
        if (jaPublicado) {
          throw new Error('Erro ao excluir vídeo publicado no servidor.');
        }
      }
      setConfirmandoExclusao(false);
      onExcluido({
        videoId: video.id,
        publicacoesRemovidas,
        comercios,
      });
    } catch (err) {
      setErroVideo(
        err instanceof Error ? err.message : 'Erro ao excluir o vídeo.'
      );
    } finally {
      setExcluindoVideo(false);
    }
  };

  const tocarPreviaComSom = () => {
    const el = videoPainelRef.current;
    if (!el) return;
    setErroVideo('');
    if (!el.paused && !el.muted && !mudoVideo) {
      el.pause();
      return;
    }
    setMudoVideo(false);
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
      // ignora
    }
    const prom = el.play();
    if (prom && typeof prom.catch === 'function') {
      prom.catch(() => {
        setErroVideo('Toque no botão Play dentro do vídeo para iniciar a prévia com som.');
      });
    }
  };

  const dataFmt = (() => {
    try {
      const d = new Date(video.publicadoEm || video.criadoEm);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return '';
    }
  })();

  return (
    <div className="rounded-2xl bg-white border border-rose-200 p-3.5 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-4 h-4 text-rose-700 shrink-0" />
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
              jaPublicado
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                : 'bg-amber-100 text-amber-950 border border-amber-400'
            }`}
          >
            {jaPublicado ? 'Publicado' : 'Rascunho'}
          </span>
          {dataFmt && (
            <span className="text-[11px] font-bold text-slate-500">{dataFmt}</span>
          )}
        </div>
        {onIrCriarRubi && (
          <button
            type="button"
            onClick={() => onIrCriarRubi('video')}
            className="text-xs font-extrabold text-rose-700 hover:underline cursor-pointer"
          >
            Criar novo
          </button>
        )}
      </div>

      {video.videoInvalido || !srcVideoAtivo ? (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-center space-y-1.5">
          <p className="text-sm font-extrabold text-slate-900">
            Vídeo antigo indisponível
          </p>
          <p className="text-xs text-slate-700">
            {video.avisoVideoInvalido ||
              'Este vídeo foi salvo em um endereço temporário e não abre mais. Clique em "Criar novo" para gerar e publicar novamente.'}
          </p>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden bg-slate-950 flex justify-center">
          <video
            ref={videoPainelRef}
            key={`${video.id}-${srcVideoAtivo ? 'ok' : 'empty'}`}
            src={srcVideoAtivo}
            poster={video.posterUrl}
            preload="metadata"
            controls
            playsInline
            onLoadedMetadata={() => {
              const el = videoPainelRef.current;
              if (!el) return;
              el.muted = mudoVideo;
              el.defaultMuted = mudoVideo;
              if (!mudoVideo) {
                el.removeAttribute('muted');
                el.volume = 1;
              }
            }}
            onVolumeChange={() => {
              const el = videoPainelRef.current;
              if (!el) return;
              const estaMudo = el.muted || el.volume === 0;
              setMudoVideo((atual) => (atual === estaMudo ? atual : estaMudo));
            }}
            onPlay={() => {
              setTocandoVideo(true);
              const el = videoPainelRef.current;
              if (el) {
                el.muted = mudoVideo;
                if (!mudoVideo) {
                  el.removeAttribute('muted');
                  el.volume = 1;
                }
              }
            }}
            onPause={() => setTocandoVideo(false)}
            onEnded={() => setTocandoVideo(false)}
            onError={() => {
              setTocandoVideo(false);
              const el = videoPainelRef.current;
              if (el && srcVideoAtivo !== blobVideoUrl && blobVideoUrl) {
                el.src = blobVideoUrl;
                el.load();
                return;
              }
              setErroVideo('Não foi possível abrir o vídeo na prévia. Tente baixar ou criar novamente.');
            }}
            className="max-h-56 w-auto object-contain bg-slate-900"
          />
          {(video.trilhaAudio !== 'sem_audio' || video.comVoz) && (
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                const proximo = !mudoVideo;
                setMudoVideo(proximo);
                const el = videoPainelRef.current;
                if (el) {
                  el.muted = proximo;
                  el.defaultMuted = proximo;
                  if (proximo) {
                    el.setAttribute('muted', '');
                  } else {
                    el.removeAttribute('muted');
                    el.volume = 1;
                    if (el.paused) {
                      void el.play().catch(() => undefined);
                    }
                  }
                }
              }}
              className="absolute top-2 right-2 min-h-[32px] px-2.5 rounded-lg bg-black/80 hover:bg-black text-white text-[11px] font-extrabold inline-flex items-center gap-1 border border-white/25 cursor-pointer"
            >
              {mudoVideo ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                  <span>Mudo ligado</span>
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
      )}

      <div className="flex items-start gap-2.5">
        {video.posterUrl && (
          <img
            src={video.posterUrl}
            alt={nomeExibicao}
            className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shrink-0"
          />
        )}
        <div className="space-y-0.5 min-w-0">
          <p className="text-sm font-black text-slate-950 line-clamp-1">{video.titulo || nomeExibicao}</p>
          {video.texto && (
            <p className="text-xs text-slate-600 line-clamp-2">{video.texto}</p>
          )}
          <p className="text-[11px] font-bold text-slate-500">
            {rotuloTipoVideoPortal(video.tipoVideo)} ·{' '}
            {video.trilhaAudio ? rotuloTrilhaVideoRubi(video.trilhaAudio) : 'Música'} ·{' '}
            {rotuloVozVideoPortal(video.voz)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={tocarPreviaComSom}
        className="min-h-[36px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
      >
        {tocandoVideo && !mudoVideo ? (
          <>
            <Pause className="w-3.5 h-3.5 shrink-0" />
            <span>Pausar</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5 shrink-0" />
            <span>Assistir</span>
          </>
        )}
      </button>

      {erroVideo && (
        <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg px-2.5 py-1.5">
          {erroVideo}
        </p>
      )}

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={baixandoVideo}
            onClick={() => void baixarVideoPainel()}
            className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
          >
            {baixandoVideo ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span>{baixandoVideo ? 'Preparando...' : 'Baixar'}</span>
          </button>
          <button
            type="button"
            onClick={() => void compartilharVideo()}
            className="min-h-[42px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>Compartilhar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={publicandoVideo}
            onClick={() => void publicarVideoNoPortal()}
            className="min-h-[42px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
          >
            {publicandoVideo ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Megaphone className="w-4 h-4 shrink-0" />
            )}
            <span>
              {publicandoVideo
                ? 'Publicando...'
                : jaPublicado
                  ? 'Republicar no Portal'
                  : 'Publicar no Portal'}
            </span>
          </button>

          {!confirmandoExclusao ? (
            <button
              type="button"
              disabled={excluindoVideo}
              onClick={() => setConfirmandoExclusao(true)}
              className="min-h-[42px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Excluir</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={excluindoVideo}
                onClick={() => void confirmarExcluirVideo()}
                className="flex-1 min-h-[42px] px-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
              >
                {excluindoVideo ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{excluindoVideo ? 'Excluindo...' : 'Confirmar'}</span>
              </button>
              <button
                type="button"
                disabled={excluindoVideo}
                onClick={() => setConfirmandoExclusao(false)}
                className="min-h-[42px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {acaoVideoInfo && (
          <div
            className={`rounded-xl border p-2.5 space-y-1.5 text-xs font-bold ${
              acaoVideoInfo.tipo === 'sucesso'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-amber-50 border-amber-400 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>
                {acaoVideoInfo.mensagem}
                {acaoVideoInfo.nomeArquivo ? ` (${acaoVideoInfo.nomeArquivo})` : ''}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const PainelArquivosRubi: React.FC<PainelArquivosRubiProps> = ({
  comercioNome,
  comercioId,
  whatsapp = '',
  tokenUsuario,
  videoGerado,
  rascunhosServidor = [],
  catalogo = [],
  onAbrirCatalogo,
  onIrCriarRubi,
  onVideoRubiPublicado,
  onVideoRubiExcluido,
  fallbackVazio = null,
  mostrarSeVazio = false,
}) => {
  const [baixandoCat, setBaixandoCat] = useState(false);
  const [erroCat, setErroCat] = useState('');
  const [rascunhosLocais, setRascunhosLocais] = useState<VideoRubiGerado[]>([]);
  const [idsExcluidosSessao, setIdsExcluidosSessao] = useState<Set<string>>(() => new Set());

  const identificadoresConta = useMemo(
    () => [
      comercioId,
      whatsapp,
      comercioNome,
      videoGerado?.pedidoPlanoId,
      videoGerado?.whatsapp,
      videoGerado?.comercioNome,
    ],
    [
      comercioId,
      whatsapp,
      comercioNome,
      videoGerado?.pedidoPlanoId,
      videoGerado?.whatsapp,
      videoGerado?.comercioNome,
    ]
  );

  const contaKey = useMemo(
    () => normalizarChaveContaVideo(identificadoresConta),
    [identificadoresConta]
  );

  const recarregarRascunhosLocais = useCallback(async () => {
    const lista = await listarRascunhosVideosPorIdentificadores(identificadoresConta);
    setRascunhosLocais(lista);
  }, [identificadoresConta]);

  useEffect(() => {
    void recarregarRascunhosLocais();
    const aoAtualizar = () => {
      void recarregarRascunhosLocais();
    };
    window.addEventListener(EVENTO_RASCUNHOS_VIDEO_ATUALIZADO, aoAtualizar);
    return () => {
      window.removeEventListener(EVENTO_RASCUNHOS_VIDEO_ATUALIZADO, aoAtualizar);
    };
  }, [recarregarRascunhosLocais]);

  // Se o vídeo principal ainda não foi publicado, garante persistência como rascunho local também
  useEffect(() => {
    if (videoGerado && videoGerado.videoUrl && !ehVideoPublicadoPainel(videoGerado) && !idsExcluidosSessao.has(videoGerado.id)) {
      void salvarRascunhoVideoLocal(contaKey, videoGerado);
    }
  }, [contaKey, videoGerado, idsExcluidosSessao]);

  const todosVideos = useMemo(() => {
    const mesclados = mesclarVideosUnicos(
      rascunhosLocais,
      rascunhosServidor,
      videoGerado ? [videoGerado] : []
    );
    return mesclados.filter((v) => !idsExcluidosSessao.has(v.id));
  }, [rascunhosLocais, rascunhosServidor, videoGerado, idsExcluidosSessao]);

  const temVideos = todosVideos.length > 0;
  const temCatalogo = Array.isArray(catalogo) && catalogo.length > 0;

  if (!temVideos && !temCatalogo && !mostrarSeVazio) {
    return <>{fallbackVazio}</>;
  }

  const nomeExibicao = comercioNome || videoGerado?.comercioNome || 'Seu Comércio';
  const linkCatalogo = montarLinkCatalogoPublico(
    comercioId || videoGerado?.pedidoPlanoId || nomeExibicao
  );
  const totalRascunhos = todosVideos.filter((v) => !ehVideoPublicadoPainel(v)).length;

  const baixarCatalogoImg = async () => {
    if (!temCatalogo) return;
    setBaixandoCat(true);
    setErroCat('');
    try {
      const dataUrl = await gerarImagemCatalogoRubi({
        comercioNome: nomeExibicao,
        whatsapp: whatsapp || videoGerado?.whatsapp || '',
        itens: catalogo,
      });
      const slug =
        nomeExibicao
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'catalogo';
      baixarDataUrlImagem(dataUrl, `${slug}-catalogo-rubi.jpg`);
    } catch (err) {
      setErroCat(
        err instanceof Error ? err.message : 'Erro ao baixar imagem do catálogo.'
      );
    } finally {
      setBaixandoCat(false);
    }
  };

  const compartilharCatalogo = () => {
    const msg = `🛍️ Confira o catálogo oficial de *${nomeExibicao}* no INDAIÁ VIEWS — Portal de Indaiatuba:\n${linkCatalogo}`;
    window.location.assign(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  return (
    <div id="meus-videos-rubi-conta" className="rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50 to-white border-2 border-rose-500 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gem className="w-5 h-5 text-rose-600 shrink-0" />
          <div>
            <p className="text-sm sm:text-base font-black text-slate-950">
              Meus Vídeos {temVideos ? `(${todosVideos.length})` : ''}
              {totalRascunhos > 0 ? (
                <span className="ml-2 px-2 py-0.5 rounded-md bg-amber-200 text-amber-950 text-[10px] font-black uppercase">
                  {totalRascunhos} {totalRascunhos === 1 ? 'rascunho' : 'rascunhos'}
                </span>
              ) : null}
            </p>
            <p className="text-xs text-slate-700 font-medium">
              Vídeos criados para assistir, baixar, compartilhar no WhatsApp, publicar ou excluir.
            </p>
          </div>
        </div>
        {onIrCriarRubi && (
          <button
            type="button"
            onClick={() => onIrCriarRubi('video')}
            className="min-h-[36px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black cursor-pointer"
          >
            + Criar Vídeo
          </button>
        )}
      </div>

      {!temVideos && (
        <div className="rounded-xl bg-white border border-dashed border-rose-300 p-4 text-center text-xs sm:text-sm font-bold text-slate-700">
          Nenhum vídeo criado ainda. Toque em <strong>Criar Vídeo</strong> para gerar seu primeiro vídeo com voz e música.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {todosVideos.map((vid) => (
          <CardVideoSalvo
            key={vid.id}
            video={vid}
            comercioNome={nomeExibicao}
            comercioId={comercioId}
            whatsapp={whatsapp}
            tokenUsuario={tokenUsuario}
            contaKey={contaKey}
            onIrCriarRubi={onIrCriarRubi}
            onPublicado={(payload) => {
              void recarregarRascunhosLocais();
              onVideoRubiPublicado?.(payload);
            }}
            onExcluido={(payload) => {
              setIdsExcluidosSessao((prev) => {
                const prox = new Set(prev);
                prox.add(payload.videoId);
                return prox;
              });
              setRascunhosLocais((prev) => prev.filter((v) => v.id !== payload.videoId));
              onVideoRubiExcluido?.(payload);
            }}
          />
        ))}

        {temCatalogo && (
          <div className="rounded-2xl bg-white border border-rose-200 p-3.5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wide text-rose-700 inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Catálogo Salvo ({catalogo.length}/20)</span>
                </span>
                {onIrCriarRubi && (
                  <button
                    type="button"
                    onClick={() => onIrCriarRubi('catalogo')}
                    className="text-xs font-extrabold text-rose-700 hover:underline cursor-pointer"
                  >
                    Editar produtos
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {catalogo.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs bg-rose-50/70 rounded-lg px-2.5 py-1.5"
                  >
                    <span className="font-bold text-slate-900 truncate">
                      {item.nome}
                    </span>
                    {item.preco && (
                      <span className="font-black text-emerald-800 shrink-0">
                        {item.preco}
                      </span>
                    )}
                  </div>
                ))}
                {catalogo.length > 6 && (
                  <p className="text-[11px] font-bold text-slate-500">
                    + {catalogo.length - 6} produtos no catálogo completo
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {erroCat && (
                <p className="text-xs font-bold text-red-700">{erroCat}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={baixandoCat}
                  onClick={() => void baixarCatalogoImg()}
                  className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {baixandoCat ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" />
                  )}
                  <span>Baixar catálogo</span>
                </button>
                <button
                  type="button"
                  onClick={compartilharCatalogo}
                  className="min-h-[42px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </button>
              </div>
              {onAbrirCatalogo && (
                <button
                  type="button"
                  onClick={onAbrirCatalogo}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>Abrir Página do Catálogo</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
