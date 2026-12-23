import React, { useEffect, useState } from 'react';
import { CloudRain, Droplets, Thermometer, Wind, X } from 'lucide-react';
import type { ClimaIndaiatubaPublico } from '../types';

interface ClimaIndaiatubaCompactoProps {
  tema?: 'claro' | 'escuro';
}

export const ClimaIndaiatubaCompacto: React.FC<ClimaIndaiatubaCompactoProps> = ({
  tema = 'claro',
}) => {
  const [clima, setClima] = useState<ClimaIndaiatubaPublico | null>(null);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    let ativo = true;
    fetch('/api/clima-indaiatuba')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ClimaIndaiatubaPublico | { ok?: false } | null) => {
        if (!ativo || !d || !d.ok || typeof d.temperaturaC !== 'number') return;
        setClima(d as ClimaIndaiatubaPublico);
      })
      .catch(() => {
        // Previsão é opcional e nunca exibe erro ao público
      });
    return () => {
      ativo = false;
    };
  }, []);

  if (!clima) return null;

  const trechoMinima =
    typeof clima.minimaC === 'number' ? `, mínima ${clima.minimaC}°` : '';
  const textoLinha = `${clima.cidade} hoje ${clima.temperaturaC}°C${trechoMinima}, chuva ${clima.chuvaPct}%`;

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label={`Abrir detalhes da previsão do tempo: ${textoLinha}`}
        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap tabular-nums rounded-lg px-2 py-1 transition-colors cursor-pointer ${
          tema === 'escuro'
            ? 'text-amber-300 hover:bg-white/10'
            : 'text-slate-700 hover:text-[#0B3D24] hover:bg-slate-100'
        }`}
      >
        <CloudRain
          className={`w-3.5 h-3.5 shrink-0 ${
            tema === 'escuro' ? 'text-amber-300' : 'text-[#0B3D24]'
          }`}
        />
        <span>{textoLinha}</span>
      </button>

      {aberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-clima-indaiatuba"
          onClick={() => setAberto(false)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white text-slate-950 rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B3D24]">
                  Previsão do tempo
                </p>
                <h3
                  id="titulo-clima-indaiatuba"
                  className="text-xl font-black text-slate-950 leading-tight"
                >
                  {clima.cidade} hoje
                </h3>
                {clima.condicao && (
                  <p className="text-sm font-semibold text-slate-600 mt-0.5">
                    {clima.condicao}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAberto(false)}
                aria-label="Fechar previsão do tempo"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-slate-950 tabular-nums">
                  {clima.temperaturaC}°C
                </span>
                {typeof clima.sensacaoC === 'number' && (
                  <span className="text-xs font-bold text-slate-600">
                    Sensação {clima.sensacaoC}°C
                  </span>
                )}
              </div>
              <CloudRain className="w-7 h-7 text-[#0B3D24] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
              {typeof clima.maximaC === 'number' && (
                <div className="rounded-xl border border-slate-200 p-3 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-rose-600 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Máxima hoje</p>
                    <p className="font-black text-slate-950 tabular-nums">{clima.maximaC}°C</p>
                  </div>
                </div>
              )}
              {typeof clima.minimaC === 'number' && (
                <div className="rounded-xl border border-slate-200 p-3 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-sky-600 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Mínima hoje</p>
                    <p className="font-black text-slate-950 tabular-nums">{clima.minimaC}°C</p>
                  </div>
                </div>
              )}
              <div className="rounded-xl border border-slate-200 p-3 flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-blue-700 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Chance de chuva</p>
                  <p className="font-black text-slate-950 tabular-nums">{clima.chuvaPct}%</p>
                </div>
              </div>
              {typeof clima.umidadePct === 'number' && (
                <div className="rounded-xl border border-slate-200 p-3 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-cyan-700 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Umidade</p>
                    <p className="font-black text-slate-950 tabular-nums">{clima.umidadePct}%</p>
                  </div>
                </div>
              )}
              {typeof clima.ventoKmh === 'number' && (
                <div className="rounded-xl border border-slate-200 p-3 flex items-center gap-2 col-span-2">
                  <Wind className="w-4 h-4 text-slate-700 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Vento</p>
                    <p className="font-black text-slate-950 tabular-nums">{clima.ventoKmh} km/h</p>
                  </div>
                </div>
              )}
            </div>

            {clima.atualizadoHora && (
              <p className="text-[11px] font-semibold text-slate-500 text-center tabular-nums">
                Atualizado às {clima.atualizadoHora} · Dados meteorológicos ao vivo
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};
