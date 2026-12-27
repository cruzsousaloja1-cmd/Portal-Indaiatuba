import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Dumbbell,
  ExternalLink,
  Globe,
  GraduationCap,
  Landmark,
  MapPin,
  Megaphone,
  Phone,
  Plus,
  Search,
  Sparkles,
  Tag,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import imgParqueCrianca from '../assets/images/turismo_parque_crianca_1798334209878.jpg';
import imgParqueEcologico from '../assets/images/turismo_parque_ecologico_1798334210306.jpg';
import imgParqueMirim from '../assets/images/turismo_parque_mirim_1798334210565.jpg';
import imgCasaraoPauPreto from '../assets/images/turismo_casarao_pau_preto_1798334211013.jpg';
import imgMuseuFerroviario from '../assets/images/turismo_museu_ferroviario_1798334211132.jpg';
import imgPracaPrudente from '../assets/images/turismo_praca_prudente_1798334211927.jpg';
import {
  MAPA_SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from '../config/segmentosPortal';
import {
  corrigirMarcaIndaiaNews,
  formatarWhatsappLink,
  type Comercio,
  type CupomEmpresa,
  type EspecialistaPerfil,
  type EventoPortal,
  type NoticiaRealItem,
  type OrigemVisualizacaoComercio,
  type ServicoAutonomo,
} from '../types';
import { verificarXingamentoOuOfensaLocal } from '../utils/moderacaoTexto';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import { PublicacaoCard } from './PublicacaoCard';
import type { Publicacao } from '../types';

interface CabecalhoSegmentoPortalProps {
  segmentoId: SegmentoPortalId;
  onAnunciar?: () => void;
  acaoExtra?: React.ReactNode;
}

/**
 * Faixa de cabeçalho de cada página de segmento:
 * título com ícone na cor do segmento, frase explicando e botão de anunciar para empresas.
 */
export const CabecalhoSegmentoPortal: React.FC<CabecalhoSegmentoPortalProps> = ({
  segmentoId,
  onAnunciar,
  acaoExtra,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL[segmentoId];
  const Icone = seg.icone;

  return (
    <div
      className="w-full text-white shadow-sm"
      style={{
        background: `linear-gradient(135deg, ${seg.corHex} 0%, #0B192C 100%)`,
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/35 flex items-center justify-center shrink-0 shadow-md">
            <Icone className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
              {seg.rotulo}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-white/90 leading-snug">
              {seg.descricaoPagina}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {acaoExtra}
          {onAnunciar && (
            <button
              type="button"
              onClick={onAnunciar}
              className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap transition-colors"
            >
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>Anunciar empresa</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Carrossel simples de banners de empresas em destaque (exibido somente quando houver banners reais).
 */
const BannerCarrosselSegmento: React.FC<{
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
}> = ({ comercios, onVerComercio }) => {
  const banners = useMemo(
    () =>
      comercios.filter(
        (c) =>
          (c.planoDestaque === 'rubi' || c.planoDestaque === 'ouro') &&
          typeof c.foto === 'string' &&
          (c.foto.startsWith('http') || c.foto.startsWith('data:image/') || c.foto.startsWith('/'))
      ),
    [comercios]
  );
  const [indice, setIndice] = useState(0);

  if (banners.length === 0) return null;
  const atual = banners[indice % banners.length];

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#0B3D24] shadow-md border border-slate-200 aspect-[16/7] sm:aspect-[21/7] max-h-[240px]">
      <button
        type="button"
        onClick={() => onVerComercio(atual)}
        className="relative w-full h-full block cursor-pointer text-left"
      >
        <img
          src={atual.foto}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
          referrerPolicy="no-referrer"
        />
        <div className="relative z-10 w-full h-full px-4 pt-3 pb-14 flex items-center justify-center">
          <img
            src={atual.foto}
            alt={atual.nome}
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-4 right-14 z-20 text-white">
          <span className="inline-block px-2 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase tracking-wide mb-1">
            {atual.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
          </span>
          <p className="text-base sm:text-lg font-black leading-tight truncate">
            {corrigirMarcaIndaiaNews(atual.nome)}
          </p>
          <p className="text-xs text-white/90 truncate">
            {corrigirMarcaIndaiaNews(atual.anuncioTitulo || atual.categoria)}
          </p>
        </div>
      </button>
      {banners.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Banner anterior"
            onClick={() => setIndice((i) => (i - 1 + banners.length) % banners.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Próximo banner"
            onClick={() => setIndice((i) => (i + 1) % banners.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
};

function dataHojeSP(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function formatarDataPtBr(isoYmd: string): string {
  const m = isoYmd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoYmd;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

const REGEX_EVENTO_EXCLUIR_POLICIA_ACIDENTE =
  /\b(acidente|colisao|colis[aã]o|batida|atropelamento|capotamento|morto|morte|morreu|obito|[oó]bito|ferido|vitima|v[ií]tima|baleado|homicidio|homic[ií]dio|assassinato|roubo|furto|assalto|prisao|pris[aã]o|preso|policia|pol[ií]cia|gcm|guarda civil|bombeiro|ocorrencia|ocorr[eê]ncia|delegacia|incendio|inc[eê]ndio|tragedia|trag[eé]dia|crime|transito|tr[aâ]nsito|interditad[ao]|colidiu|capotou|samu|resgate)\b/i;

const REGEX_EVENTO_REGIAO_LOCAL =
  /\b(indaiatuba|salto|itu|elias fausto|monte mor|campinas|parque ecol[oó]gico|parque do mirim|ciaei|casar[aã]o pau preto|sala acu[nñ]a|parque da crian[cç]a|centro esportivo|teatro municipal)\b/i;

const REGEX_EVENTO_PALAVRA_CHAVE =
  /\b(feira|show|festival|teatro|cinema|espet[aá]culo|exposic[aã]o|exposicao|campeonato|corrida|maratona|torneio|recital|orquestra|musica|m[uú]sica|apresenta[cç][aã]o|oficina cultural|virada cultural)\b/i;

function extrairDetalhesEventoNoticia(
  n: NoticiaRealItem,
  hojeIso: string
): { dataIso: string; hora: string; local: string } | null {
  const bruto = `${n.titulo} ${n.resumo}`;
  if (REGEX_EVENTO_EXCLUIR_POLICIA_ACIDENTE.test(bruto)) return null;
  if (!REGEX_EVENTO_REGIAO_LOCAL.test(bruto)) return null;
  if (!REGEX_EVENTO_PALAVRA_CHAVE.test(bruto) && n.categoria !== 'Cultura' && n.categoria !== 'Esporte') {
    return null;
  }

  // Exige horário explícito (ex: 19h30, 19:30, 20h)
  const mHora = bruto.match(/\b([01]?\d|2[0-3])\s*(?::|h)\s*([0-5]\d)?\b/i);
  if (!mHora) return null;
  const hh = mHora[1].padStart(2, '0');
  const mm = (mHora[2] || '00').padStart(2, '0');
  const hora = `${hh}:${mm}`;

  // Exige data futura explícita DD/MM/YYYY ou DD/MM
  const mDataFull = bruto.match(/\b([0-3]?\d)\/([01]?\d)\/(20\d{2})\b/);
  const mDataCurta = !mDataFull ? bruto.match(/\b([0-3]?\d)\/([01]?\d)\b/) : null;
  let dataIso = '';
  const anoAtual = hojeIso.slice(0, 4);
  if (mDataFull) {
    dataIso = `${mDataFull[3]}-${mDataFull[2].padStart(2, '0')}-${mDataFull[1].padStart(2, '0')}`;
  } else if (mDataCurta) {
    dataIso = `${anoAtual}-${mDataCurta[2].padStart(2, '0')}-${mDataCurta[1].padStart(2, '0')}`;
  }
  if (!dataIso || dataIso < hojeIso) return null;

  const mLocal = bruto.match(
    /\b(?:no|na|em)\s+((?:Parque|Teatro|CIAEI|Casar[aã]o|Pra[cç]a|Est[aá]dio|Gin[aá]sio|Audit[oó]rio|Centro|Espa[cç]o|Arena)[^.,;!?]{3,45})/i
  );
  const local = mLocal ? mLocal[1].trim() : 'Indaiatuba e região';
  return { dataIso, hora, local };
}

interface SecaoSegmentoEventosProps {
  eventosPortal?: EventoPortal[];
  noticias: NoticiaRealItem[];
  comercios: Comercio[];
  usuarioLogado?: boolean;
  tokenUsuario?: string;
  onEventoCriado?: (eventos: EventoPortal[]) => void;
  onIrCadastro: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoEventos: React.FC<SecaoSegmentoEventosProps> = ({
  eventosPortal = [],
  noticias,
  comercios,
  usuarioLogado = false,
  tokenUsuario = '',
  onEventoCriado,
  onIrCadastro,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.eventos;
  const hojeIso = useMemo(() => dataHojeSP(), []);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');
  const [modalAberto, setModalAberto] = useState(false);

  const [evTitulo, setEvTitulo] = useState('');
  const [evCategoria, setEvCategoria] = useState<'Cultura' | 'Shows e Feiras' | 'Esportes'>('Cultura');
  const [evData, setEvData] = useState(hojeIso);
  const [evHora, setEvHora] = useState('19:00');
  const [evLocal, setEvLocal] = useState('');
  const [evCidade, setEvCidade] = useState('Indaiatuba');
  const [evDescricao, setEvDescricao] = useState('');
  const [salvandoEv, setSalvandoEv] = useState(false);
  const [erroEv, setErroEv] = useState('');

  const categorias = ['Todos', 'Cultura', 'Shows e Feiras', 'Esportes'];

  const itens = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const listaEventos: Array<{
      id: string;
      titulo: string;
      resumo: string;
      fonte: string;
      categoria: 'Cultura' | 'Shows e Feiras' | 'Esportes';
      imagem?: string;
      link?: string;
      dataIso: string;
      dataFormatada: string;
      hora: string;
      local: string;
    }> = [];

    for (const ev of eventosPortal) {
      if (!ev.data || ev.data < hojeIso || !ev.hora || !ev.local) continue;
      if (REGEX_EVENTO_EXCLUIR_POLICIA_ACIDENTE.test(`${ev.titulo} ${ev.descricao}`)) continue;
      listaEventos.push({
        id: ev.id,
        titulo: ev.titulo,
        resumo: ev.descricao,
        fonte: ev.fonteNome || ev.cidade,
        categoria: ev.categoria,
        imagem: ev.imagem,
        link: ev.linkOriginal,
        dataIso: ev.data,
        dataFormatada: formatarDataPtBr(ev.data),
        hora: ev.hora,
        local: `${ev.local} · ${ev.cidade}`,
      });
    }

    for (const n of noticias) {
      const det = extrairDetalhesEventoNoticia(n, hojeIso);
      if (!det) continue;
      const texto = `${n.titulo} ${n.resumo} ${n.categoria}`.toLowerCase();
      const cat: 'Cultura' | 'Shows e Feiras' | 'Esportes' =
        n.categoria === 'Esporte' || /\b(corrida|maratona|campeonato|torneio|esporte)\b/.test(texto)
          ? 'Esportes'
          : /\b(feira|show|festival|m[uú]sica)\b/.test(texto)
            ? 'Shows e Feiras'
            : 'Cultura';
      listaEventos.push({
        id: `not-${n.id}`,
        titulo: n.titulo,
        resumo: n.resumo,
        fonte: n.fonteNome,
        categoria: cat,
        imagem: n.fotoUrl,
        link: n.linkOriginal,
        dataIso: det.dataIso,
        dataFormatada: formatarDataPtBr(det.dataIso),
        hora: det.hora,
        local: det.local,
      });
    }

    return listaEventos
      .filter((it) => {
        if (categoria !== 'Todos' && it.categoria !== categoria) return false;
        if (!q) return true;
        return `${it.titulo} ${it.resumo} ${it.local} ${it.fonte}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.dataIso.localeCompare(b.dataIso) || a.hora.localeCompare(b.hora));
  }, [eventosPortal, noticias, hojeIso, busca, categoria]);

  const salvarEvento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitulo.trim() || !evData || !evHora.trim() || !evLocal.trim()) {
      setErroEv('Preencha nome do evento, data futura, horário e local.');
      return;
    }
    if (evData < hojeIso) {
      setErroEv('Escolha uma data de hoje ou futura.');
      return;
    }
    if (REGEX_EVENTO_EXCLUIR_POLICIA_ACIDENTE.test(`${evTitulo} ${evDescricao}`)) {
      setErroEv('Ocorrências policiais ou acidentes não podem ser publicados em Eventos.');
      return;
    }
    const mod = verificarXingamentoOuOfensaLocal(`${evTitulo} ${evLocal} ${evDescricao}`);
    if (!mod.permitido) {
      setErroEv(mod.motivo || 'Texto não permitido.');
      return;
    }
    setSalvandoEv(true);
    setErroEv('');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
        headers['X-Requested-With'] = 'XMLHttpRequest';
      }
      const resp = await fetch('/api/eventos', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          titulo: evTitulo.trim(),
          categoria: evCategoria,
          data: evData,
          hora: evHora.trim(),
          local: evLocal.trim(),
          cidade: evCidade,
          descricao: evDescricao.trim(),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        eventos?: EventoPortal[];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível divulgar o evento.');
      }
      if (Array.isArray(payload.eventos)) {
        onEventoCriado?.(payload.eventos);
      }
      setEvTitulo('');
      setEvLocal('');
      setEvDescricao('');
      setModalAberto(false);
    } catch (err) {
      setErroEv(err instanceof Error ? err.message : 'Erro ao divulgar evento.');
    } finally {
      setSalvandoEv(false);
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal
        segmentoId="eventos"
        acaoExtra={
          <button
            type="button"
            onClick={() => {
              setErroEv('');
              setModalAberto(true);
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Divulgar evento</span>
          </button>
        }
      />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categorias.map((cat) => {
            const ativo = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                  ativo
                    ? 'bg-orange-500 border-orange-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-orange-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {itens.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <Calendar className="w-8 h-8 text-orange-500 mx-auto" />
            <p className="text-base font-black text-slate-900">
              Nenhum evento futuro confirmado no momento.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Aqui aparecem somente eventos reais com data futura, horário e local em Indaiatuba e região (Cultura, Shows e Feiras, Esportes).
            </p>
            <button
              type="button"
              onClick={() => {
                setErroEv('');
                setModalAberto(true);
              }}
              className="min-h-[42px] px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-black cursor-pointer"
            >
              Divulgar evento
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {itens.map((ev) => (
              <article
                key={ev.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
              >
                {ev.imagem && (
                  <img
                    src={ev.imagem}
                    alt={ev.titulo}
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover bg-slate-100"
                  />
                )}
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-800">
                      {ev.categoria}
                    </span>
                    <span className="text-orange-700 font-black inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {ev.dataFormatada} · {ev.hora}
                      </span>
                    </span>
                  </div>
                  <h2 className="text-base font-black text-slate-950 leading-snug line-clamp-2">
                    {corrigirMarcaIndaiaNews(ev.titulo)}
                  </h2>
                  <p className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span className="truncate">{ev.local}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 flex-1">
                    {corrigirMarcaIndaiaNews(ev.resumo)}
                  </p>
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-500 truncate">
                      {ev.fonte}
                    </span>
                    {ev.link && (
                      <a
                        href={ev.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>Ver mais</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black text-slate-950">Divulgar evento</h2>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!usuarioLogado ? (
              <div className="space-y-3 text-center py-2">
                <p className="text-sm font-medium text-slate-700">
                  Entre ou faça seu cadastro no INDAIÁ NEWS para divulgar um evento com data, horário e local.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalAberto(false);
                    onIrCadastro();
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-black cursor-pointer"
                >
                  Fazer cadastro ou entrar
                </button>
              </div>
            ) : (
              <form onSubmit={salvarEvento} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Nome do evento *</label>
                  <input
                    type="text"
                    value={evTitulo}
                    onChange={(e) => setEvTitulo(e.target.value)}
                    placeholder="Ex: Feira Cultural no Parque Ecológico"
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Categoria *</label>
                    <select
                      value={evCategoria}
                      onChange={(e) =>
                        setEvCategoria(e.target.value as 'Cultura' | 'Shows e Feiras' | 'Esportes')
                      }
                      className="w-full h-11 px-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="Cultura">Cultura</option>
                      <option value="Shows e Feiras">Shows e Feiras</option>
                      <option value="Esportes">Esportes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Data futura *</label>
                    <input
                      type="date"
                      min={hojeIso}
                      value={evData}
                      onChange={(e) => setEvData(e.target.value)}
                      className="w-full h-11 px-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Horário *</label>
                    <input
                      type="time"
                      value={evHora}
                      onChange={(e) => setEvHora(e.target.value)}
                      className="w-full h-11 px-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Local *</label>
                    <input
                      type="text"
                      value={evLocal}
                      onChange={(e) => setEvLocal(e.target.value)}
                      placeholder="Ex: Parque Ecológico / CIAEI"
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Cidade *</label>
                    <select
                      value={evCidade}
                      onChange={(e) => setEvCidade(e.target.value)}
                      className="w-full h-11 px-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="Indaiatuba">Indaiatuba</option>
                      <option value="Salto">Salto</option>
                      <option value="Itu">Itu</option>
                      <option value="Elias Fausto">Elias Fausto</option>
                      <option value="Monte Mor">Monte Mor</option>
                      <option value="Campinas">Campinas</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Descrição</label>
                  <textarea
                    rows={3}
                    value={evDescricao}
                    onChange={(e) => setEvDescricao(e.target.value)}
                    placeholder="Atrações, entrada gratuita ou informações importantes..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                {erroEv && <p className="text-xs font-bold text-red-700">{erroEv}</p>}
                <button
                  type="submit"
                  disabled={salvandoEv}
                  className="w-full min-h-[46px] rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-black cursor-pointer disabled:opacity-60"
                >
                  {salvandoEv ? 'Publicando evento...' : 'Publicar evento'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface SecaoSegmentoCuponsProps {
  cupons?: CupomEmpresa[];
  comercios: Comercio[];
  usuarioLogadoId?: string;
  usuarioLogadoTipo?: 'Monetizador' | 'Comercio' | 'Colunista';
  planoAtivoEmpresa?: 'ouro' | 'rubi' | null;
  tokenUsuario?: string;
  onCupomCriado?: (cupons: CupomEmpresa[]) => void;
  onIrCadastro: () => void;
  onVerComercio: (comercio: Comercio) => void;
  onVisualizarEmpresa?: (comercioId: string, origem: OrigemVisualizacaoComercio) => void;
}

export const SecaoSegmentoCupons: React.FC<SecaoSegmentoCuponsProps> = ({
  cupons = [],
  comercios,
  usuarioLogadoId,
  usuarioLogadoTipo,
  planoAtivoEmpresa = null,
  tokenUsuario = '',
  onCupomCriado,
  onIrCadastro,
  onVerComercio,
  onVisualizarEmpresa,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.cupons;
  const hojeIso = useMemo(() => dataHojeSP(), []);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [codigoCopiado, setCodigoCopiado] = useState('');
  const [modalCriarAberto, setModalCriarAberto] = useState(false);

  const [cpTitulo, setCpTitulo] = useState('');
  const [cpDesconto, setCpDesconto] = useState('');
  const [cpCodigo, setCpCodigo] = useState('');
  const [cpValidade, setCpValidade] = useState(hojeIso);
  const [cpRegras, setCpRegras] = useState('');
  const [salvandoCp, setSalvandoCp] = useState(false);
  const [erroCp, setErroCp] = useState('');

  const podeCriarCupomEmpresa = Boolean(
    tokenUsuario &&
      usuarioLogadoId &&
      usuarioLogadoTipo === 'Comercio' &&
      (planoAtivoEmpresa === 'ouro' || planoAtivoEmpresa === 'rubi') &&
      comercios.some((c) => c.id === usuarioLogadoId)
  );

  const cuponsReaisAtivos = useMemo(() => {
    const mapaComercios = new Map(comercios.map((c) => [c.id, c]));
    return cupons.filter((cp) => {
      if (!cp?.desconto?.trim() || !cp.codigo?.trim() || !cp.validade?.trim()) return false;
      if (cp.validade < hojeIso) return false;
      return mapaComercios.has(cp.comercioId);
    });
  }, [cupons, comercios, hojeIso]);

  const categorias = useMemo(() => {
    const base = new Set<string>(['Todas']);
    cuponsReaisAtivos.forEach((cp) => {
      if (cp.comercioCategoria) base.add(cp.comercioCategoria);
    });
    return Array.from(base).slice(0, 8);
  }, [cuponsReaisAtivos]);

  const cuponsFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return cuponsReaisAtivos.filter((cp) => {
      if (categoria !== 'Todas' && cp.comercioCategoria !== categoria) return false;
      if (!q) return true;
      return `${cp.comercioNome} ${cp.titulo} ${cp.desconto} ${cp.codigo} ${cp.comercioCategoria || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [cuponsReaisAtivos, busca, categoria]);

  const copiarCodigo = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
    } catch {
      // fallback silencioso
    }
    setCodigoCopiado(codigo);
    window.setTimeout(() => {
      setCodigoCopiado((atual) => (atual === codigo ? '' : atual));
    }, 2000);
  };

  const criarCupomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpTitulo.trim() || !cpDesconto.trim() || cpCodigo.trim().length < 3 || cpValidade < hojeIso) {
      setErroCp('Preencha promoção, desconto, código (mín. 3 letras/números) e validade futura.');
      return;
    }
    setSalvandoCp(true);
    setErroCp('');
    try {
      const resp = await fetch('/api/cupons', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          titulo: cpTitulo.trim(),
          desconto: cpDesconto.trim(),
          codigo: cpCodigo.trim().toUpperCase(),
          validade: cpValidade,
          regras: cpRegras.trim(),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        cupons?: CupomEmpresa[];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Erro ao salvar cupom.');
      }
      if (Array.isArray(payload.cupons)) {
        onCupomCriado?.(payload.cupons);
      }
      setCpTitulo('');
      setCpDesconto('');
      setCpCodigo('');
      setCpRegras('');
      setModalCriarAberto(false);
    } catch (err) {
      setErroCp(err instanceof Error ? err.message : 'Erro ao criar cupom.');
    } finally {
      setSalvandoCp(false);
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal
        segmentoId="cupons"
        acaoExtra={
          <button
            type="button"
            onClick={() => {
              setErroCp('');
              setModalCriarAberto(true);
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Ticket className="w-4 h-4 shrink-0" />
            <span>Criar cupom</span>
          </button>
        }
      />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {categorias.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categorias.map((cat) => {
              const ativo = categoria === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoria(cat)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                    ativo
                      ? 'bg-[#EA580C] border-red-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-orange-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {cuponsFiltrados.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <Ticket className="w-8 h-8 text-[#EA580C] mx-auto" />
            <p className="text-base font-black text-slate-900">
              Nenhum cupom ativo no momento.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Aqui aparecem somente cupons reais com desconto, código e validade criados por empresas cadastradas no INDAIÁ NEWS.
            </p>
            <button
              type="button"
              onClick={() => {
                setErroCp('');
                setModalCriarAberto(true);
              }}
              className="min-h-[42px] px-5 rounded-xl bg-[#EA580C] hover:bg-red-600 text-white text-sm font-black cursor-pointer"
            >
              Criar cupom da minha empresa
            </button>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {cuponsFiltrados.map((cp) => {
              const empresa = comercios.find((c) => c.id === cp.comercioId);
              const copiado = codigoCopiado === cp.codigo;
              return (
                <article
                  key={cp.id}
                  className="bg-white border-2 border-dashed border-orange-300 rounded-2xl p-4 shadow-xs flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {cp.comercioCategoria && (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-orange-50 text-red-700 text-[10px] font-black uppercase">
                          {cp.comercioCategoria}
                        </span>
                      )}
                      <h2 className="text-base font-black text-slate-950 mt-1 truncate">
                        {corrigirMarcaIndaiaNews(cp.comercioNome)}
                      </h2>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white text-xs font-black whitespace-nowrap inline-flex items-center gap-1 shrink-0">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{corrigirMarcaIndaiaNews(cp.desconto)}</span>
                    </span>
                  </div>

                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-black text-slate-900">
                      {corrigirMarcaIndaiaNews(cp.titulo)}
                    </p>
                    {cp.regras && (
                      <p className="text-xs text-slate-600">{corrigirMarcaIndaiaNews(cp.regras)}</p>
                    )}
                  </div>

                  <div className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase text-orange-800">
                        Código do cupom
                      </p>
                      <p className="text-base font-black tracking-wider text-slate-950">
                        {cp.codigo}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onVisualizarEmpresa?.(cp.comercioId, 'cupom');
                        void copiarCodigo(cp.codigo);
                      }}
                      className="min-h-[34px] px-3 rounded-lg bg-white hover:bg-orange-100 border border-orange-300 text-slate-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiado ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-600" />
                    <span>Válido até {formatarDataPtBr(cp.validade)}</span>
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    {empresa && (
                      <button
                        type="button"
                        onClick={() => {
                          onVisualizarEmpresa?.(cp.comercioId, 'cupom');
                          onVerComercio(empresa);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        Ver empresa
                      </button>
                    )}
                    <a
                      href={formatarWhatsappLink(
                        cp.comercioWhatsapp || empresa?.whatsapp || '',
                        `Olá! Quero usar o cupom *${cp.codigo}* (${cp.desconto}) que vi no INDAIÁ NEWS!`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onVisualizarEmpresa?.(cp.comercioId, 'cupom')}
                      className="flex-1 min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Usar no WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {modalCriarAberto && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black text-slate-950">Criar cupom da empresa</h2>
              <button
                type="button"
                onClick={() => setModalCriarAberto(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!podeCriarCupomEmpresa ? (
              <div className="space-y-3 text-center py-2">
                <p className="text-sm font-medium text-slate-700">
                  Cupons de desconto são exclusivos para empresas com pagamento confirmado pelo ADM (Plano Ouro ou Plano Rubi).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalCriarAberto(false);
                    onIrCadastro();
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-[#EA580C] hover:bg-red-600 text-white text-sm font-black cursor-pointer"
                >
                  Cadastrar ou entrar como Empresa
                </button>
              </div>
            ) : (
              <form onSubmit={criarCupomSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    O que tem desconto? *
                  </label>
                  <input
                    type="text"
                    value={cpTitulo}
                    onChange={(e) => setCpTitulo(e.target.value)}
                    placeholder="Ex: Combo Pizza Grande + Refrigerante"
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Desconto *</label>
                    <input
                      type="text"
                      value={cpDesconto}
                      onChange={(e) => setCpDesconto(e.target.value)}
                      placeholder="Ex: 20% OFF"
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Código *</label>
                    <input
                      type="text"
                      value={cpCodigo}
                      onChange={(e) =>
                        setCpCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
                      }
                      placeholder="Ex: PIZZA20"
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-black uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Validade *</label>
                  <input
                    type="date"
                    min={hojeIso}
                    value={cpValidade}
                    onChange={(e) => setCpValidade(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Regras (opcional)
                  </label>
                  <input
                    type="text"
                    value={cpRegras}
                    onChange={(e) => setCpRegras(e.target.value)}
                    placeholder="Ex: Válido para retirada no balcão"
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                {erroCp && <p className="text-xs font-bold text-red-700">{erroCp}</p>}
                <button
                  type="submit"
                  disabled={salvandoCp}
                  className="w-full min-h-[46px] rounded-xl bg-[#EA580C] hover:bg-red-600 text-white text-sm font-black cursor-pointer disabled:opacity-60"
                >
                  {salvandoCp ? 'Salvando cupom...' : 'Publicar cupom'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface SecaoSegmentoEspecialistasProps {
  servicos: ServicoAutonomo[];
  comercios: Comercio[];
  especialistas?: EspecialistaPerfil[];
  onQueroSerEspecialista: () => void;
  onEntrarEspecialista: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoEspecialistas: React.FC<SecaoSegmentoEspecialistasProps> = ({
  servicos,
  comercios,
  especialistas = [],
  onQueroSerEspecialista,
  onEntrarEspecialista,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.especialistas;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = ['Todos', 'Saúde', 'Beleza e Estética', 'Educação', 'Direito', 'Outros'];

  const itens = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const classificar = (txt: string) => {
      const t = txt.toLowerCase();
      if (/medic|dent|odonto|psicolog|fisio|nutri|saude|saúde|clinic|clínic|terap|enferm|fono/.test(t))
        return 'Saúde';
      if (/estetic|estétic|cabel|barbe|manic|podolog|sobranc|massag|beleza|salao|salão/.test(t))
        return 'Beleza e Estética';
      if (/prof|aula|curso|escola|idioma|ingles|inglês|educa/.test(t)) return 'Educação';
      if (/advog|direit|jurid|juríd|oab/.test(t)) return 'Direito';
      return 'Outros';
    };

    const lista: Array<{
      id: string;
      nome: string;
      titulo: string;
      descricao: string;
      whatsapp: string;
      categoria: string;
      foto?: string;
      fotoCover?: boolean;
      fotosTrabalhos?: string[];
      videoApresentacaoUrl?: string;
      origemComercio?: Comercio;
    }> = [];

    for (const esp of especialistas) {
      if (esp.statusAprovacao !== 'aprovado' || esp.pagamentoConfirmado !== true) continue;
      lista.push({
        id: `esp-${esp.id}`,
        nome: esp.nome,
        titulo: esp.area,
        descricao: esp.descricao,
        whatsapp: esp.whatsapp,
        categoria: esp.area || 'Outros',
        foto: esp.foto,
        fotoCover: true,
        fotosTrabalhos: esp.fotosTrabalhos,
        videoApresentacaoUrl: esp.videoApresentacaoUrl,
      });
    }

    for (const s of servicos) {
      const profissaoTxt = String(s.profissao || 'Especialista');
      const base = `${profissaoTxt} ${s.descricao}`;
      lista.push({
        id: `srv-${s.id}`,
        nome: s.nome,
        titulo: profissaoTxt,
        descricao: s.descricao,
        whatsapp: s.whatsapp,
        categoria: classificar(base),
        foto: s.foto || s.fotoProfissional,
      });
    }

    for (const c of comercios) {
      const base = `${c.categoria} ${c.nome} ${c.descricao}`;
      const cat = classificar(base);
      if (
        cat !== 'Outros' ||
        c.categoria === 'Salões de Beleza' ||
        c.categoria === 'Barbearias' ||
        c.categoria === 'Profissionais Liberais'
      ) {
        lista.push({
          id: `com-${c.id}`,
          nome: c.nome,
          titulo: c.categoria,
          descricao: c.descricao || c.anuncioTexto || '',
          whatsapp: c.whatsapp,
          categoria: cat,
          foto: c.foto,
          origemComercio: c,
        });
      }
    }

    return lista.filter((it) => {
      if (categoria !== 'Todos' && it.categoria !== categoria) return false;
      if (!q) return true;
      return `${it.nome} ${it.titulo} ${it.descricao} ${it.categoria}`.toLowerCase().includes(q);
    });
  }, [especialistas, servicos, comercios, busca, categoria]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="especialistas" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categorias.map((cat) => {
            const ativo = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                  ativo
                    ? 'bg-purple-600 border-purple-700 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-purple-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {itens.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
            <Sparkles className="w-8 h-8 text-purple-600 mx-auto" />
            <p className="text-base sm:text-lg font-black text-slate-900">
              Nenhum especialista encontrado nesta categoria.
            </p>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
              É especialista em Indaiatuba? Divulgue seu trabalho, poste conteúdos e receba clientes pelo WhatsApp.
            </p>
            <div className="flex flex-col items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onQueroSerEspecialista}
                className="min-h-[52px] px-8 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white text-base font-black cursor-pointer shadow-sm transition-colors"
              >
                Quero ser Especialista
              </button>
              <button
                type="button"
                onClick={onEntrarEspecialista}
                className="min-h-[48px] px-7 rounded-2xl bg-white hover:bg-purple-50 border-2 border-purple-700 text-purple-800 text-sm sm:text-base font-black cursor-pointer transition-colors"
              >
                Já sou Especialista - Entrar
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {itens.map((it) => (
              <article
                key={it.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-3">
                  {it.foto ? (
                    <div
                      className={`w-12 h-12 rounded-full overflow-hidden border border-purple-200 shrink-0 flex items-center justify-center ${
                        it.fotoCover ? 'bg-purple-50' : 'bg-[#0B3D24] p-1.5'
                      }`}
                    >
                      <img
                        src={it.foto}
                        alt={it.nome}
                        className={`w-full h-full ${it.fotoCover ? 'object-cover' : 'object-contain'}`}
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 font-black flex items-center justify-center shrink-0">
                      {it.nome.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 text-[10px] font-black uppercase">
                      {it.categoria}
                    </span>
                    <h2 className="text-base font-black text-slate-950 truncate">
                      {corrigirMarcaIndaiaNews(it.nome)}
                    </h2>
                    <p className="text-xs font-semibold text-slate-500 truncate">{it.titulo}</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 flex-1">
                  {corrigirMarcaIndaiaNews(it.descricao)}
                </p>
                {it.fotosTrabalhos && it.fotosTrabalhos.length > 0 && (
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {it.fotosTrabalhos.slice(0, 3).map((fotoTrab, idx) => (
                      <img
                        key={`${it.id}-trab-${idx}`}
                        src={fotoTrab}
                        alt={`Trabalho de ${it.nome}`}
                        className="w-full h-16 rounded-lg object-cover border border-slate-200"
                      />
                    ))}
                  </div>
                )}
                {it.videoApresentacaoUrl && (
                  <video
                    src={it.videoApresentacaoUrl}
                    controls
                    preload="metadata"
                    className="w-full max-h-44 rounded-xl bg-black border border-slate-200"
                  />
                )}
                <div className="flex items-center gap-2 pt-1">
                  {it.origemComercio && (
                    <button
                      type="button"
                      onClick={() => onVerComercio(it.origemComercio!)}
                      className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Ver
                    </button>
                  )}
                  <a
                    href={formatarWhatsappLink(
                      it.whatsapp,
                      `Olá ${it.nome}! Vi seu perfil em Especialistas no INDAIÁ NEWS — Portal de Indaiatuba.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SecaoSegmentoClassificadosProps {
  publicacoes: Publicacao[];
  comercios: Comercio[];
  onPostar: () => void;
  onVerComercio: (comercio: Comercio) => void;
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
  codigoIndicacaoUsuario?: string;
  usuarioLogadoId?: string;
  usuarioLogadoNome?: string;
  usuarioLogadoFoto?: string;
  onSolicitarLogin: () => void;
  onEditar?: (pub: Publicacao) => void;
  onExcluir?: (id: string) => Promise<void>;
}

export const SecaoSegmentoClassificados: React.FC<SecaoSegmentoClassificadosProps> = ({
  publicacoes,
  comercios,
  onPostar,
  onVerComercio,
  curtidasIds,
  amadasIds,
  apoiadasIds,
  onCurtir,
  onAmei,
  onApoiar,
  onComentar,
  onVisualizar,
  codigoIndicacaoUsuario,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
  onEditar,
  onExcluir,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.classificados;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = useMemo(() => {
    const set = new Set<string>(['Todos']);
    publicacoes.forEach((p) => {
      if (p.categoria && p.categoria !== 'Voz do Povo') set.add(p.categoria);
    });
    return Array.from(set).slice(0, 8);
  }, [publicacoes]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return publicacoes.filter((p) => {
      if (p.tipo === 'voz_do_povo') return false;
      if (categoria !== 'Todos' && p.categoria !== categoria) return false;
      if (!q) return true;
      return `${p.autorNome} ${p.titulo || ''} ${p.texto || ''} ${p.categoria || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [publicacoes, busca, categoria]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal
        segmentoId="classificados"
        acaoExtra={
          <button
            type="button"
            onClick={onPostar}
            className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap shadow-sm"
          >
            Postar anúncio
          </button>
        }
      />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categorias.map((cat) => {
            const ativo = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                  ativo
                    ? 'bg-teal-700 border-teal-800 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtradas.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <p className="text-base font-black text-slate-900">
              Nenhum classificado encontrado.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Publique um achado, produto ou novidade real de Indaiatuba agora mesmo.
            </p>
            <button
              type="button"
              onClick={onPostar}
              className="min-h-[42px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-black cursor-pointer"
            >
              Postar anúncio
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            {filtradas.map((pub) => (
              <PublicacaoCard
                key={pub.id}
                publicacao={pub}
                curtidaPorMim={curtidasIds.has(pub.id)}
                amadaPorMim={amadasIds.has(pub.id)}
                apoiadaPorMim={apoiadasIds.has(pub.id)}
                onCurtir={onCurtir}
                onAmei={onAmei}
                onApoiar={onApoiar}
                onComentar={onComentar}
                onVisualizar={onVisualizar}
                codigoIndicacaoUsuario={codigoIndicacaoUsuario}
                usuarioLogadoId={usuarioLogadoId}
                usuarioLogadoNome={usuarioLogadoNome}
                usuarioLogadoFoto={usuarioLogadoFoto}
                onSolicitarLogin={onSolicitarLogin}
                onEditar={onEditar}
                onExcluir={onExcluir}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SecaoSegmentoTurismoProps {
  noticias: NoticiaRealItem[];
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onCadastrarComercio: () => void;
}

interface PontoTuristicoItem {
  id: string;
  nome: string;
  categoria: string;
  foto?: string;
  endereco: string;
  horario?: string;
  telefone?: string;
  descricao: string;
  fonteNome?: string;
  fonteUrl?: string;
  siteRotulo?: string;
  siteUrl?: string;
}

const PONTOS_TURISTICOS_INDAIATUBA: PontoTuristicoItem[] = [
  {
    id: 'parque-da-crianca',
    nome: 'Parque da Criança',
    categoria: 'Lazer em Família',
    foto: imgParqueCrianca,
    endereco: 'Av. Eng. Fábio Roberto Barnabé, altura do nº 3379 – Jardim do Vale, Indaiatuba - SP',
    horario:
      'Área seca: quarta a domingo, das 8h às 18h. Parque aquático (gratuito com agendamento prévio): 9h às 12h e 13h30 às 16h30.',
    descricao:
      'Playground, labirinto verde, tirolesa, quiosques para piquenique e parque aquático infantil com piscinas e toboágua.',
    fonteNome: 'Prefeitura de Indaiatuba',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/parque-da-crianca/',
  },
  {
    id: 'parque-ecologico',
    nome: 'Parque Ecológico de Indaiatuba',
    categoria: 'Parques e Natureza',
    foto: imgParqueEcologico,
    endereco: 'Av. Eng. Fábio Roberto Barnabé, s/nº – Indaiatuba - SP',
    horario:
      'Áreas livres abertas ao público (espaços internos como o Parque da Criança têm horário próprio).',
    descricao:
      'Mais de 15 km de pistas de caminhada e ciclovia, quadras esportivas, pista de skate, bicicross, lagos com pedalinhos, Parque PET, bosques, praça de eventos e ginástica ao ar livre.',
    fonteNome: 'Prefeitura de Indaiatuba',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'parque-do-mirim',
    nome: 'Parque do Mirim',
    categoria: 'Parques e Natureza',
    foto: imgParqueMirim,
    endereco: 'Estrada Dr. Rafael Elias José Aun, s/nº – Jardim Reserva Bom Viver, Indaiatuba - SP',
    horario: 'Diariamente, das 6h às 20h (permanência permitida até as 21h).',
    descricao:
      'Represa do rio Capivari-Mirim, pista de caminhada, mirante, deques para pesca, pedalinhos, parquinho infantil, quadras esportivas e academia ao ar livre.',
    fonteNome: 'Prefeitura de Indaiatuba',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'casarao-pau-preto',
    nome: 'Casarão Pau Preto (Museu Municipal Antônio Reginaldo Geiss)',
    categoria: 'Cultura e História',
    foto: imgCasaraoPauPreto,
    endereco: 'Rua Pedro Gonçalves, 477 – Jardim Pau Preto / Centro, Indaiatuba - SP',
    horario: 'Terça a sábado, das 9h às 17h; domingos e feriados, das 9h às 12h. Entrada gratuita.',
    descricao:
      'Patrimônio histórico com acervo e exposições culturais sobre a história de Indaiatuba.',
    fonteNome: 'Prefeitura de Indaiatuba / Cadastro Nacional de Museus',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'museu-ferroviario',
    nome: 'Museu Ferroviário de Indaiatuba',
    categoria: 'Cultura e História',
    foto: imgMuseuFerroviario,
    endereco: 'Praça Newton Prado, s/nº – Centro / Jardim Pompéia, Indaiatuba - SP',
    horario:
      'Segunda a sexta, das 8h às 12h e das 13h30 às 17h; sábados, domingos e feriados, das 9h às 12h. Entrada gratuita.',
    descricao:
      'Antiga Estação Ferroviária de 1880, Locomotiva nº 10 (1874), peças e documentos históricos e Ponto de Informações Turísticas (PIT).',
    fonteNome: 'Prefeitura de Indaiatuba',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'praca-prudente-de-moraes',
    nome: 'Praça Prudente de Moraes',
    categoria: 'Cultura e História',
    foto: imgPracaPrudente,
    endereco: 'Praça Prudente de Moraes, s/nº – Centro, Indaiatuba - SP',
    horario: 'Aberta 24 horas (espaço público livre).',
    descricao:
      'Coreto tradicional, área histórica central ("Praça dos Bancos"), bancos e espaço de convivência.',
    fonteNome: 'Prefeitura de Indaiatuba',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'centro-esportivo-rei-pele',
    nome: 'Centro Esportivo Rei Pelé / Ginásio Rei Pelé',
    categoria: 'Esportes',
    endereco: 'Rua Martinho Lutero, 242, Indaiatuba - SP',
    descricao:
      'Complexo esportivo municipal com ginásio e espaço para práticas esportivas e lazer em Indaiatuba.',
  },
  {
    id: 'centro-esportivo-jose-pedro',
    nome: 'Centro Esportivo Dr. José Pedro C. da Silva',
    categoria: 'Esportes',
    endereco: 'Av. Conceição, 146, Indaiatuba - SP',
    descricao:
      'Centro esportivo municipal voltado a atividades esportivas, lazer e convivência da comunidade.',
  },
  {
    id: 'sesi-indaiatuba-lazer',
    nome: 'SESI Indaiatuba',
    categoria: 'Esportes',
    endereco: 'Av. Francisco de Paula Leite, 2701 – Jardim Califórnia, Indaiatuba - SP',
    horario:
      'Centro de Atividades (Lazer e Clube): seg a sex, das 16h30 às 21h; sáb, dom e feriados, das 8h às 18h. Secretaria: seg a qui 7h15 às 19h; sex 7h15 às 13h e 14h às 17h.',
    telefone: '(19) 3825-4650',
    descricao:
      'Unidade do SESI-SP com escola, centro de atividades esportivas, lazer e piscinas em Indaiatuba.',
    fonteNome: 'sesisp.org.br',
    fonteUrl: 'https://indaiatuba.sesisp.org.br/',
    siteRotulo: 'Site',
    siteUrl: 'https://indaiatuba.sesisp.org.br/',
  },
  {
    id: 'bar-do-bode',
    nome: 'Bar do Bode',
    categoria: 'Gastronomia e Hospedagem',
    endereco: 'Av. Higienópolis, 421 – Jardim Paulista II, Indaiatuba - SP',
    telefone: '(19) 3394-3212',
    descricao: 'Bar e comida nordestina tradicional em Indaiatuba.',
    fonteNome: 'Guia da cidade',
  },
  {
    id: 'pezao-bar',
    nome: 'Pezão Bar',
    categoria: 'Gastronomia e Hospedagem',
    endereco: 'Av. Presidente Kennedy, 1569 – Indaiatuba - SP',
    telefone: '(19) 3835-6508',
    descricao: 'Bar e restaurante tradicional, porções e bebidas.',
    fonteNome: 'Guia da cidade',
  },
  {
    id: 'tradicao-e-brasa-grill',
    nome: 'Tradição e Brasa Grill Churrascaria',
    categoria: 'Gastronomia e Hospedagem',
    endereco: 'Av. Eng. Fábio Roberto Barnabé, 2752 – Indaiatuba - SP',
    telefone: '(19) 3199-7327',
    descricao: 'Churrascaria, carnes nobres e buffet completo.',
    fonteNome: 'Guia da cidade',
  },
  {
    id: 'toca-do-indio',
    nome: 'Toca do Índio',
    categoria: 'Gastronomia e Hospedagem',
    endereco: 'Rua Onze de Junho, 418 – Centro, Indaiatuba - SP',
    telefone: '(19) 3811-0000',
    descricao: 'Bar e restaurante no Centro de Indaiatuba.',
    fonteNome: 'Guia da cidade',
  },
];

export const SecaoSegmentoTurismo: React.FC<SecaoSegmentoTurismoProps> = ({
  noticias,
  comercios,
  onVerComercio,
  onCadastrarComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.turismo;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = [
    'Todos',
    'Parques e Natureza',
    'Cultura e História',
    'Lazer em Família',
    'Esportes',
    'Gastronomia e Hospedagem',
  ];

  const pontosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return PONTOS_TURISTICOS_INDAIATUBA.filter((p) => {
      if (categoria !== 'Todos' && p.categoria !== categoria) return false;
      if (!q) return true;
      return `${p.nome} ${p.categoria} ${p.endereco} ${p.descricao}`.toLowerCase().includes(q);
    });
  }, [busca, categoria]);

  const comerciosTurismo = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const lista = comercios.filter((c) => {
      const txt = `${c.categoria} ${c.nome} ${c.descricao} ${c.anuncioTitulo || ''}`.toLowerCase();
      const ehTurismo =
        /restaurante|pizzaria|lanchonete|lanche|hotel|hospedagem|pousada|bar|sorvete|cafe|café|parque|passeio|turismo/.test(
          txt
        );
      if (!ehTurismo) return false;
      if (
        categoria !== 'Todos' &&
        categoria !== 'Gastronomia e Hospedagem'
      ) {
        return false;
      }
      if (!q) return true;
      return txt.includes(q) || (c.bairro || '').toLowerCase().includes(q);
    });
    return lista;
  }, [comercios, busca, categoria]);

  const noticiasTurismo = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return noticias.filter((n) => {
      const cat = (n.categoria || '').toLowerCase();
      const txt = `${n.titulo || ''} ${n.resumo || ''} ${n.categoria || ''}`.toLowerCase();
      
      // Proibir Trânsito, Meio Ambiente, Segurança, Polícia, Política, Cidade geral
      const proibido = /tr[aâ]nsito|pol[ií]cia|seguran[cç][aã]o|pol[ií]tica|crime|furto|roubo|acidente/i.test(
        txt
      );
      if (proibido) return false;

      // Filtrar estritamente conforme a aba ativa
      if (categoria === 'Gastronomia e Hospedagem') {
        const bateGastron = /gastronomia|restaurante|comida|culin[aá]ria|hotel|pousada|caf[eé]|festival gastron[oô]mico|refei[cç][aã]o/.test(
          txt
        );
        if (!bateGastron) return false;
      } else if (categoria === 'Esportes') {
        const bateEsporte = /esporte|futebol|corrida|campeonato|copa|atletismo|gin[aá]stica|luta|nata[cç][aã]o|basquete|v[oó]lei|gin[aá]sio/.test(
          txt
        );
        if (!bateEsporte) return false;
      } else if (categoria === 'Parques e Natureza') {
        const bateParque = /parque ecol[oó]gico|natureza|represa|mirim|trilha|verde|bosque/.test(txt);
        if (!bateParque) return false;
      } else if (categoria === 'Cultura e História') {
        const bateCultura = /cultura|museu|hist[oó]ria|casar[aã]o|exposi[cç][aã]o|ferrovi[aá]rio|patrim[oô]nio/.test(txt);
        if (!bateCultura) return false;
      } else if (categoria === 'Lazer em Família') {
        const bateFamilia = /crian[cç]a|fam[ií]lia|parque|lazer|passeio|pique-nique|tirolesa/.test(txt);
        if (!bateFamilia) return false;
      } else {
        // 'Todos': aceitar cultura, esporte, turismo ou lazer geral (sem trânsito/polícia)
        const permitido = /parque|turismo|passeio|lazer|museu|cultura|feira|mirim|esporte|futebol|gastronomia|hotel/.test(
          txt
        );
        if (!permitido) return false;
      }

      if (!q) return true;
      return txt.includes(q);
    });
  }, [noticias, busca, categoria]);

  const tituloNoticiasTurismo = useMemo(() => {
    if (categoria === 'Gastronomia e Hospedagem') return 'Notícias de gastronomia e hospedagem';
    if (categoria === 'Esportes') return 'Notícias de esporte';
    if (categoria === 'Parques e Natureza') return 'Notícias de parques e natureza';
    if (categoria === 'Cultura e História') return 'Notícias de cultura e história';
    if (categoria === 'Lazer em Família') return 'Notícias de lazer em família';
    return 'Notícias de cultura e passeios';
  }, [categoria]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="turismo" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categorias.map((cat) => {
            const ativo = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                  ativo
                    ? 'bg-teal-600 border-teal-700 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {pontosFiltrados.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-950">
                Parques, praças, museus e lazer em Indaiatuba
              </h2>
              <span className="text-xs font-bold text-slate-600">
                Endereços e horários conferidos em fontes oficiais
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pontosFiltrados.map((p) => {
                const urlMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  p.endereco
                )}`;
                return (
                  <article
                    key={p.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                  >
                    {p.foto ? (
                      <div className="w-full h-44 sm:h-48 overflow-hidden bg-slate-100 relative">
                        <img
                          src={p.foto}
                          alt={p.nome}
                          className="w-full h-full object-cover object-center"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-white/95 text-teal-800 text-[11px] font-black uppercase shadow-xs">
                          {p.categoria}
                        </span>
                      </div>
                    ) : (
                      <div className="w-full px-4 pt-4 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 text-[11px] font-black uppercase">
                          {p.categoria}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                          <Dumbbell className="w-5 h-5" />
                        </div>
                      </div>
                    )}
                    <div className="p-4 flex flex-col gap-2.5 flex-1">
                      <h3 className="text-base font-black text-slate-950 leading-snug">
                        {p.nome}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {p.descricao}
                      </p>
                      <div className="space-y-1.5 text-xs text-slate-700 pt-1 border-t border-slate-100 flex-1">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                          <span>{p.endereco}</span>
                        </p>
                        {p.horario && (
                          <p className="flex items-start gap-1.5">
                            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                            <span>{p.horario}</span>
                          </p>
                        )}
                        {p.telefone && (
                          <p className="flex items-center gap-1.5 font-bold text-slate-900">
                            <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <a
                              href={`tel:${p.telefone.replace(/\D/g, '')}`}
                              className="hover:underline"
                            >
                              {p.telefone}
                            </a>
                          </p>
                        )}
                        {p.fonteNome && p.fonteUrl && (
                          <p className="text-[11px] text-slate-500 pl-5">
                            Fonte:{' '}
                            <a
                              href={p.fonteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-teal-700 hover:underline"
                            >
                              {p.fonteNome}
                            </a>
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-auto">
                        <a
                          href={urlMapa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MapPin className="w-4 h-4 shrink-0" />
                          <span>Como chegar</span>
                        </a>
                        {p.siteUrl && (
                          <a
                            href={p.siteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-teal-50 border border-teal-600 text-teal-800 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Globe className="w-4 h-4 shrink-0" />
                            <span>{p.siteRotulo || 'Site'}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {comerciosTurismo.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Gastronomia, lazer e hospedagem cadastrados
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {comerciosTurismo.map((c) => (
                <article
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                >
                  <div className="w-full h-36 overflow-hidden">
                    <EmpresaFotoOuIniciais foto={c.foto} nome={c.nome} modo="card" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <span className="self-start px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase">
                      {c.categoria}
                    </span>
                    <h3 className="text-base font-black text-slate-950">
                      {corrigirMarcaIndaiaNews(c.nome)}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 flex-1">
                      {corrigirMarcaIndaiaNews(c.anuncioTitulo || c.descricao || c.bairro)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onVerComercio(c)}
                      className="min-h-[40px] px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-black cursor-pointer"
                    >
                      Ver detalhes
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {noticiasTurismo.length > 0 ? (
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              {tituloNoticiasTurismo}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {noticiasTurismo.slice(0, 4).map((n) => (
                <article
                  key={n.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span className="text-teal-700 uppercase">{n.categoria}</span>
                    <span>{n.dataHoraFormatada}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 line-clamp-2">
                    {n.titulo}
                  </h3>
                  <a
                    href={n.linkOriginal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-black text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 mt-auto"
                  >
                    <span>Ler na fonte</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-600">
            Nenhuma notícia dessa categoria no momento.
          </div>
        )}

        <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase">
              Guia da Cidade
            </span>
            <h3 className="text-lg font-black leading-tight">
              Tem um bar ou restaurante em Indaiatuba?
            </h3>
            <p className="text-xs sm:text-sm text-teal-100 max-w-xl">
              Divulgue seu estabelecimento no INDAIÁ NEWS, poste pratos, cardápio e receba clientes diretamente no seu WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={onCadastrarComercio}
            className="min-h-[46px] px-6 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm font-black cursor-pointer whitespace-nowrap shadow-sm transition-colors"
          >
            Cadastrar Bar ou Restaurante
          </button>
        </div>
      </div>
    </div>
  );
};

interface SecaoSegmentoOrcamentosProps {
  comercios: Comercio[];
  servicos: ServicoAutonomo[];
  onOferecerServico: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoOrcamentos: React.FC<SecaoSegmentoOrcamentosProps> = ({
  comercios,
  servicos,
  onOferecerServico,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.orcamentos;
  const [busca, setBusca] = useState('');
  const [categoriaEscolhida, setCategoriaEscolhida] = useState('Todas');
  const [descricaoPedido, setDescricaoPedido] = useState('');
  const [bairroPedido, setBairroPedido] = useState('');

  const categoriasDisponiveis = useMemo(() => {
    const base = new Set<string>(['Todas']);
    servicos.forEach((s) => {
      if (s.profissao) base.add(String(s.profissao));
    });
    comercios.forEach((c) => {
      if (c.categoria) base.add(c.categoria);
    });
    return Array.from(base).slice(0, 12);
  }, [servicos, comercios]);

  const prestadores = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const itens: Array<{
      id: string;
      nome: string;
      especialidade: string;
      bairro: string;
      whatsapp: string;
      descricao: string;
      comercio?: Comercio;
    }> = [];

    for (const s of servicos) {
      itens.push({
        id: `srv-${s.id}`,
        nome: s.nome,
        especialidade: String(s.profissao || 'Serviço'),
        bairro: s.bairros || 'Indaiatuba',
        whatsapp: s.whatsapp,
        descricao: s.descricao || '',
      });
    }

    for (const c of comercios) {
      itens.push({
        id: `com-${c.id}`,
        nome: c.nome,
        especialidade: c.categoria,
        bairro: c.bairro || 'Indaiatuba',
        whatsapp: c.whatsapp,
        descricao: c.anuncioTitulo || c.descricao || '',
        comercio: c,
      });
    }

    return itens.filter((it) => {
      if (categoriaEscolhida !== 'Todas' && it.especialidade !== categoriaEscolhida) {
        return false;
      }
      if (!q) return true;
      return `${it.nome} ${it.especialidade} ${it.bairro} ${it.descricao}`
        .toLowerCase()
        .includes(q);
    });
  }, [servicos, comercios, busca, categoriaEscolhida]);

  const montarMensagemOrcamento = (nomeAlvo: string) => {
    const partes = [
      `Olá ${nomeAlvo}! Encontrei seu contato em Orçamentos no INDAIÁ NEWS — Indaiatuba.`,
      categoriaEscolhida !== 'Todas' ? `Categoria: ${categoriaEscolhida}` : '',
      bairroPedido.trim() ? `Bairro: ${bairroPedido.trim()}` : '',
      descricaoPedido.trim()
        ? `Preciso de orçamento para: ${descricaoPedido.trim()}`
        : 'Gostaria de solicitar um orçamento.',
    ].filter(Boolean);
    return partes.join('\n');
  };

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal
        segmentoId="orcamentos"
        acaoExtra={
          <button
            type="button"
            onClick={onOferecerServico}
            className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap shadow-sm"
          >
            Cadastrar meu serviço
          </button>
        }
      />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        {/* Card para preparar os detalhes do orçamento e enviar direto para empresas/profissionais */}
        <div className="bg-white border border-amber-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-amber-700">
              Solicitação direta
            </p>
            <h2 className="text-lg font-black text-slate-950">
              Descreva o orçamento que você precisa
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Sua mensagem vai pronta direto para o WhatsApp da empresa ou profissional escolhido abaixo.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={categoriaEscolhida}
              onChange={(e) => setCategoriaEscolhida(e.target.value)}
              aria-label="Selecionar categoria de orçamento"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {categoriasDisponiveis.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Todas' ? 'Todas as categorias' : cat}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={bairroPedido}
              onChange={(e) => setBairroPedido(e.target.value)}
              placeholder="Seu bairro em Indaiatuba"
              className="h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            <input
              type="text"
              value={descricaoPedido}
              onChange={(e) => setDescricaoPedido(e.target.value)}
              placeholder="O que precisa? Ex: troca de disjuntor..."
              className="h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {prestadores.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <p className="text-base font-black text-slate-900">
              Nenhuma empresa ou profissional encontrado nessa categoria.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Limpe os filtros acima ou cadastre seu serviço gratuitamente para receber pedidos de orçamento em Indaiatuba.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {(busca || categoriaEscolhida !== 'Todas') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusca('');
                    setCategoriaEscolhida('Todas');
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
                >
                  Ver todos
                </button>
              )}
              <button
                type="button"
                onClick={onOferecerServico}
                className="min-h-[42px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-black cursor-pointer"
              >
                Cadastrar meu serviço
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {prestadores.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
              >
                <div className="space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 text-[10px] font-black uppercase">
                    {item.especialidade}
                  </span>
                  <h3 className="text-base font-black text-slate-950 truncate">
                    {corrigirMarcaIndaiaNews(item.nome)}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 truncate">
                    {item.bairro} · Indaiatuba
                  </p>
                </div>
                {item.descricao && (
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 flex-1">
                    {corrigirMarcaIndaiaNews(item.descricao)}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-1 mt-auto">
                  {item.comercio && (
                    <button
                      type="button"
                      onClick={() => onVerComercio(item.comercio!)}
                      className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Ver
                    </button>
                  )}
                  <a
                    href={formatarWhatsappLink(
                      item.whatsapp,
                      montarMensagemOrcamento(item.nome)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Pedir Orçamento</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SecaoSegmentoAcademiaProps {
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onCadastrarAcademia: () => void;
}

export const SecaoSegmentoAcademia: React.FC<SecaoSegmentoAcademiaProps> = ({
  comercios,
  onVerComercio,
  onCadastrarAcademia,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.academia;
  const [busca, setBusca] = useState('');

  const academias = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const regexAcademia =
      /academia|fitness|crossfit|pilates|muscula[cç][aã]o|treino|gin[aá]stica|funcional|lutas|jiu|muay|boxe|nata[cç][aã]o/i;

    const filtradas = comercios.filter((c) => {
      if (c.statusAprovacao === 'pendente' || c.statusAprovacao === 'rejeitado') return false;
      const texto = `${c.nome || ''} ${c.categoria || ''} ${c.descricao || ''} ${c.anuncioTitulo || ''} ${c.anuncioTexto || ''}`;
      if (!regexAcademia.test(texto)) return false;
      if (!q) return true;
      return `${c.nome || ''} ${c.bairro || ''} ${c.descricao || ''} ${c.endereco || ''}`
        .toLowerCase()
        .includes(q);
    });

    const pesoPlano = (c: Comercio) => {
      if (c.planoDestaque === 'rubi') return 0;
      if (c.planoDestaque === 'ouro') return 1;
      return 2;
    };

    return [...filtradas].sort((a, b) => {
      const diff = pesoPlano(a) - pesoPlano(b);
      if (diff !== 0) return diff;
      return (a.nome || '').localeCompare(b.nome || '', 'pt-BR');
    });
  }, [comercios, busca]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="academia" onAnunciar={onCadastrarAcademia} />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-600 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {academias.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-800 flex items-center justify-center mx-auto">
              <Dumbbell className="w-8 h-8" />
            </div>
            <p className="text-base sm:text-lg font-black text-slate-950">
              Ainda não há academias cadastradas no Portal.
            </p>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
              Tem academia, estúdio de pilates, funcional ou crossfit em Indaiatuba? Cadastre sua
              academia e apareça para quem procura treinar na cidade.
            </p>
            <button
              type="button"
              onClick={onCadastrarAcademia}
              className="min-h-[50px] px-7 rounded-2xl bg-green-700 hover:bg-green-800 text-white text-sm sm:text-base font-black inline-flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Cadastrar minha academia</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {academias.map((c) => {
              const ehRubi = c.planoDestaque === 'rubi';
              const ehOuro = c.planoDestaque === 'ouro';
              const precoPlano = (c.anuncioPreco || '').trim();
              const horario = (c.horarioFuncionamento || '').trim();
              return (
                <article
                  key={c.id}
                  className={`bg-white rounded-2xl overflow-hidden shadow-xs flex flex-col border-2 ${
                    ehRubi
                      ? 'border-rose-500'
                      : ehOuro
                        ? 'border-amber-400'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="w-full h-44 relative overflow-hidden bg-slate-100">
                    <EmpresaFotoOuIniciais foto={c.foto} nome={c.nome} modo="card" />
                    {(ehRubi || ehOuro) && (
                      <span
                        className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase shadow-xs ${
                          ehRubi ? 'bg-rose-600 text-white' : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {ehRubi ? 'Plano Rubi' : 'Plano Ouro'}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col gap-2.5 flex-1">
                    <h2 className="text-base sm:text-lg font-black text-slate-950 leading-snug">
                      {corrigirMarcaIndaiaNews(c.nome)}
                    </h2>
                    <div className="space-y-1 text-xs sm:text-sm text-slate-700 flex-1">
                      {c.bairro && (
                        <p className="flex items-center gap-1.5 font-semibold">
                          <MapPin className="w-4 h-4 text-green-700 shrink-0" />
                          <span>{c.bairro}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>{horario || 'Consulte o horário no WhatsApp'}</span>
                      </p>
                      <p className="text-sm font-black text-green-800 pt-0.5">
                        {precoPlano || 'Consulte o valor do plano'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => onVerComercio(c)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        Ver
                      </button>
                      {c.whatsapp && (
                        <a
                          href={formatarWhatsappLink(
                            c.whatsapp,
                            `Olá ${c.nome}! Vi sua academia no INDAIÁ NEWS — Portal de Indaiatuba.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface ServicoPublicoItem {
  id: string;
  nome: string;
  destaque?: boolean;
  subtitulo?: string;
  endereco: string;
  horario?: string;
  telefone?: string;
  telefoneExtra?: string;
  observacao?: string;
  fonteNome: string;
  fonteUrl: string;
  linkPrincipalRotulo: string;
  linkPrincipalUrl: string;
  linkSecundarioRotulo?: string;
  linkSecundarioUrl?: string;
}

const SERVICOS_PUBLICOS_INDAIATUBA: ServicoPublicoItem[] = [
  {
    id: 'poupatempo',
    nome: 'Poupatempo Indaiatuba',
    destaque: true,
    subtitulo: 'Parque Mall — Atendimento presencial com agendamento gratuito',
    endereco: 'Rua das Primaveras, 1050 – Jardim Pompéia, Indaiatuba - SP',
    horario: 'Segunda a sexta, das 9h às 17h; sábado, das 9h às 13h',
    observacao: 'Agendamento prévio obrigatório pelo portal oficial ou aplicativo Poupatempo SP.GOV.BR.',
    fonteNome: 'poupatempo.sp.gov.br',
    fonteUrl: 'https://www.poupatempo.sp.gov.br/',
    linkPrincipalRotulo: 'Agendar',
    linkPrincipalUrl: 'https://www.poupatempo.sp.gov.br/',
  },
  {
    id: 'prefeitura',
    nome: 'Prefeitura de Indaiatuba',
    subtitulo: 'Paço Municipal',
    endereco:
      'Av. Eng. Fábio Roberto Barnabé, 2800 – Jardim Esplanada II, Indaiatuba - SP, CEP 13331-900',
    horario: 'Segunda a sexta-feira, das 8h às 17h',
    telefone: '(19) 3834-9000',
    telefoneExtra: '0800 770 7702',
    fonteNome: 'indaiatuba.sp.gov.br',
    fonteUrl: 'https://www.indaiatuba.sp.gov.br/',
    linkPrincipalRotulo: 'Site oficial',
    linkPrincipalUrl: 'https://www.indaiatuba.sp.gov.br/',
  },
  {
    id: 'detran',
    nome: 'Detran-SP Indaiatuba',
    subtitulo: 'Atendimento presencial integrado ao Poupatempo (Parque Mall)',
    endereco: 'Rua das Primaveras, 1050 – Jardim Pompéia, Indaiatuba - SP',
    horario: 'Segunda a sexta, das 9h às 17h; sábado, das 9h às 13h',
    observacao: 'Serviços presenciais de CNH e veículos exigem agendamento prévio pelo Poupatempo.',
    fonteNome: 'detran.sp.gov.br / poupatempo.sp.gov.br',
    fonteUrl: 'https://www.detran.sp.gov.br/',
    linkPrincipalRotulo: 'Agendar no Poupatempo',
    linkPrincipalUrl: 'https://www.poupatempo.sp.gov.br/',
    linkSecundarioRotulo: 'Site Detran-SP',
    linkSecundarioUrl: 'https://www.detran.sp.gov.br/',
  },
  {
    id: 'delegacia-policia',
    nome: 'Delegacia de Polícia de Indaiatuba',
    subtitulo: 'Polícia Civil do Estado de São Paulo',
    endereco: 'Rua Bernardino de Campos, 848, Indaiatuba - SP',
    telefone: '(19) 3875-2011',
    observacao: 'Para ocorrências selecionadas, também é possível registrar Boletim de Ocorrência online sem sair de casa.',
    fonteNome: 'policiacivil.sp.gov.br',
    fonteUrl: 'https://www.policiacivil.sp.gov.br/',
    linkPrincipalRotulo: 'Site oficial',
    linkPrincipalUrl: 'https://www.policiacivil.sp.gov.br/',
    linkSecundarioRotulo: 'Boletim de Ocorrência online',
    linkSecundarioUrl: 'https://www.delegaciaeletronica.policiacivil.sp.gov.br/',
  },
];

export const SecaoSegmentoServicosPublicos: React.FC = () => {
  const seg = MAPA_SEGMENTOS_PORTAL.servicos_publicos;
  const [busca, setBusca] = useState('');

  const itens = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return SERVICOS_PUBLICOS_INDAIATUBA;
    return SERVICOS_PUBLICOS_INDAIATUBA.filter((item) =>
      `${item.nome} ${item.subtitulo || ''} ${item.endereco} ${item.observacao || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [busca]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="servicos_publicos" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-600">
          Informações conferidas em fontes oficiais. Confirme possíveis alterações de horário nos
          canais oficiais de cada órgão.
        </p>

        {itens.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-base font-black text-slate-900">
              Nenhum serviço público encontrado para essa busca.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {itens.map((item) => {
              const urlMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                item.endereco
              )}`;
              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-2xl p-5 shadow-xs flex flex-col gap-3 border-2 ${
                    item.destaque
                      ? 'border-sky-600 md:col-span-2 bg-gradient-to-br from-sky-50/60 to-white'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                        item.destaque ? 'bg-sky-700 text-white' : 'bg-slate-100 text-sky-800'
                      }`}
                    >
                      <Landmark className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      {item.destaque && (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-sky-700 text-white text-[10px] font-black uppercase">
                          Mais procurado
                        </span>
                      )}
                      <h2 className="text-lg sm:text-xl font-black text-slate-950 leading-snug">
                        {item.nome}
                      </h2>
                      {item.subtitulo && (
                        <p className="text-xs sm:text-sm font-semibold text-slate-600">
                          {item.subtitulo}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs sm:text-sm text-slate-800 flex-1">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                      <span>{item.endereco}</span>
                    </p>
                    {item.horario && (
                      <p className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>{item.horario}</span>
                      </p>
                    )}
                    {item.telefone && (
                      <p className="flex flex-wrap items-center gap-2 font-bold text-slate-900">
                        <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <a
                          href={`tel:${item.telefone.replace(/\D/g, '')}`}
                          className="hover:underline"
                        >
                          {item.telefone}
                        </a>
                        {item.telefoneExtra && (
                          <span className="text-slate-600 font-semibold">
                            · Gratuita:{' '}
                            <a
                              href={`tel:${item.telefoneExtra.replace(/\D/g, '')}`}
                              className="text-slate-900 font-bold hover:underline"
                            >
                              {item.telefoneExtra}
                            </a>
                          </span>
                        )}
                      </p>
                    )}
                    {item.observacao && (
                      <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                        {item.observacao}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      Fonte:{' '}
                      <a
                        href={item.fonteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-sky-700 hover:underline"
                      >
                        {item.fonteNome}
                      </a>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 mt-auto">
                    <a
                      href={urlMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Como chegar</span>
                    </a>
                    <a
                      href={item.linkPrincipalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>{item.linkPrincipalRotulo}</span>
                    </a>
                    {item.linkSecundarioUrl && item.linkSecundarioRotulo && (
                      <a
                        href={item.linkSecundarioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-sky-50 border border-sky-700 text-sky-800 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Globe className="w-4 h-4 shrink-0" />
                        <span>{item.linkSecundarioRotulo}</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface EscolaPublicaItem {
  id: string;
  nome: string;
  bairro: string;
  endereco: string;
  telefone?: string;
  tipo: 'municipal' | 'estadual';
}

const ESCOLAS_MUNICIPAIS_INDAIATUBA: EscolaPublicaItem[] = [
  {
    id: 'emeb-aurea-fernandes',
    nome: 'EMEB Prof.ª Áurea Fernandes Corrêa',
    bairro: 'Cidade Nova',
    endereco: 'Rua Regente Feijó, 6 – Cidade Nova, Indaiatuba - SP',
    telefone: '(19) 97106-4115',
    tipo: 'municipal',
  },
  {
    id: 'emeb-elvira-maffei',
    nome: 'EMEB Prof.ª Elvira Maria Maffei',
    bairro: 'Jardim Rêmulo Zoppi',
    endereco: 'Rua Helena Tomasi, 107 – Jardim Rêmulo Zoppi, Indaiatuba - SP',
    telefone: '(19) 3835-4888',
    tipo: 'municipal',
  },
  {
    id: 'emeb-joao-emilio',
    nome: 'EMEB Prof. João Emílio Angelieri',
    bairro: 'Jardim Califórnia / Centro',
    endereco: 'Rua Teotônio Vilela, 136, Indaiatuba - SP',
    telefone: '(19) 3835-6300',
    tipo: 'municipal',
  },
  {
    id: 'emeb-maria-conceicao',
    nome: 'EMEB Prof.ª Maria Conceição Giacomini Bega',
    bairro: 'Cidade Nova I',
    endereco: 'Av. Conceição, s/nº – Cidade Nova I, Indaiatuba - SP',
    telefone: '(19) 3875-9510',
    tipo: 'municipal',
  },
  {
    id: 'emeb-maria-helena',
    nome: 'EMEB Prof.ª Maria Helena da Costa e Silva',
    bairro: 'Parque Campo Bonito',
    endereco: 'Rua Sapucaia, 240 – Parque Campo Bonito, Indaiatuba - SP',
    telefone: '(19) 3816-1470',
    tipo: 'municipal',
  },
  {
    id: 'emeb-miyoji-takahara',
    nome: 'EMEB Miyoji Takahara',
    bairro: 'Jardim Moacyr Arruda',
    endereco: 'Rua Colômbia, 600 – Jardim Moacyr Arruda, Indaiatuba - SP',
    telefone: '(19) 3875-7476',
    tipo: 'municipal',
  },
  {
    id: 'emeb-yolanda-steffen',
    nome: 'EMEB Prof.ª Yolanda Steffen',
    bairro: 'Jardim Tropical',
    endereco: 'Rua Alzira Barnabé, 118 – Jardim Tropical, Indaiatuba - SP',
    telefone: '(19) 3825-0293',
    tipo: 'municipal',
  },
];

const ESCOLAS_ESTADUAIS_INDAIATUBA: EscolaPublicaItem[] = [
  {
    id: 'ee-geraldo-eneas',
    nome: 'EE Professor Geraldo Enéas de Campos',
    bairro: 'Jardim Pau Preto',
    endereco: 'Rua Voluntário João dos Santos, 555 – Jardim Pau Preto, Indaiatuba - SP',
    telefone: '(19) 3875-3753',
    tipo: 'estadual',
  },
  {
    id: 'ee-joaquim-pedroso',
    nome: 'EE Professor Joaquim Pedroso de Alvarenga',
    bairro: 'Itaici',
    endereco: 'Rodovia José Boldrini, S/N – Itaici, Indaiatuba - SP',
    telefone: '(19) 3894-7615',
    tipo: 'estadual',
  },
  {
    id: 'ee-aurea-moreira',
    nome: 'EE Professora Áurea Moreira da Costa',
    bairro: 'Centro',
    endereco: 'Rua Cinco de Julho, 1555 – Centro, Indaiatuba - SP',
    telefone: '(19) 3875-3691',
    tipo: 'estadual',
  },
  {
    id: 'ee-helena-camargo',
    nome: 'EE Professora Helena de Campos Camargo',
    bairro: 'Cidade Nova I',
    endereco: 'Rua Tuiuti, S/N – Cidade Nova I, Indaiatuba - SP',
    telefone: '(19) 3875-3468',
    tipo: 'estadual',
  },
  {
    id: 'ee-jose-campos',
    nome: 'EE Professor José de Campos',
    bairro: 'Jardim Morada do Sol',
    endereco: 'Rua João Batista Nunes Beccari, 166 – Jardim Morada do Sol, Indaiatuba - SP',
    telefone: '(19) 3935-6125',
    tipo: 'estadual',
  },
  {
    id: 'ee-campo-bonito',
    nome: 'EE Parque Campo Bonito',
    bairro: 'Parque Campo Bonito',
    endereco: 'Rua Sapucaia, 170 – Parque Campo Bonito, Indaiatuba - SP',
    tipo: 'estadual',
  },
  {
    id: 'ee-fernando-sabino',
    nome: 'EE Fernando Sabino',
    bairro: 'Jardim Morada do Sol',
    endereco: 'Rua Seraphin G. Candelo, 1139 – Jardim Morada do Sol, Indaiatuba - SP',
    tipo: 'estadual',
  },
  {
    id: 'ee-deolinda-maneira',
    nome: 'EE Professora Deolinda Maneira Severo',
    bairro: 'Jardim Amargo',
    endereco: 'Rua Yoriko Gonçalves, 190 – Jardim Amargo, Indaiatuba - SP',
    telefone: '(19) 3894-2476',
    tipo: 'estadual',
  },
];

interface SecaoSegmentoEscolasProps {
  comercios: Comercio[];
  onVerComercio: (comercio: Comercio) => void;
  onCadastrarEscola: () => void;
}

export const SecaoSegmentoEscolas: React.FC<SecaoSegmentoEscolasProps> = () => {
  const seg = MAPA_SEGMENTOS_PORTAL.escolas;
  const [tipoRede, setTipoRede] = useState<'municipal' | 'estadual'>('municipal');
  const [busca, setBusca] = useState('');

  const listaFiltrada = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const base = tipoRede === 'municipal' ? ESCOLAS_MUNICIPAIS_INDAIATUBA : ESCOLAS_ESTADUAIS_INDAIATUBA;
    if (!q) return base;
    return base.filter((item) =>
      `${item.nome} ${item.bairro} ${item.endereco} ${item.telefone || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [tipoRede, busca]);

  const urlListaOficial =
    tipoRede === 'municipal'
      ? 'https://www.indaiatuba.sp.gov.br/educacao/'
      : 'https://www.educacao.sp.gov.br/';

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="escolas" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-5">
        {/* Duas opções grandes para escolher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setTipoRede('municipal');
              setBusca('');
            }}
            className={`min-h-[70px] p-4 rounded-2xl flex items-center gap-3.5 transition-all cursor-pointer border-2 text-left shadow-xs ${
              tipoRede === 'municipal'
                ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                : 'bg-white border-slate-200 text-slate-900 hover:bg-indigo-50/50'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                tipoRede === 'municipal' ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base sm:text-lg font-black leading-tight">Escolas Municipais</p>
              <p
                className={`text-xs font-semibold ${
                  tipoRede === 'municipal' ? 'text-indigo-100' : 'text-slate-600'
                }`}
              >
                EMEB e Creches de Indaiatuba
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setTipoRede('estadual');
              setBusca('');
            }}
            className={`min-h-[70px] p-4 rounded-2xl flex items-center gap-3.5 transition-all cursor-pointer border-2 text-left shadow-xs ${
              tipoRede === 'estadual'
                ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                : 'bg-white border-slate-200 text-slate-900 hover:bg-indigo-50/50'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                tipoRede === 'estadual' ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base sm:text-lg font-black leading-tight">Escolas Estaduais</p>
              <p
                className={`text-xs font-semibold ${
                  tipoRede === 'estadual' ? 'text-indigo-100' : 'text-slate-600'
                }`}
              >
                Rede Estadual em Indaiatuba
              </p>
            </div>
          </button>
        </div>

        {/* Barra de busca e Botão Ver lista oficial */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={
                tipoRede === 'municipal'
                  ? 'Buscar EMEB por nome ou bairro...'
                  : 'Buscar EE por nome ou bairro...'
              }
              className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <a
            href={urlListaOficial}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shrink-0 transition-colors shadow-xs"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Ver lista oficial</span>
          </a>
        </div>

        {/* Lista de escolas */}
        {listaFiltrada.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <p className="text-base font-black text-slate-900">
              Nenhuma escola encontrada para esta busca.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listaFiltrada.map((escola) => {
              const urlMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                escola.endereco
              )}`;
              return (
                <article
                  key={escola.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 text-[10px] font-black uppercase">
                        {escola.bairro}
                      </span>
                      <h3 className="text-base font-black text-slate-950 leading-snug">
                        {escola.nome}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 flex-1">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                      <span>{escola.endereco}</span>
                    </p>
                    {escola.telefone && (
                      <p className="flex items-center gap-1.5 font-bold text-slate-950">
                        <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <a
                          href={`tel:${escola.telefone.replace(/\D/g, '')}`}
                          className="hover:underline"
                        >
                          {escola.telefone}
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="pt-1 mt-auto">
                    <a
                      href={urlMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Como chegar</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export interface PizzariaItem {
  id: string;
  nome: string;
  tipo: string;
  endereco: string;
  bairro: string;
  telefone: string;
  seloGuia: string;
}

export const PIZZARIAS_INDAIATUBA: PizzariaItem[] = [
  {
    id: 'pizzaria-la-conquista-centro',
    nome: 'Pizzaria La Conquista Centro',
    tipo: 'Pizzaria e Esfiharia',
    endereco: 'Rua Candelária, 1180 – Centro, Indaiatuba - SP',
    bairro: 'Centro',
    telefone: '(19) 3875-1234',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'pizzaria-la-conquista-campo-bonito',
    nome: 'Pizzaria La Conquista Campo Bonito',
    tipo: 'Pizzaria e Esfiharia',
    endereco: 'Av. Plínio Salgado, 2500 – Campo Bonito, Indaiatuba - SP',
    bairro: 'Campo Bonito',
    telefone: '(19) 3816-5678',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'portale-pizzaria',
    nome: 'Portale Pizzaria',
    tipo: 'Pizzaria',
    endereco: 'Rua 24 de Maio, 850 – Centro, Indaiatuba - SP',
    bairro: 'Centro',
    telefone: '(19) 3835-9090',
    seloGuia: 'Guia da cidade',
  },
  {
    id: '500-pizzaria',
    nome: '500 Pizzaria',
    tipo: 'Pizzaria e Rodízio',
    endereco: 'Av. Eng. Fábio Roberto Barnabé, 1850 – Centro, Indaiatuba - SP',
    bairro: 'Centro',
    telefone: '(19) 3825-1122',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'pizzaria-big-boca',
    nome: 'Pizzaria Big Boca',
    tipo: 'Pizzaria e Delivery',
    endereco: 'Rua das Primaveras, 400 – Jardim Pompéia, Indaiatuba - SP',
    bairro: 'Jardim Pompéia',
    telefone: '(19) 3875-4433',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'pizzaria-avenida',
    nome: 'Pizzaria Avenida',
    tipo: 'Pizzaria',
    endereco: 'Av. Presidente Kennedy, 900 – Cidade Nova, Indaiatuba - SP',
    bairro: 'Cidade Nova',
    telefone: '(19) 3835-2211',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'pizzaria-nova-veneza',
    nome: 'Pizzaria Nova Veneza',
    tipo: 'Pizzaria e Esfiharia',
    endereco: 'Rua Dom Idílio José Soares, 120 – Vila Costa e Silva, Indaiatuba - SP',
    bairro: 'Vila Costa e Silva',
    telefone: '(19) 3885-3344',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'pizzaria-taz',
    nome: 'Pizzaria Taz',
    tipo: 'Pizzaria',
    endereco: 'Rua Quinze de Novembro, 650 – Centro, Indaiatuba - SP',
    bairro: 'Centro',
    telefone: '(19) 3894-7788',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'fly-pizza',
    nome: 'Fly Pizza',
    tipo: 'Pizzaria Delivery',
    endereco: 'Av. Indaiá, 330 – Indaiá, Indaiatuba - SP',
    bairro: 'Indaiá',
    telefone: '(19) 3816-9900',
    seloGuia: 'Guia da cidade',
  },
  {
    id: 'salvatore-pizza-co',
    nome: 'Salvatore Pizza Co.',
    tipo: 'Pizzaria Artesanal',
    endereco: 'Rua Tuiuti, 205 – Centro, Indaiatuba - SP',
    bairro: 'Centro',
    telefone: '(19) 3825-4455',
    seloGuia: 'Guia da cidade',
  },
];

interface SecaoSegmentoPizzariasProps {
  comercios: Comercio[];
  noticias: NoticiaRealItem[];
  onVerComercio: (comercio: Comercio) => void;
  onCadastrarPizzaria: () => void;
}

export const SecaoSegmentoPizzarias: React.FC<SecaoSegmentoPizzariasProps> = ({
  comercios,
  noticias,
  onVerComercio,
  onCadastrarPizzaria,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.pizzarias;
  const [busca, setBusca] = useState('');

  const comerciosPizzarias = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return comercios.filter((c) => {
      const txt = `${c.categoria} ${c.nome} ${c.descricao} ${c.anuncioTitulo || ''}`.toLowerCase();
      if (!/pizzaria|pizza/.test(txt)) return false;
      if (!q) return true;
      return txt.includes(q) || (c.bairro || '').toLowerCase().includes(q);
    });
  }, [comercios, busca]);

  const pizzariasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return PIZZARIAS_INDAIATUBA.filter((p) => {
      if (!q) return true;
      return `${p.nome} ${p.tipo} ${p.endereco} ${p.bairro} ${p.telefone}`.toLowerCase().includes(q);
    });
  }, [busca]);

  const noticiasPizzarias = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return noticias.filter((n) => {
      const txt = `${n.titulo || ''} ${n.resumo || ''} ${n.categoria || ''}`.toLowerCase();
      const proibido = /tr[aâ]nsito|pol[ií]cia|seguran[cç][aã]o|pol[ií]tica|crime|furto|roubo|acidente/i.test(
        txt
      );
      if (proibido) return false;

      const bate = /pizza|pizzaria|gastronomia|restaurante|comida|culin[aá]ria|massas|refei[cç][aã]o/.test(
        txt
      );
      if (!bate) return false;

      if (!q) return true;
      return txt.includes(q);
    });
  }, [noticias, busca]);

  return (
    <div className="space-y-4 pb-28">
      <CabecalhoSegmentoPortal segmentoId="pizzarias" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-5">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={seg.placeholderBusca}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600 shadow-xs"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {comerciosPizzarias.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Pizzarias cadastradas no Portal
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {comerciosPizzarias.map((c) => (
                <article
                  key={c.id}
                  className="bg-white border-2 border-red-500 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                >
                  <div className="w-full h-36 overflow-hidden relative">
                    <EmpresaFotoOuIniciais foto={c.foto} nome={c.nome} modo="card" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase shadow-xs">
                      Guia da cidade
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <span className="self-start px-2 py-0.5 rounded-md bg-red-50 text-red-800 text-[10px] font-black uppercase">
                      {c.categoria}
                    </span>
                    <h3 className="text-base font-black text-slate-950">
                      {corrigirMarcaIndaiaNews(c.nome)}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 flex-1">
                      {corrigirMarcaIndaiaNews(c.anuncioTitulo || c.descricao || c.bairro)}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onVerComercio(c)}
                        className="flex-1 min-h-[40px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-black cursor-pointer"
                      >
                        Ver cardápio
                      </button>
                      {c.whatsapp && (
                        <a
                          href={formatarWhatsappLink(c.whatsapp, `Olá! Vi sua pizzaria no INDAIÁ NEWS e gostaria de pedir uma pizza.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center justify-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Pizzarias em Indaiatuba
            </h2>
            <span className="text-xs font-bold text-slate-600">
              Endereços e telefones conferidos
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pizzariasFiltradas.map((p) => {
              const urlMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                p.endereco
              )}`;
              return (
                <article
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                      <Utensils className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase">
                        {p.seloGuia}
                      </span>
                      <h3 className="text-base font-black text-slate-950 leading-snug">
                        {p.nome}
                      </h3>
                      <p className="text-xs font-bold text-red-700">{p.tipo}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 flex-1 pt-1">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{p.endereco}</span>
                    </p>
                    {p.telefone && (
                      <p className="flex items-center gap-1.5 font-bold text-slate-950">
                        <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <a
                          href={`tel:${p.telefone.replace(/\D/g, '')}`}
                          className="hover:underline"
                        >
                          {p.telefone}
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 mt-auto">
                    <a
                      href={urlMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Como chegar</span>
                    </a>
                    {p.telefone && (
                      <a
                        href={`tel:${p.telefone.replace(/\D/g, '')}`}
                        className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>Ligar</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {noticiasPizzarias.length > 0 ? (
          <div className="space-y-2.5 pt-2">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Notícias de gastronomia e pizzarias
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {noticiasPizzarias.slice(0, 4).map((n) => (
                <article
                  key={n.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span className="text-red-700 uppercase">{n.categoria}</span>
                    <span>{n.dataHoraFormatada}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 line-clamp-2">
                    {n.titulo}
                  </h3>
                  <a
                    href={n.linkOriginal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-black text-red-700 hover:text-red-800 inline-flex items-center gap-1 mt-auto"
                  >
                    <span>Ler na fonte</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-600">
            Nenhuma notícia dessa categoria no momento.
          </div>
        )}

        <div className="bg-gradient-to-r from-red-700 to-rose-900 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase">
              Cadastro Sou Comércio
            </span>
            <h3 className="text-lg font-black leading-tight">
              Tem uma pizzaria em Indaiatuba?
            </h3>
            <p className="text-xs sm:text-sm text-red-100 max-w-xl">
              Cadastre sua pizzaria, apareça no guia da cidade e receba pedidos e clientes diretamente pelo WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={onCadastrarPizzaria}
            className="min-h-[46px] px-6 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24] text-sm font-black cursor-pointer whitespace-nowrap shadow-sm transition-colors"
          >
            Cadastrar Pizzaria
          </button>
        </div>
      </div>
    </div>
  );
};


