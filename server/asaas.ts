import crypto from 'crypto';

export type AsaasAmbiente = 'sandbox' | 'production';

export interface WebhookDiagnostico {
  configurado: boolean;
  ativo: boolean;
  url: string;
  interrompido?: boolean;
  ultimaConfirmacao: {
    dataHoraFormatada?: string;
    iso?: string;
    evento?: string;
    comercioNome?: string;
    pedidoId?: string;
  } | null;
  ultimoResultadoConfiguracao?: {
    sucesso: boolean;
    mensagem: string;
    dataHoraFormatada: string;
  } | null;
}

export interface AsaasConfigStatus {
  configurado: boolean;
  ambiente: AsaasAmbiente;
  ambienteBruto: string;
  urlApi: string;
  tipoChave: 'prod' | 'hmlg' | 'nao_informada';
  webhookConfigurado: boolean;
  avisoInconsistencia?: string;
  webhookDiagnostico?: WebhookDiagnostico;
}

export interface AsaasClienteInput {
  nome: string;
  cpfCnpj: string;
  email?: string;
  telefone?: string;
  externalReference?: string;
}

export interface AsaasCobrancaPixResultado {
  id: string;
  customerId: string;
  status: string;
  valor: number;
  vencimento: string;
  pixQrCodeBase64: string;
  pixCopiaECola: string;
  invoiceUrl?: string;
}

export interface AsaasCartaoInput {
  holderName: string;
  number: string;
  expiryMonth: string;
  expiryYear: string;
  ccv: string;
  cpfCnpj: string;
  email: string;
  phone: string;
  postalCode: string;
  addressNumber: string;
  remoteIp?: string;
}

export interface AsaasCobrancaCartaoResultado {
  id: string;
  customerId: string;
  status: string;
  valor: number;
  parcelas: number;
  valorParcela: number;
  vencimento: string;
  invoiceUrl?: string;
  aprovadoImediatamente: boolean;
}

const URL_BASE_SANDBOX = 'https://api-sandbox.asaas.com/v3';
const URL_BASE_PRODUCAO = 'https://api.asaas.com/v3';

export function obterAmbienteAsaas(): AsaasAmbiente {
  const envRaw = String(process.env.ASAAS_ENV || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim()
    .toLowerCase();
  return envRaw === 'production' || envRaw === 'prod' || envRaw === 'producao'
    ? 'production'
    : 'sandbox';
}

function obterChaveAsaas(): string {
  return String(process.env.ASAAS_API_KEY || '').trim().replace(/^["']|["']$/g, '').trim();
}

function obterTokenWebhookAsaas(): string {
  return String(process.env.ASAAS_WEBHOOK_TOKEN || '').trim().replace(/^["']|["']$/g, '').trim();
}

export function obterStatusConfigAsaas(): AsaasConfigStatus {
  const envDefinido = typeof process.env.ASAAS_ENV === 'string' && process.env.ASAAS_ENV.trim().length > 0;
  const ambienteBruto = envDefinido
    ? String(process.env.ASAAS_ENV).trim().replace(/^["']|["']$/g, '').trim()
    : 'não definido (sandbox)';
  const ambiente = obterAmbienteAsaas();
  const apiKey = obterChaveAsaas();
  const urlApi = ambiente === 'production' ? URL_BASE_PRODUCAO : URL_BASE_SANDBOX;

  let tipoChave: 'prod' | 'hmlg' | 'nao_informada' = 'nao_informada';
  if (apiKey) {
    const low = apiKey.toLowerCase();
    if (low.includes('hmlg') || low.includes('sandbox') || low.includes('test') || low.includes('teste')) {
      tipoChave = 'hmlg';
    } else {
      const semPrefixo = apiKey.replace(/^\$aact_/, '');
      try {
        const dec = Buffer.from(semPrefixo, 'base64').toString('utf8').toLowerCase();
        if (dec.includes('hmlg') || dec.includes('sandbox') || dec.includes('test')) {
          tipoChave = 'hmlg';
        } else {
          tipoChave = 'prod';
        }
      } catch {
        tipoChave = 'prod';
      }
    }
  }

  let avisoInconsistencia: string | undefined = undefined;
  if (apiKey) {
    if (ambiente === 'production' && tipoChave === 'hmlg') {
      avisoInconsistencia = 'Chave de teste com ambiente de produção, troque a chave.';
    } else if (ambiente === 'sandbox' && tipoChave === 'prod') {
      avisoInconsistencia = 'Chave de produção com ambiente de teste (sandbox), troque a chave.';
    }
  }

  return {
    configurado: Boolean(apiKey),
    ambiente,
    ambienteBruto,
    urlApi,
    tipoChave,
    webhookConfigurado: Boolean(obterTokenWebhookAsaas()),
    avisoInconsistencia,
    webhookDiagnostico: obterDiagnosticoWebhook(),
  };
}

export function asaasEstaConfigurado(): boolean {
  return Boolean(obterChaveAsaas());
}

export function validarTokenWebhookAsaas(tokenRecebido: string | undefined | null): boolean {
  const esperado = obterTokenWebhookAsaas();
  const recebido = String(tokenRecebido || '').trim();
  if (!esperado || !recebido) return false;
  const hashEsperado = crypto.createHash('sha256').update(esperado).digest();
  const hashRecebido = crypto.createHash('sha256').update(recebido).digest();
  return crypto.timingSafeEqual(hashEsperado, hashRecebido);
}

function obterUrlBaseAsaas(): string {
  return obterAmbienteAsaas() === 'production' ? URL_BASE_PRODUCAO : URL_BASE_SANDBOX;
}

export function limparDigitos(valor?: string | null): string {
  return String(valor || '').replace(/\D/g, '');
}

export function validarCpfOuCnpjBasico(valor?: string | null): boolean {
  const d = limparDigitos(valor);
  if (d.length !== 11 && d.length !== 14) return false;
  if (/^(\d)\1+$/.test(d)) return false;
  return true;
}

export function validarNumeroCartaoLuhn(valor?: string | null): boolean {
  const d = limparDigitos(valor);
  if (d.length < 13 || d.length > 19) return false;
  let soma = 0;
  let dobrar = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (dobrar) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    soma += n;
    dobrar = !dobrar;
  }
  return soma % 10 === 0;
}

function dataVencimentoAsaas(diasAFrente = 2): string {
  const dt = new Date(Date.now() + diasAFrente * 24 * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
  return parts;
}

export function traduzirErroAsaas(
  statusHttp: number,
  body: unknown
): string {
  if (!asaasEstaConfigurado()) {
    return 'Pagamento em configuração, fale com o ADM.';
  }
  if (statusHttp === 401 || statusHttp === 403) {
    return 'Pagamento em configuração, fale com o ADM.';
  }

  let descricaoBruta = '';
  if (body && typeof body === 'object') {
    const b = body as {
      errors?: Array<{ code?: string; description?: string }>;
      message?: string;
    };
    if (Array.isArray(b.errors) && b.errors.length > 0) {
      descricaoBruta = b.errors
        .map((e) => `${e.code || ''} ${e.description || ''}`)
        .join(' | ');
    } else if (typeof b.message === 'string') {
      descricaoBruta = b.message;
    }
  } else if (typeof body === 'string') {
    descricaoBruta = body;
  }

  const lower = descricaoBruta.toLowerCase();

  if (
    /refused|recusad|declined|denied|not authorized|nao autorizad|não autorizad|insufficient|saldo insuficiente|limite/.test(
      lower
    )
  ) {
    return 'Cartão recusado, tente outro cartão ou pague no Pix.';
  }
  if (/invalid.*card|card.*invalid|cartao.*invalido|cartão.*inválido|numero do cartao/.test(lower)) {
    return 'Número do cartão inválido. Confira os dígitos e tente novamente.';
  }
  if (/expir|validade|ccv|cvv|security code|codigo de seguranca/.test(lower)) {
    return 'Validade ou CVV do cartão inválidos. Confira o verso do cartão.';
  }
  if (/cpf|cnpj/.test(lower)) {
    return 'CPF ou CNPJ inválido. Confira os números digitados.';
  }
  if (/postal|cep/.test(lower)) {
    return 'CEP inválido. Informe os 8 números do CEP do titular do cartão.';
  }
  if (/email/.test(lower)) {
    return 'E-mail inválido. Confira seu e-mail antes de pagar.';
  }
  if (/phone|telefone|celular/.test(lower)) {
    return 'Telefone inválido. Informe DDD e número do WhatsApp.';
  }
  if (/installment|parcela/.test(lower)) {
    return 'Não foi possível parcelar neste cartão. Tente outro cartão ou pague no Pix.';
  }
  if (/pix/.test(lower) && /chave|key|config|enable/.test(lower)) {
    return 'Pix em configuração na conta Asaas. Tente novamente em instantes ou fale com o ADM.';
  }
  if (statusHttp >= 500) {
    return 'O sistema de pagamento está instável agora. Tente novamente em alguns minutos ou fale com o ADM.';
  }
  if (descricaoBruta.trim()) {
    const limpa = descricaoBruta
      .replace(/^[a-z0-9_]+\s+/i, '')
      .replace(/\s*\|\s*/g, '. ')
      .trim()
      .slice(0, 180);
    if (limpa && !/api[_-]?key|token|bearer|secret|stack/i.test(limpa)) {
      return limpa;
    }
  }
  return 'Não foi possível processar o pagamento agora. Tente outro cartão ou pague no Pix.';
}

async function requisitarAsaas<T>(
  caminho: string,
  opcoes: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: Record<string, unknown> } = {}
): Promise<{ ok: true; data: T } | { ok: false; status: number; erro: string; json?: unknown }> {
  const apiKey = obterChaveAsaas();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      erro: 'Pagamento em configuração, fale com o ADM.',
    };
  }
  const url = `${obterUrlBaseAsaas()}${caminho.startsWith('/') ? caminho : `/${caminho}`}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const resp = await fetch(url, {
      method: opcoes.method || 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        access_token: apiKey,
        'User-Agent': 'IndaiaNewsPortal/1.0',
      },
      ...(opcoes.body ? { body: JSON.stringify(opcoes.body) } : {}),
      signal: controller.signal,
    });
    const text = await resp.text();
    let json: unknown = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        json = text;
      }
    }
    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        erro: traduzirErroAsaas(resp.status, json),
        json,
      };
    }
    return { ok: true, data: json as T };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('abort')) {
      return {
        ok: false,
        status: 504,
        erro: 'O pagamento demorou para responder. Verifique sua internet e tente novamente.',
      };
    }
    return {
      ok: false,
      status: 502,
      erro: 'Não foi possível conectar ao pagamento agora. Tente novamente em instantes.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function criarOuBuscarClienteAsaas(
  input: AsaasClienteInput
): Promise<{ ok: true; customerId: string } | { ok: false; status: number; erro: string }> {
  const cpfCnpj = limparDigitos(input.cpfCnpj);
  if (!validarCpfOuCnpjBasico(cpfCnpj)) {
    return {
      ok: false,
      status: 400,
      erro: 'CPF ou CNPJ inválido. Confira os números digitados.',
    };
  }

  const busca = await requisitarAsaas<{ data?: Array<{ id?: string }> }>(
    `/customers?cpfCnpj=${encodeURIComponent(cpfCnpj)}`
  );
  if (busca.ok && Array.isArray(busca.data?.data) && busca.data.data[0]?.id) {
    return { ok: true, customerId: String(busca.data.data[0].id) };
  }

  const telDigits = limparDigitos(input.telefone);
  const mobilePhone = telDigits.startsWith('55') && telDigits.length > 11
    ? telDigits.slice(2)
    : telDigits;

  const criado = await requisitarAsaas<{ id?: string }>('/customers', {
    method: 'POST',
    body: {
      name: input.nome.trim().slice(0, 120) || 'Comércio Indaiatuba',
      cpfCnpj,
      ...(input.email ? { email: input.email.trim().slice(0, 120) } : {}),
      ...(mobilePhone.length >= 10 ? { mobilePhone } : {}),
      ...(input.externalReference ? { externalReference: input.externalReference } : {}),
      notificationDisabled: true,
    },
  });
  if (!criado.ok || !criado.data?.id) {
    return criado.ok
      ? { ok: false, status: 502, erro: 'Não foi possível cadastrar o pagador na Asaas.' }
      : criado;
  }
  return { ok: true, customerId: String(criado.data.id) };
}

export async function criarCobrancaPixAsaas(params: {
  customerId: string;
  valor: number;
  descricao: string;
  externalReference: string;
  diasVencimento?: number;
}): Promise<{ ok: true; data: AsaasCobrancaPixResultado } | { ok: false; status: number; erro: string }> {
  const vencimento = dataVencimentoAsaas(params.diasVencimento ?? 2);
  const criado = await requisitarAsaas<{
    id?: string;
    status?: string;
    value?: number;
    dueDate?: string;
    invoiceUrl?: string;
  }>('/payments', {
    method: 'POST',
    body: {
      customer: params.customerId,
      billingType: 'PIX',
      value: Number(params.valor.toFixed(2)),
      dueDate: vencimento,
      description: params.descricao.slice(0, 500),
      externalReference: params.externalReference,
    },
  });
  if (!criado.ok || !criado.data?.id) {
    return criado.ok
      ? { ok: false, status: 502, erro: 'Não foi possível gerar a cobrança Pix.' }
      : criado;
  }
  const paymentId = String(criado.data.id);
  const qr = await requisitarAsaas<{
    encodedImage?: string;
    payload?: string;
    expirationDate?: string;
  }>(`/payments/${encodeURIComponent(paymentId)}/pixQrCode`);
  if (!qr.ok || !qr.data?.payload) {
    return qr.ok
      ? { ok: false, status: 502, erro: 'Não foi possível gerar o QR Code Pix agora.' }
      : qr;
  }

  return {
    ok: true,
    data: {
      id: paymentId,
      customerId: params.customerId,
      status: String(criado.data.status || 'PENDING'),
      valor: Number(criado.data.value ?? params.valor),
      vencimento: String(qr.data.expirationDate || criado.data.dueDate || vencimento),
      pixQrCodeBase64: String(qr.data.encodedImage || ''),
      pixCopiaECola: String(qr.data.payload || ''),
      invoiceUrl: criado.data.invoiceUrl ? String(criado.data.invoiceUrl) : undefined,
    },
  };
}

export async function criarCobrancaCartaoAsaas(params: {
  customerId: string;
  valorTotal: number;
  parcelas: number;
  valorParcela: number;
  descricao: string;
  externalReference: string;
  cartao: AsaasCartaoInput;
}): Promise<{ ok: true; data: AsaasCobrancaCartaoResultado } | { ok: false; status: number; erro: string }> {
  const numLimpo = limparDigitos(params.cartao.number);
  const mesLimpo = limparDigitos(params.cartao.expiryMonth).padStart(2, '0');
  let anoLimpo = limparDigitos(params.cartao.expiryYear);
  if (anoLimpo.length === 2) anoLimpo = `20${anoLimpo}`;
  const ccvLimpo = limparDigitos(params.cartao.ccv);
  const cpfCnpj = limparDigitos(params.cartao.cpfCnpj);
  const cepLimpo = limparDigitos(params.cartao.postalCode);
  const telLimpo = limparDigitos(params.cartao.phone);
  const telFinal = telLimpo.startsWith('55') && telLimpo.length > 11 ? telLimpo.slice(2) : telLimpo;

  if (!validarNumeroCartaoLuhn(numLimpo)) {
    return { ok: false, status: 400, erro: 'Número do cartão inválido. Confira os dígitos e tente novamente.' };
  }
  const mesNum = Number(mesLimpo);
  if (!Number.isFinite(mesNum) || mesNum < 1 || mesNum > 12 || anoLimpo.length !== 4) {
    return { ok: false, status: 400, erro: 'Validade do cartão inválida. Use o formato MM/AA.' };
  }
  if (ccvLimpo.length < 3 || ccvLimpo.length > 4) {
    return { ok: false, status: 400, erro: 'CVV inválido. Confira os 3 ou 4 números no verso do cartão.' };
  }
  if (!validarCpfOuCnpjBasico(cpfCnpj)) {
    return { ok: false, status: 400, erro: 'CPF ou CNPJ inválido. Confira os números digitados.' };
  }
  if (cepLimpo.length !== 8) {
    return { ok: false, status: 400, erro: 'CEP inválido. Informe os 8 números do CEP.' };
  }

  const vencimento = dataVencimentoAsaas(0);
  const criado = await requisitarAsaas<{
    id?: string;
    status?: string;
    value?: number;
    dueDate?: string;
    invoiceUrl?: string;
  }>('/payments', {
    method: 'POST',
    body: {
      customer: params.customerId,
      billingType: 'CREDIT_CARD',
      value: Number(params.valorTotal.toFixed(2)),
      installmentCount: params.parcelas,
      installmentValue: Number(params.valorParcela.toFixed(2)),
      dueDate: vencimento,
      description: params.descricao.slice(0, 500),
      externalReference: params.externalReference,
      creditCard: {
        holderName: params.cartao.holderName.trim().slice(0, 120),
        number: numLimpo,
        expiryMonth: mesLimpo,
        expiryYear: anoLimpo,
        ccv: ccvLimpo,
      },
      creditCardHolderInfo: {
        name: params.cartao.holderName.trim().slice(0, 120),
        email: params.cartao.email.trim().slice(0, 120),
        cpfCnpj,
        postalCode: cepLimpo,
        addressNumber: params.cartao.addressNumber.trim().slice(0, 20) || 'S/N',
        phone: telFinal || '19999999999',
        mobilePhone: telFinal || '19999999999',
      },
      ...(params.cartao.remoteIp ? { remoteIp: params.cartao.remoteIp } : {}),
    },
  });

  if (!criado.ok || !criado.data?.id) {
    return criado.ok
      ? { ok: false, status: 400, erro: 'Cartão recusado, tente outro cartão ou pague no Pix.' }
      : criado;
  }

  const st = String(criado.data.status || 'PENDING').toUpperCase();
  const aprovadoImediatamente = st === 'CONFIRMED' || st === 'RECEIVED';

  return {
    ok: true,
    data: {
      id: String(criado.data.id),
      customerId: params.customerId,
      status: st,
      valor: Number(criado.data.value ?? params.valorTotal),
      parcelas: params.parcelas,
      valorParcela: params.valorParcela,
      vencimento: String(criado.data.dueDate || vencimento),
      invoiceUrl: criado.data.invoiceUrl ? String(criado.data.invoiceUrl) : undefined,
      aprovadoImediatamente,
    },
  };
}

export const URL_WEBHOOK_OFICIAL = 'https://portal-indaiatuba.onrender.com/api/asaas/webhook';

export const EVENTOS_WEBHOOK_PLANOS = [
  'PAYMENT_CONFIRMED',
  'PAYMENT_RECEIVED',
  'PAYMENT_OVERDUE',
  'PAYMENT_REFUNDED',
  'PAYMENT_PARTIALLY_REFUNDED',
  'PAYMENT_CREDIT_CARD_CAPTURE_REFUSED',
  'PAYMENT_APPROVED_BY_RISK_ANALYSIS',
  'PAYMENT_REPROVED_BY_RISK_ANALYSIS',
  'PAYMENT_UPDATED',
  'PAYMENT_RESTORED',
  'PAYMENT_DELETED',
  'PAYMENT_CHARGEBACK_REQUESTED',
];

export function formatarDataHoraSP(data?: Date | string | null): string {
  if (!data) return '';
  const d = typeof data === 'string' ? new Date(data) : data;
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d).replace(',', ' às');
  } catch {
    return d.toLocaleString('pt-BR');
  }
}

interface UltimaConfirmacaoWebhookInfo {
  dataHoraFormatada: string;
  iso: string;
  evento: string;
  pedidoId?: string;
  comercioNome?: string;
}

let ultimaConfirmacaoWebhookMemoria: UltimaConfirmacaoWebhookInfo | null = null;

let ultimoResultadoConfiguracaoMemoria: {
  sucesso: boolean;
  mensagem: string;
  dataHoraFormatada: string;
} | null = null;

let webhookStatusAsaasConhecido: {
  consultado: boolean;
  configurado: boolean;
  ativo: boolean;
  url: string;
  interrompido?: boolean;
} | null = null;

export function registrarConfirmacaoWebhookRecebida(info: {
  evento: string;
  pedidoId?: string;
  comercioNome?: string;
  dataIso?: string;
}): void {
  const iso = info.dataIso || new Date().toISOString();
  ultimaConfirmacaoWebhookMemoria = {
    dataHoraFormatada: formatarDataHoraSP(new Date(iso)),
    iso,
    evento: info.evento,
    pedidoId: info.pedidoId,
    comercioNome: info.comercioNome,
  };
}

export function obterUltimaConfirmacaoWebhook(): UltimaConfirmacaoWebhookInfo | null {
  return ultimaConfirmacaoWebhookMemoria;
}

export function extrairErroExatoAsaas(statusHttp: number, body: unknown): string {
  if (body && typeof body === 'object') {
    const b = body as {
      errors?: Array<{ code?: string; description?: string }>;
      message?: string;
      error?: string;
    };
    if (Array.isArray(b.errors) && b.errors.length > 0) {
      const msgs = b.errors
        .map((e) => e.description || e.code)
        .filter(Boolean)
        .join('. ');
      if (msgs) return msgs;
    }
    if (typeof b.message === 'string' && b.message.trim()) {
      return b.message.trim();
    }
    if (typeof b.error === 'string' && b.error.trim()) {
      return b.error.trim();
    }
  }
  if (typeof body === 'string' && body.trim() && !body.includes('<html')) {
    return body.trim().slice(0, 250);
  }
  if (statusHttp === 401) {
    return 'Chave de API Asaas não autorizada ou inválida (HTTP 401).';
  }
  if (statusHttp === 403) {
    return 'Acesso negado pela Asaas para gerenciar webhooks nesta conta (HTTP 403).';
  }
  if (statusHttp === 404) {
    return 'Endpoint de webhook não encontrado na API da Asaas (HTTP 404).';
  }
  return `Erro HTTP ${statusHttp} retornado pela Asaas ao configurar o webhook.`;
}

export function obterDiagnosticoWebhook(fallbackUltimaConfirmacao?: string | null): WebhookDiagnostico {
  const token = obterTokenWebhookAsaas();
  const temChave = asaasEstaConfigurado();

  const configurado = webhookStatusAsaasConhecido?.configurado ?? Boolean(temChave && token);
  const ativo = webhookStatusAsaasConhecido?.ativo ?? Boolean(configurado && !webhookStatusAsaasConhecido?.interrompido);

  let ultimaConfirmacao: WebhookDiagnostico['ultimaConfirmacao'] = null;
  if (ultimaConfirmacaoWebhookMemoria) {
    ultimaConfirmacao = ultimaConfirmacaoWebhookMemoria;
  } else if (fallbackUltimaConfirmacao) {
    ultimaConfirmacao = {
      dataHoraFormatada: fallbackUltimaConfirmacao,
      evento: 'PAYMENT_RECEIVED',
    };
  }

  return {
    configurado,
    ativo,
    url: URL_WEBHOOK_OFICIAL,
    interrompido: webhookStatusAsaasConhecido?.interrompido,
    ultimaConfirmacao,
    ultimoResultadoConfiguracao: ultimoResultadoConfiguracaoMemoria,
  };
}

export async function consultarWebhookAsaas(): Promise<{
  ok: boolean;
  configurado: boolean;
  ativo: boolean;
  url: string;
  interrompido?: boolean;
  erro?: string;
}> {
  if (!obterChaveAsaas()) {
    return {
      ok: false,
      configurado: false,
      ativo: false,
      url: URL_WEBHOOK_OFICIAL,
      erro: 'ASAAS_API_KEY ausente',
    };
  }

  const urlWebhook = URL_WEBHOOK_OFICIAL;
  try {
    const listaResp = await requisitarAsaas<{
      data?: Array<{ id?: string; url?: string; enabled?: boolean; interrupted?: boolean }>;
    }>('/webhooks', { method: 'GET' });

    if (listaResp.ok && Array.isArray(listaResp.data?.data)) {
      const existente = listaResp.data.data.find(
        (w) => String(w.url || '').trim().toLowerCase() === urlWebhook.toLowerCase()
      );
      if (existente) {
        const ativo = Boolean(existente.enabled && !existente.interrupted);
        const st = {
          consultado: true,
          configurado: true,
          ativo,
          url: urlWebhook,
          interrompido: Boolean(existente.interrupted),
        };
        webhookStatusAsaasConhecido = st;
        return { ok: true, configurado: true, ativo, url: urlWebhook, interrompido: Boolean(existente.interrupted) };
      }
      const st = {
        consultado: true,
        configurado: false,
        ativo: false,
        url: urlWebhook,
        interrompido: false,
      };
      webhookStatusAsaasConhecido = st;
      return { ok: true, configurado: false, ativo: false, url: urlWebhook };
    }

    const legResp = await requisitarAsaas<{
      url?: string;
      enabled?: boolean;
      interrupted?: boolean;
    }>('/webhook', { method: 'GET' });

    if (legResp.ok && legResp.data?.url) {
      const bateUrl = String(legResp.data.url).trim().toLowerCase() === urlWebhook.toLowerCase();
      const ativo = Boolean(legResp.data.enabled && !legResp.data.interrupted);
      const st = {
        consultado: true,
        configurado: bateUrl,
        ativo: bateUrl && ativo,
        url: urlWebhook,
        interrompido: Boolean(legResp.data.interrupted),
      };
      webhookStatusAsaasConhecido = st;
      return { ok: true, configurado: bateUrl, ativo: bateUrl && ativo, url: urlWebhook, interrompido: Boolean(legResp.data.interrupted) };
    }

    return {
      ok: false,
      configurado: false,
      ativo: false,
      url: urlWebhook,
      erro: listaResp.ok ? undefined : listaResp.erro,
    };
  } catch (err) {
    return {
      ok: false,
      configurado: false,
      ativo: false,
      url: urlWebhook,
      erro: err instanceof Error ? err.message : 'Erro ao consultar webhook Asaas.',
    };
  }
}

export async function configurarWebhookAsaas(): Promise<{
  ok: boolean;
  mensagem: string;
  detalhes?: {
    id?: string;
    url: string;
    ativo: boolean;
    dataHoraFormatada: string;
    acao: 'criado' | 'atualizado';
  };
  erro?: string;
}> {
  const chave = obterChaveAsaas();
  const agoraFormatada = formatarDataHoraSP(new Date());

  if (!chave) {
    const msgErro = 'Pagamento em configuração: variável ASAAS_API_KEY não encontrada no servidor.';
    ultimoResultadoConfiguracaoMemoria = {
      sucesso: false,
      mensagem: msgErro,
      dataHoraFormatada: agoraFormatada,
    };
    return { ok: false, mensagem: msgErro, erro: msgErro };
  }

  const urlWebhook = URL_WEBHOOK_OFICIAL;
  const token = obterTokenWebhookAsaas();
  const emailNotificacao = String(
    process.env.ASAAS_WEBHOOK_EMAIL || process.env.ADMIN_EMAIL || 'contato@indaiatuba.sp.gov.br'
  ).trim();

  const payload: Record<string, unknown> = {
    name: 'Portal Indaiatuba - Confirmação de Planos',
    url: urlWebhook,
    email: emailNotificacao,
    enabled: true,
    interrupted: false,
    apiVersion: 3,
    sendType: 'SEQUENTIALLY',
    events: EVENTOS_WEBHOOK_PLANOS,
    ...(token ? { authToken: token } : {}),
  };

  try {
    const listaResp = await requisitarAsaas<{
      data?: Array<{ id?: string; url?: string; enabled?: boolean; interrupted?: boolean }>;
    }>('/webhooks', { method: 'GET' });

    if (listaResp.ok && Array.isArray(listaResp.data?.data)) {
      const existente = listaResp.data.data.find(
        (w) => String(w.url || '').trim().toLowerCase() === urlWebhook.toLowerCase()
      );

      if (existente && existente.id) {
        const atualizacao = await requisitarAsaas<{ id?: string; enabled?: boolean }>(
          `/webhooks/${encodeURIComponent(existente.id)}`,
          { method: 'PUT', body: payload }
        );

        if (atualizacao.ok) {
          const msgSucesso = `Webhook configurado com sucesso em ${agoraFormatada}.`;
          ultimoResultadoConfiguracaoMemoria = {
            sucesso: true,
            mensagem: msgSucesso,
            dataHoraFormatada: agoraFormatada,
          };
          webhookStatusAsaasConhecido = {
            consultado: true,
            configurado: true,
            ativo: true,
            url: urlWebhook,
            interrompido: false,
          };
          return {
            ok: true,
            mensagem: msgSucesso,
            detalhes: {
              id: existente.id,
              url: urlWebhook,
              ativo: true,
              dataHoraFormatada: agoraFormatada,
              acao: 'atualizado',
            },
          };
        } else {
          if (atualizacao.status === 404 || atualizacao.status === 405) {
            const fallbackPost = await requisitarAsaas<{ id?: string }>(
              `/webhooks/${encodeURIComponent(existente.id)}`,
              { method: 'POST', body: payload }
            );
            if (fallbackPost.ok) {
              const msgSucesso = `Webhook configurado com sucesso em ${agoraFormatada}.`;
              ultimoResultadoConfiguracaoMemoria = {
                sucesso: true,
                mensagem: msgSucesso,
                dataHoraFormatada: agoraFormatada,
              };
              webhookStatusAsaasConhecido = {
                consultado: true,
                configurado: true,
                ativo: true,
                url: urlWebhook,
                interrompido: false,
              };
              return {
                ok: true,
                mensagem: msgSucesso,
                detalhes: {
                  id: existente.id,
                  url: urlWebhook,
                  ativo: true,
                  dataHoraFormatada: agoraFormatada,
                  acao: 'atualizado',
                },
              };
            }
          }
          const erroMsg = extrairErroExatoAsaas(atualizacao.status, atualizacao.json || atualizacao.erro);
          ultimoResultadoConfiguracaoMemoria = {
            sucesso: false,
            mensagem: erroMsg,
            dataHoraFormatada: agoraFormatada,
          };
          return { ok: false, mensagem: erroMsg, erro: erroMsg };
        }
      } else {
        const criacao = await requisitarAsaas<{ id?: string; enabled?: boolean }>('/webhooks', {
          method: 'POST',
          body: payload,
        });

        if (criacao.ok) {
          const msgSucesso = `Webhook configurado com sucesso em ${agoraFormatada}.`;
          ultimoResultadoConfiguracaoMemoria = {
            sucesso: true,
            mensagem: msgSucesso,
            dataHoraFormatada: agoraFormatada,
          };
          webhookStatusAsaasConhecido = {
            consultado: true,
            configurado: true,
            ativo: true,
            url: urlWebhook,
            interrompido: false,
          };
          return {
            ok: true,
            mensagem: msgSucesso,
            detalhes: {
              id: criacao.data?.id,
              url: urlWebhook,
              ativo: true,
              dataHoraFormatada: agoraFormatada,
              acao: 'criado',
            },
          };
        } else {
          const erroMsg = extrairErroExatoAsaas(criacao.status, criacao.json || criacao.erro);
          ultimoResultadoConfiguracaoMemoria = {
            sucesso: false,
            mensagem: erroMsg,
            dataHoraFormatada: agoraFormatada,
          };
          return { ok: false, mensagem: erroMsg, erro: erroMsg };
        }
      }
    }

    const endpointLegado = await requisitarAsaas<{ enabled?: boolean }>('/webhook', {
      method: 'POST',
      body: payload,
    });

    if (endpointLegado.ok) {
      const msgSucesso = `Webhook configurado com sucesso em ${agoraFormatada}.`;
      ultimoResultadoConfiguracaoMemoria = {
        sucesso: true,
        mensagem: msgSucesso,
        dataHoraFormatada: agoraFormatada,
      };
      webhookStatusAsaasConhecido = {
        consultado: true,
        configurado: true,
        ativo: true,
        url: urlWebhook,
        interrompido: false,
      };
      return {
        ok: true,
        mensagem: msgSucesso,
        detalhes: {
          url: urlWebhook,
          ativo: true,
          dataHoraFormatada: agoraFormatada,
          acao: 'atualizado',
        },
      };
    }

    const erroMsg = extrairErroExatoAsaas(endpointLegado.status, endpointLegado.json || endpointLegado.erro);
    ultimoResultadoConfiguracaoMemoria = {
      sucesso: false,
      mensagem: erroMsg,
      dataHoraFormatada: agoraFormatada,
    };
    return { ok: false, mensagem: erroMsg, erro: erroMsg };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Falha inesperada ao configurar webhook na Asaas.';
    ultimoResultadoConfiguracaoMemoria = {
      sucesso: false,
      mensagem: msg,
      dataHoraFormatada: agoraFormatada,
    };
    return { ok: false, mensagem: msg, erro: msg };
  }
}

export async function consultarStatusPagamentoAsaas(paymentId: string): Promise<{
  ok: boolean;
  id?: string;
  status?: string;
  pago?: boolean;
  estornado?: boolean;
  erro?: string;
}> {
  const idLimpo = String(paymentId || '').trim();
  if (!idLimpo) {
    return { ok: false, erro: 'ID da cobrança Asaas não informado.' };
  }
  const resp = await requisitarAsaas<{ id?: string; status?: string }>(`/payments/${encodeURIComponent(idLimpo)}`);
  if (!resp.ok) {
    return { ok: false, erro: resp.erro };
  }
  const st = String(resp.data?.status || '').trim().toUpperCase();
  const pago = st === 'RECEIVED' || st === 'CONFIRMED' || st === 'RECEIVED_IN_CASH';
  const estornado = st === 'REFUNDED' || st === 'REFUND_REQUESTED' || st === 'CHARGEBACK_REQUESTED';
  return {
    ok: true,
    id: String(resp.data?.id || idLimpo),
    status: st,
    pago,
    estornado,
  };
}

export async function estornarPagamentoAsaas(
  paymentId: string,
  valor?: number,
  descricao?: string
): Promise<{
  ok: boolean;
  refundId?: string;
  status?: string;
  erro?: string;
}> {
  const idLimpo = String(paymentId || '').trim();
  if (!idLimpo) {
    return { ok: false, erro: 'ID do pagamento Asaas ausente para estorno.' };
  }
  const body: Record<string, unknown> = {};
  if (typeof valor === 'number' && Number.isFinite(valor) && valor > 0) {
    body.value = Number(valor.toFixed(2));
  }
  if (descricao && descricao.trim()) {
    body.description = descricao.trim().slice(0, 250);
  }
  const resp = await requisitarAsaas<{ id?: string; status?: string }>(
    `/payments/${encodeURIComponent(idLimpo)}/refund`,
    {
      method: 'POST',
      body,
    }
  );
  if (!resp.ok) {
    const erroDetalhe = extrairErroExatoAsaas(resp.status, resp.json || resp.erro);
    return { ok: false, erro: erroDetalhe || resp.erro };
  }
  return {
    ok: true,
    refundId: resp.data?.id ? String(resp.data.id) : undefined,
    status: resp.data?.status ? String(resp.data.status) : 'REFUNDED',
  };
}


