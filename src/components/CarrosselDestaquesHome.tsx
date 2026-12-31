import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Gem,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  corrigirMarcaIndaiaNews,
  type AnuncioProdutoMorador,
  type Comercio,
  type OrigemVisualizacaoComercio,
  type Publicacao,
} from '../types';
import {
  EmpresaFotoOuIniciais,
  ehFotoEmpresaValida,
} from './EmpresaFotoOuIniciais';

export type TipoItemDestaque = 'Vídeo' | 'Banner' | 'Anúncio';

export interface ItemDestaqueHome {
  chave: string;
  plano: 'rubi' | 'ouro' | 'adm' | 'morador';
  tipo: TipoItemDestaque;
  nomeEmpresa: string;
  titulo: string;
  texto?: string;
  videoUrl?: string;
  duracaoSegundos?: number;
  posterUrl?: string;
  imagemUrl?: string;
  dataIso?: string;
  timestamp: number;
  comercio?: Comercio;
  publicacao?: Publicacao;
  produtoMorador?: AnuncioProdutoMorador;
}

interface CarrosselDestaquesHomeProps {
  comercios: Comercio[];
  publicacoes: Publicacao[];
  produtosMoradores?: AnuncioProdutoMorador[];
  pausado?: boolean;
  onVerComercio: (comercio: Comercio) => void;
  onAbrirPublicacao?: (publicacao: Publicacao) => void;
  onAbrirDestaque?: (item: ItemDestaqueHome) => void;
  onAnuncieAqui?: () => void;
  onVisualizarEmpresa?: (comercioId: string, origem: OrigemVisualizacaoComercio) => void;
}

function normDig(w?: string): string {
  const d = (w || '').replace(/\D/g, '');
  return d.length > 11 && d.startsWith('55') ? d.slice(2) : d;
}

function ehAutorPortalIndaiaNews(nome?: string): boolean {
  const n = (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
  if (!n) return false;
  return (
    n.includes('indaia views') || n.includes('indaia news') ||
    n.includes('indanews') ||
    n.includes('indaneuws') ||
    n === 'adm' ||
    n === 'portal indaiatuba'
  );
}

function ehUrlImagemValida(url?: string): boolean {
  const u = (url || '').trim();
  if (!u) return false;
  return (
    u.startsWith('data:image/') ||
    u.startsWith('http://') ||
    u.startsWith('https://') ||
    u.startsWith('/')
  );
}

function ehUrlVideoValida(url?: string): boolean {
  const u = (url || '').trim();
  if (!u) return false;
  const lower = u.toLowerCase();
  if (lower.startsWith('blob:') || lower.includes('/api/planos/video-rubi/')) {
    return false;
  }
  return (
    lower.startsWith('data:video/') ||
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    u.startsWith('/api/comercios/')
  );
}

function ehBannerTexto(pub: Publicacao): boolean {
  const txt = `${pub.titulo || ''} ${pub.texto || ''}`.toLowerCase();
  return txt.includes('banner');
}

const CHAVE_PREF_MUDO_DESTAQUES = 'portal_indaiatuba_destaques_mudo_v1';

function lerPreferenciaMudo(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(CHAVE_PREF_MUDO_DESTAQUES) !== 'som';
  } catch {
    return true;
  }
}

function salvarPreferenciaMudo(mudo: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CHAVE_PREF_MUDO_DESTAQUES, mudo ? 'mudo' : 'som');
  } catch {
    // ignora falha de armazenamento
  }
}

interface CardSlideDestaqueProps {
  item: ItemDestaqueHome;
  ehSlideAtual: boolean;
  ativo: boolean;
  ehUnico: boolean;
  ehClone: boolean;
  prepararProximo: boolean;
  preferenciaMudo: boolean;
  audioDesbloqueado: boolean;
  onAlternarPreferenciaSom: (novoMudo: boolean) => void;
  onConfirmarAudioDesbloqueado: () => void;
  onAbrir: (item: ItemDestaqueHome) => void;
  onVideoTerminou: (chave: string) => void;
}

const CardSlideDestaque: React.FC<CardSlideDestaqueProps> = ({
  item,
  ehSlideAtual,
  ativo,
  ehUnico,
  ehClone,
  prepararProximo,
  preferenciaMudo,
  audioDesbloqueado,
  onAlternarPreferenciaSom,
  onConfirmarAudioDesbloqueado,
  onAbrir,
  onVideoTerminou,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const estavaNoSlideRef = useRef(false);
  const avancouEsteCicloRef = useRef(false);
  const entrouEmMsRef = useRef<number>(Date.now());
  const ultimoProgressoEmMsRef = useRef<number>(Date.now());
  const ultimoTempoVideoRef = useRef<number>(0);

  const [mudoVisual, setMudoVisual] = useState<boolean>(() => preferenciaMudo);
  const [erroVideo, setErroVideo] = useState(false);
  const [erroImagem, setErroImagem] = useState(false);

  useEffect(() => {
    setErroVideo(false);
    setErroImagem(false);
  }, [item.chave, item.videoUrl]);

  const temVideoDeclarado = item.tipo === 'Vídeo' && Boolean(item.videoUrl);
  const temVideo = temVideoDeclarado && !erroVideo;
  const fotoComercioFallback = ehFotoEmpresaValida(item.comercio?.foto)
    ? (item.comercio?.foto || '').trim()
    : '';
  const imgExibir =
    (item.imagemUrl && !erroImagem ? item.imagemUrl : '') ||
    (item.posterUrl && !erroImagem ? item.posterUrl : '') ||
    (!erroImagem ? fotoComercioFallback : '');

  const dispararFimVideo = useCallback(() => {
    if (avancouEsteCicloRef.current || ehClone || ehUnico) return;
    avancouEsteCicloRef.current = true;
    onVideoTerminou(item.chave);
  }, [ehClone, ehUnico, item.chave, onVideoTerminou]);

  // Controla início/pausa/retomada do vídeo e tenta iniciar já com voz (quando preferência não é mudo)
  useEffect(() => {
    const el = videoRef.current;
    if (!ehSlideAtual || ehClone) {
      estavaNoSlideRef.current = false;
      avancouEsteCicloRef.current = false;
      if (el) {
        el.pause();
        try {
          el.currentTime = 0;
        } catch {
          // ignora
        }
        el.muted = true;
        el.defaultMuted = true;
      }
      setMudoVisual(preferenciaMudo || !audioDesbloqueado);
      return;
    }

    const acabouDeEntrar = !estavaNoSlideRef.current;
    if (acabouDeEntrar) {
      estavaNoSlideRef.current = true;
      avancouEsteCicloRef.current = false;
      entrouEmMsRef.current = Date.now();
      ultimoProgressoEmMsRef.current = Date.now();
      ultimoTempoVideoRef.current = 0;
      if (el) {
        try {
          el.currentTime = 0;
        } catch {
          // ignora se metadados ainda não carregaram
        }
      }
    }

    if (!el || !temVideo) return;

    if (!ativo) {
      el.pause();
      return;
    }

    const aplicarComSom = !preferenciaMudo && audioDesbloqueado;
    if (aplicarComSom) {
      el.muted = false;
      el.defaultMuted = false;
      el.removeAttribute('muted');
      el.volume = 1;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setMudoVisual(el.muted);
          if (!el.muted) {
            onConfirmarAudioDesbloqueado();
          }
        }).catch(() => {
          // Navegador bloqueou som automático antes do 1º toque: inicia mudo e aguarda o 1º toque na página
          el.muted = true;
          el.defaultMuted = true;
          el.setAttribute('muted', '');
          setMudoVisual(true);
          el.play().catch(() => {
            // Mantém watchdog de duração + 2s caso não carregue
          });
        });
      } else {
        setMudoVisual(el.muted);
      }
    } else {
      el.muted = true;
      el.defaultMuted = true;
      el.setAttribute('muted', '');
      setMudoVisual(true);
      el.play().catch(() => {});
    }
  }, [
    ehSlideAtual,
    ativo,
    temVideo,
    ehClone,
    preferenciaMudo,
    audioDesbloqueado,
    onConfirmarAudioDesbloqueado,
  ]);

  // Segurança exclusivamente para vídeo travado ou que falhou ao carregar:
  // enquanto o vídeo está reproduzindo normalmente, espera o evento real onEnded.
  // Se travar ou não carregar, espera no máximo a duração dele + 2 segundos e avança.
  useEffect(() => {
    if (!ativo || ehClone || ehUnico || !temVideoDeclarado) return undefined;

    const timerCheck = window.setInterval(() => {
      if (avancouEsteCicloRef.current) return;
      const el = videoRef.current;

      if (el && el.ended) {
        dispararFimVideo();
        return;
      }

      const durEl =
        el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
      const durItem =
        typeof item.duracaoSegundos === 'number' && item.duracaoSegundos > 0
          ? item.duracaoSegundos
          : 0;
      const duracaoMaxSeg = durEl || durItem || 15;
      const limiteMaxMs = (duracaoMaxSeg + 2) * 1000;

      const agora = Date.now();
      const decorridoMs = agora - entrouEmMsRef.current;
      const semProgressoHaMs = agora - ultimoProgressoEmMsRef.current;

      const travadoOuNaoCarregou =
        erroVideo ||
        !el ||
        el.error !== null ||
        el.readyState < 2 ||
        el.paused ||
        semProgressoHaMs >= 2500;

      if (travadoOuNaoCarregou && decorridoMs >= limiteMaxMs) {
        dispararFimVideo();
      }
    }, 500);

    return () => window.clearInterval(timerCheck);
  }, [
    ativo,
    ehClone,
    ehUnico,
    temVideoDeclarado,
    erroVideo,
    item.duracaoSegundos,
    dispararFimVideo,
  ]);

  const alternarSom = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
    if (e.type !== 'click') return;
    const novoMudo = !mudoVisual;
    setMudoVisual(novoMudo);
    onAlternarPreferenciaSom(novoMudo);

    const el = videoRef.current;
    if (el) {
      el.muted = novoMudo;
      el.defaultMuted = novoMudo;
      if (!novoMudo) {
        el.removeAttribute('muted');
        el.volume = 1;
        if (el.paused && ativo) {
          el.play().catch(() => {});
        }
      } else {
        el.setAttribute('muted', '');
      }
    }
  };

  const seloPlano =
    item.plano === 'morador'
      ? {
          texto: 'Anúncio de morador',
          classe: 'bg-sky-700/95 text-white border border-sky-300/50',
          icone: <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
        }
      : item.plano === 'rubi'
        ? {
            texto: 'Plano Rubi',
            classe: 'bg-rose-700/95 text-white border border-rose-300/40',
            icone: <Gem className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
          }
        : item.plano === 'ouro'
          ? {
              texto: 'Plano Ouro',
              classe: 'bg-amber-400 text-slate-950 border border-amber-200/70',
              icone: <Crown className="w-3.5 h-3.5 text-slate-950 shrink-0" />,
            }
          : {
              texto: 'Destaque',
              classe: 'bg-emerald-700/95 text-white border border-emerald-300/40',
              icone: <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
            };

  return (
    <article
      data-slide-destaque="true"
      onClick={() => onAbrir(item)}
      className={`relative w-full shrink-0 overflow-hidden bg-slate-900 cursor-pointer select-none ${
        temVideo
          ? 'h-[70svh] min-h-[420px] max-h-[660px] sm:h-[520px] lg:h-[560px]'
          : 'h-[300px] sm:h-[420px] lg:h-[480px]'
      }`}
    >
      {temVideo ? (
        <video
          ref={videoRef}
          data-destaque-video={ativo && !ehClone ? 'true' : 'false'}
          src={item.videoUrl}
          poster={item.posterUrl || undefined}
          autoPlay
          muted={mudoVisual}
          loop={ehUnico}
          playsInline
          preload={ativo || prepararProximo || ehClone ? 'auto' : 'metadata'}
          disablePictureInPicture
          onCanPlay={() => {
            const el = videoRef.current;
            if (el && ativo && !ehClone && el.paused && !el.ended) {
              if (!preferenciaMudo && audioDesbloqueado) {
                el.muted = false;
                el.defaultMuted = false;
                el.volume = 1;
              }
              el.play().catch(() => {
                el.muted = true;
                el.defaultMuted = true;
                setMudoVisual(true);
                el.play().catch(() => {});
              });
            }
          }}
          onPlaying={() => {
            ultimoProgressoEmMsRef.current = Date.now();
            const el = videoRef.current;
            if (el) {
              setMudoVisual(el.muted);
              if (!el.muted) onConfirmarAudioDesbloqueado();
            }
          }}
          onVolumeChange={() => {
            const el = videoRef.current;
            if (el && ativo && !ehClone) {
              setMudoVisual(el.muted);
            }
          }}
          onTimeUpdate={() => {
            const el = videoRef.current;
            if (!el) return;
            if (el.currentTime > ultimoTempoVideoRef.current + 0.05) {
              ultimoTempoVideoRef.current = el.currentTime;
              ultimoProgressoEmMsRef.current = Date.now();
            }
          }}
          onEnded={() => {
            if (ativo && !ehClone && !ehUnico) {
              dispararFimVideo();
            }
          }}
          onError={() => {
            setErroVideo(true);
          }}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none block"
        />
      ) : imgExibir ? (
        <div className="absolute inset-0 w-full h-full bg-slate-900 overflow-hidden">
          <img
            src={imgExibir}
            alt={item.titulo || item.nomeEmpresa}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setErroImagem(true)}
            className="w-full h-full object-cover object-center pointer-events-none block"
          />
        </div>
      ) : (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B3D24] via-[#104d2e] to-slate-950 p-6 text-center">
          <div className="max-w-md space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-black uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{temVideoDeclarado ? 'Vídeo em destaque' : item.tipo}</span>
            </span>
            <p className="text-xl sm:text-2xl font-black text-white leading-tight drop-shadow-sm">
              {corrigirMarcaIndaiaNews(item.titulo || item.nomeEmpresa)}
            </p>
            <p className="text-xs sm:text-sm font-bold text-white/80">
              {corrigirMarcaIndaiaNews(item.nomeEmpresa)}
            </p>
          </div>
        </div>
      )}

      {/* Canto superior esquerdo: selo do plano + tipo */}
      <div className="absolute top-3 left-3 right-36 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <span
          className={`px-2.5 py-1 rounded-xl text-[11px] font-black shadow-md backdrop-blur-md inline-flex items-center gap-1 ${seloPlano.classe}`}
        >
          {seloPlano.icone}
          <span>{seloPlano.texto}</span>
        </span>
        <span className="px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md text-white text-[11px] font-extrabold border border-white/20 shadow-md">
          {item.tipo}
        </span>
      </div>

      {/* Canto superior direito: botão Som ligado / Mudo por cima do vídeo */}
      {temVideo && (
        <button
          type="button"
          data-botao-som-destaque="true"
          onClick={alternarSom}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          aria-label={mudoVisual ? 'Ligar som do vídeo' : 'Deixar vídeo mudo'}
          className="absolute top-3 right-3 z-30 px-3 py-1.5 rounded-xl bg-black/80 hover:bg-black/95 backdrop-blur-md text-white text-xs font-extrabold border border-white/25 shadow-md inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {mudoVisual ? (
            <>
              <VolumeX className="w-4 h-4 text-rose-300 shrink-0" />
              <span>Mudo</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Som</span>
            </>
          )}
        </button>
      )}

      {/* Cantos inferiores: nome/preço/bairro discretos sem faixa escura */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        {item.plano === 'morador' && item.produtoMorador ? (
          <div className="max-w-[74%] flex flex-wrap items-center gap-1.5">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-700/95 backdrop-blur-md text-white text-xs sm:text-sm font-black border border-emerald-300/40 shadow-md">
              {item.produtoMorador.preco}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-xs font-black border border-white/20 shadow-md truncate max-w-full">
              {item.produtoMorador.titulo} · {item.produtoMorador.bairro}
            </span>
          </div>
        ) : (
          <span className="max-w-[72%] px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-xs font-black border border-white/20 shadow-md inline-flex items-center gap-1.5 truncate">
            <Store className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">{corrigirMarcaIndaiaNews(item.nomeEmpresa)}</span>
          </span>
        )}
        <span className="px-2.5 py-1.5 rounded-xl bg-white/90 text-slate-950 text-[11px] font-black shadow-md shrink-0">
          {item.plano === 'morador' ? 'WhatsApp' : 'Ver mais'}
        </span>
      </div>
    </article>
  );
};

export const CarrosselDestaquesHome: React.FC<CarrosselDestaquesHomeProps> = ({
  comercios,
  publicacoes,
  produtosMoradores = [],
  pausado = false,
  onVerComercio,
  onAbrirPublicacao,
  onAbrirDestaque,
  onAnuncieAqui,
  onVisualizarEmpresa,
}) => {
  const moveuArrastoRef = useRef(false);
  const inicioXRef = useRef<number | null>(null);
  const deltaXRef = useRef(0);
  const [domIndex, setDomIndex] = useState(0);
  const [comTransicao, setComTransicao] = useState(true);
  const [preferenciaMudo, setPreferenciaMudo] = useState<boolean>(() => lerPreferenciaMudo());
  const [audioDesbloqueado, setAudioDesbloqueado] = useState<boolean>(false);
  const preferenciaMudoRef = useRef(preferenciaMudo);

  useEffect(() => {
    preferenciaMudoRef.current = preferenciaMudo;
  }, [preferenciaMudo]);

  // No primeiro toque em qualquer lugar da página, desbloqueia o áudio e liga o som dos vídeos (se a pessoa não deixou Mudo)
  useEffect(() => {
    if (audioDesbloqueado) return undefined;

    const aoPrimeiroToquePagina = (ev: Event) => {
      const alvo = ev.target as Element | null;
      if (alvo && typeof alvo.closest === 'function' && alvo.closest('[data-botao-som-destaque="true"]')) {
        return;
      }
      setAudioDesbloqueado(true);
      if (!preferenciaMudoRef.current) {
        const vidAtivo = document.querySelector(
          'video[data-destaque-video="true"]'
        ) as HTMLVideoElement | null;
        if (vidAtivo) {
          vidAtivo.muted = false;
          vidAtivo.defaultMuted = false;
          vidAtivo.removeAttribute('muted');
          vidAtivo.volume = 1;
          if (vidAtivo.paused && !vidAtivo.ended) {
            vidAtivo.play().catch(() => {});
          }
        }
      }
    };

    window.addEventListener('pointerdown', aoPrimeiroToquePagina, { capture: true, passive: true });
    window.addEventListener('touchstart', aoPrimeiroToquePagina, { capture: true, passive: true });
    window.addEventListener('mousedown', aoPrimeiroToquePagina, { capture: true, passive: true });
    window.addEventListener('click', aoPrimeiroToquePagina, { capture: true, passive: true });
    window.addEventListener('keydown', aoPrimeiroToquePagina, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', aoPrimeiroToquePagina, { capture: true });
      window.removeEventListener('touchstart', aoPrimeiroToquePagina, { capture: true });
      window.removeEventListener('mousedown', aoPrimeiroToquePagina, { capture: true });
      window.removeEventListener('click', aoPrimeiroToquePagina, { capture: true });
      window.removeEventListener('keydown', aoPrimeiroToquePagina, { capture: true });
    };
  }, [audioDesbloqueado]);

  const aoAlternarPreferenciaSom = useCallback((novoMudo: boolean) => {
    salvarPreferenciaMudo(novoMudo);
    setPreferenciaMudo(novoMudo);
    if (!novoMudo) {
      setAudioDesbloqueado(true);
    }
  }, []);

  const aoConfirmarAudioDesbloqueado = useCallback(() => {
    setAudioDesbloqueado(true);
  }, []);

  const itens = useMemo<ItemDestaqueHome[]>(() => {
    const comercioPorId = new Map<string, Comercio>();
    const comercioPorWhats = new Map<string, Comercio>();
    const comercioPorNome = new Map<string, Comercio>();

    for (const c of comercios || []) {
      if (!c) continue;
      if (c.id) comercioPorId.set(c.id, c);
      const dig = normDig(c.whatsapp);
      if (dig.length >= 8) comercioPorWhats.set(dig, c);
      const nomeL = (c.nome || '').trim().toLowerCase();
      if (nomeL) comercioPorNome.set(nomeL, c);
    }

    const acharComercioDaPub = (pub: Publicacao): Comercio | undefined => {
      if (pub.usuarioId === 'adm-portal' || pub.id.startsWith('pub-adm-')) {
        return undefined;
      }
      if (pub.comercioId && comercioPorId.has(pub.comercioId)) {
        return comercioPorId.get(pub.comercioId);
      }
      if (pub.usuarioId && comercioPorId.has(pub.usuarioId)) {
        return comercioPorId.get(pub.usuarioId);
      }
      const dig = normDig(pub.whatsapp);
      if (dig.length >= 8 && comercioPorWhats.has(dig)) {
        return comercioPorWhats.get(dig);
      }
      if (!pub.destaqueAdm) {
        const nomeL = (pub.autorNome || '').trim().toLowerCase();
        if (nomeL && comercioPorNome.has(nomeL)) {
          return comercioPorNome.get(nomeL);
        }
      }
      return undefined;
    };

    const lista: ItemDestaqueHome[] = [];
    const urlsVideoVistas = new Set<string>();
    const imgsEmpresaVistas = new Set<string>();
    const idsPubVistos = new Set<string>();

    // 1. Vídeos do Plano Rubi cadastrados diretamente nos comércios
    for (const c of comercios || []) {
      const v = c.videoRubi;
      if (!v || v.videoInvalido || v.rascunho || v.statusVideo === 'rascunho') continue;
      const srcVideo = (v.streamUrl || v.videoUrl || '').trim();
      if (!ehUrlVideoValida(srcVideo)) continue;
      const planoEfetivo: 'rubi' | 'ouro' =
        c.planoDestaque === 'ouro' ? 'ouro' : 'rubi';
      const dataIso = v.publicadoEm || v.criadoEm || c.criadoEm || '';
      const ts = Date.parse(dataIso) || 0;
      const poster = ehUrlImagemValida(v.posterUrl)
        ? v.posterUrl
        : ehUrlImagemValida(c.foto)
          ? c.foto
          : undefined;
      const pubVinculada = v.publicacaoId
        ? (publicacoes || []).find((p) => p.id === v.publicacaoId)
        : undefined;

      urlsVideoVistas.add(srcVideo);
      if (v.publicacaoId) idsPubVistos.add(v.publicacaoId);

      lista.push({
        chave: `com-vid-${c.id}-${v.id || srcVideo}`,
        plano: planoEfetivo,
        tipo: 'Vídeo',
        nomeEmpresa: corrigirMarcaIndaiaNews(c.nome),
        titulo: corrigirMarcaIndaiaNews(v.titulo || c.anuncioTitulo || c.nome),
        texto: corrigirMarcaIndaiaNews(v.texto || pubVinculada?.texto || c.anuncioTexto || c.descricao || ''),
        videoUrl: srcVideo,
        duracaoSegundos:
          typeof v.duracaoSegundos === 'number' && v.duracaoSegundos > 0
            ? v.duracaoSegundos
            : undefined,
        posterUrl: poster,
        imagemUrl: poster,
        dataIso,
        timestamp: ts,
        comercio: c,
        publicacao: pubVinculada,
      });
    }

    // 2. Publicações: vídeo Rubi, banner/anúncio Ouro ou Rubi, ou destaque marcado pelo ADM
    for (const pub of publicacoes || []) {
      if (!pub || idsPubVistos.has(pub.id)) continue;
      if (pub.statusVideo === 'rascunho') continue;
      const comercio = acharComercioDaPub(pub);
      const planoComercio = comercio?.planoDestaque;
      const destaqueAdm = Boolean(pub.destaqueAdm);

      const urlVid = (pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '') || '').trim();
      const temVideoPub = !pub.videoInvalido && ehUrlVideoValida(urlVid);
      const urlFoto = pub.midiaTipo === 'foto' && ehUrlImagemValida(pub.midiaUrl) ? pub.midiaUrl! : '';

      const comercioVencidoOuInvalido = Boolean(
        comercio &&
          (comercio.statusAprovacao !== 'aprovado' ||
            comercio.statusCicloComercio === 'vencido' ||
            (comercio.planoVencimentoEm &&
              Number.isFinite(Date.parse(comercio.planoVencimentoEm)) &&
              Date.parse(comercio.planoVencimentoEm) <= Date.now()))
      );
      if (comercioVencidoOuInvalido) {
        continue;
      }

      const ehVideoAdm =
        temVideoPub &&
        (destaqueAdm ||
          pub.comercioId === 'adm-portal' ||
          pub.usuarioId === 'adm-portal' ||
          pub.id.startsWith('pub-adm-') ||
          pub.id.startsWith('vid-rubi-') ||
          pub.id.startsWith('pub-vid-') ||
          ehAutorPortalIndaiaNews(pub.autorNome));
      const ehVideoComercioAtivo =
        temVideoPub &&
        (planoComercio === 'rubi' || planoComercio === 'ouro' || ehVideoAdm);
      const ehBannerOuAnuncioPlano =
        (planoComercio === 'rubi' || planoComercio === 'ouro') &&
        (pub.tipo === 'anuncio' || pub.tipo === 'comercio') &&
        Boolean(urlFoto);
      const ehDestaqueAdmQualquer = destaqueAdm || ehVideoAdm;

      if (!ehVideoComercioAtivo && !ehBannerOuAnuncioPlano && !ehDestaqueAdmQualquer) {
        continue;
      }

      if (temVideoPub && urlsVideoVistas.has(urlVid)) continue;
      if (temVideoPub) urlsVideoVistas.add(urlVid);
      idsPubVistos.add(pub.id);

      const tipoItem: TipoItemDestaque = temVideoPub
        ? 'Vídeo'
        : ehBannerTexto(pub)
          ? 'Banner'
          : 'Anúncio';

      const planoItem: 'rubi' | 'ouro' | 'adm' =
        planoComercio === 'rubi'
          ? 'rubi'
          : planoComercio === 'ouro'
            ? 'ouro'
            : 'adm';

      if (comercio?.id && !temVideoPub && urlFoto) {
        imgsEmpresaVistas.add(`${comercio.id}|${urlFoto.slice(0, 120)}`);
      }

      lista.push({
        chave: `pub-${pub.id}`,
        plano: planoItem,
        tipo: tipoItem,
        nomeEmpresa: corrigirMarcaIndaiaNews(comercio?.nome || pub.autorNome || 'INDAIÁ NEWS'),
        titulo: corrigirMarcaIndaiaNews(pub.titulo || pub.texto?.slice(0, 80) || pub.autorNome),
        texto: corrigirMarcaIndaiaNews(pub.texto || ''),
        videoUrl: temVideoPub ? urlVid : undefined,
        duracaoSegundos:
          temVideoPub &&
          typeof comercio?.videoRubi?.duracaoSegundos === 'number' &&
          comercio.videoRubi.duracaoSegundos > 0
            ? comercio.videoRubi.duracaoSegundos
            : undefined,
        posterUrl: ehUrlImagemValida(pub.autorFoto)
          ? pub.autorFoto
          : pub.usuarioId === 'adm-portal'
            ? undefined
            : comercio?.foto,
        imagemUrl:
          urlFoto ||
          (ehUrlImagemValida(pub.autorFoto)
            ? pub.autorFoto
            : ehUrlImagemValida(comercio?.foto)
              ? comercio?.foto
              : undefined),
        dataIso: pub.criadoEm || '',
        timestamp: Date.parse(pub.criadoEm || '') || 0,
        comercio,
        publicacao: pub,
      });
    }

    // 3. Banners/anúncios diretos de empresas Ouro e Rubi aprovadas (sem duplicar quem já entrou)
    for (const c of comercios || []) {
      if (c.planoDestaque !== 'rubi' && c.planoDestaque !== 'ouro') continue;
      if (c.statusAprovacao && c.statusAprovacao !== 'aprovado') continue;
      const foto = (c.foto || '').trim();
      if (!ehUrlImagemValida(foto)) continue;
      const jaEntrouFoto = imgsEmpresaVistas.has(`${c.id}|${foto.slice(0, 120)}`);
      if (jaEntrouFoto) continue;
      const jaTemVideoDaEmpresa = lista.some(
        (x) => x.comercio?.id === c.id && x.tipo === 'Vídeo'
      );
      if (jaTemVideoDaEmpresa && !c.anuncioTitulo) continue;

      const ehBanner = (c.anuncioTitulo || '').toLowerCase().includes('banner');
      lista.push({
        chave: `com-ban-${c.id}`,
        plano: c.planoDestaque,
        tipo: ehBanner || !c.anuncioTitulo ? 'Banner' : 'Anúncio',
        nomeEmpresa: corrigirMarcaIndaiaNews(c.nome),
        titulo: corrigirMarcaIndaiaNews(c.anuncioTitulo || c.descricao || c.nome),
        texto: corrigirMarcaIndaiaNews(c.anuncioTexto || c.descricao || ''),
        imagemUrl: foto,
        posterUrl: foto,
        dataIso: c.criadoEm || '',
        timestamp: Date.parse(c.criadoEm || '') || 0,
        comercio: c,
      });
    }

    const agoraMs = Date.now();
    const itensMoradores: ItemDestaqueHome[] = (produtosMoradores || [])
      .filter((prod) => {
        if (!prod || prod.pago !== true || prod.estornado || prod.vendido) return false;
        if (prod.statusAprovacao !== 'aprovado') return false;
        const expMs = Date.parse(prod.expiraEm);
        if (!Number.isFinite(expMs) || expMs <= agoraMs) return false;
        return ehUrlImagemValida(prod.foto);
      })
      .map((prod) => ({
        chave: `morador-${prod.id}`,
        plano: 'morador' as const,
        tipo: 'Anúncio' as const,
        nomeEmpresa: prod.autorNome || 'Morador de Indaiatuba',
        titulo: prod.titulo,
        texto: `${prod.preco} · ${prod.bairro}\n${prod.descricao || ''}`.trim(),
        imagemUrl: prod.foto,
        posterUrl: prod.foto,
        dataIso: prod.pagoEm || prod.criadoEm,
        timestamp: prod.ordemPagamentoTs || Date.parse(prod.pagoEm || prod.criadoEm || '') || 0,
        produtoMorador: prod,
      }));

    const pesoPlano = (p: ItemDestaqueHome['plano']) =>
      p === 'rubi' ? 3 : p === 'ouro' ? 2 : 1;

    const ordenados = lista.sort((a, b) => {
      const aEhVideo = a.tipo === 'Vídeo';
      const bEhVideo = b.tipo === 'Vídeo';
      // Vídeos publicados aparecem sempre no topo dos Destaques, o mais novo primeiro
      if (aEhVideo && !bEhVideo) return -1;
      if (!aEhVideo && bEhVideo) return 1;
      if (aEhVideo && bEhVideo) {
        return b.timestamp - a.timestamp;
      }
      // Para banners e anúncios: prioridade do plano (Rubi > Ouro) e recência
      const pa = pesoPlano(a.plano);
      const pb = pesoPlano(b.plano);
      if (pa !== pb) return pb - pa;
      return b.timestamp - a.timestamp;
    });
    // Nunca esconde vídeo publicado; limita banners/anúncios extras e intercala anúncios de moradores pagos
    const videosOrdenados = ordenados.filter((item) => item.tipo === 'Vídeo');
    const outrosOrdenados = ordenados.filter((item) => item.tipo !== 'Vídeo').slice(0, 10);
    const misturados: ItemDestaqueHome[] = [];
    const maxLen = Math.max(outrosOrdenados.length, itensMoradores.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (i < outrosOrdenados.length) misturados.push(outrosOrdenados[i]);
      if (i < itensMoradores.length) misturados.push(itensMoradores[i]);
    }
    return [...videosOrdenados, ...misturados];
  }, [comercios, publicacoes, produtosMoradores]);

  const total = itens.length;
  const indiceReal = total > 0 ? ((domIndex % total) + total) % total : 0;
  const itemAtivo = total > 0 && domIndex < total ? itens[domIndex] : null;

  // Anexa o primeiro slide ao final quando há 2+ destaques para deslizamento infinito contínuo à esquerda
  const slidesRender = useMemo(
    () => (total > 1 ? [...itens, itens[0]] : itens),
    [itens, total]
  );

  // Garante índice válido caso a lista mude de tamanho
  useEffect(() => {
    if (total === 0) {
      setDomIndex(0);
    } else if (domIndex > total) {
      setComTransicao(false);
      setDomIndex(0);
    }
  }, [total, domIndex]);

  // Reativa transição suavemente após reset instantâneo do clone
  useEffect(() => {
    if (!comTransicao) {
      const raf = window.requestAnimationFrame(() => {
        setComTransicao(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [comTransicao]);

  const avancarProximo = useCallback(() => {
    if (total <= 1) return;
    setComTransicao(true);
    setDomIndex((prev) => {
      if (prev >= total) return prev;
      return prev + 1;
    });
  }, [total]);

  const voltarAnterior = useCallback(() => {
    if (total <= 1) return;
    if (domIndex <= 0) {
      setComTransicao(false);
      setDomIndex(total);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setComTransicao(true);
          setDomIndex(total - 1);
        });
      });
    } else {
      setComTransicao(true);
      setDomIndex((prev) => prev - 1);
    }
  }, [domIndex, total]);

  // Segurança caso onTransitionEnd no clone não dispare
  useEffect(() => {
    if (total <= 1 || domIndex < total) return undefined;
    const timerReset = window.setTimeout(() => {
      setComTransicao(false);
      setDomIndex(0);
    }, 600);
    return () => window.clearTimeout(timerReset);
  }, [total, domIndex]);

  // Para destaque só com imagem ou anúncio (sem vídeo), troca após 6 segundos.
  // Para destaque com vídeo, NÃO usa timer fixo — espera o evento onEnded real do vídeo (ou duração + 2s se travar/falhar).
  const ehSlideComVideo = Boolean(
    itemAtivo && itemAtivo.tipo === 'Vídeo' && itemAtivo.videoUrl
  );

  useEffect(() => {
    if (pausado || total <= 1 || domIndex >= total) return undefined;
    if (ehSlideComVideo) return undefined;

    const timer = window.setTimeout(() => {
      avancarProximo();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [pausado, total, domIndex, ehSlideComVideo, avancarProximo]);

  const aoFinalizarTransicao = () => {
    if (total > 1 && domIndex >= total) {
      setComTransicao(false);
      setDomIndex(0);
    }
  };

  const aoVideoTerminou = useCallback(
    (chave: string) => {
      if (pausado || total <= 1) return;
      if (itemAtivo && itemAtivo.chave === chave) {
        avancarProximo();
      }
    },
    [pausado, total, itemAtivo, avancarProximo]
  );

  const iniciarArrasto = (clientX: number) => {
    inicioXRef.current = clientX;
    deltaXRef.current = 0;
    moveuArrastoRef.current = false;
  };

  const moverArrasto = (clientX: number) => {
    if (inicioXRef.current === null) return;
    const dx = clientX - inicioXRef.current;
    deltaXRef.current = dx;
    if (Math.abs(dx) > 10) {
      moveuArrastoRef.current = true;
    }
  };

  const finalizarArrasto = () => {
    if (inicioXRef.current === null) return;
    const dx = deltaXRef.current;
    inicioXRef.current = null;
    deltaXRef.current = 0;
    if (total > 1 && Math.abs(dx) >= 40) {
      moveuArrastoRef.current = true;
      if (dx < 0) {
        avancarProximo();
      } else {
        voltarAnterior();
      }
    }
  };

  const secaoRef = useRef<HTMLElement | null>(null);
  const chavesVistasRef = useRef<Set<string>>(new Set());
  const [visivelNaTela, setVisivelNaTela] = useState(true);

  useEffect(() => {
    const el = secaoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setVisivelNaTela(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [total]);

  useEffect(() => {
    if (pausado || !visivelNaTela || !itemAtivo || !onVisualizarEmpresa) return;
    const cid =
      itemAtivo.comercio?.id ||
      itemAtivo.publicacao?.comercioId ||
      itemAtivo.publicacao?.usuarioId ||
      '';
    if (!cid || chavesVistasRef.current.has(itemAtivo.chave)) return;
    chavesVistasRef.current.add(itemAtivo.chave);
    onVisualizarEmpresa(cid, itemAtivo.tipo === 'Vídeo' ? 'video' : 'anuncio');
  }, [pausado, visivelNaTela, itemAtivo, onVisualizarEmpresa]);

  const abrirItem = useCallback(
    (item: ItemDestaqueHome) => {
      if (moveuArrastoRef.current) {
        moveuArrastoRef.current = false;
        return;
      }
      const cid =
        item.comercio?.id ||
        item.publicacao?.comercioId ||
        item.publicacao?.usuarioId ||
        '';
      if (cid) {
        onVisualizarEmpresa?.(cid, item.tipo === 'Vídeo' ? 'video' : 'anuncio');
      }
      if (onAbrirDestaque) {
        onAbrirDestaque(item);
        return;
      }
      if (item.publicacao && onAbrirPublicacao) {
        onAbrirPublicacao(item.publicacao);
      } else if (item.comercio) {
        onVerComercio(item.comercio);
      }
    },
    [onAbrirDestaque, onAbrirPublicacao, onVerComercio, onVisualizarEmpresa]
  );

  // Nunca esconde a seção inteira: se não houver destaque ativo, mostra aviso e botão Anuncie aqui
  if (total === 0) {
    return (
      <section
        id="secao-destaques-home"
        aria-label="Destaques"
        className="w-full pt-3 pb-1 space-y-2 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-xl bg-rose-700 text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
              <Gem className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-rose-700 leading-none">
                Divulgação em movimento
              </p>
              <h2 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight truncate leading-tight">
                Destaques
              </h2>
            </div>
          </div>
          <span className="text-xs font-extrabold text-slate-500 tabular-nums shrink-0">
            0 de 0
          </span>
        </div>

        <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-4">
          <div className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 sm:p-8 text-center shadow-xs space-y-3">
            <p className="text-base sm:text-lg font-black text-slate-900">
              Nenhum destaque hoje
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 max-w-md mx-auto">
              Coloque o vídeo ou anúncio da sua empresa em movimento no topo da página principal.
            </p>
            <button
              type="button"
              onClick={() => onAnuncieAqui?.()}
              className="min-h-[44px] px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-[#FACC15] text-sm font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Anuncie aqui</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={secaoRef}
      id="secao-destaques-home"
      aria-label="Destaques"
      className="w-full pt-3 pb-1 space-y-2 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-rose-700 text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
            <Gem className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-rose-700 leading-none">
              Divulgação em movimento
            </p>
            <h2 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight truncate leading-tight">
              Destaques
            </h2>
          </div>
        </div>
        <span className="text-xs font-extrabold text-slate-600 tabular-nums shrink-0">
          {indiceReal + 1} de {total}
        </span>
      </div>

      <div className="w-full max-w-6xl mx-auto sm:px-4">
      <div
        className={`relative w-full overflow-hidden sm:rounded-2xl shadow-md touch-pan-y transition-[height] duration-300 ${
          ehSlideComVideo
            ? 'h-[70svh] min-h-[420px] max-h-[660px] sm:h-[520px] lg:h-[560px]'
            : 'h-[300px] sm:h-[420px] lg:h-[480px]'
        }`}
        onTouchStart={(e) => {
          const x = e.touches[0]?.clientX;
          if (typeof x === 'number') iniciarArrasto(x);
        }}
        onTouchMove={(e) => {
          const x = e.touches[0]?.clientX;
          if (typeof x === 'number') moverArrasto(x);
        }}
        onTouchEnd={finalizarArrasto}
        onTouchCancel={finalizarArrasto}
        onMouseDown={(e) => iniciarArrasto(e.clientX)}
        onMouseMove={(e) => {
          if (e.buttons === 1) moverArrasto(e.clientX);
        }}
        onMouseUp={finalizarArrasto}
        onMouseLeave={finalizarArrasto}
      >
        <div
          onTransitionEnd={aoFinalizarTransicao}
          style={{
            transform: `translate3d(-${domIndex * 100}%, 0, 0)`,
            transition: comTransicao ? 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
          className="flex items-start w-full will-change-transform"
        >
          {slidesRender.map((item, idx) => {
            const ehClone = total > 1 && idx >= total;
            const ehSlideAtual = !ehClone && idx === domIndex;
            const ativo = !pausado && ehSlideAtual;
            const prepararProximo =
              total > 1 && !ehClone && idx === (domIndex + 1) % total;
            return (
              <CardSlideDestaque
                key={`${item.chave}-${ehClone ? 'clone' : 'orig'}`}
                item={item}
                ehSlideAtual={ehSlideAtual}
                ativo={ativo}
                ehUnico={total === 1}
                ehClone={ehClone}
                prepararProximo={prepararProximo}
                preferenciaMudo={preferenciaMudo}
                audioDesbloqueado={audioDesbloqueado}
                onAlternarPreferenciaSom={aoAlternarPreferenciaSom}
                onConfirmarAudioDesbloqueado={aoConfirmarAudioDesbloqueado}
                onAbrir={abrirItem}
                onVideoTerminou={aoVideoTerminou}
              />
            );
          })}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Destaque anterior"
              onClick={(e) => {
                e.stopPropagation();
                voltarAnterior();
              }}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-black/85 text-white border border-white/35 shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <button
              type="button"
              aria-label="Próximo destaque"
              onClick={(e) => {
                e.stopPropagation();
                avancarProximo();
              }}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-black/85 text-white border border-white/35 shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </>
        )}
      </div>
      </div>
    </section>
  );
};
