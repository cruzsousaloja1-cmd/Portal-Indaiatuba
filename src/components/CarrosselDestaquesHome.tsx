import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Gem, Sparkles, Store, Volume2, VolumeX } from 'lucide-react';
import {
  corrigirMarcaIndaiaNews,
  type Comercio,
  type Publicacao,
} from '../types';

export type TipoItemDestaque = 'Vídeo' | 'Banner' | 'Anúncio';

export interface ItemDestaqueHome {
  chave: string;
  plano: 'rubi' | 'ouro' | 'adm';
  tipo: TipoItemDestaque;
  nomeEmpresa: string;
  titulo: string;
  videoUrl?: string;
  posterUrl?: string;
  imagemUrl?: string;
  timestamp: number;
  comercio?: Comercio;
  publicacao?: Publicacao;
}

interface CarrosselDestaquesHomeProps {
  comercios: Comercio[];
  publicacoes: Publicacao[];
  onVerComercio: (comercio: Comercio) => void;
  onAbrirPublicacao?: (publicacao: Publicacao) => void;
}

function normDig(w?: string): string {
  const d = (w || '').replace(/\D/g, '');
  return d.length > 11 && d.startsWith('55') ? d.slice(2) : d;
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

interface CardSlideDestaqueProps {
  item: ItemDestaqueHome;
  ativo: boolean;
  unico: boolean;
  onAbrir: (item: ItemDestaqueHome) => void;
}

const CardSlideDestaque: React.FC<CardSlideDestaqueProps> = ({
  item,
  ativo,
  unico,
  onAbrir,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mudo, setMudo] = useState(true);
  const [erroVideo, setErroVideo] = useState(false);
  const [erroImagem, setErroImagem] = useState(false);

  const temVideo = item.tipo === 'Vídeo' && Boolean(item.videoUrl) && !erroVideo;
  const imgExibir =
    (item.imagemUrl && !erroImagem ? item.imagemUrl : '') ||
    (item.posterUrl && !erroImagem ? item.posterUrl : '');

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !temVideo) return;
    if (ativo) {
      el.muted = mudo;
      el.defaultMuted = true;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Navegador bloqueou autoplay com som: tenta sem som
          el.muted = true;
          setMudo(true);
          el.play().catch(() => {});
        });
      }
    } else {
      el.pause();
      if (!el.muted) {
        el.muted = true;
        setMudo(true);
      }
    }
  }, [ativo, mudo, temVideo]);

  const alternarSom = (e: React.MouseEvent) => {
    e.stopPropagation();
    const proximo = !mudo;
    setMudo(proximo);
    const el = videoRef.current;
    if (el) {
      el.muted = proximo;
      if (!proximo) {
        el.volume = 1;
        if (el.paused) {
          el.play().catch(() => {});
        }
      }
    }
  };

  const seloPlano =
    item.plano === 'rubi'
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

  const bordaCard =
    item.plano === 'rubi'
      ? 'ring-2 ring-rose-500/70'
      : item.plano === 'ouro'
        ? 'ring-2 ring-amber-400/80'
        : 'ring-2 ring-emerald-500/70';

  return (
    <article
      data-slide-destaque="true"
      onClick={() => onAbrir(item)}
      className={`relative shrink-0 snap-start rounded-3xl overflow-hidden ${bordaCard} shadow-xl cursor-pointer select-none aspect-[9/16] max-h-[580px] ${
        unico
          ? 'w-full max-w-[360px] sm:max-w-[400px] mx-auto'
          : 'w-[78vw] max-w-[330px] sm:w-[320px]'
      }`}
    >
      {temVideo ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.posterUrl || undefined}
          muted
          loop
          playsInline
          preload={ativo ? 'auto' : 'metadata'}
          disablePictureInPicture
          onError={() => setErroVideo(true)}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      ) : imgExibir ? (
        <img
          src={imgExibir}
          alt={item.titulo || item.nomeEmpresa}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setErroImagem(true)}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#0B3D24] via-slate-900 to-[#123366] flex flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <Store className="w-12 h-12 text-amber-300" />
          <p className="text-lg font-black leading-snug line-clamp-3">
            {corrigirMarcaIndaiaNews(item.titulo || item.nomeEmpresa)}
          </p>
        </div>
      )}

      {/* Gradientes sutis para leitura dos selos sem escurecer o centro do vídeo */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent z-10 pointer-events-none" />

      {/* Topo esquerdo: selo do plano + tipo (Vídeo, Banner ou Anúncio) */}
      <div className="absolute top-3 left-3 right-28 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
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

      {/* Topo direito: botão Sem som (somente para Vídeo) */}
      {temVideo && (
        <button
          type="button"
          onClick={alternarSom}
          aria-label={mudo ? 'Ligar som do vídeo' : 'Silenciar vídeo'}
          className="absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-xl bg-black/75 hover:bg-black/90 backdrop-blur-md text-white text-[11px] font-extrabold border border-white/20 shadow-md inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          {mudo ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-rose-300 shrink-0" />
              <span>Sem som</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Som</span>
            </>
          )}
        </button>
      )}

      {/* Canto inferior esquerdo: nome da empresa pequeno */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center pointer-events-none">
        <span className="max-w-full px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-xs font-black border border-white/20 shadow-md inline-flex items-center gap-1.5 truncate">
          <Store className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">{corrigirMarcaIndaiaNews(item.nomeEmpresa)}</span>
        </span>
      </div>
    </article>
  );
};

export const CarrosselDestaquesHome: React.FC<CarrosselDestaquesHomeProps> = ({
  comercios,
  publicacoes,
  onVerComercio,
  onAbrirPublicacao,
}) => {
  const trilhaRef = useRef<HTMLDivElement | null>(null);
  const pausadoAteRef = useRef(0);
  const scrollProgAteRef = useRef(0);
  const moveuArrastoRef = useRef(false);
  const inicioXRef = useRef(0);
  const [indiceAtivo, setIndiceAtivo] = useState(0);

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
      const nomeL = (pub.autorNome || '').trim().toLowerCase();
      if (nomeL && comercioPorNome.has(nomeL)) {
        return comercioPorNome.get(nomeL);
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
      if (!v || v.videoInvalido) continue;
      const srcVideo = (v.streamUrl || v.videoUrl || '').trim();
      if (!ehUrlVideoValida(srcVideo)) continue;
      const planoEfetivo: 'rubi' | 'ouro' =
        c.planoDestaque === 'ouro' ? 'ouro' : 'rubi';
      const ts = Date.parse(v.publicadoEm || v.criadoEm || c.criadoEm || '') || 0;
      const poster = ehUrlImagemValida(v.posterUrl)
        ? v.posterUrl
        : ehUrlImagemValida(c.foto)
          ? c.foto
          : undefined;

      urlsVideoVistas.add(srcVideo);
      if (v.publicacaoId) idsPubVistos.add(v.publicacaoId);

      lista.push({
        chave: `com-vid-${c.id}-${v.id || srcVideo}`,
        plano: planoEfetivo,
        tipo: 'Vídeo',
        nomeEmpresa: c.nome,
        titulo: v.titulo || c.anuncioTitulo || c.nome,
        videoUrl: srcVideo,
        posterUrl: poster,
        imagemUrl: poster,
        timestamp: ts,
        comercio: c,
      });
    }

    // 2. Publicações: vídeo Rubi, banner/anúncio Ouro ou Rubi, ou destaque marcado pelo ADM
    for (const pub of publicacoes || []) {
      if (!pub || idsPubVistos.has(pub.id)) continue;
      const comercio = acharComercioDaPub(pub);
      const planoComercio = comercio?.planoDestaque;
      const destaqueAdm = Boolean(pub.destaqueAdm);

      const urlVid = (pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '') || '').trim();
      const temVideoPub = !pub.videoInvalido && ehUrlVideoValida(urlVid);
      const urlFoto = pub.midiaTipo === 'foto' && ehUrlImagemValida(pub.midiaUrl) ? pub.midiaUrl! : '';

      const ehVideoRubiPub =
        temVideoPub && (planoComercio === 'rubi' || destaqueAdm);
      const ehBannerOuAnuncioPlano =
        (planoComercio === 'rubi' || planoComercio === 'ouro') &&
        (pub.tipo === 'anuncio' || pub.tipo === 'comercio') &&
        Boolean(urlFoto);
      const ehDestaqueAdmQualquer = destaqueAdm;

      if (!ehVideoRubiPub && !ehBannerOuAnuncioPlano && !ehDestaqueAdmQualquer) {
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
        nomeEmpresa: comercio?.nome || pub.autorNome || 'INDAIÁ NEWS',
        titulo: pub.titulo || pub.texto?.slice(0, 80) || pub.autorNome,
        videoUrl: temVideoPub ? urlVid : undefined,
        posterUrl: ehUrlImagemValida(pub.autorFoto) ? pub.autorFoto : comercio?.foto,
        imagemUrl: urlFoto || (ehUrlImagemValida(comercio?.foto) ? comercio?.foto : undefined),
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
      // Se já tem vídeo da mesma empresa no topo, só adiciona banner se tiver anúncio distinto
      const jaTemVideoDaEmpresa = lista.some(
        (x) => x.comercio?.id === c.id && x.tipo === 'Vídeo'
      );
      if (jaTemVideoDaEmpresa && !c.anuncioTitulo) continue;

      const ehBanner = (c.anuncioTitulo || '').toLowerCase().includes('banner');
      lista.push({
        chave: `com-ban-${c.id}`,
        plano: c.planoDestaque,
        tipo: ehBanner || !c.anuncioTitulo ? 'Banner' : 'Anúncio',
        nomeEmpresa: c.nome,
        titulo: c.anuncioTitulo || c.descricao || c.nome,
        imagemUrl: foto,
        posterUrl: foto,
        timestamp: Date.parse(c.criadoEm || '') || 0,
        comercio: c,
      });
    }

    const pesoPlano = (p: ItemDestaqueHome['plano']) =>
      p === 'rubi' ? 3 : p === 'ouro' ? 2 : 1;

    return lista
      .sort((a, b) => {
        const pa = pesoPlano(a.plano);
        const pb = pesoPlano(b.plano);
        if (pa !== pb) return pb - pa;
        return b.timestamp - a.timestamp;
      })
      .slice(0, 10);
  }, [comercios, publicacoes]);

  const total = itens.length;
  const indiceSeguro = total > 0 ? indiceAtivo % total : 0;

  // Quando há 2+ destaques, duplica a lista na trilha para rolagem infinita contínua para a esquerda
  const itensTrilha = useMemo(
    () => (total > 1 ? [...itens, ...itens] : itens),
    [itens, total]
  );

  const pausarPor10s = useCallback(() => {
    pausadoAteRef.current = Date.now() + 10_000;
  }, []);

  const irParaSlide = useCallback(
    (idx: number) => {
      const container = trilhaRef.current;
      if (!container || total === 0) return;
      const alvoIdx = ((idx % total) + total) % total;
      const cards = container.querySelectorAll<HTMLElement>('[data-slide-destaque="true"]');
      const card = cards[alvoIdx];
      if (!card) return;
      const left = Math.max(0, card.offsetLeft - container.offsetLeft);
      scrollProgAteRef.current = Date.now() + 650;
      container.scrollTo({ left, behavior: 'smooth' });
      setIndiceAtivo(alvoIdx);
    },
    [total]
  );

  // Atualiza qual slide está na frente quando o usuário arrasta
  const aoRolarTrilha = useCallback(() => {
    if (Date.now() < scrollProgAteRef.current) return;
    const container = trilhaRef.current;
    if (!container || total <= 1) return;
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('[data-slide-destaque="true"]')
    );
    if (cards.length === 0) return;
    const scrollAtual = container.scrollLeft;
    const inicioCopia = cards[total]
      ? Math.max(0, cards[total].offsetLeft - container.offsetLeft)
      : 0;
    // Se passou da metade clonada, volta instantaneamente para o início real mantendo a mesma posição visual
    if (inicioCopia > 0 && scrollAtual >= inicioCopia) {
      container.scrollLeft = scrollAtual - inicioCopia;
    }
    let melhorIdx = 0;
    let menorDist = Number.POSITIVE_INFINITY;
    const posCheck = container.scrollLeft;
    cards.slice(0, total).forEach((card, idx) => {
      const dist = Math.abs(card.offsetLeft - container.offsetLeft - posCheck);
      if (dist < menorDist) {
        menorDist = dist;
        melhorIdx = idx;
      }
    });
    if (melhorIdx !== indiceAtivo) {
      setIndiceAtivo(melhorIdx);
    }
  }, [indiceAtivo, total]);

  // Avança automaticamente para a esquerda a cada 4 segundos em loop infinito (pausa 10s após interação)
  useEffect(() => {
    if (total <= 1) return;
    let resetTimer = 0;
    const timer = window.setInterval(() => {
      if (Date.now() < pausadoAteRef.current) return;
      if (document.hidden) return;
      setIndiceAtivo((prev) => {
        const proxReal = (prev + 1) % total;
        const container = trilhaRef.current;
        if (container) {
          const cards = container.querySelectorAll<HTMLElement>(
            '[data-slide-destaque="true"]'
          );
          const alvoDomIdx = prev === total - 1 ? total : proxReal;
          const card = cards[alvoDomIdx];
          if (card) {
            const left = Math.max(0, card.offsetLeft - container.offsetLeft);
            scrollProgAteRef.current = Date.now() + 750;
            container.scrollTo({ left, behavior: 'smooth' });
            if (prev === total - 1) {
              window.clearTimeout(resetTimer);
              resetTimer = window.setTimeout(() => {
                if (trilhaRef.current) {
                  trilhaRef.current.scrollTo({ left: 0, behavior: 'auto' });
                }
              }, 620);
            }
          }
        }
        return proxReal;
      });
    }, 4000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(resetTimer);
    };
  }, [total]);

  const abrirItem = useCallback(
    (item: ItemDestaqueHome) => {
      if (moveuArrastoRef.current) {
        moveuArrastoRef.current = false;
        return;
      }
      pausarPor10s();
      if (item.comercio) {
        onVerComercio(item.comercio);
      } else if (item.publicacao && onAbrirPublicacao) {
        onAbrirPublicacao(item.publicacao);
      }
    },
    [onAbrirPublicacao, onVerComercio, pausarPor10s]
  );

  // Sem destaques -> a seção some e as notícias sobem
  if (total === 0) return null;

  return (
    <section
      aria-label="Destaques"
      className="w-full pt-4 pb-1 space-y-2.5 overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-rose-700 text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
            <Gem className="w-4 h-4" />
          </span>
          <h2 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight truncate">
            Destaques
          </h2>
        </div>
        {total > 1 && (
          <span className="text-xs font-extrabold text-slate-600 tabular-nums shrink-0">
            {indiceSeguro + 1} / {total}
          </span>
        )}
      </div>

      <div
        ref={trilhaRef}
        onScroll={aoRolarTrilha}
        onTouchStart={(e) => {
          pausarPor10s();
          moveuArrastoRef.current = false;
          inicioXRef.current = e.touches[0]?.clientX ?? 0;
        }}
        onTouchMove={(e) => {
          pausarPor10s();
          const dx = Math.abs((e.touches[0]?.clientX ?? 0) - inicioXRef.current);
          if (dx > 10) moveuArrastoRef.current = true;
        }}
        onTouchEnd={pausarPor10s}
        onMouseDown={(e) => {
          pausarPor10s();
          moveuArrastoRef.current = false;
          inicioXRef.current = e.clientX;
        }}
        onMouseMove={(e) => {
          if (e.buttons === 1) {
            const dx = Math.abs(e.clientX - inicioXRef.current);
            if (dx > 10) moveuArrastoRef.current = true;
          }
        }}
        onWheel={pausarPor10s}
        className={`max-w-6xl mx-auto px-3.5 sm:px-6 flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-3.5 sm:scroll-pl-6 pb-1 ${
          total === 1 ? 'justify-center' : 'justify-start'
        }`}
      >
        {itensTrilha.map((item, idx) => (
          <CardSlideDestaque
            key={`${item.chave}-${idx >= total ? 'clone' : 'orig'}`}
            item={item}
            ativo={idx % total === indiceSeguro && idx < total}
            unico={total === 1}
            onAbrir={abrirItem}
          />
        ))}
      </div>

      {/* Bolinhas indicando a posição */}
      {total > 1 && (
        <div
          aria-label="Posição dos destaques"
          className="flex items-center justify-center gap-1.5 px-3 pt-0.5"
        >
          {itens.map((item, idx) => {
            const atual = idx === indiceSeguro;
            return (
              <button
                key={`dot-${item.chave}`}
                type="button"
                aria-label={`Ver destaque ${idx + 1}: ${item.nomeEmpresa}`}
                onClick={() => {
                  pausarPor10s();
                  irParaSlide(idx);
                }}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  atual
                    ? 'w-6 bg-rose-700'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
