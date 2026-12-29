import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import type { ClimaIndaiatubaPublico, DiaPrevisaoClima, PeriodoPrevisaoClima } from '../types';

const OPEN_METEO_URL_ATUAL =
  'https://api.open-meteo.com/v1/forecast?latitude=-23.09&longitude=-47.21&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FSao_Paulo';

const OPEN_METEO_URL_PREVISAO =
  'https://api.open-meteo.com/v1/forecast?latitude=-23.09&longitude=-47.21&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=America%2FSao_Paulo&forecast_days=2';

const CHAVE_CLIMA_STORAGE = 'indaia_news_clima_cache_v1';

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

function descreverCodigoClimaWmo(code?: number): string {
  if (typeof code !== 'number' || Number.isNaN(code)) return 'Tempo em Indaiatuba';
  if (code === 0) return 'Céu limpo';
  if (code === 1 || code === 2) return 'Poucas nuvens';
  if (code === 3) return 'Nublado';
  if (code === 45 || code === 48) return 'Neblina';
  if (code >= 51 && code <= 57) return 'Garoa';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Chuva';
  if (code >= 95 && code <= 99) return 'Tempestade';
  return 'Parcialmente nublado';
}

function lerClimaSalvo(): ClimaIndaiatubaPublico | null {
  try {
    const raw = localStorage.getItem(CHAVE_CLIMA_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClimaIndaiatubaPublico;
    if (!parsed || !parsed.ok || typeof parsed.temperaturaC !== 'number' || Number.isNaN(parsed.temperaturaC)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function salvarClimaLocal(dados: ClimaIndaiatubaPublico): void {
  try {
    localStorage.setItem(CHAVE_CLIMA_STORAGE, JSON.stringify(dados));
  } catch {
    // ignora falha de armazenamento
  }
}

function montarPrevisaoDias(json: {
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    precipitation_probability?: number[];
    weather_code?: number[];
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}): DiaPrevisaoClima[] {
  const hTimes = Array.isArray(json?.hourly?.time) ? json.hourly.time : [];
  const hTemps = Array.isArray(json?.hourly?.temperature_2m) ? json.hourly.temperature_2m : [];
  const hChuva = Array.isArray(json?.hourly?.precipitation_probability)
    ? json.hourly.precipitation_probability
    : [];
  const hCodes = Array.isArray(json?.hourly?.weather_code) ? json.hourly.weather_code : [];

  const montarPeriodo = (
    dataDia: string,
    rotulo: 'Manhã' | 'Tarde' | 'Noite',
    horaInicio: number,
    horaFim: number
  ): PeriodoPrevisaoClima | null => {
    const temps: number[] = [];
    const chuvas: number[] = [];
    const codes: number[] = [];
    for (let i = 0; i < hTimes.length; i++) {
      const tStr = String(hTimes[i] || '');
      if (!tStr.startsWith(`${dataDia}T`)) continue;
      const hora = Number(tStr.slice(11, 13));
      if (Number.isNaN(hora) || hora < horaInicio || hora > horaFim) continue;
      const tv = hTemps[i];
      if (typeof tv === 'number' && !Number.isNaN(tv)) temps.push(tv);
      const cv = hChuva[i];
      if (typeof cv === 'number' && !Number.isNaN(cv)) chuvas.push(cv);
      const wv = hCodes[i];
      if (typeof wv === 'number' && !Number.isNaN(wv)) codes.push(wv);
    }
    if (temps.length === 0) return null;
    const tempMedia = Math.round(temps.reduce((acc, v) => acc + v, 0) / temps.length);
    const chuvaMax =
      chuvas.length > 0 ? Math.max(0, Math.min(100, Math.round(Math.max(...chuvas)))) : 0;
    const codeRep = codes.length > 0 ? codes[Math.floor(codes.length / 2)] : 0;
    return {
      rotulo,
      temperaturaC: tempMedia,
      chuvaPct: chuvaMax,
      weatherCode: codeRep,
      condicao: descreverCodigoClimaWmo(codeRep),
    };
  };

  const dailyTimes = Array.isArray(json?.daily?.time) ? json.daily.time : [];
  const dias: DiaPrevisaoClima[] = [];
  for (let d = 0; d < Math.min(2, dailyTimes.length); d++) {
    const dataDia = String(dailyTimes[d] || '');
    if (!dataDia) continue;
    const periodos = [
      montarPeriodo(dataDia, 'Manhã', 6, 11),
      montarPeriodo(dataDia, 'Tarde', 12, 17),
      montarPeriodo(dataDia, 'Noite', 18, 23),
    ].filter((p): p is PeriodoPrevisaoClima => Boolean(p));
    const minDia = json?.daily?.temperature_2m_min?.[d];
    const maxDia = json?.daily?.temperature_2m_max?.[d];
    dias.push({
      rotulo: d === 0 ? 'Hoje' : 'Amanhã',
      dataIso: dataDia,
      ...(typeof minDia === 'number' && !Number.isNaN(minDia)
        ? { minimaC: Math.round(minDia) }
        : {}),
      ...(typeof maxDia === 'number' && !Number.isNaN(maxDia)
        ? { maximaC: Math.round(maxDia) }
        : {}),
      periodos,
    });
  }
  return dias;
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

/**
 * Busca a temperatura direto do navegador na API gratuita Open-Meteo (sem chave e sem servidor próprio).
 * - Guarda a última temperatura boa no localStorage
 * - Se falhar, tenta de novo em 10 segundos
 * - Quando funciona, atualiza automaticamente a cada 30 minutos
 */
function useClimaIndaiatuba() {
  const [clima, setClima] = useState<ClimaIndaiatubaPublico | null>(() => lerClimaSalvo());
  const retryTimerRef = useRef<number | null>(null);
  const montadoRef = useRef(true);

  const buscarPrevisaoCompleta = useCallback(async () => {
    try {
      const r = await fetch(OPEN_METEO_URL_PREVISAO, { cache: 'no-store' });
      if (!r.ok) return;
      const json = (await r.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          apparent_temperature?: number;
          weather_code?: number;
          wind_speed_10m?: number;
        };
        hourly?: {
          time?: string[];
          temperature_2m?: number[];
          precipitation_probability?: number[];
          weather_code?: number[];
        };
        daily?: {
          time?: string[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_probability_max?: number[];
          weather_code?: number[];
        };
      };
      const tempRaw = json?.current?.temperature_2m;
      if (typeof tempRaw !== 'number' || Number.isNaN(tempRaw) || !montadoRef.current) return;

      const maxRaw = json?.daily?.temperature_2m_max?.[0];
      const minRaw = json?.daily?.temperature_2m_min?.[0];
      const chuvaRaw = json?.daily?.precipitation_probability_max?.[0];
      const sensRaw = json?.current?.apparent_temperature;
      const umidRaw = json?.current?.relative_humidity_2m;
      const ventoRaw = json?.current?.wind_speed_10m;
      const codeRaw = json?.current?.weather_code ?? json?.daily?.weather_code?.[0];
      const previsao = montarPrevisaoDias(json);

      const completo: ClimaIndaiatubaPublico = {
        ok: true,
        cidade: 'Indaiatuba',
        dataIso: dataHojeIndaiatubaIso(),
        temperaturaC: Math.round(tempRaw),
        ...(typeof maxRaw === 'number' && !Number.isNaN(maxRaw)
          ? { maximaC: Math.round(maxRaw) }
          : {}),
        ...(typeof minRaw === 'number' && !Number.isNaN(minRaw)
          ? { minimaC: Math.round(minRaw) }
          : {}),
        chuvaPct:
          typeof chuvaRaw === 'number' && !Number.isNaN(chuvaRaw)
            ? Math.max(0, Math.min(100, Math.round(chuvaRaw)))
            : 0,
        ...(typeof sensRaw === 'number' && !Number.isNaN(sensRaw)
          ? { sensacaoC: Math.round(sensRaw) }
          : {}),
        ...(typeof umidRaw === 'number' && !Number.isNaN(umidRaw)
          ? { umidadePct: Math.max(0, Math.min(100, Math.round(umidRaw))) }
          : {}),
        ...(typeof ventoRaw === 'number' && !Number.isNaN(ventoRaw)
          ? { ventoKmh: Math.round(ventoRaw) }
          : {}),
        ...(typeof codeRaw === 'number' && !Number.isNaN(codeRaw)
          ? { weatherCode: codeRaw }
          : {}),
        condicao: descreverCodigoClimaWmo(codeRaw),
        atualizadoHora: horaAtualIndaiatuba(),
        previsao,
      };
      setClima(completo);
      salvarClimaLocal(completo);
    } catch {
      // mantém dados atuais ou já salvos sem quebrar a tela
    }
  }, []);

  const buscar = useCallback(async () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    try {
      const r = await fetch(OPEN_METEO_URL_ATUAL, { cache: 'no-store' });
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }
      const json = (await r.json()) as {
        current?: {
          temperature_2m?: number;
          weather_code?: number;
        };
        daily?: {
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
        };
      };
      const tempRaw = json?.current?.temperature_2m;
      if (typeof tempRaw !== 'number' || Number.isNaN(tempRaw)) {
        throw new Error('Temperatura inválida');
      }
      if (!montadoRef.current) return;

      const codeRaw = json?.current?.weather_code;
      const maxRaw = json?.daily?.temperature_2m_max?.[0];
      const minRaw = json?.daily?.temperature_2m_min?.[0];

      setClima((prev) => {
        const novo: ClimaIndaiatubaPublico = {
          ...(prev || { ok: true, cidade: 'Indaiatuba', chuvaPct: 0 }),
          ok: true,
          cidade: 'Indaiatuba',
          dataIso: dataHojeIndaiatubaIso(),
          temperaturaC: Math.round(tempRaw),
          ...(typeof maxRaw === 'number' && !Number.isNaN(maxRaw)
            ? { maximaC: Math.round(maxRaw) }
            : {}),
          ...(typeof minRaw === 'number' && !Number.isNaN(minRaw)
            ? { minimaC: Math.round(minRaw) }
            : {}),
          ...(typeof codeRaw === 'number' && !Number.isNaN(codeRaw)
            ? { weatherCode: codeRaw }
            : {}),
          condicao: descreverCodigoClimaWmo(codeRaw),
          atualizadoHora: horaAtualIndaiatuba(),
        };
        salvarClimaLocal(novo);
        return novo;
      });

      // Atualiza previsão detalhada (hoje e amanhã: manhã, tarde, noite) em paralelo
      void buscarPrevisaoCompleta();
    } catch {
      // Se falhar, tenta novamente em 10 segundos e mantém a última temperatura boa salva
      if (montadoRef.current) {
        retryTimerRef.current = window.setTimeout(() => {
          void buscar();
        }, 10_000);
      }
    }
  }, [buscarPrevisaoCompleta]);

  useEffect(() => {
    montadoRef.current = true;
    void buscar();
    const interval = window.setInterval(() => {
      void buscar();
    }, 30 * 60 * 1000);
    return () => {
      montadoRef.current = false;
      window.clearInterval(interval);
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, [buscar]);

  return { clima, atualizarPrevisao: buscarPrevisaoCompleta };
}

function useHoraIndaiatuba() {
  const [hora, setHora] = useState<string>(() => horaAtualIndaiatuba());

  useEffect(() => {
    const atualizar = () => {
      const nova = horaAtualIndaiatuba();
      setHora((prev) => (prev === nova ? prev : nova));
    };
    atualizar();
    const timer = window.setInterval(atualizar, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return hora;
}

const ModalPrevisaoIndaiatuba: React.FC<{
  clima: ClimaIndaiatubaPublico | null;
  hora: string;
  onFechar: () => void;
}> = ({ clima, hora, onFechar }) => {
  const dias = Array.isArray(clima?.previsao) ? clima!.previsao! : [];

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
            {clima?.condicao && (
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
              {typeof clima?.temperaturaC === 'number' ? `${clima.temperaturaC}°C` : '--°C'}
            </span>
            <div className="text-xs font-bold text-slate-700 space-y-0.5">
              {(typeof clima?.minimaC === 'number' || typeof clima?.maximaC === 'number') && (
                <p className="tabular-nums">
                  {typeof clima?.minimaC === 'number' ? `Mín ${clima.minimaC}°` : ''}
                  {typeof clima?.minimaC === 'number' && typeof clima?.maximaC === 'number'
                    ? ' · '
                    : ''}
                  {typeof clima?.maximaC === 'number' ? `Máx ${clima.maximaC}°` : ''}
                </p>
              )}
              {typeof clima?.sensacaoC === 'number' && (
                <p className="text-slate-600">Sensação {clima.sensacaoC}°C</p>
              )}
            </div>
          </div>
          <IconeTempo code={clima?.weatherCode} tema="claro" className="w-10 h-10" />
        </div>

        {/* Hoje e Amanhã: Manhã, Tarde e Noite */}
        {dias.length > 0 ? (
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
        ) : (
          <p className="text-sm font-semibold text-slate-600 text-center py-2">
            Carregando previsão detalhada de Indaiatuba...
          </p>
        )}

        {/* Extras compactos */}
        {clima && (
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
        )}

        {clima?.atualizadoHora && (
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
 * Mostrador compacto fixo no topo, ao lado da logo INDAIÁ VIEWS:
 * - Hora atual de Indaiatuba (10:05) atualizando a cada minuto
 * - Temperatura atual direto da Open-Meteo (sem chave e sem servidor próprio)
 * - Enquanto carrega mostra --°, nunca esconde a parte da temperatura
 * - Mín e máx em branco pequeno embaixo
 */
export const RelogioClimaTopo: React.FC = () => {
  const hora = useHoraIndaiatuba();
  const { clima, atualizarPrevisao } = useClimaIndaiatuba();
  const [aberto, setAberto] = useState(false);

  const tempExibida =
    clima && typeof clima.temperaturaC === 'number'
      ? `${clima.temperaturaC}°`
      : '--°';
  const temMinMax =
    Boolean(clima) &&
    (typeof clima?.minimaC === 'number' || typeof clima?.maximaC === 'number');

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setAberto(true);
          void atualizarPrevisao();
        }}
        aria-label={`Hora ${hora} e tempo ${tempExibida} em Indaiatuba. Toque para ver previsão.`}
        className="inline-flex flex-col items-center justify-center px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#145C37] hover:bg-[#196E42] border border-white/80 shadow-sm text-white transition-colors cursor-pointer shrink-0 leading-none"
      >
        <div className="flex items-center gap-1 sm:gap-1.5 text-[11.5px] sm:text-base font-black text-white tabular-nums whitespace-nowrap">
          <span>{hora}</span>
          <span className="w-px h-3 sm:h-3.5 bg-white/60" aria-hidden="true" />
          <IconeTempo code={clima?.weatherCode} tema="escuro" className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-white font-black">{tempExibida}</span>
        </div>
        <span className="text-[8.5px] sm:text-[11px] font-bold text-white tabular-nums whitespace-nowrap mt-0.5">
          {temMinMax ? (
            <>
              {typeof clima?.minimaC === 'number' ? `mín ${clima.minimaC}°` : ''}
              {typeof clima?.minimaC === 'number' && typeof clima?.maximaC === 'number'
                ? ' '
                : ''}
              {typeof clima?.maximaC === 'number' ? `máx ${clima.maximaC}°` : ''}
            </>
          ) : (
            'mín --° máx --°'
          )}
        </span>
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
  const { clima, atualizarPrevisao } = useClimaIndaiatuba();
  const hora = useHoraIndaiatuba();
  const [aberto, setAberto] = useState(false);

  const tempTexto =
    clima && typeof clima.temperaturaC === 'number'
      ? `${clima.temperaturaC}°C`
      : '--°C';
  const trechoMinMax =
    clima &&
    typeof clima.minimaC === 'number' &&
    typeof clima.maximaC === 'number'
      ? ` · mín ${clima.minimaC}° máx ${clima.maximaC}°`
      : '';
  const textoLinha = `Indaiatuba ${tempTexto}${trechoMinMax}`;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setAberto(true);
          void atualizarPrevisao();
        }}
        aria-label={`Abrir previsão do tempo: ${textoLinha}`}
        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap tabular-nums rounded-lg px-2 py-1 transition-colors cursor-pointer ${
          tema === 'escuro'
            ? 'text-white hover:bg-white/10'
            : 'text-slate-700 hover:text-[#0B3D24] hover:bg-slate-100'
        }`}
      >
        <IconeTempo code={clima?.weatherCode} tema={tema} className="w-3.5 h-3.5" />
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
