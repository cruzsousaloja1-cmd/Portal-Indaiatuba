import React from 'react';
import {
  Briefcase,
  Building2,
  Car,
  GraduationCap,
  HeartPulse,
  Leaf,
  Music,
  ShieldAlert,
  Store,
  Trophy,
} from 'lucide-react';
import type { CategoriaNoticiaReal } from '../types';

interface TemaCapaCategoria {
  fundo: string;
  detalhe: string;
  faixa: string;
  Icone: React.ComponentType<{ className?: string }>;
}

const TEMA_POR_CATEGORIA: Record<CategoriaNoticiaReal, TemaCapaCategoria> = {
  Cidade: {
    fundo: 'from-[#0B3D24] via-[#135334] to-[#0A2E1B]',
    detalhe: 'text-emerald-200/20',
    faixa: 'bg-[#FACC15] text-[#0B3D24]',
    Icone: Building2,
  },
  'Meio Ambiente': {
    fundo: 'from-[#064E3B] via-[#047857] to-[#022C22]',
    detalhe: 'text-lime-200/20',
    faixa: 'bg-lime-300 text-emerald-950',
    Icone: Leaf,
  },
  Trânsito: {
    fundo: 'from-[#7F1D1D] via-[#991B1B] to-[#450A0A]',
    detalhe: 'text-amber-200/20',
    faixa: 'bg-[#FACC15] text-red-950',
    Icone: Car,
  },
  Saúde: {
    fundo: 'from-[#0F4C5C] via-[#0E7490] to-[#083344]',
    detalhe: 'text-cyan-100/20',
    faixa: 'bg-cyan-200 text-cyan-950',
    Icone: HeartPulse,
  },
  Educação: {
    fundo: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    detalhe: 'text-sky-100/20',
    faixa: 'bg-[#FACC15] text-blue-950',
    Icone: GraduationCap,
  },
  Esporte: {
    fundo: 'from-[#14532D] via-[#15803D] to-[#052E16]',
    detalhe: 'text-lime-100/20',
    faixa: 'bg-lime-300 text-green-950',
    Icone: Trophy,
  },
  Cultura: {
    fundo: 'from-[#4C1D95] via-[#6D28D9] to-[#2E1065]',
    detalhe: 'text-violet-100/20',
    faixa: 'bg-[#FACC15] text-violet-950',
    Icone: Music,
  },
  Comércio: {
    fundo: 'from-[#065F46] via-[#059669] to-[#064E3B]',
    detalhe: 'text-emerald-100/20',
    faixa: 'bg-[#FACC15] text-emerald-950',
    Icone: Store,
  },
  Empregos: {
    fundo: 'from-[#115E59] via-[#0F766E] to-[#042F2E]',
    detalhe: 'text-teal-100/20',
    faixa: 'bg-[#FACC15] text-teal-950',
    Icone: Briefcase,
  },
  Segurança: {
    fundo: 'from-[#1E293B] via-[#334155] to-[#0F172A]',
    detalhe: 'text-slate-200/20',
    faixa: 'bg-[#FACC15] text-slate-950',
    Icone: ShieldAlert,
  },
};

interface CapaPadraoNoticiaProps {
  categoria: CategoriaNoticiaReal;
  fonteNome?: string;
  compacta?: boolean;
}

/**
 * Capa visual padrão da categoria com a logo oficial INDAIÁ VIEWS
 * usada sempre que a matéria não tem foto válida ou quando a foto é anúncio/logo/falha ao carregar.
 */
export const CapaPadraoNoticia: React.FC<CapaPadraoNoticiaProps> = ({
  categoria,
  fonteNome,
  compacta = false,
}) => {
  const tema = TEMA_POR_CATEGORIA[categoria] || TEMA_POR_CATEGORIA.Cidade;
  const Icone = tema.Icone;

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${tema.fundo} flex flex-col items-center justify-center px-4 py-3 text-center select-none`}
    >
      {/* Textura visual sutil para nunca parecer quadrado sólido vazio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(250, 204, 21, 0.35), transparent 48%), radial-gradient(circle at 82% 80%, rgba(255, 255, 255, 0.22), transparent 45%)',
        }}
      />
      <Icone
        aria-hidden="true"
        className={`pointer-events-none absolute -right-4 -bottom-4 ${
          compacta ? 'w-16 h-16' : 'w-28 h-28 sm:w-32 sm:h-32'
        } ${tema.detalhe} rotate-[-10deg]`}
      />

      <div className="relative z-10 flex flex-col items-center justify-center gap-2 max-w-full">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full font-black uppercase tracking-wider shadow-sm ${
            tema.faixa
          } ${compacta ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'}`}
        >
          <Icone className={compacta ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
          <span>{categoria}</span>
        </span>

        <img
          src="/logo-indaia-views.svg"
          alt={`INDAIÁ VIEWS — ${categoria}`}
          className={`w-auto object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] ${
            compacta ? 'h-8 sm:h-10' : 'h-12 sm:h-14'
          }`}
        />

        {!compacta && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 truncate max-w-[90%] drop-shadow-xs">
            Indaiatuba e região{fonteNome ? ` · ${fonteNome}` : ''}
          </span>
        )}
      </div>
    </div>
  );
};
