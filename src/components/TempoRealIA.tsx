import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Newspaper,
  Pin,
  RefreshCw,
} from 'lucide-react';
import { CapaPadraoNoticia } from './CapaPadraoNoticia';
import { ClimaIndaiatubaCompacto } from './ClimaIndaiatubaCompacto';
import {
  CATEGORIAS_NOTICIAS_REAIS,
  type CategoriaNoticiaReal,
  type Comercio,
  type NoticiaRealItem,
  type NoticiasEstadoPublico,
} from '../types';
import {
  coletarUrlsFotoRepetidas,
  ehFotoPropriaNoticiaSeguro,
  obterEtiquetaLocalNoticia,
  ordenarNoticiasPorRelevanciaEData,
} from '../utils/noticiasRelevancia';

const ESTILO_CATEGORIA_NOTICIA: Record<CategoriaNoticiaReal, string> = {
  Cidade: 'bg-blue-100 text-blue-950 border-blue-300',
  'Meio Ambiente': 'bg-green-100 text-green-950 border-green-300',
  Trânsito: 'bg-rose-100 text-rose-950 border-rose-300',
  Saúde: 'bg-cyan-100 text-cyan-950 border-cyan-300',
  Educação: 'bg-indigo-100 text-indigo-950 border-indigo-300',
  Esporte: 'bg-lime-100 text-lime-950 border-lime-300',
  Cultura: 'bg-violet-100 text-violet-950 border-violet-300',
  Comércio: 'bg-emerald-100 text-emerald-950 border-emerald-300',
  Empregos: 'bg-teal-100 text-teal-950 border-teal-300',
  Segurança: 'bg-slate-200 text-slate-950 border-slate-400',
};

interface QuadradoAcontecendoAgoraProps {
  noticias?: NoticiaRealItem[];
  onAbrir: () => void;
}

export const QuadradoAcontecendoAgora: React.FC<QuadradoAcontecendoAgoraProps> = ({
  noticias = [],
  onAbrir,
}) => {
  const maisRecente = noticias[0] || null;
  return (
    <section aria-label="Notícias de Indaiatuba" className="w-full">
      <button
        type="button"
        onClick={onAbrir}
        className="w-full text-left bg-[#0F2D5C] hover:bg-[#0B234A] text-white rounded-2xl px-4 py-4 shadow-md transition-colors cursor-pointer flex items-center justify-between gap-3"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
              Notícias de Indaiatuba
            </h2>
          </div>
          <p className="text-sm sm:text-base font-semibold text-amber-300 truncate">
            {maisRecente
              ? `${maisRecente.horaOriginal} · ${maisRecente.titulo}`
              : 'Fontes oficiais e jornais locais de Indaiatuba'}
          </p>
        </div>
        <ChevronRight className="w-6 h-6 text-amber-300 shrink-0" />
      </button>
    </section>
  );
};

interface SecaoAcontecendoAgoraProps {
  estadoNoticias?: NoticiasEstadoPublico | null;
  comercios?: Comercio[];
  atualizandoAuto: boolean;
  onVoltar: () => void;
  onAtualizar: () => Promise<void> | void;
}

export const SecaoAcontecendoAgora: React.FC<SecaoAcontecendoAgoraProps> = ({
  estadoNoticias,
  comercios = [],
  atualizandoAuto,
  onVoltar,
  onAtualizar,
}) => {
  const [filtroCategoria, setFiltroCategoria] = useState<string>('Todas');
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});

  const fotosEmpresas = useMemo(() => {
    const s = new Set<string>();
    for (const c of comercios) {
      if (c.foto?.trim()) s.add(c.foto.trim());
      if (c.videoRubi?.posterUrl?.trim()) s.add(c.videoRubi.posterUrl.trim());
      if (c.videoRubi?.logoFoto?.trim()) s.add(c.videoRubi.logoFoto.trim());
    }
    return s;
  }, [comercios]);

  const noticiasOrdenadas = useMemo(
    () => ordenarNoticiasPorRelevanciaEData(estadoNoticias?.noticias || []),
    [estadoNoticias?.noticias]
  );

  const fotosRepetidas = useMemo(
    () => coletarUrlsFotoRepetidas(noticiasOrdenadas),
    [noticiasOrdenadas]
  );

  const noticiasLista = useMemo(() => {
    if (filtroCategoria === 'Todas') return noticiasOrdenadas;
    return noticiasOrdenadas.filter((item) => item.categoria === filtroCategoria);
  }, [noticiasOrdenadas, filtroCategoria]);

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-950 pb-28 sm:pb-24">
      {/* Barra superior */}
      <div className="bg-[#0F2D5C] text-white px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 border-b border-blue-900">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-sm sm:text-base font-extrabold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Notícias de Indaiatuba e Região
              </h2>
              <ClimaIndaiatubaCompacto tema="escuro" />
            </div>
            <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
              Prioridade para Indaiatuba, Salto, Itu, Elias Fausto, Monte Mor e Campinas · Somente fontes confiáveis
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onAtualizar()}
          disabled={atualizandoAuto}
          className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 shrink-0 ${atualizandoAuto ? 'animate-spin text-amber-300' : 'text-emerald-300'}`} />
          <span>
            {atualizandoAuto
              ? 'Verificando fontes...'
              : estadoNoticias?.atualizadoHora
                ? `Atualizado às ${estadoNoticias.atualizadoHora}`
                : 'Atualizar'}
          </span>
        </button>
      </div>

      {/* Filtros por categoria */}
      <div className="w-full px-3.5 py-3.5 sm:px-6 bg-white border-b border-slate-200 space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['Todas', ...CATEGORIAS_NOTICIAS_REAIS].map((cat) => {
            const ativo = filtroCategoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFiltroCategoria(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  ativo
                    ? 'bg-[#0F2D5C] text-white'
                    : 'bg-slate-100 border border-slate-200 text-slate-900 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grade de notícias reais */}
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-5">
        {noticiasLista.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <Newspaper className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-base font-black text-slate-800">
              {atualizandoAuto
                ? 'Buscando notícias reais nas fontes oficiais...'
                : 'Nenhuma notícia encontrada nesta categoria no momento.'}
            </p>
            <p className="text-xs sm:text-sm text-slate-500">
              Apenas notícias reais com fonte e link original são exibidas.
            </p>
            {filtroCategoria !== 'Todas' && (
              <button
                type="button"
                onClick={() => setFiltroCategoria('Todas')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2D5C] text-white text-sm font-bold cursor-pointer mt-2"
              >
                Ver todas as categorias
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {noticiasLista.map((item) => {
              const mostrarFoto =
                ehFotoPropriaNoticiaSeguro(item.fotoUrl, fotosEmpresas, fotosRepetidas) &&
                !fotosComErro[item.id];
              const etiquetaLocal = obterEtiquetaLocalNoticia(item);

              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow flex flex-col ${
                    item.fixadaUrgente ? 'border-red-400 ring-1 ring-red-300' : 'border-slate-200'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden shrink-0">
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
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black uppercase inline-flex items-center gap-1 shadow-md">
                        <Pin className="w-3 h-3" />
                        <span>Urgente</span>
                      </span>
                    )}
                    {!item.fixadaUrgente && etiquetaLocal && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase shadow-sm ${
                          etiquetaLocal === 'Indaiatuba'
                            ? 'bg-[#0B3D24]/90 text-[#FACC15] border border-[#FACC15]/50'
                            : 'bg-slate-900/85 text-white border border-white/25'
                        }`}
                      >
                        {etiquetaLocal}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold ${
                            ESTILO_CATEGORIA_NOTICIA[item.categoria] ||
                            'bg-slate-100 text-slate-900 border-slate-300'
                          }`}
                        >
                          {item.categoria}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 tabular-nums">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.dataHoraFormatada || item.horaOriginal}</span>
                        </span>
                      </div>

                      <h3 className="text-base font-black text-slate-950 leading-snug">
                        {item.titulo}
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">
                        {item.resumo}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0F2D5C] truncate">
                        {item.fonteNome}
                      </span>
                      <a
                        href={item.linkOriginal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#1A386B] hover:bg-[#12284F] text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                      >
                        <span>Ler na fonte</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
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
