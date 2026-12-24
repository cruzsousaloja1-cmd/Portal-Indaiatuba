import crypto from 'node:crypto';
import type { GoogleGenAI } from '@google/genai';
import {
  AREAS_VAGA_EMPREGO,
  type AreaVagaEmprego,
  type CurriculoDadosForm,
  type OrigemVagaEmprego,
  type StatusFonteVaga,
  type VagaEmpregoItem,
} from '../src/types.ts';

export const INTERVALO_ATUALIZACAO_VAGAS_MS = 60 * 60 * 1000; // 1 hora
const TIMEOUT_FETCH_MS = 9000;
const MAX_NOVAS_IA_POR_SYNC = 25;

export const URL_PAT_INDAIATUBA =
  'https://www.indaiatuba.sp.gov.br/desenvolvimento-economico-industria-comercio-e-turismo/pat/vagas-disponiveis/';
export const URL_PREFEITURA_RSS = 'https://www.indaiatuba.sp.gov.br/rss/';
export const URL_INDAIATUBA_EMPREGA =
  'https://www.indaiatuba.sp.gov.br/desenvolvimento-economico-industria-comercio-e-turismo/indaiatuba-emprega-/';

export const URL_PAT_SALTO = 'https://salto.sp.gov.br/pat/';
export const URL_PAT_SALTO_API = 'https://salto.sp.gov.br/wp-json/wp/v2/pages?slug=pat';
export const URL_PREFEITURA_SALTO_POSTS =
  'https://salto.sp.gov.br/wp-json/wp/v2/posts';

export const URL_PREFEITURA_CAMPINAS_API = 'https://portal-adm.campinas.sp.gov.br/api/v1';
export const URL_CPAT_CAMPINAS = 'https://cpat.campinas.sp.gov.br/';
export const URL_PREFEITURA_CAMPINAS_CONCURSOS = 'https://campinas.sp.gov.br/servico/concursos-e-empregos';

export const URL_PREFEITURA_MONTE_MOR_CONCURSOS =
  'https://www.montemor.sp.gov.br/portal/servicos/1135/concursos-publicos/';
export const URL_PREFEITURA_MONTE_MOR_NOTICIAS =
  'https://www.montemor.sp.gov.br/portal/noticias/3';

export const URL_PREFEITURA_ITU = 'https://www.itu.sp.gov.br/feed/';
export const URL_PREFEITURA_ELIAS_FAUSTO = 'https://www.eliasfausto.sp.gov.br/';

const DOMINIOS_OFICIAIS_VAGAS = [
  'indaiatuba.sp.gov.br',
  'salto.sp.gov.br',
  'itu.sp.gov.br',
  'eliasfausto.sp.gov.br',
  'montemor.sp.gov.br',
  'campinas.sp.gov.br',
] as const;

export const FONTES_OFICIAIS_VAGAS = [
  {
    id: 'pat_indaiatuba',
    nome: 'PAT – Posto de Atendimento ao Trabalhador de Indaiatuba',
    url: URL_PAT_INDAIATUBA,
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_indaiatuba',
    nome: 'Prefeitura Municipal de Indaiatuba',
    url: URL_PREFEITURA_RSS,
    tipo: 'direta' as const,
  },
  {
    id: 'pat_salto',
    nome: 'PAT – Posto de Atendimento ao Trabalhador de Salto',
    url: URL_PAT_SALTO,
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_salto',
    nome: 'Prefeitura da Estância Turística de Salto',
    url: 'https://salto.sp.gov.br/',
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_campinas',
    nome: 'Prefeitura de Campinas / CPAT Campinas',
    url: URL_PREFEITURA_CAMPINAS_CONCURSOS,
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_monte_mor',
    nome: 'Prefeitura Municipal de Monte Mor',
    url: URL_PREFEITURA_MONTE_MOR_CONCURSOS,
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_itu',
    nome: 'Prefeitura da Estância Turística de Itu',
    url: URL_PREFEITURA_ITU,
    tipo: 'direta' as const,
  },
  {
    id: 'prefeitura_elias_fausto',
    nome: 'Prefeitura Municipal de Elias Fausto',
    url: URL_PREFEITURA_ELIAS_FAUSTO,
    tipo: 'direta' as const,
  },
];

const ENTIDADES_HTML: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  aacute: 'á',
  Aacute: 'Á',
  agrave: 'à',
  Agrave: 'À',
  acirc: 'â',
  Acirc: 'Â',
  atilde: 'ã',
  Atilde: 'Ã',
  eacute: 'é',
  Eacute: 'É',
  egrave: 'è',
  Egrave: 'È',
  ecirc: 'ê',
  Ecirc: 'Ê',
  iacute: 'í',
  Iacute: 'Í',
  oacute: 'ó',
  Oacute: 'Ó',
  ocirc: 'ô',
  Ocirc: 'Ô',
  otilde: 'õ',
  Otilde: 'Õ',
  uacute: 'ú',
  Uacute: 'Ú',
  uuml: 'ü',
  Uuml: 'Ü',
  ccedil: 'ç',
  Ccedil: 'Ç',
  ordf: 'ª',
  ordm: 'º',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  bull: '•',
};

export function decodificarEntidadesHtml(texto: string): string {
  return String(texto || '')
    .replace(/&([a-zA-Z]+);/g, (_m, nome: string) => ENTIDADES_HTML[nome] ?? `&${nome};`)
    .replace(/&#(\d+);/g, (_m, cod: string) => {
      const n = Number(cod);
      return Number.isFinite(n) && n >= 32 && n <= 1114111 ? String.fromCodePoint(n) : ' ';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n >= 32 && n <= 1114111 ? String.fromCodePoint(n) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export function limparHtmlTexto(raw: string): string {
  return decodificarEntidadesHtml(
    String(raw || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

const SIGLAS_PRESERVAR = new Set([
  'PCD',
  'CNH',
  'TI',
  'RH',
  'DP',
  'CLT',
  'ADM',
  'PCP',
  'CNC',
  'NR',
  'SAC',
  'B2B',
  'B2C',
  'MEI',
  'NF',
  'SP',
  'PAT',
  'CPAT',
  'II',
  'III',
  'IV',
]);

const CONECTIVOS_MINUSCULA = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'em',
  'no',
  'na',
  'com',
  'para',
  'por',
  'a',
  'o',
]);

export function formatarTituloCargo(bruto: string): string {
  const limpo = decodificarEntidadesHtml(bruto).replace(/\s+/g, ' ').trim();
  if (!limpo) return '';
  if (limpo !== limpo.toUpperCase()) return limpo;
  const palavras = limpo.split(' ');
  return palavras
    .map((p, idx) => {
      const pura = p.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (SIGLAS_PRESERVAR.has(pura)) return p.toUpperCase();
      const lower = p.toLowerCase();
      if (idx > 0 && CONECTIVOS_MINUSCULA.has(lower)) return lower;
      return lower.replace(/^([a-zà-ü])/i, (c) => c.toUpperCase());
    })
    .join(' ');
}

export function normalizarTextoBusca(texto: string): string {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function urlOficialPermitida(rawUrl: string): boolean {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    return DOMINIOS_OFICIAIS_VAGAS.some((dom) => host === dom || host.endsWith(`.${dom}`));
  } catch {
    return false;
  }
}

export function formatarDataBR(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  } catch {
    return '';
  }
}

export function horaAtualHHMMIndaiatuba(iso?: string): string {
  try {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(d);
  } catch {
    return '';
  }
}

function parseDataBRParaIso(dataBR: string, fallbackIso: string): string {
  const m = dataBR.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return fallbackIso;
  const iso = `${m[3]}-${m[2]}-${m[1]}T12:00:00-03:00`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : fallbackIso;
}

const MESES_PT: Record<string, string> = {
  janeiro: '01',
  fevereiro: '02',
  marco: '03',
  abril: '04',
  maio: '05',
  junho: '06',
  julho: '07',
  agosto: '08',
  setembro: '09',
  outubro: '10',
  novembro: '11',
  dezembro: '12',
  jan: '01',
  fev: '02',
  mar: '03',
  abr: '04',
  mai: '05',
  jun: '06',
  jul: '07',
  ago: '08',
  set: '09',
  out: '10',
  nov: '11',
  dez: '12',
};

function prazoAindaAberto(texto: string): boolean {
  const norm = normalizarTextoBusca(texto);
  const hoje = new Date();
  const limitePassado = new Date(hoje.getTime() - 24 * 60 * 60 * 1000);

  // Detecta "ate ... DD/MM/YYYY" (inclusive "ate as 16h00 do dia 30/11/2026")
  const mNum = norm.match(
    /ate\s+(?:o\s+dia\s+|as\s+\d{1,2}h\d{0,2}\s+do\s+dia\s+)?(\d{1,2})\/(\d{2})\/(\d{4})/
  );
  if (mNum) {
    const d = new Date(`${mNum[3]}-${mNum[2]}-${mNum[1].padStart(2, '0')}T23:59:59-03:00`);
    if (Number.isFinite(d.getTime())) return d.getTime() >= limitePassado.getTime();
  }

  const mExt = norm.match(
    /ate\s+(?:o\s+dia\s+|as\s+\d{1,2}h\d{0,2}\s+do\s+dia\s+)?(\d{1,2})\s+de\s+([a-z]+)(?:\s+de\s+(\d{4}))?/
  );
  if (mExt) {
    const mes = MESES_PT[mExt[2]];
    if (mes) {
      let ano = mExt[3] ? Number(mExt[3]) : hoje.getFullYear();
      if (!mExt[3] && Number(mes) < hoje.getMonth() + 1 - 6) {
        ano += 1;
      }
      const d = new Date(`${ano}-${mes}-${mExt[1].padStart(2, '0')}T23:59:59-03:00`);
      if (Number.isFinite(d.getTime())) return d.getTime() >= limitePassado.getTime();
    }
  }
  return true;
}

export function classificarAreaVaga(texto: string): AreaVagaEmprego {
  const n = normalizarTextoBusca(texto);
  if (
    /\b(pedreiro|servente|obras?|construcao|azulejista|carpinteiro|armador|gesso|pintor|encanador|soldador|serralheiro|vidraceiro|impermeabiliz)\b/.test(
      n
    )
  ) {
    return 'Construção Civil';
  }
  if (
    /\b(eletricista|mecanico|manutencao|eletrotecnic|refrigeracao|ar condicionado|predial|tecnico de manutencao|borracheiro|funileiro)\b/.test(
      n
    )
  ) {
    return 'Manutenção e Elétrica';
  }
  if (
    /\b(cozinha|cozinheiro|cozinheira|confeiteiro|padeiro|acougueiro|garcom|atendente de lanchonete|atendente de mesa|salgadeiro|chapeiro|pizzaiolo|copa|copeiro|laticinio|frios|restaurante)\b/.test(
      n
    )
  ) {
    return 'Alimentação e Cozinha';
  }
  if (
    /\b(motorista|entregador|motoboy|empilhadeira|logistica|almoxarife|estoquista|expedicao|separador|conferente|carga|descarga|frete)\b/.test(
      n
    )
  ) {
    return 'Logística e Transporte';
  }
  if (
    /\b(producao|operador|maquina|cnc|torneiro|fresador|montador|solda|metalurgic|usinagem|qualidade|embalador|industria|fabrica|injecao|acabamento)\b/.test(
      n
    )
  ) {
    return 'Indústria e Produção';
  }
  if (
    /\b(limpeza|faxineiro|diarista|zelador|porteiro|vigilante|vigia|guarda|controlador de acesso|jardineiro|conservacao|servicos gerais|auxiliar de limpeza)\b/.test(
      n
    )
  ) {
    return 'Limpeza e Conservação';
  }
  if (
    /\b(enferm|cuidador|farmacia|dentista|odonto|recepcionista de clinica|hospital|saude|fisioterap|nutricion|tecnico de enfermagem|laboratorio)\b/.test(
      n
    )
  ) {
    return 'Saúde e Cuidados';
  }
  if (
    /\b(ti\b|informatica|desenvolvedor|programador|suporte tecnico|rede|sistemas|analista de dados|software|hardware)\b/.test(
      n
    )
  ) {
    return 'Tecnologia e TI';
  }
  if (/\b(professor|educador|pedagog|monitor escolar|creche|bercarista|estagio pedagogia)\b/.test(n)) {
    return 'Educação';
  }
  if (
    /\b(administrativo|financeiro|contabil|fiscal|rh\b|recursos humanos|compras|faturamento|secretaria|recepcionista|escritorio|assistente de departamento|dp\b)\b/.test(
      n
    )
  ) {
    return 'Administrativo e Financeiro';
  }
  if (
    /\b(vendedor|vendas|caixa|atendente|balcao|loja|comercio|repositor|promotor|telemarketing|consultor|cliente|recepcao|estetica|cabeleireir|manicure)\b/.test(
      n
    )
  ) {
    return 'Atendimento e Vendas';
  }
  if (/\b(ajudante|auxiliar|geral)\b/.test(n)) {
    return 'Serviços Gerais';
  }
  return 'Outros';
}

function normalizarSalarioFonte(raw: string): string | undefined {
  const s = decodificarEntidadesHtml(raw).trim();
  if (!s) return undefined;
  if (/^a\/c$|^a\s*combinar$/i.test(s)) return 'A combinar';
  if (/^\d{1,3}(\.\d{3})*,\d{2}$/.test(s)) return `R$ ${s}`;
  if (/^r\$\s*/i.test(s)) return s;
  return s;
}

function gerarIdVaga(chave: string): string {
  const hash = crypto.createHash('sha256').update(chave).digest('hex').slice(0, 20);
  return `vaga-${hash}`;
}

export async function buscarVagasPATIndaiatuba(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  const dataFmt = formatarDataBR(agoraIso);
  try {
    const resp = await fetch(URL_PAT_INDAIATUBA, {
      headers: {
        'User-Agent': 'PortalComercialIndaiatuba/1.0 (+https://www.indaiatuba.sp.gov.br)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const html = await resp.text();
    const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/gi)];
    if (tables.length === 0) {
      throw new Error('Tabela de vagas não localizada na página oficial do PAT.');
    }

    const vagas: VagaEmpregoItem[] = [];
    const vistas = new Set<string>();

    for (const tableMatch of tables) {
      const tableHtml = tableMatch[0];
      const rows = [...tableHtml.matchAll(/<tr[\s\S]*?<\/tr>/gi)];
      if (rows.length < 3) continue;

      const escolaridadeCabecalho = limparHtmlTexto(rows[0][0]);
      if (!escolaridadeCabecalho) continue;
      const ehTabelaPcd = /\bpcd\b/i.test(escolaridadeCabecalho);

      for (let i = 2; i < rows.length; i++) {
        const cells = [...rows[i][0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
          limparHtmlTexto(c[1])
        );
        if (cells.length < 4) continue;
        const ocupacaoBruta = cells[0];
        if (!ocupacaoBruta || /^ocupa[cç][aã]o$/i.test(ocupacaoBruta)) continue;

        const quantNum = parseInt(String(cells[1] || '1').replace(/\D/g, ''), 10);
        const quantidade = Number.isFinite(quantNum) && quantNum > 0 ? quantNum : 1;
        const expRaw = cells[2] || '';
        const salRaw = cells[3] || '';
        const obsRaw = cells[4] || '';

        const expNorm = normalizarTextoBusca(expRaw);
        const obsNorm = normalizarTextoBusca(obsRaw);
        const cargoNorm = normalizarTextoBusca(ocupacaoBruta);

        const semExperiencia =
          !expNorm ||
          expNorm.includes('nenhuma') ||
          expNorm.includes('sem experiencia') ||
          expNorm === 'nao';
        const pcd =
          ehTabelaPcd || obsNorm.includes('pcd') || cargoNorm.includes('pcd') || obsNorm.includes('deficienc');
        const jovemAprendiz =
          obsNorm.includes('aprendiz') ||
          cargoNorm.includes('aprendiz') ||
          obsNorm.includes('primeiro emprego');

        const titulo = formatarTituloCargo(ocupacaoBruta);
        const salario = normalizarSalarioFonte(salRaw);
        const experiencia = expRaw
          ? semExperiencia
            ? 'Sem experiência exigida'
            : formatarTituloCargo(expRaw)
          : undefined;

        const partesReq: string[] = [];
        if (escolaridadeCabecalho && !ehTabelaPcd) {
          partesReq.push(`Escolaridade: ${escolaridadeCabecalho}`);
        } else if (ehTabelaPcd) {
          partesReq.push('Vaga exclusiva para PCD');
        }
        if (experiencia) partesReq.push(`Experiência: ${experiencia}`);
        if (obsRaw) partesReq.push(`Observações: ${formatarTituloCargo(obsRaw)}`);
        if (quantidade > 1) partesReq.push(`${quantidade} oportunidades abertas`);

        const slugChave = normalizarTextoBusca(
          `${escolaridadeCabecalho}|${ocupacaoBruta}|${expRaw}|${salRaw}|${obsRaw}`
        ).replace(/[^a-z0-9]+/g, '-');
        const chaveDeduplicacao = `pat-indaiatuba:${slugChave}`;
        if (vistas.has(chaveDeduplicacao)) continue;
        vistas.add(chaveDeduplicacao);

        const area = classificarAreaVaga(`${ocupacaoBruta} ${obsRaw}`);
        const resumoBase = `${titulo} via PAT Indaiatuba (${quantidade} ${quantidade === 1 ? 'vaga' : 'vagas'}). ${
          semExperiencia ? 'Não exige experiência anterior.' : experiencia ? `Experiência: ${experiencia}.` : ''
        }${salario && salario !== 'A combinar' ? ` Faixa salarial informada: ${salario}.` : ''}`.trim();

        vagas.push({
          id: gerarIdVaga(chaveDeduplicacao),
          titulo,
          empresa: '',
          bairroOuCidade: 'Indaiatuba - SP',
          salario,
          quantidade,
          experiencia,
          escolaridade: ehTabelaPcd ? 'PCD (conforme edital do PAT)' : escolaridadeCabecalho,
          requisitos: partesReq.join(' · ') || 'Consultar detalhes presenciais no PAT de Indaiatuba.',
          resumoIA: resumoBase,
          area,
          semExperiencia,
          pcd,
          jovemAprendiz,
          origem: 'pat_indaiatuba',
          fonteNome: 'PAT Indaiatuba (Prefeitura)',
          fonteLink: `${URL_PAT_INDAIATUBA}#${encodeURIComponent(slugChave.slice(0, 48))}`,
          dataPublicacao: agoraIso,
          dataFormatada: dataFmt,
          chaveDeduplicacao,
        });
      }
    }

    return {
      vagas,
      status: {
        id: 'pat_indaiatuba',
        nome: 'PAT – Posto de Atendimento ao Trabalhador de Indaiatuba',
        url: URL_PAT_INDAIATUBA,
        status: vagas.length > 0 ? 'ok' : 'indisponivel',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
        ultimoErro: vagas.length === 0 ? 'Nenhuma vaga listada no momento no site do PAT.' : undefined,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'pat_indaiatuba',
        nome: 'PAT – Posto de Atendimento ao Trabalhador de Indaiatuba',
        url: URL_PAT_INDAIATUBA,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar o PAT.',
      },
    };
  }
}

export async function buscarVagasPrefeituraRSS(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  try {
    const resp = await fetch(URL_PREFEITURA_RSS, {
      headers: {
        'User-Agent': 'PortalComercialIndaiatuba/1.0',
        Accept: 'application/rss+xml,application/xml,text/xml',
      },
      signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const xml = await resp.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];

    const vagas: VagaEmpregoItem[] = [];
    const vistas = new Set<string>();

    for (const m of items) {
      const bloco = m[1];
      const titulo = limparHtmlTexto(bloco.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
      const linkBruto = limparHtmlTexto(bloco.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '');
      const desc = limparHtmlTexto(bloco.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '');
      const pubDate = limparHtmlTexto(bloco.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '');

      if (!titulo || !linkBruto || !urlOficialPermitida(linkBruto)) continue;
      const tituloNorm = normalizarTextoBusca(titulo);
      const combinado = normalizarTextoBusca(`${titulo} ${desc}`);
      const ehEmprego =
        /\b(vaga de emprego|vagas de emprego|pat\b|processo seletivo|concurso publico|estagio|jovem aprendiz|indaiatuba emprega|oportunidade de trabalho|mutirao de emprego)\b/.test(
          tituloNorm
        ) &&
        !/\b(encerra 202\d|retrospectiva|balanco|entregas|concurso literario|concurso de)\b/.test(
          tituloNorm
        );
      if (!ehEmprego || !prazoAindaAberto(`${titulo} ${desc}`)) continue;

      let linkNorm = linkBruto.trim();
      try {
        const u = new URL(linkNorm);
        u.protocol = 'https:';
        u.hash = '';
        linkNorm = u.toString().replace(/\/+$/, '');
      } catch {
        continue;
      }

      if (vistas.has(linkNorm)) continue;
      vistas.add(linkNorm);

      const dataMs = pubDate ? Date.parse(pubDate) : NaN;
      const dataIso = Number.isFinite(dataMs) ? new Date(dataMs).toISOString() : agoraIso;

      const semExperiencia = /sem experiencia|primeiro emprego|nao exige experiencia/.test(combinado);
      const pcd = /\bpcd\b|pessoa com deficiencia/.test(combinado);
      const jovemAprendiz = /aprendiz|estagio|primeiro emprego/.test(combinado);

      vagas.push({
        id: gerarIdVaga(linkNorm),
        titulo: titulo.slice(0, 140),
        empresa: 'Prefeitura Municipal de Indaiatuba',
        bairroOuCidade: 'Indaiatuba - SP',
        requisitos: desc ? desc.slice(0, 280) : 'Consulte os requisitos completos no comunicado oficial da Prefeitura.',
        resumoIA: desc ? desc.slice(0, 220) : titulo,
        area: classificarAreaVaga(`${titulo} ${desc}`),
        semExperiencia,
        pcd,
        jovemAprendiz,
        origem: 'prefeitura_indaiatuba',
        fonteNome: 'Prefeitura de Indaiatuba (Oficial)',
        fonteLink: linkNorm,
        dataPublicacao: dataIso,
        dataFormatada: formatarDataBR(dataIso),
        chaveDeduplicacao: linkNorm,
      });
    }

    return {
      vagas,
      status: {
        id: 'prefeitura_indaiatuba',
        nome: 'Prefeitura Municipal de Indaiatuba (Concursos e Editais)',
        url: URL_PREFEITURA_RSS,
        status: 'ok',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_indaiatuba',
        nome: 'Prefeitura Municipal de Indaiatuba (Concursos e Editais)',
        url: URL_PREFEITURA_RSS,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar RSS da Prefeitura.',
      },
    };
  }
}

export async function buscarVagasPATSalto(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  try {
    let htmlConteudo = '';
    let dataModificadaIso = agoraIso;

    try {
      const respApi = await fetch(URL_PAT_SALTO_API, {
        headers: {
          'User-Agent': 'IndaiaNewsPortal/1.0',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
      });
      if (respApi.ok) {
        const json = (await respApi.json()) as Array<{
          modified_gmt?: string;
          modified?: string;
          content?: { rendered?: string };
        }>;
        if (Array.isArray(json) && json[0]?.content?.rendered) {
          htmlConteudo = json[0].content.rendered;
          if (json[0].modified_gmt) {
            const ms = Date.parse(`${json[0].modified_gmt}Z`);
            if (Number.isFinite(ms)) dataModificadaIso = new Date(ms).toISOString();
          }
        }
      }
    } catch {
      // Fallback para página HTML direta
    }

    if (!htmlConteudo) {
      const respHtml = await fetch(URL_PAT_SALTO, {
        headers: {
          'User-Agent': 'IndaiaNewsPortal/1.0',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
      });
      if (!respHtml.ok) throw new Error(`HTTP ${respHtml.status}`);
      htmlConteudo = await respHtml.text();
    }

    const textoCabecalho = limparHtmlTexto(htmlConteudo.slice(0, 1500));
    const matchDataPat = textoCabecalho.match(/Atualizadas?\s+em\s+(\d{2}\/\d{2}\/\d{4})/i);
    const dataVagasIso = matchDataPat ? parseDataBRParaIso(matchDataPat[1], dataModificadaIso) : dataModificadaIso;
    const dataVagasFmt = formatarDataBR(dataVagasIso);

    const paragrafos = [...htmlConteudo.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
    const vagas: VagaEmpregoItem[] = [];
    const vistas = new Set<string>();

    for (const pMatch of paragrafos) {
      const rawHtml = pMatch[1];
      const linhas = rawHtml
        .replace(/<br\s*\/?>/gi, '\n')
        .split(/\n|•/)
        .map((s) => limparHtmlTexto(s))
        .filter(Boolean);
      if (linhas.length === 0) continue;

      const primeira = linhas[0];
      const mVaga = primeira.match(/^(\d{5,9})\s*[–—-]\s*(.+)$/);
      if (!mVaga) continue;

      const codigo = mVaga[1];
      const restoTitulo = mVaga[2].trim();
      const mQtd = restoTitulo.match(/\((\d+)\s*vagas?\)/i);
      const quantidade = mQtd ? Math.max(1, parseInt(mQtd[1], 10) || 1) : 1;
      const tituloBruto = restoTitulo
        .replace(/\(\s*\d+\s*vagas?\s*\)/gi, '')
        .replace(/[-\s]+$/, '')
        .trim();
      const titulo = formatarTituloCargo(tituloBruto);
      if (!titulo) continue;

      const detalhes = linhas.slice(1);
      const textoDetNorm = normalizarTextoBusca(`${tituloBruto} ${detalhes.join(' ')}`);

      const escolaridadeItem = detalhes.find((d) =>
        /ensino|fundamental|medio|médio|superior|alfabetizado|tecnico|técnico/i.test(d)
      );
      const expItem = detalhes.find((d) => /experi[êe]ncia/i.test(d));
      const semExperiencia =
        textoDetNorm.includes('nao exige experiencia') ||
        textoDetNorm.includes('sem experiencia') ||
        textoDetNorm.includes('nao necessita experiencia');
      const pcd =
        /\bpcd\b|deficienc/i.test(textoDetNorm);
      const jovemAprendiz =
        /aprendiz|estagio|estágio|primeiro emprego/i.test(textoDetNorm);

      const chaveDeduplicacao = `pat-salto:${codigo}:${normalizarTextoBusca(titulo).replace(/[^a-z0-9]+/g, '-')}`;
      if (vistas.has(chaveDeduplicacao)) continue;
      vistas.add(chaveDeduplicacao);

      const requisitos = detalhes.join(' · ') || 'Consultar encaminhamento presencial no PAT Salto.';
      const resumo = `${titulo} via PAT Salto (${quantidade} ${quantidade === 1 ? 'vaga' : 'vagas'}). ${
        semExperiencia ? 'Não exige experiência.' : expItem ? `${expItem}.` : ''
      }`.trim();

      vagas.push({
        id: gerarIdVaga(chaveDeduplicacao),
        titulo,
        empresa: '',
        bairroOuCidade: 'Salto - SP',
        quantidade,
        experiencia: semExperiencia ? 'Sem experiência exigida' : expItem,
        escolaridade: escolaridadeItem,
        requisitos,
        resumoIA: resumo,
        area: classificarAreaVaga(`${titulo} ${requisitos}`),
        semExperiencia,
        pcd,
        jovemAprendiz,
        origem: 'pat_salto',
        fonteNome: 'PAT Salto (Prefeitura)',
        fonteLink: `${URL_PAT_SALTO}#vaga-${codigo}`,
        dataPublicacao: dataVagasIso,
        dataFormatada: dataVagasFmt,
        chaveDeduplicacao,
      });
    }

    return {
      vagas,
      status: {
        id: 'pat_salto',
        nome: 'PAT – Posto de Atendimento ao Trabalhador de Salto',
        url: URL_PAT_SALTO,
        status: vagas.length > 0 ? 'ok' : 'indisponivel',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
        ultimoErro: vagas.length === 0 ? 'Nenhuma vaga listada no PAT Salto.' : undefined,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'pat_salto',
        nome: 'PAT – Posto de Atendimento ao Trabalhador de Salto',
        url: URL_PAT_SALTO,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar PAT Salto.',
      },
    };
  }
}

export async function buscarVagasPrefeituraSalto(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  const limiteMs = Date.now() - 120 * 24 * 60 * 60 * 1000;
  try {
    const [r1, r2] = await Promise.all([
      fetch(`${URL_PREFEITURA_SALTO_POSTS}?per_page=10&search=${encodeURIComponent('processo seletivo')}`, {
        headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
      }),
      fetch(`${URL_PREFEITURA_SALTO_POSTS}?per_page=10&search=${encodeURIComponent('concurso')}`, {
        headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
      }),
    ]);

    const posts: Array<{
      id: number;
      date_gmt?: string;
      link: string;
      title?: { rendered?: string };
      excerpt?: { rendered?: string };
    }> = [];
    if (r1.ok) {
      const a = await r1.json();
      if (Array.isArray(a)) posts.push(...a);
    }
    if (r2.ok) {
      const b = await r2.json();
      if (Array.isArray(b)) posts.push(...b);
    }
    if (!r1.ok && !r2.ok) throw new Error(`HTTP ${r1.status}`);

    const vagas: VagaEmpregoItem[] = [];
    const vistas = new Set<string>();

    for (const p of posts) {
      const link = String(p.link || '').trim().replace(/\/+$/, '');
      if (!link || !urlOficialPermitida(link) || vistas.has(link)) continue;
      const titulo = limparHtmlTexto(p.title?.rendered || '');
      const desc = limparHtmlTexto(p.excerpt?.rendered || '');
      if (!titulo) continue;

      const dataMs = p.date_gmt ? Date.parse(`${p.date_gmt}Z`) : NaN;
      if (!Number.isFinite(dataMs) || dataMs < limiteMs) continue;

      const tNorm = normalizarTextoBusca(titulo);
      const combNorm = normalizarTextoBusca(`${titulo} ${desc}`);
      const ehMutiraoOuFeirao = /\b(mutirao|feirao)\b/.test(tNorm);
      if (ehMutiraoOuFeirao && Date.now() - dataMs > 14 * 24 * 60 * 60 * 1000) continue;
      const ehOportunidade =
        /\b(abre inscricoes|processo seletivo|concurso publico|mutirao de vagas|feirao de emprego|vagas de emprego)\b/.test(
          tNorm
        ) &&
        !/\b(altera locais|gabarito|homologacao|resultado final|classificacao final|leilao|conservatorio|curso)\b/.test(
          tNorm
        );
      if (!ehOportunidade || !prazoAindaAberto(`${titulo} ${desc}`)) continue;

      vistas.add(link);
      const dataIso = new Date(dataMs).toISOString();
      vagas.push({
        id: gerarIdVaga(link),
        titulo: titulo.slice(0, 140),
        empresa: 'Prefeitura da Estância Turística de Salto',
        bairroOuCidade: 'Salto - SP',
        requisitos: desc ? desc.slice(0, 280) : 'Consulte o edital oficial no site da Prefeitura de Salto.',
        resumoIA: desc ? desc.slice(0, 220) : titulo,
        area: classificarAreaVaga(`${titulo} ${desc}`),
        semExperiencia: /sem experiencia|primeiro emprego|nao exige experiencia/.test(combNorm),
        pcd: /\bpcd\b|pessoa com deficiencia/.test(combNorm),
        jovemAprendiz: /aprendiz|estagio/.test(combNorm),
        origem: 'prefeitura_salto',
        fonteNome: 'Prefeitura de Salto (Oficial)',
        fonteLink: link,
        dataPublicacao: dataIso,
        dataFormatada: formatarDataBR(dataIso),
        chaveDeduplicacao: link,
      });
    }

    return {
      vagas,
      status: {
        id: 'prefeitura_salto',
        nome: 'Prefeitura de Salto (Editais e Seleções)',
        url: 'https://salto.sp.gov.br/',
        status: 'ok',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_salto',
        nome: 'Prefeitura de Salto (Editais e Seleções)',
        url: 'https://salto.sp.gov.br/',
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar Prefeitura de Salto.',
      },
    };
  }
}

interface CampinasNoticiaResumo {
  not_id?: string | number;
  not_titulo?: string;
  not_subtitulo?: string;
}

interface CampinasNoticiaDetalhe {
  not_id?: string | number;
  not_titulo?: string;
  not_subtitulo?: string;
  not_data?: string;
  not_texto?: string;
}

export async function buscarVagasCampinas(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  const limiteMs = Date.now() - 90 * 24 * 60 * 60 * 1000;
  try {
    const consultas = ['concurso', 'CPAT', 'vaga', 'processo seletivo'];
    const respostas = await Promise.all(
      consultas.map(async (q) => {
        try {
          const r = await fetch(
            `${URL_PREFEITURA_CAMPINAS_API}/noticias-busca?titulo=${encodeURIComponent(q)}`,
            {
              headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'application/json' },
              signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
            }
          );
          if (!r.ok) return [] as CampinasNoticiaResumo[];
          const j = await r.json();
          return Array.isArray(j) ? (j as CampinasNoticiaResumo[]) : [];
        } catch {
          return [] as CampinasNoticiaResumo[];
        }
      })
    );

    const candidatas = new Map<string, CampinasNoticiaResumo>();
    for (const lista of respostas) {
      for (const item of lista.slice(0, 12)) {
        const id = String(item.not_id || '').trim();
        const tit = limparHtmlTexto(String(item.not_titulo || ''));
        if (!id || !tit) continue;
        const tNorm = normalizarTextoBusca(tit);
        if (
          /\b(convoca|convocacao|nomeia|nomeacao|aprovados|gabarito|homologa|novo horario|cursos musicais|rotas afro|ideathon|residencia|literario|fotografico|premia|festival|cultural)\b/.test(
            tNorm
          )
        ) {
          continue;
        }
        const ehRelevante =
          /\b(concurso|vaga|vagas|cpat|processo seletivo|emprego|empregos|talentos|inscricoes)\b/.test(
            tNorm
          );
        if (!ehRelevante) continue;
        if (!candidatas.has(id)) candidatas.set(id, item);
      }
    }

    const idsChecar = Array.from(candidatas.keys()).slice(0, 12);
    const detalhes = await Promise.all(
      idsChecar.map(async (id) => {
        try {
          const r = await fetch(`${URL_PREFEITURA_CAMPINAS_API}/noticias-integra/${id}`, {
            headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'application/json' },
            signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
          });
          if (!r.ok) return null;
          const j = (await r.json()) as CampinasNoticiaDetalhe[] | CampinasNoticiaDetalhe;
          return Array.isArray(j) ? j[0] || null : j;
        } catch {
          return null;
        }
      })
    );

    const vagas: VagaEmpregoItem[] = [];
    for (const det of detalhes) {
      if (!det || !det.not_id || !det.not_titulo) continue;
      const titulo = limparHtmlTexto(det.not_titulo);
      const sub = limparHtmlTexto(det.not_subtitulo || '');
      const textoLimpo = limparHtmlTexto(det.not_texto || '');
      const dtMatch = String(det.not_data || '').match(/datetime="([^"]+)"/i);
      const dataMs = dtMatch ? Date.parse(dtMatch[1]) : NaN;
      if (!Number.isFinite(dataMs) || dataMs < limiteMs) continue;

      const combinado = `${titulo} ${sub} ${textoLimpo}`;
      if (!prazoAindaAberto(combinado)) continue;

      const tNorm = normalizarTextoBusca(titulo);
      const combNorm = normalizarTextoBusca(combinado);
      const ehCpat = tNorm.includes('cpat');
      const origem: OrigemVagaEmprego = ehCpat ? 'pat_campinas' : 'prefeitura_campinas';

      // Extrai quantidade de vagas real somente se mencionada explicitamente
      const mQtd = combinado.match(/(\d{1,4})\s+vagas/i) || combinado.match(/vagas:\s*(\d{1,4})/i);
      const quantidade = mQtd ? Math.max(1, parseInt(mQtd[1], 10) || 1) : undefined;
      const mSal = combinado.match(/R\$\s*[\d.]+,\d{2}/);
      const salario = mSal ? mSal[0] : undefined;

      const dataIso = new Date(dataMs).toISOString();
      const chave = `campinas:${det.not_id}`;

      vagas.push({
        id: gerarIdVaga(chave),
        titulo: titulo.slice(0, 140),
        empresa: ehCpat ? 'CPAT Campinas (Prefeitura)' : 'Prefeitura Municipal de Campinas',
        bairroOuCidade: 'Campinas - SP',
        salario,
        quantidade,
        requisitos: (sub || textoLimpo).slice(0, 280) || 'Consulte detalhes no portal da Prefeitura de Campinas.',
        resumoIA: (sub || textoLimpo).slice(0, 220) || titulo,
        area: classificarAreaVaga(combinado),
        semExperiencia: /sem experiencia|primeiro emprego|nao exige experiencia/.test(combNorm),
        pcd: /\bpcd\b|pessoas com deficiencia/.test(combNorm),
        jovemAprendiz: /aprendiz|estagio/.test(combNorm),
        origem,
        fonteNome: ehCpat ? 'CPAT Campinas (Prefeitura)' : 'Prefeitura de Campinas (Oficial)',
        fonteLink: ehCpat ? URL_CPAT_CAMPINAS : URL_PREFEITURA_CAMPINAS_CONCURSOS,
        dataPublicacao: dataIso,
        dataFormatada: formatarDataBR(dataIso),
        chaveDeduplicacao: chave,
      });
    }

    return {
      vagas,
      status: {
        id: 'prefeitura_campinas',
        nome: 'Prefeitura de Campinas / CPAT Campinas',
        url: URL_PREFEITURA_CAMPINAS_CONCURSOS,
        status: 'ok',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_campinas',
        nome: 'Prefeitura de Campinas / CPAT Campinas',
        url: URL_PREFEITURA_CAMPINAS_CONCURSOS,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar Campinas.',
      },
    };
  }
}

export async function buscarVagasMonteMor(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  try {
    const respServ = await fetch(URL_PREFEITURA_MONTE_MOR_CONCURSOS, {
      headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
    });
    if (!respServ.ok) throw new Error(`HTTP ${respServ.status}`);
    const htmlServ = await respServ.text();
    const blocoDesc =
      htmlServ.match(/<div class="srv_descricao_servico[\s\S]*?<\/div>/i)?.[0] || '';

    const linksCertames = [
      ...blocoDesc.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi),
    ]
      .map((m) => ({
        url: m[1].startsWith('http') ? m[1] : `https://www.montemor.sp.gov.br${m[1]}`,
        titulo: limparHtmlTexto(m[2]),
      }))
      .filter((x) => x.titulo && urlOficialPermitida(x.url));

    const vagas: VagaEmpregoItem[] = [];
    const vistas = new Set<string>();

    const detalhes = await Promise.all(
      linksCertames.slice(0, 8).map(async (item) => {
        try {
          const r = await fetch(item.url, {
            headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'text/html' },
            signal: AbortSignal.timeout(TIMEOUT_FETCH_MS),
          });
          if (!r.ok) return { item, texto: '' };
          const h = await r.text();
          const b = h.match(/<div class="srv_descricao_servico[\s\S]*?<\/div>\s*<!--/i)?.[0] || '';
          return { item, texto: limparHtmlTexto(b) };
        } catch {
          return { item, texto: '' };
        }
      })
    );

    for (const { item, texto } of detalhes) {
      const comb = `${item.titulo} ${texto}`;
      if (!prazoAindaAberto(comb)) continue;
      const urlNorm = item.url.replace(/\/+$/, '');
      if (vistas.has(urlNorm)) continue;
      vistas.add(urlNorm);

      // Tenta extrair data de início do edital caso informada
      const mDataExt = texto.match(/(\d{1,2})\s+de\s+([a-zç]+)\s+de\s+(\d{4})/i);
      let dataIso = agoraIso;
      if (mDataExt) {
        const mes = MESES_PT[normalizarTextoBusca(mDataExt[2])];
        if (mes) {
          const ms = Date.parse(`${mDataExt[3]}-${mes}-${mDataExt[1].padStart(2, '0')}T12:00:00-03:00`);
          if (Number.isFinite(ms)) dataIso = new Date(ms).toISOString();
        }
      }

      const combNorm = normalizarTextoBusca(comb);
      vagas.push({
        id: gerarIdVaga(urlNorm),
        titulo: item.titulo.slice(0, 140),
        empresa: 'Prefeitura Municipal de Monte Mor',
        bairroOuCidade: 'Monte Mor - SP',
        requisitos: texto ? texto.slice(0, 280) : 'Consulte o edital oficial no portal da Prefeitura de Monte Mor.',
        resumoIA: texto ? texto.slice(0, 220) : item.titulo,
        area: classificarAreaVaga(comb),
        semExperiencia: /sem experiencia|nao exige experiencia/.test(combNorm),
        pcd: /\bpcd\b|pessoa com deficiencia/.test(combNorm),
        jovemAprendiz: /aprendiz|estagio/.test(combNorm),
        origem: 'prefeitura_monte_mor',
        fonteNome: 'Prefeitura de Monte Mor (Oficial)',
        fonteLink: urlNorm,
        dataPublicacao: dataIso,
        dataFormatada: formatarDataBR(dataIso),
        chaveDeduplicacao: urlNorm,
      });
    }

    return {
      vagas,
      status: {
        id: 'prefeitura_monte_mor',
        nome: 'Prefeitura Municipal de Monte Mor (Concursos e Processos Seletivos)',
        url: URL_PREFEITURA_MONTE_MOR_CONCURSOS,
        status: 'ok',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_monte_mor',
        nome: 'Prefeitura Municipal de Monte Mor (Concursos e Processos Seletivos)',
        url: URL_PREFEITURA_MONTE_MOR_CONCURSOS,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Falha ao consultar Prefeitura de Monte Mor.',
      },
    };
  }
}

export async function buscarVagasItu(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  try {
    const resp = await fetch(URL_PREFEITURA_ITU, {
      headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'application/rss+xml,text/xml' },
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const xml = await resp.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
    const vagas: VagaEmpregoItem[] = [];
    for (const m of items) {
      const bloco = m[1];
      const titulo = limparHtmlTexto(bloco.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
      const linkBruto = limparHtmlTexto(bloco.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '');
      const desc = limparHtmlTexto(bloco.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '');
      const pubDate = limparHtmlTexto(bloco.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '');
      if (!titulo || !linkBruto || !urlOficialPermitida(linkBruto)) continue;
      const tNorm = normalizarTextoBusca(titulo);
      if (!/\b(vaga|vagas|emprego|pat\b|processo seletivo|concurso publico)\b/.test(tNorm)) continue;
      if (!prazoAindaAberto(`${titulo} ${desc}`)) continue;
      const dataMs = pubDate ? Date.parse(pubDate) : NaN;
      const dataIso = Number.isFinite(dataMs) ? new Date(dataMs).toISOString() : agoraIso;
      const combNorm = normalizarTextoBusca(`${titulo} ${desc}`);
      vagas.push({
        id: gerarIdVaga(linkBruto),
        titulo: titulo.slice(0, 140),
        empresa: 'Prefeitura da Estância Turística de Itu',
        bairroOuCidade: 'Itu - SP',
        requisitos: desc ? desc.slice(0, 280) : 'Consulte o comunicado oficial da Prefeitura de Itu.',
        resumoIA: desc ? desc.slice(0, 220) : titulo,
        area: classificarAreaVaga(`${titulo} ${desc}`),
        semExperiencia: /sem experiencia|nao exige experiencia/.test(combNorm),
        pcd: /\bpcd\b|pessoa com deficiencia/.test(combNorm),
        jovemAprendiz: /aprendiz|estagio/.test(combNorm),
        origem: 'prefeitura_itu',
        fonteNome: 'Prefeitura de Itu (Oficial)',
        fonteLink: linkBruto,
        dataPublicacao: dataIso,
        dataFormatada: formatarDataBR(dataIso),
        chaveDeduplicacao: linkBruto,
      });
    }
    return {
      vagas,
      status: {
        id: 'prefeitura_itu',
        nome: 'Prefeitura da Estância Turística de Itu',
        url: URL_PREFEITURA_ITU,
        status: 'ok',
        itensColetados: vagas.length,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_itu',
        nome: 'Prefeitura da Estância Turística de Itu',
        url: URL_PREFEITURA_ITU,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Fonte indisponível.',
      },
    };
  }
}

export async function buscarVagasEliasFausto(): Promise<{
  vagas: VagaEmpregoItem[];
  status: StatusFonteVaga;
}> {
  const agoraIso = new Date().toISOString();
  try {
    const resp = await fetch(URL_PREFEITURA_ELIAS_FAUSTO, {
      headers: { 'User-Agent': 'IndaiaNewsPortal/1.0', Accept: 'text/html' },
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return {
      vagas: [],
      status: {
        id: 'prefeitura_elias_fausto',
        nome: 'Prefeitura Municipal de Elias Fausto',
        url: URL_PREFEITURA_ELIAS_FAUSTO,
        status: 'ok',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
      },
    };
  } catch (err) {
    return {
      vagas: [],
      status: {
        id: 'prefeitura_elias_fausto',
        nome: 'Prefeitura Municipal de Elias Fausto',
        url: URL_PREFEITURA_ELIAS_FAUSTO,
        status: 'indisponivel',
        itensColetados: 0,
        ultimaTentativaEm: agoraIso,
        ultimoErro: err instanceof Error ? err.message : 'Fonte indisponível.',
      },
    };
  }
}

export async function resumirEClassificarVagasComIA(
  aiClient: GoogleGenAI | null,
  vagasNovas: VagaEmpregoItem[]
): Promise<VagaEmpregoItem[]> {
  if (!aiClient || vagasNovas.length === 0) return vagasNovas;
  const alvo = vagasNovas.slice(0, MAX_NOVAS_IA_POR_SYNC);
  const entrada = alvo.map((v, idx) => ({
    idx,
    cargo: v.titulo,
    escolaridade: v.escolaridade || '',
    experiencia: v.experiencia || '',
    salario: v.salario || '',
    requisitos: v.requisitos.slice(0, 220),
  }));

  try {
    const interaction = await aiClient.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Você classifica e resume vagas reais de emprego de Indaiatuba e região/SP em português simples. ' +
        'PROIBIDO inventar empresa, salário, bairro, benefício ou requisito que não esteja nos dados recebidos. ' +
        'Para cada item, devolva apenas "area" (uma das áreas permitidas) e "resumo" curto (máx 140 caracteres) usando somente fatos recebidos.',
      input: JSON.stringify(entrada),
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              idx: { type: 'integer' },
              area: { type: 'string', enum: [...AREAS_VAGA_EMPREGO] },
              resumo: { type: 'string' },
            },
            required: ['idx', 'area', 'resumo'],
          },
        },
      },
    });

    const textoJson = interaction.output_text?.trim();
    if (!textoJson) return vagasNovas;
    const parsed = JSON.parse(textoJson) as Array<{ idx: number; area: string; resumo: string }>;
    if (!Array.isArray(parsed)) return vagasNovas;

    const areasValidas = new Set<string>(AREAS_VAGA_EMPREGO);
    const copia = [...vagasNovas];
    for (const item of parsed) {
      if (typeof item.idx !== 'number' || item.idx < 0 || item.idx >= alvo.length) continue;
      if (areasValidas.has(item.area)) {
        copia[item.idx] = {
          ...copia[item.idx],
          area: item.area as AreaVagaEmprego,
          resumoIA: String(item.resumo || '').trim().slice(0, 180) || copia[item.idx].resumoIA,
        };
      }
    }
    return copia;
  } catch {
    return vagasNovas;
  }
}

export async function sincronizarTodasFontesVagas(
  aiClient: GoogleGenAI | null,
  vagasAnteriores: VagaEmpregoItem[]
): Promise<{
  vagas: VagaEmpregoItem[];
  fontes: StatusFonteVaga[];
  fontesIndisponiveis: string[];
  avisoIndisponibilidade?: string;
  atualizadoEm: string;
}> {
  const agoraIso = new Date().toISOString();
  const [
    resPatInd,
    resPrefInd,
    resPatSalto,
    resPrefSalto,
    resCampinas,
    resMonteMor,
    resItu,
    resEliasFausto,
  ] = await Promise.all([
    buscarVagasPATIndaiatuba(),
    buscarVagasPrefeituraRSS(),
    buscarVagasPATSalto(),
    buscarVagasPrefeituraSalto(),
    buscarVagasCampinas(),
    buscarVagasMonteMor(),
    buscarVagasItu(),
    buscarVagasEliasFausto(),
  ]);

  const fontesStatus: StatusFonteVaga[] = [
    resPatInd.status,
    resPrefInd.status,
    resPatSalto.status,
    resPrefSalto.status,
    resCampinas.status,
    resMonteMor.status,
    resItu.status,
    resEliasFausto.status,
  ];

  const mapaAnteriores = new Map<string, VagaEmpregoItem>();
  for (const v of vagasAnteriores) {
    mapaAnteriores.set(v.chaveDeduplicacao, v);
  }

  const resultadoMapa = new Map<string, VagaEmpregoItem>();

  const processarFontePAT = async (
    res: { vagas: VagaEmpregoItem[]; status: StatusFonteVaga },
    origem: OrigemVagaEmprego
  ) => {
    if (res.status.status === 'ok' && res.vagas.length > 0) {
      const enriquecer = res.vagas.filter((v) => !mapaAnteriores.has(v.chaveDeduplicacao));
      const comIA =
        enriquecer.length > 0 ? await resumirEClassificarVagasComIA(aiClient, enriquecer) : [];
      const mapaIA = new Map(comIA.map((v) => [v.chaveDeduplicacao, v]));
      for (const v of res.vagas) {
        const prev = mapaAnteriores.get(v.chaveDeduplicacao);
        const nova = mapaIA.get(v.chaveDeduplicacao);
        if (nova) {
          resultadoMapa.set(v.chaveDeduplicacao, nova);
        } else if (prev) {
          resultadoMapa.set(v.chaveDeduplicacao, {
            ...v,
            empresa: v.empresa,
            area: prev.area || v.area,
            resumoIA: prev.resumoIA || v.resumoIA,
          });
        } else {
          resultadoMapa.set(v.chaveDeduplicacao, v);
        }
      }
    } else if (res.status.status === 'indisponivel') {
      for (const v of vagasAnteriores) {
        if (v.origem === origem) resultadoMapa.set(v.chaveDeduplicacao, v);
      }
    }
  };

  await processarFontePAT(resPatInd, 'pat_indaiatuba');
  await processarFontePAT(resPatSalto, 'pat_salto');

  const adicionarSimples = (
    res: { vagas: VagaEmpregoItem[]; status: StatusFonteVaga },
    origens: OrigemVagaEmprego[]
  ) => {
    if (res.status.status === 'ok') {
      for (const v of res.vagas) {
        resultadoMapa.set(v.chaveDeduplicacao, v);
      }
    } else {
      for (const v of vagasAnteriores) {
        if (origens.includes(v.origem)) resultadoMapa.set(v.chaveDeduplicacao, v);
      }
    }
  };

  adicionarSimples(resPrefInd, ['prefeitura_indaiatuba']);
  adicionarSimples(resPrefSalto, ['prefeitura_salto']);
  adicionarSimples(resCampinas, ['pat_campinas', 'prefeitura_campinas']);
  adicionarSimples(resMonteMor, ['prefeitura_monte_mor']);
  adicionarSimples(resItu, ['prefeitura_itu']);
  adicionarSimples(resEliasFausto, ['prefeitura_elias_fausto']);

  const indisponiveis = fontesStatus
    .filter((f) => f.status === 'indisponivel')
    .map((f) => f.nome);

  const listaFinal = Array.from(resultadoMapa.values()).filter(
    (v) =>
      Boolean(v.fonteNome) &&
      Boolean(v.fonteLink) &&
      String(v.origem) !== 'sine_emprega_brasil'
  );

  const pesoOrigem = (o: OrigemVagaEmprego): number => {
    if (o.startsWith('prefeitura_')) return 0;
    if (o === 'pat_campinas') return 1;
    return 2;
  };

  listaFinal.sort((a, b) => {
    const pa = pesoOrigem(a.origem);
    const pb = pesoOrigem(b.origem);
    if (pa !== pb) return pa - pb;
    if (pa < 2) {
      return Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao);
    }
    return (b.quantidade || 1) - (a.quantidade || 1) || a.titulo.localeCompare(b.titulo, 'pt-BR');
  });

  const temFonteFuncionando = fontesStatus.some((f) => f.status === 'ok' && f.itensColetados > 0);

  return {
    vagas: listaFinal,
    fontes: fontesStatus,
    fontesIndisponiveis: indisponiveis,
    avisoIndisponibilidade:
      !temFonteFuncionando && indisponiveis.length > 0
        ? `Fontes temporariamente indisponíveis no momento. Exibindo últimas vagas salvas.`
        : undefined,
    atualizadoEm: agoraIso,
  };
}

export async function gerarCurriculoProfissionalComIA(
  aiClient: GoogleGenAI,
  dados: CurriculoDadosForm
): Promise<{ resumoProfissional: string; textoFormatado: string }> {
  const empregosValidos = (dados.empregosAnteriores || []).filter(
    (e) => e.empresa.trim() || e.cargo.trim() || e.atividades.trim()
  );

  const blocoDados = {
    nome: dados.nome.trim(),
    bairro: dados.bairro.trim(),
    cidade: 'Indaiatuba e Região - SP',
    whatsapp: dados.whatsapp.trim(),
    email: dados.email.trim(),
    cargoDesejado: dados.cargoDesejado.trim(),
    escolaridade: dados.escolaridade.trim(),
    experiencia: dados.experiencia.trim(),
    empregosAnteriores: empregosValidos,
    cursos: dados.cursos.trim(),
    habilidades: dados.habilidades.trim(),
  };

  const interaction = await aiClient.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'Você é um especialista brasileiro em elaboração de currículos simples, claros e profissionais.\n' +
      'REGRAS ABSOLUTAS E INVIOLÁVEIS:\n' +
      '1. NUNCA invente empresa, cargo anterior, data, curso, formação, certificação, idioma, CNH ou experiência que a pessoa NÃO escreveu.\n' +
      '2. Se a pessoa não informou empregos anteriores ou escreveu que não tem experiência, destaque disposição para aprender, pontualidade e comprometimento com o cargo desejado, sem inventar histórico.\n' +
      '3. Corrija ortografia, organize frases e deixe o texto profissional em português simples e direto.\n' +
      '4. Em "resumoProfissional": 2 a 4 frases fortes sobre o objetivo e pontos reais da pessoa.\n' +
      '5. Em "textoFormatado": o currículo completo pronto em texto limpo com títulos em maiúsculas (OBJETIVO, RESUMO PROFISSIONAL, EXPERIÊNCIA PROFISSIONAL, FORMAÇÃO ESCOLAR, CURSOS, HABILIDADES) usando SOMENTE informações fornecidas. Omita seções vazias (ex.: se não tiver cursos, não invente nem coloque "Nenhum" se parecer ruim — apenas informe honestamente "Sem experiência formal registrada" quando aplicável).',
    input: `Dados REAIS informados pelo candidato (não invente nada além disto):\n${JSON.stringify(blocoDados, null, 2)}`,
    generation_config: { thinking_level: 'low' },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          resumoProfissional: { type: 'string' },
          textoFormatado: { type: 'string' },
        },
        required: ['resumoProfissional', 'textoFormatado'],
      },
    },
  });

  const jsonStr = interaction.output_text?.trim();
  if (!jsonStr) {
    throw new Error('A IA não retornou texto para o currículo. Tente novamente.');
  }
  const parsed = JSON.parse(jsonStr) as {
    resumoProfissional?: string;
    textoFormatado?: string;
  };
  const resumo = String(parsed.resumoProfissional || '').trim();
  const texto = String(parsed.textoFormatado || '').trim();
  if (!resumo || !texto) {
    throw new Error('Resposta incompleta da IA ao montar o currículo.');
  }
  return {
    resumoProfissional: resumo.slice(0, 1200),
    textoFormatado: texto.slice(0, 6000),
  };
}
