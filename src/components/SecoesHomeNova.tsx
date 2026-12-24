import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Crown,
  ExternalLink,
  Gem,
  MapPin,
  Megaphone,
  Newspaper,
  Phone,
  Pin,
  RefreshCw,
  Sparkles,
  Store,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { ClimaIndaiatubaCompacto } from './ClimaIndaiatubaCompacto';
import { CapaPadraoNoticia } from './CapaPadraoNoticia';
import {
  CATEGORIAS_NOTICIAS_REAIS,
  formatarWhatsappLink,
  type CategoriaNoticiaReal,
  type Comercio,
  type NoticiaRealItem,
  type NoticiasEstadoPublico,
  type PlanoConfigItem,
} from '../types';
import {
  coletarUrlsFotoRepetidas,
  ehFotoPropriaNoticiaSeguro,
  obterEtiquetaLocalNoticia,
  ordenarNoticiasPorRelevanciaEData,
} from '../utils/noticiasRelevancia';

import {
  SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from '../config/segmentosPortal';

export type AcaoCategoriaHome = 'inicio' | SegmentoPortalId;

interface FaixaCategoriasHomeProps {
  ativa: AcaoCategoriaHome | null;
  onSelecionar: (categoria: AcaoCategoriaHome) => void;
}

export const FaixaCategoriasHome: React.FC<FaixaCategoriasHomeProps> = ({
  ativa,
  onSelecionar,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const grupoBaseRef = useRef<HTMLDivElement | null>(null);
  const posSubpixelRef = useRef(0);
  const interagindoRef = useRef(false);
  const pausadoAteRef = useRef(0);
  const moveuArrastoRef = useRef(false);
  const inicioToqueXRef = useRef<number | null>(null);
  const scrollInicialDragRef = useRef(0);
  const mouseArrastandoRef = useRef(false);

  const blocos = useMemo(() => [0, 1, 2], []);

  const normalizarPosicao = useCallback(() => {
    const el = scrollRef.current;
    const grupo = grupoBaseRef.current;
    if (!el || !grupo) return 0;
    const larguraGrupo = grupo.offsetWidth;
    if (larguraGrupo <= 0) return 0;

    if (el.scrollLeft < larguraGrupo * 0.4) {
      el.scrollLeft += larguraGrupo;
      posSubpixelRef.current = el.scrollLeft;
    } else if (el.scrollLeft >= larguraGrupo * 2.1) {
      el.scrollLeft -= larguraGrupo;
      posSubpixelRef.current = el.scrollLeft;
    }
    return larguraGrupo;
  }, []);

  // Posiciona inicialmente no bloco do meio para permitir arrasto infinito para esquerda e direita
  useEffect(() => {
    const el = scrollRef.current;
    const grupo = grupoBaseRef.current;
    if (!el || !grupo) return;
    const larguraGrupo = grupo.offsetWidth;
    if (larguraGrupo > 0) {
      el.scrollLeft = larguraGrupo;
      posSubpixelRef.current = larguraGrupo;
    }
  }, []);

  // Loop contínuo suave movendo os botões para a esquerda devagar em repetição infinita
  useEffect(() => {
    let rafId = 0;
    let ultimoTs = performance.now();
    const velocidadePxPorSeg = 28;

    const passo = (agora: number) => {
      const dt = Math.min(0.08, Math.max(0, (agora - ultimoTs) / 1000));
      ultimoTs = agora;

      const el = scrollRef.current;
      const grupo = grupoBaseRef.current;
      if (el && grupo && !document.hidden) {
        const larguraGrupo = grupo.offsetWidth;
        if (larguraGrupo > 0) {
          if (interagindoRef.current || Date.now() < pausadoAteRef.current) {
            posSubpixelRef.current = el.scrollLeft;
          } else {
            posSubpixelRef.current += velocidadePxPorSeg * dt;
            if (posSubpixelRef.current >= larguraGrupo * 2) {
              posSubpixelRef.current -= larguraGrupo;
            } else if (posSubpixelRef.current < larguraGrupo * 0.4) {
              posSubpixelRef.current += larguraGrupo;
            }
            el.scrollLeft = posSubpixelRef.current;
          }
        }
      }

      rafId = window.requestAnimationFrame(passo);
    };

    rafId = window.requestAnimationFrame(passo);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const pausarBreve = useCallback((ms = 1200) => {
    pausadoAteRef.current = Date.now() + ms;
  }, []);

  return (
    <section
      aria-label="Segmentos do INDAIÁ NEWS"
      className="w-full bg-gradient-to-r from-[#082B19] via-[#0B3D24] to-[#082B19] border-b border-yellow-400/25 shadow-md"
    >
      <div
        ref={scrollRef}
        onTouchStart={(e) => {
          interagindoRef.current = true;
          moveuArrastoRef.current = false;
          inicioToqueXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchMove={(e) => {
          interagindoRef.current = true;
          if (inicioToqueXRef.current !== null && e.touches[0]) {
            if (Math.abs(e.touches[0].clientX - inicioToqueXRef.current) > 8) {
              moveuArrastoRef.current = true;
            }
          }
          normalizarPosicao();
        }}
        onTouchEnd={() => {
          interagindoRef.current = false;
          inicioToqueXRef.current = null;
          normalizarPosicao();
          pausarBreve(1200);
        }}
        onTouchCancel={() => {
          interagindoRef.current = false;
          inicioToqueXRef.current = null;
          pausarBreve(1200);
        }}
        onMouseDown={(e) => {
          mouseArrastandoRef.current = true;
          interagindoRef.current = true;
          moveuArrastoRef.current = false;
          inicioToqueXRef.current = e.clientX;
          scrollInicialDragRef.current = scrollRef.current?.scrollLeft ?? 0;
        }}
        onMouseMove={(e) => {
          if (!mouseArrastandoRef.current || inicioToqueXRef.current === null || !scrollRef.current) {
            return;
          }
          const dx = e.clientX - inicioToqueXRef.current;
          if (Math.abs(dx) > 6) {
            moveuArrastoRef.current = true;
          }
          scrollRef.current.scrollLeft = scrollInicialDragRef.current - dx;
          normalizarPosicao();
        }}
        onMouseUp={() => {
          if (!mouseArrastandoRef.current) return;
          mouseArrastandoRef.current = false;
          interagindoRef.current = false;
          inicioToqueXRef.current = null;
          normalizarPosicao();
          pausarBreve(1200);
        }}
        onMouseLeave={() => {
          if (!mouseArrastandoRef.current) return;
          mouseArrastandoRef.current = false;
          interagindoRef.current = false;
          inicioToqueXRef.current = null;
          pausarBreve(1200);
        }}
        onScroll={() => {
          if (interagindoRef.current) {
            normalizarPosicao();
            if (scrollRef.current) {
              posSubpixelRef.current = scrollRef.current.scrollLeft;
            }
          }
        }}
        onWheel={() => {
          pausarBreve(1500);
          normalizarPosicao();
          if (scrollRef.current) {
            posSubpixelRef.current = scrollRef.current.scrollLeft;
          }
        }}
        className="w-full py-3 flex items-start overflow-x-auto no-scrollbar touch-pan-x select-none"
      >
        {blocos.map((copiaIdx) => (
          <div
            key={`seg-bloco-${copiaIdx}`}
            ref={copiaIdx === 0 ? grupoBaseRef : undefined}
            aria-hidden={copiaIdx !== 0 ? true : undefined}
            className="flex items-start gap-3.5 sm:gap-5 pr-3.5 sm:pr-5 shrink-0"
          >
            {SEGMENTOS_PORTAL.map((item) => {
              const Icone = item.icone;
              const selecionada = ativa === item.id;
              return (
                <button
                  key={`${copiaIdx}-${item.id}`}
                  type="button"
                  tabIndex={copiaIdx === 0 ? 0 : -1}
                  onClick={() => {
                    if (moveuArrastoRef.current) {
                      moveuArrastoRef.current = false;
                      return;
                    }
                    pausarBreve(1000);
                    onSelecionar(item.id);
                  }}
                  aria-current={copiaIdx === 0 && selecionada ? 'page' : undefined}
                  className="flex flex-col items-center gap-1.5 shrink-0 min-w-[68px] sm:min-w-[78px] cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-2xl py-0.5"
                >
                  <span
                    className={`w-[58px] h-[58px] sm:w-[66px] sm:h-[66px] rounded-full bg-gradient-to-br ${item.gradienteBotao} flex items-center justify-center shadow-lg transition-all duration-200 group-hover:scale-105 group-active:scale-95 ${
                      selecionada
                        ? 'ring-4 ring-white border-2 border-white scale-105 shadow-xl'
                        : 'border-2 border-white/80'
                    }`}
                  >
                    <Icone className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-xs" />
                  </span>
                  <span
                    className={`text-[11px] sm:text-xs leading-tight whitespace-nowrap ${
                      selecionada ? 'font-black text-white' : 'font-semibold text-white/90'
                    }`}
                  >
                    {item.rotulo}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1 rounded-full transition-all duration-200 ${
                      selecionada ? 'w-7 bg-white' : 'w-0 bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
};

interface BannerPlanosCarrosselProps {
  planosConfig?: PlanoConfigItem[];
  onVerPlanos: () => void;
  onQueroMonetizar: () => void;
}

export const BannerPlanosCarrossel: React.FC<BannerPlanosCarrosselProps> = ({
  planosConfig,
  onVerPlanos,
  onQueroMonetizar,
}) => {
  const ouro = planosConfig?.find((p) => p.id === 'ouro') || {
    id: 'ouro' as const,
    nome: 'PLANO OURO',
    duracao: '6 meses de divulgação',
    parcelado: '6x R$49,90',
    valorPix: 'R$299,40',
    ativo: true,
  };
  const rubi = planosConfig?.find((p) => p.id === 'rubi') || {
    id: 'rubi' as const,
    nome: 'PLANO RUBI',
    duracao: '12 meses completos',
    parcelado: '12x R$49,90',
    valorPix: 'R$598,80',
    ativo: true,
  };

  const slides = useMemo(() => {
    const lista: Array<{
      id: string;
      selo: string;
      titulo: string;
      destaque: string;
      subtitulo: string;
      precoLinha: string;
      cta: string;
      fundo: string;
      borda: string;
      icone: 'ouro' | 'rubi' | 'monetizar';
      aoClicar: () => void;
    }> = [];

    if (ouro.ativo !== false) {
      lista.push({
        id: 'ouro',
        selo: 'Destaque comercial em Indaiatuba',
        titulo: 'Anuncie no',
        destaque: ouro.nome,
        subtitulo: `${ouro.duracao} no topo do Portal com atendimento direto no WhatsApp.`,
        precoLinha: `${ouro.parcelado} ou ${ouro.valorPix} no Pix`,
        cta: 'Ver Plano Ouro',
        fundo: 'from-[#0B1F3A] via-[#102E52] to-[#064E3B]',
        borda: 'border-amber-400/70',
        icone: 'ouro',
        aoClicar: onVerPlanos,
      });
    }

    if (rubi.ativo !== false) {
      lista.push({
        id: 'rubi',
        selo: 'Presença garantida o ano inteiro',
        titulo: 'Máxima força com o',
        destaque: rubi.nome,
        subtitulo: `${rubi.duracao} com destaque especial, divulgação reforçada e mais clientes.`,
        precoLinha: `${rubi.parcelado} ou ${rubi.valorPix} no Pix`,
        cta: 'Ver Plano Rubi',
        fundo: 'from-[#3B0A1E] via-[#6E1234] to-[#0F2342]',
        borda: 'border-rose-400/70',
        icone: 'rubi',
        aoClicar: onVerPlanos,
      });
    }

    lista.push({
      id: 'monetizar',
      selo: 'Participe do INDAIÁ NEWS',
      titulo: 'Compartilhe e',
      destaque: 'QUERO MONETIZAR',
      subtitulo: 'Publique, comente com respeito, convide amigos e acompanhe seus pontos na carteira.',
      precoLinha: 'Cadastro gratuito em 1 minuto',
      cta: 'Começar agora',
      fundo: 'from-[#064E3B] via-[#047857] to-[#0B234A]',
      borda: 'border-emerald-300/70',
      icone: 'monetizar',
      aoClicar: onQueroMonetizar,
    });

    return lista;
  }, [ouro, rubi, onVerPlanos, onQueroMonetizar]);

  const [indice, setIndice] = useState(0);
  const pausadoAteRef = useRef(0);
  const touchXRef = useRef<number | null>(null);
  const touchYRef = useRef<number | null>(null);

  const indiceSeguro = indice % slides.length;
  const slideAtual = slides[indiceSeguro];

  const pausarPor10Segundos = useCallback(() => {
    pausadoAteRef.current = Date.now() + 10000;
  }, []);

  // Troca de slide automaticamente para a esquerda a cada 4 segundos (pausando por 10s após interação)
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      if (Date.now() < pausadoAteRef.current) return;
      setIndice((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const anterior = () => {
    pausarPor10Segundos();
    setIndice((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const proximo = () => {
    pausarPor10Segundos();
    setIndice((prev) => (prev + 1) % slides.length);
  };

  const aoIniciarToque = (e: React.TouchEvent) => {
    pausarPor10Segundos();
    const t = e.touches[0];
    touchXRef.current = t.clientX;
    touchYRef.current = t.clientY;
  };

  const aoMoverToque = () => {
    pausarPor10Segundos();
  };

  const aoFinalizarToque = (e: React.TouchEvent) => {
    pausarPor10Segundos();
    if (touchXRef.current === null || touchYRef.current === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchXRef.current;
    const dy = t.clientY - touchYRef.current;
    touchXRef.current = null;
    touchYRef.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (dx < 0) {
        setIndice((prev) => (prev + 1) % slides.length);
      } else {
        setIndice((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
  };

  return (
    <section
      aria-label="Destaques dos planos Ouro e Rubi"
      className="w-full"
    >
      <div
        onTouchStart={aoIniciarToque}
        onTouchMove={aoMoverToque}
        onTouchEnd={aoFinalizarToque}
        onMouseDown={pausarPor10Segundos}
        className={`relative overflow-hidden rounded-2xl border ${slideAtual.borda} shadow-lg min-h-[192px] sm:min-h-[214px] text-white touch-pan-y transition-colors duration-300`}
      >
        {/* Trilha horizontal deslizando suavemente para a esquerda */}
        <div
          className="flex w-full h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${indiceSeguro * 100}%)` }}
        >
          {slides.map((s) => (
            <div
              key={s.id}
              className={`w-full shrink-0 min-h-[192px] sm:min-h-[214px] bg-gradient-to-r ${s.fundo} px-12 sm:px-16 py-5 flex items-center justify-between gap-4`}
            >
              <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <p className="text-[11px] sm:text-xs font-bold text-amber-200 tracking-wide">
                  {s.selo}
                </p>
                <h2 className="text-lg sm:text-3xl font-black tracking-tight leading-tight">
                  {s.titulo}{' '}
                  <span className="inline-block bg-amber-400 text-slate-950 px-2 py-0.5 rounded-md mt-0.5 sm:mt-0">
                    {s.destaque}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-100/95 max-w-xl leading-snug">
                  {s.subtitulo}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      pausarPor10Segundos();
                      s.aoClicar();
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-black shadow-sm cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {s.cta}
                  </button>
                  <span className="text-xs sm:text-sm font-extrabold text-amber-300 tabular-nums">
                    {s.precoLinha}
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-white/10 border border-white/25 items-center justify-center shrink-0">
                {s.icone === 'ouro' && <Crown className="w-14 h-14 text-amber-300" />}
                {s.icone === 'rubi' && <Gem className="w-14 h-14 text-rose-300" />}
                {s.icone === 'monetizar' && <Coins className="w-14 h-14 text-amber-300" />}
              </div>
            </div>
          ))}
        </div>

        {/* Seta Esquerda fixa na lateral */}
        <button
          type="button"
          onClick={anterior}
          aria-label="Banner anterior"
          className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-100 text-[#0F2D5C] border border-amber-400/70 shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Seta Direita fixa na lateral */}
        <button
          type="button"
          onClick={proximo}
          aria-label="Próximo banner"
          className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-100 text-[#0F2D5C] border border-amber-400/70 shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Pontinhos indicadores acompanhando o slide */}
      <div className="flex items-center justify-center gap-1.5 mt-2.5">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Ir para slide ${idx + 1}: ${s.destaque}`}
            onClick={() => {
              pausarPor10Segundos();
              setIndice(idx);
            }}
            className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
              idx === indiceSeguro ? 'w-6 bg-[#123366]' : 'w-2 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </section>
  );
};

interface EstiloNoticia {
  texto: string;
  ponto: string;
  topo: string;
  gradiente: string;
}

const ESTILO_NOTICIA_CATEGORIA: Record<CategoriaNoticiaReal, EstiloNoticia> = {
  Cidade: {
    texto: 'text-blue-700',
    ponto: 'bg-blue-600',
    topo: 'bg-blue-600',
    gradiente: 'from-blue-800 to-indigo-800',
  },
  'Meio Ambiente': {
    texto: 'text-green-800',
    ponto: 'bg-green-600',
    topo: 'bg-green-600',
    gradiente: 'from-green-800 to-emerald-700',
  },
  Trânsito: {
    texto: 'text-rose-700',
    ponto: 'bg-rose-600',
    topo: 'bg-rose-500',
    gradiente: 'from-rose-700 to-red-700',
  },
  Saúde: {
    texto: 'text-cyan-700',
    ponto: 'bg-cyan-600',
    topo: 'bg-cyan-500',
    gradiente: 'from-cyan-700 to-teal-700',
  },
  Educação: {
    texto: 'text-indigo-700',
    ponto: 'bg-indigo-600',
    topo: 'bg-indigo-500',
    gradiente: 'from-indigo-700 to-blue-800',
  },
  Esporte: {
    texto: 'text-lime-700',
    ponto: 'bg-lime-600',
    topo: 'bg-lime-500',
    gradiente: 'from-lime-700 to-emerald-700',
  },
  Cultura: {
    texto: 'text-violet-700',
    ponto: 'bg-violet-600',
    topo: 'bg-violet-500',
    gradiente: 'from-violet-700 to-purple-700',
  },
  Comércio: {
    texto: 'text-emerald-700',
    ponto: 'bg-emerald-600',
    topo: 'bg-emerald-500',
    gradiente: 'from-emerald-800 to-teal-700',
  },
  Empregos: {
    texto: 'text-teal-700',
    ponto: 'bg-teal-600',
    topo: 'bg-teal-500',
    gradiente: 'from-teal-700 to-cyan-700',
  },
  Segurança: {
    texto: 'text-slate-700',
    ponto: 'bg-slate-600',
    topo: 'bg-slate-600',
    gradiente: 'from-slate-800 to-slate-700',
  },
};

interface SecaoNoticiasHomeProps {
  estadoNoticias?: NoticiasEstadoPublico | null;
  comercios?: Comercio[];
  atualizandoNoticias?: boolean;
  filtroTexto: string;
  filtroCategoria: CategoriaNoticiaReal | null;
  onSelecionarCategoria?: (categoria: CategoriaNoticiaReal | null) => void;
  onLimparFiltroCategoria: () => void;
  onVerTodas: () => void;
}

export const SecaoNoticiasHome: React.FC<SecaoNoticiasHomeProps> = ({
  estadoNoticias,
  comercios = [],
  atualizandoNoticias = false,
  filtroTexto,
  filtroCategoria,
  onSelecionarCategoria,
  onLimparFiltroCategoria,
  onVerTodas,
}) => {
  const [noticiaAberta, setNoticiaAberta] = useState<NoticiaRealItem | null>(null);
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});
  const [indiceSlide, setIndiceSlide] = useState(0);
  const pausadoAteRef = useRef(0);
  const toqueInicioXRef = useRef<number | null>(null);
  const moveuArrastoRef = useRef(false);

  const fotosEmpresas = useMemo(() => {
    const s = new Set<string>();
    for (const c of comercios) {
      if (c.foto?.trim()) s.add(c.foto.trim());
      if (c.videoRubi?.posterUrl?.trim()) s.add(c.videoRubi.posterUrl.trim());
      if (c.videoRubi?.logoFoto?.trim()) s.add(c.videoRubi.logoFoto.trim());
    }
    return s;
  }, [comercios]);

  const noticias = useMemo(() => estadoNoticias?.noticias || [], [estadoNoticias?.noticias]);

  const fotosRepetidas = useMemo(
    () => coletarUrlsFotoRepetidas(noticias),
    [noticias]
  );

  const filtradas = useMemo(() => {
    const termo = filtroTexto.trim().toLowerCase();
    const ordenadas = ordenarNoticiasPorRelevanciaEData(noticias);
    return ordenadas.filter((item) => {
      if (filtroCategoria && item.categoria !== filtroCategoria) return false;
      if (!termo) return true;
      return (
        item.titulo.toLowerCase().includes(termo) ||
        item.resumo.toLowerCase().includes(termo) ||
        item.categoria.toLowerCase().includes(termo) ||
        item.fonteNome.toLowerCase().includes(termo)
      );
    });
  }, [noticias, filtroTexto, filtroCategoria]);

  const visiveis = filtradas.slice(0, 8);
  const totalSlides = visiveis.length;
  const indiceSeguro = totalSlides > 0 ? indiceSlide % totalSlides : 0;

  useEffect(() => {
    setIndiceSlide(0);
  }, [filtroTexto, filtroCategoria, totalSlides]);

  const pausarPor10Segundos = useCallback(() => {
    pausadoAteRef.current = Date.now() + 10000;
  }, []);

  useEffect(() => {
    if (totalSlides <= 1 || noticiaAberta) return;
    const timer = window.setInterval(() => {
      if (Date.now() < pausadoAteRef.current) return;
      setIndiceSlide((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [totalSlides, noticiaAberta]);

  const anteriorNoticia = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    pausarPor10Segundos();
    if (totalSlides <= 1) return;
    setIndiceSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const proximaNoticia = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    pausarPor10Segundos();
    if (totalSlides <= 1) return;
    setIndiceSlide((prev) => (prev + 1) % totalSlides);
  };

  return (
    <section
      id="secao-noticias-home"
      aria-label="Notícias de Indaiatuba"
      className="w-full space-y-3.5 scroll-mt-24"
    >
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[11px] font-extrabold tracking-widest text-amber-700 uppercase">
              Indaiatuba e região
            </p>
            {estadoNoticias?.atualizadoHora && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 tabular-nums">
                <Clock className="w-3 h-3 shrink-0" />
                <span>Atualizado às {estadoNoticias.atualizadoHora}</span>
              </span>
            )}
            {atualizandoNoticias && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A386B]">
                <RefreshCw className="w-3 h-3 animate-spin shrink-0" />
                <span>Atualizando...</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-x-2.5 gap-y-1 mt-0.5 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-none">
              Notícias
            </h2>
            <ClimaIndaiatubaCompacto tema="claro" />
          </div>
        </div>

        <button
          type="button"
          onClick={onVerTodas}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1A386B] hover:bg-[#12284F] text-white text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0 transition-colors whitespace-nowrap"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Filtros reais por categoria direto na Home */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={onLimparFiltroCategoria}
          className={`min-h-[34px] px-3 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
            !filtroCategoria
              ? 'bg-[#1A386B] border-[#1A386B] text-white shadow-xs'
              : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
          }`}
        >
          Todas
        </button>
        {CATEGORIAS_NOTICIAS_REAIS.map((cat) => {
          const ativo = filtroCategoria === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                if (ativo) {
                  onLimparFiltroCategoria();
                } else if (onSelecionarCategoria) {
                  onSelecionarCategoria(cat);
                }
              }}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                ativo
                  ? 'bg-[#1A386B] border-[#1A386B] text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {visiveis.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 text-center space-y-2.5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#1A386B] mx-auto flex items-center justify-center">
            <Newspaper className="w-6 h-6" />
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-950">
            {atualizandoNoticias
              ? 'Buscando notícias reais de Indaiatuba...'
              : filtroCategoria || filtroTexto.trim()
                ? 'Nenhuma notícia encontrada para esse filtro.'
                : 'Nenhuma notícia real carregada ainda.'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            As notícias são buscadas automaticamente de fontes oficiais e jornais locais de Indaiatuba a cada 15 minutos.
          </p>
          {(filtroCategoria || filtroTexto.trim()) && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onLimparFiltroCategoria}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div
            className="relative overflow-hidden rounded-2xl shadow-md border border-slate-200 bg-white touch-pan-y"
            onTouchStart={(e) => {
              pausarPor10Segundos();
              moveuArrastoRef.current = false;
              toqueInicioXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchMove={(e) => {
              if (toqueInicioXRef.current !== null && e.touches[0]) {
                if (Math.abs(e.touches[0].clientX - toqueInicioXRef.current) > 10) {
                  moveuArrastoRef.current = true;
                }
              }
            }}
            onTouchEnd={(e) => {
              pausarPor10Segundos();
              if (toqueInicioXRef.current === null) return;
              const fimX = e.changedTouches[0]?.clientX ?? toqueInicioXRef.current;
              const dx = fimX - toqueInicioXRef.current;
              toqueInicioXRef.current = null;
              if (totalSlides > 1 && Math.abs(dx) >= 40) {
                moveuArrastoRef.current = true;
                if (dx < 0) {
                  setIndiceSlide((prev) => (prev + 1) % totalSlides);
                } else {
                  setIndiceSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
                }
              }
            }}
          >
            <div
              className="flex w-full transition-transform duration-500 ease-out will-change-transform"
              style={{ transform: `translate3d(-${indiceSeguro * 100}%, 0, 0)` }}
            >
              {visiveis.map((item) => {
                const estilo =
                  ESTILO_NOTICIA_CATEGORIA[item.categoria] || ESTILO_NOTICIA_CATEGORIA.Cidade;
                const mostrarFoto =
                  ehFotoPropriaNoticiaSeguro(item.fotoUrl, fotosEmpresas, fotosRepetidas) &&
                  !fotosComErro[item.id];
                const etiquetaLocal = obterEtiquetaLocalNoticia(item);

                return (
                  <article
                    key={item.id}
                    className="w-full shrink-0 bg-white flex flex-col sm:flex-row"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (moveuArrastoRef.current) {
                          moveuArrastoRef.current = false;
                          return;
                        }
                        setNoticiaAberta(item);
                      }}
                      className="text-left flex flex-col sm:flex-row w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A386B] focus-visible:ring-inset"
                    >
                      <div className="relative aspect-[16/9] sm:aspect-auto sm:w-[46%] sm:min-h-[270px] overflow-hidden shrink-0 bg-slate-900">
                        {mostrarFoto ? (
                          <img
                            src={item.fotoUrl}
                            alt={item.titulo}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            onLoad={(e) => {
                              if (
                                e.currentTarget.naturalWidth < 40 ||
                                e.currentTarget.naturalHeight < 40
                              ) {
                                setFotosComErro((prev) => ({ ...prev, [item.id]: true }));
                              }
                            }}
                            onError={() =>
                              setFotosComErro((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <CapaPadraoNoticia
                            categoria={item.categoria}
                            fonteNome={item.fonteNome}
                          />
                        )}
                        {item.fixadaUrgente && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black uppercase shadow-sm">
                            <Pin className="w-3 h-3 shrink-0" />
                            <span>Urgente</span>
                          </span>
                        )}
                        {!item.fixadaUrgente && etiquetaLocal && (
                          <span
                            className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase shadow-sm ${
                              etiquetaLocal === 'Indaiatuba'
                                ? 'bg-[#0B3D24]/90 text-[#FACC15] border border-[#FACC15]/50'
                                : 'bg-slate-900/85 text-white border border-white/25'
                            }`}
                          >
                            {etiquetaLocal}
                          </span>
                        )}
                      </div>

                      <div className="p-4 sm:p-6 flex flex-col flex-1 justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-black uppercase tracking-wide ${estilo.texto}`}
                            >
                              <span
                                className={`w-2 h-2 rounded-xs shrink-0 ${estilo.ponto}`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.categoria}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-500 truncate">
                              {item.fonteNome}
                            </span>
                          </div>
                          <h3 className="text-lg sm:text-2xl font-black text-slate-950 leading-snug line-clamp-3">
                            {item.titulo}
                          </h3>
                          {item.resumo && (
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                              {item.resumo}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 tabular-nums truncate">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.dataHoraFormatada}</span>
                          </span>
                          <span className="text-xs font-black text-[#1A386B] shrink-0 inline-flex items-center gap-1">
                            <span>Ler notícia</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>

            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={anteriorNoticia}
                  aria-label="Notícia anterior"
                  className="absolute left-2.5 top-[27%] sm:top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-[#1A386B] border border-slate-200 shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={proximaNoticia}
                  aria-label="Próxima notícia"
                  className="absolute right-2.5 top-[27%] sm:top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-[#1A386B] border border-slate-200 shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {totalSlides > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              {visiveis.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  aria-label={`Ir para notícia ${idx + 1}: ${it.titulo}`}
                  onClick={() => {
                    pausarPor10Segundos();
                    setIndiceSlide(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    idx === indiceSeguro
                      ? 'w-6 bg-[#1A386B]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {noticiaAberta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-noticia-aberta"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl overflow-hidden pb-6 sm:pb-0">
            <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
              {ehFotoPropriaNoticiaSeguro(
                noticiaAberta.fotoUrl,
                fotosEmpresas,
                fotosRepetidas
              ) && !fotosComErro[noticiaAberta.id] ? (
                <img
                  src={noticiaAberta.fotoUrl}
                  alt={noticiaAberta.titulo}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onLoad={(e) => {
                    if (
                      e.currentTarget.naturalWidth < 40 ||
                      e.currentTarget.naturalHeight < 40
                    ) {
                      setFotosComErro((prev) => ({ ...prev, [noticiaAberta.id]: true }));
                    }
                  }}
                  onError={() =>
                    setFotosComErro((prev) => ({ ...prev, [noticiaAberta.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <CapaPadraoNoticia
                  categoria={noticiaAberta.categoria}
                  fonteNome={noticiaAberta.fonteNome}
                />
              )}
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {noticiaAberta.fixadaUrgente && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-black uppercase">
                        <Pin className="w-3 h-3" />
                        <span>Urgente</span>
                      </span>
                    )}
                    <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                      {noticiaAberta.categoria}
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      {noticiaAberta.fonteNome}
                    </span>
                  </div>
                  <h3
                    id="titulo-noticia-aberta"
                    className="text-xl font-black text-slate-950 leading-snug"
                  >
                    {noticiaAberta.titulo}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    {noticiaAberta.dataHoraFormatada}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNoticiaAberta(null)}
                  aria-label="Fechar notícia"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {noticiaAberta.resumo && (
                <p className="text-base text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {noticiaAberta.resumo}
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <a
                  href={noticiaAberta.linkOriginal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#1A386B] hover:bg-[#12284F] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2"
                >
                  <span>Ler na fonte</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => setNoticiaAberta(null)}
                  className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

interface CarrosselComerciosHomeProps {
  titulo: string;
  subtitulo: string;
  itens: Comercio[];
  tipo: 'empresas' | 'servicos';
  velocidadePxSeg?: number;
  onVerComercio: (comercio: Comercio) => void;
  onVerTodos: () => void;
  onAnunciar?: () => void;
}

const CONVITES_EMPRESA_CARROSSEL = [
  {
    id: 'convite-emp-1',
    selo: 'Planos Ouro e Rubi',
    titulo: 'Seu comércio aqui - Anuncie no Portal',
    descricao: 'Destaque sua loja para toda Indaiatuba com contato direto no seu WhatsApp.',
  },
  {
    id: 'convite-emp-2',
    selo: 'Destaque Local',
    titulo: 'Seu comércio aqui - Anuncie no Portal',
    descricao: 'Apareça primeiro no Guia Comercial e nas buscas do Portal.',
  },
  {
    id: 'convite-emp-3',
    selo: 'Ouro & Rubi',
    titulo: 'Seu comércio aqui - Anuncie no Portal',
    descricao: 'Sem comissão sobre suas vendas. Divulgação real para clientes da cidade.',
  },
];

export const CarrosselComerciosHome: React.FC<CarrosselComerciosHomeProps> = ({
  titulo,
  subtitulo,
  itens,
  tipo,
  velocidadePxSeg = 34,
  onVerComercio,
  onVerTodos,
  onAnunciar,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const pausadoAteRef = useRef(0);
  const interagindoRef = useRef(false);
  const arrastandoMouseRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);
  const moveuRef = useRef(false);
  const [errosFoto, setErrosFoto] = useState<Record<string, boolean>>({});
  const [errosVideo, setErrosVideo] = useState<Record<string, boolean>>({});

  const itensUnicos = useMemo(() => {
    const mapa = new Map<string, Comercio>();
    const obterChaves = (c: Comercio): string[] => {
      const chaves: string[] = [];
      if (c.id) chaves.push(`id:${c.id}`);
      const dig = (c.whatsapp || '').replace(/\D/g, '');
      if (dig.length >= 8) chaves.push(`w:${dig.length > 11 && dig.startsWith('55') ? dig.slice(2) : dig}`);
      const nomeL = (c.nome || '').trim().toLowerCase();
      if (nomeL) chaves.push(`n:${nomeL}`);
      return chaves;
    };
    const indiceChave = new Map<string, string>();
    for (const c of itens) {
      if (!c) continue;
      const chaves = obterChaves(c);
      let chaveExistente: string | undefined;
      for (const ch of chaves) {
        if (indiceChave.has(ch)) {
          chaveExistente = indiceChave.get(ch);
          break;
        }
      }
      if (chaveExistente && mapa.has(chaveExistente)) {
        const atual = mapa.get(chaveExistente)!;
        const tsAtual = Date.parse(atual.criadoEm || '') || 0;
        const tsNovo = Date.parse(c.criadoEm || '') || 0;
        const maisRecente = tsNovo >= tsAtual ? c : atual;
        const outro = tsNovo >= tsAtual ? atual : c;
        const vidA = maisRecente.videoRubi && !maisRecente.videoRubi.videoInvalido ? maisRecente.videoRubi : undefined;
        const vidB = outro.videoRubi && !outro.videoRubi.videoInvalido ? outro.videoRubi : undefined;
        const tsVidA = Date.parse(vidA?.publicadoEm || vidA?.criadoEm || '') || 0;
        const tsVidB = Date.parse(vidB?.publicadoEm || vidB?.criadoEm || '') || 0;
        const vidFinal =
          vidA && vidB ? (tsVidA >= tsVidB ? vidA : vidB) : vidA || vidB || null;
        mapa.set(chaveExistente, {
          ...outro,
          ...maisRecente,
          foto: maisRecente.foto || outro.foto,
          videoRubi: vidFinal,
          planoDestaque:
            maisRecente.planoDestaque === 'rubi' || outro.planoDestaque === 'rubi'
              ? 'rubi'
              : maisRecente.planoDestaque || outro.planoDestaque,
        });
        for (const ch of chaves) indiceChave.set(ch, chaveExistente);
      } else {
        const chavePrincipal = c.id || chaves[0] || `idx:${mapa.size}`;
        mapa.set(chavePrincipal, c);
        for (const ch of chaves) indiceChave.set(ch, chavePrincipal);
      }
    }
    return Array.from(mapa.values());
  }, [itens]);

  const usandoConvites = itensUnicos.length === 0;
  const ativarLoop = !usandoConvites && itensUnicos.length >= 4;

  const itensLoop = useMemo(() => {
    if (itensUnicos.length === 0) return [];
    if (itensUnicos.length < 4) return itensUnicos;
    return [...itensUnicos, ...itensUnicos, ...itensUnicos];
  }, [itensUnicos]);

  const convitesLoop = useMemo(
    () => [
      ...CONVITES_EMPRESA_CARROSSEL,
      ...CONVITES_EMPRESA_CARROSSEL,
      ...CONVITES_EMPRESA_CARROSSEL,
    ],
    []
  );

  const pausarAteSoltar = useCallback(() => {
    interagindoRef.current = true;
    pausadoAteRef.current = Date.now() + 5000;
  }, []);

  const liberarComEspera = useCallback(() => {
    interagindoRef.current = false;
    pausadoAteRef.current = Date.now() + 5000;
    if (containerRef.current) {
      posRef.current = containerRef.current.scrollLeft;
    }
  }, []);

  // Movimento contínuo suave para a esquerda sem pulo ao voltar ao início
  useEffect(() => {
    if (!usandoConvites && !ativarLoop) {
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
        posRef.current = 0;
      }
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frameId = 0;
    let ultimoTempo = performance.now();
    let rolandoPagina = false;
    let timerRolagem = 0;

    const aoRolarPagina = () => {
      rolandoPagina = true;
      window.clearTimeout(timerRolagem);
      timerRolagem = window.setTimeout(() => {
        rolandoPagina = false;
      }, 200);
    };

    window.addEventListener('scroll', aoRolarPagina, { passive: true });

    const animar = (agora: number) => {
      const dt = Math.min(64, agora - ultimoTempo);
      ultimoTempo = agora;
      const el = containerRef.current;
      const podeMover =
        el &&
        !interagindoRef.current &&
        !arrastandoMouseRef.current &&
        !rolandoPagina &&
        Date.now() >= pausadoAteRef.current;

      if (podeMover && el) {
        const bloco = el.scrollWidth / 3;
        if (bloco > 0) {
          if (Math.abs(el.scrollLeft - posRef.current) > 3) {
            posRef.current = el.scrollLeft;
          }
          posRef.current += (dt * velocidadePxSeg) / 1000;
          if (posRef.current >= bloco) {
            posRef.current -= bloco;
          }
          el.scrollLeft = posRef.current;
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
  }, [usandoConvites, ativarLoop, itensLoop.length, velocidadePxSeg]);

  const isServico = tipo === 'servicos';

  return (
    <section
      aria-label={titulo}
      className="w-full space-y-3"
    >
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[11px] font-extrabold tracking-widest uppercase ${
              isServico ? 'text-[#123366]' : 'text-emerald-700'
            }`}
          >
            {subtitulo}
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight">
            {titulo}
          </h2>
        </div>

        <button
          type="button"
          onClick={onVerTodos}
          className="text-sm font-extrabold text-[#1A386B] hover:text-[#0F254A] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap py-1"
        >
          <span>Ver todos</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      <div
        ref={containerRef}
        onTouchStart={() => {
          pausarAteSoltar();
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onTouchEnd={liberarComEspera}
        onTouchCancel={liberarComEspera}
        onMouseEnter={pausarAteSoltar}
        onMouseLeave={() => {
          arrastandoMouseRef.current = false;
          liberarComEspera();
        }}
        onMouseDown={(e) => {
          const el = containerRef.current;
          if (!el) return;
          pausarAteSoltar();
          arrastandoMouseRef.current = true;
          moveuRef.current = false;
          inicioXRef.current = e.pageX;
          scrollInicialRef.current = el.scrollLeft;
        }}
        onMouseMove={(e) => {
          const el = containerRef.current;
          if (!arrastandoMouseRef.current || !el) return;
          const delta = e.pageX - inicioXRef.current;
          if (Math.abs(delta) > 5) moveuRef.current = true;
          el.scrollLeft = scrollInicialRef.current - delta;
          posRef.current = el.scrollLeft;
        }}
        onMouseUp={() => {
          arrastandoMouseRef.current = false;
          liberarComEspera();
        }}
        className="flex items-stretch gap-3 overflow-x-auto no-scrollbar touch-auto select-none cursor-grab active:cursor-grabbing -mx-3 px-3 sm:mx-0 sm:px-0 pb-1"
      >
        {usandoConvites
          ? convitesLoop.map((convite, idx) => (
              <article
                key={`${convite.id}-${idx}`}
                className="w-[74vw] max-w-[290px] sm:w-[270px] shrink-0 rounded-2xl bg-white border border-dashed border-amber-400/90 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] w-full bg-gradient-to-br from-[#0F2D5C] via-[#163B75] to-emerald-800 flex flex-col items-center justify-center gap-2 text-amber-300 px-4 text-center shrink-0">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
                    <Megaphone className="w-6 h-6 text-amber-300" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-white/95">
                    {convite.selo}
                  </span>
                </div>

                <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-black text-slate-950 leading-snug">
                      {convite.titulo}
                    </h3>
                    <p className="text-xs font-medium text-slate-600 leading-relaxed line-clamp-2">
                      {convite.descricao}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (moveuRef.current) {
                        moveuRef.current = false;
                        return;
                      }
                      pausarAteSoltar();
                      (onAnunciar || onVerTodos)();
                    }}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Anunciar no Portal
                  </button>
                </div>
              </article>
            ))
          : itensLoop.map((item, idx) => {
          const chaveErro = `${tipo}-${item.id}`;
          const temFoto = Boolean(item.foto) && !errosFoto[chaveErro];
          const ehUrlVideoTemporaria = (u: string) =>
            !u ||
            u.toLowerCase().startsWith('blob:') ||
            u.toLowerCase().includes('/api/planos/video-rubi/');
          const urlStreamLimpa = (item.videoRubi?.streamUrl || '').trim();
          const urlVideoLimpa = (item.videoRubi?.videoUrl || '').trim();
          const srcVideoCapa =
            !isServico && item.videoRubi && !item.videoRubi.videoInvalido
              ? !ehUrlVideoTemporaria(urlStreamLimpa)
                ? urlStreamLimpa
                : !ehUrlVideoTemporaria(urlVideoLimpa)
                  ? urlVideoLimpa
                  : ''
              : '';
          const temVideoCapa = Boolean(srcVideoCapa) && !errosVideo[chaveErro];
          const posterVideo =
            (item.videoRubi?.posterUrl &&
            !item.videoRubi.posterUrl.toLowerCase().startsWith('blob:')
              ? item.videoRubi.posterUrl
              : '') || (temFoto ? item.foto : '');

          return (
            <article
              key={`${tipo}-${item.id}-${idx}`}
              className="w-[74vw] max-w-[290px] sm:w-[270px] shrink-0 rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden shrink-0">
                {temVideoCapa ? (
                  <>
                    {posterVideo ? (
                      <img
                        src={posterVideo}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-rose-950/70 to-emerald-950 pointer-events-none" />
                    )}
                    <video
                      key={`${item.videoRubi?.id || srcVideoCapa}-${idx}`}
                      src={srcVideoCapa}
                      poster={posterVideo || undefined}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      disablePictureInPicture
                      ref={(el) => {
                        if (!el) return;
                        el.muted = true;
                        el.defaultMuted = true;
                        if (el.paused) {
                          const p = el.play();
                          if (p && typeof p.catch === 'function') p.catch(() => {});
                        }
                      }}
                      onError={() =>
                        setErrosVideo((prev) => ({ ...prev, [chaveErro]: true }))
                      }
                      className="relative z-10 w-full h-full object-cover pointer-events-none"
                    />
                    <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-md bg-black/65 text-white/95 text-[10px] font-bold inline-flex items-center gap-1 pointer-events-none">
                      <VolumeX className="w-3 h-3 text-rose-300 shrink-0" />
                      <span>Sem som</span>
                    </span>
                  </>
                ) : temFoto ? (
                  <>
                    <img
                      src={item.foto}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
                    />
                    <img
                      src={item.foto}
                      alt={item.nome}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setErrosFoto((prev) => ({ ...prev, [chaveErro]: true }))
                      }
                      className="relative z-10 w-full h-full object-contain"
                    />
                  </>
                ) : (
                  <div
                    className={`w-full h-full flex items-center justify-center ${
                      isServico
                        ? 'bg-gradient-to-br from-[#123366] to-[#1D4E89] text-amber-200'
                        : 'bg-gradient-to-br from-emerald-800 to-teal-700 text-amber-200'
                    }`}
                  >
                    {isServico ? (
                      <Wrench className="w-10 h-10" />
                    ) : (
                      <Store className="w-10 h-10" />
                    )}
                  </div>
                )}
                {(item.planoDestaque === 'ouro' || item.planoDestaque === 'rubi') && (
                  <span
                    className={`absolute top-2 left-2 z-20 px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 shadow-sm ${
                      item.planoDestaque === 'rubi'
                        ? 'bg-rose-700 text-white'
                        : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {item.planoDestaque === 'rubi' ? (
                      <Gem className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{item.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}</span>
                  </span>
                )}
              </div>

              <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p
                    className={`text-[11px] font-extrabold uppercase tracking-wide truncate ${
                      isServico ? 'text-[#123366]' : 'text-emerald-700'
                    }`}
                  >
                    {item.categoria}
                  </p>
                  <h3 className="text-base font-black text-slate-950 leading-snug truncate">
                    {item.nome}
                  </h3>
                  {item.anuncioTitulo && (
                    <p className="text-xs font-semibold text-slate-600 line-clamp-1">
                      {item.anuncioTitulo}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (moveuRef.current) {
                      moveuRef.current = false;
                      return;
                    }
                    pausarAteSoltar();
                    onVerComercio(item);
                  }}
                  className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-white text-sm font-black shadow-xs cursor-pointer transition-colors whitespace-nowrap ${
                    isServico
                      ? 'bg-[#123366] hover:bg-[#0B234A]'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  Ver
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

interface SecaoVideosRubiFeedHomeProps {
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoVideosRubiFeedHome: React.FC<SecaoVideosRubiFeedHomeProps> = ({
  comercios,
  onVerComercio,
}) => {
  const comerciosComVideo = useMemo(() => {
    return comercios
      .filter((c) => {
        const v = c.videoRubi;
        if (!v || v.videoInvalido) return false;
        const u = (v.streamUrl || v.videoUrl || '').trim();
        if (
          !u ||
          u.toLowerCase().startsWith('blob:') ||
          u.toLowerCase().includes('/api/planos/video-rubi/')
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ta =
          Date.parse(a.videoRubi?.publicadoEm || a.videoRubi?.criadoEm || '') || 0;
        const tb =
          Date.parse(b.videoRubi?.publicadoEm || b.videoRubi?.criadoEm || '') || 0;
        return tb - ta;
      });
  }, [comercios]);

  if (comerciosComVideo.length === 0) return null;

  return (
    <div className="w-full space-y-4 my-2">
      {comerciosComVideo.map((comercio) => {
        const video = comercio.videoRubi!;
        const srcVideo = (video.streamUrl || video.videoUrl || '').trim();
        const [mudo, setMudo] = useState(true);
        const [pausado, setPausado] = useState(false);
        const videoRef = useRef<HTMLVideoElement | null>(null);

        return (
          <div
            key={comercio.id || comercio.nome}
            className="w-full max-w-lg mx-auto rounded-3xl bg-slate-950 border border-rose-500/60 shadow-xl overflow-hidden relative group"
          >
            {/* Top Bar Overlays */}
            <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
              <span className="px-3 py-1 rounded-xl bg-rose-700/90 backdrop-blur-md text-white text-xs font-black shadow-md inline-flex items-center gap-1.5 pointer-events-auto">
                <Gem className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Plano Rubi</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const proximo = !mudo;
                  setMudo(proximo);
                  const el = videoRef.current;
                  if (el) {
                    el.muted = proximo;
                    if (!proximo) el.volume = 1;
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md text-white text-xs font-bold shadow-md inline-flex items-center gap-1.5 cursor-pointer pointer-events-auto transition-colors"
              >
                {mudo ? (
                  <>
                    <VolumeX className="w-4 h-4 text-rose-300 shrink-0" />
                    <span>Sem som</span>
                  </>
                ) : (
                  <>
                    <Gem className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Som ligado</span>
                  </>
                )}
              </button>
            </div>

            {/* Video Container (9:16 vertical ratio) */}
            <div
              className="relative aspect-[9/16] w-full bg-black flex items-center justify-center cursor-pointer"
              onClick={() => {
                const el = videoRef.current;
                if (!el) return;
                if (el.paused) {
                  el.play().catch(() => {});
                  setPausado(false);
                } else {
                  el.pause();
                  setPausado(true);
                }
              }}
            >
              <video
                ref={videoRef}
                src={srcVideo}
                poster={video.posterUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              />

              {pausado && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-black text-xl">
                    ▶
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Bar Overlays - Company Name Button */}
            <div className="absolute bottom-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onVerComercio(comercio);
                }}
                className="px-4 py-2 rounded-xl bg-black/80 hover:bg-black text-white text-xs sm:text-sm font-black shadow-lg backdrop-blur-md inline-flex items-center gap-2 cursor-pointer pointer-events-auto border border-white/20 transition-all hover:scale-105 active:scale-95"
              >
                <Store className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-[300px]">{comercio.nome}</span>
                <span className="text-[10px] text-amber-300 font-extrabold uppercase bg-rose-900/60 px-1.5 py-0.5 rounded">
                  Ver página
                </span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface SecaoEmpresasListagemHomeProps {
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onVerTodas: () => void;
  onAnunciar: () => void;
}

export const SecaoEmpresasListagemHome: React.FC<SecaoEmpresasListagemHomeProps> = ({
  comercios,
  onVerComercio,
  onVerTodas,
  onAnunciar,
}) => {
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});

  const ordenadas = useMemo(() => {
    const peso = (c: Comercio) =>
      c.planoDestaque === 'rubi' ? 3 : c.planoDestaque === 'ouro' ? 2 : 1;
    return [...(comercios || [])]
      .filter((c) => !c.statusAprovacao || c.statusAprovacao === 'aprovado')
      .sort((a, b) => {
        const d = peso(b) - peso(a);
        if (d !== 0) return d;
        return (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0);
      });
  }, [comercios]);

  const visiveis = ordenadas.slice(0, 6);

  return (
    <section
      id="secao-listagem-empresas-home"
      aria-label="Listagem de Empresas"
      className="w-full space-y-3.5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase tracking-widest text-emerald-700">
            LISTAGEM
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              Outras empresas
            </h2>
            <span className="text-xs sm:text-sm font-bold text-slate-500 tabular-nums">
              Mostrando {visiveis.length} de {ordenadas.length}{' '}
              {ordenadas.length === 1 ? 'empresa' : 'empresas'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onVerTodas}
          className="min-h-[40px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0 transition-colors"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {visiveis.length === 0 ? (
        <div className="bg-white border border-dashed border-emerald-400 rounded-2xl p-6 text-center space-y-2.5 shadow-xs">
          <Store className="w-9 h-9 text-emerald-700 mx-auto" />
          <h3 className="text-base font-black text-slate-950">
            Sua empresa em destaque no INDAIÁ NEWS
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Cadastre seu comércio de Indaiatuba para aparecer nesta listagem com atendimento direto no WhatsApp.
          </p>
          <button
            type="button"
            onClick={onAnunciar}
            className="min-h-[42px] px-5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm font-black cursor-pointer"
          >
            Anunciar minha empresa
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visiveis.map((c) => {
            const ehDestaque = c.planoDestaque === 'rubi' || c.planoDestaque === 'ouro';
            const temFoto = Boolean(c.foto) && !fotosComErro[c.id];
            const whatsDig = (c.whatsapp || '').replace(/\D/g, '');

            return (
              <article
                key={c.id}
                onClick={() => onVerComercio(c)}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col cursor-pointer group"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden shrink-0">
                  {temFoto ? (
                    <>
                      <img
                        src={c.foto}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
                      />
                      <img
                        src={c.foto}
                        alt={c.nome}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFotosComErro((prev) => ({ ...prev, [c.id]: true }))
                        }
                        className="relative z-10 w-full h-full object-contain group-hover:scale-[1.02] transition-transform"
                      />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B3D24] to-emerald-800 flex items-center justify-center text-amber-300">
                      <Store className="w-10 h-10" />
                    </div>
                  )}

                  {ehDestaque && (
                    <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-lg bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 shadow-md">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>DESTAQUE</span>
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1 min-w-0">
                    <span className="inline-block text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 truncate max-w-full">
                      {c.categoria}
                    </span>
                    <h3 className="text-base font-black text-slate-950 leading-snug truncate">
                      {c.nome}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1 truncate max-w-full">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {c.bairro ? `${c.bairro} · Indaiatuba` : 'Indaiatuba'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {whatsDig.length >= 8 && (
                      <a
                        href={formatarWhatsappLink(
                          c.whatsapp,
                          `Olá! Vi ${c.nome} no INDAIÁ NEWS — Portal de Indaiatuba.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 min-h-[38px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    <span className="min-h-[38px] px-3 rounded-xl bg-slate-100 group-hover:bg-slate-200 text-slate-900 text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                      Ver empresa
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};


