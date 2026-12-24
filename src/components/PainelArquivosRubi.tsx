import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  montarLinkCatalogoPublico,
  type AtualizacaoTempoRealIA,
  type CatalogoItem,
  type Comercio,
  type EventoTempoReal,
  type Publicacao,
  type VideoRubiGerado,
} from '../types';
import { rotuloTrilhaVideoRubi } from '../utils/audioVideoRubi';
import { baixarDataUrlImagem } from '../utils/bannerAnuncioHelper';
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

interface PainelArquivosRubiProps {
  comercioNome: string;
  comercioId?: string;
  whatsapp?: string;
  tokenUsuario?: string;
  videoGerado?: VideoRubiGerado | null;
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
}

export const PainelArquivosRubi: React.FC<PainelArquivosRubiProps> = ({
  comercioNome,
  comercioId,
  whatsapp = '',
  tokenUsuario,
  videoGerado,
  catalogo = [],
  onAbrirCatalogo,
  onIrCriarRubi,
  onVideoRubiPublicado,
  onVideoRubiExcluido,
}) => {
  const [baixandoCat, setBaixandoCat] = useState(false);
  const [erroCat, setErroCat] = useState('');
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
    const raw = videoGerado?.videoUrl || '';
    if (!raw) return '';
    if (!raw.startsWith('data:') || typeof URL === 'undefined') {
      return raw;
    }
    try {
      const ext =
        videoGerado?.extensao ||
        (videoGerado?.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      const blob = dataUrlParaBlob(raw, mimeLimpo);
      return URL.createObjectURL(blob);
    } catch {
      return videoGerado?.streamUrl || '';
    }
  }, [videoGerado?.videoUrl, videoGerado?.mimeType, videoGerado?.extensao, videoGerado?.streamUrl]);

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
    if (!videoGerado?.videoUrl) {
      setLinksVideoHttp(null);
      return;
    }
    if (videoGerado.downloadUrl && videoGerado.streamUrl) {
      setLinksVideoHttp({
        nomeArquivo:
          videoGerado.nomeArquivoDownload || montarNomeArquivoVideoRubi(videoGerado),
        downloadUrl: videoGerado.downloadUrl,
        streamUrl: videoGerado.streamUrl,
      });
      return;
    }
    let cancelado = false;
    void prepararLinksDownloadVideoRubi(videoGerado, tokenUsuario).then((links) => {
      if (!cancelado) setLinksVideoHttp(links);
    });
    return () => {
      cancelado = true;
    };
  }, [
    videoGerado?.id,
    videoGerado?.videoUrl,
    videoGerado?.downloadUrl,
    videoGerado?.streamUrl,
    videoGerado?.nomeArquivoDownload,
    videoGerado?.comercioNome,
    videoGerado?.extensao,
    tokenUsuario,
  ]);

  const temVideo = Boolean(videoGerado?.videoUrl);
  const temCatalogo = Array.isArray(catalogo) && catalogo.length > 0;

  if (!temVideo && !temCatalogo) {
    return null;
  }

  const nomeExibicao = comercioNome || videoGerado?.comercioNome || 'Seu Comércio';
  const linkCatalogo = montarLinkCatalogoPublico(
    comercioId || videoGerado?.pedidoPlanoId || nomeExibicao
  );
  const srcVideoAtivo =
    linksVideoHttp?.streamUrl || videoGerado?.streamUrl || blobVideoUrl;
  const videoValidoParaAcoes = Boolean(videoGerado?.videoUrl);
  const jaPublicado = Boolean(videoGerado?.publicacaoId);

  const obterVideoComLinks = (): VideoRubiGerado | null => {
    if (!videoGerado) return null;
    return {
      ...videoGerado,
      downloadUrl: videoGerado.downloadUrl || linksVideoHttp?.downloadUrl,
      streamUrl: videoGerado.streamUrl || linksVideoHttp?.streamUrl,
      nomeArquivoDownload:
        videoGerado.nomeArquivoDownload || linksVideoHttp?.nomeArquivo,
    };
  };

  const baixarVideoPainel = async () => {
    const alvo = obterVideoComLinks();
    if (!alvo) return;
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
    if (!alvo) return;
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
    if (!alvo) return;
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
      setAcaoVideoInfo({
        tipo: 'sucesso',
        mensagem: 'Vídeo publicado no feed, em Empresas e no card do seu comércio!',
        streamUrl: res.videoGerado.streamUrl || linksVideoHttp?.streamUrl,
        nomeArquivo:
          res.videoGerado.nomeArquivoDownload || linksVideoHttp?.nomeArquivo,
      });
      onVideoRubiPublicado?.(res);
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
    if (!videoGerado) return;
    setExcluindoVideo(true);
    setErroVideo('');
    setAcaoVideoInfo(null);
    try {
      const res = await excluirVideoRubiServidorApi({
        videoId: videoGerado.id,
        publicacaoId: videoGerado.publicacaoId,
        pedidoPlanoId: videoGerado.pedidoPlanoId,
        comercioId,
        comercioNome: nomeExibicao,
        whatsapp: whatsapp || videoGerado.whatsapp,
        tokenUsuario,
      });
      setConfirmandoExclusao(false);
      onVideoRubiExcluido?.({
        videoId: videoGerado.id,
        publicacoesRemovidas: res.publicacoesRemovidas,
        comercios: res.comercios,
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
    const msg = `🛍️ Confira o catálogo oficial de *${nomeExibicao}* no INDAIÁ NEWS — Portal de Indaiatuba:\n${linkCatalogo}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50 to-white border-2 border-rose-500 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gem className="w-5 h-5 text-rose-600 shrink-0" />
          <div>
            <p className="text-sm sm:text-base font-black text-slate-950">
              Materiais Salvos do Plano Rubi
            </p>
            <p className="text-xs text-slate-700 font-medium">
              Baixe de novo, publique no Portal ou exclua seu vídeo e catálogo sempre que precisar.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {temVideo && videoGerado && (
          <div className="rounded-2xl bg-white border border-rose-200 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wide text-rose-700 inline-flex items-center gap-1.5">
                <Film className="w-4 h-4" />
                <span>Vídeo Rubi (10s Status)</span>
              </span>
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

            {videoGerado.videoInvalido || !srcVideoAtivo ? (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-center space-y-1.5">
                <p className="text-sm font-extrabold text-slate-900">
                  Vídeo antigo indisponível
                </p>
                <p className="text-xs text-slate-700">
                  {videoGerado.avisoVideoInvalido ||
                    'Este vídeo foi salvo em um endereço temporário e não abre mais. Clique em "Criar novo" para gerar e publicar novamente.'}
                </p>
              </div>
            ) : (
            <div className="relative rounded-xl overflow-hidden bg-slate-950 flex justify-center">
              <video
                ref={videoPainelRef}
                key={`${videoGerado.id}-${srcVideoAtivo ? 'ok' : 'empty'}`}
                src={srcVideoAtivo}
                poster={videoGerado.posterUrl}
                preload="auto"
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
                  setErroVideo('Não foi possível abrir o vídeo na prévia. Gere e publique novamente.');
                }}
                className="max-h-56 w-auto object-contain bg-slate-900"
              />
              {(videoGerado.trilhaAudio !== 'sem_audio' || videoGerado.comVoz) && (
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

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={tocarPreviaComSom}
                className="min-h-[36px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {tocandoVideo && !mudoVideo ? (
                  <>
                    <Pause className="w-3.5 h-3.5 shrink-0" />
                    <span>Pausar prévia</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 shrink-0" />
                    <span>Tocar prévia com som</span>
                  </>
                )}
              </button>
              <span className="text-[11px] font-bold text-slate-600 line-clamp-1">
                {videoGerado.titulo}
                {videoGerado.trilhaAudio
                  ? ` · ${rotuloTrilhaVideoRubi(videoGerado.trilhaAudio)}${
                      videoGerado.comVoz ? ' + Voz' : ''
                    }`
                  : ''}
              </span>
            </div>

            {videoGerado.avisoVoz && (
              <p className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-1.5 leading-snug">
                {videoGerado.avisoVoz}
              </p>
            )}
            {erroVideo && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg px-2.5 py-1.5">
                {erroVideo}
              </p>
            )}

            {videoValidoParaAcoes && (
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
                    <span>
                      {baixandoVideo ? 'Preparando...' : 'Baixar de novo'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void compartilharVideo()}
                    className="min-h-[42px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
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
                          ? 'Publicado no Portal'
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
                    {(acaoVideoInfo.streamUrl || linksVideoHttp?.streamUrl || blobVideoUrl) && (
                      <a
                        href={
                          acaoVideoInfo.streamUrl ||
                          linksVideoHttp?.streamUrl ||
                          blobVideoUrl
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-900 text-[11px] font-black hover:bg-slate-50"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>Abrir vídeo em nova aba para salvar</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            {(!videoGerado.imagemConfirmada || !videoGerado.temAudioConfirmado) &&
              (videoGerado.trilhaAudio !== 'sem_audio' || videoGerado.comVoz) && (
                <p className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5">
                  Este vídeo é antigo ou pode estar sem som. Toque em &quot;Excluir&quot; para remover e depois em &quot;Criar novo&quot; para gerar no novo servidor com áudio.
                </p>
              )}
          </div>
        )}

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
