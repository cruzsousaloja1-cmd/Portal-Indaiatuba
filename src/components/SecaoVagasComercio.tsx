import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  MessageCircle,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AREAS_VAGA_EMPREGO,
  formatarWhatsappLink,
  type CandidaturaVagaItem,
  type VagaEmpregoItem,
} from '../types';
import { baixarCurriculoPDF } from '../utils/pdfCurriculo';

interface SecaoVagasComercioModalProps {
  tokenUsuario: string;
  onFechar: () => void;
}

function classeCardStatus(status?: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-50 border-2 border-emerald-500';
  if (status === 'rejeitado') return 'bg-red-50 border-2 border-red-500';
  return 'bg-amber-50 border-2 border-amber-400';
}

function seloStatus(status?: 'pendente' | 'aprovado' | 'rejeitado') {
  if (status === 'aprovado') {
    return (
      <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[11px] font-black">
        Aprovada
      </span>
    );
  }
  if (status === 'rejeitado') {
    return (
      <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-black">
        Recusada
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-md bg-amber-400 text-amber-950 text-[11px] font-black">
      Pendente ADM
    </span>
  );
}

export const SecaoVagasComercioModal: React.FC<SecaoVagasComercioModalProps> = ({
  tokenUsuario,
  onFechar,
}) => {
  const [aba, setAba] = useState<'vagas' | 'candidaturas'>('vagas');
  const [vagas, setVagas] = useState<VagaEmpregoItem[]>([]);
  const [candidaturas, setCandidaturas] = useState<CandidaturaVagaItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Form nova vaga
  const [titulo, setTitulo] = useState('');
  const [area, setArea] = useState<string>(AREAS_VAGA_EMPREGO[1]);
  const [bairro, setBairro] = useState('Indaiatuba');
  const [tipoContrato, setTipoContrato] = useState<'CLT' | 'Temporário' | 'Estágio' | 'Autônomo'>('CLT');
  const [salario, setSalario] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [escolaridade, setEscolaridade] = useState('');
  const [experiencia, setExperiencia] = useState('');
  const [requisitos, setRequisitos] = useState('');
  const [whatsappEmpresa, setWhatsappEmpresa] = useState('');
  const [emailEmpresa, setEmailEmpresa] = useState('');
  const [semExperiencia, setSemExperiencia] = useState(false);
  const [pcd, setPcd] = useState(false);
  const [jovemAprendiz, setJovemAprendiz] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/comercio/vagas', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        empresa?: { whatsapp?: string; email?: string; bairro?: string };
        vagas?: VagaEmpregoItem[];
        candidaturas?: CandidaturaVagaItem[];
      };
      if (!resp.ok) {
        setErro(data.erro || 'Não foi possível carregar suas vagas.');
        return;
      }
      setVagas(Array.isArray(data.vagas) ? data.vagas : []);
      setCandidaturas(Array.isArray(data.candidaturas) ? data.candidaturas : []);
      if (data.empresa) {
        setWhatsappEmpresa((w) => w || data.empresa?.whatsapp || '');
        setEmailEmpresa((em) => em || data.empresa?.email || '');
        setBairro((b) => b || data.empresa?.bairro || '');
      }
    } finally {
      setCarregando(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const publicarVaga = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);
    try {
      const resp = await fetch('/api/comercio/vagas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          titulo,
          area,
          bairroOuCidade: bairro,
          tipoContrato,
          salario,
          quantidade: Number(quantidade) || 1,
          escolaridade,
          experiencia,
          requisitos,
          whatsappEmpresa,
          emailEmpresa,
          semExperiencia,
          pcd,
          jovemAprendiz,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        vaga?: VagaEmpregoItem;
      };
      if (!resp.ok || !data.vaga) {
        setErro(data.erro || 'Erro ao enviar vaga.');
        return;
      }
      setVagas((prev) => [data.vaga!, ...prev]);
      setTitulo('');
      setSalario('');
      setExperiencia('');
      setRequisitos('');
      setSemExperiencia(false);
      setPcd(false);
      setJovemAprendiz(false);
      setSucesso('Vaga enviada! Ela caiu como Pendente e aparecerá em Empregos após aprovação do ADM.');
    } finally {
      setSalvando(false);
    }
  };

  const excluirVaga = async (id: string) => {
    const resp = await fetch(`/api/comercio/vagas/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUsuario}` },
    });
    if (resp.ok) {
      setVagas((prev) => prev.filter((v) => v.id !== id));
    }
  };

  const atualizarStatusCandidatura = async (
    id: string,
    status: CandidaturaVagaItem['status']
  ) => {
    const resp = await fetch(`/api/comercio/candidaturas/${id}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuario}`,
      },
      body: JSON.stringify({ status }),
    });
    if (resp.ok) {
      setCandidaturas((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-4 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-black text-slate-950 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-700" />
              <span>Vagas da Minha Empresa</span>
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              Cadastre vagas grátis (Ouro e Rubi). Após aprovação do ADM, aparecem com selo Empresa do Portal.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAba('vagas')}
            className={`min-h-[44px] rounded-xl border-2 text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              aba === 'vagas'
                ? 'bg-[#123366] border-[#123366] text-white'
                : 'bg-slate-100 border-slate-200 text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Minhas Vagas ({vagas.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setAba('candidaturas')}
            className={`min-h-[44px] rounded-xl border-2 text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              aba === 'candidaturas'
                ? 'bg-emerald-600 border-emerald-700 text-white'
                : 'bg-emerald-50 border-emerald-400 text-emerald-950'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Candidaturas ({candidaturas.length})</span>
          </button>
        </div>

        {erro && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-bold">
            {erro}
          </div>
        )}
        {sucesso && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{sucesso}</span>
          </div>
        )}

        {aba === 'vagas' ? (
          <div className="space-y-4">
            <form
              onSubmit={publicarVaga}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
            >
              <h3 className="text-sm font-black text-slate-950 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-700" />
                <span>Cadastrar nova vaga</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Cargo (ex.: Atendente de Loja) *"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {AREAS_VAGA_EMPREGO.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <select
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold"
                >
                  {[
                    'Indaiatuba',
                    'Salto',
                    'Itu',
                    'Monte Mor',
                    'Elias Fausto',
                    'Capivari',
                    'Valinhos',
                    'Vinhedo',
                    'Campinas',
                  ].map((cidade) => (
                    <option key={cidade} value={cidade}>
                      {cidade}
                    </option>
                  ))}
                </select>
                <select
                  value={tipoContrato}
                  onChange={(e) => setTipoContrato(e.target.value as any)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold"
                >
                  {['CLT', 'Temporário', 'Estágio', 'Autônomo'].map((tc) => (
                    <option key={tc} value={tc}>
                      {tc}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={salario}
                  onChange={(e) => setSalario(e.target.value)}
                  placeholder="Salário (opcional, ex.: R$ 2.100,00)"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={whatsappEmpresa}
                  onChange={(e) => setWhatsappEmpresa(e.target.value)}
                  placeholder="WhatsApp para receber currículos"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="email"
                  value={emailEmpresa}
                  onChange={(e) => setEmailEmpresa(e.target.value)}
                  placeholder="E-mail opcional para candidaturas"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  placeholder="Quantidade de vagas"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={escolaridade}
                  onChange={(e) => setEscolaridade(e.target.value)}
                  placeholder="Escolaridade (opcional)"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <input
                type="text"
                value={experiencia}
                onChange={(e) => setExperiencia(e.target.value)}
                placeholder="Experiência desejada (opcional)"
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
              />
              <textarea
                required
                rows={3}
                value={requisitos}
                onChange={(e) => setRequisitos(e.target.value)}
                placeholder="Requisitos, horário e benefícios *"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
              <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-800">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={semExperiencia}
                    onChange={(e) => setSemExperiencia(e.target.checked)}
                  />
                  <span>Aceita sem experiência</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pcd}
                    onChange={(e) => setPcd(e.target.checked)}
                  />
                  <span>Vaga PCD</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jovemAprendiz}
                    onChange={(e) => setJovemAprendiz(e.target.checked)}
                  />
                  <span>Jovem Aprendiz</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={salvando}
                className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black cursor-pointer disabled:opacity-60"
              >
                {salvando ? 'Enviando...' : 'Enviar vaga para aprovação do ADM'}
              </button>
            </form>

            {carregando ? (
              <p className="text-sm text-center font-bold text-slate-500">Carregando vagas...</p>
            ) : vagas.length === 0 ? (
              <p className="text-sm text-center text-slate-600">
                Você ainda não cadastrou nenhuma vaga.
              </p>
            ) : (
              <div className="space-y-2.5">
                {vagas.map((v) => (
                  <div
                    key={v.id}
                    className={`rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 ${classeCardStatus(v.statusAprovacao)}`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm sm:text-base font-black text-slate-950">{v.titulo}</p>
                        {seloStatus(v.statusAprovacao)}
                      </div>
                      <p className="text-xs text-slate-700">
                        {v.bairroOuCidade} · {v.salario || 'Salário não informado'} · {v.dataFormatada}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void excluirVaga(v.id)}
                      className="min-h-[36px] px-3 rounded-lg bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      title="Encerrar vaga preenchida ou vencida"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Encerrar Vaga</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {candidaturas.length === 0 ? (
              <p className="text-sm text-center text-slate-600 py-6">
                Nenhuma candidatura recebida ainda.
              </p>
            ) : (
              candidaturas.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-black text-slate-950">{c.candidatoNome}</p>
                      <p className="text-xs font-bold text-[#123366]">Vaga: {c.vagaTitulo}</p>
                      <p className="text-xs text-slate-500">
                        WhatsApp: {c.candidatoWhatsapp} · Enviado em {c.dataFormatada}
                      </p>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) =>
                        void atualizarStatusCandidatura(
                          c.id,
                          e.target.value as CandidaturaVagaItem['status']
                        )
                      }
                      className="min-h-[34px] px-2.5 rounded-lg border border-slate-300 text-xs font-black bg-slate-50"
                    >
                      <option value="enviada">Enviada</option>
                      <option value="visualizada">Visualizada</option>
                      <option value="em_contato">Em contato</option>
                    </select>
                  </div>
                  {c.curriculoResumo && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl leading-relaxed">
                      {c.curriculoResumo}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={formatarWhatsappLink(
                        c.candidatoWhatsapp,
                        `Olá ${c.candidatoNome}, vimos sua candidatura para a vaga de ${c.vagaTitulo}!`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chamar candidato</span>
                    </a>
                    {c.curriculoSnapshot && (
                      <button
                        type="button"
                        onClick={() =>
                          baixarCurriculoPDF(c.curriculoSnapshot!, c.curriculoResumo || '')
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-[#123366] hover:bg-[#0F2D5C] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar currículo PDF</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
