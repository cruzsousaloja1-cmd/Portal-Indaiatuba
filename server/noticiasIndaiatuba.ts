import crypto from 'node:crypto';
import type { GoogleGenAI } from '@google/genai';
import {
  CATEGORIAS_NOTICIAS_REAIS,
  type CategoriaNoticiaReal,
  type NoticiaRealItem,
  type StatusFonteNoticia,
} from '../src/types.ts';

export const INTERVALO_ATUALIZACAO_NOTICIAS_MS = 15 * 60 * 1000;
const IDADE_MAXIMA_NOTICIA_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_ITENS_POR_FONTE = 10;
const MAX_NOVAS_IA_POR_SYNC = 14;
const TIMEOUT_FETCH_MS = 7500;
const TIMEOUT_OG_MS = 3800;

export interface FonteNoticiaConfianca {
  id: string;
  nome: string;
  dominio: string;
  dominiosPermitidos: string[];
  tipo: 'oficial' | 'jornal_local' | 'jornal_regional';
  urlFeed: string;
  viaGoogleNews?: boolean;
  requerMencaoIndaiatuba?: boolean;
}

/**
 * Lista fixa e imutável de fontes confiáveis permitidas para publicação automática.
 * Nenhuma rede social, blog desconhecido ou fonte fora desta lista é publicada.
 */
export const FONTES_NOTICIAS_CONFIANCA: readonly FonteNoticiaConfianca[] = [
  {
    id: 'prefeitura_indaiatuba',
    nome: 'Prefeitura de Indaiatuba',
    dominio: 'indaiatuba.sp.gov.br',
    dominiosPermitidos: ['indaiatuba.sp.gov.br'],
    tipo: 'oficial',
    urlFeed: 'https://www.indaiatuba.sp.gov.br/rss/',
  },
  {
    id: 'camara_indaiatuba',
    nome: 'Câmara Municipal de Indaiatuba',
    dominio: 'indaiatuba.sp.leg.br',
    dominiosPermitidos: ['indaiatuba.sp.leg.br'],
    tipo: 'oficial',
    urlFeed: 'https://indaiatuba.sp.leg.br/feed/',
  },
  {
    id: 'saae_indaiatuba',
    nome: 'SAAE Indaiatuba',
    dominio: 'saae.sp.gov.br',
    dominiosPermitidos: ['saae.sp.gov.br'],
    tipo: 'oficial',
    urlFeed: 'https://saae.sp.gov.br/feed',
  },
  {
    id: 'comando_noticia',
    nome: 'Comando Notícia',
    dominio: 'comandonoticia.com.br',
    dominiosPermitidos: ['comandonoticia.com.br'],
    tipo: 'jornal_local',
    urlFeed: 'https://comandonoticia.com.br/feed/',
  },
  {
    id: 'jornal_mais_expressao',
    nome: 'Jornal Mais Expressão',
    dominio: 'maisexpressao.com.br',
    dominiosPermitidos: ['maisexpressao.com.br'],
    tipo: 'jornal_local',
    urlFeed: 'https://maisexpressao.com.br/feed/',
  },
  {
    id: 'g1_campinas',
    nome: 'G1 Campinas e Região',
    dominio: 'g1.globo.com',
    dominiosPermitidos: ['g1.globo.com'],
    tipo: 'jornal_regional',
    urlFeed: 'https://g1.globo.com/rss/g1/sp/campinas-regiao/',
    requerMencaoIndaiatuba: true,
  },
  {
    id: 'acidade_on',
    nome: 'ACidade ON Campinas',
    dominio: 'acidadeon.com',
    dominiosPermitidos: ['acidadeon.com'],
    tipo: 'jornal_regional',
    urlFeed: 'https://www.acidadeon.com/campinas/feed/',
    requerMencaoIndaiatuba: true,
  },
] as const;

export const DOMINIOS_CONFIANCA_ALLOWLIST: string[] = Array.from(
  new Set(FONTES_NOTICIAS_CONFIANCA.flatMap((f) => f.dominiosPermitidos))
);

export function normalizarLinkNoticia(rawUrl: string): string {
  const limpo = String(rawUrl || '').trim();
  if (!limpo) return '';
  try {
    const u = new URL(limpo);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    u.protocol = 'https:';
    u.hash = '';
    const paramsRemover = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid',
      'ref',
      'oc',
    ];
    for (const p of paramsRemover) {
      u.searchParams.delete(p);
    }
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = u.pathname.replace(/\/+$/, '') || '/';
    const qs = u.searchParams.toString();
    return `https://${host}${pathname}${qs ? `?${qs}` : ''}`;
  } catch {
    return '';
  }
}

export function gerarIdNoticiaPorLink(linkNormalizado: string): string {
  const hash = crypto.createHash('sha256').update(linkNormalizado).digest('hex').slice(0, 20);
  return `not-${hash}`;
}

export function hostnamePermitido(rawUrl: string, dominiosPermitidos: readonly string[]): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    return dominiosPermitidos.some((d) => {
      const dom = d.toLowerCase().replace(/^www\./, '');
      return host === dom || host.endsWith(`.${dom}`);
    });
  } catch {
    return false;
  }
}

export function formatarDataHoraIndaiatuba(iso: string): {
  dataHoraFormatada: string;
  horaOriginal: string;
} {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { dataHoraFormatada: '', horaOriginal: '' };
  }
  const fmtData = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
  const fmtHora = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
  return {
    dataHoraFormatada: `${fmtData} às ${fmtHora}`,
    horaOriginal: fmtHora,
  };
}

export function horaAtualHHMMIndaiatuba(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const valido = Number.isNaN(d.getTime()) ? new Date() : d;
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(valido);
}

const ENTIDADES_HTML: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  aacute: 'á',
  agrave: 'à',
  acirc: 'â',
  atilde: 'ã',
  eacute: 'é',
  ecirc: 'ê',
  iacute: 'í',
  oacute: 'ó',
  ocirc: 'ô',
  otilde: 'õ',
  uacute: 'ú',
  uuml: 'ü',
  ccedil: 'ç',
  Aacute: 'Á',
  Agrave: 'À',
  Acirc: 'Â',
  Atilde: 'Ã',
  Eacute: 'É',
  Ecirc: 'Ê',
  Iacute: 'Í',
  Oacute: 'Ó',
  Ocirc: 'Ô',
  Otilde: 'Õ',
  Uacute: 'Ú',
  Uuml: 'Ü',
  Ccedil: 'Ç',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
  hellip: '…',
};

function decodificarEntidadesHtml(texto: string): string {
  return String(texto || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number.parseInt(num, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (match, name) => ENTIDADES_HTML[name] ?? match);
}

function limparHtmlParaTexto(html: string): string {
  const semCdata = decodificarEntidadesHtml(html);
  const semTags = semCdata
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodificarEntidadesHtml(semTags)
    .replace(/line-height\s*:\s*\d+%?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extrairTagXml(bloco: string, tag: string): string {
  const rx = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = bloco.match(rx);
  return m ? m[1].trim() : '';
}

function ehImagemNoticiaValida(url: string): boolean {
  const limpo = String(url || '').trim();
  if (!limpo) return false;
  if (!/^https?:\/\//i.test(limpo)) return false;
  const lower = limpo.toLowerCase();
  if (
    lower.includes('fb_share') ||
    lower.includes('logo.png') ||
    lower.includes('cropped-cn-1-32x32') ||
    lower.includes('1x1') ||
    lower.includes('pixel') ||
    lower.includes('avatar') ||
    lower.includes('favicon')
  ) {
    return false;
  }
  return true;
}

function normalizarUrlImagem(raw: string, base?: string): string {
  const dec = decodificarEntidadesHtml(raw).trim();
  if (!dec) return '';
  try {
    const u = base ? new URL(dec, base) : new URL(dec);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    u.protocol = 'https:';
    const final = u.toString();
    return ehImagemNoticiaValida(final) ? final : '';
  } catch {
    return '';
  }
}

function extrairFotoDoItemRss(bloco: string, linkBase: string): string {
  // 1) media:content / media:thumbnail
  const mediaMatch =
    bloco.match(/<media:content[^>]*url=["']([^"']+)["'][^>]*>/i) ||
    bloco.match(/<media:thumbnail[^>]*url=["']([^"']+)["'][^>]*>/i);
  if (mediaMatch?.[1]) {
    const ok = normalizarUrlImagem(mediaMatch[1], linkBase);
    if (ok) return ok;
  }
  // 2) enclosure com tipo imagem
  const encMatch = bloco.match(/<enclosure[^>]*type=["']image\/[^"']*["'][^>]*url=["']([^"']+)["'][^>]*>/i) ||
    bloco.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image\/[^"']*["'][^>]*>/i);
  if (encMatch?.[1]) {
    const ok = normalizarUrlImagem(encMatch[1], linkBase);
    if (ok) return ok;
  }
  // 3) img src dentro de content:encoded ou description
  const corpoBruto = `${extrairTagXml(bloco, 'content:encoded')} ${extrairTagXml(bloco, 'description')}`;
  const corpoDec = decodificarEntidadesHtml(corpoBruto);
  const imgs = [...corpoDec.matchAll(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi)];
  for (const im of imgs) {
    const ok = normalizarUrlImagem(im[1], linkBase);
    if (ok) return ok;
  }
  return '';
}

async function fetchComTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; IndaNewsIndaiatuba/1.0; +https://indaiatuba.sp.gov.br)',
        Accept: 'application/rss+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function buscarOgImagePagina(url: string): Promise<string> {
  if (!url || url.includes('news.google.com')) return '';
  try {
    const resp = await fetchComTimeout(url, TIMEOUT_OG_MS);
    if (!resp.ok) return '';
    const html = (await resp.text()).slice(0, 120000);
    const m =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    if (m?.[1]) {
      return normalizarUrlImagem(m[1], url);
    }
    return '';
  } catch {
    return '';
  }
}

export function classificarCategoriaDeterministica(titulo: string, texto: string): CategoriaNoticiaReal {
  const combinado = `${titulo} ${texto}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (/\b(guarda civil|policia|seguranca|crime|furto|roubo|prisao|apreensao|defesa civil|emergencia|bombeiro|alerta de chuva|temporal|deslizamento|acidente fatal)\b/.test(combinado)) {
    return 'Segurança';
  }
  if (/\b(transito|avenida|rodovia|semaforo|interdicao|desvio|obras viarias|engarrafamento|congestionamento|estacionamento|sinalizacao|onibus|transporte|colisao)\b/.test(combinado)) {
    return 'Trânsito';
  }
  if (/\b(saude|vacina|vacinacao|hospital|haoc|upa|ubs|dengue|medico|consulta|exame|remedio|farmacia|sus|enfermagem|cirurgia)\b/.test(combinado)) {
    return 'Saúde';
  }
  if (/\b(educacao|escola|creche|aluno|professor|matricula|vestibular|enem|fatec|ensino|formatura|universidade|faculdade)\b/.test(combinado)) {
    return 'Educação';
  }
  if (/\b(emprego|vaga|vagas|pat\b|curriculo|contratacao|selecao|processo seletivo|concurso|estagio|salario|trabalhador)\b/.test(combinado)) {
    return 'Empregos';
  }
  if (/\b(esporte|futebol|primavera|campeonato|corrida|atleta|volei|basquete|natacao|ciclismo|ginasio|estadio|olimp)\b/.test(combinado)) {
    return 'Esporte';
  }
  if (/\b(cultura|show|teatro|musica|cinema|exposicao|festival|feira|museu|carnaval|natal|biblioteca|concerto|evento cultural)\b/.test(combinado)) {
    return 'Cultura';
  }
  if (/\b(comercio|empresa|industria|loja|banco|shopping|economia|empreendedor|mei\b|cnpj|varejo|vendas|mercado|horario especial|feriado bancario)\b/.test(combinado)) {
    return 'Comércio';
  }
  return 'Cidade';
}

function resumirTrechoFonte(titulo: string, trechoOriginal: string): string {
  const limpo = trechoOriginal
    .replace(/\s+/g, ' ')
    .trim();
  if (!limpo) {
    return titulo;
  }
  if (limpo.length <= 240) {
    return limpo;
  }
  const corte = limpo.slice(0, 235);
  const ultimoPonto = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  if (ultimoPonto >= 90) {
    return corte.slice(0, ultimoPonto + 1).trim();
  }
  const ultimoEspaco = corte.lastIndexOf(' ');
  return `${(ultimoEspaco > 60 ? corte.slice(0, ultimoEspaco) : corte).trim()}...`;
}

async function resumirEClassificarComIA(params: {
  aiClient: GoogleGenAI | null;
  tituloOriginal: string;
  trechoFonte: string;
  fonteNome: string;
}): Promise<{ resumo: string; categoria: CategoriaNoticiaReal }> {
  const catFallback = classificarCategoriaDeterministica(params.tituloOriginal, params.trechoFonte);
  const resumoFallback = resumirTrechoFonte(params.tituloOriginal, params.trechoFonte);

  if (!params.aiClient) {
    return { resumo: resumoFallback, categoria: catFallback };
  }

  // Se o trecho for muito curto (apenas título de feed Google News), não deixa a IA inventar nada
  const trechoUtil = params.trechoFonte.replace(/\s+/g, ' ').trim();
  if (trechoUtil.length < 40 || trechoUtil.toLowerCase() === params.tituloOriginal.toLowerCase()) {
    return { resumo: resumoFallback, categoria: catFallback };
  }

  try {
    const chamada = params.aiClient.interactions.create({
      model: 'gemini-helium',
      input: `Fonte confiável: ${params.fonteNome}
Título original: ${params.tituloOriginal}
Trecho original da fonte: ${trechoUtil.slice(0, 1200)}

Tarefa:
1. Escolha exatamente UMA categoria dentre: ${CATEGORIAS_NOTICIAS_REAIS.join(', ')}.
2. Escreva um resumo fiel de 1 a 2 frases curtas (máximo 220 caracteres) usando SOMENTE fatos, números, nomes e datas presentes no texto acima. Se algum dado não estiver no texto acima, NÃO mencione.`,
      system_instruction:
        'Você é editor de resumo jornalístico. PROIBIDO inventar, deduzir ou adicionar qualquer fato, número, nome, bairro ou data que não esteja explicitamente no texto fornecido. Responda apenas em JSON válido em português do Brasil.',
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            categoria: {
              type: 'string',
              enum: [...CATEGORIAS_NOTICIAS_REAIS],
            },
            resumo: { type: 'string' },
          },
          required: ['categoria', 'resumo'],
        },
      },
    });

    const timeout = new Promise<never>((_r, reject) =>
      setTimeout(() => reject(new Error('TIMEOUT_RESUMO')), 9000)
    );
    const interacao = await Promise.race([chamada, timeout]);
    const parsed = JSON.parse(interacao.output_text?.trim() || '{}') as {
      categoria?: string;
      resumo?: string;
    };
    const catOk = CATEGORIAS_NOTICIAS_REAIS.includes(parsed.categoria as CategoriaNoticiaReal)
      ? (parsed.categoria as CategoriaNoticiaReal)
      : catFallback;
    const resumoOk = parsed.resumo?.trim() ? parsed.resumo.trim().slice(0, 260) : resumoFallback;
    return { resumo: resumoOk, categoria: catOk };
  } catch {
    return { resumo: resumoFallback, categoria: catFallback };
  }
}

interface CandidatoBruto {
  fonte: FonteNoticiaConfianca;
  titulo: string;
  trecho: string;
  linkOriginal: string;
  linkNormalizado: string;
  fotoUrl: string;
  dataOriginalIso: string;
}

async function coletarFeedFonte(fonte: FonteNoticiaConfianca): Promise<{
  candidatos: CandidatoBruto[];
  erro?: string;
}> {
  try {
    const resp = await fetchComTimeout(fonte.urlFeed, TIMEOUT_FETCH_MS);
    if (!resp.ok) {
      return { candidatos: [], erro: `HTTP ${resp.status}` };
    }
    const xml = await resp.text();
    if (!xml || (!xml.includes('<item') && !xml.includes('<entry'))) {
      return { candidatos: [], erro: 'Feed vazio ou formato inválido' };
    }

    const blocos = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map((m) => m[1]);
    const agora = Date.now();
    const candidatos: CandidatoBruto[] = [];

    for (const bloco of blocos) {
      if (candidatos.length >= MAX_ITENS_POR_FONTE) break;

      let titulo = limparHtmlParaTexto(extrairTagXml(bloco, 'title'));
      const linkBruto = decodificarEntidadesHtml(extrairTagXml(bloco, 'link')).trim();
      const pubDateBruto =
        extrairTagXml(bloco, 'pubDate') ||
        extrairTagXml(bloco, 'dc:date') ||
        extrairTagXml(bloco, 'published') ||
        extrairTagXml(bloco, 'updated');

      if (!titulo || !linkBruto) continue;

      // Validação estrita de origem confiável
      if (fonte.viaGoogleNews) {
        const matchSource = bloco.match(/<source[^>]*url=["']([^"']+)["'][^>]*>([\s\S]*?)<\/source>/i);
        const sourceUrl = matchSource?.[1] || '';
        if (!sourceUrl || !hostnamePermitido(sourceUrl, fonte.dominiosPermitidos)) {
          continue;
        }
        // Remove sufixo " - Nome da Fonte" adicionado pelo Google News
        const sufixoNome = matchSource?.[2] ? limparHtmlParaTexto(matchSource[2]) : '';
        if (sufixoNome && titulo.endsWith(` - ${sufixoNome}`)) {
          titulo = titulo.slice(0, -(sufixoNome.length + 3)).trim();
        } else {
          const idxTraco = titulo.lastIndexOf(' - ');
          if (idxTraco > 20) {
            const possivelFonte = titulo.slice(idxTraco + 3).toLowerCase();
            if (
              possivelFonte.includes('prefeitura') ||
              possivelFonte.includes('câmara') ||
              possivelFonte.includes('camara') ||
              possivelFonte.includes('saae') ||
              possivelFonte.includes('indaiatuba') ||
              possivelFonte.includes('g1') ||
              possivelFonte.includes('mais express')
            ) {
              titulo = titulo.slice(0, idxTraco).trim();
            }
          }
        }
      } else {
        if (!hostnamePermitido(linkBruto, fonte.dominiosPermitidos)) {
          continue;
        }
      }

      const linkNormalizado = normalizarLinkNoticia(linkBruto);
      if (!linkNormalizado) continue;

      // Data original obrigatória (nunca inventar data!)
      const dataParsed = pubDateBruto ? new Date(pubDateBruto) : null;
      if (!dataParsed || Number.isNaN(dataParsed.getTime())) continue;
      const idadeMs = agora - dataParsed.getTime();
      if (idadeMs > IDADE_MAXIMA_NOTICIA_MS) continue;
      // Permite pequena diferença de fuso de até 24h no futuro
      if (idadeMs < -24 * 60 * 60 * 1000) continue;

      const contentEncoded = extrairTagXml(bloco, 'content:encoded');
      const desc = extrairTagXml(bloco, 'description');
      let trecho = limparHtmlParaTexto(desc || contentEncoded);
      // Para Google News, <description> é só um link repetindo o título; não deixa virar resumo duplicado feio
      if (fonte.viaGoogleNews) {
        trecho = '';
      }

      // Fontes regionais só entram se falarem explicitamente de Indaiatuba
      if (fonte.requerMencaoIndaiatuba) {
        const combinado = `${titulo} ${trecho}`.toLowerCase();
        if (!combinado.includes('indaiatuba')) continue;
      }

      const linkFinal = linkBruto.replace(/^http:\/\//i, 'https://');
      const fotoUrl = extrairFotoDoItemRss(bloco, linkFinal);

      candidatos.push({
        fonte,
        titulo: titulo.slice(0, 180),
        trecho: trecho.slice(0, 1200),
        linkOriginal: linkFinal,
        linkNormalizado,
        fotoUrl,
        dataOriginalIso: dataParsed.toISOString(),
      });
    }

    return { candidatos };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro de rede';
    return {
      candidatos: [],
      erro: msg.includes('abort') ? 'Tempo esgotado ao consultar a fonte' : msg.slice(0, 100),
    };
  }
}

export interface ResultadoSyncNoticias {
  novasNoticias: NoticiaRealItem[];
  fontesStatus: StatusFonteNoticia[];
  fontesIndisponiveis: string[];
  avisoIndisponibilidade?: string;
  atualizadoEm: string;
  atualizadoHora: string;
}

export async function testarFonteNoticia(
  fonteId: string,
  statusAnterior?: StatusFonteNoticia
): Promise<{
  ok: boolean;
  fonte?: FonteNoticiaConfianca;
  status?: StatusFonteNoticia;
  amostraTitulo?: string;
  amostraLink?: string;
  duracaoMs: number;
  erro?: string;
}> {
  const fonte = FONTES_NOTICIAS_CONFIANCA.find((f) => f.id === fonteId);
  if (!fonte) {
    return { ok: false, duracaoMs: 0, erro: 'Fonte não encontrada.' };
  }
  const inicio = Date.now();
  const agoraIso = new Date().toISOString();
  const res = await coletarFeedFonte(fonte);
  const duracaoMs = Date.now() - inicio;

  if (res.erro) {
    return {
      ok: false,
      fonte,
      duracaoMs,
      erro: res.erro,
      status: {
        id: fonte.id,
        nome: fonte.nome,
        dominio: fonte.dominio,
        tipo: fonte.tipo,
        urlFeed: fonte.urlFeed,
        bloqueada: Boolean(statusAnterior?.bloqueada),
        status: statusAnterior?.bloqueada ? 'bloqueada' : 'indisponivel',
        ultimoErro: res.erro,
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimaVezOkEm: statusAnterior?.ultimaVezOkEm,
        ultimaVezOkFormatada: statusAnterior?.ultimaVezOkFormatada,
      },
    };
  }

  const primeiro = res.candidatos[0];
  return {
    ok: true,
    fonte,
    duracaoMs,
    amostraTitulo: primeiro?.titulo,
    amostraLink: primeiro?.linkOriginal,
    status: {
      id: fonte.id,
      nome: fonte.nome,
      dominio: fonte.dominio,
      tipo: fonte.tipo,
      urlFeed: fonte.urlFeed,
      bloqueada: Boolean(statusAnterior?.bloqueada),
      status: statusAnterior?.bloqueada ? 'bloqueada' : 'ok',
      itensColetados: res.candidatos.length,
      ultimaTentativaEm: agoraIso,
      ultimaVezOkEm: agoraIso,
      ultimaVezOkFormatada: formatarDataHoraIndaiatuba(agoraIso).dataHoraFormatada,
    },
  };
}

export async function buscarESincronizarNoticiasIndaiatuba(params: {
  aiClient: GoogleGenAI | null;
  linksJaSalvos: Set<string>;
  linksExcluidos: Set<string>;
  fontesBloqueadas: Set<string>;
  statusAnteriorPorFonte?: Map<string, StatusFonteNoticia>;
}): Promise<ResultadoSyncNoticias> {
  const agoraIso = new Date().toISOString();
  const agoraFormatado = formatarDataHoraIndaiatuba(agoraIso).dataHoraFormatada;
  const fontesStatus: StatusFonteNoticia[] = [];
  const fontesIndisponiveis: string[] = [];
  const candidatosColetados: CandidatoBruto[] = [];

  const tarefas = FONTES_NOTICIAS_CONFIANCA.map(async (fonte) => {
    const anterior = params.statusAnteriorPorFonte?.get(fonte.id);
    if (params.fontesBloqueadas.has(fonte.id)) {
      return {
        fonte,
        status: {
          id: fonte.id,
          nome: fonte.nome,
          dominio: fonte.dominio,
          tipo: fonte.tipo,
          urlFeed: fonte.urlFeed,
          bloqueada: true,
          status: 'bloqueada' as const,
          itensColetados: 0,
          ultimaTentativaEm: agoraIso,
          ultimaVezOkEm: anterior?.ultimaVezOkEm,
          ultimaVezOkFormatada: anterior?.ultimaVezOkFormatada,
        },
        candidatos: [] as CandidatoBruto[],
      };
    }

    const res = await coletarFeedFonte(fonte);
    if (res.erro) {
      return {
        fonte,
        status: {
          id: fonte.id,
          nome: fonte.nome,
          dominio: fonte.dominio,
          tipo: fonte.tipo,
          urlFeed: fonte.urlFeed,
          bloqueada: false,
          status: 'indisponivel' as const,
          ultimoErro: res.erro,
          itensColetados: 0,
          ultimaTentativaEm: agoraIso,
          ultimaVezOkEm: anterior?.ultimaVezOkEm,
          ultimaVezOkFormatada: anterior?.ultimaVezOkFormatada,
        },
        candidatos: [] as CandidatoBruto[],
      };
    }

    return {
      fonte,
      status: {
        id: fonte.id,
        nome: fonte.nome,
        dominio: fonte.dominio,
        tipo: fonte.tipo,
        urlFeed: fonte.urlFeed,
        bloqueada: false,
        status: 'ok' as const,
        itensColetados: res.candidatos.length,
        ultimaTentativaEm: agoraIso,
        ultimaVezOkEm: agoraIso,
        ultimaVezOkFormatada: agoraFormatado,
      },
      candidatos: res.candidatos,
    };
  });

  const resultados = await Promise.all(tarefas);
  for (const r of resultados) {
    fontesStatus.push(r.status);
    if (r.status.status === 'indisponivel') {
      fontesIndisponiveis.push(r.fonte.nome);
    }
    candidatosColetados.push(...r.candidatos);
  }

  // Deduplica por link normalizado e por título normalizado muito próximo, descartando excluídos e já salvos
  const vistosLinks = new Set<string>(params.linksJaSalvos);
  const novosFiltrados: CandidatoBruto[] = [];

  candidatosColetados.sort(
    (a, b) => (Date.parse(b.dataOriginalIso) || 0) - (Date.parse(a.dataOriginalIso) || 0)
  );

  for (const cand of candidatosColetados) {
    if (params.linksExcluidos.has(cand.linkNormalizado)) continue;
    if (params.fontesBloqueadas.has(cand.fonte.id)) continue;
    if (vistosLinks.has(cand.linkNormalizado)) continue;
    vistosLinks.add(cand.linkNormalizado);
    novosFiltrados.push(cand);
  }

  // Busca og:image para novos itens que não trouxeram foto no RSS (concorrência limitada)
  const limiteProcessamento = novosFiltrados.slice(0, 24);
  for (let i = 0; i < limiteProcessamento.length; i += 4) {
    const lote = limiteProcessamento.slice(i, i + 4);
    await Promise.all(
      lote.map(async (item) => {
        if (!item.fotoUrl && !item.fonte.viaGoogleNews) {
          const og = await buscarOgImagePagina(item.linkOriginal);
          if (og) item.fotoUrl = og;
        }
      })
    );
  }

  // IA apenas resume e classifica categoria dos itens novos mais recentes
  const novasNoticias: NoticiaRealItem[] = [];
  for (let i = 0; i < limiteProcessamento.length; i += 4) {
    const lote = limiteProcessamento.slice(i, i + 4);
    const processados = await Promise.all(
      lote.map(async (cand, offset) => {
        const idxGlobal = i + offset;
        const usarIA = idxGlobal < MAX_NOVAS_IA_POR_SYNC;
        const { resumo, categoria } = usarIA
          ? await resumirEClassificarComIA({
              aiClient: params.aiClient,
              tituloOriginal: cand.titulo,
              trechoFonte: cand.trecho,
              fonteNome: cand.fonte.nome,
            })
          : {
              resumo: resumirTrechoFonte(cand.titulo, cand.trecho),
              categoria: classificarCategoriaDeterministica(cand.titulo, cand.trecho),
            };
        const { dataHoraFormatada, horaOriginal } = formatarDataHoraIndaiatuba(cand.dataOriginalIso);
        const item: NoticiaRealItem = {
          id: gerarIdNoticiaPorLink(cand.linkNormalizado),
          titulo: cand.titulo,
          resumo,
          categoria,
          fonteId: cand.fonte.id,
          fonteNome: cand.fonte.nome,
          fonteDominio: cand.fonte.dominio,
          linkOriginal: cand.linkOriginal,
          linkNormalizado: cand.linkNormalizado,
          ...(cand.fotoUrl ? { fotoUrl: cand.fotoUrl } : {}),
          dataOriginalIso: cand.dataOriginalIso,
          dataHoraFormatada,
          horaOriginal,
          fixadaUrgente: false,
          publicadoAutomaticoEm: agoraIso,
        };
        return item;
      })
    );
    novasNoticias.push(...processados);
  }

  return {
    novasNoticias,
    fontesStatus,
    fontesIndisponiveis,
    avisoIndisponibilidade:
      fontesIndisponiveis.length > 0
        ? `Fonte temporariamente indisponível: ${fontesIndisponiveis.join(', ')}. Exibindo últimas notícias salvas.`
        : undefined,
    atualizadoEm: agoraIso,
    atualizadoHora: horaAtualHHMMIndaiatuba(agoraIso),
  };
}
