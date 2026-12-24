import React from 'react';
import {
  MAPA_SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from '../config/segmentosPortal';

interface TelaTransicaoSegmentoProps {
  segmentoId: SegmentoPortalId | null;
}

export const TelaTransicaoSegmento: React.FC<TelaTransicaoSegmentoProps> = ({
  segmentoId,
}) => {
  if (!segmentoId) return null;
  const seg = MAPA_SEGMENTOS_PORTAL[segmentoId];
  if (!seg) return null;
  const Icone = seg.icone;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${seg.rotulo}: ${seg.frase}`}
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br ${seg.gradienteSplash} text-white select-none`}
    >
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/18 border-4 border-white/80 shadow-2xl flex items-center justify-center mb-6 animate-pulse">
        <Icone className="w-12 h-12 sm:w-14 sm:h-14 text-white drop-shadow-md" />
      </div>
      <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm">
        {seg.rotulo}
      </h2>
      <p className="mt-2.5 text-base sm:text-xl font-bold text-white/95 max-w-md leading-snug">
        {seg.frase}
      </p>
      <span
        aria-hidden="true"
        className="mt-6 inline-block w-14 h-1.5 rounded-full bg-white/85"
      />
    </div>
  );
};
