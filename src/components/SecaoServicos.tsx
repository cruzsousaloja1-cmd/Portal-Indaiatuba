import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Film,
  MapPin,
  MessageCircle,
  Search,
  Share2,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  CATEGORIAS_SERVICO,
  formatarWhatsappLink,
  montarLinkIndicacaoPublico,
  type ServicoAutonomo,
} from '../types';
import { BarraVoltar } from './SecoesInternas';
import {
  CamposCodigosIndicacaoRep,
  limparCodigoIndicacaoOuRep,
  validarCodigosManualmenteAntesDeEnviar,
} from './CamposCodigosIndicacaoRep';
import {
  AvatarProfissional,
  EditorFotoProfissional,
  EditorMidiaServico,
  normalizarFotosServicoCliente,
} from './ServicoMidiaEditor';

export const MENSAGEM_WHATSAPP_SERVICO =
  'Olá, vi seu serviço no INDAIÁ NEWS — Portal de Indaiatuba';

function abrirWhatsappServico(servico: ServicoAutonomo) {
  // Conta cada clique no Supabase sem cobrar nada e sem bloquear o botão
  void fetch(`/api/servicos/${encodeURIComponent(servico.id)}/contato-whatsapp`, {
    method: 'POST',
    keepalive: true,
  }).catch(() => {
    // não bloqueia o contato se a rede oscilar
  });

  const url = formatarWhatsappLink(servico.whatsapp, MENSAGEM_WHATSAPP_SERVICO);
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function ehDestaque(servico: ServicoAutonomo): boolean {
  return servico.planoDestaque === 'ouro' || servico.planoDestaque === 'rubi';
}

function rotuloDestaque(servico: ServicoAutonomo): string {
  if (servico.planoDestaque === 'rubi') return 'Destaque Rubi';
  if (servico.planoDestaque === 'ouro') return 'Destaque Ouro';
  return 'Destaque';
}

export function ordenarServicosPublicos(lista: ServicoAutonomo[]): ServicoAutonomo[] {
  return [...lista].sort((a, b) => {
    const da = ehDestaque(a) ? 0 : 1;
    const db = ehDestaque(b) ? 0 : 1;
    if (da !== db) return da - db;
    if (a.planoDestaque === 'rubi' && b.planoDestaque === 'ouro') return -1;
    if (a.planoDestaque === 'ouro' && b.planoDestaque === 'rubi') return 1;
    return (Date.parse(a.criadoEm) || 0) - (Date.parse(b.criadoEm) || 0);
  });
}

interface ModalPerfilServicoProps {
  servico: ServicoAutonomo;
  onFechar: () => void;
}

const ModalPerfilServico: React.FC<ModalPerfilServicoProps> = ({
  servico,
  onFechar,
}) => {
  const fotos = useMemo(() => normalizarFotosServicoCliente(servico), [servico]);
  const [indiceFoto, setIndiceFoto] = useState(0);
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);
  const destaque = ehDestaque(servico);

  const indiceSeguro = fotos.length > 0 ? Math.min(indiceFoto, fotos.length - 1) : 0;
  const fotoAtual = fotos[indiceSeguro];

  const irAnterior = useCallback(() => {
    if (fotos.length <= 1) return;
    setIndiceFoto((prev) => (prev - 1 + fotos.length) % fotos.length);
  }, [fotos.length]);

  const irProxima = useCallback(() => {
    if (fotos.length <= 1) return;
    setIndiceFoto((prev) => (prev + 1) % fotos.length);
  }, [fotos.length]);

  useEffect(() => {
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
      if (e.key === 'ArrowLeft') irAnterior();
      if (e.key === 'ArrowRight') irProxima();
    };
    window.addEventListener('keydown', aoTecla);
    return () => window.removeEventListener('keydown', aoTecla);
  }, [onFechar, irAnterior, irProxima]);

  const aoTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const aoTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || fotos.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (delta > 45) irAnterior();
    else if (delta < -45) irProxima();
  };

  const conteudo = (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Perfil de ${servico.nome}`}
    >
      <div className="w-full max-w-2xl max-h-[92vh] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Cabeçalho */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarProfissional
              nome={servico.nome}
              foto={servico.fotoProfissional}
              tamanho="lg"
              className="ring-2 ring-slate-200"
            />
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-[#123366]">
                  {servico.profissao === 'Outro' ? 'Outros' : servico.profissao}
                </span>
                {destaque && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[11px] font-black">
                    <Crown className="w-3 h-3" />
                    <span>{rotuloDestaque(servico)}</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight truncate">
                {servico.nome}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar perfil"
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo rolável */}
        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {/* Galeria de fotos deslizando */}
          <div className="space-y-2.5">
            <div
              className="relative aspect-[4/3] w-full rounded-xl bg-slate-900 overflow-hidden select-none"
              onTouchStart={aoTouchStart}
              onTouchEnd={aoTouchEnd}
            >
              {fotoAtual && !fotosComErro[fotoAtual] ? (
                <img
                  src={fotoAtual}
                  alt={`${servico.nome} - foto ${indiceSeguro + 1}`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() =>
                    setFotosComErro((prev) => ({ ...prev, [fotoAtual]: true }))
                  }
                  className="w-full h-full object-contain bg-slate-950"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#123366] to-[#064E3B] text-amber-200 flex flex-col items-center justify-center gap-2">
                  <Wrench className="w-12 h-12" />
                  <span className="text-xs font-bold text-white/90">
                    Sem foto disponível
                  </span>
                </div>
              )}

              {fotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={irAnterior}
                    aria-label="Foto anterior"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center cursor-pointer shadow-md"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={irProxima}
                    aria-label="Próxima foto"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center cursor-pointer shadow-md"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-xs font-black tabular-nums">
                    {indiceSeguro + 1} / {fotos.length}
                  </span>
                </>
              )}
            </div>

            {fotos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {fotos.map((src, idx) => (
                  <button
                    key={`thumb-srv-${idx}-${src.slice(-12)}`}
                    type="button"
                    onClick={() => setIndiceFoto(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer transition-all ${
                      idx === indiceSeguro
                        ? 'ring-2 ring-amber-400 border border-amber-500 opacity-100'
                        : 'border border-slate-300 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Miniatura ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-[#0B3D24]"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vídeo do trabalho (play com som só ao tocar) */}
          {servico.videoUrl && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-slate-900 inline-flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-[#123366]" />
                  <span>Vídeo do trabalho</span>
                </p>
                {servico.videoDuracaoSeg && (
                  <span className="text-xs font-bold text-slate-600 tabular-nums">
                    {servico.videoDuracaoSeg}s
                  </span>
                )}
              </div>
              <div className="rounded-xl overflow-hidden bg-black border border-slate-300">
                <video
                  src={servico.videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[320px] object-contain bg-black"
                />
              </div>
              <p className="text-[11px] font-semibold text-slate-500">
                Toque no play para assistir ao vídeo com som.
              </p>
            </div>
          )}

          {/* Informações */}
          <div className="space-y-3 pt-1">
            {servico.descricao && (
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Descrição do serviço
                </p>
                <p className="text-sm sm:text-base text-slate-800 whitespace-pre-line leading-relaxed">
                  {servico.descricao}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Bairros atendidos
                </p>
                <p className="text-sm font-bold text-slate-900 inline-flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{servico.bairros}</span>
                </p>
              </div>

              {servico.precoAPartir && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                    Preço a partir de
                  </p>
                  <p className="text-base font-black text-emerald-900 tabular-nums">
                    {servico.precoAPartir}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rodapé com botão WhatsApp */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={() => abrirWhatsappServico(servico)}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>Chamar no WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(conteudo, document.body)
    : conteudo;
};

interface CardServicoPublicoProps {
  servico: ServicoAutonomo;
  className?: string;
  compacto?: boolean;
}

export const CardServicoPublico: React.FC<CardServicoPublicoProps> = ({
  servico,
  className = '',
  compacto = false,
}) => {
  const [erroFoto, setErroFoto] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  const destaque = ehDestaque(servico);
  const fotos = useMemo(() => normalizarFotosServicoCliente(servico), [servico]);
  const fotoCapa = fotos[0] || servico.foto;
  const temFoto = Boolean(fotoCapa) && !erroFoto;
  const temVideo = Boolean(servico.videoUrl);

  const abrirPerfil = () => {
    setPerfilAberto(true);
    void fetch(`/api/servicos/${encodeURIComponent(servico.id)}/visualizacao`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => undefined);
  };

  return (
    <>
      <article
        onClick={abrirPerfil}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirPerfil();
          }
        }}
        className={`rounded-2xl bg-white overflow-hidden flex flex-col justify-between cursor-pointer transition-shadow hover:shadow-md ${
          destaque
            ? 'border-2 border-amber-400 shadow-md'
            : 'border border-slate-200/90 shadow-sm'
        } ${className}`}
      >
        <div
          className={`relative ${compacto ? 'aspect-[16/10]' : 'aspect-[4/3]'} w-full bg-[#0B3D24] overflow-hidden shrink-0`}
        >
          {temFoto ? (
            <>
              <img
                src={fotoCapa}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-40 pointer-events-none"
              />
              <img
                src={fotoCapa}
                alt={`${servico.nome} - ${servico.profissao}`}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setErroFoto(true)}
                className="relative z-10 w-full h-full object-contain p-1.5"
              />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#123366] to-[#064E3B] text-amber-200 flex flex-col items-center justify-center gap-1">
              <Wrench className="w-10 h-10" />
            </div>
          )}
          {destaque && (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black shadow-sm">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>{rotuloDestaque(servico)}</span>
            </span>
          )}
          {(fotos.length > 0 || temVideo) && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
              {fotos.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-black tabular-nums shadow-xs">
                  <Camera className="w-3 h-3 shrink-0" />
                  <span>
                    {fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'}
                  </span>
                </span>
              )}
              {temVideo && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-black shadow-xs">
                  <Film className="w-3 h-3 shrink-0" />
                  <span>Vídeo</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <AvatarProfissional
                nome={servico.nome}
                foto={servico.fotoProfissional}
                tamanho="md"
                className="ring-1 ring-slate-200"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#123366] truncate">
                  {servico.profissao === 'Outro' ? 'Outros' : servico.profissao}
                </p>
                <h3 className="text-base font-black text-slate-950 leading-snug truncate">
                  {servico.nome}
                </h3>
              </div>
            </div>
            <p className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">{servico.bairros}</span>
            </p>
            {!compacto && servico.descricao && (
              <p className="text-xs sm:text-sm text-slate-700 leading-snug line-clamp-2 pt-0.5">
                {servico.descricao}
              </p>
            )}
            {servico.precoAPartir && (
              <p className="text-xs sm:text-sm font-extrabold text-emerald-700 tabular-nums pt-0.5">
                A partir de {servico.precoAPartir}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              abrirWhatsappServico(servico);
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Chamar no WhatsApp</span>
          </button>
        </div>
      </article>

      {perfilAberto && (
        <ModalPerfilServico
          servico={servico}
          onFechar={() => setPerfilAberto(false)}
        />
      )}
    </>
  );
};

interface CarrosselServicosAutonomosProps {
  servicos: ServicoAutonomo[];
  onVerTodos: () => void;
  onOferecerServico: () => void;
}

export const CarrosselServicosAutonomos: React.FC<CarrosselServicosAutonomosProps> = ({
  servicos,
  onVerTodos,
  onOferecerServico,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const pausadoAteRef = useRef(0);
  const interagindoRef = useRef(false);
  const arrastandoMouseRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);

  const ordenados = useMemo(
    () => ordenarServicosPublicos(servicos.filter((s) => s.statusAprovacao === 'aprovado')),
    [servicos]
  );

  const usandoConvites = ordenados.length === 0;

  const convitesBase = useMemo(
    () => [
      {
        id: 'convite-srv-1',
        selo: 'Grátis no Básico',
        titulo: 'Cadastre seu serviço grátis',
        descricao:
          'Sem cobrar para entrar e sem porcentagem sobre o serviço. Contato direto no seu WhatsApp.',
      },
      {
        id: 'convite-srv-2',
        selo: 'Destaque Ouro/Rubi',
        titulo: 'Cadastre seu serviço grátis',
        descricao:
          'Pedreiro, pintor, eletricista, diarista, manicure, mecânico, freteiro e muito mais.',
      },
      {
        id: 'convite-srv-3',
        selo: 'Indaiatuba',
        titulo: 'Cadastre seu serviço grátis',
        descricao:
          'Após aprovação no ADM, seu cartão aparece aqui, na página Serviços e na busca do topo.',
      },
    ],
    []
  );

  const convitesLoop = useMemo(
    () => [...convitesBase, ...convitesBase, ...convitesBase],
    [convitesBase]
  );

  const itensLoop = useMemo(() => {
    if (ordenados.length <= 1) return ordenados;
    return [...ordenados, ...ordenados, ...ordenados];
  }, [ordenados]);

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

  useEffect(() => {
    if (!usandoConvites && ordenados.length <= 1) return;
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
          posRef.current += (dt * 28) / 1000;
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
  }, [usandoConvites, ordenados.length]);

  return (
    <section aria-label="Serviços" className="w-full space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-widest uppercase text-[#123366]">
            Profissionais autônomos
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight">
            Serviços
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
          inicioXRef.current = e.pageX;
          scrollInicialRef.current = el.scrollLeft;
        }}
        onMouseMove={(e) => {
          const el = containerRef.current;
          if (!arrastandoMouseRef.current || !el) return;
          const delta = e.pageX - inicioXRef.current;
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
                className="w-[74vw] max-w-[290px] sm:w-[270px] shrink-0 rounded-2xl bg-white border border-dashed border-[#123366]/45 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] w-full bg-gradient-to-br from-[#123366] via-[#1C4989] to-sky-700 flex flex-col items-center justify-center gap-2 text-amber-200 px-4 text-center shrink-0">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
                    <Wrench className="w-6 h-6 text-amber-200" />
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
                      pausarAteSoltar();
                      onOferecerServico();
                    }}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-sm font-black shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Oferecer meu serviço
                  </button>
                </div>
              </article>
            ))
          : itensLoop.map((servico, idx) => (
              <CardServicoPublico
                key={`srv-home-${servico.id}-${idx}`}
                servico={servico}
                compacto
                className="w-[74vw] max-w-[290px] sm:w-[270px] shrink-0"
              />
            ))}
      </div>
    </section>
  );
};

interface SecaoServicosProps {
  servicos: ServicoAutonomo[];
  onVoltar: () => void;
  onOferecerServico: () => void;
  onVerPlanos: () => void;
}

export const SecaoServicos: React.FC<SecaoServicosProps> = ({
  servicos,
  onVoltar,
  onOferecerServico,
  onVerPlanos,
}) => {
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todas');

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const aprovados = ordenarServicosPublicos(
      servicos.filter((s) => s.statusAprovacao === 'aprovado')
    );
    return aprovados.filter((s) => {
      if (categoriaAtiva !== 'Todas' && s.profissao !== categoriaAtiva) {
        return false;
      }
      if (!termo) return true;
      return `${s.nome} ${s.profissao} ${s.descricao} ${s.bairros}`
        .toLowerCase()
        .includes(termo);
    });
  }, [servicos, busca, categoriaAtiva]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-4">
      <BarraVoltar
        titulo="Serviços em Indaiatuba"
        onVoltar={onVoltar}
        acaoDireita={
          <button
            type="button"
            onClick={onOferecerServico}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
          >
            Quero cadastrar meu serviço
          </button>
        }
      />

      {/* Busca */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por profissão, nome ou bairro..."
          className="w-full h-12 pl-11 pr-10 rounded-2xl bg-white border border-slate-300 text-sm sm:text-base text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#123366]"
        />
        {busca && (
          <button
            type="button"
            onClick={() => setBusca('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Categorias (20 profissões) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {['Todas', ...CATEGORIAS_SERVICO].map((cat) => {
          const ativa = categoriaAtiva === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaAtiva(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                ativa
                  ? 'bg-[#123366] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
              }`}
            >
              {cat === 'Outro' ? 'Outros' : cat}
            </button>
          );
        })}
      </div>

      {/* Regra gratuita + Destaque */}
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-black text-emerald-950">
            Cadastro de serviço GRÁTIS no plano básico
          </p>
          <p className="text-xs sm:text-sm text-emerald-900">
            Sem cobrar para entrar e sem porcentagem sobre o serviço fechado. Quem assina Plano Ouro ou Rubi aparece primeiro com selo Destaque.
          </p>
        </div>
        <button
          type="button"
          onClick={onVerPlanos}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs sm:text-sm font-black cursor-pointer shrink-0 whitespace-nowrap"
        >
          Ver Ouro e Rubi
        </button>
      </div>

      {/* Grade de Serviços */}
      {filtrados.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <Wrench className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-base font-black text-slate-900">
            Nenhum serviço encontrado para esta busca.
          </p>
          <p className="text-sm text-slate-600">
            É profissional autônomo em Indaiatuba? Cadastre seu serviço gratuitamente agora.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {(categoriaAtiva !== 'Todas' || busca.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setCategoriaAtiva('Todas');
                  setBusca('');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
            <button
              type="button"
              onClick={onOferecerServico}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
            >
              Quero cadastrar meu serviço
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtrados.map((servico) => (
            <CardServicoPublico key={servico.id} servico={servico} className="h-full" />
          ))}
        </div>
      )}
    </div>
  );
};

interface SecaoOferecerServicoProps {
  tokenUsuario: string;
  ehMonetizador?: boolean;
  nomeInicial: string;
  whatsappInicial: string;
  fotoInicial?: string;
  categoriaInicial?: string;
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  onVoltar: () => void;
  onVerPlanos: () => void;
  onEntrarConta: () => void;
  onEntrarMeuServico?: () => void;
}

export const SecaoOferecerServico: React.FC<SecaoOferecerServicoProps> = ({
  tokenUsuario,
  ehMonetizador = false,
  nomeInicial,
  whatsappInicial,
  fotoInicial,
  categoriaInicial = '',
  codigoIndicadorInicial = '',
  representanteCodigoInicial = '',
  onVoltar,
  onVerPlanos,
  onEntrarConta,
  onEntrarMeuServico,
}) => {
  // Se já for Monetizador, começa separado por padrão para não misturar saldo nem pontos
  const [semVinculoConta, setSemVinculoConta] = useState<boolean>(
    !tokenUsuario || ehMonetizador
  );
  const [nome, setNome] = useState(!tokenUsuario || ehMonetizador ? '' : nomeInicial || '');
  const categoriaInicialValida =
    categoriaInicial && (CATEGORIAS_SERVICO as readonly string[]).includes(categoriaInicial)
      ? categoriaInicial
      : CATEGORIAS_SERVICO[0];
  const [profissao, setProfissao] = useState<string>(categoriaInicialValida);
  useEffect(() => {
    if (
      categoriaInicial &&
      (CATEGORIAS_SERVICO as readonly string[]).includes(categoriaInicial)
    ) {
      setProfissao(categoriaInicial);
    }
  }, [categoriaInicial]);
  const [descricao, setDescricao] = useState('');
  const [bairros, setBairros] = useState('');
  const [whatsapp, setWhatsapp] = useState(
    !tokenUsuario || ehMonetizador ? '' : whatsappInicial || ''
  );
  const [precoAPartir, setPrecoAPartir] = useState('');
  const [fotoProfissional, setFotoProfissional] = useState<string>(
    !tokenUsuario || ehMonetizador ? '' : fotoInicial || ''
  );
  const [fotos, setFotos] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDuracaoSeg, setVideoDuracaoSeg] = useState<number | undefined>(undefined);
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const codigoIndicadorTravado = limparCodigoIndicacaoOuRep(codigoIndicadorInicial || '');
  const representanteTravado = limparCodigoIndicacaoOuRep(representanteCodigoInicial || '');
  const [codigoIndicador, setCodigoIndicador] = useState(codigoIndicadorTravado);
  const [representanteCodigo, setRepresentanteCodigo] = useState(representanteTravado);
  const [codigosInvalidos, setCodigosInvalidos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [meusServicos, setMeusServicos] = useState<ServicoAutonomo[]>([]);
  const [carregandoMeus, setCarregandoMeus] = useState(false);
  const [copiouServicoId, setCopiouServicoId] = useState('');

  useEffect(() => {
    if (codigoIndicadorTravado) setCodigoIndicador(codigoIndicadorTravado);
  }, [codigoIndicadorTravado]);

  useEffect(() => {
    if (representanteTravado) setRepresentanteCodigo(representanteTravado);
  }, [representanteTravado]);

  const carregarMeusServicos = useCallback(async () => {
    if (!tokenUsuario) return;
    setCarregandoMeus(true);
    try {
      const resp = await fetch('/api/servicos/meus', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (resp.ok) {
        const data = (await resp.json()) as { servicos?: ServicoAutonomo[] };
        if (Array.isArray(data.servicos)) setMeusServicos(data.servicos);
      }
    } finally {
      setCarregandoMeus(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregarMeusServicos();
  }, [carregarMeusServicos]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    const whatsDigitos = whatsapp.replace(/\D/g, '');
    if (nome.trim().length < 2) {
      setErro('Informe seu nome ou nome do seu serviço.');
      return;
    }
    if (descricao.trim().length < 10) {
      setErro('Descreva o que você faz com pelo menos 10 caracteres.');
      return;
    }
    if (bairros.trim().length < 3) {
      setErro('Informe os bairros que você atende em Indaiatuba.');
      return;
    }
    if (whatsDigitos.length < 10) {
      setErro('Informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (senha.length < 6) {
      setErro('Crie uma senha com pelo menos 6 caracteres para acessar seu serviço depois.');
      return;
    }
    if (senha !== confirmarSenha) {
      setErro('A confirmação de senha não confere.');
      return;
    }
    if (codigosInvalidos) {
      setErro('Código não encontrado');
      return;
    }

    setEnviando(true);
    try {
      const validacaoCodigos = await validarCodigosManualmenteAntesDeEnviar({
        codigoIndicador: codigoIndicadorTravado || codigoIndicador,
        representanteCodigo: representanteTravado || representanteCodigo,
      });
      if (!validacaoCodigos.ok) {
        setErro(validacaoCodigos.erro);
        setEnviando(false);
        return;
      }
      const usarContaAtual = Boolean(tokenUsuario && !semVinculoConta);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (usarContaAtual) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/servicos', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          nome: nome.trim(),
          profissao,
          descricao: descricao.trim(),
          bairros: bairros.trim(),
          whatsapp: whatsapp.trim(),
          precoAPartir: precoAPartir.trim() || undefined,
          fotoProfissional: fotoProfissional || undefined,
          foto: fotos[0] || undefined,
          fotos: fotos.length > 0 ? fotos : undefined,
          videoUrl: videoUrl || undefined,
          videoDuracaoSeg: videoUrl ? videoDuracaoSeg : undefined,
          senha,
          confirmarSenha,
          semVinculoConta: !usarContaAtual,
          codigoIndicador: validacaoCodigos.codigoIndicador,
          representanteCodigo: validacaoCodigos.representanteCodigo,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        servico?: ServicoAutonomo;
      };
      if (!resp.ok) {
        setErro(data.erro || 'Não foi possível enviar seu serviço agora.');
        return;
      }
      setSucesso(
        'Cadastro enviado, aguardando aprovação! Assim que o ADM aprovar, seu serviço aparecerá na lista com botão Chamar no WhatsApp. Você já pode acessar seu painel com seu WhatsApp e senha.'
      );
      setDescricao('');
      setBairros('');
      setPrecoAPartir('');
      setFotos([]);
      setVideoUrl('');
      setVideoDuracaoSeg(undefined);
      setSenha('');
      setConfirmarSenha('');
      if (!usarContaAtual) {
        setNome('');
        setWhatsapp('');
        setFotoProfissional('');
      }
      if (usarContaAtual) {
        await carregarMeusServicos();
      }
    } catch {
      setErro('Erro de conexão ao enviar fotos e vídeo. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-5">
      <BarraVoltar titulo="Cadastrar meu serviço" onVoltar={onVoltar} />

      {ehMonetizador && tokenUsuario && (
        <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 space-y-2.5">
          <p className="text-sm font-black text-[#0F2D5C]">
            Cadastro de serviço separado do Monetizador
          </p>
          <p className="text-xs sm:text-sm text-slate-700 leading-snug">
            Você continua logado no Monetizador, mas o serviço abaixo não mistura saldo nem pontos.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSemVinculoConta(true);
                setNome('');
                setWhatsapp('');
                setFotoProfissional('');
                setFotos([]);
                setVideoUrl('');
                setVideoDuracaoSeg(undefined);
              }}
              className={`min-h-[38px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
                semVinculoConta
                  ? 'bg-[#123366] text-white'
                  : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              Cadastrar com outra conta / contato
            </button>
            <button
              type="button"
              onClick={() => {
                setSemVinculoConta(false);
                setNome(nomeInicial || '');
                setWhatsapp(whatsappInicial || '');
                setFotoProfissional(fotoInicial || '');
              }}
              className={`min-h-[38px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
                !semVinculoConta
                  ? 'bg-[#123366] text-white'
                  : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              Usar meu nome e WhatsApp atuais
            </button>
            <button
              type="button"
              onClick={onEntrarConta}
              className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 text-xs sm:text-sm font-bold cursor-pointer"
            >
              Entrar com outra conta
            </button>
          </div>
        </div>
      )}

      {/* Regra de pagamento */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50 border border-emerald-300 p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-emerald-950 font-black text-base">
          <Sparkles className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>Cadastro GRÁTIS no plano básico</span>
        </div>
        <p className="text-sm text-slate-800 leading-snug">
          Não cobramos para entrar e não cobramos porcentagem sobre o serviço fechado, porque o cliente chama direto no seu WhatsApp.
          Quem assinar <strong>Plano Ouro ou Rubi</strong> aparece primeiro no carrossel, primeiro na busca e com selo <strong>Destaque</strong>.
        </p>
        <button
          type="button"
          onClick={onVerPlanos}
          className="mt-1 inline-flex items-center gap-1 text-xs sm:text-sm font-black text-[#123366] hover:underline cursor-pointer"
        >
          <span>Conhecer planos Ouro e Rubi</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Formulário */}
      <form
        onSubmit={enviar}
        className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h2 className="text-lg sm:text-xl font-black text-slate-950">
          Cadastrar serviço
        </h2>

        {/* Foto do profissional (redonda, separada das fotos do trabalho) */}
        <EditorFotoProfissional
          foto={fotoProfissional}
          onChange={setFotoProfissional}
          nome={nome}
          desabilitado={enviando}
        />

        {/* Fotos (até 4 + capa) e vídeo opcional (até 60s) */}
        <EditorMidiaServico
          fotos={fotos}
          onFotosChange={setFotos}
          videoUrl={videoUrl}
          videoDuracaoSeg={videoDuracaoSeg}
          onVideoChange={(url, dur) => {
            setVideoUrl(url);
            setVideoDuracaoSeg(dur);
          }}
          desabilitado={enviando}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-nome" className="block text-sm font-bold text-slate-800 mb-1">
              Nome *
            </label>
            <input
              id="srv-nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Carlos Silva"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
            />
          </div>

          <div>
            <label htmlFor="srv-profissao" className="block text-sm font-bold text-slate-800 mb-1">
              Profissão *
            </label>
            <select
              id="srv-profissao"
              value={profissao}
              onChange={(e) => setProfissao(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
            >
              {CATEGORIAS_SERVICO.map((p) => (
                <option key={p} value={p}>
                  {p === 'Outro' ? 'Outros' : p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="srv-descricao" className="block text-sm font-bold text-slate-800 mb-1">
            Descrição do que faz *
          </label>
          <textarea
            id="srv-descricao"
            required
            rows={3}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Conte sua experiência, serviços feitos e horários de atendimento..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
          />
        </div>

        <div>
          <label htmlFor="srv-bairros" className="block text-sm font-bold text-slate-800 mb-1">
            Bairros que atende em Indaiatuba *
          </label>
          <input
            id="srv-bairros"
            type="text"
            required
            value={bairros}
            onChange={(e) => setBairros(e.target.value)}
            placeholder="Ex: Centro, Cidade Nova, Jardim Esplanada, toda Indaiatuba"
            className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-whats" className="block text-sm font-bold text-slate-800 mb-1">
              WhatsApp *
            </label>
            <input
              id="srv-whats"
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(19) 99999-9999"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
            />
          </div>

          <div>
            <label htmlFor="srv-preco" className="block text-sm font-bold text-slate-800 mb-1">
              Preço a partir de (opcional)
            </label>
            <input
              id="srv-preco"
              type="text"
              value={precoAPartir}
              onChange={(e) => setPrecoAPartir(e.target.value)}
              placeholder="Ex: R$ 120,00"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
            />
          </div>
        </div>

        {/* Senha de acesso ao painel do profissional */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div>
            <p className="text-sm font-black text-slate-900">
              Acesso ao seu serviço (login é o WhatsApp cadastrado)
            </p>
            <p className="text-xs text-slate-600">
              Crie uma senha para entrar em Conta &gt; Sou Profissional, Meu Serviço e trocar suas fotos, vídeo e dados quando quiser.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="srv-senha" className="block text-sm font-bold text-slate-800 mb-1">
                Criar senha *
              </label>
              <input
                id="srv-senha"
                type="password"
                required
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="srv-confirmar-senha"
                className="block text-sm font-bold text-slate-800 mb-1"
              >
                Confirmar senha *
              </label>
              <input
                id="srv-confirmar-senha"
                type="password"
                required
                minLength={6}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Repita a senha"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
              />
            </div>
          </div>
        </div>

        <CamposCodigosIndicacaoRep
          codigoIndicadorInicial={codigoIndicadorTravado}
          representanteCodigoInicial={representanteTravado}
          codigoIndicador={codigoIndicador}
          representanteCodigo={representanteCodigo}
          onChangeCodigoIndicador={(v) => {
            setCodigoIndicador(v);
            if (erro === 'Código não encontrado') setErro('');
          }}
          onChangeRepresentanteCodigo={(v) => {
            setRepresentanteCodigo(v);
            if (erro === 'Código não encontrado') setErro('');
          }}
          onEstadoValidacaoChange={(st) =>
            setCodigosInvalidos(st.refInvalido || st.repInvalido)
          }
        />

        {erro && (
          <p role="alert" className="text-sm font-bold text-red-700">
            {erro}
          </p>
        )}

        {sucesso && (
          <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 space-y-3">
            <div className="text-sm font-bold flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <span>{sucesso}</span>
            </div>
            {onEntrarMeuServico && (
              <button
                type="button"
                onClick={onEntrarMeuServico}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm sm:text-base font-black cursor-pointer"
              >
                Entrar no meu serviço
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full min-h-[50px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black cursor-pointer disabled:opacity-60"
        >
          {enviando
            ? fotos.length > 0 || videoUrl
              ? 'Enviando fotos e vídeo...'
              : 'Enviando...'
            : 'Enviar serviço grátis (aguarda aprovação)'}
        </button>
      </form>

      {/* Meus serviços cadastrados (somente para quem está logado na própria conta) */}
      {Boolean(tokenUsuario) && !semVinculoConta && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-lg font-black text-slate-950">Meus Serviços Cadastrados</h3>
          {carregandoMeus ? (
            <p className="text-sm font-semibold text-slate-600">Carregando...</p>
          ) : meusServicos.length === 0 ? (
            <p className="text-sm text-slate-600">
              Você ainda não cadastrou nenhum serviço.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
              {meusServicos.map((s) => (
                <div key={s.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-black text-slate-950">{s.nome}</p>
                      <span className="text-xs font-extrabold text-[#123366]">
                        {s.profissao === 'Outro' ? 'Outros' : s.profissao}
                      </span>
                      {ehDestaque(s) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-300 text-slate-950 text-[11px] font-black">
                          <Crown className="w-3 h-3" />
                          <span>{rotuloDestaque(s)}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600">{s.bairros}</p>
                    {s.codigoIndicacao && (
                      <p className="text-xs font-bold text-slate-700">
                        Código dele:{' '}
                        <span className="font-mono font-black text-[#123366]">
                          {s.codigoIndicacao}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {s.statusAprovacao === 'aprovado' && s.codigoIndicacao && (
                      <button
                        type="button"
                        onClick={async () => {
                          const url = montarLinkIndicacaoPublico(s.codigoIndicacao);
                          try {
                            if (navigator.share) {
                              await navigator.share({
                                title: 'INDAIÁ NEWS — Portal de Indaiatuba',
                                text: `Entre no INDAIÁ NEWS — Portal de Indaiatuba com meu código ${s.codigoIndicacao}:`,
                                url,
                              });
                              return;
                            }
                          } catch {
                            // fallback para cópia
                          }
                          try {
                            await navigator.clipboard.writeText(url);
                            setCopiouServicoId(s.id);
                            window.setTimeout(() => setCopiouServicoId(''), 2200);
                          } catch {
                            // ignora
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#123366] hover:bg-[#0B234A] text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiouServicoId === s.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                        <span>{copiouServicoId === s.id ? 'Link copiado!' : 'Compartilhar'}</span>
                      </button>
                    )}
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        s.statusAprovacao === 'aprovado'
                          ? 'bg-emerald-100 text-emerald-900'
                          : s.statusAprovacao === 'rejeitado'
                          ? 'bg-red-100 text-red-900'
                          : 'bg-amber-100 text-amber-950'
                      }`}
                    >
                      {s.statusAprovacao === 'aprovado'
                        ? 'Aprovado'
                        : s.statusAprovacao === 'rejeitado'
                        ? 'Recusado'
                        : 'Pendente'}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#123366] text-white text-xs font-black tabular-nums inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>
                        {Number(s.contatosWhatsapp || 0)}{' '}
                        {Number(s.contatosWhatsapp || 0) === 1
                          ? 'contato recebido'
                          : 'contatos recebidos'}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
