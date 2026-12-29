import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Coins,
  Copy,
  Eye,
  Gift,
  Info,
  LogOut,
  ReceiptText,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {
  SAQUE_MINIMO_PIX,
  formatarMoedaBRL,
  montarMensagemIndicacao,
  type ContaUsuarioSaldo,
  type MovimentoSaldo,
  type OrigemExtrato,
} from '../types';
import { AvatarUsuario } from './AvatarUsuario';
import { BarraVoltar } from './SecoesInternas';

interface SecaoMeuSaldoProps {
  monetizador: ContaUsuarioSaldo | null;
  temSessaoAtiva: boolean;
  onVoltar: () => void;
  onIndicarAgora: () => void;
  onIrEntrar: () => void;
  onSacarPix: (dados: { chavePix: string; valor: number }) => Promise<void>;
  onSairConta?: () => void;
}

const ORIGENS: OrigemExtrato[] = [
  'Indicação',
  'Views',
  'Sorteio',
  'Cupom',
  'Tarefa',
  'Bônus Comércio',
];

function formatarDataExtrato(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function estiloOrigem(origem: OrigemExtrato) {
  switch (origem) {
    case 'Indicação':
      return {
        icone: UserPlus,
        badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      };
    case 'Views':
      return {
        icone: Eye,
        badge: 'bg-sky-100 text-sky-900 border-sky-300',
      };
    case 'Sorteio':
      return {
        icone: Gift,
        badge: 'bg-rose-100 text-rose-900 border-rose-300',
      };
    case 'Tarefa':
      return {
        icone: ClipboardList,
        badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      };
    case 'Bônus Comércio':
      return {
        icone: Store,
        badge: 'bg-amber-200 text-amber-950 border-amber-400',
      };
    case 'Cupom':
    default:
      return {
        icone: Ticket,
        badge: 'bg-amber-100 text-amber-950 border-amber-300',
      };
  }
}

export const SecaoMeuSaldo: React.FC<SecaoMeuSaldoProps> = ({
  monetizador,
  temSessaoAtiva,
  onVoltar,
  onIndicarAgora,
  onIrEntrar,
  onSacarPix,
  onSairConta,
}) => {
  const [abrirFormPix, setAbrirFormPix] = useState(false);
  const [chavePix, setChavePix] = useState('');
  const [valorSaque, setValorSaque] = useState('');
  const [enviandoSaque, setEnviandoSaque] = useState(false);
  const [erroSaque, setErroSaque] = useState('');
  const [sucessoSaque, setSucessoSaque] = useState('');
  const [filtroOrigem, setFiltroOrigem] = useState<'Todas' | OrigemExtrato>('Todas');
  const [copiouLink, setCopiouLink] = useState(false);

  const contaLogada = temSessaoAtiva && monetizador ? monetizador : null;
  const saldoLiberado = Number(contaLogada?.saldo || 0);
  const saldoPendente = Number(contaLogada?.saldoPendente || 0);
  const saldoTotal = Number((saldoLiberado + saldoPendente).toFixed(2));
  const pontosHoje = Math.max(0, Math.floor(Number(contaLogada?.pontosHoje || 0)));
  const pontosMes = Math.max(0, Math.floor(Number(contaLogada?.pontosMes || 0)));
  const saldoEstimadoMes = Number(contaLogada?.saldoEstimadoMes || 0);
  const valorMilPontosEstimado = Number(contaLogada?.valorMilPontosEstimado || 0);
  const meusIndicados = useMemo(
    () => (Array.isArray(contaLogada?.meusIndicados) ? contaLogada.meusIndicados : []),
    [contaLogada?.meusIndicados]
  );

  const extrato: MovimentoSaldo[] = useMemo(() => {
    const lista = Array.isArray(contaLogada?.extrato) ? contaLogada.extrato : [];
    return [...lista].sort(
      (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
    );
  }, [contaLogada?.extrato]);

  const extratoFiltrado = useMemo(() => {
    if (filtroOrigem === 'Todas') return extrato;
    return extrato.filter((item) => item.origem === filtroOrigem);
  }, [extrato, filtroOrigem]);

  const abrirPix = () => {
    setErroSaque('');
    setSucessoSaque('');
    if (!contaLogada) {
      onIrEntrar();
      return;
    }
    if (saldoLiberado < SAQUE_MINIMO_PIX) {
      setErroSaque(
        `O saque mínimo é de ${formatarMoedaBRL(SAQUE_MINIMO_PIX)}. Você possui ${formatarMoedaBRL(
          saldoLiberado
        )} em Saldo Liberado.`
      );
      setAbrirFormPix(true);
      return;
    }
    if (!valorSaque) {
      setValorSaque(saldoLiberado.toFixed(2).replace('.', ','));
    }
    setAbrirFormPix((v) => !v);
  };

  const confirmarSaquePix = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroSaque('');
    setSucessoSaque('');

    if (!contaLogada) {
      onIrEntrar();
      return;
    }

    const chaveLimpa = chavePix.trim();
    if (chaveLimpa.length < 5) {
      setErroSaque('Informe uma Chave Pix válida (CPF, celular, e-mail ou aleatória).');
      return;
    }

    const valorConvertido = Number(valorSaque.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(valorConvertido) || valorConvertido < SAQUE_MINIMO_PIX) {
      setErroSaque(`O saque mínimo via Pix é de ${formatarMoedaBRL(SAQUE_MINIMO_PIX)}.`);
      return;
    }
    if (valorConvertido > saldoLiberado) {
      setErroSaque('O valor informado é maior do que o seu Saldo Liberado.');
      return;
    }

    setEnviandoSaque(true);
    try {
      await onSacarPix({ chavePix: chaveLimpa, valor: valorConvertido });
      setSucessoSaque(
        `Saque via Pix de ${formatarMoedaBRL(valorConvertido)} solicitado com sucesso! Ele já está em Saldo Pendente.`
      );
      setChavePix('');
      setValorSaque('');
      setAbrirFormPix(false);
    } catch (err) {
      setErroSaque(err instanceof Error ? err.message : 'Não foi possível solicitar o saque via Pix.');
    } finally {
      setEnviandoSaque(false);
    }
  };

  const clicarIndicarAgora = async () => {
    if (contaLogada?.codigoIndicacao) {
      const mensagem = montarMensagemIndicacao(contaLogada.codigoIndicacao);
      try {
        if (navigator.share) {
          await navigator.share({
            title: 'INDAIÁ VIEWS — Portal de Indaiatuba',
            text: mensagem,
          });
        }
      } catch {
        // segue para cópia caso compartilhamento seja cancelado
      }
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(mensagem);
          setCopiouLink(true);
          window.setTimeout(() => setCopiouLink(false), 2500);
        }
      } catch {
        // ignora falha de clipboard
      }
    }
    onIndicarAgora();
  };

  return (
    <div className="space-y-5 pb-28">
      <BarraVoltar
        titulo="Meu Saldo"
        subtitulo="Saldo total, liberado, pendente, saque via Pix e extrato completo"
        onVoltar={onVoltar}
        acaoDireita={
          contaLogada && onSairConta ? (
            <button
              type="button"
              onClick={onSairConta}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          ) : undefined
        }
      />

      <div className="max-w-3xl mx-auto px-3 sm:px-6 space-y-5">
        {!contaLogada ? (
          <section
            aria-label="Acesso exclusivo ao Meu Saldo"
            className="bg-white border-2 border-emerald-600 rounded-3xl p-6 shadow-md text-center space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Wallet className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-slate-950">
                Entre na sua conta para ver seu saldo
              </h2>
              <p className="text-sm sm:text-base font-medium text-slate-700">
                Seu saldo é privado e exclusivo da sua conta de Monetizador ou Comércio.
              </p>
            </div>
            <button
              type="button"
              onClick={onIrEntrar}
              className="min-h-[50px] px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 to-amber-500 hover:from-emerald-800 hover:to-amber-600 text-white text-base sm:text-lg font-black shadow-md cursor-pointer"
            >
              Entrar ou Cadastrar Conta
            </button>
          </section>
        ) : (
        <>
        {/* Resumo dos 3 saldos: Saldo Total, Saldo Liberado, Saldo Pendente */}
        <section
          aria-label="Resumo do Saldo"
          className="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 border-2 border-amber-400 p-5 sm:p-6 text-white shadow-lg space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-sm shrink-0">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-emerald-100">
                  {contaLogada.nome} · {contaLogada.tipo === 'Comercio' ? 'Comércio' : 'Monetizador'}
                </p>
                <h2 className="text-xl sm:text-2xl font-black leading-tight">Saldo Total</h2>
              </div>
            </div>
            <p className="text-3xl sm:text-4xl font-black text-amber-300 tabular-nums">
              {formatarMoedaBRL(saldoTotal)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-100 text-slate-950 p-4 border-2 border-emerald-400 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-950">
                <Sparkles className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">Pontos de hoje</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-900 tabular-nums mt-1">
                {pontosHoje.toLocaleString('pt-BR')} pts
              </p>
              <p className="text-xs font-semibold text-slate-700 mt-0.5">
                Somados automaticamente nas missões e ganhos do dia
              </p>
            </div>

            <div className="rounded-2xl bg-amber-100 text-slate-950 p-4 border-2 border-amber-400 shadow-xs">
              <div className="flex items-center gap-2 text-amber-950">
                <Coins className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">Pontos do mês</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-amber-900 tabular-nums mt-1">
                {pontosMes.toLocaleString('pt-BR')} pts
              </p>
              <p className="text-xs font-semibold text-slate-700 mt-0.5">
                Postar (50), comentar (10), indicar (200), 100 views (20)
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50 text-slate-950 p-4 border-2 border-emerald-300 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-900">
                <TrendingUp className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">Saldo estimado do mês</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-800 tabular-nums mt-1">
                {formatarMoedaBRL(saldoEstimadoMes)}
              </p>
              <p className="text-xs font-bold text-emerald-900 mt-1">
                Valor estimado de 1.000 pontos no mês: {formatarMoedaBRL(valorMilPontosEstimado)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white text-slate-950 p-4 border-2 border-emerald-400 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">Saldo Liberado</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums mt-1">
                {formatarMoedaBRL(saldoLiberado)}
              </p>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                Saque somente no fechamento do mês se for de {formatarMoedaBRL(SAQUE_MINIMO_PIX)} ou mais. Abaixo disso, acumula para o mês seguinte.
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50 text-slate-950 p-4 border-2 border-amber-400 shadow-xs">
              <div className="flex items-center gap-2 text-amber-900">
                <Clock3 className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">Saldo Pendente</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-amber-800 tabular-nums mt-1">
                {formatarMoedaBRL(saldoPendente)}
              </p>
              <p className="text-xs font-semibold text-slate-700 mt-0.5">
                Saques Pix solicitados em processamento
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/15 border border-amber-300/60 px-4 py-3 flex items-start gap-2.5 text-sm font-bold text-amber-100">
            <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <p>Valor estimado. Aumenta conforme entram comércios nos planos Ouro/Rubi. Fechamento no fim do mês.</p>
          </div>

          <button
            type="button"
            onClick={abrirPix}
            className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 text-lg sm:text-xl font-black shadow-md inline-flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <ArrowDownToLine className="w-6 h-6 shrink-0" />
            <span>SACAR VIA PIX (MÍNIMO {formatarMoedaBRL(SAQUE_MINIMO_PIX)})</span>
          </button>

          {sucessoSaque && (
            <div className="rounded-2xl bg-white text-emerald-900 border-2 border-emerald-400 p-3.5 text-sm sm:text-base font-bold">
              {sucessoSaque}
            </div>
          )}
        </section>

        {/* Formulário de Saque via Pix */}
        {abrirFormPix && (
          <form
            onSubmit={confirmarSaquePix}
            className="bg-white border-2 border-amber-500 rounded-3xl p-5 shadow-md space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-black text-slate-950">Solicitar Saque via Pix</h3>
              <span className="text-sm font-extrabold text-emerald-700">
                Liberado: {formatarMoedaBRL(saldoLiberado)}
              </span>
            </div>

            {!temSessaoAtiva ? (
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-700">
                  Por segurança, faça login novamente com seu e-mail e senha para confirmar o saque via Pix.
                </p>
                <button
                  type="button"
                  onClick={onIrEntrar}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black cursor-pointer"
                >
                  Entrar na Minha Conta
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      Sua Chave Pix *
                    </label>
                    <input
                      type="text"
                      value={chavePix}
                      onChange={(e) => setChavePix(e.target.value)}
                      placeholder="CPF, celular, e-mail ou aleatória"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      Valor do saque (R$) *
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={valorSaque}
                      onChange={(e) => setValorSaque(e.target.value)}
                      placeholder="Ex: 20,00"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950 tabular-nums"
                    />
                  </div>
                </div>

                {erroSaque && <p className="text-sm font-bold text-red-700">{erroSaque}</p>}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    disabled={enviandoSaque || saldoLiberado < SAQUE_MINIMO_PIX}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black cursor-pointer disabled:opacity-50"
                  >
                    {enviandoSaque ? 'Solicitando...' : 'Confirmar Saque via Pix'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAbrirFormPix(false);
                      setErroSaque('');
                    }}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {/* Aviso quando o usuário ainda não tem saldo liberado */}
        {saldoTotal <= 0 && (
          <section
            aria-label="Sem saldo ainda"
            className="rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50 border-2 border-emerald-600 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-lg sm:text-xl font-black text-slate-950 leading-snug">
                Você ainda não tem saldo liberado. Indique um amigo para ganhar 200 pontos!
              </p>
              {contaLogada.codigoIndicacao && (
                <p className="text-sm font-bold text-emerald-800">
                  Seu código de indicação: <span className="font-black">{contaLogada.codigoIndicacao}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={clicarIndicarAgora}
              className="min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 to-amber-500 hover:from-emerald-800 hover:to-amber-600 text-white text-base sm:text-lg font-black shadow-md inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {copiouLink ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Link Copiado!</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  <span>Indicar Agora</span>
                </>
              )}
            </button>
          </section>
        )}

        {/* Extrato Completo com data, origem e valor */}
        <section
          aria-label="Extrato completo"
          className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ReceiptText className="w-6 h-6 text-emerald-700 shrink-0" />
              <div>
                <h3 className="text-xl font-black text-slate-950">Extrato Completo</h3>
                <p className="text-sm font-semibold text-slate-600">
                  Histórico com data, origem (Indicação, Views, Sorteio, Cupom) e valor
                </p>
              </div>
            </div>
          </div>

          {/* Filtro por origem */}
          <div className="flex flex-wrap gap-2">
            {(['Todas', ...ORIGENS] as const).map((origem) => {
              const ativo = filtroOrigem === origem;
              return (
                <button
                  key={origem}
                  type="button"
                  onClick={() => setFiltroOrigem(origem)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition-colors ${
                    ativo
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {origem}
                </button>
              );
            })}
          </div>

          {filtroOrigem === 'Bônus Comércio' && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs sm:text-sm font-semibold text-amber-950">
              Quem indica um comércio pelo próprio link recebe <strong>R$ 30,00 no Ouro</strong> e{' '}
              <strong>R$ 60,00 no Rubi</strong> após confirmação de pagamento no ADM. Não acumula com comissão de Representante aprovado.
            </div>
          )}

          {filtroOrigem === 'Indicação' && meusIndicados.length > 0 && (
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-base font-black text-emerald-950 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>Meus Indicados ({meusIndicados.length})</span>
                </h4>
              </div>
              <div className="divide-y divide-emerald-200/80 rounded-xl border border-emerald-200 bg-white overflow-hidden">
                {meusIndicados.map((ind) => (
                  <div
                    key={ind.id}
                    className="p-3.5 flex items-start gap-3"
                  >
                    <AvatarUsuario
                      nome={ind.nome}
                      foto={ind.foto}
                      tamanho="md"
                      className="shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm sm:text-base font-extrabold text-slate-950 leading-snug break-words">
                        {ind.nome}
                      </p>
                      <p className="text-xs font-semibold text-slate-600 tabular-nums leading-snug">
                        Cadastrado em {formatarDataExtrato(ind.dataCadastro)}
                      </p>
                      <div className="pt-0.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold leading-tight">
                          {ind.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {extratoFiltrado.length === 0 ? (
            filtroOrigem === 'Indicação' && meusIndicados.length > 0 ? null : (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center space-y-2">
              <p className="text-base font-bold text-slate-800">
                Nenhuma movimentação registrada ainda{filtroOrigem !== 'Todas' ? ` em ${filtroOrigem}` : ''}.
              </p>
              <p className="text-sm text-slate-600">
                Seus ganhos com Indicação, Views, Sorteio e Cupom aparecerão aqui automaticamente com data e valor.
              </p>
              {contaLogada.codigoIndicacao && (
                <button
                  type="button"
                  onClick={clicarIndicarAgora}
                  className="mt-1 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Compartilhar Link de Indicação</span>
                </button>
              )}
            </div>
            )
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
              {extratoFiltrado.map((mov) => {
                const { icone: IconeOrigem, badge } = estiloOrigem(mov.origem);
                const ehPontos =
                  mov.unidade === 'pontos' || (typeof mov.pontos === 'number' && mov.pontos > 0);
                const ehPositivo = mov.valor > 0;
                const ehNegativo = mov.valor < 0;
                return (
                  <div
                    key={mov.id}
                    className="p-3.5 sm:p-4 bg-white flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-xs font-black ${badge}`}
                        >
                          <IconeOrigem className="w-3.5 h-3.5" />
                          <span>{mov.origem}</span>
                        </span>
                        <span className="text-xs font-bold text-slate-500 tabular-nums">
                          {formatarDataExtrato(mov.data)}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                            mov.status === 'pendente'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {mov.status === 'pendente' ? 'Pendente' : 'Liberado'}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {mov.descricao}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-base sm:text-lg font-black tabular-nums ${
                          ehPontos
                            ? 'text-amber-700'
                            : ehPositivo
                            ? 'text-emerald-700'
                            : ehNegativo
                            ? 'text-rose-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {ehPontos
                          ? `+ ${(mov.pontos || 0).toLocaleString('pt-BR')} pts`
                          : ehPositivo
                          ? `+ ${formatarMoedaBRL(mov.valor)}`
                          : ehNegativo
                          ? `- ${formatarMoedaBRL(Math.abs(mov.valor))}`
                          : formatarMoedaBRL(0)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        </>
        )}
      </div>
    </div>
  );
};
