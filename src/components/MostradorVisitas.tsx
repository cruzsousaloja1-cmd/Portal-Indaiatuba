import React from 'react';
import { Eye, Users } from 'lucide-react';
import type { EstatisticasVisitas } from '../types';

interface MostradorVisitasProps {
  visitas: EstatisticasVisitas;
}

export const MostradorVisitas: React.FC<MostradorVisitasProps> = ({ visitas }) => {
  return (
    <section aria-label="Mostrador de visitas do Portal" className="w-full">
      <div className="w-full rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-2 border-amber-600 p-2 sm:p-2.5 text-slate-950 shadow-sm">
        <div className="bg-white/95 rounded-xl px-2.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-1 sm:gap-4 border border-amber-500/60 divide-x divide-amber-300">
          {/* 1. Online agora */}
          <div className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 pr-1">
            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0" />
            <span className="text-lg sm:text-2xl font-black text-slate-950 leading-none tabular-nums">
              {visitas.onlineAgora.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] sm:text-sm font-extrabold text-slate-900 whitespace-nowrap truncate">
              Online agora
            </span>
          </div>

          {/* 2. Hoje */}
          <div className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 px-1">
            <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700 shrink-0" />
            <span className="text-lg sm:text-2xl font-black text-slate-950 leading-none tabular-nums">
              {visitas.visitasHoje.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] sm:text-sm font-extrabold text-slate-900 whitespace-nowrap">
              Hoje
            </span>
          </div>

          {/* 3. Total */}
          <div className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 pl-1">
            <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-800 shrink-0" />
            <span className="text-lg sm:text-2xl font-black text-slate-950 leading-none tabular-nums">
              {visitas.totalVisitas.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] sm:text-sm font-extrabold text-slate-900 whitespace-nowrap">
              Total
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
