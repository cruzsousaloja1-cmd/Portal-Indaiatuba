import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORIAS_TEMPO_REAL_IA,
  type AtualizacaoTempoRealIA,
  type CategoriaTempoRealIA,
} from '../types';

const ESTILO_CATEGORIA: Record<CategoriaTempoRealIA, string> = {
  Comércios: 'bg-emerald-100 text-emerald-950 border-emerald-300',
  Promoções: 'bg-amber-100 text-amber-950 border-amber-300',
  Trânsito: 'bg-rose-100 text-rose-950 border-rose-300',
  Clima: 'bg-sky-100 text-sky-950 border-sky-300',
  Eventos: 'bg-violet-100 text-violet-950 border-violet-300',
  Vagas: 'bg-teal-100 text-teal-950 border-teal-300',
  Saúde: 'bg-cyan-100 text-cyan-950 border-cyan-300',
  Segurança: 'bg-slate-200 text-slate-950 border-slate-400',
  Esportes: 'bg-lime-100 text-lime-950 border-lime-300',
  'Voz do Povo': 'bg-orange-100 text-orange-950 border-orange-300',
};

interface QuadradoAcontecendoAgoraProps {
  atualizacoes: AtualizacaoTempoRealIA[];
  onAbrir: () => void;
}

export const QuadradoAcontecendoAgora: React.FC<QuadradoAcontecendoAgoraProps> = ({
  atualizacoes,
  onAbrir,
}) => {
  const maisRecente = useMemo(() => {
    if (!atualizacoes || atualizacoes.length === 0) return null;
    return [...atualizacoes].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    )[0];
  }, [atualizacoes]);

  return (
    <section aria-label="Acontecendo Agora" className="w-full">
      <button
        type="button"
        onClick={onAbrir}
        className="w-full text-left bg-emerald-950 hover:bg-emerald-900 text-white rounded-2xl px-4 py-4 shadow-md transition-colors cursor-pointer flex items-center justify-between gap-3"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
              Acontecendo Agora
            </h2>
          </div>

          <p className="text-sm sm:text-base font-semibold text-amber-300 truncate">
            {maisRecente
              ? `${maisRecente.hora} · ${maisRecente.titulo}`
              : 'Atualizações em tempo real de Indaiatuba'}
          </p>
        </div>

        <ChevronRight className="w-6 h-6 text-amber-300 shrink-0" />
      </button>
    </section>
  );
};

interface SecaoAcontecendoAgoraProps {
  atualizacoes: AtualizacaoTempoRealIA[];
  atualizandoAuto: boolean;
  ultimaSincronizacao: string;
  onVoltar: () => void;
  onSolicitarAtualizacao: (opcoes?: {
    assunto?: string;
    categoria?: string;
  }) => Promise<{ erro?: string }>;
}

export const SecaoAcontecendoAgora: React.FC<SecaoAcontecendoAgoraProps> = ({
  atualizacoes,
  atualizandoAuto,
  ultimaSincronizacao,
  onVoltar,
  onSolicitarAtualizacao,
}) => {
  const [assunto, setAssunto] = useState('');
  const [categoriaEnvio, setCategoriaEnvio] = useState<string>('Automática');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('Todos');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  const atualizacoesOrdenadas = useMemo(() => {
    const ordenadas = [...atualizacoes].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    );
    if (filtroCategoria === 'Todos') return ordenadas;
    return ordenadas.filter((item) => item.categoria === filtroCategoria);
  }, [atualizacoes, filtroCategoria]);

  const aoEnviarFormulario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro('');
    const resultado = await onSolicitarAtualizacao({
      assunto: assunto.trim(),
      categoria: categoriaEnvio !== 'Automática' ? categoriaEnvio : undefined,
    });
    if (resultado.erro) {
      setErro(resultado.erro);
    } else {
      setAssunto('');
    }
    setEnviando(false);
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-950 pb-12">
      {/* Barra superior com botão Voltar */}
      <div className="bg-emerald-950 text-white px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[46px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-base font-extrabold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Acontecendo Agora
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-800 border border-emerald-600 text-xs sm:text-sm font-bold text-emerald-100">
                <Radio className="w-3.5 h-3.5 text-emerald-300" />
                <span>Tempo Real - IA</span>
              </span>
            </div>
            <p className="text-sm text-emerald-100 mt-0.5">
              Todas as atualizações do portal e da cidade em tempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-emerald-100 font-semibold">
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${
              atualizandoAuto ? 'animate-spin text-amber-300' : 'text-emerald-300'
            }`}
          />
          <span>
            {atualizandoAuto
              ? 'IA atualizando agora...'
              : ultimaSincronizacao
              ? `Atualização automática · ${ultimaSincronizacao}`
              : 'Atualização automática ativa'}
          </span>
        </div>
      </div>

      {/* Filtro por categoria no topo + campo para atualização pela IA */}
      <div className="w-full px-3.5 py-4 sm:px-6 bg-slate-50 border-b border-slate-200 space-y-3.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['Todos', ...CATEGORIAS_TEMPO_REAL_IA].map((cat) => {
            const ativo = filtroCategoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFiltroCategoria(cat)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-sm sm:text-base font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  ativo
                    ? 'bg-emerald-900 text-white'
                    : 'bg-white border border-slate-300 text-slate-900 hover:bg-emerald-50 hover:text-emerald-950'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <form onSubmit={aoEnviarFormulario} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 flex items-center gap-2 bg-white border-2 border-slate-300 focus-within:border-emerald-700 rounded-xl px-3.5 py-1.5 min-h-[52px]">
              <Sparkles className="w-5 h-5 text-emerald-800 shrink-0" />
              <input
                type="text"
                value={assunto}
                onChange={(e) => setAssunto(e.target.value)}
                placeholder="Peça para a IA atualizar algum assunto agora (trânsito, promoção, clima, vaga...)"
                className="w-full bg-transparent text-base text-slate-950 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <select
              value={categoriaEnvio}
              onChange={(e) => setCategoriaEnvio(e.target.value)}
              aria-label="Selecionar segmento da atualização"
              className="min-h-[52px] px-3.5 rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-900 focus:outline-none focus:border-emerald-700"
            >
              <option value="Automática">Segmento: Automático</option>
              {CATEGORIAS_TEMPO_REAL_IA.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={enviando}
              className="min-h-[52px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{enviando ? 'Atualizando...' : 'Atualizar com IA'}</span>
            </button>
          </div>
        </form>

        {erro && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm sm:text-base font-semibold text-red-800">
            {erro}
          </div>
        )}
      </div>

      {/* Lista completa de atualizações da mais recente para a mais antiga */}
      <div className="w-full divide-y divide-slate-200">
        {atualizacoesOrdenadas.length === 0 ? (
          <div className="px-4 py-10 text-center text-base font-bold text-slate-700">
            Nenhuma atualização encontrada neste segmento no momento.
          </div>
        ) : (
          atualizacoesOrdenadas.map((item, idx) => (
            <article
              key={item.id}
              className={`w-full px-4 py-4 sm:px-6 sm:py-5 transition-colors ${
                idx === 0 ? 'bg-amber-50/45' : 'bg-white hover:bg-slate-50/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-lg border text-sm font-extrabold ${
                      ESTILO_CATEGORIA[item.categoria] ||
                      'bg-slate-100 text-slate-900 border-slate-300'
                    }`}
                  >
                    {item.categoria}
                  </span>
                  {idx === 0 && (
                    <span className="text-xs sm:text-sm font-extrabold text-emerald-800 uppercase tracking-wide">
                      Mais recente
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-slate-700 tabular-nums">
                  <Clock className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>{item.hora}</span>
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-slate-950 leading-snug break-words">
                {item.titulo}
              </h3>
              <p className="text-[15.5px] sm:text-base text-slate-800 leading-relaxed mt-1.5 break-words">
                {item.texto}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
