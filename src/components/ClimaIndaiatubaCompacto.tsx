import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import type { ClimaIndaiatubaPublico } from '../types';

function dataHojeIndaiatubaIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function horaAtualIndaiatuba(): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

function IconeTempo({
  code,
  className = 'w-4 h-4',
  tema = 'escuro',
}: {
  code?: number;
  className?: string;
  tema?: 'claro' | 'escuro';
}) {
  const corSol = tema === 'escuro' ? 'text-yellow-300' : 'text-amber-500';
  const corNuvem = tema === 'escuro' ? 'text-white' : 'text-slate-500';
  const corChuva = tema === 'escuro' ? 'text-sky-300' : 'text-blue-600';
  const corRaio = tema === 'escuro' ? 'text-yellow-300' : 'text-amber-600';

  if (typeof code !== 'number' || Number.isNaN(code)) {
    return <Sun className={`${className} ${corSol} shrink-0`} />;
  }
  if (code === 0) {
    return <Sun className={`${className} ${corSol} shrink-0`} />;
  }
  if (code === 1 || code === 2) {
    return <CloudSun className={`${className} ${corSol} shrink-0`} />;
  }
  if (code === 3) {
    return <Cloud className={`${className} ${corNuvem} shrink-0`} />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog className={`${className} ${corNuvem} shrink-0`} />;
  }
  if (code >= 95 && code <= 99) {
    return <CloudLightning className={`${className} ${corRaio} shrink-0`} />;
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${className} ${corChuva} shrink-0`} />;
  }
  return <CloudSun className={`${className} ${corSol} shrink-0`} />;
}

function useClimaIndaiatuba() {
  const [clima, setClima] = useState<ClimaIndaiatubaPublico | null>(null);

  const buscar = useCallback(async () => {
    try {
      const r = await fetch('/api/clima-indaiatuba', { cache: 'no-store' });
      if (!r.ok) {
        setClima(null);
        return;
      }
      const d = (await r.json().catch(() => null)) as
        | ClimaIndaiatubaPublico
        | { ok?: false }
        | null;
      const hojeIso = dataHojeIndaiatubaIso();
      if (
        !d ||
        !d.ok ||
        typeof d.temperaturaC !== 'number' ||
        Number.isNaN(d.temperaturaC) ||
        (d.dataIso && d.dataIso !== hojeIso)
      ) {
        setClima(null);
        return;
      }
      setClima(d as ClimaIndaiatubaPublico);
    } catch {
      // Se falhar a internet da previsão, nunca mostra temperatura inventada ou parada
      setClima(null);
    }
  }, []);

  useEffect(() => {
    void buscar();
    // Atualiza a temperatura automaticamente a cada 30 minutos
    const interval = window.setInterval(() => {
      void buscar();
    }, 30 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [buscar]);

  return clima;
}

function useHoraIndaiatuba() {
  const [hora, setHora] = useState<string>(() => horaAtualIndaiatuba());

  useEffect(() => {
    const atualizar = () => {
      const nova = horaAtualIndaiatuba();
      setHora((prev) => (prev === nova ? prev : nova));
    };
    atualizar();
    // Atualiza a cada 10s para virar o minuto praticamente exato sem pesar
    const timer = window.setInterval(atualizar, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return hora;
}

const ModalPrevisaoIndaiatuba: React.FC<{
  clima: ClimaIndaiatubaPublico;
  hora: string;
  onFechar: () => void;
}> = ({ clima, hora, onFechar }) => {
  const dias = Array.isArray(clima.previsao) ? clima.previsao : [];

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-clima-indaiatuba"
      onClick={onFechar}
      className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white text-slate-950 rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B3D24]">
              Indaiatuba · {hora}
            </p>
            <h3
              id="titulo-clima-indaiatuba"
              className="text-xl font-black text-slate-950 leading-tight"
            >
              Previsão hoje e amanhã
            </h3>
            {clima.condicao && (
              <p className="text-sm font-semibold text-slate-600 mt-0.5">
                {clima.condicao}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar previsão do tempo"
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Temperatura atual */}
        <div className="flex items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-4xl font-black text-[#0B3D24] tabular-nums">
              {clima.temperaturaC}°C
            </span>
            <div className="text-xs font-bold text-slate-700 space-y-0.5">
              {(typeof clima.minimaC === 'number' || typeof clima.maximaC === 'number') && (
                <p className="tabular-nums">
                  {typeof clima.minimaC === 'number' ? `Mín ${clima.minimaC}°` : ''}
                  {typeof clima.minimaC === 'number' && typeof clima.maximaC === 'number'
                    ? ' · '
                    : ''}
                  {typeof clima.maximaC === 'number' ? `Máx ${clima.maximaC}°` : ''}
                </p>
              )}
              {typeof clima.sensacaoC === 'number' && (
                <p className="text-slate-600">Sensação {clima.sensacaoC}°C</p>
              )}
            </div>
          </div>
          <IconeTempo code={clima.weatherCode} tema="claro" className="w-10 h-10" />
        </div>

        {/* Hoje e Amanhã: Manhã, Tarde e Noite */}
        {dias.length > 0 && (
          <div className="space-y-3">
            {dias.map((dia) => (
              <div
                key={dia.dataIso}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-slate-950">{dia.rotulo}</h4>
                  {(typeof dia.minimaC === 'number' || typeof dia.maximaC === 'number') && (
                    <span className="text-xs font-bold text-slate-600 tabular-nums">
                      {typeof dia.minimaC === 'number' ? `mín ${dia.minimaC}°` : ''}
                      {typeof dia.minimaC === 'number' && typeof dia.maximaC === 'number'
                        ? ' · '
                        : ''}
                      {typeof dia.maximaC === 'number' ? `máx ${dia.maximaC}°` : ''}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {dia.periodos.map((p) => (
                    <div
                      key={`${dia.dataIso}-${p.rotulo}`}
                      className="rounded-xl bg-white border border-slate-200 px-2 py-2.5 text-center space-y-1 shadow-2xs"
                    >
                      <p className="text-[11px] font-extrabold text-slate-600">
                        {p.rotulo}
                      </p>
                      <div className="flex justify-center">
                        <IconeTempo
                          code={p.weatherCode}
                          tema="claro"
                          className="w-5 h-5"
                        />
                      </div>
                      <p className="text-base font-black text-slate-950 tabular-nums">
                        {p.temperaturaC}°
                      </p>
                      <p className="text-[10px] font-bold text-blue-700 inline-flex items-center justify-center gap-0.5 tabular-nums">
                        <CloudRain className="w-3 h-3 shrink-0" />
                        <span>{p.chuvaPct}%</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Extras compactos */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-slate-200 px-2 py-2">
            <CloudRain className="w-4 h-4 text-blue-700 mx-auto mb-0.5" />
            <p className="text-[10px] font-bold text-slate-500">Chuva</p>
            <p className="text-xs font-black text-slate-950 tabular-nums">
              {clima.chuvaPct}%
            </p>
          </div>
          {typeof clima.umidadePct === 'number' && (
            <div className="rounded-xl border border-slate-200 px-2 py-2">
              <Droplets className="w-4 h-4 text-cyan-700 mx-auto mb-0.5" />
              <p className="text-[10px] font-bold text-slate-500">Umidade</p>
              <p className="text-xs font-black text-slate-950 tabular-nums">
                {clima.umidadePct}%
              </p>
            </div>
          )}
          {typeof clima.ventoKmh === 'number' && (
            <div className="rounded-xl border border-slate-200 px-2 py-2">
              <Wind className="w-4 h-4 text-slate-600 mx-auto mb-0.5" />
              <p className="text-[10px] font-bold text-slate-500">Vento</p>
              <p className="text-xs font-black text-slate-950 tabular-nums">
                {clima.ventoKmh} km/h
              </p>
            </div>
          )}
        </div>

        {clima.atualizadoHora && (
          <p className="text-[11px] font-semibold text-slate-500 text-center tabular-nums">
            Atualizado às {clima.atualizadoHora} · Open-Meteo (atualiza a cada 30 min)
          </p>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};

/**
 * Mostrador compacto fixo no topo, ao lado da logo INDAIA NEWS:
 * - Hora atual de Indaiatuba (10:05) atualizando a cada minuto
 * - Temperatura atual + ícone de sol/nuvem/chuva (se Open-Meteo responder)
 * - Mín e máx pequeno embaixo
 * - Se falhar a internet da previsão, mostra somente a hora
 */
export const RelogioClimaTopo: React.FC = () => {
  const hora = useHoraIndaiatuba();
  const clima = useClimaIndaiatuba();
  const [aberto, setAberto] = useState(false);

  const temClima = Boolean(clima && typeof clima.temperaturaC === 'number');
  const temMinMax =
    temClima &&
    (typeof clima?.minimaC === 'number' || typeof clima?.maximaC === 'number');

  if (!temClima || !clima) {
    return (
      <div
        aria-label={`Hora atual em Indaiatuba: ${hora}`}
        className="inline-flex items-center px-2.5 py-1.5 rounded-xl bg-[#145C37] border border-white/80 shadow-sm text-white text-[13px] sm:text-base font-black tabular-nums whitespace-nowrap shrink-0 leading-none"
      >
        <span>{hora}</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label={`Hora ${hora} e tempo ${clima.temperaturaC} graus em Indaiatuba. Toque para ver previsão.`}
        className="inline-flex flex-col items-center justify-center px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#145C37] hover:bg-[#196E42] border border-white/80 shadow-sm text-white transition-colors cursor-pointer shrink-0 leading-none"
      >
        <div className="flex items-center gap-1 sm:gap-1.5 text-[13px] sm:text-base font-black text-white tabular-nums whitespace-nowrap">
          <span>{hora}</span>
          <span className="w-px h-3 sm:h-3.5 bg-white/60" aria-hidden="true" />
          <IconeTempo code={clima.weatherCode} tema="escuro" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="text-white font-black">{clima.temperaturaC}°</span>
        </div>
        {temMinMax && (
          <span className="text-[9.5px] sm:text-[11px] font-bold text-white tabular-nums whitespace-nowrap mt-0.5">
            {typeof clima.minimaC === 'number' ? `mín ${clima.minimaC}°` : ''}
            {typeof clima.minimaC === 'number' && typeof clima.maximaC === 'number'
              ? ' '
              : ''}
            {typeof clima.maximaC === 'number' ? `máx ${clima.maximaC}°` : ''}
          </span>
        )}
      </button>

      {aberto && (
        <ModalPrevisaoIndaiatuba
          clima={clima}
          hora={hora}
          onFechar={() => setAberto(false)}
        />
      )}
    </>
  );
};

interface ClimaIndaiatubaCompactoProps {
  tema?: 'claro' | 'escuro';
}

export const ClimaIndaiatubaCompacto: React.FC<ClimaIndaiatubaCompactoProps> = ({
  tema = 'claro',
}) => {
  const clima = useClimaIndaiatuba();
  const hora = useHoraIndaiatuba();
  const [aberto, setAberto] = useState(false);

  if (!clima) return null;

  const trechoMinMax =
    typeof clima.minimaC === 'number' && typeof clima.maximaC === 'number'
      ? ` · mín ${clima.minimaC}° máx ${clima.maximaC}°`
      : '';
  const textoLinha = `${clima.cidade} ${clima.temperaturaC}°C${trechoMinMax}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label={`Abrir previsão do tempo: ${textoLinha}`}
        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap tabular-nums rounded-lg px-2 py-1 transition-colors cursor-pointer ${
          tema === 'escuro'
            ? 'text-amber-300 hover:bg-white/10'
            : 'text-slate-700 hover:text-[#0B3D24] hover:bg-slate-100'
        }`}
      >
        <IconeTempo code={clima.weatherCode} tema={tema} className="w-3.5 h-3.5" />
        <span>{textoLinha}</span>
      </button>

      {aberto && (
        <ModalPrevisaoIndaiatuba
          clima={clima}
          hora={hora}
          onFechar={() => setAberto(false)}
        />
      )}
    </>
  );
};
