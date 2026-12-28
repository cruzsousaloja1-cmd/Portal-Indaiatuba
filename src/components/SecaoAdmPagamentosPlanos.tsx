import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatarMoedaBRL, type PagamentoPlanoAdmItem } from '../types';

interface SecaoAdmPagamentosPlanosProps {
  tokenAdm: string;
  onTokenInvalido: () => void;
  onPagamentoConfirmado?: () => void;
}

interface AsaasConfigStatus {
  configurado: boolean;
  ambiente: 'sandbox' | 'production';
  ambienteBruto?: string;
  urlApi?: string;
  tipoChave?: 'prod' | 'hmlg' | 'nao_informada';
  webhookConfigurado?: boolean;
  avisoInconsistencia?: string;
}

function formatarDataHoraBr(iso?: string): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatarDataBr(iso?: string): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('pt-BR');
}

export const SecaoAdmPagamentosPlanos: React.FC<SecaoAdmPagamentosPlanosProps> = ({
  tokenAdm,
  onTokenInvalido,
  onPagamentoConfirmado,
}) => {
  const [itens, setItens] = useState<PagamentoPlanoAdmItem[]>([]);
  const [asaas, setAsaas] = useState<AsaasConfigStatus>({
    configurado: false,
    ambiente: 'sandbox',
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | 'aguardando' | 'pago' | 'vencido'>(
    'todos'
  );
  const [confirmarId, setConfirmarId] = useState<string | null>(null);
  const [processandoId, setProcessandoId] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!tokenAdm) return;
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch(`/api/adm/pagamentos-planos?_t=${Date.now()}`, {
        headers: {
          Authorization: `Bearer ${tokenAdm}`,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
        cache: 'no-store',
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const data = (await resp.json().catch(() => ({}))) as {
        asaas?: AsaasConfigStatus;
        itens?: PagamentoPlanoAdmItem[];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(data.erro || 'Erro ao carregar pagamentos.');
      }
      setAsaas(data.asaas || { configurado: false, ambiente: 'sandbox' });
      setItens(Array.isArray(data.itens) ? data.itens : []);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar pagamentos.');
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm, onTokenInvalido]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const confirmarManual = async (item: PagamentoPlanoAdmItem) => {
    setProcessandoId(item.id);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch(`/api/adm/pagamentos-planos/${encodeURIComponent(item.id)}/confirmar-manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({ confirmadoPor: 'ADM' }),
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const data = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(data.erro || 'Não foi possível confirmar o pagamento.');
      }
      setConfirmarId(null);
      setMensagem(
        `Pagamento de ${item.comercioNome} (${item.planoRotulo}) confirmado manualmente pelo ADM.`
      );
      await carregar();
      onPagamentoConfirmado?.();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao confirmar pagamento.');
    } finally {
      setProcessandoId(null);
    }
  };

  const totalPago = itens
    .filter((i) => i.pago)
    .reduce((acc, i) => acc + (i.valorNumerico || 0), 0);
  const totalAguardando = itens.filter(
    (i) => !i.pago && i.status !== 'vencido' && i.status !== 'recusado' && i.status !== 'cancelado'
  ).length;
  const totalComissoesRep = itens
    .filter((i) => i.pago && i.representanteCodigo)
    .reduce((acc, i) => acc + (i.comissaoValor || 0), 0);

  const itensFiltrados = itens.filter((i) => {
    if (filtroStatus === 'pago') return i.pago;
    if (filtroStatus === 'vencido') return i.status === 'vencido';
    if (filtroStatus === 'aguardando') {
      return !i.pago && i.status !== 'vencido' && i.status !== 'recusado' && i.status !== 'cancelado';
    }
    return true;
  });

  const classeBadgeStatus = (item: PagamentoPlanoAdmItem): string => {
    if (item.pago) return 'bg-emerald-700 text-white';
    if (item.status === 'vencido' || item.status === 'recusado' || item.status === 'cancelado') {
      return 'bg-red-700 text-white';
    }
    return 'bg-amber-400 text-slate-950';
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-950 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Pagamentos dos Planos Ouro e Rubi (Asaas)</span>
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              Acompanhe cobranças Pix e Cartão, comissões de 40% dos representantes e liberação automática via webhook.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void carregar()}
            disabled={carregando}
            className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {carregando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>Atualizar</span>
          </button>
        </div>

        {/* Status da integração Asaas */}
        {asaas.configurado ? (
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-4 space-y-3 text-emerald-950 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-emerald-950 leading-tight">
                      Asaas Conectado
                    </h3>
                    <p className="text-xs font-bold text-emerald-800">
                      Integração de pagamentos Pix e Cartão ativa no servidor
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wide shadow-xs ${
                    asaas.ambiente === 'production'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {asaas.ambiente === 'production' ? 'Produção' : 'Sandbox'}
                </span>
              </div>

              {/* Diagnóstico detalhado */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white rounded-xl border border-emerald-300 p-3 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                    Ambiente lido do servidor
                  </p>
                  <p className="font-mono font-black text-slate-950 text-sm break-all">
                    {asaas.ambiente === 'production' ? 'Produção' : 'Sandbox'}{' '}
                    <span className="text-xs font-semibold text-slate-600">
                      (ASAAS_ENV: "{asaas.ambienteBruto || asaas.ambiente}")
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-emerald-300 p-3 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                    Tipo da chave
                  </p>
                  <p className="font-mono font-black text-slate-950 text-sm uppercase">
                    {asaas.tipoChave || 'prod'}{' '}
                    <span className="text-xs font-semibold text-slate-600">
                      ({asaas.tipoChave === 'prod' ? 'Chave de produção' : 'Chave de teste/hmlg'})
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-emerald-300 p-3 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                    URL da API usada
                  </p>
                  <p className="font-mono font-bold text-slate-950 text-xs break-all">
                    {asaas.urlApi ||
                      (asaas.ambiente === 'production'
                        ? 'https://api.asaas.com/v3'
                        : 'https://api-sandbox.asaas.com/v3')}
                  </p>
                </div>
              </div>
            </div>

            {/* Aviso vermelho de inconsistência se houver */}
            {asaas.avisoInconsistencia && (
              <div className="rounded-2xl bg-red-600 text-white p-4 flex items-start gap-3 text-sm font-black shadow-md border-2 border-red-700">
                <AlertTriangle className="w-5 h-5 shrink-0 text-white mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-black text-base">Atenção na configuração do Asaas:</p>
                  <p className="font-bold text-white/95">{asaas.avisoInconsistencia}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-2 text-xs sm:text-sm font-bold text-amber-950">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
              <span className="font-black text-sm">Pagamento Asaas em configuração</span>
            </div>
            <p>
              Adicione as variáveis no ambiente do servidor:{' '}
              <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-slate-950">
                ASAAS_API_KEY
              </code>
              ,{' '}
              <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-slate-950">
                ASAAS_ENV
              </code>{' '}
              e{' '}
              <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-slate-950">
                ASAAS_WEBHOOK_TOKEN
              </code>
              . Enquanto isso, você pode confirmar pagamentos manualmente abaixo.
            </p>
          </div>
        )}

        {/* Resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
            <p className="text-xs font-extrabold text-emerald-900 uppercase">Total Pago e Ativo</p>
            <p className="text-2xl font-black text-emerald-950 tabular-nums mt-0.5">
              {formatarMoedaBRL(totalPago)}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
            <p className="text-xs font-extrabold text-amber-900 uppercase">Aguardando Pagamento</p>
            <p className="text-2xl font-black text-amber-950 tabular-nums mt-0.5">
              {totalAguardando}
            </p>
          </div>
          <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5">
            <p className="text-xs font-extrabold text-sky-900 uppercase">
              Comissões Rep (40% sobre pagos)
            </p>
            <p className="text-2xl font-black text-sky-950 tabular-nums mt-0.5">
              {formatarMoedaBRL(totalComissoesRep)}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'todos', rotulo: `Todos (${itens.length})` },
              { id: 'aguardando', rotulo: `Aguardando (${totalAguardando})` },
              { id: 'pago', rotulo: `Pagos (${itens.filter((i) => i.pago).length})` },
              {
                id: 'vencido',
                rotulo: `Vencidos (${itens.filter((i) => i.status === 'vencido').length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltroStatus(f.id)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                filtroStatus === f.id
                  ? 'bg-slate-900 text-amber-300'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              {f.rotulo}
            </button>
          ))}
        </div>

        {erro && (
          <div className="rounded-xl bg-red-50 border border-red-300 p-3 text-xs sm:text-sm font-bold text-red-900 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{erro}</span>
          </div>
        )}
        {mensagem && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-400 p-3 text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{mensagem}</span>
          </div>
        )}
      </div>

      {carregando ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 flex items-center justify-center gap-2 text-sm font-bold text-slate-700">
          <Loader2 className="w-5 h-5 animate-spin text-slate-700" />
          <span>Carregando cobranças...</span>
        </div>
      ) : itensFiltrados.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-600">
          Nenhuma cobrança encontrada neste filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {itensFiltrados.map((item) => {
            const temRep = Boolean(item.representanteCodigo);
            const comissao40 = temRep ? item.comissaoValor || Number((item.valorNumerico * 0.4).toFixed(2)) : 0;
            const confirmandoEste = confirmarId === item.id;
            const processandoEste = processandoId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-4 space-y-3 shadow-xs ${
                  item.pago
                    ? 'bg-emerald-50/50 border-emerald-500'
                    : item.status === 'vencido' || item.status === 'recusado' || item.status === 'cancelado'
                    ? 'bg-red-50/50 border-red-400'
                    : 'bg-amber-50/50 border-amber-400'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-black text-slate-950">{item.comercioNome}</p>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase ${classeBadgeStatus(item)}`}
                      >
                        {item.statusRotulo}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-black uppercase bg-slate-900 text-amber-300">
                        {item.planoRotulo}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">
                      WhatsApp: {item.whatsapp || 'Não informado'}
                      {item.asaasPaymentId ? (
                        <>
                          {' '}· Asaas: <span className="font-mono">{item.asaasPaymentId}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-slate-950 tabular-nums">
                      {formatarMoedaBRL(item.valorNumerico)}
                    </p>
                    <p className="text-xs font-bold text-slate-700 inline-flex items-center gap-1 justify-end">
                      {item.formaPagamento === 'pix' ? (
                        <>
                          <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Pix · 1x</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5 text-slate-800" />
                          <span>
                            Cartão · {item.parcelas}x de {formatarMoedaBRL(item.valorParcela ?? 0)}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-extrabold text-slate-500 block">Criado em</span>
                    <span className="font-bold text-slate-900">
                      {formatarDataHoraBr(item.dataCriacao)}
                    </span>
                  </div>
                  <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-extrabold text-slate-500 block">Vigência do plano</span>
                    <span className="font-bold text-slate-900">
                      {item.dataInicio ? `${formatarDataBr(item.dataInicio)} até ${formatarDataBr(item.dataVencimento)}` : 'Aguardando ativação'}
                    </span>
                  </div>
                  <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-extrabold text-slate-500 block">Representante</span>
                    <span className="font-mono font-bold text-slate-900">
                      {item.representanteCodigo || 'Sem representante'}
                    </span>
                  </div>
                  <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-extrabold text-slate-500 block">Comissão (40%)</span>
                    <span className="font-black text-emerald-800 tabular-nums">
                      {temRep ? formatarMoedaBRL(comissao40) : 'R$ 0,00 (sem REP)'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-xs font-semibold text-slate-700">
                    {item.origemConfirmacao === 'webhook_asaas' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-900 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Confirmado via Webhook Asaas
                        {item.confirmadoEm ? ` em ${formatarDataHoraBr(item.confirmadoEm)}` : ''}
                      </span>
                    ) : item.origemConfirmacao === 'manual_adm' ? (
                      <span className="inline-flex items-center gap-1 text-sky-900 font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Confirmado manualmente por {item.confirmadoPor || 'ADM'}
                        {item.confirmadoEm ? ` em ${formatarDataHoraBr(item.confirmadoEm)}` : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-900 font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        Aguardando confirmação automática (ou manual do ADM)
                      </span>
                    )}
                  </div>

                  {!item.pago && (
                    confirmandoEste ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-slate-900">
                          Liberar plano agora?
                        </span>
                        <button
                          type="button"
                          disabled={processandoEste}
                          onClick={() => void confirmarManual(item)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer disabled:opacity-60"
                        >
                          {processandoEste ? 'Confirmando...' : 'Sim, confirmar'}
                        </button>
                        <button
                          type="button"
                          disabled={processandoEste}
                          onClick={() => setConfirmarId(null)}
                          className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmarId(item.id)}
                        className="min-h-[40px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirmar pagamento manual</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
