import React, { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  ImagePlus,
  Send,
  Sparkles,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  HABILIDADES_CRIADOR,
  TIPOS_PEDIDO_CRIADOR,
  formatarMoedaBRL,
  type EnvioTarefaUsuario,
  type HabilidadeCriador,
  type ResumoCriadorLocal,
  type TarefaDivulgacao,
  type TipoPedidoCriador,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { BarraVoltar } from './SecoesInternas';

function formatarDataBr(iso?: string): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '-';
  }
}

function rotuloTipoPedido(tipo: TipoPedidoCriador): string {
  return TIPOS_PEDIDO_CRIADOR.find((t) => t.id === tipo)?.rotulo || tipo;
}

function rotuloStatusPedido(status: string): { texto: string; classe: string } {
  switch (status) {
    case 'pendente_adm':
      return { texto: 'Aguardando ADM', classe: 'bg-amber-100 text-amber-950' };
    case 'atribuido':
      return { texto: 'Atribuída a você', classe: 'bg-sky-100 text-sky-900' };
    case 'entregue':
      return { texto: 'Entrega em análise', classe: 'bg-indigo-100 text-indigo-900' };
    case 'aprovado':
      return { texto: 'Aprovada e liberada', classe: 'bg-emerald-100 text-emerald-900' };
    case 'rejeitado':
      return { texto: 'Ajuste solicitado', classe: 'bg-red-100 text-red-900' };
    default:
      return { texto: status, classe: 'bg-slate-100 text-slate-800' };
  }
}

interface SecaoCriadorLocalProps {
  tokenUsuario: string;
  nomeInicial: string;
  whatsappInicial: string;
  onVoltar: () => void;
  onEntrarConta: () => void;
  onAbrirMeusGanhos: () => void;
}

export const SecaoCriadorLocal: React.FC<SecaoCriadorLocalProps> = ({
  tokenUsuario,
  nomeInicial,
  whatsappInicial,
  onVoltar,
  onEntrarConta,
  onAbrirMeusGanhos,
}) => {
  const [resumo, setResumo] = useState<ResumoCriadorLocal | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [nome, setNome] = useState(nomeInicial);
  const [whatsapp, setWhatsapp] = useState(whatsappInicial);
  const [bairro, setBairro] = useState('');
  const [habilidades, setHabilidades] = useState<HabilidadeCriador[]>([]);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [portfolioFoto, setPortfolioFoto] = useState('');
  const [chavePix, setChavePix] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [tipoPedido, setTipoPedido] = useState<TipoPedidoCriador>('fotos_produtos');
  const [descPedido, setDescPedido] = useState('');
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  const carregar = useCallback(async () => {
    if (!tokenUsuario) return;
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/criadores/meu', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (!resp.ok) {
        const j = (await resp.json().catch(() => ({}))) as { erro?: string };
        throw new Error(j.erro || 'Não foi possível carregar dados de Criador Local.');
      }
      setResumo((await resp.json()) as ResumoCriadorLocal);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar Criador Local.');
    } finally {
      setCarregando(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const alternarHabilidade = (hab: HabilidadeCriador) => {
    setHabilidades((prev) =>
      prev.includes(hab) ? prev.filter((item) => item !== hab) : [...prev, hab]
    );
  };

  const aoEscolherFotoExemplo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setPortfolioFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível ler a imagem.');
    }
  };

  const enviarCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setEnviando(true);
    try {
      const resp = await fetch('/api/criadores/solicitar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          nome,
          whatsapp,
          bairro,
          habilidades,
          portfolioUrl,
          portfolioFoto,
          chavePix,
        }),
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível enviar seu cadastro.');
      setSucesso('Cadastro enviado! Aguarde a aprovação do ADM para receber tarefas.');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar cadastro.');
    } finally {
      setEnviando(false);
    }
  };

  const enviarPedidoComercio = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setEnviandoPedido(true);
    try {
      const resp = await fetch('/api/criadores/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({ tipoPedido, descricao: descPedido }),
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível enviar seu pedido.');
      setDescPedido('');
      setSucesso('Pedido enviado ao ADM! Em breve definiremos um Criador Local aprovado.');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar pedido.');
    } finally {
      setEnviandoPedido(false);
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <BarraVoltar
        titulo="Ser Criador Local"
        subtitulo="Produza fotos, vídeos, banners e redes sociais para comércios de Indaiatuba"
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4 space-y-4">
        <div className="rounded-2xl bg-[#123366] text-white p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-black uppercase">
            <Camera className="w-4 h-4" />
            <span>Renda conforme receita real</span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-white/95 leading-relaxed">
            Não há promessa de valor fixo sem receita. Todo pagamento sai dos planos Ouro, Rubi e propagandas, com o valor de cada tarefa definido e aprovado pelo ADM antes do início.
          </p>
        </div>

        {!tokenUsuario ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">
              Entre na sua conta para se cadastrar como Criador Local.
            </p>
            <button
              type="button"
              onClick={onEntrarConta}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
            >
              Entrar ou Cadastrar
            </button>
          </div>
        ) : (
          <>
            {erro && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erro}
              </div>
            )}
            {sucesso && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{sucesso}</span>
              </div>
            )}

            {carregando && !resumo ? (
              <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-sm font-semibold text-slate-600">
                Carregando...
              </div>
            ) : resumo?.criador ? (
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-black text-slate-950">{resumo.criador.nome}</h2>
                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-black ${
                      resumo.criador.statusAprovacao === 'aprovado'
                        ? 'bg-emerald-100 text-emerald-900'
                        : resumo.criador.statusAprovacao === 'rejeitado'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-amber-200 text-amber-950'
                    }`}
                  >
                    {resumo.criador.statusAprovacao === 'aprovado'
                      ? 'Criador Aprovado'
                      : resumo.criador.statusAprovacao === 'rejeitado'
                      ? 'Cadastro recusado'
                      : 'Aguardando aprovação do ADM'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  Bairro: {resumo.criador.bairro} · WhatsApp: {resumo.criador.whatsapp}
                </p>
                <p className="text-xs font-bold text-slate-600">
                  Habilidades:{' '}
                  {resumo.criador.habilidades
                    .map((h) => HABILIDADES_CRIADOR.find((x) => x.id === h)?.rotulo || h)
                    .join(', ')}
                </p>
                <button
                  type="button"
                  onClick={onAbrirMeusGanhos}
                  className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black inline-flex items-center gap-2 cursor-pointer"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Ir para Meus Ganhos</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={enviarCadastro}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <h2 className="text-lg font-black text-slate-950">Cadastro de Criador Local</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nome *</label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                      placeholder="Seu nome completo"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp *</label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                      placeholder="(19) 99999-9999"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Bairro *</label>
                    <input
                      type="text"
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                      placeholder="Ex: Cidade Nova"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Chave Pix (opcional)
                    </label>
                    <input
                      type="text"
                      value={chavePix}
                      onChange={(e) => setChavePix(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                      placeholder="CPF, celular ou e-mail"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    O que você sabe fazer? *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {HABILIDADES_CRIADOR.map((h) => {
                      const ativo = habilidades.includes(h.id);
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => alternarHabilidade(h.id)}
                          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black border cursor-pointer ${
                            ativo
                              ? 'bg-[#123366] text-white border-[#123366]'
                              : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {h.rotulo}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Link ou foto de exemplo do trabalho *
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://instagram.com/... ou link do portfólio"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                  />
                  <label className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <span>{portfolioFoto ? 'Trocar foto de exemplo' : 'Ou enviar foto de exemplo'}</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={aoEscolherFotoExemplo} />
                  </label>
                  {portfolioFoto && (
                    <img
                      src={portfolioFoto}
                      alt="Exemplo do trabalho"
                      className="w-32 h-32 object-cover rounded-xl border border-slate-300"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black cursor-pointer disabled:opacity-60"
                >
                  {enviando ? 'Enviando cadastro...' : 'Enviar cadastro para aprovação'}
                </button>
              </form>
            )}

            {/* Painel exclusivo de pedido para Comércio Ouro/Rubi */}
            {resumo?.comercioElegivel && (
              <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 space-y-4">
                <div>
                  <p className="text-xs font-black text-amber-900 uppercase">
                    Exclusivo Plano {resumo.comercioElegivel.plano.toUpperCase()}
                  </p>
                  <h3 className="text-lg font-black text-slate-950">
                    Pedir material para um Criador Local
                  </h3>
                  <p className="text-xs font-semibold text-slate-700">
                    O pedido vai para o ADM, que escolhe um criador aprovado e define o valor da tarefa.
                  </p>
                </div>

                <form onSubmit={enviarPedidoComercio} className="space-y-3">
                  <select
                    value={tipoPedido}
                    onChange={(e) => setTipoPedido(e.target.value as TipoPedidoCriador)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-amber-300 bg-white text-sm font-bold text-slate-950"
                  >
                    {TIPOS_PEDIDO_CRIADOR.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.rotulo}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={3}
                    value={descPedido}
                    onChange={(e) => setDescPedido(e.target.value)}
                    placeholder="Explique o que seu comércio precisa (ex: 10 fotos de pratos, vídeo curto de promoção, banner)..."
                    className="w-full p-3 rounded-xl border border-amber-300 bg-white text-sm text-slate-950"
                  />
                  <button
                    type="submit"
                    disabled={enviandoPedido}
                    className="min-h-[44px] px-5 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-sm font-black cursor-pointer disabled:opacity-60"
                  >
                    {enviandoPedido ? 'Enviando pedido...' : 'Enviar pedido ao ADM'}
                  </button>
                </form>

                {resumo.meusPedidosComercio.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-amber-300">
                    <p className="text-xs font-black text-amber-950">Seus pedidos enviados</p>
                    {resumo.meusPedidosComercio.map((ped) => {
                      const st = rotuloStatusPedido(ped.status);
                      return (
                        <div key={ped.id} className="p-3 rounded-xl bg-white border border-amber-200 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-black text-slate-950">
                              {rotuloTipoPedido(ped.tipoPedido)}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[11px] font-black ${st.classe}`}>
                              {st.texto}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700">{ped.descricao}</p>
                          {ped.linkEntrega && ped.status === 'aprovado' && (
                            <a
                              href={ped.linkEntrega}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-black text-[#123366] underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Abrir material entregue</span>
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface SecaoMeusGanhosCriadorProps {
  tokenUsuario: string;
  onVoltar: () => void;
  onAbrirCriadorLocal: () => void;
  onEntrarConta: () => void;
}

export const SecaoMeusGanhosCriador: React.FC<SecaoMeusGanhosCriadorProps> = ({
  tokenUsuario,
  onVoltar,
  onAbrirCriadorLocal,
  onEntrarConta,
}) => {
  const [resumo, setResumo] = useState<ResumoCriadorLocal | null>(null);
  const [linksEntrega, setLinksEntrega] = useState<Record<string, string>>({});
  const [chavePix, setChavePix] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async () => {
    if (!tokenUsuario) return;
    setErro('');
    try {
      const resp = await fetch('/api/criadores/meu', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (!resp.ok) throw new Error('Não foi possível carregar Meus Ganhos.');
      const dados = (await resp.json()) as ResumoCriadorLocal;
      setResumo(dados);
      if (dados.criador?.chavePix) setChavePix(dados.criador.chavePix);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar Meus Ganhos.');
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const entregarMaterial = async (pedidoId: string) => {
    setErro('');
    setSucesso('');
    const linkEntrega = (linksEntrega[pedidoId] || '').trim();
    try {
      const resp = await fetch(`/api/criadores/pedidos/${encodeURIComponent(pedidoId)}/entregar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({ linkEntrega }),
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível enviar a entrega.');
      setSucesso('Entrega enviada! Aguarde a aprovação do ADM para liberar o valor.');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao entregar material.');
    }
  };

  const solicitarPix = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    try {
      const resp = await fetch('/api/criadores/saque-pix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({ chavePix }),
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string; valorSolicitado?: number };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível solicitar saque via Pix.');
      setSucesso(
        `Saque via Pix de ${formatarMoedaBRL(j.valorSolicitado || 0)} solicitado! O ADM fará a baixa após pagar.`
      );
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao solicitar saque.');
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <BarraVoltar
        titulo="Meus Ganhos"
        subtitulo="Suas tarefas de Criador Local, entregas e saques via Pix"
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4 space-y-4">
        {!tokenUsuario ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">Entre na sua conta para ver seus ganhos.</p>
            <button
              type="button"
              onClick={onEntrarConta}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-700 text-white text-sm font-black cursor-pointer"
            >
              Entrar na conta
            </button>
          </div>
        ) : (
          <>
            {erro && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erro}
              </div>
            )}
            {sucesso && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold">
                {sucesso}
              </div>
            )}

            {resumo && !resumo.criador && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
                <p className="text-base font-bold text-slate-900">
                  Você ainda não é um Criador Local cadastrado.
                </p>
                <button
                  type="button"
                  onClick={onAbrirCriadorLocal}
                  className="min-h-[44px] px-5 rounded-xl bg-[#123366] text-white text-sm font-black cursor-pointer"
                >
                  Ser Criador Local
                </button>
              </div>
            )}

            {resumo?.criador && (
              <>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-white border border-slate-200 rounded-2xl p-3 text-center">
                    <p className="text-[11px] font-bold text-slate-600">Em aberto</p>
                    <p className="text-lg font-black text-slate-950 tabular-nums">
                      {formatarMoedaBRL(resumo.ganhosEmAberto)}
                    </p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3 text-center">
                    <p className="text-[11px] font-bold text-emerald-900">Liberado</p>
                    <p className="text-lg font-black text-emerald-800 tabular-nums">
                      {formatarMoedaBRL(resumo.ganhosLiberados)}
                    </p>
                  </div>
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 text-center">
                    <p className="text-[11px] font-bold text-amber-900">Pago Pix</p>
                    <p className="text-lg font-black text-amber-800 tabular-nums">
                      {formatarMoedaBRL(resumo.ganhosPagos)}
                    </p>
                  </div>
                </div>

                {resumo.ganhosLiberados > 0 && (
                  <form
                    onSubmit={solicitarPix}
                    className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 space-y-3"
                  >
                    <p className="text-sm font-black text-emerald-950">
                      Solicitar saque via Pix ({formatarMoedaBRL(resumo.ganhosLiberados)})
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={chavePix}
                        onChange={(e) => setChavePix(e.target.value)}
                        placeholder="Sua chave Pix"
                        className="flex-1 min-h-[44px] px-3 rounded-xl border border-emerald-300 bg-white text-sm text-slate-950"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                      >
                        Solicitar Pix
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
                  <h2 className="text-base font-black text-slate-950">
                    Minhas tarefas e histórico
                  </h2>
                  {resumo.pedidosAtribuidos.length === 0 ? (
                    <p className="text-sm font-semibold text-slate-600 py-4 text-center">
                      Nenhuma tarefa atribuída pelo ADM ainda.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {resumo.pedidosAtribuidos.map((ped) => {
                        const st = rotuloStatusPedido(ped.status);
                        return (
                          <div
                            key={ped.id}
                            className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-black text-slate-950">
                                  {ped.comercioNome} · {rotuloTipoPedido(ped.tipoPedido)}
                                </p>
                                <p className="text-xs font-bold text-emerald-800">
                                  Valor definido pelo ADM: {formatarMoedaBRL(ped.valorTarefa || 0)}
                                </p>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${st.classe}`}>
                                {ped.saqueStatus === 'pago'
                                  ? 'Pago via Pix'
                                  : ped.saqueStatus === 'solicitado'
                                  ? 'Pix solicitado'
                                  : st.texto}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700">{ped.descricao}</p>
                            {ped.motivoRejeicao && (
                              <p className="text-xs font-bold text-red-700">
                                Ajuste pedido pelo ADM: {ped.motivoRejeicao}
                              </p>
                            )}
                            {(ped.status === 'atribuido' || ped.status === 'rejeitado') && (
                              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                <input
                                  type="url"
                                  value={linksEntrega[ped.id] || ''}
                                  onChange={(e) =>
                                    setLinksEntrega((prev) => ({
                                      ...prev,
                                      [ped.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="https://drive.google.com/... (link do material)"
                                  className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-950"
                                />
                                <button
                                  type="button"
                                  onClick={() => void entregarMaterial(ped.id)}
                                  className="min-h-[42px] px-4 rounded-xl bg-[#123366] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Enviar entrega</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface SecaoTarefasPontosProps {
  tokenUsuario: string;
  onVoltar: () => void;
  onEntrarConta: () => void;
}

export const SecaoTarefasPontos: React.FC<SecaoTarefasPontosProps> = ({
  tokenUsuario,
  onVoltar,
  onEntrarConta,
}) => {
  const [tarefas, setTarefas] = useState<TarefaDivulgacao[]>([]);
  const [envios, setEnvios] = useState<EnvioTarefaUsuario[]>([]);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [provaUrl, setProvaUrl] = useState<Record<string, string>>({});
  const [provaTexto, setProvaTexto] = useState<Record<string, string>>({});
  const [provaFoto, setProvaFoto] = useState<Record<string, string>>({});

  const carregar = useCallback(async () => {
    if (!tokenUsuario) return;
    setErro('');
    try {
      const resp = await fetch('/api/tarefas', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (!resp.ok) throw new Error('Não foi possível carregar as tarefas.');
      const j = (await resp.json()) as {
        tarefas: TarefaDivulgacao[];
        meusEnvios: EnvioTarefaUsuario[];
      };
      setTarefas(j.tarefas || []);
      setEnvios(j.meusEnvios || []);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar tarefas.');
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const aceitar = async (tarefaId: string) => {
    setErro('');
    setSucesso('');
    try {
      const resp = await fetch(`/api/tarefas/${encodeURIComponent(tarefaId)}/aceitar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível aceitar a tarefa.');
      setSucesso('Tarefa aceita! Faça a divulgação e envie o print ou link como prova.');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao aceitar tarefa.');
    }
  };

  const escolherPrint = async (tarefaId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setProvaFoto((prev) => ({ ...prev, [tarefaId]: url }));
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível ler o print.');
    }
  };

  const enviarProva = async (tarefaId: string) => {
    setErro('');
    setSucesso('');
    try {
      const resp = await fetch(`/api/tarefas/${encodeURIComponent(tarefaId)}/enviar-prova`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          provaUrl: provaUrl[tarefaId] || '',
          provaTexto: provaTexto[tarefaId] || '',
          provaFoto: provaFoto[tarefaId] || '',
        }),
      });
      const j = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) throw new Error(j.erro || 'Não foi possível enviar a prova.');
      setSucesso('Prova enviada para análise do ADM!');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar prova.');
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <BarraVoltar
        titulo="Tarefas para Ganhar Pontos"
        subtitulo="Cumpra missões de divulgação e ganhe pontos no seu Extrato"
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4 space-y-4">
        <div className="rounded-2xl bg-emerald-900 text-white p-4 space-y-1">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-black uppercase">
            <Sparkles className="w-4 h-4" />
            <span>1 vez por usuário em cada tarefa</span>
          </div>
          <p className="text-sm font-semibold text-white/95">
            Aceite, faça a tarefa, envie print ou link como prova. Assim que o ADM aprovar, os pontos entram no seu Extrato com origem <strong>Tarefa</strong>.
          </p>
        </div>

        {!tokenUsuario ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">
              Entre na sua conta para ver e aceitar tarefas.
            </p>
            <button
              type="button"
              onClick={onEntrarConta}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-700 text-white text-sm font-black cursor-pointer"
            >
              Entrar na conta
            </button>
          </div>
        ) : (
          <>
            {erro && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erro}
              </div>
            )}
            {sucesso && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold">
                {sucesso}
              </div>
            )}

            {tarefas.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2">
                <ClipboardList className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-base font-black text-slate-900">
                  Nenhuma tarefa disponível no momento
                </p>
                <p className="text-sm text-slate-600">
                  Volte em breve! Quando o ADM publicar novas tarefas de divulgação, elas aparecerão aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {tarefas.map((t) => {
                  const meuEnvio = envios.find((e) => e.tarefaId === t.id);
                  return (
                    <div
                      key={t.id}
                      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-base font-black text-slate-950">{t.titulo}</h3>
                          <p className="text-sm text-slate-700 leading-relaxed">{t.descricao}</p>
                          <p className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Prazo: {t.prazo}</span>
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-950 text-sm font-black tabular-nums shrink-0">
                          +{t.pontos} pts
                        </span>
                      </div>

                      {!meuEnvio && (
                        <button
                          type="button"
                          onClick={() => void aceitar(t.id)}
                          className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                        >
                          Aceitar tarefa
                        </button>
                      )}

                      {meuEnvio?.status === 'aceita' && (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                          <p className="text-xs font-black text-slate-800">
                            Envie um print ou link como prova (envio único)
                          </p>
                          <input
                            type="url"
                            value={provaUrl[t.id] || ''}
                            onChange={(e) =>
                              setProvaUrl((prev) => ({ ...prev, [t.id]: e.target.value }))
                            }
                            placeholder="https://... (link da postagem ou grupo)"
                            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-950"
                          />
                          <input
                            type="text"
                            value={provaTexto[t.id] || ''}
                            onChange={(e) =>
                              setProvaTexto((prev) => ({ ...prev, [t.id]: e.target.value }))
                            }
                            placeholder="Observação rápida (opcional)"
                            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-950"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-900 cursor-pointer">
                              <ImagePlus className="w-4 h-4" />
                              <span>{provaFoto[t.id] ? 'Trocar print' : 'Anexar print'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => void escolherPrint(t.id, e)}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => void enviarProva(t.id)}
                              className="min-h-[38px] px-4 rounded-xl bg-[#123366] text-white text-xs font-black cursor-pointer"
                            >
                              Enviar prova para o ADM
                            </button>
                          </div>
                          {provaFoto[t.id] && (
                            <img
                              src={provaFoto[t.id]}
                              alt="Print de prova"
                              className="w-28 h-28 object-cover rounded-xl border border-slate-300"
                            />
                          )}
                        </div>
                      )}

                      {meuEnvio?.status === 'enviada' && (
                        <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-black">
                          Prova enviada em {formatarDataBr(meuEnvio.enviadoEm)} · Aguardando análise do ADM.
                        </div>
                      )}

                      {meuEnvio?.status === 'aprovada' && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-black flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>
                            Aprovada! +{meuEnvio.pontos} pts creditados no seu Extrato com origem Tarefa.
                          </span>
                        </div>
                      )}

                      {meuEnvio?.status === 'recusada' && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-bold space-y-1">
                          <p className="font-black flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 shrink-0" />
                            <span>Tarefa recusada pelo ADM</span>
                          </p>
                          <p>Motivo: {meuEnvio.motivoRecusa || 'Não atendeu às instruções.'}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
