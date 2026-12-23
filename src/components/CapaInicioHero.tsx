import React from 'react';
import { Briefcase, Newspaper, Search, Store, Wrench, X } from 'lucide-react';
import type { CapaInicioConfig } from '../types';

interface CapaInicioHeroProps {
  capa?: CapaInicioConfig | null;
  busca: string;
  onBuscaChange: (valor: string) => void;
  onBuscarSubmit: (e: React.FormEvent) => void;
  onIrEmpresas: () => void;
  onIrServicos: () => void;
  onIrEmpregos?: () => void;
  onIrNoticias: () => void;
}

const CAPA_PADRAO: CapaInicioConfig = {
  tipo: 'foto',
  url: '/capa-indaiatuba.jpg',
  titulo: 'Portal Comercial de Indaiatuba',
  subtitulo: 'Empresas, serviços e notícias reais da cidade em tempo real.',
};

export const CapaInicioHero: React.FC<CapaInicioHeroProps> = ({
  capa,
  busca,
  onBuscaChange,
  onBuscarSubmit,
  onIrEmpresas,
  onIrServicos,
  onIrEmpregos,
  onIrNoticias,
}) => {
  const ativa = capa && capa.url ? capa : CAPA_PADRAO;
  const ehVideo = ativa.tipo === 'video' && Boolean(ativa.url);

  return (
    <section
      aria-label="Capa de Indaiatuba"
      className="relative w-full min-h-[290px] sm:min-h-[340px] lg:min-h-[370px] overflow-hidden bg-[#0B234A] flex items-end"
    >
      {ehVideo ? (
        <video
          src={ativa.url}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <img
          src={ativa.url}
          alt={ativa.titulo || 'Indaiatuba'}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Gradiente para leitura limpa em celular e computador */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#081A36]/95 via-[#0B234A]/60 to-[#0B234A]/25"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-6 sm:pb-8 space-y-4">
        <div className="max-w-2xl space-y-1.5">
          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-tight drop-shadow-sm">
            {ativa.titulo || CAPA_PADRAO.titulo}
          </h1>
          {ativa.subtitulo && (
            <p className="text-sm sm:text-base font-medium text-slate-100/95 leading-snug drop-shadow-xs">
              {ativa.subtitulo}
            </p>
          )}
        </div>

        <form
          onSubmit={onBuscarSubmit}
          role="search"
          className="max-w-xl"
        >
          <div className="relative flex items-center">
            <input
              type="search"
              value={busca}
              onChange={(e) => onBuscaChange(e.target.value)}
              placeholder="Buscar empresas, serviços ou notícias..."
              aria-label="Buscar no portal"
              className="w-full h-12 sm:h-13 pl-4 pr-14 rounded-2xl bg-white/95 text-slate-950 placeholder:text-slate-500 text-sm sm:text-base font-medium shadow-lg border border-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {busca && (
              <button
                type="button"
                onClick={() => onBuscaChange('')}
                aria-label="Limpar busca"
                className="absolute right-12 w-7 h-7 rounded-full hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Pesquisar"
              className="absolute right-1.5 w-9 h-9 rounded-xl bg-[#16366B] hover:bg-[#0F254A] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5">
          <button
            type="button"
            onClick={onIrEmpresas}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>Empresas</span>
          </button>
          <button
            type="button"
            onClick={onIrServicos}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F2D5C] text-sm font-black inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>Serviços</span>
          </button>
          {onIrEmpregos && (
            <button
              type="button"
              onClick={onIrEmpregos}
              className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-black inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>Empregos</span>
            </button>
          )}
          <button
            type="button"
            onClick={onIrNoticias}
            className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <Newspaper className="w-4 h-4 shrink-0" />
            <span>Notícias</span>
          </button>
        </div>
      </div>
    </section>
  );
};
