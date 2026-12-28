import crypto from 'crypto';

export type AsaasAmbiente = 'sandbox' | 'production';

export interface AsaasConfigStatus {
  configurado: boolean;
  ambiente: AsaasAmbiente;
  ambienteBruto: string;
  urlApi: string;
  tipoChave: 'prod' | 'hmlg' | 'nao_informada';
  webhookConfigurado: boolean;
  avisoInconsistencia?: string;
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
  opcoes: { method?: 'GET' | 'POST'; body?: Record<string, unknown> } = {}
): Promise<{ ok: true; data: T } | { ok: false; status: number; erro: string }> {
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
