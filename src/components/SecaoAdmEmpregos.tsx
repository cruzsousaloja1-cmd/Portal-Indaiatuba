import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  CandidaturaVagaItem,
  CurriculoSalvo,
  StatusFonteVaga,
  VagaEmpregoItem,
} from '../types';
import { baixarCurriculoPDF } from '../utils/pdfCurriculo';

interface SecaoAdmEmpregosProps {
  tokenAdm: string;
  onTokenInvalido: () => void;
}

interface RespostaAdmEmpregos {
  atualizadoHora: string;
  totalVagasPublicas: number;
  fontes: StatusFonteVaga[];
  avisoIndisponibilidade?: string;
  vagasEmpresas: VagaEmpregoItem[];
  candidaturas: CandidaturaVagaItem[];
  curriculos: CurriculoSalvo[];
}

function classeCardStatusAdm(status?: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-50 border-2 border-emerald-500';
  if (status === 'rejeitado') return 'bg-red-50 border-2 border-red-500';
  return 'bg-amber-50 border-2 border-amber-400';
}

export const SecaoAdmEmpregos: React.FC<SecaoAdmEmpregosProps> = ({
  tokenAdm,
  onTokenInvalido,
}) => {
  const [dados, setDados] = useState<RespostaAdmEmpregos | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizandoFontes, setAtualizandoFontes] = useState(false);
  const [msg, setMsg] = useState('');
  const [erro, setErro] = useState('');
  const [subaba, setSubaba] = useState<'empresas' | 'candidaturas'>('empresas');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/adm/empregos', {
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const json = (await resp.json().catch(() => ({}))) as RespostaAdmEmpregos & { erro?: string };
      if (!resp.ok) {
        setErro(json.erro || 'Erro ao carregar dados de Empregos.');
        return;
      }
      setDados(json);
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm, onTokenInvalido]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const atualizarFontesAgora = async () => {
    setAtualizandoFontes(true);
    setMsg('');
    setErro('');
    try {
      const resp = await fetch('/api/adm/empregos/atualizar-fontes', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const json = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        totalVagasPublicas?: number;
        atualizadoHora?: string;
      };
      if (!resp.ok) {
        setErro(json.erro || 'Falha ao atualizar fontes oficiais.');
        return;
      }
      setMsg(
        `Fontes atualizadas às ${json.atualizadoHora}: ${json.totalVagasPublicas} vagas públicas carregadas.`
      );
      await carregar();
    } finally {
      setAtualizandoFontes(false);
    }
  };

  const mudarStatusVaga = async (
    id: string,
    status: 'pendente' | 'aprovado' | 'rejeitado'
  ) => {
    const resp = await fetch(`/api/adm/empregos/vagas/${id}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenAdm}`,
      },
      body: JSON.stringify({ status }),
    });
    if (resp.status === 401) {
      onTokenInvalido();
      return;
    }
    if (resp.ok) {
      setDados((prev) =>
        prev
          ? {
              ...prev,
              vagasEmpresas: prev.vagasEmpresas.map((v) =>
                v.id === id ? { ...v, statusAprovacao: status } : v
              ),
            }
          : prev
      );
    }
  };

  const excluirVaga = async (id: string) => {
    const resp = await fetch(`/api/adm/empregos/vagas/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenAdm}` },
    });
    if (resp.ok) {
      setDados((prev) =>
        prev
          ? { ...prev, vagasEmpresas: prev.vagasEmpresas.filter((v) => v.id !== id) }
          : prev
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-slate-950 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#123366]" />
              <span>Empregos e Vagas Oficiais</span>
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              {dados?.atualizadoHora
                ? `Última atualização às ${dados.atualizadoHora} · ${dados.totalVagasPublicas} vagas públicas`
                : 'Atualização automática a cada 1 hora'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void atualizarFontesAgora()}
            disabled={atualizandoFontes}
            className="min-h-[42px] px-4 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${atualizandoFontes ? 'animate-spin' : ''}`} />
            <span>{atualizandoFontes ? 'Atualizando...' : 'Atualizar fontes agora'}</span>
          </button>
        </div>

        {msg && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs font-bold">
            {msg}
          </div>
        )}
        {erro && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-bold">
            {erro}
          </div>
        )}
        {dados?.avisoIndisponibilidade && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-400 text-amber-950 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{dados.avisoIndisponibilidade}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(dados?.fontes || []).map((f) => (
            <div
              key={f.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-black text-slate-900 truncate">{f.nome}</p>
                <p className="text-slate-600">
                  {f.status === 'ok'
                    ? `${f.itensColetados} vagas coletadas`
                    : f.status === 'somente_link_oficial'
                      ? 'Link oficial direto'
                      : f.ultimoErro || 'Indisponível'}
                </p>
              </div>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-[#123366] shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-abas ADM */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSubaba('empresas')}
          className={`min-h-[44px] rounded-xl border-2 text-xs sm:text-sm font-black cursor-pointer ${
            subaba === 'empresas'
              ? 'bg-[#123366] border-[#123366] text-white'
              : 'bg-white border-slate-300 text-slate-900'
          }`}
        >
          Vagas de Empresas ({dados?.vagasEmpresas?.length || 0})
        </button>
        <button
          type="button"
          onClick={() => setSubaba('candidaturas')}
          className={`min-h-[44px] rounded-xl border-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            subaba === 'candidaturas'
              ? 'bg-emerald-600 border-emerald-700 text-white'
              : 'bg-white border-slate-300 text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>
            Currículos ({dados?.curriculos?.length || 0}) / Candidaturas (
            {dados?.candidaturas?.length || 0})
          </span>
        </button>
      </div>

      {carregando ? (
        <p className="text-sm text-center font-bold text-slate-500 py-6">Carregando...</p>
      ) : subaba === 'empresas' ? (
        (dados?.vagasEmpresas || []).length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
            Nenhuma vaga enviada por empresas do Portal ainda.
          </div>
        ) : (
          <div className="space-y-3">
            {(dados?.vagasEmpresas || []).map((v) => (
              <div
                key={v.id}
                className={`rounded-2xl p-4 space-y-3 ${classeCardStatusAdm(v.statusAprovacao)}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-slate-950">{v.titulo}</h4>
                      {v.statusAprovacao === 'aprovado' ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-xs font-black">
                          Aprovado
                        </span>
                      ) : v.statusAprovacao === 'rejeitado' ? (
                        <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-xs font-black">
                          Recusado
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-amber-400 text-amber-950 text-xs font-black">
                          Pendente
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      {v.empresa} ({v.empresaPortalPlano?.toUpperCase()}) · {v.bairroOuCidade} ·{' '}
                      {v.salario || 'Salário não informado'}
                    </p>
                    <p className="text-xs text-slate-700">{v.requisitos}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={v.statusAprovacao === 'aprovado'}
                    onClick={() => void mudarStatusVaga(v.id, 'aprovado')}
                    className="min-h-[38px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{v.statusAprovacao === 'aprovado' ? 'Aprovado' : 'Aprovar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void mudarStatusVaga(v.id, 'rejeitado')}
                    className="min-h-[38px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Recusar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void excluirVaga(v.id)}
                    className="min-h-[38px] px-3 rounded-lg bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    title="Encerrar vaga preenchida ou vencida"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Encerrar / Excluir</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
            <h4 className="text-sm font-black text-slate-950">
              Currículos privados cadastrados (acesso exclusivo ADM)
            </h4>
            {(dados?.curriculos || []).length === 0 ? (
              <p className="text-xs text-slate-600">Nenhum currículo salvo ainda.</p>
            ) : (
              <div className="space-y-2">
                {(dados?.curriculos || []).map((cur) => (
                  <div
                    key={cur.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-black text-slate-900">{cur.nome}</p>
                      <p className="text-slate-600">
                        {cur.cargoDesejado} · {cur.whatsapp} · {cur.bairro || 'Indaiatuba'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => baixarCurriculoPDF(cur, cur.resumoProfissional || '')}
                      className="min-h-[34px] px-3 rounded-lg bg-[#123366] text-white font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
            <h4 className="text-sm font-black text-slate-950">Candidaturas registradas</h4>
            {(dados?.candidaturas || []).length === 0 ? (
              <p className="text-xs text-slate-600">Nenhuma candidatura ainda.</p>
            ) : (
              <div className="space-y-2">
                {(dados?.candidaturas || []).map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2"
                  >
                    <div>
                      <p className="font-black text-slate-900">
                        {c.candidatoNome} → {c.vagaTitulo}
                      </p>
                      <p className="text-slate-600">
                        {c.empresa} · {c.dataFormatada} · via {c.via}
                      </p>
                    </div>
                    <span className="font-black text-[#123366]">{c.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
