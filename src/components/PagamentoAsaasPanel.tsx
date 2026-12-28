import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Gem,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { PRECOS_PLANOS_ASAAS, type PedidoPlano } from '../types';

export interface PagamentoAsaasPanelProps {
  planoInicial?: 'ouro' | 'rubi';
  permitirTrocarPlano?: boolean;
  nomeComercio: string;
  emailInicial?: string;
  whatsappInicial?: string;
  tokenUsuario?: string;
  pedidoAtual?: PedidoPlano | null;
  titulo?: string;
  subtitulo?: string;
  onPagamentoConfirmado?: () => void;
  onCobrancaCriada?: () => void;
}

interface AsaasStatusResposta {
  configurado?: boolean;
  ambiente?: 'sandbox' | 'production';
  aviso?: string;
}

interface PixCobrancaResposta {
  ok?: boolean;
  erro?: string;
  configurado?: boolean;
  pedidoId?: string;
  asaasPaymentId?: string;
  status?: string;
  valor?: number;
  valorTexto?: string;
  vencimento?: string;
  pixQrCodeBase64?: string;
  pixCopiaECola?: string;
}

interface CartaoCobrancaResposta {
  ok?: boolean;
  erro?: string;
  configurado?: boolean;
  pedidoId?: string;
  asaasPaymentId?: string;
  status?: string;
  aprovadoNaAsaas?: boolean;
  aguardandoWebhook?: boolean;
  mensagem?: string;
}

function formatarCpfCnpj(valor: string): string {
  const dig = valor.replace(/\D/g, '').slice(0, 14);
  if (dig.length <= 11) {
    return dig
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return dig
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

function formatarNumeroCartao(valor: string): string {
  return valor
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
    .trim();
}

function formatarValidadeCartao(valor: string): string {
  const dig = valor.replace(/\D/g, '').slice(0, 4);
  if (dig.length <= 2) return dig;
  return `${dig.slice(0, 2)}/${dig.slice(2)}`;
}

function formatarCep(valor: string): string {
  const dig = valor.replace(/\D/g, '').slice(0, 8);
  if (dig.length <= 5) return dig;
  return `${dig.slice(0, 5)}-${dig.slice(5)}`;
}

function formatarDataBr(iso?: string): string {
  if (!iso) return '';
  const data = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString('pt-BR');
}

export const PagamentoAsaasPanel: React.FC<PagamentoAsaasPanelProps> = ({
  planoInicial = 'ouro',
  permitirTrocarPlano = false,
  nomeComercio,
  emailInicial = '',
  whatsappInicial = '',
  tokenUsuario = '',
  pedidoAtual,
  titulo,
  subtitulo,
  onPagamentoConfirmado,
  onCobrancaCriada,
}) => {
  const [plano, setPlano] = useState<'ouro' | 'rubi'>(planoInicial);
  const [forma, setForma] = useState<'pix' | 'cartao'>('pix');

  const [verificandoConfig, setVerificandoConfig] = useState(true);
  const [asaasConfigurado, setAsaasConfigurado] = useState(true);
  const [asaasAmbiente, setAsaasAmbiente] = useState<'sandbox' | 'production'>('sandbox');
  const [avisoConfig, setAvisoConfig] = useState('');

  const [cpfCnpj, setCpfCnpj] = useState('');
  const [email, setEmail] = useState(emailInicial);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagemStatus, setMensagemStatus] = useState('');
  const [verificandoPagamento, setVerificandoPagamento] = useState(false);

  // Estado Pix (pré-carrega se já houver cobrança Pix ativa no pedido)
  const [pixQrCodeBase64, setPixQrCodeBase64] = useState<string>(
    pedidoAtual?.pixQrCode || ''
  );
  const [pixCopiaECola, setPixCopiaECola] = useState<string>(
    pedidoAtual?.pixCopiaECola || ''
  );
  const [pixVencimento, setPixVencimento] = useState<string>(
    pedidoAtual?.cobrancaVencimentoEm || ''
  );
  const [pixAsaasId, setPixAsaasId] = useState<string>(
    pedidoAtual?.asaasPaymentId || ''
  );
  const [pixCopiado, setPixCopiado] = useState(false);

  // Estado Cartão (NUNCA salvo em localStorage e sempre limpo após envio)
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCcv, setCardCcv] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [cartaoEnviadoMsg, setCartaoEnviadoMsg] = useState('');

  useEffect(() => {
    setPlano(planoInicial);
  }, [planoInicial]);

  useEffect(() => {
    if (emailInicial && !email) setEmail(emailInicial);
  }, [emailInicial, email]);

  useEffect(() => {
    if (pedidoAtual?.pixQrCode && !pixQrCodeBase64) {
      setPixQrCodeBase64(pedidoAtual.pixQrCode);
    }
    if (pedidoAtual?.pixCopiaECola && !pixCopiaECola) {
      setPixCopiaECola(pedidoAtual.pixCopiaECola);
    }
    if (pedidoAtual?.cobrancaVencimentoEm && !pixVencimento) {
      setPixVencimento(pedidoAtual.cobrancaVencimentoEm);
    }
    if (pedidoAtual?.asaasPaymentId && !pixAsaasId) {
      setPixAsaasId(pedidoAtual.asaasPaymentId);
    }
  }, [
    pedidoAtual?.pixQrCode,
    pedidoAtual?.pixCopiaECola,
    pedidoAtual?.cobrancaVencimentoEm,
    pedidoAtual?.asaasPaymentId,
    pixQrCodeBase64,
    pixCopiaECola,
    pixVencimento,
    pixAsaasId,
  ]);

  useEffect(() => {
    let ativo = true;
    setVerificandoConfig(true);
    fetch('/api/asaas/status', { credentials: 'include' })
      .then(async (r) => {
        const data = (await r.json().catch(() => ({}))) as AsaasStatusResposta;
        if (!ativo) return;
        const cfg = Boolean(data.configurado);
        setAsaasConfigurado(cfg);
        if (data.ambiente) setAsaasAmbiente(data.ambiente);
        setAvisoConfig(
          cfg ? '' : data.aviso || 'Pagamento em configuração, fale com o ADM.'
        );
      })
      .catch(() => {
        if (!ativo) return;
        setAsaasConfigurado(false);
        setAvisoConfig('Pagamento em configuração, fale com o ADM.');
      })
      .finally(() => {
        if (ativo) setVerificandoConfig(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const infoPlano = PRECOS_PLANOS_ASAAS[plano];

  const montarHeaders = (): Record<string, string> => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (tokenUsuario) h.Authorization = `Bearer ${tokenUsuario}`;
    return h;
  };

  const gerarCobrancaPix = async (e: React.FormEvent) => {
    e.preventDefault();
    const cpfDig = cpfCnpj.replace(/\D/g, '');
    if (cpfDig.length !== 11 && cpfDig.length !== 14) {
      setErro('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
      return;
    }
    setEnviando(true);
    setErro('');
    setMensagemStatus('');
    try {
      const resp = await fetch('/api/asaas/cobranca', {
        method: 'POST',
        credentials: 'include',
        headers: montarHeaders(),
        body: JSON.stringify({
          plano,
          formaPagamento: 'pix',
          cpfCnpj: cpfDig,
          nomeComercio,
          email: email.trim(),
          whatsapp: whatsappInicial,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as PixCobrancaResposta;
      if (!resp.ok || !data.ok) {
        if (data.configurado === false) {
          setAsaasConfigurado(false);
          setAvisoConfig(data.erro || 'Pagamento em configuração, fale com o ADM.');
        }
        setErro(
          data.erro ||
            'Não foi possível gerar o Pix agora. Tente novamente em instantes.'
        );
        return;
      }
      setPixQrCodeBase64(data.pixQrCodeBase64 || '');
      setPixCopiaECola(data.pixCopiaECola || '');
      setPixVencimento(data.vencimento || '');
      setPixAsaasId(data.asaasPaymentId || '');
      setMensagemStatus(
        'Pix gerado! Após pagar, a confirmação automática libera seu plano em instantes.'
      );
      onCobrancaCriada?.();
    } catch {
      setErro('Erro de conexão ao gerar o Pix. Verifique sua internet e tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  const limparDadosCartao = () => {
    setCardNumber('');
    setCardExpiry('');
    setCardCcv('');
  };

  const enviarPagamentoCartao = async (e: React.FormEvent) => {
    e.preventDefault();
    const cpfDig = cpfCnpj.replace(/\D/g, '');
    if (cpfDig.length !== 11 && cpfDig.length !== 14) {
      setErro('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
      return;
    }
    if (!holderName.trim()) {
      setErro('Informe o nome exatamente como está no cartão.');
      return;
    }
    const numDig = cardNumber.replace(/\D/g, '');
    if (numDig.length < 13 || numDig.length > 19) {
      setErro('Confira o número do cartão digitado.');
      return;
    }
    const valDig = cardExpiry.replace(/\D/g, '');
    if (valDig.length !== 4) {
      setErro('Informe a validade do cartão no formato MM/AA.');
      return;
    }
    const expiryMonth = valDig.slice(0, 2);
    const expiryYear = `20${valDig.slice(2, 4)}`;
    const ccvDig = cardCcv.replace(/\D/g, '');
    if (ccvDig.length < 3 || ccvDig.length > 4) {
      setErro('Informe o código de segurança (CVV) com 3 ou 4 dígitos.');
      return;
    }
    const cepDig = postalCode.replace(/\D/g, '');
    if (cepDig.length !== 8) {
      setErro('Informe um CEP válido com 8 dígitos.');
      return;
    }
    if (!addressNumber.trim()) {
      setErro('Informe o número do endereço da fatura.');
      return;
    }

    setEnviando(true);
    setErro('');
    setCartaoEnviadoMsg('');
    setMensagemStatus('');
    try {
      const resp = await fetch('/api/asaas/cobranca', {
        method: 'POST',
        credentials: 'include',
        headers: montarHeaders(),
        body: JSON.stringify({
          plano,
          formaPagamento: 'cartao',
          cpfCnpj: cpfDig,
          nomeComercio,
          email: email.trim(),
          whatsapp: whatsappInicial,
          cartao: {
            holderName: holderName.trim(),
            number: numDig,
            expiryMonth,
            expiryYear,
            ccv: ccvDig,
            cpfCnpj: cpfDig,
            email: email.trim(),
            phone: whatsappInicial,
            postalCode: cepDig,
            addressNumber: addressNumber.trim(),
          },
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as CartaoCobrancaResposta;
      limparDadosCartao();
      if (!resp.ok || !data.ok) {
        if (data.configurado === false) {
          setAsaasConfigurado(false);
          setAvisoConfig(data.erro || 'Pagamento em configuração, fale com o ADM.');
        }
        setErro(
          data.erro ||
            'Cartão recusado, tente outro cartão ou pague no Pix.'
        );
        return;
      }
      setCartaoEnviadoMsg(
        data.mensagem ||
          'Cobrança enviada para a Asaas! Seu plano será liberado automaticamente assim que a confirmação chegar.'
      );
      onCobrancaCriada?.();
    } catch {
      limparDadosCartao();
      setErro('Erro de conexão ao processar o cartão. Tente novamente ou pague no Pix.');
    } finally {
      setEnviando(false);
    }
  };

  const verificarConfirmacao = async () => {
    setVerificandoPagamento(true);
    setErro('');
    setMensagemStatus('');
    try {
      const resp = await fetch('/api/planos/meu', {
        credentials: 'include',
        headers: montarHeaders(),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        planoAtivo?: string | null;
        statusCicloComercio?: string;
        dataVencimento?: string | null;
      };
      if (resp.ok && data.planoAtivo && data.statusCicloComercio === 'pago_ativo') {
        const dt = data.dataVencimento ? formatarDataBr(data.dataVencimento) : '';
        setMensagemStatus(
          dt
            ? `Pagamento confirmado! Plano ativo até ${dt}.`
            : 'Pagamento confirmado! Seu plano já está ativo.'
        );
        onPagamentoConfirmado?.();
      } else {
        setMensagemStatus(
          'Ainda aguardando a confirmação automática da Asaas. Assim que o pagamento cair, seu plano será liberado sozinho.'
        );
      }
    } catch {
      setErro('Não foi possível consultar o status agora. Tente novamente.');
    } finally {
      setVerificandoPagamento(false);
    }
  };

  const copiarCodigoPix = async () => {
    if (!pixCopiaECola) return;
    try {
      await navigator.clipboard.writeText(pixCopiaECola);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 2500);
    } catch {
      setErro('Não foi possível copiar automaticamente. Selecione o código e copie.');
    }
  };

  if (verificandoConfig) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-2.5 text-sm font-bold text-slate-700">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />
        <span>Verificando formas de pagamento...</span>
      </div>
    );
  }

  if (!asaasConfigurado) {
    return (
      <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 sm:p-5 space-y-2">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-black text-slate-950">
              {avisoConfig || 'Pagamento em configuração, fale com o ADM.'}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-800">
              Seu cadastro está salvo normalmente. Assim que o pagamento automático estiver liberado ou confirmado pelo ADM, seus recursos serão ativados.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const qrDataUrl = pixQrCodeBase64
    ? pixQrCodeBase64.startsWith('data:')
      ? pixQrCodeBase64
      : `data:image/png;base64,${pixQrCodeBase64}`
    : '';

  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{titulo || `Pagamento seguro · ${infoPlano.nome}`}</span>
          </h3>
          <p className="text-xs sm:text-sm font-medium text-slate-700">
            {subtitulo ||
              `Validade de ${infoPlano.mesesValidade} meses · Liberação automática após confirmação da Asaas.`}
          </p>
        </div>
        {asaasAmbiente === 'sandbox' && (
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-[11px] font-black uppercase text-amber-900">
            Ambiente de testes
          </span>
        )}
      </div>

      {permitirTrocarPlano && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPlano('ouro');
              setErro('');
              setCartaoEnviadoMsg('');
            }}
            className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
              plano === 'ouro'
                ? 'border-amber-500 bg-amber-50 text-slate-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Crown className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-black leading-tight">Plano Ouro · 6 meses</p>
              <p className="text-xs font-bold text-slate-700">
                R$ 299,40 Pix · 6x R$ 49,90
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlano('rubi');
              setErro('');
              setCartaoEnviadoMsg('');
            }}
            className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
              plano === 'rubi'
                ? 'border-rose-600 bg-rose-50 text-slate-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Gem className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="text-sm font-black leading-tight">Plano Rubi · 12 meses</p>
              <p className="text-xs font-bold text-slate-700">
                R$ 598,80 Pix · 12x R$ 49,90
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Seleção Pix vs Cartão */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setForma('pix');
            setErro('');
            setMensagemStatus('');
          }}
          className={`min-h-[50px] px-4 py-2.5 rounded-xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
            forma === 'pix'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-emerald-50 border-2 border-emerald-600 text-emerald-950 hover:bg-emerald-100'
          }`}
        >
          <QrCode className="w-4 h-4 shrink-0" />
          <span>Pix ({infoPlano.textoPix})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setForma('cartao');
            setErro('');
            setMensagemStatus('');
          }}
          className={`min-h-[50px] px-4 py-2.5 rounded-xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
            forma === 'cartao'
              ? 'bg-slate-900 text-amber-300 shadow-sm'
              : 'bg-slate-100 border-2 border-slate-400 text-slate-950 hover:bg-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4 shrink-0" />
          <span>Cartão ({infoPlano.textoCartao})</span>
        </button>
      </div>

      {forma === 'pix' ? (
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3.5">
          {qrDataUrl || pixCopiaECola ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-black text-emerald-950">
                  Pix pronto para pagar · {infoPlano.textoPix}
                </p>
                {pixVencimento && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-lg">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    Válido até {formatarDataBr(pixVencimento)}
                  </span>
                )}
              </div>

              {qrDataUrl && (
                <div className="flex justify-center">
                  <div className="bg-white p-3 rounded-2xl border-2 border-emerald-300 shadow-xs">
                    <img
                      src={qrDataUrl}
                      alt={`QR Code Pix ${infoPlano.nome}`}
                      className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                    />
                  </div>
                </div>
              )}

              {pixCopiaECola && (
                <div className="space-y-1.5">
                  <p className="text-xs font-black text-emerald-950">
                    Código Pix Copia e Cola:
                  </p>
                  <p className="text-xs font-mono bg-white p-2.5 rounded-xl border border-emerald-300 break-all text-slate-800 select-all">
                    {pixCopiaECola}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void copiarCodigoPix()}
                  className="min-h-[46px] px-4 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-700 text-emerald-950 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {pixCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{pixCopiado ? 'Código Copiado!' : 'Copiar código Pix'}</span>
                </button>
                <button
                  type="button"
                  disabled={verificandoPagamento}
                  onClick={() => void verificarConfirmacao()}
                  className="min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {verificandoPagamento ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span>
                    {verificandoPagamento ? 'Verificando...' : 'Já paguei, verificar'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPixQrCodeBase64('');
                  setPixCopiaECola('');
                  setPixVencimento('');
                  setPixAsaasId('');
                }}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Gerar nova cobrança Pix
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void gerarCobrancaPix(e)} className="space-y-3">
              <p className="text-xs sm:text-sm font-bold text-emerald-950">
                Pague {infoPlano.textoPix} no Pix à vista. O QR Code e o código copia e cola são gerados pela Asaas.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    CPF ou CNPJ do pagador *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatarCpfCnpj(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    E-mail (opcional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={enviando}
                className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {enviando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gerando QR Code Pix...</span>
                  </>
                ) : (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>Gerar Pix de {infoPlano.textoPix}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3.5">
          {cartaoEnviadoMsg ? (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50 border-2 border-emerald-400 p-3.5 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-bold text-emerald-950">
                  {cartaoEnviadoMsg}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={verificandoPagamento}
                  onClick={() => void verificarConfirmacao()}
                  className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {verificandoPagamento ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span>Verificar liberação do plano</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCartaoEnviadoMsg('')}
                  className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Usar outro cartão
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void enviarPagamentoCartao(e)} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-black text-slate-950">
                  Parcelamento fixo: {infoPlano.textoCartao}
                </p>
                <span className="text-[11px] font-bold text-slate-600">
                  Dados enviados direto para a Asaas (não salvamos seu cartão)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    Nome impresso no cartão *
                  </label>
                  <input
                    type="text"
                    autoComplete="cc-name"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder="NOME COMO NO CARTÃO"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950 uppercase"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    Número do cartão *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatarNumeroCartao(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    Validade (MM/AA) *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatarValidadeCartao(e.target.value))}
                    placeholder="MM/AA"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    CVV *
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    value={cardCcv}
                    onChange={(e) => setCardCcv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="123"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    CPF ou CNPJ do titular *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatarCpfCnpj(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    E-mail do titular *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    CEP da fatura *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={postalCode}
                    onChange={(e) => setPostalCode(formatarCep(e.target.value))}
                    placeholder="13330-000"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    Número do endereço *
                  </label>
                  <input
                    type="text"
                    value={addressNumber}
                    onChange={(e) => setAddressNumber(e.target.value.slice(0, 20))}
                    placeholder="123"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-950"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {enviando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processando pagamento...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Pagar {infoPlano.textoCartao}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {erro && (
        <div className="rounded-xl bg-red-50 border border-red-300 p-3 flex items-start gap-2 text-xs sm:text-sm font-bold text-red-900">
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>{erro}</span>
        </div>
      )}

      {mensagemStatus && (
        <div className="rounded-xl bg-sky-50 border border-sky-300 p-3 text-xs sm:text-sm font-bold text-sky-950">
          {mensagemStatus}
        </div>
      )}
    </div>
  );
};
