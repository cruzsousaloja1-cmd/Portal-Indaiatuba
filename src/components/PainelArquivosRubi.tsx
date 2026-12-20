import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Film,
  Gem,
  Loader2,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  montarLinkCatalogoPublico,
  type CatalogoItem,
  type VideoRubiGerado,
} from '../types';
import { rotuloTrilhaVideoRubi } from '../utils/audioVideoRubi';
import { baixarDataUrlImagem } from '../utils/bannerAnuncioHelper';
import {
  baixarVideoRubi,
  dataUrlParaBlob,
  gerarImagemCatalogoRubi,
  videoDataUrlParaFile,
} from '../utils/videoRubiHelper';

interface PainelArquivosRubiProps {
  comercioNome: string;
  comercioId?: string;
  whatsapp?: string;
  videoGerado?: VideoRubiGerado | null;
  catalogo?: CatalogoItem[];
  onAbrirCatalogo?: () => void;
  onIrCriarRubi?: (aba: 'video' | 'catalogo') => void;
}

export const PainelArquivosRubi: React.FC<PainelArquivosRubiProps> = ({
  comercioNome,
  comercioId,
  whatsapp = '',
  videoGerado,
  catalogo = [],
  onAbrirCatalogo,
  onIrCriarRubi,
}) => {
  const [baixandoCat, setBaixandoCat] = useState(false);
  const [erroCat, setErroCat] = useState('');
  const [mudoVideo, setMudoVideo] = useState(false);
  const [blobVideoUrl, setBlobVideoUrl] = useState('');
  const videoPainelRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const raw = videoGerado?.videoUrl || '';
    if (!raw) {
      setBlobVideoUrl('');
      return;
    }
    if (!raw.startsWith('data:') || typeof URL === 'undefined') {
      setBlobVideoUrl(raw);
      return;
    }
    try {
      const blob = dataUrlParaBlob(raw, videoGerado?.mimeType || 'video/mp4');
      const objUrl = URL.createObjectURL(blob);
      setBlobVideoUrl(objUrl);
      return () => URL.revokeObjectURL(objUrl);
    } catch {
      setBlobVideoUrl(raw);
    }
  }, [videoGerado?.videoUrl, videoGerado?.mimeType]);

  const temVideo = Boolean(videoGerado?.videoUrl);
  const temCatalogo = Array.isArray(catalogo) && catalogo.length > 0;

  if (!temVideo && !temCatalogo) {
    return null;
  }

  const nomeExibicao = comercioNome || videoGerado?.comercioNome || 'Seu Comércio';
  const linkCatalogo = montarLinkCatalogoPublico(
    comercioId || videoGerado?.pedidoPlanoId || nomeExibicao
  );

  const compartilharVideo = async () => {
    if (!videoGerado) return;
    const msg = `🎬 *${videoGerado.comercioNome}* — ${videoGerado.titulo}${
      videoGerado.preco ? ` (${videoGerado.preco})` : ''
    }\n📲 WhatsApp: ${videoGerado.whatsapp}`;
    const arquivo = videoDataUrlParaFile(videoGerado);
    if (
      arquivo &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      (!navigator.canShare || navigator.canShare({ files: [arquivo] }))
    ) {
      try {
        await navigator.share({
          title: videoGerado.titulo,
          text: msg,
          files: [arquivo],
        });
        return;
      } catch {
        // segue para WhatsApp
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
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
    const msg = `🛍️ Confira o catálogo oficial de *${nomeExibicao}* no Portal Comercial de Indaiatuba:\n${linkCatalogo}`;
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
              Baixe seu vídeo vertical e catálogo novamente sempre que precisar.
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

            <div className="relative rounded-xl overflow-hidden bg-slate-950 flex justify-center">
              <video
                ref={videoPainelRef}
                src={blobVideoUrl || videoGerado.videoUrl}
                poster={videoGerado.posterUrl}
                muted={mudoVideo}
                preload="auto"
                controls
                playsInline
                onPlay={() => {
                  if (videoPainelRef.current) {
                    videoPainelRef.current.muted = mudoVideo;
                    videoPainelRef.current.volume = 1;
                  }
                }}
                className="max-h-56 w-auto object-contain bg-slate-900"
              />
              {(videoGerado.trilhaAudio !== 'sem_audio' || videoGerado.comVoz) && (
                <button
                  type="button"
                  onClick={() => {
                    const proximo = !mudoVideo;
                    setMudoVideo(proximo);
                    if (videoPainelRef.current) {
                      videoPainelRef.current.muted = proximo;
                      if (!proximo) {
                        videoPainelRef.current.volume = 1;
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
                      <span>Mudo</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <p className="text-xs font-bold text-slate-800 line-clamp-1">
              {videoGerado.titulo}{' '}
              {videoGerado.preco ? `· ${videoGerado.preco}` : ''}
              {videoGerado.trilhaAudio
                ? ` · ${rotuloTrilhaVideoRubi(videoGerado.trilhaAudio)}${
                    videoGerado.comVoz ? ' + Voz' : ''
                  }`
                : ''}
            </p>
            {videoGerado.avisoVoz && (
              <p className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-1.5 leading-snug">
                {videoGerado.avisoVoz}
              </p>
            )}
            {videoGerado.avisoFormato && (
              <p className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-1.5 leading-snug">
                {videoGerado.avisoFormato}
              </p>
            )}

            {Boolean(videoGerado.imagemConfirmada) &&
            (videoGerado.extensao === 'mp4' || videoGerado.extensao === 'webm') &&
            (videoGerado.duracaoSegundos || 0) >= 8 &&
            ((videoGerado.trilhaAudio === 'sem_audio' && !videoGerado.comVoz) ||
              Boolean(videoGerado.temAudioConfirmado)) ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => baixarVideoRubi(videoGerado)}
                  className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Baixar {(videoGerado.extensao || 'mp4').toUpperCase()}</span>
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
            ) : (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg px-2.5 py-2">
                Este vídeo antigo não está com imagem e áudio confirmados. Toque em &quot;Criar novo&quot; para gerar um novo vídeo compatível.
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
