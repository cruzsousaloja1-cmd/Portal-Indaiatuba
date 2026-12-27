import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, XCircle } from 'lucide-react';

export function limparCodigoIndicacaoOuRep(valor: string): string {
  return String(valor || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 30);
}

export async function validarCodigosManualmenteAntesDeEnviar(params: {
  codigoIndicador?: string;
  representanteCodigo?: string;
}): Promise<{ ok: true; codigoIndicador?: string; representanteCodigo?: string } | { ok: false; erro: string }> {
  const refLimpo = limparCodigoIndicacaoOuRep(params.codigoIndicador || '');
  const repLimpo = limparCodigoIndicacaoOuRep(params.representanteCodigo || '');

  if (refLimpo) {
    try {
      const resp = await fetch(
        `/api/indicacoes/validar?codigo=${encodeURIComponent(refLimpo)}`
      );
      const data = (await resp.json().catch(() => ({}))) as {
        valido?: boolean;
        codigo?: string;
        erro?: string;
      };
      if (!resp.ok || !data.valido) {
        return { ok: false, erro: 'Código não encontrado' };
      }
    } catch {
      return { ok: false, erro: 'Código não encontrado' };
    }
  }

  if (repLimpo) {
    try {
      const resp = await fetch(
        `/api/representantes/consultar/${encodeURIComponent(repLimpo)}`
      );
      const data = (await resp.json().catch(() => ({}))) as {
        existe?: boolean;
        aprovado?: boolean;
        erro?: string;
      };
      if (!resp.ok || !data.existe || !data.aprovado) {
        return { ok: false, erro: 'Código não encontrado' };
      }
    } catch {
      return { ok: false, erro: 'Código não encontrado' };
    }
  }

  return {
    ok: true,
    codigoIndicador: refLimpo || undefined,
    representanteCodigo: repLimpo || undefined,
  };
}

interface CamposCodigosIndicacaoRepProps {
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  codigoIndicador: string;
  representanteCodigo: string;
  onChangeCodigoIndicador: (valor: string) => void;
  onChangeRepresentanteCodigo: (valor: string) => void;
  onEstadoValidacaoChange?: (estado: {
    refInvalido: boolean;
    repInvalido: boolean;
    validando: boolean;
  }) => void;
  tema?: 'claro' | 'escuro';
}

export function CamposCodigosIndicacaoRep({
  codigoIndicadorInicial,
  representanteCodigoInicial,
  codigoIndicador,
  representanteCodigo,
  onChangeCodigoIndicador,
  onChangeRepresentanteCodigo,
  onEstadoValidacaoChange,
  tema = 'claro',
}: CamposCodigosIndicacaoRepProps) {
  const refTravado = Boolean(limparCodigoIndicacaoOuRep(codigoIndicadorInicial || ''));
  const repTravado = Boolean(limparCodigoIndicacaoOuRep(representanteCodigoInicial || ''));

  const [refEstado, setRefEstado] = useState<{
    status: 'vazio' | 'validando' | 'valido' | 'invalido';
    mensagem: string;
  }>({ status: 'vazio', mensagem: '' });

  const [repEstado, setRepEstado] = useState<{
    status: 'vazio' | 'validando' | 'valido' | 'invalido';
    mensagem: string;
  }>({ status: 'vazio', mensagem: '' });

  const verificarRef = async (codigoBruto: string) => {
    const limpo = limparCodigoIndicacaoOuRep(codigoBruto);
    if (!limpo) {
      setRefEstado({ status: 'vazio', mensagem: '' });
      return;
    }
    setRefEstado({ status: 'validando', mensagem: 'Verificando código...' });
    try {
      const resp = await fetch(
        `/api/indicacoes/validar?codigo=${encodeURIComponent(limpo)}`
      );
      const data = (await resp.json().catch(() => ({}))) as {
        valido?: boolean;
        codigo?: string;
      };
      if (resp.ok && data.valido) {
        setRefEstado({
          status: 'valido',
          mensagem: `Código encontrado (${data.codigo || limpo})`,
        });
      } else {
        setRefEstado({ status: 'invalido', mensagem: 'Código não encontrado' });
      }
    } catch {
      setRefEstado({ status: 'invalido', mensagem: 'Código não encontrado' });
    }
  };

  const verificarRep = async (codigoBruto: string) => {
    const limpo = limparCodigoIndicacaoOuRep(codigoBruto);
    if (!limpo) {
      setRepEstado({ status: 'vazio', mensagem: '' });
      return;
    }
    setRepEstado({ status: 'validando', mensagem: 'Verificando código...' });
    try {
      const resp = await fetch(
        `/api/representantes/consultar/${encodeURIComponent(limpo)}`
      );
      const data = (await resp.json().catch(() => ({}))) as {
        existe?: boolean;
        aprovado?: boolean;
        nome?: string;
      };
      if (resp.ok && data.existe && data.aprovado) {
        setRepEstado({
          status: 'valido',
          mensagem: data.nome
            ? `Representante encontrado: ${data.nome}`
            : `Código encontrado (${limpo})`,
        });
      } else {
        setRepEstado({ status: 'invalido', mensagem: 'Código não encontrado' });
      }
    } catch {
      setRepEstado({ status: 'invalido', mensagem: 'Código não encontrado' });
    }
  };

  useEffect(() => {
    const limpo = limparCodigoIndicacaoOuRep(codigoIndicador);
    if (!limpo) {
      setRefEstado({ status: 'vazio', mensagem: '' });
      return;
    }
    if (refTravado) {
      void verificarRef(limpo);
      return;
    }
    const timer = window.setTimeout(() => {
      void verificarRef(limpo);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [codigoIndicador, refTravado]);

  useEffect(() => {
    const limpo = limparCodigoIndicacaoOuRep(representanteCodigo);
    if (!limpo) {
      setRepEstado({ status: 'vazio', mensagem: '' });
      return;
    }
    if (repTravado) {
      void verificarRep(limpo);
      return;
    }
    const timer = window.setTimeout(() => {
      void verificarRep(limpo);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [representanteCodigo, repTravado]);

  useEffect(() => {
    onEstadoValidacaoChange?.({
      refInvalido: refEstado.status === 'invalido',
      repInvalido: repEstado.status === 'invalido',
      validando: refEstado.status === 'validando' || repEstado.status === 'validando',
    });
  }, [refEstado.status, repEstado.status, onEstadoValidacaoChange]);

  const escuro = tema === 'escuro';
  const labelClass = escuro
    ? 'block text-xs font-bold text-slate-200 mb-1'
    : 'block text-sm font-bold text-slate-800 mb-1';

  const classeInput = (travado: boolean, invalido: boolean) => {
    if (travado) {
      return escuro
        ? 'w-full px-3.5 py-2.5 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-200 text-sm font-extrabold uppercase tracking-wider cursor-not-allowed'
        : 'w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 text-sm font-bold uppercase tracking-wider cursor-not-allowed';
    }
    if (invalido) {
      return escuro
        ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-red-500 text-white text-sm font-bold uppercase tracking-wider outline-none'
        : 'w-full px-4 py-2.5 rounded-xl bg-white border border-red-500 text-slate-900 text-sm font-bold uppercase tracking-wider outline-none focus:ring-2 focus:ring-red-200';
    }
    return escuro
      ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-bold uppercase tracking-wider outline-none focus:border-amber-400'
      : 'w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-bold uppercase tracking-wider outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className={labelClass}>
          {refTravado ? 'Código de indicação' : 'Código de indicação (opcional)'}
        </label>
        <div className="relative">
          <input
            type="text"
            value={codigoIndicador}
            onChange={(e) => {
              if (refTravado) return;
              onChangeCodigoIndicador(limparCodigoIndicacaoOuRep(e.target.value));
            }}
            onBlur={() => {
              if (!refTravado && codigoIndicador.trim()) {
                void verificarRef(codigoIndicador);
              }
            }}
            readOnly={refTravado}
            disabled={refTravado}
            placeholder={refTravado ? '' : 'Digite se tiver um código'}
            className={`${classeInput(refTravado, refEstado.status === 'invalido')} ${
              refTravado ? 'pr-9' : ''
            }`}
          />
          {refTravado && (
            <Lock
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          )}
        </div>
        {refEstado.status === 'validando' && (
          <p className="text-[11px] font-semibold text-slate-400 mt-1">
            {refEstado.mensagem}
          </p>
        )}
        {refEstado.status === 'valido' && (
          <p
            className={`text-[11px] font-semibold mt-1 inline-flex items-center gap-1 ${
              escuro ? 'text-emerald-300' : 'text-emerald-700'
            }`}
          >
            <CheckCircle2 size={12} /> {refEstado.mensagem}
          </p>
        )}
        {refEstado.status === 'invalido' && (
          <p
            className={`text-[11px] font-bold mt-1 inline-flex items-center gap-1 ${
              escuro ? 'text-red-300' : 'text-red-600'
            }`}
          >
            <XCircle size={12} /> Código não encontrado
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>
          {repTravado ? 'Código do representante' : 'Código do representante (opcional)'}
        </label>
        <div className="relative">
          <input
            type="text"
            value={representanteCodigo}
            onChange={(e) => {
              if (repTravado) return;
              onChangeRepresentanteCodigo(limparCodigoIndicacaoOuRep(e.target.value));
            }}
            onBlur={() => {
              if (!repTravado && representanteCodigo.trim()) {
                void verificarRep(representanteCodigo);
              }
            }}
            readOnly={repTravado}
            disabled={repTravado}
            placeholder={repTravado ? '' : 'Digite se tiver um código'}
            className={`${classeInput(repTravado, repEstado.status === 'invalido')} ${
              repTravado ? 'pr-9' : ''
            }`}
          />
          {repTravado && (
            <Lock
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          )}
        </div>
        {repEstado.status === 'validando' && (
          <p className="text-[11px] font-semibold text-slate-400 mt-1">
            {repEstado.mensagem}
          </p>
        )}
        {repEstado.status === 'valido' && (
          <p
            className={`text-[11px] font-semibold mt-1 inline-flex items-center gap-1 ${
              escuro ? 'text-emerald-300' : 'text-emerald-700'
            }`}
          >
            <CheckCircle2 size={12} /> {repEstado.mensagem}
          </p>
        )}
        {repEstado.status === 'invalido' && (
          <p
            className={`text-[11px] font-bold mt-1 inline-flex items-center gap-1 ${
              escuro ? 'text-red-300' : 'text-red-600'
            }`}
          >
            <XCircle size={12} /> Código não encontrado
          </p>
        )}
      </div>
    </div>
  );
}
