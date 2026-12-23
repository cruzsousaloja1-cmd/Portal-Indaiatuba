import crypto from 'node:crypto';
import type { GoogleGenAI } from '@google/genai';
import {
  AREAS_VAGA_EMPREGO,
  type AreaVagaEmprego,
  type CurriculoDadosForm,
  type StatusFonteVaga,
  type VagaEmpregoItem,
} from '../src/types.ts';

export const INTERVALO_ATUALIZACAO_VAGAS_MS = 60 * 60 * 1000; // 1 hora
const TIMEOUT_FETCH_MS = 9000;
const MAX_NOVAS_IA_POR_SYNC = 25;

export const URL_PAT_INDAIATUBA =
  'https://www.indaiatuba.sp.gov.br/desenvolvimento-economico-industria-comercio-e-turismo/pat/vagas-disponiveis/';
export const URL_PREFEITURA_RSS = 'https://www.indaiatuba.sp.gov.br/rss/';
export const URL_EMPREGA_BRASIL = 'https://servicos.mte.gov.br/spmo/';
export const URL_EMPREGA_SAO_PAULO = 'https://www.empregasaopaulo.sp.gov.br/';
export const URL_INDAIATUBA_EMPREGA =
  'https://www.indaiatuba.sp.gov.br/desenvolvimento-economico-industria-comercio-e-turismo/indaiatuba-emprega-/';

const DOMINIOS_OFICIAIS_VAGAS = [
  'indaiatuba.sp.gov.br',
  'sp.gov.br',
  'gov.br',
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
    id: 'sine_emprega_brasil',
    nome: 'SINE / Emprega Brasil (Governo Federal)',
    url: URL_EMPREGA_BRASIL,
    tipo: 'somente_link_oficial' as const,
    observacao: 'Consulta direta com conta Gov.br ou Carteira de Trabalho Digital.',
  },
  {
    id: 'emprega_sao_paulo',
    nome: 'Emprega São Paulo (Governo do Estado)',
    url: URL_EMPREGA_SAO_PAULO,
    tipo: 'somente_link_oficial' as const,
    observacao: 'Portal estadual integrado ao PAT para cadastro e consulta de vagas.',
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
  'SINE',
  'II',
  'III',
  'IV',
]);

const CONECTIVOS_MINUSCULA = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'com', 'para', 'por', 'a', 'o']);

export function formatarTituloCargo(bruto: string): string {
  const limpo = decodificarEntidadesHtml(bruto).replace(/\s+/g, ' ').trim();
  if (!limpo) return '';
  // Se não está todo em maiúscula, apenas normaliza espaço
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
    /\b(limpeza|faxineiro|diarista|zelador|porteiro|vigilante|controlador de acesso|jardineiro|conservacao|servicos gerais|auxiliar de limpeza)\b/.test(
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
          empresa: 'Empresa parceira (via PAT Indaiatuba)',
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
      const combinado = normalizarTextoBusca(`${titulo} ${desc}`);
      const ehEmprego =
        /\b(vaga|vagas|emprego|empregos|pat\b|processo seletivo|concurso publico|contratacao|selecao|estagio|jovem aprendiz|indaiatuba emprega|oportunidade de trabalho)\b/.test(
          combinado
        );
      if (!ehEmprego) continue;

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
        'Você classifica e resume vagas reais de emprego de Indaiatuba/SP em português simples. ' +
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
  const [resPat, resPref] = await Promise.all([
    buscarVagasPATIndaiatuba(),
    buscarVagasPrefeituraRSS(),
  ]);

  const fontesStatus: StatusFonteVaga[] = [
    resPat.status,
    resPref.status,
    {
      id: 'sine_emprega_brasil',
      nome: 'SINE / Emprega Brasil',
      url: URL_EMPREGA_BRASIL,
      status: 'somente_link_oficial',
      itensColetados: 0,
      ultimaTentativaEm: agoraIso,
      observacao: 'Acesso oficial via login Gov.br ou app Carteira de Trabalho Digital.',
    },
    {
      id: 'emprega_sao_paulo',
      nome: 'Emprega São Paulo',
      url: URL_EMPREGA_SAO_PAULO,
      status: 'somente_link_oficial',
      itensColetados: 0,
      ultimaTentativaEm: agoraIso,
      observacao: 'Plataforma estadual oficial integrada ao PAT de Indaiatuba.',
    },
  ];

  // Se uma fonte falhar, preserva as últimas vagas salvas dessa fonte
  const mapaAnteriores = new Map<string, VagaEmpregoItem>();
  for (const v of vagasAnteriores) {
    mapaAnteriores.set(v.chaveDeduplicacao, v);
  }

  const resultadoMapa = new Map<string, VagaEmpregoItem>();

  if (resPat.status.status === 'ok' && resPat.vagas.length > 0) {
    const enriquecer = resPat.vagas.filter((v) => !mapaAnteriores.has(v.chaveDeduplicacao));
    const comIA =
      enriquecer.length > 0 ? await resumirEClassificarVagasComIA(aiClient, enriquecer) : [];
    const mapaIA = new Map(comIA.map((v) => [v.chaveDeduplicacao, v]));
    for (const v of resPat.vagas) {
      const prev = mapaAnteriores.get(v.chaveDeduplicacao);
      const nova = mapaIA.get(v.chaveDeduplicacao);
      if (nova) {
        resultadoMapa.set(v.chaveDeduplicacao, nova);
      } else if (prev) {
        resultadoMapa.set(v.chaveDeduplicacao, {
          ...v,
          area: prev.area || v.area,
          resumoIA: prev.resumoIA || v.resumoIA,
        });
      } else {
        resultadoMapa.set(v.chaveDeduplicacao, v);
      }
    }
  } else {
    for (const v of vagasAnteriores) {
      if (v.origem === 'pat_indaiatuba') resultadoMapa.set(v.chaveDeduplicacao, v);
    }
  }

  if (resPref.status.status === 'ok') {
    for (const v of resPref.vagas) {
      resultadoMapa.set(v.chaveDeduplicacao, v);
    }
    // Se prefeitura retornou ok mas 0 editais recentes, mantém os últimos 3 somente se ainda válidos
    if (resPref.vagas.length === 0) {
      for (const v of vagasAnteriores) {
        if (v.origem === 'prefeitura_indaiatuba') resultadoMapa.set(v.chaveDeduplicacao, v);
      }
    }
  } else {
    for (const v of vagasAnteriores) {
      if (v.origem === 'prefeitura_indaiatuba') resultadoMapa.set(v.chaveDeduplicacao, v);
    }
  }

  const indisponiveis = fontesStatus
    .filter((f) => f.status === 'indisponivel')
    .map((f) => f.nome);

  const listaFinal = Array.from(resultadoMapa.values()).filter(
    (v) => Boolean(v.fonteNome) && Boolean(v.fonteLink)
  );

  listaFinal.sort((a, b) => {
    // Prefeitura (editais datados) primeiro, depois PAT ordenado por quantidade/sem experiência/alfabético
    if (a.origem !== b.origem) {
      if (a.origem === 'prefeitura_indaiatuba') return -1;
      if (b.origem === 'prefeitura_indaiatuba') return 1;
    }
    if (a.origem === 'prefeitura_indaiatuba' && b.origem === 'prefeitura_indaiatuba') {
      return Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao);
    }
    return (b.quantidade || 1) - (a.quantidade || 1) || a.titulo.localeCompare(b.titulo, 'pt-BR');
  });

  return {
    vagas: listaFinal,
    fontes: fontesStatus,
    fontesIndisponiveis: indisponiveis,
    avisoIndisponibilidade:
      indisponiveis.length > 0
        ? `Fonte temporariamente indisponível: ${indisponiveis.join(', ')}. Exibindo últimas vagas salvas.`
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
    cidade: 'Indaiatuba - SP',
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
