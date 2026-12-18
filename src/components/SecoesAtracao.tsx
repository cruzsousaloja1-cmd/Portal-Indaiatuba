import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Eye,
  Gem,
  Gift,
  Megaphone,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Sparkles,
  Store,
  Tag,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import {
  formatarMoedaBRL,
  formatarWhatsappLink,
  type Comercio,
  type CupomDoDiaConfig,
  type EstatisticasVisitas,
  type PlanoConfigItem,
  type Publicacao,
  type SorteioRelampagoEstado,
} from '../types';
import { AvatarUsuario } from './AvatarUsuario';
import { PublicacaoCard } from './PublicacaoCard';

function calcularPrecosPromocao(precoStr?: string): {
  precoAntigo: string;
  precoNovo: string;
} {
  if (!precoStr) {
    return { precoAntigo: 'R$ 89,90', precoNovo: 'R$ 59,90' };
  }
  const limpo = precoStr.replace(/[^\d,]/g, '').replace(',', '.');
  const valor = Number.parseFloat(limpo);
  if (!Number.isFinite(valor) || valor <= 0) {
    return { precoAntigo: 'R$ 149,90', precoNovo: 'R$ 99,90' };
  }
  const antigoBruto = Math.max(valor + 10, Math.ceil(valor * 1.28) - 0.1);
  return {
    precoAntigo: formatarMoedaBRL(antigoBruto),
    precoNovo: formatarMoedaBRL(valor),
  };
}

function formatarContagemRegressivaFimDoDia(): string {
  const agora = new Date();
  const fimDoDia = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate(),
    23,
    59,
    59
  );
  const diffSeg = Math.max(0, Math.floor((fimDoDia.getTime() - agora.getTime()) / 1000));
  const horas = String(Math.floor(diffSeg / 3600)).padStart(2, '0');
  const minutos = String(Math.floor((diffSeg % 3600) / 60)).padStart(2, '0');
  const segundos = String(diffSeg % 60).padStart(2, '0');
  return `${horas}:${minutos}:${segundos}`;
}

interface CupomDoDiaCardProps {
  comercios: Comercio[];
  cupomConfig?: CupomDoDiaConfig;
  visitas: EstatisticasVisitas;
  codigoResgatado: string;
  totalResgatesHoje: number;
  resgatando: boolean;
  onResgatar: (comercio: Comercio) => Promise<void>;
  onVerComercio: (comercio: Comercio) => void;
}

export const CupomDoDiaCard: React.FC<CupomDoDiaCardProps> = ({
  comercios,
  cupomConfig,
  visitas,
  codigoResgatado,
  totalResgatesHoje,
  resgatando,
  onResgatar,
  onVerComercio,
}) => {
  const [contagem, setContagem] = useState<string>(formatarContagemRegressivaFimDoDia);
  const [copiado, setCopiado] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setContagem(formatarContagemRegressivaFimDoDia());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const comercioDoDia = useMemo(() => {
    if (cupomConfig?.comercioId) {
      const configurado = comercios.find((c) => c.id === cupomConfig.comercioId);
      if (configurado) return configurado;
    }
    const elegiveis = comercios.filter((c) => c.anuncioTitulo || c.anuncioPreco);
    const lista = elegiveis.length > 0 ? elegiveis : comercios;
    if (lista.length === 0) return null;
    const hoje = new Date();
    const chaveDia =
      hoje.getFullYear() * 1000 + (hoje.getMonth() + 1) * 40 + hoje.getDate();
    return lista[chaveDia % lista.length];
  }, [comercios, cupomConfig?.comercioId]);

  if (!comercioDoDia) return null;

  const calculados = calcularPrecosPromocao(comercioDoDia.anuncioPreco);
  const precoAntigo = cupomConfig?.precoAntigo?.trim() || calculados.precoAntigo;
  const precoNovo = cupomConfig?.precoNovo?.trim() || calculados.precoNovo;
  const tituloCupom =
    cupomConfig?.titulo?.trim() || comercioDoDia.anuncioTitulo || comercioDoDia.descricao;

  const copiarCodigo = async () => {
    if (!codigoResgatado) return;
    try {
      await navigator.clipboard.writeText(codigoResgatado);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2200);
    } catch {
      // ignora se clipboard bloqueado
    }
  };

  return (
    <section
      id="secao-cupom-do-dia"
      aria-label="Cupom do Dia"
      className="w-full pb-[100px]"
    >
      <div className="w-full rounded-2xl border-[3px] animate-borda-cupom bg-gradient-to-br from-rose-600 via-orange-600 to-amber-500 p-4 sm:p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white text-rose-700 flex items-center justify-center shrink-0">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-white">
                Cupom do Dia
              </h2>
              <p className="text-sm font-bold text-amber-100 mt-0.5">
                1 promoção exclusiva válida somente hoje
              </p>
            </div>
          </div>

          <div className="bg-slate-950/75 text-amber-300 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold tabular-nums">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Acaba em {contagem}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 sm:p-4 text-slate-950 space-y-3.5">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onVerComercio(comercioDoDia)}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 cursor-pointer"
            >
              {comercioDoDia.foto && !erroFoto ? (
                <img
                  src={comercioDoDia.foto}
                  alt={comercioDoDia.nome}
                  referrerPolicy="no-referrer"
                  onError={() => setErroFoto(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-emerald-900 flex items-center justify-center text-amber-300">
                  <Store className="w-8 h-8" />
                </div>
              )}
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-extrabold text-rose-700">
                {comercioDoDia.nome} · {comercioDoDia.bairro}
              </p>
              <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-snug">
                {tituloCupom}
              </h3>
              <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5">
                <span className="text-base sm:text-lg font-bold text-slate-500 line-through tabular-nums">
                  {precoAntigo}
                </span>
                <span className="text-3xl sm:text-4xl font-black text-emerald-600 tabular-nums drop-shadow-xs">
                  {precoNovo}
                </span>
              </div>
            </div>
          </div>

          {codigoResgatado ? (
            <div className="bg-emerald-50 border-2 border-emerald-600 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-emerald-900">
                    Seu código do Cupom do Dia:
                  </p>
                  <p className="text-2xl sm:text-3xl font-black tracking-wider text-emerald-950 tabular-nums">
                    {codigoResgatado}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={copiarCodigo}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm sm:text-base font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiado ? 'Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <a
                href={formatarWhatsappLink(
                  comercioDoDia.whatsapp,
                  `Olá! Resgatei o Cupom do Dia (${codigoResgatado}) no Portal Comercial de Indaiatuba para: ${comercioDoDia.anuncioTitulo || comercioDoDia.nome} por ${precoNovo}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-extrabold inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                <span>Usar Cupom no WhatsApp</span>
              </a>
            </div>
          ) : (
            <button
              type="button"
              disabled={resgatando}
              onClick={() => onResgatar(comercioDoDia)}
              className="w-full min-h-[54px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-lg sm:text-xl font-black inline-flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer disabled:opacity-60 animate-pulsar-suave"
            >
              <Ticket className="w-5 h-5" />
              <span>{resgatando ? 'Gerando código...' : 'Resgatar Cupom'}</span>
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700 pt-0.5 border-t border-slate-200">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Eye className="w-4 h-4 text-rose-700" />
              <span>{visitas.visitasHoje.toLocaleString('pt-BR')} visitas hoje</span>
            </span>
            <span className="tabular-nums">
              {totalResgatesHoje.toLocaleString('pt-BR')}{' '}
              {totalResgatesHoje === 1 ? 'cupom resgatado hoje' : 'cupons resgatados hoje'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

interface SorteioRelampagoCardProps {
  sorteio: SorteioRelampagoEstado;
  visitas: EstatisticasVisitas;
  participando: boolean;
  enviando: boolean;
  onParticipar: () => Promise<void>;
}

export const SorteioRelampagoCard: React.FC<SorteioRelampagoCardProps> = ({
  sorteio,
  visitas,
  participando,
  enviando,
  onParticipar,
}) => {
  return (
    <section
      aria-label="Sorteio Relâmpago"
      className="w-full"
    >
      <div className="relative overflow-hidden w-full rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 sm:p-5 text-white shadow-lg border-2 border-amber-400/75">
        {/* Confetes e brilho festivo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <span className="absolute top-2 right-12 w-2.5 h-2.5 rounded-xs bg-amber-300 rotate-12 animate-confete-brilho" />
          <span className="absolute top-6 right-28 w-2 h-3 rounded-xs bg-rose-400 -rotate-12 animate-confete-brilho" />
          <span className="absolute top-3 left-1/2 w-2.5 h-2 rounded-full bg-yellow-200 animate-confete-brilho" />
          <span className="absolute bottom-3 left-6 w-2 h-2.5 rounded-xs bg-amber-300 rotate-45 animate-confete-brilho" />
          <span className="absolute bottom-4 right-8 w-2.5 h-2.5 rounded-full bg-emerald-300 animate-confete-brilho" />
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-white">
                  Sorteio Relâmpago
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 border border-amber-500 text-xs sm:text-sm font-black shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span>GANHE DINHEIRO</span>
                </span>
              </div>
              <p className="text-sm font-bold text-amber-300 mt-1">
                Sorteio de hoje às {sorteio.horario}
              </p>
            </div>
          </div>

          <div className="bg-white/15 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-white tabular-nums">
            <Users className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              {sorteio.totalParticipantes.toLocaleString('pt-BR')}{' '}
              {sorteio.totalParticipantes === 1 ? 'participante' : 'participantes'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 sm:p-4 text-slate-950 space-y-3">
          <div>
            <p className="text-sm font-extrabold text-emerald-800">Prêmio do dia:</p>
            <p className="text-lg sm:text-xl font-black text-slate-950 leading-snug mt-0.5">
              {sorteio.premio}
            </p>
          </div>

          {participando ? (
            <div className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-lg font-black flex items-center justify-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
              <span>Você já está participando!</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={enviando}
              onClick={onParticipar}
              className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-lg font-black inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>{enviando ? 'Confirmando...' : 'Quero Participar'}</span>
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700 pt-0.5 border-t border-slate-200">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Users className="w-4 h-4 text-emerald-800" />
              <span>
                {sorteio.totalParticipantes.toLocaleString('pt-BR')} já{' '}
                {sorteio.totalParticipantes === 1 ? 'participou' : 'participaram'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Eye className="w-4 h-4 text-emerald-800" />
              <span>{visitas.totalVisitas.toLocaleString('pt-BR')} visitas no Portal</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

interface AchadosIndaiatubaCarouselProps {
  comercios: Comercio[];
  visitas: EstatisticasVisitas;
  onVerComercio: (comercio: Comercio) => void;
}

export const AchadosIndaiatubaCarousel: React.FC<AchadosIndaiatubaCarouselProps> = ({
  comercios,
  visitas,
  onVerComercio,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const arrastandoRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);
  const moveuRef = useRef(false);
  const tocandoRef = useRef(false);

  const itens = useMemo(() => {
    const comFoto = comercios.filter((c) => Boolean(c.foto) && (c.anuncioTitulo || c.anuncioPreco));
    return comFoto.length > 0 ? comFoto : comercios;
  }, [comercios]);

  useEffect(() => {
    if (itens.length === 0) return;
    let frameId = 0;
    let ultimoTempo = performance.now();
    let rolandoPagina = false;
    let timerRolagem = 0;

    const aoRolarPagina = () => {
      rolandoPagina = true;
      window.clearTimeout(timerRolagem);
      timerRolagem = window.setTimeout(() => {
        rolandoPagina = false;
      }, 180);
    };

    window.addEventListener('scroll', aoRolarPagina, { passive: true });

    const animar = (agora: number) => {
      const dt = Math.min(64, agora - ultimoTempo);
      ultimoTempo = agora;
      const el = containerRef.current;
      if (el && !arrastandoRef.current && !tocandoRef.current && !rolandoPagina) {
        const bloco = el.scrollWidth / 3;
        if (bloco > 0) {
          if (Math.abs(el.scrollLeft - posRef.current) > 2.5) {
            posRef.current = el.scrollLeft;
          }
          posRef.current += (dt * 38) / 1000;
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
  }, [itens.length]);

  if (itens.length === 0) return null;

  const itensLoop = [...itens, ...itens, ...itens];

  return (
    <section
      aria-label="Achados de Indaiatuba"
      className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm py-4"
    >
      <div className="px-3.5 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-amber-600 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Achados de Indaiatuba
          </h2>
        </div>
        <span className="text-sm font-bold text-slate-700 tabular-nums">
          {visitas.onlineAgora.toLocaleString('pt-BR')} vendo agora
        </span>
      </div>

      <div
        ref={containerRef}
        onTouchStart={() => {
          tocandoRef.current = true;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onTouchEnd={() => {
          tocandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseDown={(e) => {
          const el = containerRef.current;
          if (!el) return;
          arrastandoRef.current = true;
          moveuRef.current = false;
          inicioXRef.current = e.pageX;
          scrollInicialRef.current = el.scrollLeft;
        }}
        onMouseMove={(e) => {
          const el = containerRef.current;
          if (!arrastandoRef.current || !el) return;
          const delta = e.pageX - inicioXRef.current;
          if (Math.abs(delta) > 5) moveuRef.current = true;
          el.scrollLeft = scrollInicialRef.current - delta;
          posRef.current = el.scrollLeft;
        }}
        onMouseUp={() => {
          arrastandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseLeave={() => {
          arrastandoRef.current = false;
        }}
        className="flex items-stretch gap-3 px-3 overflow-x-auto no-scrollbar touch-auto select-none cursor-grab active:cursor-grabbing"
      >
        {itensLoop.map((comercio, idx) => {
          const { precoAntigo, precoNovo } = calcularPrecosPromocao(comercio.anuncioPreco);
          return (
            <button
              key={`achado-${comercio.id}-${idx}`}
              type="button"
              onClick={() => {
                if (!moveuRef.current) onVerComercio(comercio);
                moveuRef.current = false;
              }}
              className="w-[235px] sm:w-[265px] shrink-0 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-md hover:shadow-xl hover:border-emerald-600 transition-all text-left cursor-pointer flex flex-col"
            >
              <div className="w-full h-40 sm:h-48 bg-slate-100 relative overflow-hidden">
                {comercio.foto ? (
                  <img
                    src={comercio.foto}
                    alt={comercio.nome}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-900 flex items-center justify-center text-amber-300">
                    <Store className="w-8 h-8" />
                  </div>
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-extrabold text-rose-700 leading-tight">
                    Promoção que acaba hoje
                  </p>
                  <p className="text-base sm:text-lg font-black text-slate-950 leading-snug line-clamp-2">
                    {comercio.nome}
                  </p>
                </div>

                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-sm sm:text-base font-bold text-slate-500 line-through tabular-nums">
                    {precoAntigo}
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums">
                    {precoNovo}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

interface VozDoPovoDestaqueProps {
  publicacoes: Publicacao[];
  curtidasIds: Set<string>;
  amadasIds: Set<string>;
  apoiadasIds: Set<string>;
  onCurtir: (id: string) => void;
  onAmei: (id: string) => void;
  onApoiar: (id: string) => void;
  onComentar: (
    id: string,
    texto: string
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number } | void>;
  onVisualizar: (id: string) => void;
  onAbrirVozDoPovo: () => void;
  usuarioLogadoId?: string;
  usuarioLogadoNome?: string;
  usuarioLogadoFoto?: string;
  onSolicitarLogin?: () => void;
}

export const VozDoPovoDestaque: React.FC<VozDoPovoDestaqueProps> = ({
  publicacoes,
  curtidasIds,
  amadasIds,
  apoiadasIds,
  onCurtir,
  onAmei,
  onApoiar,
  onComentar,
  onVisualizar,
  onAbrirVozDoPovo,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
}) => {
  const destaque = useMemo(() => {
    const comMidia = publicacoes.filter(
      (p) =>
        p.tipo === 'voz_do_povo' &&
        (Boolean(p.midiaUrl) ||
          Boolean(p.videoUrl) ||
          p.midiaTipo === 'foto' ||
          p.midiaTipo === 'video')
    );
    if (comMidia.length === 0) return null;
    return [...comMidia].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    )[0];
  }, [publicacoes]);

  if (!destaque) return null;

  return (
    <section
      aria-label="Voz do Povo em Destaque"
      className="w-full bg-white border-b-[6px] border-slate-200"
    >
      <div className="px-3.5 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <MessageSquareWarning className="w-5 h-5 text-amber-700 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Voz do Povo em Destaque
          </h2>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs sm:text-sm font-extrabold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Mais comentado</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onAbrirVozDoPovo}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm sm:text-base font-extrabold cursor-pointer"
        >
          Ver Voz do Povo
        </button>
      </div>

      <PublicacaoCard
        publicacao={destaque}
        curtidaPorMim={curtidasIds.has(destaque.id)}
        amadaPorMim={amadasIds.has(destaque.id)}
        apoiadaPorMim={apoiadasIds.has(destaque.id)}
        onCurtir={onCurtir}
        onAmei={onAmei}
        onApoiar={onApoiar}
        onComentar={onComentar}
        onVisualizar={onVisualizar}
        usuarioLogadoId={usuarioLogadoId}
        usuarioLogadoNome={usuarioLogadoNome}
        usuarioLogadoFoto={usuarioLogadoFoto}
        onSolicitarLogin={onSolicitarLogin}
      />
    </section>
  );
};

interface PlanosResumoHomeProps {
  planosConfig?: PlanoConfigItem[];
  onVerPlanos: () => void;
}

export const PlanosResumoHome: React.FC<PlanosResumoHomeProps> = ({
  planosConfig,
  onVerPlanos,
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

  return (
    <section
      aria-label="Planos Ouro e Rubi"
      className="w-full rounded-2xl bg-white border-2 border-amber-400 shadow-md p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-none">
              Planos Ouro e Rubi
            </h2>
            <p className="text-sm font-bold text-slate-700 mt-0.5">
              Destaque seu comércio para toda Indaiatuba
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ouro.ativo !== false && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/70 p-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-700 shrink-0" />
              <h3 className="text-lg sm:text-xl font-black text-slate-950">{ouro.nome}</h3>
            </div>
            <p className="text-sm font-bold text-slate-700">{ouro.duracao}</p>
            <p className="text-2xl font-black text-slate-950 tabular-nums">{ouro.parcelado}</p>
            <p className="text-base font-extrabold text-emerald-700 tabular-nums">
              ou {ouro.valorPix} no Pix
            </p>
          </div>
        )}

        {rubi.ativo !== false && (
          <div className="rounded-2xl border-2 border-rose-500 bg-rose-50/70 p-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <Gem className="w-5 h-5 text-rose-700 shrink-0" />
              <h3 className="text-lg sm:text-xl font-black text-slate-950">{rubi.nome}</h3>
            </div>
            <p className="text-sm font-bold text-slate-700">{rubi.duracao}</p>
            <p className="text-2xl font-black text-slate-950 tabular-nums">{rubi.parcelado}</p>
            <p className="text-base font-extrabold text-emerald-700 tabular-nums">
              ou {rubi.valorPix} no Pix
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onVerPlanos}
        className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 text-lg sm:text-xl font-black shadow-sm cursor-pointer transition-colors"
      >
        Ver Planos
      </button>
    </section>
  );
};

interface TopGanhadoresCarouselProps {
  ganhadores: Array<{ id: string; nome: string; cidade: string; saldo: number; foto?: string }>;
  onIrMonetizar: () => void;
}

const EXEMPLOS_TOP_GANHADORES: Array<{
  id: string;
  nome: string;
  cidade: string;
  saldo: number;
  foto?: string;
}> = [
  { id: 'ex-1', nome: 'Você no Ranking', cidade: 'Indaiatuba', saldo: 20 },
  { id: 'ex-2', nome: 'Indique Amigos', cidade: 'Indaiatuba', saldo: 10 },
  { id: 'ex-3', nome: 'Missão Diária', cidade: 'Indaiatuba', saldo: 7 },
];

export const TopGanhadoresCarousel: React.FC<TopGanhadoresCarouselProps> = ({
  ganhadores,
  onIrMonetizar,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const arrastandoRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);
  const moveuRef = useRef(false);
  const tocandoRef = useRef(false);

  const listaBase = useMemo(() => {
    if (ganhadores.length >= 3) return ganhadores;
    if (ganhadores.length > 0) {
      return [...ganhadores, ...EXEMPLOS_TOP_GANHADORES.slice(0, 3 - ganhadores.length)];
    }
    return EXEMPLOS_TOP_GANHADORES;
  }, [ganhadores]);

  useEffect(() => {
    if (listaBase.length === 0) return;
    let frameId = 0;
    let ultimoTempo = performance.now();
    let rolandoPagina = false;
    let timerRolagem = 0;

    const aoRolarPagina = () => {
      rolandoPagina = true;
      window.clearTimeout(timerRolagem);
      timerRolagem = window.setTimeout(() => {
        rolandoPagina = false;
      }, 180);
    };

    window.addEventListener('scroll', aoRolarPagina, { passive: true });

    const animar = (agora: number) => {
      const dt = Math.min(64, agora - ultimoTempo);
      ultimoTempo = agora;
      const el = containerRef.current;
      if (el && !arrastandoRef.current && !tocandoRef.current && !rolandoPagina) {
        const bloco = el.scrollWidth / 3;
        if (bloco > 0) {
          if (Math.abs(el.scrollLeft - posRef.current) > 2.5) {
            posRef.current = el.scrollLeft;
          }
          posRef.current += (dt * 34) / 1000;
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
  }, [listaBase.length]);

  const itensLoop = [...listaBase, ...listaBase, ...listaBase];

  return (
    <section
      aria-label="Top Ganhadores da Semana"
      className="relative overflow-hidden w-full rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 py-4 text-white shadow-lg border-2 border-amber-400 space-y-3"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute top-3 right-12 w-2.5 h-2.5 rounded-xs bg-amber-300 rotate-12 animate-confete-brilho" />
        <span className="absolute bottom-3 left-10 w-2 h-2.5 rounded-xs bg-rose-400 -rotate-12 animate-confete-brilho" />
        <span className="absolute top-4 left-1/2 w-2 h-2 rounded-full bg-yellow-200 animate-confete-brilho" />
      </div>

      <div className="relative px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-300 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Top Ganhadores da Semana
          </h2>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 border border-amber-500 text-xs sm:text-sm font-black shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-800 shrink-0" />
          <span>GANHE DINHEIRO</span>
        </span>
      </div>

      <div
        ref={containerRef}
        onTouchStart={() => {
          tocandoRef.current = true;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onTouchEnd={() => {
          tocandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseDown={(e) => {
          const el = containerRef.current;
          if (!el) return;
          arrastandoRef.current = true;
          moveuRef.current = false;
          inicioXRef.current = e.pageX;
          scrollInicialRef.current = el.scrollLeft;
        }}
        onMouseMove={(e) => {
          const el = containerRef.current;
          if (!arrastandoRef.current || !el) return;
          const delta = e.pageX - inicioXRef.current;
          if (Math.abs(delta) > 5) moveuRef.current = true;
          el.scrollLeft = scrollInicialRef.current - delta;
          posRef.current = el.scrollLeft;
        }}
        onMouseUp={() => {
          arrastandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseLeave={() => {
          arrastandoRef.current = false;
        }}
        className="relative flex items-stretch gap-3 px-4 overflow-x-auto no-scrollbar touch-auto select-none cursor-grab active:cursor-grabbing"
      >
        {itensLoop.map((g, idx) => {
          const posicao = (idx % listaBase.length) + 1;
          return (
            <button
              key={`top-${g.id}-${idx}`}
              type="button"
              onClick={() => {
                if (!moveuRef.current) onIrMonetizar();
                moveuRef.current = false;
              }}
              className="w-[235px] sm:w-[260px] shrink-0 rounded-2xl bg-white text-slate-950 p-3.5 shadow-md hover:shadow-xl border border-amber-300 text-left cursor-pointer flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                  {posicao}º
                </span>
                <AvatarUsuario nome={g.nome} foto={g.foto} tamanho="sm" />
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-black text-slate-950 truncate">{g.nome}</p>
                  <p className="text-xs font-bold text-slate-600 truncate">{g.cidade}</p>
                </div>
              </div>
              <span className="text-base sm:text-lg font-black text-emerald-700 tabular-nums shrink-0">
                {formatarMoedaBRL(g.saldo)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

