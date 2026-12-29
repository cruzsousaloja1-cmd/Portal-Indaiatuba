import React, { useEffect, useState } from 'react';
import { AlertTriangle, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface VideoReelPlayerProps {
  titulo?: string;
  autorNome: string;
  midiaUrl?: string;
  videoInvalido?: boolean;
  roteiro?: string[];
  compacto?: boolean;
}

const ehUrlVideoTemporaria = (url?: string): boolean => {
  if (!url) return false;
  const limpo = url.trim().toLowerCase();
  return limpo.startsWith('blob:') || limpo.includes('/api/planos/video-rubi/');
};

export const VideoReelPlayer: React.FC<VideoReelPlayerProps> = ({
  titulo,
  autorNome,
  midiaUrl,
  videoInvalido = false,
  roteiro,
  compacto = false,
}) => {
  const [erroVideo, setErroVideo] = useState(false);

  useEffect(() => {
    setErroVideo(false);
  }, [midiaUrl, videoInvalido]);

  const urlTemporaria = ehUrlVideoTemporaria(midiaUrl);
  const ehVideoReal =
    Boolean(midiaUrl) &&
    !urlTemporaria &&
    (midiaUrl!.startsWith('data:video/') ||
      midiaUrl!.includes('/api/planos/video-publicacao/') ||
      midiaUrl!.includes('/video-rubi') ||
      midiaUrl!.includes('/storage/v1/object/public/') ||
      /\.(mp4|webm)(\?.*)?$/i.test(midiaUrl!));

  const [reproduzindo, setReproduzindo] = useState(false);
  const [indiceLegenda, setIndiceLegenda] = useState(0);
  const [progresso, setProgresso] = useState(18);
  const [mudo, setMudo] = useState(true);

  const legendas =
    roteiro && roteiro.length > 0
      ? roteiro
      : [
          titulo || `Novidades de ${autorNome}`,
          'Atendimento rápido em Indaiatuba',
          'Toque no WhatsApp para falar agora',
        ];

  useEffect(() => {
    if (ehVideoReal || videoInvalido || urlTemporaria || erroVideo || !reproduzindo) return;
    const intervalo = window.setInterval(() => {
      setProgresso((p) => {
        if (p >= 100) {
          setIndiceLegenda((idx) => (idx + 1) % legendas.length);
          return 0;
        }
        return p + 4;
      });
    }, 120);
    return () => window.clearInterval(intervalo);
  }, [ehVideoReal, videoInvalido, urlTemporaria, erroVideo, reproduzindo, legendas.length]);

  if (videoInvalido || urlTemporaria || erroVideo) {
    return (
      <div className="w-full px-4 py-8 bg-amber-50 border-y border-amber-300 flex flex-col items-center justify-center text-center gap-2">
        <AlertTriangle className="w-8 h-8 text-amber-600 shrink-0" />
        <p className="text-sm sm:text-base font-extrabold text-slate-900">
          Vídeo antigo indisponível
        </p>
        <p className="text-xs sm:text-sm text-slate-700 max-w-sm">
          Este vídeo foi salvo em um endereço antigo ou temporário e não abre mais. Gere e publique o vídeo novamente no painel Plano Rubi.
        </p>
      </div>
    );
  }

  if (ehVideoReal && midiaUrl) {
    return (
      <div
        className={`relative w-full ${
          compacto ? 'aspect-[16/10] max-h-[460px]' : 'aspect-[16/10] max-h-[540px]'
        } bg-slate-900 overflow-hidden`}
      >
        <video
          key={midiaUrl}
          src={midiaUrl}
          controls
          playsInline
          preload="metadata"
          onError={() => setErroVideo(true)}
          className="w-full h-full object-cover object-center block"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${
        compacto ? 'h-[360px] sm:h-[420px]' : 'h-[300px] sm:h-[400px]'
      } bg-slate-950 overflow-hidden select-none`}
    >
      {midiaUrl ? (
        <img
          src={midiaUrl}
          alt={titulo || autorNome}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-1000 ${
            reproduzindo ? 'scale-105' : 'scale-100'
          }`}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-800" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-white bg-black/60 backdrop-blur-sm px-3 py-1 rounded-md">
          Vídeo curto · {autorNome}
        </span>
        <button
          type="button"
          onClick={() => setMudo((m) => !m)}
          className="w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75 cursor-pointer"
          aria-label={mudo ? 'Ativar som' : 'Silenciar vídeo'}
        >
          {mudo ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setReproduzindo((r) => !r)}
        className="absolute inset-0 flex items-center justify-center cursor-pointer group"
        aria-label={reproduzindo ? 'Pausar vídeo' : 'Reproduzir vídeo'}
      >
        <span
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
            reproduzindo
              ? 'bg-black/40 text-white opacity-0 group-hover:opacity-100'
              : 'bg-amber-400 text-slate-950 shadow-xl group-hover:scale-105'
          }`}
        >
          {reproduzindo ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
        </span>
      </button>

      <div className="absolute bottom-3 left-3 right-3 space-y-2 pointer-events-none">
        <p className="text-white text-base sm:text-lg font-extrabold drop-shadow">
          {legendas[indiceLegenda]}
        </p>
        <div className="w-full h-1.5 bg-white/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-400 transition-all duration-100"
            style={{ width: `${progresso}%` }}
          />
        </div>
      </div>
    </div>
  );
};
