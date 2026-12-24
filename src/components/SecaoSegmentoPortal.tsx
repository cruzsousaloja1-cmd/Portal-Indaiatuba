import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Megaphone,
  Phone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MAPA_SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from '../config/segmentosPortal';
import {
  formatarWhatsappLink,
  type Comercio,
  type CupomDoDiaConfig,
  type EstatisticasVisitas,
  type NoticiaRealItem,
  type Publicacao,
  type ServicoAutonomo,
} from '../types';
import { CupomDoDiaCard } from './SecoesAtracao';
import { PublicacaoCard } from './PublicacaoCard';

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
    <div className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-md border border-slate-200 aspect-[16/7] sm:aspect-[21/7] max-h-[240px]">
      <button
        type="button"
        onClick={() => onVerComercio(atual)}
        className="relative w-full h-full block cursor-pointer text-left"
      >
        <img
          src={atual.foto}
          alt={atual.nome}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="absolute bottom-3 left-4 right-14 text-white">
          <span className="inline-block px-2 py-0.5 rounded-md bg-[#FACC15] text-[#0B3D24] text-[10px] font-black uppercase tracking-wide mb-1">
            {atual.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
          </span>
          <p className="text-base sm:text-lg font-black leading-tight truncate">
            {atual.nome}
          </p>
          <p className="text-xs text-white/90 truncate">
            {atual.anuncioTitulo || atual.categoria}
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

interface SecaoSegmentoEventosProps {
  noticias: NoticiaRealItem[];
  publicacoes: Publicacao[];
  comercios: Comercio[];
  onAnunciar: () => void;
  onPostar: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoEventos: React.FC<SecaoSegmentoEventosProps> = ({
  noticias,
  publicacoes,
  comercios,
  onAnunciar,
  onPostar,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.eventos;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = ['Todos', 'Cultura', 'Shows e Feiras', 'Esportes', 'Comunidade'];

  const itens = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const regexEvento =
      /\b(evento|feira|show|festival|teatro|cinema|cultura|agenda|parque|exposicao|exposição|encontro|passeio|corrida|esporte|campeonato|oficina|workshop|programacao|programação)\b/i;

    const listaEventos: Array<{
      id: string;
      titulo: string;
      resumo: string;
      fonte: string;
      categoria: string;
      imagem?: string;
      link?: string;
      data?: string;
    }> = [];

    for (const n of noticias) {
      const texto = `${n.titulo} ${n.resumo} ${n.categoria}`.toLowerCase();
      if (n.categoria === 'Cultura' || n.categoria === 'Esporte' || regexEvento.test(texto)) {
        const cat =
          n.categoria === 'Esporte'
            ? 'Esportes'
            : /feira|show|festival/.test(texto)
              ? 'Shows e Feiras'
              : n.categoria === 'Cultura'
                ? 'Cultura'
                : 'Comunidade';
        listaEventos.push({
          id: `not-${n.id}`,
          titulo: n.titulo,
          resumo: n.resumo,
          fonte: n.fonteNome,
          categoria: cat,
          imagem: n.fotoUrl,
          link: n.linkOriginal,
          data: n.dataHoraFormatada,
        });
      }
    }

    for (const p of publicacoes) {
      const texto = `${p.titulo || ''} ${p.texto || ''} ${p.categoria || ''}`.toLowerCase();
      if (regexEvento.test(texto)) {
        listaEventos.push({
          id: `pub-${p.id}`,
          titulo: p.titulo || p.autorNome,
          resumo: p.texto,
          fonte: p.autorNome,
          categoria: 'Comunidade',
          imagem: p.midiaTipo === 'foto' ? p.midiaUrl : undefined,
        });
      }
    }

    return listaEventos.filter((it) => {
      if (categoria !== 'Todos' && it.categoria !== categoria) return false;
      if (!q) return true;
      return `${it.titulo} ${it.resumo} ${it.fonte}`.toLowerCase().includes(q);
    });
  }, [noticias, publicacoes, busca, categoria]);

  return (
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal
        segmentoId="eventos"
        onAnunciar={onAnunciar}
        acaoExtra={
          <button
            type="button"
            onClick={onPostar}
            className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            Divulgar evento
          </button>
        }
      />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        {/* Busca do segmento */}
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

        {/* Filtro de categoria */}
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
            <p className="text-base font-black text-slate-900">
              Nenhum evento encontrado no momento.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Tem um evento, feira ou programação acontecendo em Indaiatuba? Publique gratuitamente no INDAIÁ NEWS.
            </p>
            <button
              type="button"
              onClick={onPostar}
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
                    {ev.data && <span className="text-slate-500 truncate">{ev.data}</span>}
                  </div>
                  <h2 className="text-base font-black text-slate-950 leading-snug line-clamp-2">
                    {ev.titulo}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 flex-1">
                    {ev.resumo}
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
    </div>
  );
};

interface SecaoSegmentoCuponsProps {
  comercios: Comercio[];
  publicacoes: Publicacao[];
  cupomConfig?: CupomDoDiaConfig;
  visitas: EstatisticasVisitas;
  codigoCupomHoje: string | null;
  totalResgatesCupomHoje: number;
  resgatandoCupom: boolean;
  onResgatarCupom: (comercio: Comercio) => Promise<void>;
  onVerComercio: (comercio: Comercio) => void;
  onAnunciar: () => void;
}

export const SecaoSegmentoCupons: React.FC<SecaoSegmentoCuponsProps> = ({
  comercios,
  publicacoes,
  cupomConfig,
  visitas,
  codigoCupomHoje,
  totalResgatesCupomHoje,
  resgatandoCupom,
  onResgatarCupom,
  onVerComercio,
  onAnunciar,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.cupons;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todas');

  const categorias = useMemo(() => {
    const base = new Set<string>(['Todas']);
    comercios.forEach((c) => {
      if (c.categoria) base.add(c.categoria);
    });
    return Array.from(base).slice(0, 8);
  }, [comercios]);

  const ofertas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const comPromo = comercios.filter((c) => {
      const temOferta =
        Boolean(c.anuncioPreco) ||
        /\b(promo|desconto|cupom|oferta|%|off)\b/i.test(
          `${c.anuncioTitulo || ''} ${c.anuncioTexto || ''} ${c.descricao || ''}`
        );
      if (!temOferta) return false;
      if (categoria !== 'Todas' && c.categoria !== categoria) return false;
      if (!q) return true;
      return `${c.nome} ${c.anuncioTitulo || ''} ${c.anuncioTexto || ''} ${c.categoria}`
        .toLowerCase()
        .includes(q);
    });

    const pubsPromo = publicacoes.filter((p) => {
      const temPromo =
        Boolean(p.precoPromocao) ||
        /\b(promo|desconto|cupom|oferta|off)\b/i.test(`${p.titulo || ''} ${p.texto || ''}`);
      if (!temPromo) return false;
      if (!q) return true;
      return `${p.autorNome} ${p.titulo || ''} ${p.texto || ''}`.toLowerCase().includes(q);
    });

    return { comPromo, pubsPromo };
  }, [comercios, publicacoes, busca, categoria]);

  return (
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal segmentoId="cupons" onAnunciar={onAnunciar} />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4">
        <BannerCarrosselSegmento comercios={comercios} onVerComercio={onVerComercio} />

        {cupomConfig?.comercioId && (
          <CupomDoDiaCard
            comercios={comercios}
            cupomConfig={cupomConfig}
            visitas={visitas}
            codigoResgatado={codigoCupomHoje || ''}
            totalResgatesHoje={totalResgatesCupomHoje}
            resgatando={resgatandoCupom}
            onResgatar={onResgatarCupom}
            onVerComercio={onVerComercio}
          />
        )}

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

        {!cupomConfig?.comercioId &&
        ofertas.comPromo.length === 0 &&
        ofertas.pubsPromo.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <p className="text-base font-black text-slate-900">
              Nenhum cupom ativo no momento.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Empresas de Indaiatuba podem divulgar promoções e aparecer aqui para toda a cidade.
            </p>
            <button
              type="button"
              onClick={onAnunciar}
              className="min-h-[42px] px-5 rounded-xl bg-[#EA580C] hover:bg-red-600 text-white text-sm font-black cursor-pointer"
            >
              Anunciar promoção
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ofertas.comPromo.map((c) => (
              <article
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-orange-50 text-red-700 text-[10px] font-black uppercase">
                      {c.categoria}
                    </span>
                    <h2 className="text-base font-black text-slate-950 mt-1">{c.nome}</h2>
                  </div>
                  {c.anuncioPreco && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white text-xs font-black whitespace-nowrap">
                      {c.anuncioPreco}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 flex-1">
                  {c.anuncioTitulo || c.anuncioTexto || c.descricao}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onVerComercio(c)}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Ver oferta
                  </button>
                  <a
                    href={formatarWhatsappLink(
                      c.whatsapp,
                      `Olá! Vi a promoção de ${c.nome} no INDAIÁ NEWS — Portal de Indaiatuba.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </article>
            ))}
            {ofertas.pubsPromo.map((p) => (
              <article
                key={p.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#EA580C]">{p.autorNome}</span>
                  {p.precoPromocao && (
                    <span className="px-2 py-0.5 rounded-md bg-orange-50 text-red-700 text-xs font-black">
                      {p.precoPromocao}
                    </span>
                  )}
                </div>
                {p.titulo && <h3 className="text-sm font-black text-slate-950">{p.titulo}</h3>}
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 flex-1">{p.texto}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SecaoSegmentoEspecialistasProps {
  servicos: ServicoAutonomo[];
  comercios: Comercio[];
  onAnunciar: () => void;
  onOferecerServico: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoEspecialistas: React.FC<SecaoSegmentoEspecialistasProps> = ({
  servicos,
  comercios,
  onAnunciar,
  onOferecerServico,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.especialistas;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = ['Todos', 'Saúde', 'Beleza e Estética', 'Educação', 'Consultoria', 'Outros'];

  const itens = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const classificar = (txt: string) => {
      const t = txt.toLowerCase();
      if (/medic|dent|odonto|psicolog|fisio|nutri|saude|saúde|clinic|clínic|terap|enferm|fono/.test(t))
        return 'Saúde';
      if (/estetic|estétic|cabel|barbe|manic|podolog|sobranc|massag|beleza|salao|salão/.test(t))
        return 'Beleza e Estética';
      if (/prof|aula|curso|escola|idioma|ingles|inglês|educa/.test(t)) return 'Educação';
      if (/advog|direit|contab|contador|arquit|engenh|consult|financ|coach|marketing/.test(t))
        return 'Consultoria';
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
      origemComercio?: Comercio;
    }> = [];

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
  }, [servicos, comercios, busca, categoria]);

  return (
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal
        segmentoId="especialistas"
        onAnunciar={onAnunciar}
        acaoExtra={
          <button
            type="button"
            onClick={onOferecerServico}
            className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            Cadastrar perfil grátis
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
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <Sparkles className="w-8 h-8 text-purple-600 mx-auto" />
            <p className="text-base font-black text-slate-900">
              Nenhum especialista encontrado nesta categoria.
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              É especialista em Indaiatuba? Cadastre seu perfil gratuitamente ou destaque sua empresa.
            </p>
            <button
              type="button"
              onClick={onOferecerServico}
              className="min-h-[42px] px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-black cursor-pointer"
            >
              Cadastrar perfil grátis
            </button>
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
                    <img
                      src={it.foto}
                      alt={it.nome}
                      className="w-12 h-12 rounded-full object-cover border border-purple-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 font-black flex items-center justify-center shrink-0">
                      {it.nome.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 text-[10px] font-black uppercase">
                      {it.categoria}
                    </span>
                    <h2 className="text-base font-black text-slate-950 truncate">{it.nome}</h2>
                    <p className="text-xs font-semibold text-slate-500 truncate">{it.titulo}</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 flex-1">
                  {it.descricao}
                </p>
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
  onAnunciar: () => void;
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
  onAnunciar,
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
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal
        segmentoId="classificados"
        onAnunciar={onAnunciar}
        acaoExtra={
          <button
            type="button"
            onClick={onPostar}
            className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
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
  onAnunciar: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

const PONTOS_TURISTICOS_INDAIATUBA = [
  {
    id: 'parque-ecologico',
    nome: 'Parque Ecológico de Indaiatuba',
    categoria: 'Parques e Natureza',
    regiao: 'Av. Eng. Fábio Roberto Barnabé',
    descricao:
      'Cartão-postal de Indaiatuba com pistas de caminhada, ciclovia, lagos, quadras esportivas e áreas de lazer ao ar livre.',
  },
  {
    id: 'parque-do-mirim',
    nome: 'Parque do Mirim',
    categoria: 'Parques e Natureza',
    regiao: 'Barragem do Rio Capivari-Mirim',
    descricao:
      'Mirante panorâmico, deck sobre a represa, trilhas, playground infantil e espaço para contemplar o pôr do sol.',
  },
  {
    id: 'casarao-pau-preto',
    nome: 'Casarão Pau Preto (Museu e Bosque)',
    categoria: 'Cultura e História',
    regiao: 'Jardim Pau Preto · Centro',
    descricao:
      'Patrimônio histórico com museu municipal, biblioteca, exposições culturais e bosque preservado.',
  },
  {
    id: 'museu-ferroviario',
    nome: 'Museu Ferroviário de Indaiatuba',
    categoria: 'Cultura e História',
    regiao: 'Praça Newton Prado · Estação Ferroviária',
    descricao:
      'Antiga estação preservada com locomotiva a vapor histórica, vagão de madeira e acervo ferroviário da cidade.',
  },
  {
    id: 'parque-da-crianca',
    nome: 'Parque da Criança',
    categoria: 'Lazer em Família',
    regiao: 'Av. Eng. Fábio Roberto Barnabé',
    descricao:
      'Parque aquático gratuito para crianças, tirolesa, pista de skate, parede de escalada e áreas para piquenique.',
  },
];

export const SecaoSegmentoTurismo: React.FC<SecaoSegmentoTurismoProps> = ({
  noticias,
  comercios,
  onAnunciar,
  onVerComercio,
}) => {
  const seg = MAPA_SEGMENTOS_PORTAL.turismo;
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const categorias = ['Todos', 'Parques e Natureza', 'Cultura e História', 'Lazer em Família', 'Gastronomia e Hospedagem'];

  const pontosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return PONTOS_TURISTICOS_INDAIATUBA.filter((p) => {
      if (categoria !== 'Todos' && p.categoria !== categoria) return false;
      if (!q) return true;
      return `${p.nome} ${p.categoria} ${p.regiao} ${p.descricao}`.toLowerCase().includes(q);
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
      const txt = `${n.titulo} ${n.resumo} ${n.categoria}`.toLowerCase();
      const bate =
        n.categoria === 'Cultura' ||
        n.categoria === 'Meio Ambiente' ||
        /parque|turismo|passeio|lazer|museu|cultura|feira|mirim/.test(txt);
      if (!bate) return false;
      if (!q) return true;
      return txt.includes(q);
    });
  }, [noticias, busca]);

  return (
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal segmentoId="turismo" onAnunciar={onAnunciar} />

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
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Pontos turísticos e lazer em Indaiatuba
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pontosFiltrados.map((p) => (
                <article
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2"
                >
                  <span className="self-start px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 text-[11px] font-black uppercase">
                    {p.categoria}
                  </span>
                  <h3 className="text-base font-black text-slate-950">{p.nome}</h3>
                  <p className="text-xs font-bold text-teal-700">{p.regiao}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {p.descricao}
                  </p>
                </article>
              ))}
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
                  {c.foto && (
                    <img
                      src={c.foto}
                      alt={c.nome}
                      referrerPolicy="no-referrer"
                      className="w-full h-36 object-cover bg-slate-100"
                    />
                  )}
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <span className="self-start px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase">
                      {c.categoria}
                    </span>
                    <h3 className="text-base font-black text-slate-950">{c.nome}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 flex-1">
                      {c.anuncioTitulo || c.descricao || c.bairro}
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

        {noticiasTurismo.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Notícias de cultura e passeios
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
        )}

        {pontosFiltrados.length === 0 && comerciosTurismo.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <p className="text-base font-black text-slate-900">
              Nenhum resultado encontrado em Turismo para essa busca.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusca('');
                setCategoria('Todos');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-teal-600 text-white text-sm font-black cursor-pointer"
            >
              Limpar filtro
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface SecaoSegmentoOrcamentosProps {
  comercios: Comercio[];
  servicos: ServicoAutonomo[];
  onAnunciar: () => void;
  onOferecerServico: () => void;
  onVerComercio: (comercio: Comercio) => void;
}

export const SecaoSegmentoOrcamentos: React.FC<SecaoSegmentoOrcamentosProps> = ({
  comercios,
  servicos,
  onAnunciar,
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
    <div className="space-y-4 pb-16">
      <CabecalhoSegmentoPortal
        segmentoId="orcamentos"
        onAnunciar={onAnunciar}
        acaoExtra={
          <button
            type="button"
            onClick={onOferecerServico}
            className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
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
                  <h3 className="text-base font-black text-slate-950 truncate">{item.nome}</h3>
                  <p className="text-xs font-semibold text-slate-500 truncate">
                    {item.bairro} · Indaiatuba
                  </p>
                </div>
                {item.descricao && (
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 flex-1">
                    {item.descricao}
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
