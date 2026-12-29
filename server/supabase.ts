import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  normalizarStatusVideoPortal,
  sanitizarTextoPortuguesComAcento,
  type AchadoIndaiatuba,
  type CapaInicioConfig,
  type CategoriaComercio,
  type CategoriaNoticiaReal,
  type Comercio,
  type CupomDoDiaConfig,
  type CupomEmpresa,
  type CupomResgate,
  type EspecialistaPerfil,
  type MonetizadorPerfil,
  type NoticiaRealItem,
  type Publicacao,
  type SorteioRelampagoEstado,
  type StatusFonteNoticia,
  type StatusVideoPortal,
  type VideoRubiGerado,
} from '../src/types.ts';

export const SUPABASE_URL_PADRAO = 'https://pwcrjeypfiskpuywazpr.supabase.co';

function chaveValida(valor: string): boolean {
  if (!valor) return false;
  const upper = valor.toUpperCase();
  if (upper.includes('COLE AQUI') || upper.includes('YOUR_') || upper.includes('MY_')) {
    return false;
  }
  return valor.length >= 20;
}

function chaveEhPublishable(valor: string): boolean {
  if (valor.startsWith('sb_publishable_')) return true;
  if (valor.split('.').length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(valor.split('.')[1], 'base64url').toString('utf-8')
      ) as { role?: string };
      return payload.role === 'anon';
    } catch {
      return false;
    }
  }
  return false;
}

const supabaseUrl = (
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  SUPABASE_URL_PADRAO
)
  .trim()
  .replace(/^['"]|['"]$/g, '');

function lerSegredoServiceRole(): string {
  const candidatasDiretas = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SERVICE__ROLE_KEI,
    process.env.SUPABASE_SECRET_KEY,
    process.env.SUPABASE_SERVICE_ROLE,
    process.env.SUPABASE_SERVICE_KEY,
  ];
  for (const cand of candidatasDiretas) {
    const limpo = (cand || '').trim().replace(/^['"]|['"]$/g, '');
    if (chaveValida(limpo) && !chaveEhPublishable(limpo)) {
      return limpo;
    }
  }

  for (const [nome, valor] of Object.entries(process.env)) {
    if (!valor || nome.startsWith('VITE_')) continue;
    const limpo = valor.trim().replace(/^['"]|['"]$/g, '');
    if (!chaveValida(limpo) || chaveEhPublishable(limpo)) continue;

    const nomeNorm = nome.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (
      nomeNorm === 'SUPABASESERVICEROLEKEY' ||
      nomeNorm === 'SUPABASESERVICEROLEKEI' ||
      nomeNorm === 'SUPABASESERVICEROLE' ||
      nomeNorm === 'SUPABASESECRETKEY' ||
      nomeNorm === 'SUPABASESERVICEKEY'
    ) {
      return limpo;
    }

    if (nome.toUpperCase().includes('SUPABASE') && limpo.startsWith('sb_secret_')) {
      return limpo;
    }

    if (
      nome.toUpperCase().includes('SUPABASE') &&
      limpo.startsWith('eyJ') &&
      limpo.split('.').length === 3
    ) {
      try {
        const payload = JSON.parse(
          Buffer.from(limpo.split('.')[1], 'base64url').toString('utf-8')
        ) as { role?: string };
        if (payload.role === 'service_role') {
          return limpo;
        }
      } catch {
        // ignora
      }
    }
  }

  return '';
}

const serviceRoleKey = lerSegredoServiceRole();

const publishableKey = (
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
)
  .trim()
  .replace(/^['"]|['"]$/g, '');

export const supabaseAdmin: SupabaseClient | null =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const supabasePublic: SupabaseClient | null =
  supabaseUrl && chaveValida(publishableKey)
    ? createClient(supabaseUrl, publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

export const supabaseServer: SupabaseClient | null = supabaseAdmin || supabasePublic;

let ultimoAvisoSupabase = '';

function registrarAvisoSupabase(contexto: string, mensagem?: string) {
  if (!mensagem) return;
  ultimoAvisoSupabase = `${contexto}: ${mensagem}`;
}

export function extrairColunaAusenteSupabase(mensagem?: string): string | null {
  const texto = (mensagem || '').trim();
  if (!texto) return null;
  const m1 = /Could not find the '([^']+)' column of '[^']+' in the schema cache/i.exec(texto);
  if (m1?.[1]) return m1[1];
  const m2 = /column "([^"]+)" of relation "[^"]+" does not exist/i.exec(texto);
  if (m2?.[1]) return m2[1];
  const m3 = /column (?:\w+\.)?([a-zA-Z0-9_]+) does not exist/i.exec(texto);
  if (m3?.[1]) return m3[1];
  return null;
}

export function traduzirErroSupabase(mensagem?: string): string {
  const texto = (mensagem || '').trim();
  const lower = texto.toLowerCase();
  if (!texto) {
    return 'Não foi possível concluir a operação no Supabase. Tente novamente.';
  }
  if (lower.includes('permission denied')) {
    if (supabaseAdmin) {
      if (lower.includes('representantes')) {
        return `Permissão negada no Supabase para a tabela representantes (${texto}). Execute no SQL Editor do Supabase: GRANT ALL ON TABLE public.representantes TO service_role;`;
      }
      return `Permissão negada no banco do Supabase (${texto}). Execute o arquivo supabase/schema.sql no SQL Editor do Supabase para liberar as permissões de service_role.`;
    }
    return 'Permissão negada no Supabase. Configure SUPABASE_SERVICE_ROLE_KEY nos Segredos e aplique as permissões do schema.sql.';
  }
  if (lower.includes('duplicate key')) {
    if (lower.includes('login')) return 'Este login já existe.';
    if (lower.includes('whatsapp')) return 'Este WhatsApp já está cadastrado.';
    if (lower.includes('email')) return 'Este e-mail já está cadastrado.';
    if (lower.includes('codigo')) return 'Este código já está em uso.';
    return 'Já existe um cadastro com esses dados.';
  }
  const tabelaAusente = /Could not find the table '([^']+)' in the schema cache/i.exec(texto);
  if (tabelaAusente?.[1]) {
    return `A tabela '${tabelaAusente[1]}' ainda não existe no Supabase. Execute supabase/migrar_cupons_achados.sql no SQL Editor (inclui NOTIFY pgrst, 'reload schema';).`;
  }
  const colunaAusente = extrairColunaAusenteSupabase(texto);
  if (colunaAusente) {
    return `A coluna '${colunaAusente}' não existe no schema cache do Supabase. Execute supabase/migrar_cupons_achados.sql no SQL Editor (inclui NOTIFY pgrst, 'reload schema';).`;
  }
  if (lower.includes('fetch failed') || lower.includes('network')) {
    return 'Falha de conexão com o Supabase. Verifique a internet e tente novamente.';
  }
  return `Erro ao salvar no Supabase: ${texto}`;
}

export interface ErroSupabaseStruct {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
}

export function formatarErroSupabaseDetalhado(
  erro?: ErroSupabaseStruct | string | null,
  fallback = 'Erro ao comunicar com o Supabase.'
): string {
  if (!erro) return fallback;
  if (typeof erro === 'string') {
    const bruto = erro.trim();
    if (!bruto) return fallback;
    const trad = traduzirErroSupabase(bruto);
    return trad.includes(bruto) ? trad : `${trad} (${bruto})`;
  }
  const codigo = String(erro.code || '').trim();
  const msg = String(erro.message || '').trim() || fallback;
  const detalhe = String(erro.details || '').trim();
  const prefixoCodigo = codigo ? `[Código ${codigo}] ` : '';
  const trad = traduzirErroSupabase(msg);
  const textoBase = trad.toLowerCase().includes(msg.toLowerCase())
    ? `${prefixoCodigo}${trad}`
    : `${prefixoCodigo}${msg} — ${trad}`;
  return detalhe && !textoBase.includes(detalhe)
    ? `${textoBase} (${detalhe})`
    : textoBase;
}

export function supabaseAtivo(): boolean {
  return Boolean(supabaseAdmin);
}

export function obterStatusSupabase() {
  return {
    conectado: Boolean(supabaseServer),
    url: supabaseUrl,
    modoAdmServiceRole: Boolean(supabaseAdmin),
    aviso: ultimoAvisoSupabase || undefined,
  };
}

export interface UsuarioSupabaseRow {
  id: string;
  auth_user_id?: string | null;
  nome: string;
  login?: string | null;
  whatsapp: string;
  email: string;
  senha: string;
  codigo_indicacao: string;
  indicado_por?: string | null;
  representante_codigo?: string | null;
  saldo: number;
  tipo: 'Monetizador' | 'Comercio' | 'Colunista';
  cidade?: string | null;
  cpf?: string | null;
  rua?: string | null;
  numero?: string | null;
  cep?: string | null;
  categoria?: string | null;
  endereco?: string | null;
  bairro?: string | null;
  descricao?: string | null;
  horario_funcionamento?: string | null;
  foto?: string | null;
  lat?: number | null;
  lng?: number | null;
  anuncio_titulo?: string | null;
  anuncio_texto?: string | null;
  anuncio_preco?: string | null;
  status_aprovacao?: 'pendente' | 'aprovado' | 'rejeitado' | null;
  indicados_count?: number | null;
  indicacao_bonificada?: boolean | null;
  missoes_concluidas_hoje?: string[] | null;
  data_missoes?: string | null;
  pontos_mes?: number | null;
  extrato?: unknown[] | null;
  data_cadastro: string;
}

export interface IndicacaoSupabaseRow {
  id: string;
  indicador_id: string;
  indicador_codigo: string;
  indicado_id: string;
  indicado_nome: string;
  indicado_email?: string | null;
  bonus_valor: number;
  bonificada: boolean;
  criado_em: string;
}

export function converterRowParaMonetizador(
  row: UsuarioSupabaseRow,
  hoje: string
): MonetizadorPerfil & { senhaHash: string } {
  const dataMissoes = row.data_missoes === hoje ? hoje : hoje;
  const missoesHoje =
    row.data_missoes === hoje && Array.isArray(row.missoes_concluidas_hoje)
      ? row.missoes_concluidas_hoje
      : [];

  return {
    id: row.id,
    tipo: 'Monetizador',
    nome: row.nome,
    login: row.login || undefined,
    whatsapp: row.whatsapp,
    email: row.email,
    cidade: row.cidade || 'Indaiatuba',
    cpf: row.cpf || undefined,
    rua: row.rua || undefined,
    numero: row.numero || undefined,
    bairro: row.bairro || undefined,
    cep: row.cep || undefined,
    endereco: row.endereco || undefined,
    foto: row.foto || undefined,
    codigoIndicacao: row.codigo_indicacao,
    indicadoPor: row.indicado_por || undefined,
    representanteCodigo: row.representante_codigo || undefined,
    indicacaoBonificada: Boolean(row.indicacao_bonificada),
    saldo: Number(row.saldo || 0),
    indicadosCount: Number(row.indicados_count || 0),
    missoesConcluidasHoje: missoesHoje,
    dataMissoes,
    statusAprovacao: row.status_aprovacao || 'aprovado',
    criadoEm: row.data_cadastro,
    senhaHash: row.senha,
  };
}

export function converterRowParaComercio(row: UsuarioSupabaseRow): Comercio {
  return {
    id: row.id,
    nome: row.nome,
    whatsapp: row.whatsapp,
    categoria: (row.categoria || 'Comércios') as CategoriaComercio,
    endereco: row.endereco || 'Indaiatuba - SP',
    bairro: row.bairro || 'Centro',
    descricao: row.descricao || '',
    horarioFuncionamento: row.horario_funcionamento || undefined,
    foto: row.foto || '',
    lat: typeof row.lat === 'number' ? row.lat : -23.0905,
    lng: typeof row.lng === 'number' ? row.lng : -47.213,
    anuncioTitulo: row.anuncio_titulo || undefined,
    anuncioTexto: row.anuncio_texto || undefined,
    anuncioPreco: row.anuncio_preco || undefined,
    indicadoPor: row.indicado_por || undefined,
    representanteCodigo: row.representante_codigo || undefined,
    codigoIndicacao: row.codigo_indicacao ? String(row.codigo_indicacao).trim().toUpperCase() : undefined,
    statusAprovacao: row.status_aprovacao || 'pendente',
    criadoEm: row.data_cadastro,
  };
}

function normalizarDigitosWhatsapp(valor?: string | null): string {
  return (valor || '').replace(/\D/g, '');
}

export async function buscarDuplicidadeUsuarioSupabase(dados: {
  email: string;
  whatsapp: string;
  login?: string;
  cpf?: string;
  ignorarUsuarioId?: string;
}): Promise<{ campo: 'email' | 'whatsapp' | 'login' | 'cpf'; erro: string } | null> {
  if (!supabaseAdmin) return null;
  const emailLimpo = dados.email.trim().toLowerCase();
  const loginLimpo = (dados.login || '').trim().toLowerCase();
  const whatsDigitos = normalizarDigitosWhatsapp(dados.whatsapp);
  const cpfDigitos = String(dados.cpf || '').replace(/\D/g, '');
  const ignorarId = String(dados.ignorarUsuarioId || '').trim();

  try {
    let cols = ['id', 'email', 'login', 'whatsapp', 'cpf'];
    let data: unknown[] | null = null;
    let error: { message: string } | null = null;

    for (let tent = 0; tent < 4; tent++) {
      const resp = await supabaseAdmin.from('usuarios').select(cols.join(', '));
      data = resp.data as unknown[] | null;
      error = resp.error;
      if (!error) break;
      const msgLower = error.message.toLowerCase();
      if (msgLower.includes('cpf') && cols.includes('cpf')) {
        cols = cols.filter((c) => c !== 'cpf');
        continue;
      }
      if (msgLower.includes('login') && cols.includes('login')) {
        cols = cols.filter((c) => c !== 'login');
        continue;
      }
      break;
    }

    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('buscarDuplicidade', error.message);
      return null;
    }

    for (const item of data as Array<{
      id: string;
      email?: string | null;
      login?: string | null;
      whatsapp?: string | null;
      cpf?: string | null;
    }>) {
      if (ignorarId && item.id === ignorarId) continue;
      if (cpfDigitos.length === 11 && item.cpf) {
        const itemCpf = String(item.cpf).replace(/\D/g, '');
        if (itemCpf && itemCpf === cpfDigitos) {
          return {
            campo: 'cpf',
            erro: 'Este CPF já está cadastrado. Cada pessoa possui apenas um código IND.',
          };
        }
      }
      if (loginLimpo && item.login && item.login.trim().toLowerCase() === loginLimpo) {
        return {
          campo: 'login',
          erro: 'Este login já está em uso. Escolha outro login ou entre na sua conta.',
        };
      }
      if (emailLimpo && item.email && item.email.trim().toLowerCase() === emailLimpo) {
        return {
          campo: 'email',
          erro: 'Este e-mail já está cadastrado. Use a aba Entrar para acessar sua conta.',
        };
      }
      const itemWhats = normalizarDigitosWhatsapp(item.whatsapp);
      if (whatsDigitos && itemWhats && itemWhats === whatsDigitos) {
        return {
          campo: 'whatsapp',
          erro: 'Este WhatsApp já está cadastrado. Use a aba Entrar para acessar sua conta.',
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function buscarUsuarioPorEmailSupabase(
  email: string
): Promise<UsuarioSupabaseRow | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();
    if (error || !data) {
      if (error) registrarAvisoSupabase('buscarUsuarioPorEmail', error.message);
      return null;
    }
    return data as UsuarioSupabaseRow;
  } catch {
    return null;
  }
}

export async function buscarUsuarioPorLoginOuEmailSupabase(
  identificador: string
): Promise<{ row: UsuarioSupabaseRow | null; erro?: string }> {
  if (!supabaseAdmin) {
    return {
      row: null,
      erro: 'Conexão administrativa com o Supabase não configurada (configure SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  const limpo = identificador.trim().toLowerCase();
  if (!limpo) return { row: null };

  try {
    const { data: porEmail, error: errEmail } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .eq('email', limpo)
      .maybeSingle();
    if (errEmail) {
      registrarAvisoSupabase('loginPorEmail', errEmail.message);
      return { row: null, erro: traduzirErroSupabase(errEmail.message) };
    }
    if (porEmail) return { row: porEmail as UsuarioSupabaseRow };

    const { data: porLogin, error: errLogin } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .ilike('login', limpo)
      .maybeSingle();
    if (errLogin && !errLogin.message.toLowerCase().includes('login')) {
      registrarAvisoSupabase('loginPorLogin', errLogin.message);
      return { row: null, erro: traduzirErroSupabase(errLogin.message) };
    }
    if (porLogin) return { row: porLogin as UsuarioSupabaseRow };

    const digitosWhats = normalizarDigitosWhatsapp(identificador);
    if (digitosWhats.length >= 8) {
      const { data: todos, error: errTodos } = await supabaseAdmin.from('usuarios').select('*');
      if (!errTodos && Array.isArray(todos)) {
        const ult10 = digitosWhats.slice(-10);
        const achado = (todos as UsuarioSupabaseRow[]).find((u) => {
          const uw = normalizarDigitosWhatsapp(u.whatsapp);
          return uw && (uw === digitosWhats || (uw.length >= 10 && digitosWhats.length >= 10 && uw.slice(-10) === ult10));
        });
        if (achado) return { row: achado };
      }
    }

    return { row: null };
  } catch {
    return { row: null, erro: 'Falha ao consultar usuário no Supabase.' };
  }
}

export async function buscarUsuarioPorIdSupabase(
  id: string
): Promise<UsuarioSupabaseRow | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error || !data) {
      if (error) registrarAvisoSupabase('buscarUsuarioPorId', error.message);
      return null;
    }
    return data as UsuarioSupabaseRow;
  } catch {
    return null;
  }
}

export async function buscarUsuarioPorCodigoIndicacaoSupabase(
  codigo: string
): Promise<UsuarioSupabaseRow | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .eq('codigo_indicacao', codigo.trim().toUpperCase())
      .maybeSingle();
    if (error || !data) {
      if (error) registrarAvisoSupabase('buscarUsuarioPorCodigoIndicacao', error.message);
      return null;
    }
    return data as UsuarioSupabaseRow;
  } catch {
    return null;
  }
}

export async function listarIndicadosPorCodigoSupabase(
  codigoIndicacao: string
): Promise<UsuarioSupabaseRow[]> {
  if (!supabaseAdmin) return [];
  const codigoLimpo = String(codigoIndicacao || '').trim().toUpperCase();
  if (!codigoLimpo) return [];
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .ilike('indicado_por', codigoLimpo)
      .order('data_cadastro', { ascending: false });
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarIndicadosPorCodigo', error.message);
      return [];
    }
    return data as UsuarioSupabaseRow[];
  } catch {
    return [];
  }
}

const COLUNAS_OBRIGATORIAS_USUARIOS = new Set(['id', 'nome', 'email', 'senha', 'tipo']);

function extrairColunaAusenteSchemaCache(mensagem?: string): string | null {
  if (!mensagem) return null;
  const match = mensagem.match(/Could not find the '([a-z0-9_]+)' column of 'usuarios'/i);
  return match?.[1] || null;
}

function sanitizarPayloadUsuarioSupabase<T extends Partial<UsuarioSupabaseRow>>(dados: T): Record<string, unknown> {
  const copia: Record<string, unknown> = { ...dados };
  delete copia.extrato;
  return copia;
}

export async function salvarUsuarioSupabase(
  row: UsuarioSupabaseRow
): Promise<{ ok: boolean; erro?: string; row?: UsuarioSupabaseRow }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      erro: 'Conexão administrativa com o Supabase não configurada. Adicione SUPABASE_SERVICE_ROLE_KEY nos Segredos do servidor e aplique o supabase/schema.sql.',
    };
  }
  try {
    const payload = sanitizarPayloadUsuarioSupabase(row);
    for (let tentativa = 0; tentativa < 14; tentativa++) {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (!error && data) {
        return { ok: true, row: data as UsuarioSupabaseRow };
      }

      const msg = error?.message || 'O Supabase não confirmou o salvamento do cadastro.';
      const colAusente = extrairColunaAusenteSchemaCache(msg);
      if (colAusente && !COLUNAS_OBRIGATORIAS_USUARIOS.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }

      registrarAvisoSupabase('salvarUsuario', msg);
      return { ok: false, erro: traduzirErroSupabase(msg) };
    }
    return { ok: false, erro: 'Não foi possível salvar o cadastro no Supabase.' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido ao salvar no Supabase.';
    registrarAvisoSupabase('salvarUsuario', msg);
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function atualizarUsuarioSupabaseResultado(
  id: string,
  patch: Partial<UsuarioSupabaseRow>
): Promise<{ ok: boolean; linhas: number; erro?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      linhas: 0,
      erro: 'Conexão administrativa com o Supabase não configurada (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  try {
    const payload = sanitizarPayloadUsuarioSupabase(patch);
    if (Object.keys(payload).length === 0) {
      return { ok: true, linhas: 1 };
    }
    for (let tentativa = 0; tentativa < 14; tentativa++) {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .update(payload)
        .eq('id', id)
        .select('id, status_aprovacao');
      if (!error) {
        return { ok: true, linhas: Array.isArray(data) ? data.length : 0 };
      }

      const colAusente = extrairColunaAusenteSchemaCache(error.message);
      if (colAusente && !COLUNAS_OBRIGATORIAS_USUARIOS.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        if (Object.keys(payload).length === 0) {
          return { ok: true, linhas: 1 };
        }
        continue;
      }

      registrarAvisoSupabase('atualizarUsuario', error.message);
      return { ok: false, linhas: 0, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, linhas: 0, erro: 'Não foi possível atualizar o usuário no Supabase.' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    registrarAvisoSupabase('atualizarUsuario', msg);
    return { ok: false, linhas: 0, erro: traduzirErroSupabase(msg) };
  }
}

export async function atualizarUsuarioSupabase(
  id: string,
  patch: Partial<UsuarioSupabaseRow>
): Promise<boolean> {
  const res = await atualizarUsuarioSupabaseResultado(id, patch);
  return res.ok;
}

export async function excluirUsuarioSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      erro: 'Conexão administrativa com o Supabase não configurada (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  const limpo = String(id || '').trim();
  if (!limpo) return { ok: false, erro: 'ID de usuário inválido.' };
  try {
    let authUserId = '';
    try {
      const { data: usuarioAtual } = await supabaseAdmin
        .from('usuarios')
        .select('id,auth_user_id')
        .eq('id', limpo)
        .maybeSingle();
      if (usuarioAtual && typeof (usuarioAtual as { auth_user_id?: string | null }).auth_user_id === 'string') {
        authUserId = String((usuarioAtual as { auth_user_id?: string | null }).auth_user_id || '').trim();
      }
    } catch {
      // ignora se coluna auth_user_id não existir
    }

    const limparRelacionados = async (
      tabela: string,
      colunas: string[],
      ignorarTabelaInexistente = false
    ): Promise<string | null> => {
      for (const coluna of colunas) {
        const { error: errRel } = await supabaseAdmin!.from(tabela).delete().eq(coluna, limpo);
        if (errRel) {
          if (ignorarTabelaInexistente && ehErroTabelaInexistenteSupabase(errRel)) {
            return null;
          }
          if (String(errRel.message || '').toLowerCase().includes('column')) {
            continue;
          }
          return traduzirErroSupabase(errRel.message);
        }
      }
      return null;
    };

    const errPedidos = await limparRelacionados('pedidos_planos', ['comercio_id', 'usuario_id', 'id'], false);
    if (errPedidos) {
      registrarAvisoSupabase('excluirUsuario:pedidos_planos', errPedidos);
      return { ok: false, erro: errPedidos };
    }

    const errPubs = await limparRelacionados('publicacoes', ['usuario_id', 'comercio_id'], false);
    if (errPubs) {
      registrarAvisoSupabase('excluirUsuario:publicacoes', errPubs);
      return { ok: false, erro: errPubs };
    }

    await limparRelacionados('servicos', ['usuario_id'], true);
    await limparRelacionados('indicacoes', ['indicador_id', 'indicado_id'], true);

    const { error } = await supabaseAdmin.from('usuarios').delete().eq('id', limpo);
    if (error) {
      registrarAvisoSupabase('excluirUsuario', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }

    const { data: restante } = await supabaseAdmin
      .from('usuarios')
      .select('id')
      .eq('id', limpo)
      .maybeSingle();
    if (restante) {
      return { ok: false, erro: 'O cadastro não pôde ser removido do Supabase.' };
    }

    if (authUserId) {
      try {
        await supabaseAdmin.auth.admin.deleteUser(authUserId);
      } catch {
        // ignora se usuário Auth já tiver sido removido
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function atualizarUsuarioPorEmailSupabase(
  email: string,
  patch: Partial<UsuarioSupabaseRow>
): Promise<{ ok: boolean; row: UsuarioSupabaseRow | null; erro?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      row: null,
      erro: 'Conexão administrativa com o Supabase não configurada (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  const emailLimpo = email.trim().toLowerCase();
  if (!emailLimpo) return { ok: false, row: null, erro: 'E-mail inválido.' };
  try {
    const payload = sanitizarPayloadUsuarioSupabase(patch);
    for (let tentativa = 0; tentativa < 6; tentativa++) {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .update(payload)
        .eq('email', emailLimpo)
        .select()
        .maybeSingle();
      if (!error) {
        if (!data) {
          return { ok: false, row: null, erro: 'Cadastro não encontrado no Supabase para atualização.' };
        }
        return { ok: true, row: data as UsuarioSupabaseRow };
      }

      const colAusente = extrairColunaAusenteSchemaCache(error.message);
      if (colAusente && !COLUNAS_OBRIGATORIAS_USUARIOS.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }

      registrarAvisoSupabase('atualizarUsuarioPorEmail', error.message);
      return { ok: false, row: null, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, row: null, erro: 'Não foi possível atualizar usuário no Supabase.' };
  } catch {
    return { ok: false, row: null, erro: 'Erro de comunicação ao atualizar usuário no Supabase.' };
  }
}

export async function listarUsuariosSupabase(): Promise<UsuarioSupabaseRow[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .order('data_cadastro', { ascending: false });
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarUsuarios', error.message);
      return null;
    }
    return data as UsuarioSupabaseRow[];
  } catch {
    return null;
  }
}

export async function listarTopGanhadoresSupabase(
  limite = 5
): Promise<Array<{ id: string; nome: string; cidade: string; saldo: number; foto?: string }>> {
  if (!supabaseAdmin) return [];
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('id, nome, cidade, saldo, foto, tipo')
      .eq('tipo', 'Monetizador')
      .order('saldo', { ascending: false })
      .limit(limite);
    if (error || !Array.isArray(data)) return [];
    return (data as Array<Partial<UsuarioSupabaseRow>>).map((u) => ({
      id: String(u.id || ''),
      nome: String(u.nome || 'Monetizador'),
      cidade: String(u.cidade || 'Indaiatuba'),
      saldo: Number(u.saldo || 0),
      foto: u.foto || undefined,
    }));
  } catch {
    return [];
  }
}

export async function registrarIndicacaoSupabase(
  indicacao: IndicacaoSupabaseRow
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin
      .from('indicacoes')
      .upsert(indicacao, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase('registrarIndicacao', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function marcarIndicacaoBonificadaSupabase(
  indicadoId: string
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const idLimpo = String(indicadoId || '').trim();
  if (!idLimpo) return false;
  try {
    const { error } = await supabaseAdmin
      .from('indicacoes')
      .update({ bonificada: true })
      .eq('indicado_id', idLimpo);
    if (error) {
      registrarAvisoSupabase('marcarIndicacaoBonificada', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function listarIndicacoesSupabase(): Promise<IndicacaoSupabaseRow[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('indicacoes')
      .select('*')
      .order('criado_em', { ascending: false });
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarIndicacoes', error.message);
      return null;
    }
    return data as IndicacaoSupabaseRow[];
  } catch {
    return null;
  }
}

export async function migrarCodigoIndicadorSupabase(
  codigoAntigo: string,
  codigoCanonico: string,
  indicadorIdCanonico?: string
): Promise<{ ok: boolean }> {
  if (!supabaseAdmin) return { ok: false };
  const antigo = String(codigoAntigo || '').trim().toUpperCase();
  const canonico = String(codigoCanonico || '').trim().toUpperCase();
  if (!antigo || !canonico || antigo === canonico) return { ok: true };

  try {
    // 1) Migra registros em indicacoes (preserva pontos e bonificações)
    const patchInd: Record<string, unknown> = { indicador_codigo: canonico };
    if (indicadorIdCanonico) patchInd.indicador_id = indicadorIdCanonico;
    await supabaseAdmin
      .from('indicacoes')
      .update(patchInd)
      .ilike('indicador_codigo', antigo);

    // 2) Atualiza indicado_por em usuarios, representantes e servicos
    await supabaseAdmin
      .from('usuarios')
      .update({ indicado_por: canonico })
      .ilike('indicado_por', antigo);
    await supabaseAdmin
      .from('representantes')
      .update({ indicado_por: canonico })
      .ilike('indicado_por', antigo);
    try {
      const { error: errSrv } = await supabaseAdmin
        .from('servicos')
        .update({ indicado_por: canonico })
        .ilike('indicado_por', antigo);
      if (errSrv && erroTabelaServicosAusente(errSrv.message)) {
        const srvs = await listarServicosSupabase();
        for (const s of srvs || []) {
          if (String(s.indicado_por || '').trim().toUpperCase() === antigo) {
            await atualizarServicoSupabase(s.id, { indicado_por: canonico });
          }
        }
      }
    } catch {
      // ignora se coluna indicado_por não existir em servicos
    }

    // 3) Migra bonus_comercio se a tabela existir
    try {
      const patchBonus: Record<string, unknown> = { indicador_codigo: canonico };
      if (indicadorIdCanonico) patchBonus.indicador_id = indicadorIdCanonico;
      await supabaseAdmin
        .from('bonus_comercio')
        .update(patchBonus)
        .ilike('indicador_codigo', antigo);
    } catch {
      // ignora se tabela bonus_comercio não existir
    }

    return { ok: true };
  } catch (err) {
    registrarAvisoSupabase(
      'migrarCodigoIndicador',
      err instanceof Error ? err.message : String(err)
    );
    return { ok: false };
  }
}

export interface MetaVideoPublicacao {
  __metaVideo?: boolean;
  status_video?: StatusVideoPortal;
  rascunho?: boolean;
  destaque_adm?: boolean;
  videoId?: string;
  pedidoPlanoId?: string;
  comercioId?: string;
  comercioNome?: string;
  origemAdm?: boolean;
  autorFoto?: string;
  posterUrl?: string;
  logoFoto?: string;
  tipoVideo?: VideoRubiGerado['tipoVideo'];
  voz?: VideoRubiGerado['voz'];
  trilhaAudio?: VideoRubiGerado['trilhaAudio'];
  comVoz?: boolean;
  temAudioConfirmado?: boolean;
  preco?: string;
  textoOriginal?: string;
  whatsapp?: string;
  duracaoSegundos?: number;
  largura?: number;
  altura?: number;
  publicadoEm?: string;
  criadoEm?: string;
  despublicadoEm?: string;
}

export function extrairMetaVideoRoteiro(vr: unknown): MetaVideoPublicacao | null {
  if (!vr) return null;
  if (typeof vr === 'object' && !Array.isArray(vr)) {
    const obj = vr as Record<string, unknown>;
    if (obj.__metaVideo || 'status_video' in obj || 'videoId' in obj) {
      return obj as unknown as MetaVideoPublicacao;
    }
    return null;
  }
  if (Array.isArray(vr) && typeof vr[0] === 'string') {
    const raw = vr[0].trim();
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (parsed && (parsed.__metaVideo || 'status_video' in parsed || 'videoId' in parsed)) {
          return parsed as unknown as MetaVideoPublicacao;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function salvarPublicacaoSupabaseResultado(
  pub: Publicacao,
  usuarioId?: string | null,
  metaVideoExtra?: MetaVideoPublicacao | null
): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      codigo: 'NO_SERVICE_ROLE',
      erro: '[Código NO_SERVICE_ROLE] Servidor sem chave de administração do Supabase (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  try {
    const rawUserId = usuarioId !== undefined ? usuarioId : pub.usuarioId;
    const usuarioIdValido =
      rawUserId && rawUserId !== 'adm-portal' && !rawUserId.startsWith('adm-')
        ? rawUserId
        : null;

    const tituloSanitizado = sanitizarTextoPortuguesComAcento(pub.titulo || '') || null;
    const textoSanitizado = sanitizarTextoPortuguesComAcento(pub.texto || '');
    const autorSanitizado = sanitizarTextoPortuguesComAcento(pub.autorNome || 'INDAIÁ NEWS');

    const ehVideo = pub.tipo === 'video' || pub.midiaTipo === 'video';
    const statusVideoEfetivo: StatusVideoPortal = ehVideo
      ? normalizarStatusVideoPortal(pub.statusVideo, false)
      : 'publicado';

    let videoRoteiroFinal: unknown = pub.videoRoteiro || null;
    if (ehVideo) {
      const metaBase: MetaVideoPublicacao = {
        __metaVideo: true,
        ...(metaVideoExtra || {}),
        status_video: statusVideoEfetivo,
        destaque_adm: Boolean(pub.destaqueAdm),
        ...(pub.autorFoto ? { autorFoto: pub.autorFoto } : {}),
      };
      videoRoteiroFinal = metaBase;
    }

    const payload: Record<string, unknown> = {
      id: pub.id,
      usuario_id: usuarioIdValido,
      tipo: pub.tipo,
      comercio_id: pub.comercioId || null,
      autor_nome: autorSanitizado,
      categoria: pub.categoria || null,
      profissao: pub.profissao || null,
      bairro: pub.bairro || null,
      subtipo_voz: pub.subtipoVoz || null,
      whatsapp: pub.whatsapp || null,
      endereco: pub.endereco || null,
      titulo: tituloSanitizado,
      texto: textoSanitizado,
      preco_promocao: pub.precoPromocao || null,
      midia_tipo: pub.midiaTipo,
      midia_url: pub.midiaUrl || null,
      video_url: pub.videoUrl || null,
      video_roteiro: videoRoteiroFinal,
      curtidas: pub.curtidas || 0,
      amei: pub.amei || 0,
      apoiar: pub.apoiar || 0,
      visualizacoes: pub.visualizacoes || 0,
      comentarios: pub.comentarios || [],
      criado_em: pub.criadoEm || new Date().toISOString(),
      autor_foto: pub.autorFoto || null,
      destaque_adm: Boolean(pub.destaqueAdm),
      status_video: statusVideoEfetivo,
    };

    const colunasOpcionais = new Set(['autor_foto', 'destaque_adm', 'status_video']);
    let ultimoErro: ErroSupabaseStruct | null = null;

    for (let tentativa = 0; tentativa < 5; tentativa += 1) {
      const { error } = await supabaseAdmin
        .from('publicacoes')
        .upsert(payload, { onConflict: 'id' });
      if (!error) {
        return { ok: true };
      }
      ultimoErro = {
        code: (error as { code?: string }).code,
        message: error.message,
        details: (error as { details?: string }).details,
      };
      const colAusente = extrairColunaAusenteSupabase(error.message);
      if (colAusente && colunasOpcionais.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      break;
    }

    if (ultimoErro) {
      registrarAvisoSupabase('salvarPublicacao', ultimoErro.message || undefined);
      return {
        ok: false,
        codigo: ultimoErro.code || undefined,
        erro: formatarErroSupabaseDetalhado(ultimoErro),
      };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: formatarErroSupabaseDetalhado(msg) };
  }
}

export async function atualizarStatusVideoPublicacaoSupabase(params: {
  id: string;
  statusVideo: StatusVideoPortal;
  destaqueAdm: boolean;
  metaPatch?: Partial<MetaVideoPublicacao>;
}): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      codigo: 'NO_SERVICE_ROLE',
      erro: '[Código NO_SERVICE_ROLE] Servidor sem chave de administração do Supabase.',
    };
  }
  const idLimpo = String(params.id || '').trim();
  if (!idLimpo) {
    return { ok: false, codigo: 'BAD_ID', erro: '[Código BAD_ID] ID da publicação não informado.' };
  }
  try {
    const { data: existente, error: errBusca } = await supabaseAdmin
      .from('publicacoes')
      .select('id, video_roteiro')
      .eq('id', idLimpo)
      .maybeSingle();

    if (errBusca) {
      const code = (errBusca as { code?: string }).code || undefined;
      return {
        ok: false,
        codigo: code,
        erro: formatarErroSupabaseDetalhado(errBusca as ErroSupabaseStruct),
      };
    }
    if (!existente) {
      return {
        ok: false,
        codigo: 'NOT_FOUND',
        erro: `[Código NOT_FOUND] Vídeo ${idLimpo} não encontrado na tabela publicacoes do Supabase.`,
      };
    }

    const metaAtual = extrairMetaVideoRoteiro((existente as { video_roteiro?: unknown }).video_roteiro) || {};
    const novaMeta: MetaVideoPublicacao = {
      ...metaAtual,
      ...(params.metaPatch || {}),
      __metaVideo: true,
      status_video: params.statusVideo,
      destaque_adm: params.destaqueAdm,
    };

    const patch: Record<string, unknown> = {
      status_video: params.statusVideo,
      destaque_adm: params.destaqueAdm,
      video_roteiro: novaMeta,
    };
    const opcionais = new Set(['status_video', 'destaque_adm']);
    let ultimoErro: ErroSupabaseStruct | null = null;

    for (let tentativa = 0; tentativa < 4; tentativa += 1) {
      const { error } = await supabaseAdmin
        .from('publicacoes')
        .update(patch)
        .eq('id', idLimpo);
      if (!error) return { ok: true };
      ultimoErro = {
        code: (error as { code?: string }).code,
        message: error.message,
        details: (error as { details?: string }).details,
      };
      const col = extrairColunaAusenteSupabase(error.message);
      if (col && opcionais.has(col) && col in patch) {
        delete patch[col];
        continue;
      }
      break;
    }

    if (ultimoErro) {
      registrarAvisoSupabase('atualizarStatusVideo', ultimoErro.message || undefined);
      return {
        ok: false,
        codigo: ultimoErro.code || undefined,
        erro: formatarErroSupabaseDetalhado(ultimoErro),
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: formatarErroSupabaseDetalhado(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function salvarPublicacaoSupabase(
  pub: Publicacao,
  usuarioId?: string
): Promise<boolean> {
  const res = await salvarPublicacaoSupabaseResultado(pub, usuarioId);
  return res.ok;
}

export async function atualizarPublicacaoSupabaseResultado(
  pub: Publicacao
): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      codigo: 'NO_SERVICE_ROLE',
      erro: '[Código NO_SERVICE_ROLE] Servidor sem chave de administração do Supabase (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  try {
    const { error } = await supabaseAdmin
      .from('publicacoes')
      .update({
        titulo: pub.titulo || null,
        texto: pub.texto,
        categoria: pub.categoria || null,
        midia_tipo: pub.midiaTipo,
        midia_url: pub.midiaUrl || null,
        video_url: pub.videoUrl || null,
      })
      .eq('id', pub.id);
    if (error) {
      registrarAvisoSupabase('atualizarPublicacao', error.message);
      return {
        ok: false,
        codigo: (error as { code?: string }).code || undefined,
        erro: formatarErroSupabaseDetalhado(error as ErroSupabaseStruct),
      };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: formatarErroSupabaseDetalhado(msg) };
  }
}

export async function excluirPublicacaoSupabaseResultado(
  id: string
): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      codigo: 'NO_SERVICE_ROLE',
      erro: '[Código NO_SERVICE_ROLE] Servidor sem chave de administração do Supabase (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  try {
    const { error } = await supabaseAdmin.from('publicacoes').delete().eq('id', id);
    if (error) {
      registrarAvisoSupabase('excluirPublicacao', error.message);
      return {
        ok: false,
        codigo: (error as { code?: string }).code || undefined,
        erro: formatarErroSupabaseDetalhado(error as ErroSupabaseStruct),
      };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: formatarErroSupabaseDetalhado(msg) };
  }
}

export interface PublicacaoSupabaseRow {
  id: string;
  usuario_id?: string | null;
  tipo: Publicacao['tipo'];
  comercio_id?: string | null;
  autor_nome: string;
  autor_foto?: string | null;
  categoria?: string | null;
  profissao?: string | null;
  bairro?: string | null;
  subtipo_voz?: string | null;
  whatsapp?: string | null;
  endereco?: string | null;
  titulo?: string | null;
  texto: string;
  preco_promocao?: string | null;
  midia_tipo?: string | null;
  midia_url?: string | null;
  video_url?: string | null;
  video_roteiro?: unknown;
  destaque_adm?: boolean | null;
  status_video?: string | null;
  curtidas?: number | null;
  amei?: number | null;
  apoiar?: number | null;
  visualizacoes?: number | null;
  comentarios?: Publicacao['comentarios'] | null;
  criado_em: string;
}

export function converterRowParaPublicacao(row: PublicacaoSupabaseRow): Publicacao {
  const midiaTipo: Publicacao['midiaTipo'] =
    row.midia_tipo === 'video'
      ? 'video'
      : row.midia_tipo === 'foto'
      ? 'foto'
      : row.video_url
      ? 'video'
      : row.midia_url
      ? 'foto'
      : 'nenhum';

  const metaVideo = extrairMetaVideoRoteiro(row.video_roteiro);
  const ehVideo = row.tipo === 'video' || midiaTipo === 'video';
  const statusVideo: StatusVideoPortal | undefined = ehVideo
    ? row.status_video
      ? normalizarStatusVideoPortal(row.status_video)
      : metaVideo?.status_video
        ? normalizarStatusVideoPortal(metaVideo.status_video)
        : 'publicado'
    : undefined;

  const destaqueAdm =
    typeof row.destaque_adm === 'boolean'
      ? row.destaque_adm
      : typeof metaVideo?.destaque_adm === 'boolean'
        ? metaVideo.destaque_adm
        : undefined;

  const autorFoto =
    (typeof row.autor_foto === 'string' && row.autor_foto.trim()) ||
    metaVideo?.autorFoto ||
    undefined;

  return {
    id: row.id,
    tipo: row.tipo,
    usuarioId: row.usuario_id || undefined,
    comercioId: row.comercio_id || undefined,
    autorNome: row.autor_nome,
    autorFoto,
    categoria: row.categoria || undefined,
    profissao: row.profissao || undefined,
    bairro: row.bairro || undefined,
    subtipoVoz:
      row.subtipo_voz === 'Reclamação' || row.subtipo_voz === 'Elogio'
        ? row.subtipo_voz
        : undefined,
    whatsapp: row.whatsapp || undefined,
    endereco: row.endereco || undefined,
    titulo: row.titulo || undefined,
    texto: row.texto,
    precoPromocao: row.preco_promocao || undefined,
    midiaTipo,
    midiaUrl: row.midia_url || undefined,
    videoUrl: row.video_url || undefined,
    videoRoteiro: Array.isArray(row.video_roteiro) ? (row.video_roteiro as string[]) : undefined,
    ...(statusVideo ? { statusVideo } : {}),
    ...(typeof destaqueAdm === 'boolean' ? { destaqueAdm } : {}),
    curtidas: Math.max(0, Number(row.curtidas || 0)),
    amei: Math.max(0, Number(row.amei || 0)),
    apoiar: Math.max(0, Number(row.apoiar || 0)),
    visualizacoes: Math.max(0, Number(row.visualizacoes || 0)),
    comentarios: Array.isArray(row.comentarios) ? row.comentarios : [],
    criadoEm: row.criado_em,
  };
}

const COLUNAS_PUBLICACAO_BASE =
  'id, usuario_id, tipo, comercio_id, autor_nome, categoria, profissao, bairro, subtipo_voz, whatsapp, endereco, titulo, texto, preco_promocao, midia_tipo, video_roteiro, curtidas, amei, apoiar, visualizacoes, comentarios, criado_em';

const COLUNAS_PUBLICACAO_OPCIONAIS = ['autor_foto', 'destaque_adm', 'status_video'] as const;
const COLUNAS_PUBLICACAO_BASE_COM_EXTRAS = `${COLUNAS_PUBLICACAO_BASE}, ${COLUNAS_PUBLICACAO_OPCIONAIS.join(', ')}`;
const COLUNAS_PUBLICACAO_COM_MIDIA = `${COLUNAS_PUBLICACAO_BASE_COM_EXTRAS}, midia_url`;
const COLUNAS_PUBLICACAO_VIDEO_URL = `${COLUNAS_PUBLICACAO_BASE_COM_EXTRAS}, video_url, midia_url`;

function removerColunaSelect(selectClause: string, colAusente: string): string {
  return selectClause
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== colAusente)
    .join(', ');
}

async function executarQueryPublicacoesResiliente(
  montarQuery: (selectClause: string) => PromiseLike<{
    data: unknown[] | null;
    error: { message: string } | null;
  }>,
  selectInicial: string
): Promise<{ data: PublicacaoSupabaseRow[] | null; error: { message: string } | null }> {
  let selectAtual = selectInicial;
  const removiveis = new Set<string>(COLUNAS_PUBLICACAO_OPCIONAIS);
  for (let i = 0; i < 5; i += 1) {
    const res = await montarQuery(selectAtual);
    if (!res.error) {
      return {
        data: Array.isArray(res.data) ? (res.data as unknown as PublicacaoSupabaseRow[]) : [],
        error: null,
      };
    }
    const col = extrairColunaAusenteSupabase(res.error.message);
    if (col && removiveis.has(col) && selectAtual.includes(col)) {
      selectAtual = removerColunaSelect(selectAtual, col);
      continue;
    }
    return { data: null, error: res.error };
  }
  return { data: null, error: { message: 'Falha ao consultar publicacoes' } };
}

export const BUCKET_VIDEOS_RUBI = 'videos-rubi';

export function ehUrlVideoTemporaria(url?: string | null): boolean {
  if (typeof url !== 'string') return false;
  const limpo = url.trim().toLowerCase();
  if (!limpo) return false;
  return (
    limpo.startsWith('blob:') ||
    limpo.includes('/api/planos/video-rubi/')
  );
}

export function ehUrlVideoPublicaPermanente(url?: string | null): boolean {
  if (typeof url !== 'string') return false;
  const limpo = url.trim();
  if (!limpo) return false;
  if (ehUrlVideoTemporaria(limpo)) return false;
  if (limpo.startsWith('data:')) return false;
  if (/^\/api\/videos-portal\/[a-zA-Z0-9._-]+\.(mp4|webm)$/i.test(limpo)) return true;
  return /^https?:\/\/[^/\s]+\/.+/i.test(limpo);
}

let bucketVideosRubiPronto = false;

export async function garantirBucketVideosRubiSupabase(): Promise<{
  ok: boolean;
  erro?: string;
}> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      erro: 'Servidor sem chave de administração do Supabase (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  if (bucketVideosRubiPronto) return { ok: true };
  try {
    const { data: buckets, error: listErr } = await supabaseAdmin.storage.listBuckets();
    if (listErr) {
      registrarAvisoSupabase('storage:listBuckets', listErr.message);
    }
    const existe = Array.isArray(buckets) && buckets.some((b) => b.name === BUCKET_VIDEOS_RUBI || b.id === BUCKET_VIDEOS_RUBI);
    if (!existe) {
      const { error: createErr } = await supabaseAdmin.storage.createBucket(BUCKET_VIDEOS_RUBI, {
        public: true,
        fileSizeLimit: 30 * 1024 * 1024,
        allowedMimeTypes: ['video/mp4', 'video/webm'],
      });
      if (createErr && !/already\s*exists|duplicate/i.test(createErr.message)) {
        registrarAvisoSupabase('storage:createBucket', createErr.message);
        return {
          ok: false,
          erro: `Não foi possível preparar o armazenamento de vídeos no Supabase: ${createErr.message}`,
        };
      }
    }
    bucketVideosRubiPronto = true;
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return {
      ok: false,
      erro: `Falha ao verificar armazenamento de vídeos no Supabase: ${msg}`,
    };
  }
}

export async function uploadVideoRubiStorageSupabase(params: {
  comercioId: string;
  videoId: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<{ ok: true; publicUrl: string; path: string } | { ok: false; erro: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      erro: 'Servidor sem chave de administração do Supabase (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  if (!params.buffer || params.buffer.length < 128) {
    return {
      ok: false,
      erro: 'Arquivo de vídeo vazio ou inválido para envio ao Supabase.',
    };
  }
  const bucketRes = await garantirBucketVideosRubiSupabase();
  if (!bucketRes.ok) {
    return { ok: false, erro: bucketRes.erro || 'Armazenamento de vídeos indisponível.' };
  }
  const safeComercio =
    params.comercioId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60) || 'comercio';
  const safeVideo =
    params.videoId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60) || `vid-${Date.now()}`;
  const ehWebm = params.mimeType.toLowerCase().includes('webm');
  const ext = ehWebm ? 'webm' : 'mp4';
  const contentType = ehWebm ? 'video/webm' : 'video/mp4';
  const objectPath = `${safeComercio}/${safeVideo}.${ext}`;

  try {
    const { error: uploadErr } = await supabaseAdmin.storage
      .from(BUCKET_VIDEOS_RUBI)
      .upload(objectPath, params.buffer, {
        contentType,
        upsert: true,
        cacheControl: '31536000',
      });
    if (uploadErr) {
      registrarAvisoSupabase('storage:uploadVideo', uploadErr.message);
      return {
        ok: false,
        erro: `Falha ao enviar o vídeo MP4 para o armazenamento do Supabase: ${uploadErr.message}`,
      };
    }
    const { data: pubData } = supabaseAdmin.storage
      .from(BUCKET_VIDEOS_RUBI)
      .getPublicUrl(objectPath);
    const publicUrl = pubData?.publicUrl || '';
    if (!ehUrlVideoPublicaPermanente(publicUrl)) {
      return {
        ok: false,
        erro: 'O Supabase não retornou um link público permanente para o vídeo.',
      };
    }
    return { ok: true, publicUrl, path: objectPath };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return {
      ok: false,
      erro: `Erro ao enviar o vídeo MP4 para o Supabase Storage: ${msg}`,
    };
  }
}

export async function excluirVideoRubiStorageSupabase(urlOuPath?: string | null): Promise<void> {
  if (!supabaseAdmin || !urlOuPath) return;
  try {
    const marcador = `/storage/v1/object/public/${BUCKET_VIDEOS_RUBI}/`;
    const idx = urlOuPath.indexOf(marcador);
    const objectPath =
      idx >= 0
        ? decodeURIComponent(urlOuPath.slice(idx + marcador.length).split('?')[0])
        : urlOuPath.startsWith('http') || urlOuPath.startsWith('data:') || urlOuPath.startsWith('/')
          ? ''
          : urlOuPath;
    if (!objectPath) return;
    await supabaseAdmin.storage.from(BUCKET_VIDEOS_RUBI).remove([objectPath]);
  } catch {
    // limpeza best-effort
  }
}

function converterRowLeveParaPublicacao(row: PublicacaoSupabaseRow): Publicacao {
  const pub = converterRowParaPublicacao(row);
  if (pub.tipo === 'video' || pub.midiaTipo === 'video') {
    const urlPermanente = ehUrlVideoPublicaPermanente(row.video_url)
      ? row.video_url!.trim()
      : ehUrlVideoPublicaPermanente(row.midia_url)
        ? row.midia_url!.trim()
        : '';
    if (urlPermanente) {
      return {
        ...pub,
        midiaTipo: 'video',
        videoUrl: urlPermanente,
        midiaUrl: urlPermanente,
        videoInvalido: false,
      };
    }
    if (ehUrlVideoTemporaria(row.video_url) || ehUrlVideoTemporaria(row.midia_url)) {
      return {
        ...pub,
        midiaTipo: 'video',
        videoUrl: '',
        midiaUrl: '',
        videoInvalido: true,
      };
    }
    const urlStream = `/api/planos/video-publicacao/${encodeURIComponent(pub.id)}`;
    return {
      ...pub,
      midiaTipo: 'video',
      videoUrl: urlStream,
      midiaUrl: pub.midiaUrl && !pub.midiaUrl.startsWith('data:video/') ? pub.midiaUrl : urlStream,
    };
  }
  return pub;
}

export async function listarPublicacoesSupabase(): Promise<Publicacao[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const [resNaoVideo, resVideosBase, resVideosPermanentes] = await Promise.all([
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .or('midia_tipo.is.null,midia_tipo.neq.video')
            .neq('tipo', 'video')
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_COM_MIDIA
      ),
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_BASE_COM_EXTRAS
      ),
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .or('video_url.like.http%,video_url.like./api/%')
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_VIDEO_URL
      ),
    ]);

    if (resNaoVideo.error || !Array.isArray(resNaoVideo.data)) {
      if (resNaoVideo.error) {
        registrarAvisoSupabase('listarPublicacoes:naoVideo', resNaoVideo.error.message);
      }
      const fallback = await executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_BASE_COM_EXTRAS
      );
      if (fallback.error || !Array.isArray(fallback.data)) {
        if (fallback.error) registrarAvisoSupabase('listarPublicacoes', fallback.error.message);
        return null;
      }
      return fallback.data
        .filter(
          (r) =>
            r?.id !== ID_CONFIG_VIDEOS_ADM &&
            !TIPOS_INTERNOS_PUBLICACOES.has(String(r?.tipo || ''))
        )
        .map(converterRowLeveParaPublicacao);
    }

    const linhasNaoVideo = resNaoVideo.data;
    const linhasVideosBase: PublicacaoSupabaseRow[] =
      !resVideosBase.error && Array.isArray(resVideosBase.data) ? resVideosBase.data : [];
    const linhasVideosPerm: PublicacaoSupabaseRow[] =
      !resVideosPermanentes.error && Array.isArray(resVideosPermanentes.data)
        ? resVideosPermanentes.data
        : [];
    if (resVideosBase.error) {
      registrarAvisoSupabase('listarPublicacoes:videos', resVideosBase.error.message);
    }

    const porId = new Map<string, Publicacao>();
    // Permanentes primeiro para que seus links https:// ou /api/... nunca sejam sobrescritos pela consulta leve
    for (const row of [...linhasVideosPerm, ...linhasVideosBase, ...linhasNaoVideo]) {
      if (!row?.id || row.id === ID_CONFIG_VIDEOS_ADM || porId.has(row.id)) continue;
      if (TIPOS_INTERNOS_PUBLICACOES.has(String(row.tipo || ''))) continue;
      porId.set(row.id, converterRowLeveParaPublicacao(row));
    }
    return Array.from(porId.values()).sort(
      (a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0)
    );
  } catch {
    return null;
  }
}

export async function listarVideosPublicacoesSupabase(): Promise<
  Array<{ publicacao: Publicacao; metaVideo: MetaVideoPublicacao | null }> | null
> {
  if (!supabaseAdmin) return null;
  try {
    const [resBase, resPerm] = await Promise.all([
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_BASE_COM_EXTRAS
      ),
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .or('video_url.like.http%,video_url.like./api/%,midia_url.like.http%,midia_url.like./api/%')
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_VIDEO_URL
      ),
    ]);
    if (resBase.error && resPerm.error) {
      registrarAvisoSupabase('listarVideosPublicacoes', resBase.error.message);
      return null;
    }
    const porId = new Map<string, { publicacao: Publicacao; metaVideo: MetaVideoPublicacao | null }>();
    for (const row of [...(resPerm.data || []), ...(resBase.data || [])]) {
      if (!row?.id || row.id === ID_CONFIG_VIDEOS_ADM || porId.has(row.id)) continue;
      if (TIPOS_INTERNOS_PUBLICACOES.has(String(row.tipo || ''))) continue;
      porId.set(row.id, {
        publicacao: converterRowLeveParaPublicacao(row),
        metaVideo: extrairMetaVideoRoteiro(row.video_roteiro),
      });
    }
    return Array.from(porId.values()).sort(
      (a, b) =>
        (Date.parse(b.publicacao.criadoEm) || 0) - (Date.parse(a.publicacao.criadoEm) || 0)
    );
  } catch {
    return null;
  }
}

export async function listarPublicacoesPorUsuarioSupabase(
  usuarioId: string
): Promise<Publicacao[] | null> {
  if (!supabaseAdmin || !usuarioId) return null;
  try {
    const [resNaoVideo, resVideosBase, resVideosPerm] = await Promise.all([
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .eq('usuario_id', usuarioId)
            .or('midia_tipo.is.null,midia_tipo.neq.video')
            .neq('tipo', 'video')
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_COM_MIDIA
      ),
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .eq('usuario_id', usuarioId)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_BASE_COM_EXTRAS
      ),
      executarQueryPublicacoesResiliente(
        (sel) =>
          supabaseAdmin!
            .from('publicacoes')
            .select(sel)
            .eq('usuario_id', usuarioId)
            .or('midia_tipo.eq.video,tipo.eq.video')
            .neq('id', ID_CONFIG_VIDEOS_ADM)
            .or('video_url.like.http%,video_url.like./api/%')
            .order('criado_em', { ascending: false }),
        COLUNAS_PUBLICACAO_VIDEO_URL
      ),
    ]);

    if (resNaoVideo.error && resVideosBase.error && resVideosPerm.error) {
      registrarAvisoSupabase('listarPublicacoesPorUsuario', resNaoVideo.error.message);
      return null;
    }

    const porId = new Map<string, Publicacao>();
    const linhas = [
      ...(resVideosPerm.data || []),
      ...(resVideosBase.data || []),
      ...(resNaoVideo.data || []),
    ];
    for (const row of linhas) {
      if (!row?.id || row.id === ID_CONFIG_VIDEOS_ADM || porId.has(row.id)) continue;
      if (TIPOS_INTERNOS_PUBLICACOES.has(String(row.tipo || ''))) continue;
      porId.set(row.id, converterRowLeveParaPublicacao(row));
    }
    return Array.from(porId.values()).sort(
      (a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0)
    );
  } catch {
    return null;
  }
}

export async function buscarPublicacaoPorIdSupabase(id: string): Promise<Publicacao | null> {
  if (!supabaseAdmin || !id) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      registrarAvisoSupabase('buscarPublicacaoPorId', error.message);
      return null;
    }
    if (!data) return null;
    return converterRowParaPublicacao(data as PublicacaoSupabaseRow);
  } catch {
    return null;
  }
}

export async function buscarPerfisAutoresSupabase(
  ids: string[]
): Promise<Record<string, { nome?: string; foto?: string }>> {
  const mapa: Record<string, { nome?: string; foto?: string }> = {};
  if (!supabaseAdmin) return mapa;
  const idsUnicos = Array.from(new Set(ids.filter((id) => Boolean(id))));
  if (idsUnicos.length === 0) return mapa;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('id, nome, foto')
      .in('id', idsUnicos);
    if (error || !Array.isArray(data)) return mapa;
    for (const row of data as Array<{ id: string; nome?: string | null; foto?: string | null }>) {
      if (!row?.id) continue;
      mapa[row.id] = {
        nome: row.nome || undefined,
        foto: row.foto || undefined,
      };
    }
  } catch {
    // mantém mapa parcial
  }
  return mapa;
}

export async function buscarPerfisPorNomeOuLoginSupabase(
  termos: string[]
): Promise<Record<string, { id: string; nome?: string; login?: string; foto?: string }>> {
  const mapa: Record<string, { id: string; nome?: string; login?: string; foto?: string }> = {};
  if (!supabaseAdmin) return mapa;
  const termosUnicos = Array.from(
    new Set(termos.map((t) => t.trim().toLowerCase()).filter((t) => t.length >= 2))
  );
  if (termosUnicos.length === 0) return mapa;

  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('id, nome, login, foto');
    if (error || !Array.isArray(data)) return mapa;

    const linhas = data as Array<{
      id: string;
      nome?: string | null;
      login?: string | null;
      foto?: string | null;
    }>;

    const primeiroNomeContagem = new Map<string, number>();
    for (const row of linhas) {
      const primeiro = (row.nome || '').trim().toLowerCase().split(/\s+/)[0] || '';
      if (primeiro.length >= 2) {
        primeiroNomeContagem.set(primeiro, (primeiroNomeContagem.get(primeiro) || 0) + 1);
      }
    }

    for (const row of linhas) {
      if (!row?.id || !row.foto) continue;
      const perfil = {
        id: row.id,
        nome: row.nome || undefined,
        login: row.login || undefined,
        foto: row.foto || undefined,
      };
      const loginLower = (row.login || '').trim().toLowerCase();
      const nomeLower = (row.nome || '').trim().toLowerCase();
      const primeiroNome = nomeLower.split(/\s+/)[0] || '';

      if (loginLower && termosUnicos.includes(loginLower)) {
        mapa[loginLower] = perfil;
      }
      if (nomeLower && termosUnicos.includes(nomeLower)) {
        mapa[nomeLower] = perfil;
      }
      if (
        primeiroNome &&
        termosUnicos.includes(primeiroNome) &&
        primeiroNomeContagem.get(primeiroNome) === 1 &&
        !mapa[primeiroNome]
      ) {
        mapa[primeiroNome] = perfil;
      }
    }
  } catch {
    // mantém mapa vazio em caso de falha momentânea
  }

  return mapa;
}

export interface ComentarioBloqueadoSupabaseInput {
  id: string;
  publicacaoId: string;
  texto: string;
  tipoAutor: 'visitante' | 'cadastrado';
  usuarioId?: string;
  autorNome?: string;
  identidadeHash: string;
  motivo?: string;
  categoria?: string;
  origemBloqueio: 'regra' | 'ia';
  criadoEm: string;
}

export async function salvarComentarioBloqueadoSupabase(
  registro: ComentarioBloqueadoSupabaseInput
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return {
      ok: false,
      erro: 'Servidor sem chave de administração do Supabase.',
    };
  }
  try {
    const { error } = await supabaseAdmin.from('comentarios_bloqueados').upsert(
      {
        id: registro.id,
        publicacao_id: registro.publicacaoId || null,
        texto: registro.texto,
        tipo_autor: registro.tipoAutor,
        usuario_id: registro.usuarioId || null,
        autor_nome: registro.autorNome || null,
        identidade_hash: registro.identidadeHash,
        motivo: registro.motivo || null,
        categoria: registro.categoria || null,
        origem_bloqueio: registro.origemBloqueio,
        criado_em: registro.criadoEm,
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarComentarioBloqueado', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function listarComentariosBloqueadosSupabase(): Promise<
  Array<{
    id: string;
    publicacaoId: string;
    texto: string;
    tipoAutor: 'visitante' | 'cadastrado';
    usuarioId?: string;
    autorNome?: string;
    motivo?: string;
    categoria?: string;
    origemBloqueio?: 'regra' | 'ia';
    criadoEm: string;
  }> | null
> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('comentarios_bloqueados')
      .select('id, publicacao_id, texto, tipo_autor, usuario_id, autor_nome, motivo, categoria, origem_bloqueio, criado_em')
      .order('criado_em', { ascending: false })
      .limit(200);
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarComentariosBloqueados', error.message);
      return null;
    }
    return data.map((row) => ({
      id: String(row.id),
      publicacaoId: String(row.publicacao_id || ''),
      texto: String(row.texto || ''),
      tipoAutor: row.tipo_autor === 'cadastrado' ? 'cadastrado' : 'visitante',
      usuarioId: row.usuario_id ? String(row.usuario_id) : undefined,
      autorNome: row.autor_nome ? String(row.autor_nome) : undefined,
      motivo: row.motivo ? String(row.motivo) : undefined,
      categoria: row.categoria ? String(row.categoria) : undefined,
      origemBloqueio: row.origem_bloqueio === 'regra' ? 'regra' : 'ia',
      criadoEm: String(row.criado_em || new Date().toISOString()),
    }));
  } catch {
    return null;
  }
}

export async function salvarCupomResgateSupabase(
  resgate: CupomResgate,
  usuarioId?: string
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin.from('cupons').upsert(
      {
        id: `resg-${resgate.data}-${resgate.codigo}`,
        codigo: resgate.codigo,
        usuario_id: usuarioId || null,
        visitante_id: resgate.visitanteId,
        comercio_id: resgate.comercioId,
        comercio_nome: resgate.comercioNome,
        data_cupom: resgate.data,
        tipo_registro: 'resgate',
        criado_em: resgate.criadoEm,
      },
      { onConflict: 'id' }
    );
    if (error) registrarAvisoSupabase('salvarCupomResgate', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function salvarCupomConfigSupabase(
  cfg: CupomDoDiaConfig,
  comercioNome: string,
  hoje: string
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin.from('cupons').upsert(
      {
        id: 'cupom-config-atual',
        codigo: null,
        usuario_id: null,
        visitante_id: null,
        comercio_id: cfg.comercioId,
        comercio_nome: comercioNome,
        data_cupom: hoje,
        titulo: cfg.titulo || null,
        preco_antigo: cfg.precoAntigo || null,
        preco_novo: cfg.precoNovo || null,
        tipo_registro: 'config',
        criado_em: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) registrarAvisoSupabase('salvarCupomConfig', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function salvarSorteioConfigSupabase(
  sorteio: SorteioRelampagoEstado
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin.from('sorteios').upsert(
      {
        id: `sorteio-config-${sorteio.data}`,
        data_sorteio: sorteio.data,
        premio: sorteio.premio,
        horario: sorteio.horario,
        usuario_id: null,
        visitante_id: null,
        tipo_registro: 'config',
        ganhador_codigo: sorteio.ganhadorCodigo || null,
        sorteado_em: sorteio.sorteadoEm || null,
        criado_em: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) registrarAvisoSupabase('salvarSorteioConfig', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function buscarCupomConfigAtualSupabase(): Promise<CupomDoDiaConfig | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('cupons')
      .select('comercio_id, titulo, preco_antigo, preco_novo')
      .eq('id', 'cupom-config-atual')
      .eq('tipo_registro', 'config')
      .maybeSingle();
    if (error) {
      registrarAvisoSupabase('buscarCupomConfigAtual', error.message);
      return null;
    }
    if (!data || !data.comercio_id) return null;
    return {
      comercioId: String(data.comercio_id),
      titulo: data.titulo ? String(data.titulo) : undefined,
      precoAntigo: data.preco_antigo ? String(data.preco_antigo) : undefined,
      precoNovo: data.preco_novo ? String(data.preco_novo) : undefined,
    };
  } catch {
    return null;
  }
}

export function normalizarDataValidade(val?: string): string {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const [d, m, y] = s.split('/');
    return `${y}-${m}-${d}`;
  }
  return s.slice(0, 10);
}

const COLUNAS_OPCIONAIS_EXIBICAO = new Set([
  'comercio_foto',
  'comercio_categoria',
  'comercio_whatsapp',
  'comercio_bairro',
  'plano_comercio',
]);

async function upsertComRetryColunasOpcionais(
  tabela: 'cupons' | 'achados',
  payloadInicial: Record<string, unknown>,
  contextoLog: string
): Promise<{ ok: boolean; erro?: string; colunasFaltando?: string[]; aviso?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Banco de dados Supabase não configurado no servidor.' };
  }
  const payload: Record<string, unknown> = { ...payloadInicial };
  const colunasFaltando: string[] = [];

  for (let tentativa = 0; tentativa <= COLUNAS_OPCIONAIS_EXIBICAO.size; tentativa++) {
    const { error } = await supabaseAdmin.from(tabela).upsert(payload, { onConflict: 'id' });
    if (!error) {
      if (colunasFaltando.length > 0) {
        const lista = colunasFaltando.join(', ');
        return {
          ok: true,
          colunasFaltando,
          aviso: `Salvo no Supabase, mas faltam as colunas (${lista}) na tabela '${tabela}'. Execute supabase/migrar_cupons_achados.sql no SQL Editor para atualizar o banco e recarregar o schema cache.`,
        };
      }
      return { ok: true };
    }

    const colAusente = extrairColunaAusenteSupabase(error.message);
    if (
      colAusente &&
      COLUNAS_OPCIONAIS_EXIBICAO.has(colAusente) &&
      Object.prototype.hasOwnProperty.call(payload, colAusente)
    ) {
      delete payload[colAusente];
      colunasFaltando.push(colAusente);
      registrarAvisoSupabase(
        contextoLog,
        `Coluna opcional '${colAusente}' ausente em public.${tabela}; salvando sem ela.`
      );
      continue;
    }

    registrarAvisoSupabase(contextoLog, error.message);
    return {
      ok: false,
      erro: traduzirErroSupabase(error.message),
      ...(colAusente ? { colunasFaltando: [...colunasFaltando, colAusente] } : {}),
    };
  }

  return {
    ok: false,
    erro: `Não foi possível salvar em public.${tabela}. Execute supabase/migrar_cupons_achados.sql no SQL Editor do Supabase.`,
    colunasFaltando,
  };
}

export async function listarCuponsSupabase(): Promise<CupomEmpresa[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('cupons')
      .select('*')
      .order('criado_em', { ascending: false });
    if (error) {
      registrarAvisoSupabase('listarCuponsSupabase', error.message);
      return null;
    }
    if (!Array.isArray(data)) return [];
    return data
      .filter((row: any) => {
        if (!row?.id || !(row?.comercio_id || row?.empresa_id)) return false;
        if (row.id === 'cupom-config-atual') return false;
        const tipo = String(row.tipo_registro || '').toLowerCase();
        if (tipo === 'config' || tipo === 'resgate') return false;
        return true;
      })
      .map((row: any) => {
        const codigo = String(row.codigo || '').trim();
        const linkBruto = row.link_url || row.link ? String(row.link_url || row.link).trim() : '';
        const codUpper = codigo.toUpperCase();
        const linkFinal =
          linkBruto ||
          (codUpper === 'RACE20' || codUpper === 'INDAIA20'
            ? 'https://www.raceindaiatuba.com.br'
            : '');
        const statusBruto = String(row.status_aprovacao || row.status || '').toLowerCase();
        const pausado = Boolean(row.pausado) || statusBruto === 'pausado';
        const statusAprovacao: 'pendente' | 'aprovado' | 'pausado' | 'vencido' = pausado
          ? 'pausado'
          : statusBruto === 'pendente' || statusBruto === 'vencido' || statusBruto === 'aprovado'
            ? (statusBruto as 'pendente' | 'aprovado' | 'vencido')
            : 'aprovado';
        const foto = row.comercio_foto || row.comercio_logo;
        return {
          id: String(row.id),
          comercioId: String(row.comercio_id || row.empresa_id || ''),
          comercioNome: String(row.comercio_nome || ''),
          comercioFoto: foto ? String(foto) : undefined,
          comercioCategoria: row.comercio_categoria ? String(row.comercio_categoria) : undefined,
          comercioWhatsapp: row.comercio_whatsapp ? String(row.comercio_whatsapp) : undefined,
          comercioBairro: row.comercio_bairro ? String(row.comercio_bairro) : undefined,
          planoComercio: (row.plano_comercio === 'rubi' ? 'rubi' : 'ouro') as ('ouro' | 'rubi'),
          titulo: String(row.titulo || ''),
          desconto: String(row.desconto || ''),
          codigo,
          validade: normalizarDataValidade(String(row.validade || row.data_cupom || '')),
          regras: row.regras ? String(row.regras) : undefined,
          ...(linkFinal ? { linkUrl: linkFinal } : {}),
          statusAprovacao,
          pausado,
          criadoEm: String(row.criado_em || new Date().toISOString()),
        };
      });
  } catch (err) {
    registrarAvisoSupabase('listarCuponsSupabase', err instanceof Error ? err.message : '');
    return null;
  }
}

export async function salvarCupomSupabase(
  cupom: CupomEmpresa
): Promise<{ ok: boolean; erro?: string; colunasFaltando?: string[]; aviso?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Banco de dados Supabase não configurado no servidor.' };
  }
  try {
    const validadeNorm = normalizarDataValidade(cupom.validade);
    const dataCupom = validadeNorm || new Date().toISOString().slice(0, 10);
    return await upsertComRetryColunasOpcionais(
      'cupons',
      {
        id: cupom.id,
        comercio_id: cupom.comercioId,
        comercio_nome: cupom.comercioNome,
        comercio_foto: cupom.comercioFoto || null,
        comercio_categoria: cupom.comercioCategoria || null,
        comercio_whatsapp: cupom.comercioWhatsapp || null,
        comercio_bairro: cupom.comercioBairro || null,
        plano_comercio: cupom.planoComercio || 'ouro',
        data_cupom: dataCupom,
        titulo: cupom.titulo,
        desconto: cupom.desconto,
        codigo: cupom.codigo,
        validade: validadeNorm,
        regras: cupom.regras || null,
        link_url: cupom.linkUrl || null,
        status_aprovacao: cupom.pausado ? 'pausado' : cupom.statusAprovacao || 'pendente',
        pausado: Boolean(cupom.pausado),
        criado_em: cupom.criadoEm || new Date().toISOString(),
        tipo_registro: 'cupom',
      },
      'salvarCupomSupabase'
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao salvar cupom no banco.';
    registrarAvisoSupabase('salvarCupomSupabase', msg);
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function excluirCupomSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Banco de dados Supabase não configurado no servidor.' };
  }
  try {
    const { error } = await supabaseAdmin.from('cupons').delete().eq('id', id);
    if (error) {
      registrarAvisoSupabase('excluirCupomSupabase', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao excluir cupom no banco.';
    registrarAvisoSupabase('excluirCupomSupabase', msg);
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function listarAchadosSupabase(): Promise<AchadoIndaiatuba[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('achados')
      .select('*')
      .order('criado_em', { ascending: false });
    if (error) {
      registrarAvisoSupabase('listarAchadosSupabase', error.message);
      return null;
    }
    if (!Array.isArray(data)) return [];
    return data
      .filter((row: any) => row?.id && (row?.comercio_id || row?.empresa_id))
      .map((row: any) => {
        const titulo = String(row.titulo || '');
        const linkBruto = row.link_url || row.link ? String(row.link_url || row.link).trim() : '';
        const linkFinal =
          linkBruto ||
          (/race|corrida/i.test(titulo) ? 'https://www.raceindaiatuba.com.br' : '');
        const statusBruto = String(row.status_aprovacao || row.status || '').toLowerCase();
        const statusAprovacao: 'pendente' | 'aprovado' | 'pausado' | 'vencido' =
          statusBruto === 'pendente' || statusBruto === 'pausado' || statusBruto === 'vencido'
            ? (statusBruto as 'pendente' | 'pausado' | 'vencido')
            : 'aprovado';
        const fotoCom = row.comercio_foto || row.comercio_logo;
        return {
          id: String(row.id),
          comercioId: String(row.comercio_id || row.empresa_id || ''),
          comercioNome: String(row.comercio_nome || ''),
          comercioFoto: fotoCom ? String(fotoCom) : undefined,
          comercioBairro: row.comercio_bairro ? String(row.comercio_bairro) : undefined,
          comercioCategoria: row.comercio_categoria ? String(row.comercio_categoria) : undefined,
          comercioWhatsapp: row.comercio_whatsapp ? String(row.comercio_whatsapp) : undefined,
          planoComercio: (row.plano_comercio === 'rubi' ? 'rubi' : 'ouro') as ('ouro' | 'rubi'),
          titulo,
          foto: String(row.foto || ''),
          precoAntigo: Number(row.preco_antigo || 0),
          precoNovo: Number(row.preco_novo || 0),
          descontoPercentual: Number(row.desconto_percentual || 0),
          validade: normalizarDataValidade(String(row.validade || '')),
          ...(linkFinal ? { linkUrl: linkFinal } : {}),
          statusAprovacao,
          criadoEm: String(row.criado_em || new Date().toISOString()),
        };
      });
  } catch (err) {
    registrarAvisoSupabase('listarAchadosSupabase', err instanceof Error ? err.message : '');
    return null;
  }
}

export async function salvarAchadoSupabase(
  achado: AchadoIndaiatuba
): Promise<{ ok: boolean; erro?: string; colunasFaltando?: string[]; aviso?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Banco de dados Supabase não configurado no servidor.' };
  }
  try {
    const validadeNorm = normalizarDataValidade(achado.validade);
    return await upsertComRetryColunasOpcionais(
      'achados',
      {
        id: achado.id,
        comercio_id: achado.comercioId,
        comercio_nome: achado.comercioNome,
        comercio_foto: achado.comercioFoto || null,
        comercio_bairro: achado.comercioBairro || null,
        comercio_categoria: achado.comercioCategoria || null,
        comercio_whatsapp: achado.comercioWhatsapp || null,
        plano_comercio: achado.planoComercio || 'ouro',
        titulo: achado.titulo,
        foto: achado.foto,
        preco_antigo: achado.precoAntigo,
        preco_novo: achado.precoNovo,
        desconto_percentual: achado.descontoPercentual,
        validade: validadeNorm,
        link_url: achado.linkUrl || null,
        status_aprovacao: achado.statusAprovacao || 'pendente',
        criado_em: achado.criadoEm || new Date().toISOString(),
      },
      'salvarAchadoSupabase'
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao salvar achado no banco.';
    registrarAvisoSupabase('salvarAchadoSupabase', msg);
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function excluirAchadoSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Banco de dados Supabase não configurado no servidor.' };
  }
  try {
    const { error } = await supabaseAdmin.from('achados').delete().eq('id', id);
    if (error) {
      registrarAvisoSupabase('excluirAchadoSupabase', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao excluir achado no banco.';
    registrarAvisoSupabase('excluirAchadoSupabase', msg);
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function removerCupomConfigSupabase(): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin
      .from('cupons')
      .delete()
      .eq('id', 'cupom-config-atual');
    if (error) registrarAvisoSupabase('removerCupomConfig', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function buscarSorteioConfigHojeSupabase(
  hoje: string
): Promise<SorteioRelampagoEstado | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('sorteios')
      .select('data_sorteio, premio, horario, ganhador_codigo, sorteado_em')
      .eq('id', `sorteio-config-${hoje}`)
      .eq('tipo_registro', 'config')
      .maybeSingle();
    if (error) {
      registrarAvisoSupabase('buscarSorteioConfigHoje', error.message);
      return null;
    }
    if (!data || !data.premio || !String(data.premio).trim()) return null;

    const { data: partRows } = await supabaseAdmin
      .from('sorteios')
      .select('visitante_id')
      .eq('data_sorteio', hoje)
      .eq('tipo_registro', 'participacao');
    const participantesIds = Array.isArray(partRows)
      ? partRows
          .map((r) => (r.visitante_id ? String(r.visitante_id) : ''))
          .filter(Boolean)
      : [];

    return {
      data: String(data.data_sorteio || hoje),
      premio: String(data.premio),
      horario: String(data.horario || '21h00'),
      participantesIds,
      totalParticipantes: participantesIds.length,
      ganhadorCodigo: data.ganhador_codigo ? String(data.ganhador_codigo) : undefined,
      sorteadoEm: data.sorteado_em ? String(data.sorteado_em) : undefined,
    };
  } catch {
    return null;
  }
}

export async function removerSorteioConfigSupabase(hoje: string): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin
      .from('sorteios')
      .delete()
      .eq('id', `sorteio-config-${hoje}`);
    if (error) registrarAvisoSupabase('removerSorteioConfig', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function salvarSorteioParticipacaoSupabase(
  sorteio: SorteioRelampagoEstado,
  visitanteId: string,
  usuarioId?: string
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin.from('sorteios').upsert(
      {
        id: `part-${sorteio.data}-${visitanteId}`,
        data_sorteio: sorteio.data,
        premio: sorteio.premio,
        horario: sorteio.horario,
        usuario_id: usuarioId || null,
        visitante_id: visitanteId,
        tipo_registro: 'participacao',
        criado_em: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) registrarAvisoSupabase('salvarSorteioParticipacao', error.message);
    return !error;
  } catch {
    return false;
  }
}

export interface FundoMonetizacaoSupabaseRow {
  id: string;
  mes_referencia: string;
  receita_planos_mes: number;
  percentual_fundo: number;
  atualizado_em?: string | null;
  ultimo_fechamento_em?: string | null;
  ultimo_valor_distribuido?: number | null;
  ultimo_total_pontos?: number | null;
}

export async function buscarFundoMonetizacaoSupabase(
  mesReferencia: string
): Promise<FundoMonetizacaoSupabaseRow | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('fundo_monetizacao')
      .select('*')
      .eq('id', `fundo-${mesReferencia}`)
      .maybeSingle();
    if (error || !data) {
      return null;
    }
    return data as FundoMonetizacaoSupabaseRow;
  } catch {
    return null;
  }
}

export async function salvarFundoMonetizacaoSupabase(
  row: FundoMonetizacaoSupabaseRow
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin
      .from('fundo_monetizacao')
      .upsert(row, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase('salvarFundoMonetizacao', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface ServicoSupabaseRow {
  id: string;
  usuario_id?: string | null;
  nome: string;
  profissao: string;
  descricao: string;
  bairros: string;
  whatsapp: string;
  preco_a_partir?: string | null;
  foto_profissional?: string | null;
  foto?: string | null;
  fotos?: string[] | null;
  video_url?: string | null;
  video_duracao_seg?: number | null;
  plano_destaque?: 'basico' | 'ouro' | 'rubi' | null;
  status_aprovacao?: 'pendente' | 'aprovado' | 'rejeitado' | null;
  pausado?: boolean | null;
  visualizacoes?: number | null;
  contatos_whatsapp?: number | null;
  indicado_por?: string | null;
  representante_codigo?: string | null;
  codigo_indicacao?: string | null;
  senha_hash?: string | null;
  criado_em: string;
}

function erroTabelaServicosAusente(mensagem?: string): boolean {
  const m = String(mensagem || '').toLowerCase();
  return (
    m.includes('could not find the table') ||
    m.includes('schema cache') ||
    m.includes('does not exist')
  );
}

function normalizarFotosRow(fotosRaw: unknown, fotoLegacy: string | null): string[] {
  const lista: string[] = [];
  if (Array.isArray(fotosRaw)) {
    for (const item of fotosRaw) {
      if (typeof item === 'string' && item.trim() && !lista.includes(item.trim())) {
        lista.push(item.trim());
        if (lista.length >= 4) break;
      }
    }
  }
  if (lista.length === 0 && fotoLegacy && fotoLegacy.trim()) {
    lista.push(fotoLegacy.trim());
  }
  return lista;
}

function rowPublicacaoParaServico(row: Record<string, unknown>): ServicoSupabaseRow | null {
  const id = typeof row.id === 'string' ? row.id : '';
  if (!id) return null;
  let meta: Partial<ServicoSupabaseRow> = {};
  if (Array.isArray(row.video_roteiro) && typeof row.video_roteiro[0] === 'string') {
    try {
      const parsed = JSON.parse(row.video_roteiro[0]);
      if (parsed && typeof parsed === 'object') meta = parsed as Partial<ServicoSupabaseRow>;
    } catch {
      meta = {};
    }
  }
  const nome =
    (typeof meta.nome === 'string' && meta.nome) ||
    (typeof row.titulo === 'string' && row.titulo) ||
    '';
  if (!nome) return null;
  const fotoLegacy =
    typeof meta.foto === 'string' && meta.foto.trim()
      ? meta.foto.trim()
      : typeof row.midia_url === 'string' && row.midia_url.trim()
        ? row.midia_url.trim()
        : null;
  const fotosNorm = normalizarFotosRow(meta.fotos, fotoLegacy);
  const capaFinal = fotosNorm[0] || fotoLegacy || null;
  const durRaw = Number(meta.video_duracao_seg);
  const videoDur =
    Number.isFinite(durRaw) && durRaw > 0 && durRaw <= 60 ? Math.round(durRaw) : null;
  return {
    id,
    usuario_id: typeof meta.usuario_id === 'string' ? meta.usuario_id : null,
    nome,
    profissao:
      (typeof meta.profissao === 'string' && meta.profissao) ||
      (typeof row.categoria === 'string' && row.categoria) ||
      'Outro',
    descricao:
      (typeof meta.descricao === 'string' && meta.descricao) ||
      (typeof row.texto === 'string' && row.texto) ||
      '',
    bairros:
      (typeof meta.bairros === 'string' && meta.bairros) ||
      (typeof row.endereco === 'string' && row.endereco) ||
      '',
    whatsapp: typeof meta.whatsapp === 'string' ? meta.whatsapp : '',
    preco_a_partir:
      typeof meta.preco_a_partir === 'string' ? meta.preco_a_partir : null,
    foto_profissional:
      typeof meta.foto_profissional === 'string' && meta.foto_profissional.trim()
        ? meta.foto_profissional.trim()
        : null,
    foto: capaFinal,
    fotos: fotosNorm.length > 0 ? fotosNorm : null,
    video_url:
      typeof meta.video_url === 'string' && meta.video_url.trim()
        ? meta.video_url.trim()
        : null,
    video_duracao_seg: videoDur,
    plano_destaque:
      meta.plano_destaque === 'ouro' || meta.plano_destaque === 'rubi'
        ? meta.plano_destaque
        : 'basico',
    status_aprovacao:
      meta.status_aprovacao === 'aprovado' || meta.status_aprovacao === 'rejeitado'
        ? meta.status_aprovacao
        : 'pendente',
    pausado: Boolean(meta.pausado),
    visualizacoes: Math.max(0, Number(meta.visualizacoes || 0)),
    contatos_whatsapp: Math.max(0, Number(meta.contatos_whatsapp || 0)),
    indicado_por:
      typeof meta.indicado_por === 'string' && meta.indicado_por.trim()
        ? meta.indicado_por.trim().toUpperCase()
        : null,
    representante_codigo:
      typeof meta.representante_codigo === 'string' && meta.representante_codigo.trim()
        ? meta.representante_codigo.trim().toUpperCase()
        : null,
    codigo_indicacao:
      typeof meta.codigo_indicacao === 'string' && meta.codigo_indicacao.trim()
        ? meta.codigo_indicacao.trim().toUpperCase()
        : null,
    senha_hash:
      typeof meta.senha_hash === 'string' && meta.senha_hash.trim()
        ? meta.senha_hash.trim()
        : null,
    criado_em:
      typeof meta.criado_em === 'string' && meta.criado_em
        ? meta.criado_em
        : typeof row.criado_em === 'string' && row.criado_em
          ? row.criado_em
          : new Date().toISOString(),
  };
}

function servicoParaRowPublicacao(row: ServicoSupabaseRow): Record<string, unknown> {
  const fotosNorm = normalizarFotosRow(row.fotos, row.foto || null);
  const capaFinal = fotosNorm[0] || row.foto || null;
  const durRaw = Number(row.video_duracao_seg);
  const videoDur =
    row.video_url && Number.isFinite(durRaw) && durRaw > 0 && durRaw <= 60
      ? Math.round(durRaw)
      : null;
  const payload = {
    id: row.id,
    usuario_id: row.usuario_id || null,
    nome: row.nome,
    profissao: row.profissao,
    descricao: row.descricao,
    bairros: row.bairros,
    whatsapp: row.whatsapp,
    preco_a_partir: row.preco_a_partir || null,
    foto_profissional:
      typeof row.foto_profissional === 'string' && row.foto_profissional.trim()
        ? row.foto_profissional.trim()
        : null,
    foto: capaFinal,
    fotos: fotosNorm,
    video_url: row.video_url || null,
    video_duracao_seg: videoDur,
    plano_destaque: row.plano_destaque || 'basico',
    status_aprovacao: row.status_aprovacao || 'pendente',
    pausado: Boolean(row.pausado),
    visualizacoes: Math.max(0, Number(row.visualizacoes || 0)),
    contatos_whatsapp: Math.max(0, Number(row.contatos_whatsapp || 0)),
    indicado_por:
      typeof row.indicado_por === 'string' && row.indicado_por.trim()
        ? row.indicado_por.trim().toUpperCase()
        : null,
    representante_codigo:
      typeof row.representante_codigo === 'string' && row.representante_codigo.trim()
        ? row.representante_codigo.trim().toUpperCase()
        : null,
    codigo_indicacao:
      typeof row.codigo_indicacao === 'string' && row.codigo_indicacao.trim()
        ? row.codigo_indicacao.trim().toUpperCase()
        : null,
    senha_hash:
      typeof row.senha_hash === 'string' && row.senha_hash.trim()
        ? row.senha_hash.trim()
        : null,
    criado_em: row.criado_em || new Date().toISOString(),
  };
  return {
    id: row.id,
    tipo: 'servico_autonomo',
    autor_nome: row.nome.slice(0, 120),
    categoria: row.profissao.slice(0, 80),
    endereco: row.bairros.slice(0, 200),
    titulo: row.nome.slice(0, 160),
    texto: row.descricao.slice(0, 800),
    midia_tipo: capaFinal ? 'imagem' : 'nenhuma',
    midia_url: capaFinal,
    video_roteiro: [JSON.stringify(payload)],
    criado_em: payload.criado_em,
  };
}

async function listarServicosFallbackPublicacoes(): Promise<ServicoSupabaseRow[] | null> {
  if (!supabaseAdmin) return null;
  const { data, error } = await supabaseAdmin
    .from('publicacoes')
    .select('id, tipo, autor_nome, categoria, endereco, titulo, texto, midia_tipo, midia_url, video_roteiro, criado_em')
    .eq('tipo', 'servico_autonomo')
    .order('criado_em', { ascending: true });
  if (error || !Array.isArray(data)) {
    if (error) registrarAvisoSupabase('listarServicosFallback', error.message);
    return null;
  }
  const lista: ServicoSupabaseRow[] = [];
  for (const r of data) {
    const s = rowPublicacaoParaServico(r as Record<string, unknown>);
    if (s) lista.push(s);
  }
  return lista;
}

export async function listarServicosSupabase(): Promise<ServicoSupabaseRow[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('servicos')
      .select('*')
      .order('criado_em', { ascending: true });
    if (error) {
      if (erroTabelaServicosAusente(error.message)) {
        return await listarServicosFallbackPublicacoes();
      }
      registrarAvisoSupabase('listarServicos', error.message);
      return null;
    }
    if (!Array.isArray(data)) return null;
    return data as ServicoSupabaseRow[];
  } catch {
    return null;
  }
}

export async function listarServicosPorUsuarioSupabase(
  usuarioId: string
): Promise<ServicoSupabaseRow[] | null> {
  if (!supabaseAdmin || !usuarioId) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('servicos')
      .select('*')
      .eq('usuario_id', usuarioId)
      .order('criado_em', { ascending: false });
    if (error) {
      if (erroTabelaServicosAusente(error.message)) {
        const todos = await listarServicosFallbackPublicacoes();
        if (!todos) return null;
        return todos
          .filter((s) => s.usuario_id === usuarioId)
          .sort((a, b) => (Date.parse(b.criado_em) || 0) - (Date.parse(a.criado_em) || 0));
      }
      registrarAvisoSupabase('listarServicosPorUsuario', error.message);
      return null;
    }
    if (!Array.isArray(data)) return null;
    return data as ServicoSupabaseRow[];
  } catch {
    return null;
  }
}

export async function buscarServicoPorIdSupabase(
  id: string
): Promise<ServicoSupabaseRow | null> {
  if (!supabaseAdmin || !id) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('servicos')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      if (erroTabelaServicosAusente(error.message)) {
        const { data: pubData, error: pubErr } = await supabaseAdmin
          .from('publicacoes')
          .select('id, tipo, autor_nome, categoria, endereco, titulo, texto, midia_tipo, midia_url, video_roteiro, criado_em')
          .eq('tipo', 'servico_autonomo')
          .eq('id', id)
          .maybeSingle();
        if (pubErr || !pubData) return null;
        return rowPublicacaoParaServico(pubData as Record<string, unknown>);
      }
      return null;
    }
    if (!data) return null;
    return data as ServicoSupabaseRow;
  } catch {
    return null;
  }
}

function extrairColunaAusenteServicos(mensagem?: string): string | null {
  if (!mensagem) return null;
  const m1 = mensagem.match(/Could not find the ['"]([a-z0-9_]+)['"] column/i);
  if (m1?.[1]) return m1[1];
  const m2 = mensagem.match(
    /column ["']?([a-z0-9_]+)["']? of relation ["']?(?:public\.)?servicos["']? does not exist/i
  );
  if (m2?.[1]) return m2[1];
  const m3 = mensagem.match(/column (?:public\.)?servicos\.([a-z0-9_]+) does not exist/i);
  return m3?.[1] || null;
}

export async function salvarServicoSupabase(
  row: ServicoSupabaseRow
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const payload: Record<string, unknown> = { ...(row as unknown as Record<string, unknown>) };
    const opcionais = new Set(['indicado_por', 'representante_codigo', 'codigo_indicacao']);
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      const { error } = await supabaseAdmin
        .from('servicos')
        .upsert(payload, { onConflict: 'id' });
      if (!error) return { ok: true };
      if (erroTabelaServicosAusente(error.message)) {
        const { error: pubErr } = await supabaseAdmin
          .from('publicacoes')
          .upsert(servicoParaRowPublicacao(row), { onConflict: 'id' });
        if (pubErr) {
          registrarAvisoSupabase('salvarServicoFallback', pubErr.message);
          return { ok: false, erro: traduzirErroSupabase(pubErr.message) };
        }
        return { ok: true };
      }
      const colAusente = extrairColunaAusenteServicos(error.message);
      if (colAusente && opcionais.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      registrarAvisoSupabase('salvarServico', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, erro: 'Não foi possível salvar serviço no Supabase.' };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function atualizarServicoSupabase(
  id: string,
  campos: Partial<ServicoSupabaseRow>
): Promise<{ ok: boolean; linhas?: number; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, linhas: 0, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const payload: Record<string, unknown> = { ...(campos as Record<string, unknown>) };
    const opcionais = new Set(['indicado_por', 'representante_codigo', 'codigo_indicacao']);
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      if (Object.keys(payload).length === 0) return { ok: true, linhas: 1 };
      const { data, error } = await supabaseAdmin
        .from('servicos')
        .update(payload)
        .eq('id', id)
        .select('id');
      if (!error) {
        return { ok: true, linhas: Array.isArray(data) ? data.length : 0 };
      }
      if (erroTabelaServicosAusente(error.message)) {
        const atual = await buscarServicoPorIdSupabase(id);
        if (!atual) return { ok: true, linhas: 0 };
        const mesclado: ServicoSupabaseRow = { ...atual, ...campos };
        const { error: pubErr } = await supabaseAdmin
          .from('publicacoes')
          .upsert(servicoParaRowPublicacao(mesclado), { onConflict: 'id' });
        if (pubErr) {
          registrarAvisoSupabase('atualizarServicoFallback', pubErr.message);
          return { ok: false, linhas: 0, erro: traduzirErroSupabase(pubErr.message) };
        }
        return { ok: true, linhas: 1 };
      }
      const colAusente = extrairColunaAusenteServicos(error.message);
      if (colAusente && opcionais.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      registrarAvisoSupabase('atualizarServico', error.message);
      return { ok: false, linhas: 0, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, linhas: 0, erro: 'Não foi possível atualizar serviço no Supabase.' };
  } catch (err) {
    return {
      ok: false,
      linhas: 0,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function incrementarContatoWhatsappServicoSupabase(
  id: string
): Promise<number | null> {
  if (!supabaseAdmin || !id) return null;
  try {
    const atual = await buscarServicoPorIdSupabase(id);
    if (!atual) return null;
    const novoTotal = Math.max(0, Number(atual.contatos_whatsapp || 0)) + 1;
    const res = await atualizarServicoSupabase(id, { contatos_whatsapp: novoTotal });
    if (!res.ok) return null;
    return novoTotal;
  } catch {
    return null;
  }
}

export async function incrementarVisualizacaoServicoSupabase(
  id: string
): Promise<number | null> {
  if (!supabaseAdmin || !id) return null;
  try {
    const atual = await buscarServicoPorIdSupabase(id);
    if (!atual) return null;
    const novoTotal = Math.max(0, Number(atual.visualizacoes || 0)) + 1;
    const res = await atualizarServicoSupabase(id, { visualizacoes: novoTotal });
    if (!res.ok) return null;
    return novoTotal;
  } catch {
    return null;
  }
}

export async function excluirServicoSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const { error } = await supabaseAdmin.from('servicos').delete().eq('id', id);
    if (error) {
      if (erroTabelaServicosAusente(error.message)) {
        const { error: pubErr } = await supabaseAdmin
          .from('publicacoes')
          .delete()
          .eq('tipo', 'servico_autonomo')
          .eq('id', id);
        if (pubErr) {
          registrarAvisoSupabase('excluirServicoFallback', pubErr.message);
          return { ok: false, erro: traduzirErroSupabase(pubErr.message) };
        }
        return { ok: true };
      }
      registrarAvisoSupabase('excluirServico', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export interface RepresentanteSupabaseRow {
  id?: string;
  usuario_id?: string | null;
  nome: string;
  whatsapp: string;
  regiao?: string | null;
  bairro_cidade?: string | null;
  chave_pix?: string | null;
  login?: string | null;
  email?: string | null;
  foto?: string | null;
  senha?: string | null;
  codigo: string;
  status?: string | null;
  status_aprovacao?: 'pendente' | 'aprovado' | 'rejeitado' | 'recusado' | null;
  ativo?: boolean | null;
  aprovado?: boolean | null;
  criado_em?: string | null;
  aprovado_em?: string | null;
  recusado_em?: string | null;
  motivo_recusa?: string | null;
  indicado_por?: string | null;
  representante_codigo?: string | null;
  codigo_indicacao?: string | null;
}

export interface ComissaoRepresentanteSupabaseRow {
  id: string;
  representante_id: string;
  representante_codigo: string;
  comercio_id: string;
  comercio_nome: string;
  pedido_plano_id?: string | null;
  plano: 'ouro' | 'rubi';
  tipo_venda: 'primeira_venda' | 'renovacao';
  valor_plano: number;
  percentual: number;
  valor_comissao: number;
  status: 'a_receber' | 'paga';
  criado_em: string;
  paga_em?: string | null;
}

const UUID_REGEX_REP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function ehUuidValido(valor?: string | null): boolean {
  return Boolean(valor && UUID_REGEX_REP.test(String(valor).trim()));
}

const COLUNAS_PERMITIDAS_REPRESENTANTES = new Set([
  'id',
  'nome',
  'whatsapp',
  'bairro_cidade',
  'regiao',
  'chave_pix',
  'login',
  'senha',
  'status',
  'codigo',
  'usuario_id',
  'aprovado_em',
  'recusado_em',
  'email',
  'foto',
  'status_aprovacao',
  'ativo',
  'aprovado',
  'motivo_recusa',
  'criado_em',
  'indicado_por',
  'representante_codigo',
  'codigo_indicacao',
]);

function sanitizarPayloadRepresentanteSupabase(
  dados: Partial<RepresentanteSupabaseRow>,
  opcoes?: { permitirId?: boolean }
): Record<string, unknown> {
  const saida: Record<string, unknown> = {};
  for (const [chave, valor] of Object.entries(dados)) {
    if (!COLUNAS_PERMITIDAS_REPRESENTANTES.has(chave)) continue;
    if (valor === undefined) continue;
    if (chave === 'id') {
      if (!opcoes?.permitirId || !ehUuidValido(String(valor || ''))) continue;
    }
    if (chave === 'usuario_id' && valor !== null && !ehUuidValido(String(valor || ''))) {
      // Nunca enviar id sintético (ex: rep-...) para possível coluna uuid
      if (String(valor).startsWith('rep-')) continue;
    }
    saida[chave] = valor;
  }
  return saida;
}

function extrairColunaAusenteRepresentantes(mensagem?: string): string | null {
  if (!mensagem) return null;
  const match = mensagem.match(
    /Could not find the ['"]([a-z0-9_]+)['"] column/i
  );
  if (match?.[1]) return match[1];
  const matchPg = mensagem.match(
    /column ["']?([a-z0-9_]+)["']? of relation ["']?(?:public\.)?representantes["']? does not exist/i
  );
  if (matchPg?.[1]) return matchPg[1];
  const matchDot = mensagem.match(
    /column (?:public\.)?representantes\.([a-z0-9_]+) does not exist/i
  );
  return matchDot?.[1] || null;
}

function escaparPadraoIlike(valor: string): string {
  return valor.replace(/[\\%_]/g, '\\$&');
}

export async function listarRepresentantesSupabaseResultado(): Promise<{
  rows: RepresentanteSupabaseRow[] | null;
  erro?: string;
}> {
  if (!supabaseAdmin) {
    return {
      rows: null,
      erro: 'Supabase sem chave de administração (SUPABASE_SERVICE_ROLE_KEY).',
    };
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('representantes')
      .select('*')
      .order('criado_em', { ascending: false });
    if (error) {
      const msgLower = (error.message || '').toLowerCase();
      if (msgLower.includes('criado_em') || msgLower.includes('column')) {
        // Fallback caso criado_em não exista na tabela
        const fallback = await supabaseAdmin.from('representantes').select('*');
        if (!fallback.error) {
          const rows = (fallback.data || []) as RepresentanteSupabaseRow[];
          rows.sort((a, b) => {
            const ta =
              Date.parse(
                String(
                  a.criado_em || (a as { created_at?: string }).created_at || a.aprovado_em || ''
                )
              ) || 0;
            const tb =
              Date.parse(
                String(
                  b.criado_em || (b as { created_at?: string }).created_at || b.aprovado_em || ''
                )
              ) || 0;
            return tb - ta;
          });
          return { rows };
        }
        registrarAvisoSupabase('listarRepresentantes', fallback.error.message);
        return { rows: null, erro: traduzirErroSupabase(fallback.error.message) };
      }
      registrarAvisoSupabase('listarRepresentantes', error.message);
      return { rows: null, erro: traduzirErroSupabase(error.message) };
    }
    return { rows: (data || []) as RepresentanteSupabaseRow[] };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    registrarAvisoSupabase('listarRepresentantes', msg);
    return { rows: null, erro: traduzirErroSupabase(msg) };
  }
}

export async function listarRepresentantesSupabase(): Promise<RepresentanteSupabaseRow[] | null> {
  const res = await listarRepresentantesSupabaseResultado();
  return res.rows;
}

export async function buscarRepresentanteFlexivelSupabase(params: {
  id?: string | null;
  codigo?: string | null;
  login?: string | null;
  email?: string | null;
  usuarioId?: string | null;
}): Promise<RepresentanteSupabaseRow | null> {
  if (!supabaseAdmin) return null;
  const idLimpo = String(params.id || '').trim();
  const codigoLimpo = String(params.codigo || '').trim().toUpperCase();
  const loginLimpo = String(params.login || '').trim().toLowerCase();
  const emailLimpo = String(params.email || '').trim().toLowerCase();
  const usuarioIdLimpo = String(params.usuarioId || '').trim();

  try {
    if (ehUuidValido(idLimpo)) {
      const { data } = await supabaseAdmin
        .from('representantes')
        .select('*')
        .eq('id', idLimpo)
        .maybeSingle();
      if (data) return data as RepresentanteSupabaseRow;
    }

    if (codigoLimpo) {
      const { data, error } = await supabaseAdmin
        .from('representantes')
        .select('*')
        .ilike('codigo', escaparPadraoIlike(codigoLimpo))
        .maybeSingle();
      if (
        !error &&
        data &&
        String((data as RepresentanteSupabaseRow).codigo || '')
          .trim()
          .toUpperCase() === codigoLimpo
      ) {
        return data as RepresentanteSupabaseRow;
      }
    }

    if (loginLimpo) {
      const { data, error } = await supabaseAdmin
        .from('representantes')
        .select('*')
        .ilike('login', escaparPadraoIlike(loginLimpo))
        .maybeSingle();
      if (
        !error &&
        data &&
        String((data as RepresentanteSupabaseRow).login || '')
          .trim()
          .toLowerCase() === loginLimpo
      ) {
        return data as RepresentanteSupabaseRow;
      }
    }

    if (emailLimpo) {
      const { data, error } = await supabaseAdmin
        .from('representantes')
        .select('*')
        .ilike('email', escaparPadraoIlike(emailLimpo))
        .maybeSingle();
      if (
        !error &&
        data &&
        String((data as RepresentanteSupabaseRow).email || '')
          .trim()
          .toLowerCase() === emailLimpo
      ) {
        return data as RepresentanteSupabaseRow;
      }
    }

    if (ehUuidValido(usuarioIdLimpo)) {
      const { data, error } = await supabaseAdmin
        .from('representantes')
        .select('*')
        .eq('usuario_id', usuarioIdLimpo)
        .maybeSingle();
      if (!error && data) return data as RepresentanteSupabaseRow;
    }

    const todos = await listarRepresentantesSupabase();
    if (Array.isArray(todos)) {
      const encontrado = todos.find((r) => {
        if (idLimpo && String(r.id || '') === idLimpo) return true;
        if (codigoLimpo && String(r.codigo || '').trim().toUpperCase() === codigoLimpo) return true;
        if (loginLimpo && String(r.login || '').trim().toLowerCase() === loginLimpo) return true;
        if (emailLimpo && String(r.email || '').trim().toLowerCase() === emailLimpo) return true;
        if (usuarioIdLimpo && String(r.usuario_id || '') === usuarioIdLimpo) return true;
        return false;
      });
      if (encontrado) return encontrado;
    }
    return null;
  } catch {
    return null;
  }
}

export async function buscarRepresentantePorUsuarioSupabase(
  usuarioId: string,
  login?: string | null,
  email?: string | null
): Promise<RepresentanteSupabaseRow | null> {
  return buscarRepresentanteFlexivelSupabase({ usuarioId, login, email });
}

export async function buscarRepresentantePorCodigoSupabase(
  codigo: string
): Promise<RepresentanteSupabaseRow | null> {
  return buscarRepresentanteFlexivelSupabase({ codigo });
}

export async function buscarRepresentantePorIdSupabase(
  id: string
): Promise<RepresentanteSupabaseRow | null> {
  return buscarRepresentanteFlexivelSupabase({ id });
}

export async function salvarRepresentanteSupabase(
  row: RepresentanteSupabaseRow
): Promise<{ ok: boolean; row?: RepresentanteSupabaseRow; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração (SUPABASE_SERVICE_ROLE_KEY).' };
  }
  try {
    const payload = sanitizarPayloadRepresentanteSupabase(row, { permitirId: true });
    let usarUpsert = typeof payload.id === 'string' && ehUuidValido(payload.id);

    for (let tentativa = 0; tentativa < 25; tentativa++) {
      const query = usarUpsert
        ? supabaseAdmin.from('representantes').upsert(payload, { onConflict: 'id' }).select().single()
        : supabaseAdmin.from('representantes').insert(payload).select().single();
      const { data, error } = await query;

      if (!error && data) {
        return { ok: true, row: data as RepresentanteSupabaseRow };
      }

      const msg = error?.message || 'Erro ao salvar representante no Supabase.';
      const msgLower = msg.toLowerCase();
      const colAusente = extrairColunaAusenteRepresentantes(msg);
      if (colAusente && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      if (
        usarUpsert &&
        (msgLower.includes('on conflict') || msgLower.includes('no unique or exclusion constraint'))
      ) {
        usarUpsert = false;
        continue;
      }
      if (msgLower.includes('invalid input syntax for type uuid') && 'usuario_id' in payload) {
        delete payload.usuario_id;
        continue;
      }
      if (
        (msgLower.includes('check constraint') || msgLower.includes('representantes_status')) &&
        payload.status_aprovacao === 'rejeitado'
      ) {
        payload.status_aprovacao = 'recusado';
        continue;
      }
      if (
        (msgLower.includes('check constraint') || msgLower.includes('representantes_status')) &&
        payload.status === 'recusado'
      ) {
        payload.status = 'rejeitado';
        continue;
      }

      registrarAvisoSupabase('salvarRepresentante', msg);
      return { ok: false, erro: traduzirErroSupabase(msg) };
    }
    return { ok: false, erro: 'Não foi possível salvar o representante na tabela representantes do Supabase.' };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function atualizarRepresentanteSupabase(
  idOuFiltro: string | { id?: string; codigo?: string; login?: string; usuarioId?: string },
  campos: Partial<RepresentanteSupabaseRow>
): Promise<{ ok: boolean; linhas?: number; row?: RepresentanteSupabaseRow; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, linhas: 0, erro: 'Supabase sem chave de administração (SUPABASE_SERVICE_ROLE_KEY).' };
  }
  const filtro = typeof idOuFiltro === 'string' ? { id: idOuFiltro } : idOuFiltro;
  try {
    const rowReal = await buscarRepresentanteFlexivelSupabase(filtro);
    if (!rowReal) {
      return { ok: true, linhas: 0 };
    }

    const payload = sanitizarPayloadRepresentanteSupabase(campos, { permitirId: false });
    if (Object.keys(payload).length === 0) {
      return { ok: true, linhas: 1, row: rowReal };
    }

    const usarIdReal = Boolean(rowReal.id && ehUuidValido(String(rowReal.id)));
    const codigoReal = String(rowReal.codigo || filtro.codigo || '').trim().toUpperCase();

    for (let tentativa = 0; tentativa < 25; tentativa++) {
      let query = supabaseAdmin.from('representantes').update(payload);
      if (usarIdReal && rowReal.id) {
        query = query.eq('id', rowReal.id);
      } else if (codigoReal) {
        query = query.ilike('codigo', escaparPadraoIlike(codigoReal));
      } else if (rowReal.id) {
        query = query.eq('id', rowReal.id);
      }

      const { data, error } = await query.select();
      if (!error) {
        const atualizada =
          Array.isArray(data) && data.length > 0 ? (data[0] as RepresentanteSupabaseRow) : rowReal;
        return {
          ok: true,
          linhas: Array.isArray(data) ? data.length : 0,
          row: atualizada,
        };
      }

      const msg = error.message || '';
      const msgLower = msg.toLowerCase();
      const colAusente = extrairColunaAusenteRepresentantes(msg);
      if (colAusente && colAusente in payload) {
        delete payload[colAusente];
        if (Object.keys(payload).length === 0) {
          return { ok: true, linhas: 1, row: rowReal };
        }
        continue;
      }
      if (msgLower.includes('invalid input syntax for type uuid') && 'usuario_id' in payload) {
        delete payload.usuario_id;
        continue;
      }
      if (
        (msgLower.includes('check constraint') || msgLower.includes('status')) &&
        payload.status_aprovacao === 'rejeitado'
      ) {
        payload.status_aprovacao = 'recusado';
        continue;
      }
      if (
        (msgLower.includes('check constraint') || msgLower.includes('status')) &&
        payload.status === 'recusado'
      ) {
        payload.status = 'rejeitado';
        continue;
      }

      registrarAvisoSupabase('atualizarRepresentante', msg);
      return { ok: false, linhas: 0, erro: traduzirErroSupabase(msg) };
    }
    return { ok: false, linhas: 0, erro: 'Não foi possível atualizar o representante no Supabase.' };
  } catch (err) {
    return {
      ok: false,
      linhas: 0,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function excluirRepresentanteSupabase(params: {
  id?: string;
  codigo?: string;
  login?: string;
}): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const rowReal = await buscarRepresentanteFlexivelSupabase(params);
    if (!rowReal) {
      return { ok: true };
    }
    let query = supabaseAdmin.from('representantes').delete();
    if (rowReal.id && ehUuidValido(String(rowReal.id))) {
      query = query.eq('id', rowReal.id);
    } else if (rowReal.codigo) {
      query = query.ilike('codigo', rowReal.codigo);
    } else if (rowReal.id) {
      query = query.eq('id', rowReal.id);
    }
    const { error } = await query;
    if (error) {
      registrarAvisoSupabase('excluirRepresentante', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function listarComerciosPorRepresentanteCodigoSupabase(
  codigo: string
): Promise<UsuarioSupabaseRow[] | null> {
  const limpo = codigo.trim().toUpperCase();
  if (!supabaseAdmin || !limpo) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .ilike('representante_codigo', limpo)
      .order('data_cadastro', { ascending: false });
    if (error) {
      registrarAvisoSupabase('listarComerciosPorRepresentanteCodigo', error.message);
      return null;
    }
    return (data || []) as UsuarioSupabaseRow[];
  } catch {
    return null;
  }
}

export async function listarComissoesRepresentantesSupabase(): Promise<
  ComissaoRepresentanteSupabaseRow[] | null
> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('comissoes_representantes')
      .select('*')
      .order('criado_em', { ascending: false });
    if (error) {
      registrarAvisoSupabase('listarComissoesRepresentantes', error.message);
      return null;
    }
    return (data || []) as ComissaoRepresentanteSupabaseRow[];
  } catch {
    return null;
  }
}

export async function listarComissoesPorRepresentanteSupabase(
  representanteId: string,
  representanteCodigo?: string
): Promise<ComissaoRepresentanteSupabaseRow[] | null> {
  if (!supabaseAdmin) return null;
  const idLimpo = String(representanteId || '').trim();
  const codLimpo = String(representanteCodigo || '').trim().toUpperCase();
  if (!idLimpo && !codLimpo) return null;
  try {
    let query = supabaseAdmin
      .from('comissoes_representantes')
      .select('*');
    if (idLimpo && codLimpo) {
      query = query.or(`representante_id.eq.${idLimpo},representante_codigo.eq.${codLimpo}`);
    } else if (idLimpo) {
      query = query.eq('representante_id', idLimpo);
    } else {
      query = query.eq('representante_codigo', codLimpo);
    }
    const { data, error } = await query.order('criado_em', { ascending: false });
    if (error) {
      registrarAvisoSupabase('listarComissoesPorRepresentante', error.message);
      return null;
    }
    return (data || []) as ComissaoRepresentanteSupabaseRow[];
  } catch {
    return null;
  }
}

export async function excluirComissaoRepresentanteSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin || !id) {
    return { ok: false, erro: 'ID da comissão ou Supabase indisponível.' };
  }
  try {
    const { error } = await supabaseAdmin
      .from('comissoes_representantes')
      .delete()
      .eq('id', id);
    if (error) {
      registrarAvisoSupabase('excluirComissaoRepresentante', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}


export async function atualizarStatusComissaoSupabase(
  id: string,
  status: 'a_receber' | 'paga',
  pagaEm?: string | null
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin || !id) {
    return { ok: false, erro: 'ID da comissão ou Supabase indisponível.' };
  }
  const payload: { status: 'a_receber' | 'paga'; paga_em?: string | null } = {
    status,
    paga_em: status === 'paga' ? pagaEm || new Date().toISOString() : null,
  };
  try {
    const { error } = await supabaseAdmin
      .from('comissoes_representantes')
      .update(payload)
      .eq('id', id);
    if (error) {
      if ((error.message || '').toLowerCase().includes('paga_em')) {
        const retry = await supabaseAdmin
          .from('comissoes_representantes')
          .update({ status })
          .eq('id', id);
        if (!retry.error) return { ok: true };
        registrarAvisoSupabase('atualizarStatusComissao', retry.error.message);
        return { ok: false, erro: traduzirErroSupabase(retry.error.message) };
      }
      registrarAvisoSupabase('atualizarStatusComissao', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function salvarComissaoRepresentanteSupabase(
  row: ComissaoRepresentanteSupabaseRow
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const { error } = await supabaseAdmin
      .from('comissoes_representantes')
      .upsert(row, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase('salvarComissaoRepresentante', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function atualizarComissaoRepresentanteSupabase(
  id: string,
  campos: Partial<ComissaoRepresentanteSupabaseRow>
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const { error } = await supabaseAdmin
      .from('comissoes_representantes')
      .update(campos)
      .eq('id', id);
    if (error) {
      registrarAvisoSupabase('atualizarComissaoRepresentante', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

// =========================================================================
// 10. Criador Local, Tarefas para Ganhar Pontos e Bônus Comércio
// =========================================================================
export interface CriadorLocalSupabaseRow {
  id: string;
  usuario_id: string;
  nome: string;
  whatsapp: string;
  bairro: string;
  habilidades: string[];
  portfolio_url?: string | null;
  portfolio_foto?: string | null;
  chave_pix?: string | null;
  status_aprovacao: 'pendente' | 'aprovado' | 'rejeitado';
  criado_em: string;
  aprovado_em?: string | null;
}

export interface PedidoCriadorSupabaseRow {
  id: string;
  comercio_id: string;
  comercio_usuario_id?: string | null;
  comercio_nome: string;
  plano_comercio: 'ouro' | 'rubi';
  tipo_pedido: 'fotos_produtos' | 'video_curto' | 'banner';
  descricao: string;
  criador_id?: string | null;
  criador_nome?: string | null;
  valor_tarefa?: number | null;
  link_entrega?: string | null;
  status: 'pendente_adm' | 'atribuido' | 'entregue' | 'aprovado' | 'rejeitado';
  motivo_rejeicao?: string | null;
  saque_status: 'nao_solicitado' | 'solicitado' | 'pago';
  saque_chave_pix?: string | null;
  saque_pago_em?: string | null;
  criado_em: string;
  atualizado_em?: string | null;
}

export interface TarefaDivulgacaoSupabaseRow {
  id: string;
  titulo: string;
  descricao: string;
  pontos: number;
  prazo: string;
  ativa: boolean;
  criado_em: string;
}

export interface EnvioTarefaSupabaseRow {
  id: string;
  tarefa_id: string;
  tarefa_titulo: string;
  pontos: number;
  usuario_id: string;
  usuario_nome: string;
  prova_url?: string | null;
  prova_texto?: string | null;
  prova_foto?: string | null;
  status: 'aceita' | 'enviada' | 'aprovada' | 'recusada';
  motivo_recusa?: string | null;
  criado_em: string;
  enviado_em?: string | null;
  analisado_em?: string | null;
}

export interface BonusComercioSupabaseRow {
  id: string;
  indicador_id: string;
  indicador_nome: string;
  indicador_codigo: string;
  comercio_id: string;
  comercio_nome: string;
  pedido_plano_id?: string | null;
  plano: 'ouro' | 'rubi';
  valor_bonus: number;
  status: 'a_pagar' | 'pago';
  criado_em: string;
  pago_em?: string | null;
}

async function listarTabelaGenericaSupabase<T>(
  tabela: string,
  ordem = 'criado_em'
): Promise<T[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from(tabela)
      .select('*')
      .order(ordem, { ascending: false });
    if (error) {
      registrarAvisoSupabase(`listar:${tabela}`, error.message);
      return null;
    }
    return (data || []) as T[];
  } catch {
    return null;
  }
}

async function upsertTabelaGenericaSupabase(
  tabela: string,
  row: Record<string, unknown>
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase sem chave de administração.' };
  try {
    const { error } = await supabaseAdmin.from(tabela).upsert(row, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase(`upsert:${tabela}`, error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

async function atualizarTabelaGenericaSupabase(
  tabela: string,
  id: string,
  campos: Record<string, unknown>
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase sem chave de administração.' };
  try {
    const { error } = await supabaseAdmin.from(tabela).update(campos).eq('id', id);
    if (error) {
      registrarAvisoSupabase(`update:${tabela}`, error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

async function excluirTabelaGenericaSupabase(
  tabela: string,
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase sem chave de administração.' };
  try {
    const { error } = await supabaseAdmin.from(tabela).delete().eq('id', id);
    if (error) {
      registrarAvisoSupabase(`delete:${tabela}`, error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export const listarCriadoresSupabase = () =>
  listarTabelaGenericaSupabase<CriadorLocalSupabaseRow>('criadores_locais');
export const salvarCriadorSupabase = (row: CriadorLocalSupabaseRow) =>
  upsertTabelaGenericaSupabase('criadores_locais', row as unknown as Record<string, unknown>);
export const atualizarCriadorSupabase = (id: string, campos: Partial<CriadorLocalSupabaseRow>) =>
  atualizarTabelaGenericaSupabase('criadores_locais', id, campos as Record<string, unknown>);

export const listarPedidosCriadoresSupabase = () =>
  listarTabelaGenericaSupabase<PedidoCriadorSupabaseRow>('pedidos_criadores');
export const salvarPedidoCriadorSupabase = (row: PedidoCriadorSupabaseRow) =>
  upsertTabelaGenericaSupabase('pedidos_criadores', row as unknown as Record<string, unknown>);
export const atualizarPedidoCriadorSupabase = (
  id: string,
  campos: Partial<PedidoCriadorSupabaseRow>
) => atualizarTabelaGenericaSupabase('pedidos_criadores', id, campos as Record<string, unknown>);

export const listarTarefasDivulgacaoSupabase = () =>
  listarTabelaGenericaSupabase<TarefaDivulgacaoSupabaseRow>('tarefas_divulgacao');
export const salvarTarefaDivulgacaoSupabase = (row: TarefaDivulgacaoSupabaseRow) =>
  upsertTabelaGenericaSupabase('tarefas_divulgacao', row as unknown as Record<string, unknown>);
export const atualizarTarefaDivulgacaoSupabase = (
  id: string,
  campos: Partial<TarefaDivulgacaoSupabaseRow>
) => atualizarTabelaGenericaSupabase('tarefas_divulgacao', id, campos as Record<string, unknown>);
export const excluirTarefaDivulgacaoSupabase = (id: string) =>
  excluirTabelaGenericaSupabase('tarefas_divulgacao', id);

export const listarEnviosTarefasSupabase = () =>
  listarTabelaGenericaSupabase<EnvioTarefaSupabaseRow>('envios_tarefas');
export const salvarEnvioTarefaSupabase = (row: EnvioTarefaSupabaseRow) =>
  upsertTabelaGenericaSupabase('envios_tarefas', row as unknown as Record<string, unknown>);
export const atualizarEnvioTarefaSupabase = (id: string, campos: Partial<EnvioTarefaSupabaseRow>) =>
  atualizarTabelaGenericaSupabase('envios_tarefas', id, campos as Record<string, unknown>);

export const listarBonusComercioSupabase = () =>
  listarTabelaGenericaSupabase<BonusComercioSupabaseRow>('bonus_comercio');
export const salvarBonusComercioSupabase = (row: BonusComercioSupabaseRow) =>
  upsertTabelaGenericaSupabase('bonus_comercio', row as unknown as Record<string, unknown>);
export const atualizarBonusComercioSupabase = (
  id: string,
  campos: Partial<BonusComercioSupabaseRow>
) => atualizarTabelaGenericaSupabase('bonus_comercio', id, campos as Record<string, unknown>);

export interface PedidoPlanoSupabaseRow {
  id: string;
  comercio_id?: string | null;
  usuario_id?: string | null;
  nome_comercio: string;
  whatsapp: string;
  plano: string;
  plano_tipo?: 'ouro' | 'rubi' | null;
  valor: string;
  forma_pagamento: 'pix' | 'cartao';
  indicado_por?: string | null;
  representante_codigo?: string | null;
  status: string;
  pago?: boolean | null;
  catalogo?: unknown[] | null;
  anuncio_gerado?: Record<string, unknown> | null;
  video_gerado?: Record<string, unknown> | null;
  criado_em: string;
  ativado_em?: string | null;
  vencimento_em?: string | null;
  atualizado_em?: string | null;
  asaas_payment_id?: string | null;
  asaas_customer_id?: string | null;
  asaas_status?: string | null;
  parcelas?: number | null;
  valor_parcela?: number | null;
  valor_numerico?: number | null;
  pix_copia_e_cola?: string | null;
  pix_qr_code?: string | null;
  cobranca_vencimento_em?: string | null;
  comissao_valor?: number | null;
  confirmado_por?: string | null;
  confirmado_em?: string | null;
  origem_confirmacao?: 'webhook_asaas' | 'manual_adm' | null;
}

const COLUNAS_OPCIONAIS_PEDIDOS_PLANOS = new Set([
  'pago',
  'vencimento_em',
  'anuncio_gerado',
  'video_gerado',
  'indicado_por',
  'representante_codigo',
  'plano_tipo',
  'asaas_payment_id',
  'asaas_customer_id',
  'asaas_status',
  'parcelas',
  'valor_parcela',
  'valor_numerico',
  'pix_copia_e_cola',
  'pix_qr_code',
  'cobranca_vencimento_em',
  'comissao_valor',
  'confirmado_por',
  'confirmado_em',
  'origem_confirmacao',
]);

function extrairColunaAusentePedidosPlanos(mensagem?: string): string | null {
  if (!mensagem) return null;
  const m1 = mensagem.match(/Could not find the '([a-z0-9_]+)' column of 'pedidos_planos'/i);
  if (m1?.[1]) return m1[1];
  const m2 = mensagem.match(/column "?([a-z0-9_]+)"? of relation "?pedidos_planos"? does not exist/i);
  if (m2?.[1]) return m2[1];
  const m3 = mensagem.match(/column pedidos_planos\.([a-z0-9_]+) does not exist/i);
  if (m3?.[1]) return m3[1];
  return null;
}

export const listarPedidosPlanosSupabase = () =>
  listarTabelaGenericaSupabase<PedidoPlanoSupabaseRow>('pedidos_planos', 'criado_em');

export async function salvarPedidoPlanoSupabase(
  row: PedidoPlanoSupabaseRow
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase sem chave de administração.' };
  try {
    const payload: Record<string, unknown> = { ...(row as unknown as Record<string, unknown>) };
    for (let tentativa = 0; tentativa < 25; tentativa++) {
      const { error } = await supabaseAdmin
        .from('pedidos_planos')
        .upsert(payload, { onConflict: 'id' });
      if (!error) return { ok: true };
      const colAusente = extrairColunaAusentePedidosPlanos(error.message);
      if (colAusente && COLUNAS_OPCIONAIS_PEDIDOS_PLANOS.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      registrarAvisoSupabase('upsert:pedidos_planos', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, erro: 'Não foi possível salvar pedido de plano no Supabase.' };
  } catch (err) {
    return {
      ok: false,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export async function atualizarPedidoPlanoSupabase(
  id: string,
  campos: Partial<PedidoPlanoSupabaseRow>
): Promise<{ ok: boolean; linhas?: number; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, linhas: 0, erro: 'Supabase sem chave de administração.' };
  try {
    const payload: Record<string, unknown> = { ...(campos as Record<string, unknown>) };
    for (let tentativa = 0; tentativa < 25; tentativa++) {
      if (Object.keys(payload).length === 0) {
        return { ok: true, linhas: 1 };
      }
      const { data, error } = await supabaseAdmin
        .from('pedidos_planos')
        .update(payload)
        .eq('id', id)
        .select('id');
      if (!error) {
        return { ok: true, linhas: Array.isArray(data) ? data.length : 0 };
      }
      const colAusente = extrairColunaAusentePedidosPlanos(error.message);
      if (colAusente && COLUNAS_OPCIONAIS_PEDIDOS_PLANOS.has(colAusente) && colAusente in payload) {
        delete payload[colAusente];
        continue;
      }
      registrarAvisoSupabase('update:pedidos_planos', error.message);
      return { ok: false, linhas: 0, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: false, linhas: 0, erro: 'Não foi possível atualizar pedido de plano no Supabase.' };
  } catch (err) {
    return {
      ok: false,
      linhas: 0,
      erro: traduzirErroSupabase(err instanceof Error ? err.message : 'Erro desconhecido'),
    };
  }
}

export const excluirPedidoPlanoSupabase = (id: string) =>
  excluirTabelaGenericaSupabase('pedidos_planos', id);

export async function buscarPedidoPlanoPorAsaasIdSupabase(
  asaasPaymentId: string
): Promise<PedidoPlanoSupabaseRow | null> {
  if (!supabaseAdmin || !asaasPaymentId.trim()) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('pedidos_planos')
      .select('*')
      .eq('asaas_payment_id', asaasPaymentId.trim())
      .limit(1);
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return data[0] as PedidoPlanoSupabaseRow;
  } catch {
    return null;
  }
}

export interface SobrouRegistroZerarSupabase {
  tabela: string;
  id: string;
  nome: string;
  detalhe?: string;
  motivo: string;
}

export interface ResultadoZerarCadastrosSupabase {
  ok: boolean;
  erro?: string;
  falhas: Array<{ tabela: string; erro: string }>;
  sobraram: SobrouRegistroZerarSupabase[];
  tabelasVerificadas: string[];
  tabelasIgnoradasInexistentes: string[];
  apagados: {
    comercios: number;
    monetizadores: number;
    colunistas: number;
    outrosUsuarios: number;
    representantes: number;
    pedidosPlanos: number;
    comissoesRepresentantes: number;
    publicacoes: number;
    indicacoes: number;
    cuponsResgates: number;
    sorteiosParticipacoes: number;
  };
}

function ehErroTabelaInexistenteSupabase(
  err: { code?: string; message?: string } | null | undefined
): boolean {
  if (!err) return false;
  const code = String(err.code || '').toUpperCase();
  const msg = String(err.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    (msg.includes('relation') && msg.includes('not exist'))
  );
}

function ehUsuarioAdmRow(row: { tipo?: unknown; login?: unknown }): boolean {
  const tipoUpper = String(row.tipo || '').trim().toUpperCase();
  const loginLower = String(row.login || '').trim().toLowerCase();
  return (
    tipoUpper === 'ADM' ||
    tipoUpper === 'ADMIN' ||
    tipoUpper === 'ADMINISTRADOR' ||
    loginLower === 'adm'
  );
}

export async function zerarTodosCadastrosSupabase(
  clienteOverride?: SupabaseClient | null
): Promise<ResultadoZerarCadastrosSupabase> {
  const cliente = clienteOverride ?? supabaseAdmin;
  const apagados = {
    comercios: 0,
    monetizadores: 0,
    colunistas: 0,
    outrosUsuarios: 0,
    representantes: 0,
    pedidosPlanos: 0,
    comissoesRepresentantes: 0,
    publicacoes: 0,
    indicacoes: 0,
    cuponsResgates: 0,
    sorteiosParticipacoes: 0,
  };
  const falhas: Array<{ tabela: string; erro: string }> = [];
  const sobraram: SobrouRegistroZerarSupabase[] = [];
  const tabelasVerificadas: string[] = [];
  const tabelasIgnoradasInexistentes: string[] = [];

  if (!cliente) {
    return {
      ok: false,
      erro: 'Supabase sem chave de administração (SUPABASE_SERVICE_ROLE_KEY).',
      falhas: [{ tabela: 'supabase', erro: 'SUPABASE_SERVICE_ROLE_KEY não configurada.' }],
      sobraram,
      tabelasVerificadas,
      tabelasIgnoradasInexistentes,
      apagados,
    };
  }

  const verificarTabelaExiste = async (tabela: string): Promise<boolean> => {
    try {
      const { error } = await cliente.from(tabela).select('id').limit(1);
      if (!error) {
        tabelasVerificadas.push(tabela);
        return true;
      }
      if (ehErroTabelaInexistenteSupabase(error)) {
        tabelasIgnoradasInexistentes.push(tabela);
        return false;
      }
      tabelasVerificadas.push(tabela);
      falhas.push({ tabela, erro: error.message });
      return false;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao consultar tabela.';
      if (ehErroTabelaInexistenteSupabase({ message: msg })) {
        tabelasIgnoradasInexistentes.push(tabela);
        return false;
      }
      tabelasVerificadas.push(tabela);
      falhas.push({ tabela, erro: msg });
      return false;
    }
  };

  const apagarPorFiltro = async (
    tabela: string,
    opcoes?: { coluna?: string; valor?: string }
  ): Promise<{ existe: boolean; ok: boolean; count: number }> => {
    const existe = await verificarTabelaExiste(tabela);
    if (!existe) {
      return { existe: false, ok: true, count: 0 };
    }

    let totalApagado = 0;
    try {
      for (let rodada = 0; rodada < 100; rodada++) {
        let sel = cliente.from(tabela).select('id').limit(500);
        if (opcoes?.coluna && opcoes?.valor !== undefined) {
          sel = sel.eq(opcoes.coluna, opcoes.valor);
        }
        const { data, error: selErr } = await sel;
        if (selErr) {
          falhas.push({ tabela, erro: selErr.message });
          return { existe: true, ok: false, count: totalApagado };
        }
        const ids = (data || [])
          .map((r: { id?: unknown }) => (r?.id !== undefined && r?.id !== null ? String(r.id) : ''))
          .filter(Boolean);
        if (ids.length === 0) {
          return { existe: true, ok: true, count: totalApagado };
        }

        for (let i = 0; i < ids.length; i += 100) {
          const chunk = ids.slice(i, i + 100);
          const { error: delErr } = await cliente.from(tabela).delete().in('id', chunk);
          if (delErr) {
            falhas.push({ tabela, erro: delErr.message });
            return { existe: true, ok: false, count: totalApagado };
          }
          totalApagado += chunk.length;
        }
      }

      return { existe: true, ok: true, count: totalApagado };
    } catch (err) {
      falhas.push({
        tabela,
        erro: err instanceof Error ? err.message : 'Erro inesperado ao limpar tabela.',
      });
      return { existe: true, ok: false, count: totalApagado };
    }
  };

  // Ordem segura para não travar por chave estrangeira:
  // 1) Pedidos e comissões
  const resPedidos = await apagarPorFiltro('pedidos_planos');
  apagados.pedidosPlanos = resPedidos.count;

  const resComissoes = await apagarPorFiltro('comissoes_representantes');
  apagados.comissoesRepresentantes = resComissoes.count;

  // 2) Pontos/indicações, participações de cupons/sorteios e publicações
  const resIndicacoes = await apagarPorFiltro('indicacoes');
  apagados.indicacoes = resIndicacoes.count;

  const resCupons = await apagarPorFiltro('cupons', {
    coluna: 'tipo_registro',
    valor: 'resgate',
  });
  apagados.cuponsResgates = resCupons.count;

  const resSorteios = await apagarPorFiltro('sorteios', {
    coluna: 'tipo_registro',
    valor: 'participacao',
  });
  apagados.sorteiosParticipacoes = resSorteios.count;

  const resPublicacoes = await apagarPorFiltro('publicacoes');
  apagados.publicacoes = resPublicacoes.count;

  // 3) Representantes
  const resRepresentantes = await apagarPorFiltro('representantes');
  apagados.representantes = resRepresentantes.count;

  // 4) Todos os usuários exceto ADM (inclui Monetizador, Comércio, Colunista e eventuais outros) + auth.users
  const existeUsuarios = await verificarTabelaExiste('usuarios');
  if (existeUsuarios) {
    try {
      const authIdsParaLimpar: string[] = [];
      const idsJaTentados = new Set<string>();

      for (let rodada = 0; rodada < 100; rodada++) {
        const { data: usuariosRows, error: usrSelErr } = await cliente
          .from('usuarios')
          .select('id, tipo, nome, login, email, auth_user_id')
          .limit(500);
        if (usrSelErr) {
          falhas.push({ tabela: 'usuarios', erro: usrSelErr.message });
          break;
        }
        const lista = (usuariosRows || []) as Array<{
          id?: string;
          tipo?: string | null;
          nome?: string | null;
          login?: string | null;
          email?: string | null;
          auth_user_id?: string | null;
        }>;
        const naoAdm = lista.filter((u) => u.id && !ehUsuarioAdmRow(u) && !idsJaTentados.has(String(u.id)));
        if (naoAdm.length === 0) break;

        const idsBatch: string[] = [];
        for (const u of naoAdm) {
          const uid = String(u.id);
          idsJaTentados.add(uid);
          idsBatch.push(uid);
          const tipoNorm = String(u.tipo || '').trim().toLowerCase();
          if (tipoNorm === 'comercio') apagados.comercios += 1;
          else if (tipoNorm === 'colunista') apagados.colunistas += 1;
          else if (tipoNorm === 'monetizador') apagados.monetizadores += 1;
          else apagados.outrosUsuarios += 1;
          if (u.auth_user_id) authIdsParaLimpar.push(String(u.auth_user_id));
        }

        let erroDelUsuarios = false;
        for (let i = 0; i < idsBatch.length; i += 100) {
          const chunk = idsBatch.slice(i, i + 100);
          const { error: usrDelErr } = await cliente.from('usuarios').delete().in('id', chunk);
          if (usrDelErr) {
            falhas.push({ tabela: 'usuarios', erro: usrDelErr.message });
            erroDelUsuarios = true;
            break;
          }
        }
        if (erroDelUsuarios) break;
      }

      for (const authUid of Array.from(new Set(authIdsParaLimpar))) {
        try {
          const { error: authErr } = await cliente.auth.admin.deleteUser(authUid);
          if (authErr && !authErr.message.toLowerCase().includes('not found')) {
            falhas.push({ tabela: 'auth.users', erro: authErr.message });
          }
        } catch (err) {
          falhas.push({
            tabela: 'auth.users',
            erro:
              err instanceof Error ? err.message : 'Erro ao remover usuário de autenticação.',
          });
        }
      }
    } catch (err) {
      falhas.push({
        tabela: 'usuarios',
        erro: err instanceof Error ? err.message : 'Erro inesperado ao apagar usuarios.',
      });
    }
  }

  // 5) Conferência real pós-exclusão nas tabelas que existem
  const conferirRestantes = async (
    tabela: string,
    selectCols: string,
    mapear: (row: Record<string, unknown>) => SobrouRegistroZerarSupabase | null
  ) => {
    try {
      const { data, error } = await cliente.from(tabela).select(selectCols).limit(50);
      if (error) {
        if (!ehErroTabelaInexistenteSupabase(error)) {
          falhas.push({ tabela, erro: `Falha ao conferir ${tabela}: ${error.message}` });
        }
        return;
      }
      for (const row of (data || []) as unknown as Array<Record<string, unknown>>) {
        const item = mapear(row);
        if (item) sobraram.push(item);
      }
    } catch (err) {
      falhas.push({
        tabela,
        erro: err instanceof Error ? err.message : `Erro ao conferir tabela ${tabela}.`,
      });
    }
  };

  if (resPedidos.existe) {
    await conferirRestantes('pedidos_planos', 'id, nome_comercio, status', (r) => ({
      tabela: 'pedidos_planos',
      id: String(r.id || ''),
      nome: String(r.nome_comercio || 'Pedido sem nome'),
      detalhe: r.status ? String(r.status) : undefined,
      motivo: 'Pedido ainda permanece gravado na tabela pedidos_planos do Supabase.',
    }));
  }

  if (resComissoes.existe) {
    await conferirRestantes('comissoes_representantes', 'id, comercio_nome, representante_codigo', (r) => ({
      tabela: 'comissoes_representantes',
      id: String(r.id || ''),
      nome: String(r.comercio_nome || 'Comissão'),
      detalhe: r.representante_codigo ? String(r.representante_codigo) : undefined,
      motivo: 'Comissão ainda permanece na tabela comissoes_representantes.',
    }));
  }

  if (resIndicacoes.existe) {
    await conferirRestantes('indicacoes', 'id, indicado_nome, indicador_codigo', (r) => ({
      tabela: 'indicacoes',
      id: String(r.id || ''),
      nome: String(r.indicado_nome || 'Indicação'),
      detalhe: r.indicador_codigo ? String(r.indicador_codigo) : undefined,
      motivo: 'Indicação ainda permanece na tabela indicacoes.',
    }));
  }

  if (resPublicacoes.existe) {
    await conferirRestantes('publicacoes', 'id, titulo, autor_nome', (r) => ({
      tabela: 'publicacoes',
      id: String(r.id || ''),
      nome: String(r.titulo || r.autor_nome || 'Publicação'),
      motivo: 'Publicação ainda permanece na tabela publicacoes.',
    }));
  }

  if (resRepresentantes.existe) {
    await conferirRestantes('representantes', 'id, nome, codigo, email', (r) => ({
      tabela: 'representantes',
      id: String(r.id || ''),
      nome: String(r.nome || 'Representante'),
      detalhe: [r.codigo, r.email].filter(Boolean).map(String).join(' · ') || undefined,
      motivo: 'Registro ainda permanece na tabela representantes do Supabase.',
    }));
  }

  if (existeUsuarios) {
    await conferirRestantes('usuarios', 'id, nome, tipo, login, email, whatsapp', (r) => {
      if (ehUsuarioAdmRow(r)) return null;
      return {
        tabela: 'usuarios',
        id: String(r.id || ''),
        nome: String(r.nome || r.login || r.email || 'Usuário'),
        detalhe: [r.tipo, r.email || r.login, r.whatsapp].filter(Boolean).map(String).join(' · ') || undefined,
        motivo: 'Cadastro ainda permanece na tabela usuarios do Supabase.',
      };
    });
  }

  if (falhas.length > 0 || sobraram.length > 0) {
    const partesErro: string[] = [];
    if (falhas.length > 0) {
      partesErro.push(falhas.map((f) => `${f.tabela}: ${f.erro}`).join(' | '));
    }
    if (sobraram.length > 0) {
      partesErro.push(
        `Sobraram ${sobraram.length} registro(s): ${sobraram
          .slice(0, 5)
          .map((s) => `${s.tabela} (${s.nome})`)
          .join(', ')}`
      );
    }
    return {
      ok: false,
      erro: `Não foi possível concluir a limpeza total no Supabase (${partesErro.join(' ; ')})`,
      falhas,
      sobraram,
      tabelasVerificadas,
      tabelasIgnoradasInexistentes,
      apagados,
    };
  }

  return {
    ok: true,
    falhas: [],
    sobraram: [],
    tabelasVerificadas,
    tabelasIgnoradasInexistentes,
    apagados,
  };
}

const TIPOS_INTERNOS_PUBLICACOES = new Set([
  'noticia_real',
  'config_noticias',
  'config_capa',
  'config_destaques_adm',
  'servico_autonomo',
  'especialista_perfil',
  'vagas_publicas_cache',
  'vaga_empresa_portal',
  'curriculo_candidato',
  'candidatura_vaga',
]);

export interface EspecialistaSupabaseRecord extends EspecialistaPerfil {
  senhaHash?: string;
}

function rowPublicacaoParaEspecialista(
  row: Record<string, unknown>
): EspecialistaSupabaseRecord | null {
  try {
    const id = typeof row.id === 'string' ? row.id.trim() : '';
    if (!id) return null;
    const vr = row.video_roteiro;
    const meta =
      Array.isArray(vr) && typeof vr[0] === 'string'
        ? (JSON.parse(vr[0]) as Partial<EspecialistaSupabaseRecord>)
        : null;
    if (!meta || typeof meta !== 'object') return null;
    const statusRaw = String(meta.statusAprovacao || 'pendente').toLowerCase();
    const statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado' =
      statusRaw === 'aprovado'
        ? 'aprovado'
        : statusRaw === 'rejeitado'
          ? 'rejeitado'
          : 'pendente';
    const pagamentoConfirmado = Boolean(meta.pagamentoConfirmado) && statusAprovacao === 'aprovado';
    const foto =
      typeof meta.foto === 'string' && meta.foto.trim()
        ? meta.foto.trim()
        : typeof row.midia_url === 'string' && row.midia_url.trim()
          ? row.midia_url.trim()
          : '';
    return {
      id,
      nome: String(meta.nome || row.autor_nome || '').trim(),
      area: String(meta.area || row.categoria || 'Outros').trim(),
      whatsapp: String(meta.whatsapp || '').trim(),
      email: String(meta.email || '').trim().toLowerCase(),
      foto,
      descricao: String(meta.descricao || row.texto || '').trim(),
      fotosTrabalhos: Array.isArray(meta.fotosTrabalhos)
        ? meta.fotosTrabalhos
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .slice(0, 6)
        : undefined,
      videoApresentacaoUrl:
        typeof meta.videoApresentacaoUrl === 'string' && meta.videoApresentacaoUrl.trim()
          ? meta.videoApresentacaoUrl.trim()
          : undefined,
      querVideoIa: Boolean(meta.querVideoIa),
      statusAprovacao,
      pagamentoConfirmado,
      videoIaCriado: Boolean(meta.videoIaCriado),
      videoIaTitulo: typeof meta.videoIaTitulo === 'string' ? meta.videoIaTitulo : undefined,
      videoIaRoteiro: Array.isArray(meta.videoIaRoteiro)
        ? meta.videoIaRoteiro.filter((x): x is string => typeof x === 'string')
        : undefined,
      videoIaCriadoEm:
        typeof meta.videoIaCriadoEm === 'string' ? meta.videoIaCriadoEm : undefined,
      indicadoPor:
        typeof meta.indicadoPor === 'string' && meta.indicadoPor.trim()
          ? meta.indicadoPor.trim().toUpperCase()
          : undefined,
      representanteCodigo:
        typeof meta.representanteCodigo === 'string' && meta.representanteCodigo.trim()
          ? meta.representanteCodigo.trim().toUpperCase()
          : undefined,
      senhaHash:
        typeof meta.senhaHash === 'string' && meta.senhaHash.trim()
          ? meta.senhaHash.trim()
          : undefined,
      criadoEm: String(meta.criadoEm || row.criado_em || new Date().toISOString()),
      aprovadoEm: typeof meta.aprovadoEm === 'string' ? meta.aprovadoEm : undefined,
      recusadoEm: typeof meta.recusadoEm === 'string' ? meta.recusadoEm : undefined,
    };
  } catch {
    return null;
  }
}

export async function listarEspecialistasSupabase(): Promise<EspecialistaSupabaseRecord[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, tipo, autor_nome, categoria, titulo, texto, midia_url, video_roteiro, criado_em')
      .eq('tipo', 'especialista_perfil')
      .order('criado_em', { ascending: false });
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarEspecialistas', error.message);
      return null;
    }
    const lista: EspecialistaSupabaseRecord[] = [];
    for (const r of data) {
      const esp = rowPublicacaoParaEspecialista(r as Record<string, unknown>);
      if (esp) lista.push(esp);
    }
    return lista;
  } catch (err) {
    registrarAvisoSupabase(
      'listarEspecialistasEx',
      err instanceof Error ? err.message : String(err)
    );
    return null;
  }
}

export async function buscarEspecialistaPorIdSupabase(
  id: string
): Promise<EspecialistaSupabaseRecord | null> {
  if (!supabaseAdmin || !id) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, tipo, autor_nome, categoria, titulo, texto, midia_url, video_roteiro, criado_em')
      .eq('tipo', 'especialista_perfil')
      .eq('id', id)
      .maybeSingle();
    if (error || !data) return null;
    return rowPublicacaoParaEspecialista(data as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function salvarEspecialistaSupabase(
  esp: EspecialistaSupabaseRecord
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  try {
    const fotoLimpa = (esp.foto || '').trim();
    const row = {
      id: esp.id,
      tipo: 'especialista_perfil',
      autor_nome: esp.nome.slice(0, 120),
      categoria: String(esp.area || 'Outros').slice(0, 80),
      titulo: esp.nome.slice(0, 160),
      texto: esp.descricao.slice(0, 1200),
      midia_tipo: fotoLimpa ? 'imagem' : 'nenhuma',
      midia_url: fotoLimpa || null,
      video_roteiro: [JSON.stringify(esp)],
      criado_em: esp.criadoEm || new Date().toISOString(),
    };
    const { error } = await supabaseAdmin
      .from('publicacoes')
      .upsert(row, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase('salvarEspecialista', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: err instanceof Error ? err.message : 'Falha ao salvar especialista no Supabase.',
    };
  }
}

export async function excluirEspecialistaSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) {
    return { ok: false, erro: 'Supabase sem chave de administração.' };
  }
  const limpo = String(id || '').trim();
  if (!limpo) return { ok: false, erro: 'ID de especialista inválido.' };
  try {
    const { error } = await supabaseAdmin
      .from('publicacoes')
      .delete()
      .eq('id', limpo)
      .eq('tipo', 'especialista_perfil');
    if (error) {
      registrarAvisoSupabase('excluirEspecialista', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      erro: err instanceof Error ? err.message : 'Falha ao excluir especialista no Supabase.',
    };
  }
}

export interface ConfigNoticiasSupabase {
  ultimaBuscaEm: string;
  fontesBloqueadas: string[];
  linksExcluidos: string[];
  fontesStatus?: StatusFonteNoticia[];
  avisoIndisponibilidade?: string;
}

const ID_CONFIG_NOTICIAS = 'cfg-noticias-controle';
const ID_CONFIG_CAPA = 'cfg-capa-inicio';
const ID_CONFIG_DESTAQUES_ADM = 'cfg-destaques-adm';

function parseMetaNoticia(videoRoteiro: unknown): Partial<NoticiaRealItem> {
  if (!Array.isArray(videoRoteiro) || typeof videoRoteiro[0] !== 'string') return {};
  try {
    const parsed = JSON.parse(videoRoteiro[0]);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<NoticiaRealItem>) : {};
  } catch {
    return {};
  }
}

function rowParaNoticiaReal(row: Record<string, unknown>): NoticiaRealItem | null {
  const id = typeof row.id === 'string' ? row.id : '';
  const titulo = typeof row.titulo === 'string' ? row.titulo.trim() : '';
  const linkOriginal = typeof row.endereco === 'string' ? row.endereco.trim() : '';
  if (!id || !titulo || !linkOriginal) return null;

  const meta = parseMetaNoticia(row.video_roteiro);
  const fonteNome =
    (typeof meta.fonteNome === 'string' && meta.fonteNome.trim()) ||
    (typeof row.autor_nome === 'string' && row.autor_nome.trim()) ||
    'Fonte Oficial';
  const dataOriginalIso =
    (typeof meta.dataOriginalIso === 'string' && meta.dataOriginalIso) ||
    (typeof row.criado_em === 'string' && row.criado_em) ||
    new Date().toISOString();
  const linkNormalizado =
    (typeof meta.linkNormalizado === 'string' && meta.linkNormalizado) || linkOriginal;
  const fotoUrl =
    typeof row.midia_url === 'string' && row.midia_url.startsWith('http')
      ? row.midia_url
      : typeof meta.fotoUrl === 'string' && meta.fotoUrl.startsWith('http')
        ? meta.fotoUrl
        : undefined;

  return {
    id,
    titulo,
    resumo: typeof row.texto === 'string' ? row.texto.trim() : titulo,
    categoria: (typeof row.categoria === 'string' && row.categoria.trim()
      ? row.categoria.trim()
      : 'Cidade') as CategoriaNoticiaReal,
    fonteId: typeof meta.fonteId === 'string' && meta.fonteId ? meta.fonteId : 'oficial',
    fonteNome,
    fonteDominio: typeof meta.fonteDominio === 'string' ? meta.fonteDominio : '',
    linkOriginal,
    linkNormalizado,
    ...(fotoUrl ? { fotoUrl } : {}),
    dataOriginalIso,
    dataHoraFormatada:
      typeof meta.dataHoraFormatada === 'string' && meta.dataHoraFormatada
        ? meta.dataHoraFormatada
        : '',
    horaOriginal: typeof meta.horaOriginal === 'string' ? meta.horaOriginal : '',
    fixadaUrgente: Boolean(meta.fixadaUrgente),
    publicadoAutomaticoEm:
      typeof meta.publicadoAutomaticoEm === 'string'
        ? meta.publicadoAutomaticoEm
        : dataOriginalIso,
  };
}

export async function listarNoticiasReaisSupabase(): Promise<NoticiaRealItem[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, tipo, autor_nome, categoria, endereco, titulo, texto, midia_tipo, midia_url, video_roteiro, criado_em')
      .eq('tipo', 'noticia_real')
      .order('criado_em', { ascending: false })
      .limit(120);
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarNoticiasReais', error.message);
      return null;
    }
    const itens: NoticiaRealItem[] = [];
    for (const row of data as Array<Record<string, unknown>>) {
      const n = rowParaNoticiaReal(row);
      if (n) itens.push(n);
    }
    return itens;
  } catch {
    return null;
  }
}

export async function salvarNoticiasReaisSupabase(
  itens: NoticiaRealItem[]
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  if (itens.length === 0) return { ok: true };
  try {
    const rows = itens.map((n) => ({
      id: n.id,
      usuario_id: null,
      tipo: 'noticia_real',
      comercio_id: null,
      autor_nome: n.fonteNome,
      categoria: n.categoria,
      profissao: null,
      bairro: 'Indaiatuba',
      subtipo_voz: null,
      whatsapp: null,
      endereco: n.linkOriginal,
      titulo: n.titulo,
      texto: n.resumo,
      preco_promocao: null,
      midia_tipo: n.fotoUrl ? 'foto' : 'nenhuma',
      midia_url: n.fotoUrl || null,
      video_url: null,
      video_roteiro: [
        JSON.stringify({
          fonteId: n.fonteId,
          fonteNome: n.fonteNome,
          fonteDominio: n.fonteDominio,
          linkNormalizado: n.linkNormalizado,
          fotoUrl: n.fotoUrl || '',
          dataOriginalIso: n.dataOriginalIso,
          dataHoraFormatada: n.dataHoraFormatada,
          horaOriginal: n.horaOriginal,
          fixadaUrgente: Boolean(n.fixadaUrgente),
          publicadoAutomaticoEm: n.publicadoAutomaticoEm,
        }),
      ],
      curtidas: 0,
      amei: 0,
      apoiar: 0,
      visualizacoes: 0,
      comentarios: [],
      criado_em: n.dataOriginalIso,
    }));
    const { error } = await supabaseAdmin
      .from('publicacoes')
      .upsert(rows, { onConflict: 'id' });
    if (error) {
      registrarAvisoSupabase('salvarNoticiasReais', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function excluirNoticiaRealSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  return excluirPublicacaoSupabaseResultado(id);
}

export async function atualizarFixadaNoticiaSupabase(
  noticia: NoticiaRealItem
): Promise<{ ok: boolean; erro?: string }> {
  return salvarNoticiasReaisSupabase([noticia]);
}

export async function carregarConfigNoticiasSupabase(): Promise<ConfigNoticiasSupabase | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto')
      .eq('id', ID_CONFIG_NOTICIAS)
      .maybeSingle();
    if (error || !data || typeof data.texto !== 'string') return null;
    const parsed = JSON.parse(data.texto) as Partial<ConfigNoticiasSupabase>;
    return {
      ultimaBuscaEm: typeof parsed.ultimaBuscaEm === 'string' ? parsed.ultimaBuscaEm : '',
      fontesBloqueadas: Array.isArray(parsed.fontesBloqueadas)
        ? parsed.fontesBloqueadas.filter((x): x is string => typeof x === 'string')
        : [],
      linksExcluidos: Array.isArray(parsed.linksExcluidos)
        ? parsed.linksExcluidos.filter((x): x is string => typeof x === 'string')
        : [],
      fontesStatus: Array.isArray(parsed.fontesStatus) ? parsed.fontesStatus : undefined,
      avisoIndisponibilidade:
        typeof parsed.avisoIndisponibilidade === 'string'
          ? parsed.avisoIndisponibilidade
          : undefined,
    };
  } catch {
    return null;
  }
}

export async function salvarConfigNoticiasSupabase(
  cfg: ConfigNoticiasSupabase
): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: ID_CONFIG_NOTICIAS,
        usuario_id: null,
        tipo: 'config_noticias',
        autor_nome: 'Sistema Notícias',
        categoria: 'Cidade',
        titulo: 'Controle de Notícias',
        texto: JSON.stringify(cfg),
        midia_tipo: 'nenhuma',
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarConfigNoticias', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function carregarCapaInicioSupabase(): Promise<CapaInicioConfig | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto, midia_url, video_url')
      .eq('id', ID_CONFIG_CAPA)
      .maybeSingle();
    if (error || !data || typeof data.texto !== 'string') return null;
    const parsed = JSON.parse(data.texto) as Partial<CapaInicioConfig>;
    const tipo: 'foto' | 'video' = parsed.tipo === 'video' ? 'video' : 'foto';
    const urlSalva =
      (tipo === 'video' && typeof data.video_url === 'string' && data.video_url.trim()) ||
      (tipo === 'foto' && typeof data.midia_url === 'string' && data.midia_url.trim()) ||
      (typeof parsed.url === 'string' ? parsed.url.trim() : '');
    if (!urlSalva) return null;
    return {
      tipo,
      url: urlSalva,
      titulo:
        typeof parsed.titulo === 'string' &&
        parsed.titulo.trim() &&
        parsed.titulo.trim() !== 'Portal Comercial de Indaiatuba'
          ? parsed.titulo.trim()
          : 'INDAIÁ NEWS',
      subtitulo:
        typeof parsed.subtitulo === 'string' && parsed.subtitulo.trim()
          ? parsed.subtitulo.trim()
          : 'Notícias, comércio, serviços e empregos da nossa cidade.',
      atualizadoEm: typeof parsed.atualizadoEm === 'string' ? parsed.atualizadoEm : undefined,
    };
  } catch {
    return null;
  }
}

export async function salvarCapaInicioSupabase(
  capa: CapaInicioConfig
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: ID_CONFIG_CAPA,
        usuario_id: null,
        tipo: 'config_capa',
        autor_nome: 'Capa do Início',
        categoria: 'Cidade',
        titulo: capa.titulo,
        texto: JSON.stringify({
          tipo: capa.tipo,
          url: capa.url.length <= 2000 ? capa.url : '',
          titulo: capa.titulo,
          subtitulo: capa.subtitulo,
          atualizadoEm: capa.atualizadoEm || new Date().toISOString(),
        }),
        midia_tipo: capa.tipo === 'video' ? 'video' : 'foto',
        midia_url: capa.tipo === 'foto' ? capa.url : null,
        video_url: capa.tipo === 'video' ? capa.url : null,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: capa.atualizadoEm || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarCapaInicio', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, erro: traduzirErroSupabase(msg) };
  }
}

export async function carregarDestaquesAdmSupabase(): Promise<string[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto')
      .eq('id', ID_CONFIG_DESTAQUES_ADM)
      .maybeSingle();
    if (error || !data || typeof data.texto !== 'string') return [];
    const parsed = JSON.parse(data.texto) as { ids?: unknown };
    if (!Array.isArray(parsed.ids)) return [];
    return parsed.ids
      .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      .slice(0, 100);
  } catch {
    return null;
  }
}

export async function salvarDestaquesAdmSupabase(
  ids: string[]
): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.', codigo: 'SUPABASE_OFF' };
  try {
    const limpos = Array.from(
      new Set(ids.map((id) => String(id || '').trim()).filter(Boolean))
    ).slice(0, 100);
    const payload = {
      id: ID_CONFIG_DESTAQUES_ADM,
      usuario_id: null,
      tipo: 'config_destaques_adm',
      autor_nome: 'Destaques ADM',
      categoria: 'Cidade',
      titulo: 'Destaques do Carrossel',
      texto: JSON.stringify({
        ids: limpos,
        atualizadoEm: new Date().toISOString(),
      }),
      midia_tipo: 'nenhum',
      midia_url: null,
      video_url: null,
      curtidas: 0,
      amei: 0,
      apoiar: 0,
      visualizacoes: 0,
      comentarios: [],
      criado_em: new Date().toISOString(),
    };
    let { error } = await supabaseAdmin.from('publicacoes').upsert(payload, { onConflict: 'id' });
    if (error && String(error.message || '').toLowerCase().includes('publicacoes_tipo_check')) {
      ({ error } = await supabaseAdmin
        .from('publicacoes')
        .upsert({ ...payload, tipo: 'anuncio' }, { onConflict: 'id' }));
    }
    if (error) {
      const msgFmt = formatarErroSupabaseDetalhado(error, 'Erro ao salvar destaques');
      registrarAvisoSupabase('salvarDestaquesAdm', error.message);
      return { ok: false, erro: msgFmt, codigo: String(error.code || 'SUPABASE_ERRO') };
    }
    return { ok: true };
  } catch (err) {
    const msgBruta = err instanceof Error ? err.message : String(err || '');
    const msgFmt = formatarErroSupabaseDetalhado(msgBruta, 'Erro ao salvar destaques');
    return { ok: false, erro: msgFmt, codigo: 'EXCECAO' };
  }
}

// =======================
// EMPREGOS, CURRÍCULOS E CANDIDATURAS (SUPABASE)
// Reaproveita tabela publicacoes com tipos dedicados (sem precisar alterar schema manualmente)
// =======================

import type {
  CandidaturaVagaItem,
  CurriculoSalvo,
  StatusFonteVaga,
  VagaEmpregoItem,
} from '../src/types.ts';

const ID_CACHE_VAGAS_PUBLICAS = 'sistema-vagas-publicas-cache';

export interface CacheVagasPublicasSupabase {
  vagas: VagaEmpregoItem[];
  fontes: StatusFonteVaga[];
  fontesIndisponiveis: string[];
  avisoIndisponibilidade?: string;
  atualizadoEm: string;
}

export interface CurriculoRegistroServidor extends CurriculoSalvo {
  senhaHash: string;
}

export async function carregarCacheVagasPublicasSupabase(): Promise<CacheVagasPublicasSupabase | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto, criado_em')
      .eq('id', ID_CACHE_VAGAS_PUBLICAS)
      .maybeSingle();
    if (error || !data || typeof data.texto !== 'string') return null;
    const parsed = JSON.parse(data.texto) as Partial<CacheVagasPublicasSupabase>;
    if (!Array.isArray(parsed.vagas)) return null;
    return {
      vagas: parsed.vagas,
      fontes: Array.isArray(parsed.fontes) ? parsed.fontes : [],
      fontesIndisponiveis: Array.isArray(parsed.fontesIndisponiveis)
        ? parsed.fontesIndisponiveis
        : [],
      avisoIndisponibilidade:
        typeof parsed.avisoIndisponibilidade === 'string'
          ? parsed.avisoIndisponibilidade
          : undefined,
      atualizadoEm: typeof parsed.atualizadoEm === 'string' ? parsed.atualizadoEm : '',
    };
  } catch {
    return null;
  }
}

export async function salvarCacheVagasPublicasSupabase(
  cache: CacheVagasPublicasSupabase
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: ID_CACHE_VAGAS_PUBLICAS,
        usuario_id: null,
        tipo: 'vagas_publicas_cache',
        autor_nome: 'Sistema Vagas',
        categoria: 'Empregos',
        titulo: 'Cache de Vagas Públicas Oficiais',
        texto: JSON.stringify(cache),
        midia_tipo: 'nenhuma',
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: cache.atualizadoEm || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarCacheVagasPublicas', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: traduzirErroSupabase(err instanceof Error ? err.message : '') };
  }
}

export async function listarVagasEmpresasPortalSupabase(): Promise<VagaEmpregoItem[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto, criado_em')
      .eq('tipo', 'vaga_empresa_portal')
      .order('criado_em', { ascending: false })
      .limit(300);
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarVagasEmpresasPortal', error.message);
      return null;
    }
    const lista: VagaEmpregoItem[] = [];
    for (const row of data as Array<{ texto?: unknown }>) {
      if (typeof row.texto !== 'string') continue;
      try {
        const v = JSON.parse(row.texto) as VagaEmpregoItem;
        if (v && v.id && v.titulo) lista.push(v);
      } catch {
        // ignora registro corrompido
      }
    }
    return lista;
  } catch {
    return null;
  }
}

export async function salvarVagaEmpresaPortalSupabase(
  vaga: VagaEmpregoItem
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: vaga.id,
        usuario_id: null,
        tipo: 'vaga_empresa_portal',
        comercio_id: vaga.empresaPortalId || null,
        autor_nome: vaga.empresa,
        categoria: vaga.area,
        bairro: vaga.bairroOuCidade,
        whatsapp: vaga.whatsappEmpresa || null,
        titulo: vaga.titulo,
        texto: JSON.stringify(vaga),
        midia_tipo: 'nenhuma',
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: vaga.dataPublicacao || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarVagaEmpresaPortal', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: traduzirErroSupabase(err instanceof Error ? err.message : '') };
  }
}

export async function excluirRegistroPublicacaoSupabase(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  return excluirPublicacaoSupabaseResultado(id);
}

export async function listarCurriculosPrivadosSupabase(): Promise<CurriculoRegistroServidor[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto, criado_em')
      .eq('tipo', 'curriculo_candidato')
      .order('criado_em', { ascending: false })
      .limit(500);
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarCurriculosPrivados', error.message);
      return null;
    }
    const lista: CurriculoRegistroServidor[] = [];
    for (const row of data as Array<{ texto?: unknown }>) {
      if (typeof row.texto !== 'string') continue;
      try {
        const c = JSON.parse(row.texto) as CurriculoRegistroServidor;
        if (c && c.id && c.whatsappNormalizado && c.senhaHash) lista.push(c);
      } catch {
        // ignora
      }
    }
    return lista;
  } catch {
    return null;
  }
}

export async function salvarCurriculoPrivadoSupabase(
  cur: CurriculoRegistroServidor
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: cur.id,
        usuario_id: null,
        tipo: 'curriculo_candidato',
        autor_nome: cur.nome,
        categoria: 'Empregos',
        bairro: cur.bairro || 'Indaiatuba',
        whatsapp: cur.whatsapp,
        titulo: `Currículo privado – ${cur.cargoDesejado || 'Candidato'}`,
        texto: JSON.stringify(cur),
        midia_tipo: 'nenhuma',
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: cur.criadoEm || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarCurriculoPrivado', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: traduzirErroSupabase(err instanceof Error ? err.message : '') };
  }
}

export async function listarCandidaturasSupabase(): Promise<CandidaturaVagaItem[] | null> {
  if (!supabaseAdmin) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('publicacoes')
      .select('id, texto, criado_em')
      .eq('tipo', 'candidatura_vaga')
      .order('criado_em', { ascending: false })
      .limit(1000);
    if (error || !Array.isArray(data)) {
      if (error) registrarAvisoSupabase('listarCandidaturas', error.message);
      return null;
    }
    const lista: CandidaturaVagaItem[] = [];
    for (const row of data as Array<{ texto?: unknown }>) {
      if (typeof row.texto !== 'string') continue;
      try {
        const c = JSON.parse(row.texto) as CandidaturaVagaItem;
        if (c && c.id && c.candidatoId && c.vagaId) lista.push(c);
      } catch {
        // ignora
      }
    }
    return lista;
  } catch {
    return null;
  }
}

export async function salvarCandidaturaSupabase(
  cand: CandidaturaVagaItem
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.' };
  try {
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: cand.id,
        usuario_id: null,
        tipo: 'candidatura_vaga',
        comercio_id: cand.empresaPortalId || null,
        autor_nome: cand.candidatoNome,
        categoria: 'Empregos',
        whatsapp: cand.candidatoWhatsapp,
        titulo: cand.vagaTitulo,
        texto: JSON.stringify(cand),
        midia_tipo: 'nenhuma',
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: cand.criadoEm || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      registrarAvisoSupabase('salvarCandidatura', error.message);
      return { ok: false, erro: traduzirErroSupabase(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: traduzirErroSupabase(err instanceof Error ? err.message : '') };
  }
}

export function corrigirTextoNeuws(valor: string): string {
  if (!valor) return valor;
  const base = sanitizarTextoPortuguesComAcento(valor);
  return base
    .replace(/INDAI[AÁ]\s*[-_]?\s*N+E+U+W+S+/gi, 'INDAIÁ NEWS')
    .replace(/INDAIA\s*[-_]?\s*NEWS/gi, 'INDAIÁ NEWS')
    .replace(/IND[AÁ]IA\s*[-_]?\s*NEUWS/gi, 'INDAIÁ NEWS')
    .replace(/INDA\s*[-_]?\s*(?:NEUWS|NEWS)/gi, 'INDAIÁ NEWS')
    .replace(/NEUWS/gi, 'NEWS');
}

export function corrigirJsonNeuws<T>(obj: T): { valor: T; alterou: boolean } {
  if (obj === null || obj === undefined) return { valor: obj, alterou: false };
  if (typeof obj === 'string') {
    const novo = corrigirTextoNeuws(obj);
    return { valor: novo as unknown as T, alterou: novo !== obj };
  }
  if (Array.isArray(obj)) {
    let alterou = false;
    const novo = obj.map((item) => {
      const r = corrigirJsonNeuws(item);
      if (r.alterou) alterou = true;
      return r.valor;
    });
    return { valor: novo as unknown as T, alterou };
  }
  if (typeof obj === 'object') {
    let alterou = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      const r = corrigirJsonNeuws(v);
      if (r.alterou) alterou = true;
      out[k] = r.valor;
    }
    return { valor: out as T, alterou };
  }
  return { valor: obj, alterou: false };
}

export async function corrigirMarcaIndaiaNeuwsSupabase(): Promise<{
  publicacoesAtualizadas: number;
  pedidosAtualizados: number;
  usuariosAtualizados: number;
  servicosAtualizados: number;
  cuponsAtualizados: number;
  representantesAtualizados: number;
}> {
  const resultado = {
    publicacoesAtualizadas: 0,
    pedidosAtualizados: 0,
    usuariosAtualizados: 0,
    servicosAtualizados: 0,
    cuponsAtualizados: 0,
    representantesAtualizados: 0,
  };
  if (!supabaseAdmin) return resultado;

  try {
    const { data: pubs } = await supabaseAdmin
      .from('publicacoes')
      .select('id, titulo, texto, autor_nome');
    for (const row of pubs || []) {
      const tituloOrig = String(row.titulo || '');
      const textoOrig = String(row.texto || '');
      const autorOrig = String(row.autor_nome || '');
      const tituloNovo = corrigirTextoNeuws(tituloOrig);
      const textoNovo = corrigirTextoNeuws(textoOrig);
      const autorNovo = corrigirTextoNeuws(autorOrig);
      if (tituloNovo !== tituloOrig || textoNovo !== textoOrig || autorNovo !== autorOrig) {
        const { error } = await supabaseAdmin
          .from('publicacoes')
          .update({
            titulo: tituloNovo || null,
            texto: textoNovo,
            autor_nome: autorNovo,
          })
          .eq('id', row.id);
        if (!error) resultado.publicacoesAtualizadas++;
      }
    }
  } catch (err) {
    registrarAvisoSupabase('corrigirNeuwsPublicacoes', err instanceof Error ? err.message : '');
  }

  try {
    const { data: peds } = await supabaseAdmin
      .from('pedidos_planos')
      .select('id, nome_comercio, anuncio_gerado, video_gerado, catalogo');
    for (const row of peds || []) {
      const nomeOrig = String(row.nome_comercio || '');
      const nomeNovo = corrigirTextoNeuws(nomeOrig);
      const anun = corrigirJsonNeuws(row.anuncio_gerado);
      const vid = corrigirJsonNeuws(row.video_gerado);
      const cat = corrigirJsonNeuws(row.catalogo);
      if (nomeNovo !== nomeOrig || anun.alterou || vid.alterou || cat.alterou) {
        const { error } = await supabaseAdmin
          .from('pedidos_planos')
          .update({
            nome_comercio: nomeNovo,
            anuncio_gerado: anun.valor,
            video_gerado: vid.valor,
            catalogo: cat.valor,
          })
          .eq('id', row.id);
        if (!error) resultado.pedidosAtualizados++;
      }
    }
  } catch (err) {
    registrarAvisoSupabase('corrigirNeuwsPedidos', err instanceof Error ? err.message : '');
  }

  try {
    let usrsRes = await supabaseAdmin
      .from('usuarios')
      .select('id, nome, descricao, anuncio_titulo, anuncio_texto');
    if (usrsRes.error) {
      usrsRes = (await supabaseAdmin
        .from('usuarios')
        .select('id, nome, descricao')) as typeof usrsRes;
    }
    for (const row of (usrsRes.data || []) as Array<Record<string, unknown>>) {
      const nomeOrig = String(row.nome || '');
      const descOrig = String(row.descricao || '');
      const anunTitOrig = String(row.anuncio_titulo || '');
      const anunTxtOrig = String(row.anuncio_texto || '');
      const nomeNovo = corrigirTextoNeuws(nomeOrig);
      const descNovo = corrigirTextoNeuws(descOrig);
      const anunTitNovo = corrigirTextoNeuws(anunTitOrig);
      const anunTxtNovo = corrigirTextoNeuws(anunTxtOrig);
      const patch: Record<string, unknown> = {};
      if (nomeNovo !== nomeOrig) patch.nome = nomeNovo;
      if (descNovo !== descOrig) patch.descricao = descNovo || null;
      if ('anuncio_titulo' in row && anunTitNovo !== anunTitOrig) {
        patch.anuncio_titulo = anunTitNovo || null;
      }
      if ('anuncio_texto' in row && anunTxtNovo !== anunTxtOrig) {
        patch.anuncio_texto = anunTxtNovo || null;
      }
      if (Object.keys(patch).length > 0) {
        const { error } = await supabaseAdmin
          .from('usuarios')
          .update(patch)
          .eq('id', row.id);
        if (!error) resultado.usuariosAtualizados++;
      }
    }
  } catch (err) {
    registrarAvisoSupabase('corrigirNeuwsUsuarios', err instanceof Error ? err.message : '');
  }

  try {
    const { data: srvs } = await supabaseAdmin
      .from('servicos')
      .select('id, nome, profissao, descricao, bairros');
    for (const row of (srvs || []) as Array<Record<string, unknown>>) {
      const nomeOrig = String(row.nome || '');
      const profOrig = String(row.profissao || '');
      const descOrig = String(row.descricao || '');
      const bairrosOrig = String(row.bairros || '');
      const nomeNovo = corrigirTextoNeuws(nomeOrig);
      const profNovo = corrigirTextoNeuws(profOrig);
      const descNovo = corrigirTextoNeuws(descOrig);
      const bairrosNovo = corrigirTextoNeuws(bairrosOrig);
      if (
        nomeNovo !== nomeOrig ||
        profNovo !== profOrig ||
        descNovo !== descOrig ||
        bairrosNovo !== bairrosOrig
      ) {
        const { error } = await supabaseAdmin
          .from('servicos')
          .update({
            nome: nomeNovo,
            profissao: profNovo,
            descricao: descNovo,
            bairros: bairrosNovo,
          })
          .eq('id', row.id);
        if (!error) resultado.servicosAtualizados++;
      }
    }
  } catch {
    // tabela opcional
  }

  try {
    const { data: cupons } = await supabaseAdmin
      .from('cupons')
      .select('id, comercio_nome, titulo');
    for (const row of (cupons || []) as Array<Record<string, unknown>>) {
      const nomeOrig = String(row.comercio_nome || '');
      const titOrig = String(row.titulo || '');
      const nomeNovo = corrigirTextoNeuws(nomeOrig);
      const titNovo = corrigirTextoNeuws(titOrig);
      if (nomeNovo !== nomeOrig || titNovo !== titOrig) {
        const { error } = await supabaseAdmin
          .from('cupons')
          .update({
            comercio_nome: nomeNovo || null,
            titulo: titNovo || null,
          })
          .eq('id', row.id);
        if (!error) resultado.cuponsAtualizados++;
      }
    }
  } catch {
    // ignora
  }

  try {
    const { data: reps } = await supabaseAdmin
      .from('representantes')
      .select('id, nome, cidade');
    for (const row of (reps || []) as Array<Record<string, unknown>>) {
      const nomeOrig = String(row.nome || '');
      const cidOrig = String(row.cidade || '');
      const nomeNovo = corrigirTextoNeuws(nomeOrig);
      const cidNovo = corrigirTextoNeuws(cidOrig);
      if (nomeNovo !== nomeOrig || cidNovo !== cidOrig) {
        const { error } = await supabaseAdmin
          .from('representantes')
          .update({
            nome: nomeNovo,
            cidade: cidNovo,
          })
          .eq('id', row.id);
        if (!error) resultado.representantesAtualizados++;
      }
    }
  } catch {
    // ignora
  }

  return resultado;
}

export const ID_CONFIG_VIDEOS_ADM = 'sistema-videos-adm-config';

export async function carregarVideosAdmSupabase(): Promise<VideoRubiGerado[] | null> {
  if (!supabaseAdmin && !supabaseServer) return null;
  const client = supabaseAdmin || supabaseServer;
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('publicacoes')
      .select('texto, criado_em')
      .eq('id', ID_CONFIG_VIDEOS_ADM)
      .maybeSingle();
    if (error || !data?.texto) return null;
    try {
      const parsed = JSON.parse(data.texto);
      if (Array.isArray(parsed)) return parsed as VideoRubiGerado[];
      if (parsed && Array.isArray(parsed.videos)) return parsed.videos as VideoRubiGerado[];
    } catch {
      return null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function salvarVideosAdmSupabase(
  videos: VideoRubiGerado[]
): Promise<{ ok: boolean; erro?: string; codigo?: string }> {
  if (!supabaseAdmin) return { ok: false, erro: 'Supabase não configurado.', codigo: 'SUPABASE_OFF' };
  try {
    const limpos = (videos || []).slice(0, 200).map((v) => ({
      ...v,
      titulo: sanitizarTextoPortuguesComAcento(v.titulo),
      texto: sanitizarTextoPortuguesComAcento(v.texto),
      comercioNome: sanitizarTextoPortuguesComAcento(v.comercioNome),
    }));
    const { error } = await supabaseAdmin.from('publicacoes').upsert(
      {
        id: ID_CONFIG_VIDEOS_ADM,
        usuario_id: null,
        tipo: 'video',
        autor_nome: 'Sistema Vídeos ADM',
        categoria: 'Comércios',
        titulo: 'Configuração de Vídeos do ADM',
        texto: JSON.stringify({
          videos: limpos,
          atualizadoEm: new Date().toISOString(),
        }),
        midia_tipo: 'video',
        midia_url: null,
        video_url: null,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criado_em: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      const msgFmt = formatarErroSupabaseDetalhado(error, 'Erro ao salvar lista de vídeos ADM');
      registrarAvisoSupabase('salvarVideosAdm', error.message);
      return { ok: false, erro: msgFmt, codigo: String(error.code || 'SUPABASE_ERRO') };
    }
    return { ok: true };
  } catch (err) {
    const msgBruta = err instanceof Error ? err.message : String(err || '');
    const msgFmt = formatarErroSupabaseDetalhado(msgBruta, 'Erro ao salvar lista de vídeos ADM');
    return { ok: false, erro: msgFmt, codigo: 'EXCECAO' };
  }
}
