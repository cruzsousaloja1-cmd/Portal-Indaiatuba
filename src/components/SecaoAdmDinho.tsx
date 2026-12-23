import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  HelpCircle,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  OPCOES_ACAO_DINHO,
  type FaqDinhoItem,
  type LugarPublicoDinho,
  type PerguntaSemRespostaDinho,
  type TipoAcaoDinho,
} from '../utils/dinhoRegras';

interface SecaoAdmDinhoProps {
  tokenAdm: string;
  onTokenInvalido?: () => void;
}

type SubAbaDinho = 'faqs' | 'lugares' | 'sem_resposta';

export const SecaoAdmDinho: React.FC<SecaoAdmDinhoProps> = ({
  tokenAdm,
  onTokenInvalido,
}) => {
  const [subAba, setSubAba] = useState<SubAbaDinho>('faqs');
  const [faqs, setFaqs] = useState<FaqDinhoItem[]>([]);
  const [lugares, setLugares] = useState<LugarPublicoDinho[]>([]);
  const [semResposta, setSemResposta] = useState<PerguntaSemRespostaDinho[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  // Form FAQ
  const [editFaqId, setEditFaqId] = useState('');
  const [faqPergunta, setFaqPergunta] = useState('');
  const [faqChaves, setFaqChaves] = useState('');
  const [faqResposta, setFaqResposta] = useState('');
  const [faqAcaoTipo, setFaqAcaoTipo] = useState<TipoAcaoDinho | ''>('');
  const [faqAcaoRotulo, setFaqAcaoRotulo] = useState('');
  const [faqAtivo, setFaqAtivo] = useState(true);
  const [mostrandoFormFaq, setMostrandoFormFaq] = useState(false);

  // Form Lugar Público
  const [editLugarId, setEditLugarId] = useState('');
  const [lugNome, setLugNome] = useState('');
  const [lugCategoria, setLugCategoria] = useState('');
  const [lugEndereco, setLugEndereco] = useState('');
  const [lugBairro, setLugBairro] = useState('');
  const [lugHorario, setLugHorario] = useState('');
  const [lugMapa, setLugMapa] = useState('');
  const [lugChaves, setLugChaves] = useState('');
  const [mostrandoFormLugar, setMostrandoFormLugar] = useState(false);

  // Ensinar pergunta sem resposta
  const [ensinandoId, setEnsinandoId] = useState('');
  const [ensinarPergunta, setEnsinarPergunta] = useState('');
  const [ensinarChaves, setEnsinarChaves] = useState('');
  const [ensinarResposta, setEnsinarResposta] = useState('');
  const [ensinarAcaoTipo, setEnsinarAcaoTipo] = useState<TipoAcaoDinho | ''>('');
  const [ensinarAcaoRotulo, setEnsinarAcaoRotulo] = useState('');

  const headersAuth = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenAdm}`,
    }),
    [tokenAdm]
  );

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/adm/dinho', {
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      if (resp.status === 401) {
        onTokenInvalido?.();
        return;
      }
      const dados = (await resp.json().catch(() => ({}))) as {
        faqs?: FaqDinhoItem[];
        lugares?: LugarPublicoDinho[];
        perguntasSemResposta?: PerguntaSemRespostaDinho[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Não foi possível carregar dados do Dinho.');
      setFaqs(Array.isArray(dados.faqs) ? dados.faqs : []);
      setLugares(Array.isArray(dados.lugares) ? dados.lugares : []);
      setSemResposta(
        Array.isArray(dados.perguntasSemResposta) ? dados.perguntasSemResposta : []
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar aba Dinho.');
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm, onTokenInvalido]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const limparFormFaq = () => {
    setEditFaqId('');
    setFaqPergunta('');
    setFaqChaves('');
    setFaqResposta('');
    setFaqAcaoTipo('');
    setFaqAcaoRotulo('');
    setFaqAtivo(true);
    setMostrandoFormFaq(false);
  };

  const abrirEdicaoFaq = (item: FaqDinhoItem) => {
    setEditFaqId(item.id);
    setFaqPergunta(item.pergunta);
    setFaqChaves((item.palavrasChave || []).join(', '));
    setFaqResposta(item.resposta);
    setFaqAcaoTipo(item.acaoTipo || '');
    setFaqAcaoRotulo(item.acaoRotulo || '');
    setFaqAtivo(item.ativo !== false);
    setMostrandoFormFaq(true);
    setSubAba('faqs');
  };

  const salvarFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqPergunta.trim() || !faqResposta.trim()) {
      setErro('Informe a pergunta e a resposta oficial.');
      return;
    }
    setSalvando(true);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch('/api/adm/dinho/faqs', {
        method: 'POST',
        headers: headersAuth(),
        body: JSON.stringify({
          id: editFaqId || undefined,
          pergunta: faqPergunta.trim(),
          palavrasChave: faqChaves,
          resposta: faqResposta.trim(),
          acaoTipo: faqAcaoTipo || undefined,
          acaoRotulo: faqAcaoRotulo.trim() || undefined,
          ativo: faqAtivo,
        }),
      });
      const dados = (await resp.json().catch(() => ({}))) as {
        faqs?: FaqDinhoItem[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao salvar pergunta.');
      setFaqs(Array.isArray(dados.faqs) ? dados.faqs : []);
      limparFormFaq();
      setAviso('Pergunta salva e aprovada para o Dinho responder.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao salvar pergunta.');
    } finally {
      setSalvando(false);
    }
  };

  const excluirFaq = async (id: string) => {
    setSalvando(true);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch(`/api/adm/dinho/faqs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: headersAuth(),
      });
      const dados = (await resp.json().catch(() => ({}))) as {
        faqs?: FaqDinhoItem[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao excluir pergunta.');
      setFaqs(Array.isArray(dados.faqs) ? dados.faqs : []);
      setAviso('Pergunta removida.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao excluir pergunta.');
    } finally {
      setSalvando(false);
    }
  };

  const limparFormLugar = () => {
    setEditLugarId('');
    setLugNome('');
    setLugCategoria('');
    setLugEndereco('');
    setLugBairro('');
    setLugHorario('');
    setLugMapa('');
    setLugChaves('');
    setMostrandoFormLugar(false);
  };

  const abrirEdicaoLugar = (l: LugarPublicoDinho) => {
    setEditLugarId(l.id);
    setLugNome(l.nome);
    setLugCategoria(l.categoria);
    setLugEndereco(l.endereco);
    setLugBairro(l.bairro);
    setLugHorario(l.horario || '');
    setLugMapa(l.urlMapa || '');
    setLugChaves((l.palavrasChave || []).join(', '));
    setMostrandoFormLugar(true);
    setSubAba('lugares');
  };

  const salvarLugar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lugNome.trim() || !lugEndereco.trim() || !lugBairro.trim()) {
      setErro('Informe nome, endereço e bairro oficiais.');
      return;
    }
    setSalvando(true);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch('/api/adm/dinho/lugares', {
        method: 'POST',
        headers: headersAuth(),
        body: JSON.stringify({
          id: editLugarId || undefined,
          nome: lugNome.trim(),
          categoria: lugCategoria.trim() || 'Local Público',
          endereco: lugEndereco.trim(),
          bairro: lugBairro.trim(),
          horario: lugHorario.trim() || undefined,
          urlMapa: lugMapa.trim() || undefined,
          palavrasChave: lugChaves,
        }),
      });
      const dados = (await resp.json().catch(() => ({}))) as {
        lugares?: LugarPublicoDinho[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao salvar local.');
      setLugares(Array.isArray(dados.lugares) ? dados.lugares : []);
      limparFormLugar();
      setAviso('Local oficial salvo.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao salvar local.');
    } finally {
      setSalvando(false);
    }
  };

  const excluirLugar = async (id: string) => {
    setSalvando(true);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch(`/api/adm/dinho/lugares/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: headersAuth(),
      });
      const dados = (await resp.json().catch(() => ({}))) as {
        lugares?: LugarPublicoDinho[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao excluir local.');
      setLugares(Array.isArray(dados.lugares) ? dados.lugares : []);
      setAviso('Local oficial removido.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao excluir local.');
    } finally {
      setSalvando(false);
    }
  };

  const abrirEnsinar = (p: PerguntaSemRespostaDinho) => {
    setEnsinandoId(p.id);
    setEnsinarPergunta(p.texto);
    setEnsinarChaves('');
    setEnsinarResposta('');
    setEnsinarAcaoTipo('');
    setEnsinarAcaoRotulo('');
  };

  const aprovarPerguntaEnsinada = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensinandoId || !ensinarResposta.trim()) {
      setErro('Escreva a resposta oficial antes de aprovar.');
      return;
    }
    setSalvando(true);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch(
        `/api/adm/dinho/perguntas/${encodeURIComponent(ensinandoId)}/aprovar`,
        {
          method: 'POST',
          headers: headersAuth(),
          body: JSON.stringify({
            pergunta: ensinarPergunta.trim(),
            palavrasChave: ensinarChaves,
            resposta: ensinarResposta.trim(),
            acaoTipo: ensinarAcaoTipo || undefined,
            acaoRotulo: ensinarAcaoRotulo.trim() || undefined,
          }),
        }
      );
      const dados = (await resp.json().catch(() => ({}))) as {
        faqs?: FaqDinhoItem[];
        perguntasSemResposta?: PerguntaSemRespostaDinho[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao aprovar resposta.');
      setFaqs(Array.isArray(dados.faqs) ? dados.faqs : []);
      setSemResposta(
        Array.isArray(dados.perguntasSemResposta) ? dados.perguntasSemResposta : []
      );
      setEnsinandoId('');
      setAviso('Resposta aprovada pelo ADM! Agora o Dinho já responde essa pergunta.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao aprovar resposta.');
    } finally {
      setSalvando(false);
    }
  };

  const excluirPerguntaSemResposta = async (id: string) => {
    setSalvando(true);
    setErro('');
    try {
      const resp = await fetch(`/api/adm/dinho/perguntas/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: headersAuth(),
      });
      const dados = (await resp.json().catch(() => ({}))) as {
        perguntasSemResposta?: PerguntaSemRespostaDinho[];
        erro?: string;
      };
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao remover pergunta.');
      setSemResposta(
        Array.isArray(dados.perguntasSemResposta) ? dados.perguntasSemResposta : []
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao remover pergunta.');
    } finally {
      setSalvando(false);
    }
  };

  const pendentesCount = semResposta.filter((p) => p.status === 'pendente').length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-emerald-950">Base de Conhecimento do Dinho</h3>
          <p className="text-xs sm:text-sm font-medium text-emerald-900">
            O Dinho nunca aprende sozinho com mensagens de usuários — ele só usa o que o ADM aprovar aqui.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void carregar()}
          disabled={carregando}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${carregando ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {erro && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-900">
          {erro}
        </div>
      )}
      {aviso && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{aviso}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubAba('faqs')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
            subAba === 'faqs'
              ? 'bg-emerald-800 text-white border-emerald-800'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Perguntas Frequentes ({faqs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubAba('lugares')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
            subAba === 'lugares'
              ? 'bg-sky-800 text-white border-sky-800'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Lugares Oficiais ({lugares.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubAba('sem_resposta')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border ${
            subAba === 'sem_resposta'
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Sem Resposta ({pendentesCount})</span>
        </button>
      </div>

      {carregando ? (
        <div className="py-10 flex items-center justify-center gap-2 text-sm font-bold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Carregando base do Dinho...</span>
        </div>
      ) : (
        <>
          {subAba === 'faqs' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    limparFormFaq();
                    setMostrandoFormFaq(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova pergunta frequente</span>
                </button>
              </div>

              {mostrandoFormFaq && (
                <form
                  onSubmit={(e) => void salvarFaq(e)}
                  className="rounded-2xl border-2 border-emerald-300 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-950">
                      {editFaqId ? 'Editar pergunta frequente' : 'Adicionar pergunta frequente'}
                    </h4>
                    <button
                      type="button"
                      onClick={limparFormFaq}
                      className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Pergunta</span>
                      <input
                        type="text"
                        value={faqPergunta}
                        onChange={(e) => setFaqPergunta(e.target.value)}
                        placeholder="Ex: Qual o horário de atendimento do Portal?"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        required
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">
                        Palavras-chave (separadas por vírgula)
                      </span>
                      <input
                        type="text"
                        value={faqChaves}
                        onChange={(e) => setFaqChaves(e.target.value)}
                        placeholder="Ex: horario atendimento, suporte, whatsapp adm"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-slate-700">Resposta oficial</span>
                    <textarea
                      value={faqResposta}
                      onChange={(e) => setFaqResposta(e.target.value)}
                      rows={3}
                      placeholder="Escreva a resposta curta e simples em português..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      required
                    />
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Botão opcional</span>
                      <select
                        value={faqAcaoTipo}
                        onChange={(e) => setFaqAcaoTipo(e.target.value as TipoAcaoDinho | '')}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="">Sem botão</option>
                        {OPCOES_ACAO_DINHO.map((op) => (
                          <option key={op.tipo} value={op.tipo}>
                            {op.rotulo}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Texto do botão</span>
                      <input
                        type="text"
                        value={faqAcaoRotulo}
                        onChange={(e) => setFaqAcaoRotulo(e.target.value)}
                        placeholder="Opcional"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </label>
                    <label className="flex items-center gap-2 pt-5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={faqAtivo}
                        onChange={(e) => setFaqAtivo(e.target.checked)}
                        className="w-4 h-4 accent-emerald-700"
                      />
                      <span className="text-xs font-bold text-slate-800">Ativa no Dinho</span>
                    </label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={limparFormFaq}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={salvando}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                    >
                      {salvando ? 'Salvando...' : 'Salvar e aprovar'}
                    </button>
                  </div>
                </form>
              )}

              {faqs.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  Nenhuma pergunta extra cadastrada ainda. O Dinho já usa a base oficial completa do Portal e os dados vivos.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className={`rounded-xl border p-3.5 space-y-1.5 ${
                        faq.ativo
                          ? 'border-emerald-200 bg-white'
                          : 'border-slate-200 bg-slate-50 opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-black text-slate-950">{faq.pergunta}</p>
                          {faq.palavrasChave?.length > 0 && (
                            <p className="text-[11px] font-semibold text-emerald-800">
                              Chaves: {faq.palavrasChave.join(', ')}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => abrirEdicaoFaq(faq)}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                            aria-label="Editar pergunta"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void excluirFaq(faq.id)}
                            className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 cursor-pointer"
                            aria-label="Excluir pergunta"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">
                        {faq.resposta}
                      </p>
                      <p className="text-[11px] font-bold text-slate-500">
                        {faq.ativo ? 'Ativa' : 'Pausada'}
                        {faq.acaoTipo ? ` · Botão: ${faq.acaoRotulo || faq.acaoTipo}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {subAba === 'lugares' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    limparFormLugar();
                    setMostrandoFormLugar(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar lugar oficial</span>
                </button>
              </div>

              {mostrandoFormLugar && (
                <form
                  onSubmit={(e) => void salvarLugar(e)}
                  className="rounded-2xl border-2 border-sky-300 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-950">
                      {editLugarId ? 'Editar lugar oficial' : 'Novo lugar oficial'}
                    </h4>
                    <button
                      type="button"
                      onClick={limparFormLugar}
                      className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Nome oficial</span>
                      <input
                        type="text"
                        value={lugNome}
                        onChange={(e) => setLugNome(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        required
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Categoria</span>
                      <input
                        type="text"
                        value={lugCategoria}
                        onChange={(e) => setLugCategoria(e.target.value)}
                        placeholder="Ex: Saúde Pública, Órgão Público"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Endereço</span>
                      <input
                        type="text"
                        value={lugEndereco}
                        onChange={(e) => setLugEndereco(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        required
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Bairro / CEP</span>
                      <input
                        type="text"
                        value={lugBairro}
                        onChange={(e) => setLugBairro(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        required
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">Horário / telefone</span>
                      <input
                        type="text"
                        value={lugHorario}
                        onChange={(e) => setLugHorario(e.target.value)}
                        placeholder="Opcional"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-slate-700">
                        Palavras-chave (vírgula)
                      </span>
                      <input
                        type="text"
                        value={lugChaves}
                        onChange={(e) => setLugChaves(e.target.value)}
                        placeholder="Ex: upa, pronto atendimento"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-slate-700">
                      Link do mapa (opcional — gerado automaticamente se vazio)
                    </span>
                    <input
                      type="text"
                      value={lugMapa}
                      onChange={(e) => setLugMapa(e.target.value)}
                      placeholder="https://www.google.com/maps/..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={limparFormLugar}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={salvando}
                      className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                    >
                      {salvando ? 'Salvando...' : 'Salvar local'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lugares.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-sky-900">{l.categoria}</p>
                        <p className="text-sm font-black text-slate-950">{l.nome}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => abrirEdicaoLugar(l)}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                          aria-label="Editar local"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void excluirLugar(l.id)}
                          className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 cursor-pointer"
                          aria-label="Excluir local"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">{l.endereco}</p>
                    <p className="text-xs text-slate-700">{l.bairro}</p>
                    {l.horario && <p className="text-[11px] text-slate-600">{l.horario}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subAba === 'sem_resposta' && (
            <div className="space-y-3">
              {semResposta.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  Nenhuma pergunta sem resposta registrada ainda.
                </p>
              ) : (
                semResposta.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      p.status === 'aprovada'
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-amber-300 bg-amber-50/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-slate-950">{p.texto}</p>
                        <p className="text-[11px] font-semibold text-slate-700">
                          Perguntada {p.vezes}x ·{' '}
                          {p.status === 'aprovada' ? 'Já aprovada' : 'Aguardando ADM'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {p.status !== 'aprovada' && (
                          <button
                            type="button"
                            onClick={() => abrirEnsinar(p)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                          >
                            Ensinar e aprovar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void excluirPerguntaSemResposta(p.id)}
                          className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 cursor-pointer"
                          aria-label="Excluir pergunta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {ensinandoId === p.id && (
                      <form
                        onSubmit={(e) => void aprovarPerguntaEnsinada(e)}
                        className="rounded-xl bg-white border border-emerald-300 p-3 space-y-2.5"
                      >
                        <input
                          type="text"
                          value={ensinarPergunta}
                          onChange={(e) => setEnsinarPergunta(e.target.value)}
                          placeholder="Pergunta ajustada"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm"
                        />
                        <input
                          type="text"
                          value={ensinarChaves}
                          onChange={(e) => setEnsinarChaves(e.target.value)}
                          placeholder="Palavras-chave separadas por vírgula"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm"
                        />
                        <textarea
                          value={ensinarResposta}
                          onChange={(e) => setEnsinarResposta(e.target.value)}
                          rows={3}
                          placeholder="Escreva a resposta oficial que o Dinho deve dar..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm"
                          required
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select
                            value={ensinarAcaoTipo}
                            onChange={(e) =>
                              setEnsinarAcaoTipo(e.target.value as TipoAcaoDinho | '')
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white"
                          >
                            <option value="">Sem botão</option>
                            {OPCOES_ACAO_DINHO.map((op) => (
                              <option key={op.tipo} value={op.tipo}>
                                {op.rotulo}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={ensinarAcaoRotulo}
                            onChange={(e) => setEnsinarAcaoRotulo(e.target.value)}
                            placeholder="Texto do botão (opcional)"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEnsinandoId('')}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            disabled={salvando}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                          >
                            Aprovar no Dinho
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
