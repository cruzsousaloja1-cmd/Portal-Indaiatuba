import crypto from 'node:crypto';
import type { GoogleGenAI } from '@google/genai';
import {
  CATEGORIAS_NOTICIAS_REAIS,
  type CategoriaNoticiaReal,
  type NoticiaRealItem,
  type StatusFonteNoticia,
} from '../src/types.ts';
import {
  calcularRelevanciaLocalNoticia,
  coletarUrlsFotoRepetidas,
  ehImagemNoticiaValida,
  chaveNormalizadaFotoNoticia,
} from '../src/utils/noticiasRelevancia.ts';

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
  const semCdata = decodificarEntidadesHtml(html)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<xml[\s\S]*?<\/xml>/gi, ' ');
  // Remove tags mesmo quando há aspas aninhadas do Microsoft Word (ex: style="font-family:"Calibri"")
  const semTags = semCdata
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^<\s]*mso-[^>\n]*>/gi, ' ')
    .replace(/^[^.!?]{0,140}">\s*/i, '')
    .replace(/^[\s"'>;]+/g, '');
  return decodificarEntidadesHtml(semTags)
    .replace(/line-height\s*:\s*\d+%?/gi, ' ')
    .replace(/\bcalibri\b|\btimes new roman\b|\bmso-[a-z-]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extrairTagXml(bloco: string, tag: string): string {
  const rx = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = bloco.match(rx);
  return m ? m[1].trim() : '';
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

function extrairFotoDoItemRss(
  bloco: string,
  linkBase: string
): { fotoUrl: string; origem: 'media' | 'corpo' | '' } {
  // 1) media:content / media:thumbnail
  const mediaMatch =
    bloco.match(/<media:content[^>]*url=["']([^"']+)["'][^>]*>/i) ||
    bloco.match(/<media:thumbnail[^>]*url=["']([^"']+)["'][^>]*>/i);
  if (mediaMatch?.[1]) {
    const ok = normalizarUrlImagem(mediaMatch[1], linkBase);
    if (ok) return { fotoUrl: ok, origem: 'media' };
  }
  // 2) enclosure com tipo imagem
  const encMatch =
    bloco.match(/<enclosure[^>]*type=["']image\/[^"']*["'][^>]*url=["']([^"']+)["'][^>]*>/i) ||
    bloco.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image\/[^"']*["'][^>]*>/i);
  if (encMatch?.[1]) {
    const ok = normalizarUrlImagem(encMatch[1], linkBase);
    if (ok) return { fotoUrl: ok, origem: 'media' };
  }
  // 3) img src dentro de content:encoded ou description (pode conter banner de parceiro)
  const corpoBruto = `${extrairTagXml(bloco, 'content:encoded')} ${extrairTagXml(bloco, 'description')}`;
  const corpoDec = decodificarEntidadesHtml(corpoBruto);
  const imgs = [...corpoDec.matchAll(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi)];
  for (const im of imgs) {
    const ok = normalizarUrlImagem(im[1], linkBase);
    if (ok) return { fotoUrl: ok, origem: 'corpo' };
  }
  return { fotoUrl: '', origem: '' };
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

function normalizarParaClassificacao(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function ehNoticiaPrevisaoTempo(titulo: string): boolean {
  const norm = normalizarParaClassificacao(titulo).trim();
  if (!norm) return false;
  return (
    /^previsao do tempo\b/.test(norm) ||
    /\bprevisao do tempo\s+(hoje|para|em|amanha|nesta|neste)\b/.test(norm) ||
    /^como fica o tempo\b/.test(norm) ||
    /^tempo hoje em indaiatuba\b/.test(norm)
  );
}

export function classificarCategoriaDeterministica(
  titulo: string,
  texto: string,
  fonteId?: string
): CategoriaNoticiaReal {
  const tituloNorm = normalizarParaClassificacao(titulo);
  const textoNorm = normalizarParaClassificacao(texto);

  const limparFalsosPositivos = (s: string): string =>
    s
      .replace(
        /\bseguranca (hidrica|alimentar|viaria|no trabalho|do trabalho|do paciente|digital|energetica|sanitaria|juridica|da informacao|nas transacoes)\b/g,
        ' '
      )
      .replace(/\bfim de ano\b/g, ' ')
      .replace(/\bferiados? de natal e ano novo\b/g, ' ')
      .replace(/\bcompras de natal\b/g, ' ')
      .replace(/\bnatal e ano novo\b/g, ' ');

  const t = limparFalsosPositivos(tituloNorm);
  const b = limparFalsosPositivos(textoNorm);

  // Atalho administrativo explícito (abre e fecha / recesso / conta / tributo / feiras livres)
  if (
    /\b(o que abre e o que fecha|abre e fecha|recesso|ponto facultativo|iptu|danfag|audiencia publica|sessao ordinaria|funcionamento dos servicos|funcionamento das feiras|feiras livres)\b/.test(
      t
    )
  ) {
    return 'Cidade';
  }

  // Peso forte no título (8 pts) para evitar que palavra solta no rodapé do texto desvie a categoria
  const pontuar = (padroes: RegExp[]): number => {
    let pts = 0;
    for (const rx of padroes) {
      if (rx.test(t)) pts += 8;
      else if (rx.test(b)) pts += 1;
    }
    return pts;
  };

  const scores: Record<CategoriaNoticiaReal, number> = {
    Cidade: 0,
    'Meio Ambiente': pontuar([
      /\bmeio ambiente\b/,
      /\bsaneamento\b/,
      /\bhidric[oa]\b/,
      /\besgoto\b/,
      /\bagua\b/,
      /\bmanancial\b/,
      /\brepresa\b/,
      /\bsustentabilidade\b/,
      /\breciclagem\b/,
      /\becoponto\b/,
      /\bcata[\s-]?bagulho\b/,
      /\breflorestamento\b/,
      /\barvore(s)?\b/,
      /\bparque ecologico\b/,
      /\bdesmatamento\b/,
      /\bpoluicao\b/,
      /\bsaae\b/,
    ]),
    Segurança: pontuar([
      /\bguarda civil\b/,
      /\bgcm\b/,
      /\bpolicia\b/,
      /\bpolicial\b/,
      /\bdelegacia\b/,
      /\bcrime(s)?\b/,
      /\bfurto\b/,
      /\bfurtad[oa]\b/,
      /\broubo\b/,
      /\broubad[oa]\b/,
      /\bassalto\b/,
      /\bprisao\b/,
      /\bpres[oa](s)?\b/,
      /\bapreensao\b/,
      /\bapreendid[oa](s)?\b/,
      /\bperseguicao\b/,
      /\btrafico\b/,
      /\bdroga(s)?\b/,
      /\bhomicidio\b/,
      /\bbalead[oa]\b/,
      /\bbombeiro(s)?\b/,
      /\bincendio\b/,
      /\bdefesa civil\b/,
      /\bseguranca publica\b/,
      /\bcidade mais segura\b/,
      /\bmuralha digital\b/,
      /\bacidente(s)?\b/,
      /\bcolisao\b/,
      /\bcolide\b/,
      /\bcapotamento\b/,
      /\bcapotar\b/,
      /\batropelamento\b/,
    ]),
    Trânsito: pontuar([
      /\btransito\b/,
      /\brua(s)?\b/,
      /\bavenida(s)?\b/,
      /\brodovia(s)?\b/,
      /\bsemaforo\b/,
      /\bsemaforic[oa]\b/,
      /\bcruzamento\b/,
      /\binterdicao\b/,
      /\binterditad[oa]\b/,
      /\bdesvio(s)?\b/,
      /\basfalto\b/,
      /\brecapeamento\b/,
      /\bobra(s)? viaria(s)?\b/,
      /\bcongestionamento\b/,
      /\bestacionamento\b/,
      /\bsinalizacao\b/,
      /\bonibus\b/,
      /\bitinerario\b/,
      /\bponto de embarque\b/,
      /\bvia colinas\b/,
      /\btrafego\b/,
      /\bmobilidade\b/,
    ]),
    Saúde: pontuar([
      /\bsaude\b/,
      /\bupa\b/,
      /\bubs\b/,
      /\bhospital\b/,
      /\bhaoc\b/,
      /\bvacina\b/,
      /\bvacinacao\b/,
      /\bdengue\b/,
      /\bmedic[oa](s)?\b/,
      /\bconsulta(s)?\b/,
      /\bexame(s)?\b/,
      /\bremedio(s)?\b/,
      /\bfarmacia\b/,
      /\bsus\b/,
      /\benfermagem\b/,
      /\bcirurgia\b/,
      /\bcancer\b/,
      /\btratamento\b/,
      /\bvirose(s)?\b/,
      /\binfeccao\b/,
      /\bansiedade\b/,
      /\bpronto[\s-]?socorro\b/,
    ]),
    Educação: pontuar([
      /\beducacao\b/,
      /\bescola(s)?\b/,
      /\bcreche(s)?\b/,
      /\baluno(s)?\b/,
      /\bprofessor(es|as)?\b/,
      /\bmatricula(s)?\b/,
      /\bvestibular\b/,
      /\benem\b/,
      /\bfatec\b/,
      /\betec\b/,
      /\bsenai\b/,
      /\bensino\b/,
      /\bformatura\b/,
      /\buniversidade\b/,
      /\bfaculdade\b/,
    ]),
    Esporte: pontuar([
      /\besporte(s)?\b/,
      /\bjogo(s)?\b/,
      /\bfutebol\b/,
      /\bprimavera\b/,
      /\bcampeonato\b/,
      /\bcorrida\b/,
      /\batleta(s)?\b/,
      /\bvolei\b/,
      /\bbasquete\b/,
      /\bnatacao\b/,
      /\bciclismo\b/,
      /\bginasio\b/,
      /\bestadio\b/,
      /\btorneio\b/,
    ]),
    Cultura: pontuar([
      /\bcultura\b/,
      /\bcultural\b/,
      /\bshow(s)?\b/,
      /\bfesta(s)?\b/,
      /\bfestival\b/,
      /\bteatro\b/,
      /\bmusica\b/,
      /\bconcerto\b/,
      /\bconcert\b/,
      /\bespetaculo\b/,
      /\bcinema\b/,
      /\bexposicao\b/,
      /\bmuseu\b/,
      /\bcarnaval\b/,
      /\bbiblioteca\b/,
      /\borquestra\b/,
    ]),
    Comércio: pontuar([
      /\bcomercio\b/,
      /\bcomercial\b/,
      /\blojac?s?\b/,
      /\bloja(s)?\b/,
      /\bshopping\b/,
      /\bempresa(s)?\b/,
      /\bindustria(s)?\b/,
      /\bbanco(s)?\b/,
      /\bbancari[oa]\b/,
      /\bcompras\b/,
      /\bvarejo\b/,
      /\bvendas\b/,
      /\bempreendedor\b/,
      /\beconomia\b/,
      /\bprocon\b/,
      /\bpix\b/,
      /\bsalario minimo\b/,
      /\bbandeira tarifaria\b/,
      /\bconsumidor(es)?\b/,
      /\bhorario(s)? especia(l|is)\b/,
    ]),
    Empregos: pontuar([
      /\bemprego(s)?\b/,
      /\bvaga(s)?\b/,
      /\bpat\b/,
      /\bcurriculo(s)?\b/,
      /\bcontratacao\b/,
      /\bcontrata\b/,
      /\bprocesso seletivo\b/,
      /\bconcurso publico\b/,
      /\bestagio(s)?\b/,
      /\btrabalhador(es)?\b/,
    ]),
  };

  if (fonteId === 'saae_indaiatuba' && scores['Meio Ambiente'] > 0) {
    scores['Meio Ambiente'] += 4;
  }

  let melhorCat: CategoriaNoticiaReal = 'Cidade';
  let melhorPts = 0;
  const ordemPreferencia: CategoriaNoticiaReal[] = [
    'Segurança',
    'Saúde',
    'Trânsito',
    'Meio Ambiente',
    'Educação',
    'Empregos',
    'Esporte',
    'Cultura',
    'Comércio',
  ];

  for (const cat of ordemPreferencia) {
    const pts = scores[cat] || 0;
    if (pts > melhorPts) {
      melhorPts = pts;
      melhorCat = cat;
    }
  }

  return melhorPts > 0 ? melhorCat : 'Cidade';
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
  fonteId?: string;
}): Promise<{ resumo: string; categoria: CategoriaNoticiaReal }> {
  const catFallback = classificarCategoriaDeterministica(
    params.tituloOriginal,
    params.trechoFonte,
    params.fonteId
  );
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

Regras obrigatórias de categoria:
- Meio Ambiente: água, esgoto, SAAE ambiental, saneamento, sustentabilidade, reciclagem, áreas verdes.
- Segurança: SOMENTE Guarda Civil, polícia, acidente, crime, furto, roubo, prisão, bombeiro, Defesa Civil.
- Saúde: UPA, UBS, hospital, vacina, doença, médico, tratamento.
- Trânsito: rua, avenida, obra viária, semáforo, ônibus, interdição, tráfego.
- Educação: escola, creche, aluno, ensino, faculdade.
- Esporte: jogo, campeonato, atleta, modalidade.
- Cultura: show, festa cultural, teatro, música, cinema, museu.
- Comércio: loja, shopping, banco, empresa, vendas, economia.
- Empregos: vaga de trabalho, PAT, contratação, concurso.
- Cidade: demais assuntos administrativos ou municipais.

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
    const catIA = CATEGORIAS_NOTICIAS_REAIS.includes(parsed.categoria as CategoriaNoticiaReal)
      ? (parsed.categoria as CategoriaNoticiaReal)
      : catFallback;
    // Se a regra determinística já identificou assunto específico, nunca deixa a IA trocar para outro assunto errado.
    const catOk = catFallback !== 'Cidade' ? catFallback : catIA;
    const resumoOk = parsed.resumo?.trim() ? parsed.resumo.trim().slice(0, 260) : resumoFallback;
    return { resumo: resumoOk, categoria: catOk };
  } catch {
    return { resumo: resumoFallback, categoria: catFallback };
  }
}

export { buscarOgImagePagina };

interface CandidatoBruto {
  fonte: FonteNoticiaConfianca;
  titulo: string;
  trecho: string;
  linkOriginal: string;
  linkNormalizado: string;
  fotoUrl: string;
  fotoOrigem: 'media' | 'corpo' | '';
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
      if (ehNoticiaPrevisaoTempo(titulo)) continue;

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

      // Fontes regionais entram se mencionarem Indaiatuba ou cidades vizinhas da região
      if (fonte.requerMencaoIndaiatuba) {
        const nivelReg = calcularRelevanciaLocalNoticia({
          titulo,
          resumo: trecho,
          fonteId: fonte.id,
        });
        if (nivelReg < 1) continue;
      }

      const linkFinal = linkBruto.replace(/^http:\/\//i, 'https://');
      const fotoRss = extrairFotoDoItemRss(bloco, linkFinal);

      candidatos.push({
        fonte,
        titulo: titulo.slice(0, 180),
        trecho: trecho.slice(0, 1200),
        linkOriginal: linkFinal,
        linkNormalizado,
        fotoUrl: fotoRss.fotoUrl,
        fotoOrigem: fotoRss.origem,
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

  // Deduplica por link normalizado, descartando excluídos e já salvos
  const vistosLinks = new Set<string>(params.linksJaSalvos);
  const todosDeduplicados: CandidatoBruto[] = [];

  // Prioriza Indaiatuba (2) > Região próxima (1) > Outras (0), depois mais recentes
  const nivelCandidato = (c: CandidatoBruto) =>
    calcularRelevanciaLocalNoticia({
      titulo: c.titulo,
      resumo: c.trecho.slice(0, 320),
      fonteId: c.fonte.id,
    });

  candidatosColetados.sort((a, b) => {
    const ra = nivelCandidato(a);
    const rb = nivelCandidato(b);
    if (ra !== rb) return rb - ra;
    return (Date.parse(b.dataOriginalIso) || 0) - (Date.parse(a.dataOriginalIso) || 0);
  });

  for (const cand of candidatosColetados) {
    if (params.linksExcluidos.has(cand.linkNormalizado)) continue;
    if (params.fontesBloqueadas.has(cand.fonte.id)) continue;
    if (vistosLinks.has(cand.linkNormalizado)) continue;
    vistosLinks.add(cand.linkNormalizado);
    todosDeduplicados.push(cand);
  }

  const locaisOuRegionais = todosDeduplicados.filter((c) => nivelCandidato(c) >= 1);
  const outrasNacionais = todosDeduplicados.filter((c) => nivelCandidato(c) === 0);

  // Notícia nacional / outra região só entra se faltar notícia local/regional suficiente
  const novosFiltrados =
    locaisOuRegionais.length >= 10
      ? locaisOuRegionais
      : [...locaisOuRegionais, ...outrasNacionais.slice(0, Math.max(0, 12 - locaisOuRegionais.length))];

  // Detecta imagens repetidas no mesmo RSS antes mesmo de buscar og:image (banners/anúncios fixos de feed)
  const urlsRepetidasRss = coletarUrlsFotoRepetidas(novosFiltrados);

  // Busca og:image principal da matéria:
  // - Sempre que não há foto no RSS
  // - Sempre que a foto do RSS veio apenas do corpo HTML (onde feeds como Comando Notícia injetam banner de parceiro)
  // - Sempre que a foto do RSS se repetiu em 2+ matérias diferentes
  const limiteProcessamento = novosFiltrados.slice(0, 24);
  for (let i = 0; i < limiteProcessamento.length; i += 4) {
    const lote = limiteProcessamento.slice(i, i + 4);
    await Promise.all(
      lote.map(async (item) => {
        if (item.fonte.viaGoogleNews) return;
        const chaveRss = chaveNormalizadaFotoNoticia(item.fotoUrl);
        const fotoRssSuspeita = Boolean(chaveRss && urlsRepetidasRss.has(chaveRss));
        const precisaBuscarOg =
          !item.fotoUrl ||
          fotoRssSuspeita ||
          item.fotoOrigem === 'corpo' ||
          item.fonte.id === 'comando_noticia';

        if (precisaBuscarOg) {
          const og = await buscarOgImagePagina(item.linkOriginal);
          if (og && ehImagemNoticiaValida(og)) {
            item.fotoUrl = og;
            item.fotoOrigem = 'media';
          } else if (fotoRssSuspeita) {
            item.fotoUrl = '';
          }
        }
      })
    );
  }

  // Segunda checagem de imagem repetida após resolver og:image: qualquer URL idêntica em 2+ matérias é removida
  const urlsRepetidasFinal = coletarUrlsFotoRepetidas(limiteProcessamento);
  for (const cand of limiteProcessamento) {
    const chave = chaveNormalizadaFotoNoticia(cand.fotoUrl);
    if (!ehImagemNoticiaValida(cand.fotoUrl) || (chave && urlsRepetidasFinal.has(chave))) {
      cand.fotoUrl = '';
    }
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
              fonteId: cand.fonte.id,
            })
          : {
              resumo: resumirTrechoFonte(cand.titulo, cand.trecho),
              categoria: classificarCategoriaDeterministica(cand.titulo, cand.trecho, cand.fonte.id),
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
