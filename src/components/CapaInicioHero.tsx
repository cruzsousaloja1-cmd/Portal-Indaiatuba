import React, { useState } from 'react';
import { Briefcase, Newspaper, Search, Store, Wrench, X } from 'lucide-react';
import type { CapaInicioConfig } from '../types';
import {
  IndaNewsLogo,
  MARCA_NOME,
  MARCA_SLOGAN,
} from './IndaNewsLogo';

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
  titulo: MARCA_NOME,
  subtitulo: MARCA_SLOGAN,
};

function ehTituloPadrao(titulo?: string): boolean {
  const t = (titulo || '').trim().toLowerCase();
  return (
    !t ||
    t === 'portal comercial de indaiatuba' ||
    t === 'portal indaiatuba' ||
    t === 'inda news' ||
    t === 'indaia news'
  );
}

function ehSubtituloPadrao(subtitulo?: string): boolean {
  const s = (subtitulo || '').trim().toLowerCase();
  return (
    !s ||
    s === 'empresas, serviços e notícias reais da cidade em tempo real.' ||
    s === MARCA_SLOGAN.toLowerCase()
  );
}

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
  const [pausadoToque, setPausadoToque] = useState(false);

  const ativa = capa && capa.url ? capa : CAPA_PADRAO;
  const ehVideo = ativa.tipo === 'video' && Boolean(ativa.url);
  const temTituloCustom = !ehTituloPadrao(ativa.titulo);
  const sloganExibido = ehSubtituloPadrao(ativa.subtitulo)
    ? MARCA_SLOGAN
    : ativa.subtitulo;

  const botoesAcao = [
    {
      chave: 'empresas',
      label: 'Empresas',
      Icone: Store,
      onClick: onIrEmpresas,
      classes:
        'bg-[#FACC15] hover:bg-yellow-300 text-[#0B3D24]',
      iconeClasse: '',
    },
    {
      chave: 'servicos',
      label: 'Serviços',
      Icone: Wrench,
      onClick: onIrServicos,
      classes:
        'bg-white hover:bg-slate-100 text-[#0B3D24]',
      iconeClasse: '',
    },
    {
      chave: 'noticias',
      label: 'Notícias',
      Icone: Newspaper,
      onClick: onIrNoticias,
      classes:
        'bg-[#0B3D24] hover:bg-[#105331] text-white border border-[#FACC15]/70',
      iconeClasse: 'text-[#FACC15]',
    },
    ...(onIrEmpregos
      ? [
          {
            chave: 'empregos',
            label: 'Empregos',
            Icone: Briefcase,
            onClick: onIrEmpregos,
            classes:
              'bg-white/95 hover:bg-white text-[#0B3D24] border border-[#FACC15]/80',
            iconeClasse: 'text-[#0B3D24]',
          },
        ]
      : []),
  ];

  // 6 repetições (3 em cada metade) para manter o loop contínuo sem nenhum buraco em celular ou desktop
  const repeticoes = [0, 1, 2, 3, 4, 5];

  return (
    <section
      aria-label="Capa INDAIA NEWS — Portal de Indaiatuba"
      className="relative w-full min-h-[370px] sm:min-h-[430px] lg:min-h-[476px] overflow-hidden bg-[#0B3D24] flex items-end"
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
          alt={temTituloCustom ? ativa.titulo : 'INDAIA NEWS — Portal de Indaiatuba'}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Gradiente leve na parte de cima/direita para destacar a foto real da cidade e mais firme atrás do texto */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#062616]/92 via-[#0B3D24]/45 to-[#062616]/18"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#062616]/72 via-[#0B3D24]/25 to-transparent"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-5 sm:pb-7 space-y-3.5">
        <div className="faixa-chamada-hero relative w-full overflow-hidden bg-[#041C10]/85 backdrop-blur-[2px] rounded-xl px-2.5 py-2 sm:px-4 sm:py-3 border-2 border-[#FACC15] shadow-lg text-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-reflexo-vidro"
          />
          <p className="relative z-10 font-black uppercase tracking-tight leading-tight animate-entrar-esquerda">
            <span className="faixa-chamada-linha1 inline-flex items-center justify-center gap-1.5 sm:gap-2.5 whitespace-nowrap text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.98),0_1px_2px_rgba(0,0,0,1)]">
              <span
                aria-hidden="true"
                className="faixa-chamada-ponto inline-block rounded-full bg-[#EF4444] shadow-[0_0_8px_rgba(239,68,68,0.95)] animate-ponto-ao-vivo shrink-0"
              />
              <span>INDAIATUBA LIGADA</span>
              <span className="faixa-chamada-selo24h inline-flex items-center rounded-md bg-[#FACC15] text-[#DC2626] font-black leading-none shadow-sm [text-shadow:none] animate-pulsar-24h shrink-0">
                24H
              </span>
            </span>
            <span className="faixa-chamada-linha2 block whitespace-nowrap text-[#FACC15] mt-0.5 sm:mt-1 [text-shadow:0_2px_6px_rgba(0,0,0,0.98),0_1px_2px_rgba(0,0,0,1)]">
              PARA VOCÊ, COM VOCÊ SEMPRE
            </span>
          </p>
        </div>

        <div className="max-w-2xl space-y-2.5">
          <div className="drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
            <IndaNewsLogo
              tamanho="hero"
              comFundo={false}
              mostrarSubtitulo
            />
          </div>

          {temTituloCustom && (
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight drop-shadow-sm">
              {ativa.titulo}
            </h1>
          )}

          {!temTituloCustom && (
            <h1 className="sr-only">INDAIA NEWS — Portal de Indaiatuba</h1>
          )}

          <p className="text-sm sm:text-base lg:text-lg font-semibold text-white/95 leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] max-w-xl">
            {sloganExibido}
          </p>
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
              placeholder="Buscar empresas, serviços, notícias ou empregos..."
              aria-label="Buscar no INDAIA NEWS"
              className="w-full h-12 sm:h-13 pl-4 pr-14 rounded-2xl bg-white/95 text-slate-950 placeholder:text-slate-500 text-sm sm:text-base font-medium shadow-xl border border-yellow-300/60 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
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
              className="absolute right-1.5 w-9 h-9 rounded-xl bg-[#0B3D24] hover:bg-[#072B19] text-[#FACC15] flex items-center justify-center cursor-pointer transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        <nav
          aria-label="Atalhos principais"
          onTouchStart={() => setPausadoToque(true)}
          onTouchEnd={() => setPausadoToque(false)}
          onTouchCancel={() => setPausadoToque(false)}
          onMouseEnter={() => setPausadoToque(true)}
          onMouseLeave={() => setPausadoToque(false)}
          className="marquee-wrapper w-full overflow-hidden pt-0.5 select-none"
        >
          <div
            className={`animate-marquee-botoes items-center ${
              pausadoToque ? '[animation-play-state:paused]' : ''
            }`}
          >
            {repeticoes.map((lote) =>
              botoesAcao.map(({ chave, label, Icone, onClick, classes, iconeClasse }) => (
                <button
                  key={`${lote}-${chave}`}
                  type="button"
                  onClick={onClick}
                  tabIndex={lote === 0 ? 0 : -1}
                  aria-hidden={lote > 0 ? true : undefined}
                  className={`mr-2 sm:mr-2.5 min-h-[44px] px-4 sm:px-5 rounded-xl text-sm font-black inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors whitespace-nowrap shrink-0 ${classes}`}
                >
                  <Icone className={`w-4 h-4 shrink-0 ${iconeClasse}`} />
                  <span>{label}</span>
                </button>
              ))
            )}
          </div>
        </nav>
      </div>
    </section>
  );
};

