import React, { useState } from 'react';
import {
  Camera,
  Check,
  ClipboardList,
  ExternalLink,
  Plus,
  Store,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  HABILIDADES_CRIADOR,
  TIPOS_PEDIDO_CRIADOR,
  formatarMoedaBRL,
  type BonusComercioRegistro,
  type CriadorLocalPerfil,
  type EnvioTarefaUsuario,
  type PedidoCriadorLocal,
  type TarefaDivulgacao,
} from '../types';

type ExecutarPostAdmFn = (
  url: string,
  corpo: Record<string, unknown>,
  sucessoMsg: string,
  atualizarPortal?: boolean
) => Promise<void>;

interface AbaAdmCriadoresProps {
  criadores: CriadorLocalPerfil[];
  pedidos: PedidoCriadorLocal[];
  executarPostAdm: ExecutarPostAdmFn;
}

export const AbaAdmCriadores: React.FC<AbaAdmCriadoresProps> = ({
  criadores,
  pedidos,
  executarPostAdm,
}) => {
  const criadoresAprovados = criadores.filter((c) => c.statusAprovacao === 'aprovado');
  const [criadorPorPedido, setCriadorPorPedido] = useState<Record<string, string>>({});
  const [valorPorPedido, setValorPorPedido] = useState<Record<string, string>>({});
  const [motivoPorPedido, setMotivoPorPedido] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-[#123366]" />
          <h2 className="text-lg font-black text-slate-950">Criadores Locais</h2>
        </div>

        {criadores.length === 0 ? (
          <p className="text-sm font-semibold text-slate-600 py-4 text-center">
            Nenhum Criador Local cadastrado ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {criadores.map((cri) => (
              <div
                key={cri.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-black text-slate-950">{cri.nome}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                          cri.statusAprovacao === 'aprovado'
                            ? 'bg-emerald-100 text-emerald-900'
                            : cri.statusAprovacao === 'rejeitado'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {cri.statusAprovacao === 'aprovado'
                          ? 'Aprovado'
                          : cri.statusAprovacao === 'rejeitado'
                          ? 'Recusado'
                          : 'Pendente'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">
                      Bairro: {cri.bairro} · WhatsApp: {cri.whatsapp}
                      {cri.chavePix ? ` · Pix: ${cri.chavePix}` : ''}
                    </p>
                    <p className="text-xs font-bold text-slate-600">
                      Faz:{' '}
                      {cri.habilidades
                        .map((h) => HABILIDADES_CRIADOR.find((x) => x.id === h)?.rotulo || h)
                        .join(', ')}
                    </p>
                    {cri.portfolioUrl && (
                      <a
                        href={cri.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-black text-[#123366] underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver portfólio</span>
                      </a>
                    )}
                  </div>
                  {cri.portfolioFoto && (
                    <img
                      src={cri.portfolioFoto}
                      alt={`Exemplo de ${cri.nome}`}
                      className="w-20 h-20 rounded-xl object-cover border border-slate-300 shrink-0"
                    />
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      void executarPostAdm(
                        `/api/adm/criadores/${encodeURIComponent(cri.id)}/status`,
                        { statusAprovacao: 'aprovado' },
                        `Criador ${cri.nome} aprovado!`
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Aprovar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void executarPostAdm(
                        `/api/adm/criadores/${encodeURIComponent(cri.id)}/status`,
                        { statusAprovacao: 'rejeitado' },
                        `Criador ${cri.nome} recusado.`
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Recusar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <h3 className="text-lg font-black text-slate-950">
          Pedidos de comércios Ouro/Rubi e entregas
        </h3>
        {pedidos.length === 0 ? (
          <p className="text-sm font-semibold text-slate-600 py-4 text-center">
            Nenhum pedido enviado ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {pedidos.map((ped) => (
              <div
                key={ped.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-sm font-black text-slate-950">
                      {ped.comercioNome} ({ped.planoComercio.toUpperCase()}) ·{' '}
                      {TIPOS_PEDIDO_CRIADOR.find((t) => t.id === ped.tipoPedido)?.rotulo ||
                        ped.tipoPedido}
                    </p>
                    <p className="text-xs text-slate-700">{ped.descricao}</p>
                    {ped.criadorNome && (
                      <p className="text-xs font-bold text-[#123366]">
                        Criador: {ped.criadorNome} · Valor:{' '}
                        {formatarMoedaBRL(ped.valorTarefa || 0)}
                      </p>
                    )}
                    {ped.linkEntrega && (
                      <a
                        href={ped.linkEntrega}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir entrega enviada</span>
                      </a>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-900 text-xs font-black">
                    {ped.saqueStatus === 'pago'
                      ? 'Pix pago'
                      : ped.saqueStatus === 'solicitado'
                      ? `Pix pedido (${ped.saqueChavePix || ''})`
                      : ped.status}
                  </span>
                </div>

                {ped.status === 'pendente_adm' && criadoresAprovados.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                    <select
                      value={criadorPorPedido[ped.id] || criadoresAprovados[0]?.id || ''}
                      onChange={(e) =>
                        setCriadorPorPedido((prev) => ({ ...prev, [ped.id]: e.target.value }))
                      }
                      className="min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                    >
                      {criadoresAprovados.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={valorPorPedido[ped.id] || ''}
                      onChange={(e) =>
                        setValorPorPedido((prev) => ({ ...prev, [ped.id]: e.target.value }))
                      }
                      placeholder="Valor R$"
                      className="w-28 min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void executarPostAdm(
                          `/api/adm/criadores/pedidos/${encodeURIComponent(ped.id)}/atribuir`,
                          {
                            criadorId:
                              criadorPorPedido[ped.id] || criadoresAprovados[0]?.id || '',
                            valorTarefa: Number(valorPorPedido[ped.id] || 0),
                          },
                          'Tarefa atribuída ao criador!'
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#123366] text-white text-xs font-black cursor-pointer"
                    >
                      Atribuir e definir valor
                    </button>
                  </div>
                )}

                {ped.status === 'entregue' && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() =>
                        void executarPostAdm(
                          `/api/adm/criadores/pedidos/${encodeURIComponent(ped.id)}/avaliar`,
                          { decisao: 'aprovado' },
                          'Entrega aprovada e valor liberado em Meus Ganhos!'
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 text-white text-xs font-black cursor-pointer"
                    >
                      Aprovar entrega
                    </button>
                    <input
                      type="text"
                      value={motivoPorPedido[ped.id] || ''}
                      onChange={(e) =>
                        setMotivoPorPedido((prev) => ({ ...prev, [ped.id]: e.target.value }))
                      }
                      placeholder="Motivo para ajustar"
                      className="min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void executarPostAdm(
                          `/api/adm/criadores/pedidos/${encodeURIComponent(ped.id)}/avaliar`,
                          { decisao: 'rejeitado', motivoRejeicao: motivoPorPedido[ped.id] || '' },
                          'Pedido devolvido para ajuste.'
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-black cursor-pointer"
                    >
                      Pedir ajuste
                    </button>
                  </div>
                )}

                {ped.status === 'aprovado' && ped.saqueStatus !== 'pago' && (
                  <button
                    type="button"
                    onClick={() =>
                      void executarPostAdm(
                        `/api/adm/criadores/pedidos/${encodeURIComponent(ped.id)}/pagar-pix`,
                        {},
                        'Saque via Pix do criador marcado como pago!'
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 text-white text-xs font-black cursor-pointer"
                  >
                    Marcar Pix como pago
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface AbaAdmTarefasProps {
  tarefas: TarefaDivulgacao[];
  envios: EnvioTarefaUsuario[];
  tokenAdm: string;
  onTokenChange: (t: string) => void;
  onAtualizarResumo: (dados: unknown) => void;
  executarPostAdm: ExecutarPostAdmFn;
}

export const AbaAdmTarefas: React.FC<AbaAdmTarefasProps> = ({
  tarefas,
  envios,
  tokenAdm,
  onTokenChange,
  onAtualizarResumo,
  executarPostAdm,
}) => {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [pontos, setPontos] = useState('50');
  const [prazo, setPrazo] = useState('');
  const [motivoRecusa, setMotivoRecusa] = useState<Record<string, string>>({});

  const criarTarefa = async (e: React.FormEvent) => {
    e.preventDefault();
    await executarPostAdm(
      '/api/adm/tarefas',
      { titulo, descricao, pontos: Number(pontos), prazo },
      'Tarefa publicada em Tarefas para Ganhar Pontos!'
    );
    setTitulo('');
    setDescricao('');
    setPrazo('');
  };

  const excluirTarefa = async (id: string) => {
    const resp = await fetch(`/api/adm/tarefas/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenAdm}` },
    });
    if (resp.status === 401) {
      onTokenChange('');
      return;
    }
    if (resp.ok) onAtualizarResumo(await resp.json());
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={criarTarefa}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-700" />
          <h2 className="text-lg font-black text-slate-950">Criar nova tarefa</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Postar banner no status do WhatsApp"
            className="sm:col-span-2 min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="number"
            min="1"
            value={pontos}
            onChange={(e) => setPontos(e.target.value)}
            placeholder="Pontos"
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <textarea
          rows={2}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Explicação do que fazer e qual print/link enviar como prova..."
          className="w-full p-3 rounded-xl border border-slate-300 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={prazo}
            onChange={(e) => setPrazo(e.target.value)}
            placeholder="Prazo (ex: até 31/12/2026)"
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
          >
            Publicar tarefa
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-[#123366]" />
          <h3 className="text-lg font-black text-slate-950">Tarefas criadas</h3>
        </div>
        {tarefas.length === 0 ? (
          <p className="text-sm text-slate-600 py-3 text-center">Nenhuma tarefa criada ainda.</p>
        ) : (
          <div className="space-y-2.5">
            {tarefas.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-black text-slate-950">
                    {t.titulo} · <span className="text-amber-700">+{t.pontos} pts</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Prazo: {t.prazo} · {t.ativa ? 'Ativa' : 'Pausada'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void executarPostAdm(
                        `/api/adm/tarefas/${encodeURIComponent(t.id)}/status`,
                        { ativa: !t.ativa },
                        t.ativa ? 'Tarefa pausada.' : 'Tarefa ativada!'
                      )
                    }
                    className="min-h-[36px] px-3 rounded-xl bg-slate-200 text-slate-900 text-xs font-black cursor-pointer"
                  >
                    {t.ativa ? 'Pausar' : 'Ativar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void excluirTarefa(t.id)}
                    className="min-h-[36px] px-3 rounded-xl bg-red-600 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-lg font-black text-slate-950">Provas enviadas pelos usuários</h3>
        {envios.length === 0 ? (
          <p className="text-sm text-slate-600 py-3 text-center">Nenhuma prova enviada ainda.</p>
        ) : (
          <div className="space-y-3">
            {envios.map((env) => (
              <div
                key={env.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-950">
                      {env.usuarioNome} · {env.tarefaTitulo} (+{env.pontos} pts)
                    </p>
                    {env.provaTexto && <p className="text-xs text-slate-700">{env.provaTexto}</p>}
                    {env.provaUrl && (
                      <a
                        href={env.provaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-black text-[#123366] underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir link de prova</span>
                      </a>
                    )}
                    {env.motivoRecusa && (
                      <p className="text-xs font-bold text-red-700">Motivo: {env.motivoRecusa}</p>
                    )}
                  </div>
                  {env.provaFoto && (
                    <img
                      src={env.provaFoto}
                      alt="Print enviado"
                      className="w-20 h-20 object-cover rounded-xl border border-slate-300"
                    />
                  )}
                </div>

                {env.status === 'enviada' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() =>
                        void executarPostAdm(
                          `/api/adm/tarefas/envios/${encodeURIComponent(env.id)}/avaliar`,
                          { decisao: 'aprovada' },
                          `Prova aprovada! +${env.pontos} pts creditados no Extrato de ${env.usuarioNome}.`
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 text-white text-xs font-black cursor-pointer"
                    >
                      Aprovar e creditar +{env.pontos} pts
                    </button>
                    <input
                      type="text"
                      value={motivoRecusa[env.id] || ''}
                      onChange={(e) =>
                        setMotivoRecusa((prev) => ({ ...prev, [env.id]: e.target.value }))
                      }
                      placeholder="Motivo da recusa (obrigatório)"
                      className="min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void executarPostAdm(
                          `/api/adm/tarefas/envios/${encodeURIComponent(env.id)}/avaliar`,
                          { decisao: 'recusada', motivoRecusa: motivoRecusa[env.id] || '' },
                          'Prova recusada com motivo exibido ao usuário.'
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-black cursor-pointer"
                    >
                      Recusar
                    </button>
                  </div>
                ) : (
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-slate-200 text-slate-900 text-xs font-black">
                    {env.status === 'aprovada'
                      ? 'Aprovada (pontos creditados)'
                      : env.status === 'recusada'
                      ? 'Recusada'
                      : 'Aceita (aguardando envio)'}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface AbaAdmBonusComercioProps {
  bonus: BonusComercioRegistro[];
  executarPostAdm: ExecutarPostAdmFn;
}

export const AbaAdmBonusComercio: React.FC<AbaAdmBonusComercioProps> = ({
  bonus,
  executarPostAdm,
}) => {
  const [indicadorCodigo, setIndicadorCodigo] = useState('');
  const [comercioNome, setComercioNome] = useState('');
  const [plano, setPlano] = useState<'ouro' | 'rubi'>('ouro');

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    await executarPostAdm(
      '/api/adm/bonus-comercio/registrar-pagamento',
      { indicadorCodigo, comercioNome, plano },
      'Bônus Comércio registrado após confirmação de pagamento!'
    );
    setIndicadorCodigo('');
    setComercioNome('');
  };

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-sm font-semibold text-amber-950">
        Regra: <strong>R$ 30,00 no Ouro</strong> e <strong>R$ 60,00 no Rubi</strong> após confirmação do pagamento. Se quem indicou for <strong>Representante aprovado</strong>, vale só a comissão de 40% na 1ª venda e 40% nas renovações — nunca acumula.
      </div>

      <form
        onSubmit={registrar}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Store className="w-5 h-5 text-[#123366]" />
          <h2 className="text-lg font-black text-slate-950">
            Confirmar pagamento de comércio indicado
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={indicadorCodigo}
            onChange={(e) => setIndicadorCodigo(e.target.value)}
            placeholder="Código de quem indicou (ex: IND-...)"
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            value={comercioNome}
            onChange={(e) => setComercioNome(e.target.value)}
            placeholder="Nome do comércio"
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={plano}
            onChange={(e) => setPlano(e.target.value === 'rubi' ? 'rubi' : 'ouro')}
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold"
          >
            <option value="ouro">Ouro (bônus R$ 30,00)</option>
            <option value="rubi">Rubi (bônus R$ 60,00)</option>
          </select>
        </div>
        <button
          type="submit"
          className="min-h-[42px] px-5 rounded-xl bg-[#123366] text-white text-sm font-black cursor-pointer"
        >
          Confirmar pagamento e liberar bônus
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-lg font-black text-slate-950">Bônus Comércio (a pagar e pagos)</h3>
        {bonus.length === 0 ? (
          <p className="text-sm text-slate-600 py-4 text-center">Nenhum bônus registrado ainda.</p>
        ) : (
          <div className="space-y-2.5">
            {bonus.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-black text-slate-950">
                    {b.comercioNome} · Plano {b.plano.toUpperCase()} ·{' '}
                    <span className="text-emerald-800">{formatarMoedaBRL(b.valorBonus)}</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    Indicador: {b.indicadorNome} ({b.indicadorCodigo})
                  </p>
                </div>
                {b.status === 'pago' ? (
                  <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-black">
                    Pix pago
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      void executarPostAdm(
                        `/api/adm/bonus-comercio/${encodeURIComponent(b.id)}/pagar-pix`,
                        {},
                        `Bônus de ${formatarMoedaBRL(b.valorBonus)} marcado como pago via Pix!`
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 text-white text-xs font-black cursor-pointer"
                  >
                    Marcar Pix como pago
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
