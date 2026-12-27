import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  Gem,
  Gift,
  Globe,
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
  corrigirMarcaIndaiaNews,
  formatarMoedaBRL,
  formatarWhatsappLink,
  type AchadoIndaiatuba,
  type Comercio,
  type CupomDoDiaDestaque,
  type EstatisticasVisitas,
  type OrigemVisualizacaoComercio,
  type PlanoConfigItem,
  type Publicacao,
  type SorteioRelampagoEstado,
  type TopEmpresaSemanaItem,
} from '../types';
import { AvatarUsuario } from './AvatarUsuario';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import { PublicacaoCard } from './PublicacaoCard';

function dataHojeIndaiatubaClient(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function formatarContagemRegressivaFimDoDia(): string {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(partes.find((p) => p.type === 'hour')?.value || '0') % 24;
  const m = Number(partes.find((p) => p.type === 'minute')?.value || '0');
  const s = Number(partes.find((p) => p.type === 'second')?.value || '0');
  const decorrido = h * 3600 + m * 60 + s;
  const diffSeg = Math.max(0, 86400 - decorrido);
  const horas = String(Math.floor(diffSeg / 3600)).padStart(2, '0');
  const minutos = String(Math.floor((diffSeg % 3600) / 60)).padStart(2, '0');
  const segundos = String(diffSeg % 60).padStart(2, '0');
  return `${horas}:${minutos}:${segundos}`;
}

interface CupomDoDiaCardProps {
  cupomDoDia?: CupomDoDiaDestaque | null;
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onCriarCupom: () => void;
  onVisualizarEmpresa?: (comercioId: string, origem: OrigemVisualizacaoComercio) => void;
}

export const CupomDoDiaCard: React.FC<CupomDoDiaCardProps> = ({
  cupomDoDia,
  comercios,
  onVerComercio,
  onCriarCupom,
  onVisualizarEmpresa,
}) => {
  const [contagem, setContagem] = useState<string>(formatarContagemRegressivaFimDoDia);
  const [cupomPegoId, setCupomPegoId] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);
  const secaoRef = useRef<HTMLElement | null>(null);
  const vistoCupomRef = useRef<string>('');

  useEffect(() => {
    setErroFoto(false);
  }, [cupomDoDia?.id, cupomDoDia?.comercioFoto]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setContagem(formatarContagemRegressivaFimDoDia());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const cid = cupomDoDia?.comercioId;
    const cupomId = cupomDoDia?.id;
    const el = secaoRef.current;
    if (!cid || !cupomId || !el || !onVisualizarEmpresa) return;
    if (vistoCupomRef.current === `${cupomId}:${cid}`) return;

    if (typeof IntersectionObserver === 'undefined') {
      vistoCupomRef.current = `${cupomId}:${cid}`;
      onVisualizarEmpresa(cid, 'cupom');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (vistoCupomRef.current !== `${cupomId}:${cid}`) {
            vistoCupomRef.current = `${cupomId}:${cid}`;
            onVisualizarEmpresa(cid, 'cupom');
          }
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cupomDoDia?.id, cupomDoDia?.comercioId, onVisualizarEmpresa]);

  const comercioAlvo = useMemo(() => {
    if (!cupomDoDia) return null;
    const encontrado = comercios.find((c) => c.id === cupomDoDia.comercioId);
    if (encontrado) {
      return { ...encontrado, nome: corrigirMarcaIndaiaNews(encontrado.nome) };
    }
    return {
      id: cupomDoDia.comercioId,
      nome: corrigirMarcaIndaiaNews(cupomDoDia.comercioNome),
      whatsapp: cupomDoDia.comercioWhatsapp || '',
      categoria: (cupomDoDia.comercioCategoria || 'Restaurantes') as Comercio['categoria'],
      endereco: '',
      bairro: cupomDoDia.comercioBairro || 'Indaiatuba',
      descricao: corrigirMarcaIndaiaNews(cupomDoDia.titulo),
      foto: cupomDoDia.comercioFoto || '',
      lat: -23.0903,
      lng: -47.2181,
      planoDestaque: cupomDoDia.planoComercio,
      statusAprovacao: 'aprovado' as const,
      criadoEm: cupomDoDia.criadoEm,
    } satisfies Comercio;
  }, [comercios, cupomDoDia]);

  const cupomRevelado = Boolean(cupomDoDia && cupomPegoId === cupomDoDia.id);

  const infoLinkCupom = useMemo(() => {
    if (!cupomDoDia) return { link: '', texto: '', ehRace: false };
    const textoComp = `${cupomDoDia.comercioNome || ''} ${cupomDoDia.titulo || ''} ${cupomDoDia.codigo || ''}`.toUpperCase();
    const ehRace = textoComp.includes('RACE');
    const link = (cupomDoDia.linkUrl || '').trim() || (ehRace ? 'https://raceindaiatuba.com.br' : '');
    const texto = ehRace ? 'Acessar o RACE' : 'Acessar o site';
    return { link, texto, ehRace };
  }, [cupomDoDia]);

  const pegarECopiarCupom = async () => {
    if (!cupomDoDia) return;
    setCupomPegoId(cupomDoDia.id);
    if (cupomDoDia.comercioId) {
      onVisualizarEmpresa?.(cupomDoDia.comercioId, 'cupom');
    }
    try {
      await navigator.clipboard.writeText(cupomDoDia.codigo);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2400);
    } catch {
      // ignora se clipboard bloqueado
    }
  };

  if (!cupomDoDia || !comercioAlvo) {
    return (
      <section
        id="secao-cupom-do-dia"
        aria-label="Cupom do Dia"
        className="w-full scroll-mt-24"
      >
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-[#0B3D24] px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#0B3D24] flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black tracking-tight leading-none">
                  Cupom do Dia
                </h2>
                <p className="text-xs font-bold text-emerald-100 mt-1">
                  Gira todos os dias à meia-noite · Prioridade Plano Rubi
                </p>
              </div>
            </div>
            <div className="bg-black/35 text-[#FACC15] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold tabular-nums">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Termina em {contagem}</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 text-center space-y-3">
            <p className="text-base sm:text-lg font-black text-slate-950">
              Nenhum cupom hoje. Sua empresa pode ser a próxima
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Empresas com Plano Ouro ou Plano Rubi ativo podem publicar cupons para aparecer aqui em destaque.
            </p>
            <button
              type="button"
              onClick={onCriarCupom}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Ticket className="w-4 h-4 shrink-0" />
              <span>Criar cupom</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={secaoRef}
      id="secao-cupom-do-dia"
      aria-label="Cupom do Dia"
      className="w-full scroll-mt-24"
    >
      <div className="w-full rounded-2xl border-2 border-[#DC2626] bg-gradient-to-br from-[#991B1B] via-[#DC2626] to-[#EA580C] p-4 sm:p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#FACC15] text-[#0B3D24] flex items-center justify-center shrink-0 shadow-xs">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-white">
                  Cupom do Dia
                </h2>
                <span className="text-xs font-extrabold text-amber-200">
                  · {cupomDoDia.planoComercio === 'rubi' ? 'Destaque Plano Rubi' : 'Plano Ouro'}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-amber-100 mt-1">
                Oferta exclusiva de hoje em Indaiatuba
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 text-[#FACC15] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold tabular-nums">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Termina em {contagem}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 text-slate-950 space-y-4">
          <div className="flex items-start gap-3.5">
            <button
              type="button"
              onClick={() => {
                onVisualizarEmpresa?.(comercioAlvo.id, 'cupom');
                onVerComercio(comercioAlvo);
              }}
              aria-label={`Ver empresa ${comercioAlvo.nome}`}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 cursor-pointer"
            >
              <EmpresaFotoOuIniciais
                foto={cupomDoDia.comercioFoto && !erroFoto ? cupomDoDia.comercioFoto : ''}
                nome={comercioAlvo.nome}
                modo="avatar"
              />
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onVisualizarEmpresa?.(comercioAlvo.id, 'cupom');
                  onVerComercio(comercioAlvo);
                }}
                className="text-left text-sm sm:text-base font-black text-slate-900 hover:text-[#DC2626] transition-colors cursor-pointer block truncate w-full"
              >
                {corrigirMarcaIndaiaNews(cupomDoDia.comercioNome)}
                {cupomDoDia.comercioBairro ? ` · ${cupomDoDia.comercioBairro}` : ''}
              </button>

              <p className="text-3xl sm:text-4xl font-black text-[#DC2626] tracking-tight leading-none py-0.5">
                {corrigirMarcaIndaiaNews(cupomDoDia.desconto)}
              </p>

              <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                {corrigirMarcaIndaiaNews(cupomDoDia.titulo)}
              </p>

              {cupomDoDia.regras && (
                <p className="text-xs font-medium text-slate-600">
                  {corrigirMarcaIndaiaNews(cupomDoDia.regras)}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-amber-900">
                Código do cupom
              </p>
              <p className="text-xl sm:text-2xl font-black tracking-wider text-slate-950 font-mono">
                {cupomDoDia.codigo}
              </p>
            </div>

            {cupomRevelado && (
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-emerald-800">
                <Check className="w-4 h-4 text-emerald-700" />
                <span>{copiado ? 'Código copiado!' : 'Código pronto para usar'}</span>
              </span>
            )}
          </div>

          <div className={`grid grid-cols-1 ${infoLinkCupom.link ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5`}>
            <button
              type="button"
              onClick={() => void pegarECopiarCupom()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              {cupomRevelado ? <Check className="w-5 h-5 shrink-0" /> : <Copy className="w-5 h-5 shrink-0" />}
              <span>
                {cupomRevelado ? `Código: ${cupomDoDia.codigo}` : 'Pegar cupom'}
              </span>
            </button>

            {infoLinkCupom.link && (
              <a
                href={infoLinkCupom.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onVisualizarEmpresa?.(comercioAlvo.id, 'cupom')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm transition-colors text-center"
              >
                <Globe className="w-5 h-5 shrink-0" />
                <span className="truncate">{infoLinkCupom.texto}</span>
                <ExternalLink className="w-4 h-4 shrink-0 opacity-80" />
              </a>
            )}

            <a
              href={formatarWhatsappLink(
                cupomDoDia.comercioWhatsapp || comercioAlvo.whatsapp || '',
                `Olá! Peguei o Cupom do Dia *${cupomDoDia.codigo}* (${cupomDoDia.desconto}) de ${corrigirMarcaIndaiaNews(cupomDoDia.comercioNome)} no INDAIÁ NEWS!`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onVisualizarEmpresa?.(comercioAlvo.id, 'cupom')}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B3D24] hover:bg-emerald-900 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm transition-colors text-center"
            >
              <Phone className="w-5 h-5 shrink-0" />
              <span>Chamar no WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

interface SorteioRelampagoCardProps {
  sorteio: SorteioRelampagoEstado | null | undefined;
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
  if (!sorteio || !sorteio.premio || !sorteio.premio.trim()) return null;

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
          </div>
        </div>
      </div>
    </section>
  );
};

const AchadoFotoCard: React.FC<{
  foto?: string;
  titulo: string;
  descontoPercentual: number;
}> = ({ foto, titulo, descontoPercentual }) => {
  const [corFundo, setCorFundo] = useState<string>('#0B3D24');
  const [erro, setErro] = useState(false);

  useEffect(() => {
    setErro(false);
    setCorFundo('#0B3D24');
  }, [foto]);

  const aoCarregar = (e: React.SyntheticEvent<HTMLImageElement>) => {
    try {
      const img = e.currentTarget;
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 16, 16);
      const p1 = ctx.getImageData(1, 1, 1, 1).data;
      const p2 = ctx.getImageData(14, 1, 1, 1).data;
      const p3 = ctx.getImageData(1, 14, 1, 1).data;
      const p4 = ctx.getImageData(14, 14, 1, 1).data;
      const r = Math.round((p1[0] + p2[0] + p3[0] + p4[0]) / 4);
      const g = Math.round((p1[1] + p2[1] + p3[1] + p4[1]) / 4);
      const b = Math.round((p1[2] + p2[2] + p3[2] + p4[2]) / 4);
      setCorFundo(`rgb(${r}, ${g}, ${b})`);
    } catch {
      // fallback elegante
    }
  };

  return (
    <div
      style={{ backgroundColor: corFundo }}
      className="w-full h-52 sm:h-56 relative overflow-hidden flex items-center justify-center transition-colors duration-200"
    >
      {foto && !erro ? (
        <img
          src={foto}
          alt={titulo}
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
          onError={() => setErro(true)}
          onLoad={aoCarregar}
          className="w-full h-full object-cover object-center relative z-10 select-none"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#0B3D24] text-white">
          <Tag className="w-10 h-10 text-white/60" />
        </div>
      )}

      <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-xs sm:text-sm font-black shadow-sm tabular-nums">
        {descontoPercentual}% OFF
      </span>
    </div>
  );
};

function obterLinkETextoAchado(achado: AchadoIndaiatuba): { link: string; texto: string; ehRace: boolean } {
  const textoComp = `${achado.comercioNome || ''} ${achado.titulo || ''}`.toUpperCase();
  const ehRace = textoComp.includes('RACE') || textoComp.includes('CORRIDA');
  const link = (achado.linkUrl || '').trim() || (ehRace ? 'https://raceindaiatuba.com.br' : '');
  const texto = ehRace ? 'Acessar o RACE' : 'Acessar o site';
  return { link, texto, ehRace };
}

interface AchadosIndaiatubaCarouselProps {
  achados: AchadoIndaiatuba[];
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onCriarAchado: () => void;
  onVisualizarEmpresa?: (comercioId: string, origem: OrigemVisualizacaoComercio) => void;
}

export const AchadosIndaiatubaCarousel: React.FC<AchadosIndaiatubaCarouselProps> = ({
  achados,
  comercios,
  onVerComercio,
  onCriarAchado,
  onVisualizarEmpresa,
}) => {
  const secaoAchadosRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const arrastandoRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);
  const moveuRef = useRef(false);
  const tocandoRef = useRef(false);
  const achadosVistosRef = useRef<Set<string>>(new Set());

  const itens = useMemo(() => {
    const hoje = dataHojeIndaiatubaClient();
    const idsVistos = new Set<string>();
    const lista: AchadoIndaiatuba[] = [];
    for (const a of achados) {
      if (!a?.id || idsVistos.has(a.id)) continue;
      if (
        Boolean(a.titulo && a.foto) &&
        a.validade >= hoje &&
        a.precoNovo > 0 &&
        a.precoAntigo > a.precoNovo
      ) {
        idsVistos.add(a.id);
        lista.push(a);
      }
    }
    return lista;
  }, [achados]);

  const movimentarCarrossel = itens.length >= 3;

  const repeticoes = useMemo(() => {
    if (!movimentarCarrossel) return 1;
    return Math.max(3, Math.ceil(6 / itens.length));
  }, [movimentarCarrossel, itens.length]);

  useEffect(() => {
    const el = secaoAchadosRef.current;
    if (!el || itens.length === 0 || !onVisualizarEmpresa) return;

    const notificarVisiveis = () => {
      for (const a of itens) {
        if (!a.comercioId) continue;
        const chave = `${a.id}:${a.comercioId}`;
        if (!achadosVistosRef.current.has(chave)) {
          achadosVistosRef.current.add(chave);
          onVisualizarEmpresa(a.comercioId, 'achado');
        }
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      notificarVisiveis();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          notificarVisiveis();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [itens, onVisualizarEmpresa]);

  useEffect(() => {
    if (!movimentarCarrossel) {
      posRef.current = 0;
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
      }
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
      }, 180);
    };

    window.addEventListener('scroll', aoRolarPagina, { passive: true });

    const animar = (agora: number) => {
      const dt = Math.min(64, agora - ultimoTempo);
      ultimoTempo = agora;
      const el = containerRef.current;
      if (el && !arrastandoRef.current && !tocandoRef.current && !rolandoPagina) {
        const bloco = el.scrollWidth / repeticoes;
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
  }, [movimentarCarrossel, repeticoes]);

  const abrirEmpresaDoAchado = (achado: AchadoIndaiatuba) => {
    if (achado.comercioId) {
      onVisualizarEmpresa?.(achado.comercioId, 'achado');
    }
    const encontrada = comercios.find((c) => c.id === achado.comercioId);
    if (encontrada) {
      onVerComercio(encontrada);
      return;
    }
    onVerComercio({
      id: achado.comercioId,
      nome: corrigirMarcaIndaiaNews(achado.comercioNome),
      whatsapp: achado.comercioWhatsapp || '',
      categoria: (achado.comercioCategoria || 'Restaurantes') as Comercio['categoria'],
      endereco: '',
      bairro: achado.comercioBairro || 'Indaiatuba',
      descricao: corrigirMarcaIndaiaNews(achado.titulo),
      foto: achado.comercioFoto || achado.foto,
      lat: -23.0903,
      lng: -47.2181,
      planoDestaque: achado.planoComercio,
      statusAprovacao: 'aprovado',
      criadoEm: achado.criadoEm,
    });
  };

  if (itens.length === 0) {
    return (
      <section
        aria-label="Achados de Indaiatuba"
        className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden"
      >
        <div className="px-4 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#EA580C] shrink-0" />
            <h2 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
              Achados de Indaiatuba
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Ofertas de empresas Ouro e Rubi
          </span>
        </div>

        <div className="p-5 sm:p-6 text-center space-y-3">
          <p className="text-base sm:text-lg font-black text-slate-950">
            Nenhuma promoção nos Achados hoje
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Empresas com pagamento confirmado pelo ADM podem publicar ofertas com foto, desconto em % e preço promocional.
          </p>
          <button
            type="button"
            onClick={onCriarAchado}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Publicar achado</span>
          </button>
        </div>
      </section>
    );
  }

  const itensLoop: AchadoIndaiatuba[] = [];
  for (let i = 0; i < repeticoes; i++) {
    itensLoop.push(...itens);
  }

  return (
    <section
      ref={secaoAchadosRef}
      aria-label="Achados de Indaiatuba"
      className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm py-4"
    >
      <div className="px-4 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-[#EA580C] shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Achados de Indaiatuba
          </h2>
        </div>
        <button
          type="button"
          onClick={onCriarAchado}
          className="min-h-[38px] px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#0B3D24] text-xs sm:text-sm font-black cursor-pointer transition-colors"
        >
          Publicar oferta
        </button>
      </div>

      <div
        ref={containerRef}
        onTouchStart={() => {
          if (!movimentarCarrossel) return;
          tocandoRef.current = true;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onTouchEnd={() => {
          if (!movimentarCarrossel) return;
          tocandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseDown={(e) => {
          if (!movimentarCarrossel) return;
          const el = containerRef.current;
          if (!el) return;
          arrastandoRef.current = true;
          moveuRef.current = false;
          inicioXRef.current = e.pageX;
          scrollInicialRef.current = el.scrollLeft;
        }}
        onMouseMove={(e) => {
          if (!movimentarCarrossel) return;
          const el = containerRef.current;
          if (!arrastandoRef.current || !el) return;
          const delta = e.pageX - inicioXRef.current;
          if (Math.abs(delta) > 5) moveuRef.current = true;
          el.scrollLeft = scrollInicialRef.current - delta;
          posRef.current = el.scrollLeft;
        }}
        onMouseUp={() => {
          if (!movimentarCarrossel) return;
          arrastandoRef.current = false;
          if (containerRef.current) posRef.current = containerRef.current.scrollLeft;
        }}
        onMouseLeave={() => {
          arrastandoRef.current = false;
        }}
        className={
          movimentarCarrossel
            ? 'flex items-stretch gap-3 px-4 overflow-x-auto no-scrollbar touch-auto select-none cursor-grab active:cursor-grabbing'
            : 'grid grid-cols-1 sm:grid-cols-2 gap-3 px-4 max-w-2xl'
        }
      >
        {itensLoop.map((achado, idx) => {
          const tituloLimpo = corrigirMarcaIndaiaNews(achado.titulo);
          const nomeEmpresaLimpo = corrigirMarcaIndaiaNews(achado.comercioNome);
          const linkInfo = obterLinkETextoAchado(achado);
          return (
            <div
              key={`achado-${achado.id}-${idx}`}
              onClick={() => {
                if (!moveuRef.current) abrirEmpresaDoAchado(achado);
                moveuRef.current = false;
              }}
              className={`${
                movimentarCarrossel ? 'w-[235px] sm:w-[265px] shrink-0' : 'w-full'
              } rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-lg hover:border-[#0B3D24] transition-all text-left cursor-pointer flex flex-col`}
            >
              <AchadoFotoCard
                foto={achado.foto}
                titulo={tituloLimpo}
                descontoPercentual={achado.descontoPercentual}
              />

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <h3 className="text-base font-black text-slate-950 leading-snug line-clamp-2">
                    {tituloLimpo}
                  </h3>
                  <p className="text-xs font-bold text-slate-600 truncate">
                    {nomeEmpresaLimpo}
                    {achado.comercioBairro ? ` · ${achado.comercioBairro}` : ''}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-500 line-through tabular-nums">
                      {formatarMoedaBRL(achado.precoAntigo)}
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-[#0B3D24] tabular-nums">
                      {formatarMoedaBRL(achado.precoNovo)}
                    </span>
                  </div>

                  {linkInfo.link && (
                    <a
                      href={linkInfo.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (achado.comercioId) {
                          onVisualizarEmpresa?.(achado.comercioId, 'achado');
                        }
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Globe className="w-4 h-4 shrink-0" />
                      <span className="truncate">{linkInfo.texto}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface TopEmpresasSemanaCardProps {
  ranking: TopEmpresaSemanaItem[];
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onVerEmpresas: () => void;
  onAnunciar: () => void;
}

export const TopEmpresasSemanaCard: React.FC<TopEmpresasSemanaCardProps> = ({
  ranking,
  comercios,
  onVerComercio,
  onVerEmpresas,
  onAnunciar,
}) => {
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});

  const abrirEmpresaRanking = (item: TopEmpresaSemanaItem) => {
    const encontrada = comercios.find((c) => c.id === item.comercioId);
    if (encontrada) {
      onVerComercio(encontrada);
      return;
    }
    onVerComercio({
      id: item.comercioId,
      nome: item.nome,
      whatsapp: '',
      categoria: (item.categoria || 'Restaurantes') as Comercio['categoria'],
      endereco: '',
      bairro: item.bairro || 'Indaiatuba',
      descricao: `${item.nome} · ${item.categoria}`,
      foto: item.foto || '',
      lat: -23.0903,
      lng: -47.2181,
      planoDestaque: item.plano,
      statusAprovacao: 'aprovado',
      criadoEm: new Date().toISOString(),
    });
  };

  return (
    <section
      aria-label="Top Empresas da Semana"
      className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden"
    >
      <div className="bg-gradient-to-r from-[#0B3D24] to-emerald-800 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#0B3D24] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight leading-none">
              Top Empresas da Semana
            </h2>
            <p className="text-xs font-bold text-emerald-100 mt-1">
              As 5 mais acessadas da semana · Zera toda segunda-feira
            </p>
          </div>
        </div>
      </div>

      {ranking.length === 0 ? (
        <div className="p-5 sm:p-6 text-center space-y-3">
          <p className="text-base sm:text-lg font-black text-slate-950">
            Nenhuma empresa pontuou nesta semana ainda
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            O ranking soma visualizações reais nas páginas e nos anúncios das empresas Ouro e Rubi. Visite as empresas de Indaiatuba para inaugurar o Top 5!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onVerEmpresas}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0B3D24] hover:bg-emerald-900 text-white text-sm font-black cursor-pointer transition-colors"
            >
              Explorar empresas
            </button>
            <button
              type="button"
              onClick={onAnunciar}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm font-black cursor-pointer transition-colors"
            >
              Participar com minha empresa
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3.5 sm:p-4 space-y-2.5">
          {ranking.map((item) => {
            const primeiro = item.posicao === 1;
            const fotoFalhou = Boolean(fotosComErro[item.comercioId]);
            return (
              <button
                key={item.comercioId}
                type="button"
                onClick={() => abrirEmpresaRanking(item)}
                className={`w-full min-h-[68px] p-3 rounded-2xl text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  primeiro
                    ? 'bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100 border-2 border-[#FACC15] shadow-sm hover:shadow-md'
                    : 'bg-slate-50/80 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0 tabular-nums ${
                      primeiro
                        ? 'bg-[#FACC15] text-[#0B3D24] shadow-xs'
                        : 'bg-white border border-slate-300 text-slate-900'
                    }`}
                  >
                    {primeiro ? (
                      <div className="flex flex-col items-center leading-none">
                        <Crown className="w-4 h-4 text-[#0B3D24]" />
                        <span className="text-[11px] font-black">1º</span>
                      </div>
                    ) : (
                      <span className="text-sm font-black">{item.posicao}º</span>
                    )}
                  </div>

                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                    <EmpresaFotoOuIniciais
                      foto={item.foto && !fotoFalhou ? item.foto : ''}
                      nome={corrigirMarcaIndaiaNews(item.nome)}
                      modo="avatar"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm sm:text-base font-black text-slate-950 truncate">
                        {corrigirMarcaIndaiaNews(item.nome)}
                      </p>
                      {primeiro && (
                        <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600 truncate">
                      {item.categoria} · {item.bairro}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
                  <p className="text-sm sm:text-base font-black text-[#0B3D24] tabular-nums inline-flex items-center gap-1">
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>{item.totalViews.toLocaleString('pt-BR')}</span>
                  </p>
                  <p className="text-[11px] font-bold text-slate-600">
                    {item.totalViews === 1 ? 'visualização' : 'visualizações'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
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

