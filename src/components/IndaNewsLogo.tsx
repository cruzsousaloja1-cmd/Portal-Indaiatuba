import React from 'react';

export const MARCA_NOME = 'INDAIÁ VIEWS';
export const MARCA_SUBTITULO = 'Portal de Indaiatuba';
export const MARCA_SLOGAN = 'Sua rede social 24hs, notícias, comércio, serviços e empregos da nossa cidade.';

interface IndaNewsLogoProps {
  /** topo: barra superior responsiva única; xs/sm/md/lg/hero: demais contextos */
  tamanho?: 'topo' | 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  /** Se true, envolve a logo em bloco verde escuro (#0B3D24) com borda discreta */
  comFundo?: boolean;
  /** Mostra "Portal de Indaiatuba" abaixo da logo */
  mostrarSubtitulo?: boolean;
  /** Classes adicionais */
  className?: string;
}

/**
 * Pin amarelo de localização com ícone Play verde escuro dentro.
 * Mantém proporção fixa via viewBox para nunca cortar ou esticar.
 */
export const IndaNewsPinIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-7' }) => (
  <svg
    viewBox="0 0 64 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <path
      d="M32 3C16.54 3 4 15.54 4 31C4 51.4 27.6 68.8 30.1 70.6C31.23 71.4 32.77 71.4 33.9 70.6C36.4 68.8 60 51.4 60 31C60 15.54 47.46 3 32 3Z"
      fill="#FACC15"
    />
    <path
      d="M26 19.5C26 18.08 27.58 17.24 28.76 18.02L44.6 28.52C45.66 29.22 45.66 30.78 44.6 31.48L28.76 41.98C27.58 42.76 26 41.92 26 40.5V19.5Z"
      fill="#0B3D24"
    />
  </svg>
);

const ESCALAS = {
  topo: {
    wrap: 'px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl gap-1 sm:gap-2',
    pin: 'w-[15px] h-[19px] sm:w-6 sm:h-7',
    inda: 'text-[13px] sm:text-xl tracking-tight',
    newsBox: 'px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-[5px] sm:rounded-lg',
    news: 'text-[9.5px] sm:text-sm tracking-tight',
    sub: 'text-[9px] sm:text-[11px] tracking-wide',
  },
  xs: {
    wrap: 'px-2 py-1 rounded-lg gap-1',
    pin: 'w-4 h-5',
    inda: 'text-[13px] tracking-tight',
    newsBox: 'px-1.5 py-0.5 rounded-[5px]',
    news: 'text-[9.5px] tracking-tight',
    sub: 'text-[9px] tracking-wide',
  },
  sm: {
    wrap: 'px-2 sm:px-2.5 py-1.5 rounded-xl gap-1 sm:gap-1.5',
    pin: 'w-[18px] h-[22px] sm:w-5 sm:h-6',
    inda: 'text-[15px] sm:text-[18px] tracking-tight',
    newsBox: 'px-1.5 sm:px-2 py-0.5 rounded-md',
    news: 'text-[10.5px] sm:text-[12px] tracking-tight',
    sub: 'text-[10px] tracking-wide',
  },
  md: {
    wrap: 'px-3 py-2 rounded-xl gap-2',
    pin: 'w-6 h-7',
    inda: 'text-xl sm:text-2xl tracking-tight',
    newsBox: 'px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg',
    news: 'text-sm sm:text-base tracking-tight',
    sub: 'text-[11px] tracking-wider',
  },
  lg: {
    wrap: 'px-4 py-2.5 rounded-2xl gap-2.5',
    pin: 'w-8 h-9',
    inda: 'text-2xl sm:text-4xl tracking-tight',
    newsBox: 'px-2.5 py-1 rounded-lg',
    news: 'text-lg sm:text-2xl tracking-tight',
    sub: 'text-xs tracking-widest',
  },
  hero: {
    wrap: 'px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl gap-2 sm:gap-3.5',
    pin: 'w-8 h-10 sm:w-12 sm:h-14',
    inda: 'text-3xl sm:text-6xl tracking-tight',
    newsBox: 'px-2 py-1 sm:px-4 sm:py-1.5 rounded-xl',
    news: 'text-xl sm:text-4xl tracking-tight',
    sub: 'text-xs sm:text-sm tracking-[0.16em]',
  },
};

export const IndaNewsLogo: React.FC<IndaNewsLogoProps> = ({
  tamanho = 'md',
  comFundo = true,
  mostrarSubtitulo = false,
  className = '',
}) => {
  const s = ESCALAS[tamanho];
  const temDisplayCustom = /\b(hidden|flex|inline-flex|block|inline-block)\b/.test(className);
  return (
    <span
      className={`${temDisplayCustom ? '' : 'inline-flex '}flex-col items-start leading-tight select-none shrink-0 ${
        comFundo
          ? `bg-[#0B3D24] border border-yellow-400/30 shadow-sm ${s.wrap}`
          : 'gap-1'
      } ${className}`}
    >
      <span className="inline-flex items-center gap-1 sm:gap-2 whitespace-nowrap pt-1 overflow-visible">
        <IndaNewsPinIcon className={s.pin} />
        <span className={`font-display font-black text-white leading-[1.08] overflow-visible ${s.inda}`}>
          INDAIÁ
        </span>
        <span
          className={`inline-flex items-center justify-center bg-[#DC2626] leading-none shadow-xs ${s.newsBox}`}
        >
          <span className={`font-display font-black text-[#FACC15] leading-none ${s.news}`}>
            VIEWS
          </span>
        </span>
      </span>
      {mostrarSubtitulo && (
        <span
          className={`font-display font-bold text-[#FACC15] uppercase leading-tight pl-0.5 whitespace-nowrap ${s.sub}`}
        >
          {MARCA_SUBTITULO}
        </span>
      )}
    </span>
  );
};
