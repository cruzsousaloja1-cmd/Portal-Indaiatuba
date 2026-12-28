import 'dotenv/config';
import { execFile } from 'node:child_process';
import crypto from 'crypto';
import express from 'express';
import ffmpegPath from 'ffmpeg-static';
import fs from 'fs';
import http from 'http';
import os from 'node:os';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';
import { DADOS_INICIAIS } from './src/data/seedData.ts';
import {
  buscarPorPerguntaLivreLocal,
  LUGARES_PUBLICOS_INDAIATUBA,
  normalizarTextoDinho,
  OPCOES_ACAO_DINHO,
  resolverRegraLocalDinho,
  sanitizarPerguntaParaLogDinho,
  type AcaoDinho,
  type DinhoConfigDb,
  type FaqDinhoItem,
  type LugarPublicoDinho,
  type TipoAcaoDinho,
} from './src/utils/dinhoRegras.ts';
import { gerarVideoRubiNoServidor } from './videoRubiServer.ts';
import {
  atualizarUsuarioPorEmailSupabase,
  atualizarUsuarioSupabase,
  atualizarUsuarioSupabaseResultado,
  buscarDuplicidadeUsuarioSupabase,
  buscarUsuarioPorCodigoIndicacaoSupabase,
  buscarUsuarioPorIdSupabase,
  buscarUsuarioPorLoginOuEmailSupabase,
  converterRowParaComercio,
  converterRowParaMonetizador,
  listarIndicadosPorCodigoSupabase,
  listarIndicacoesSupabase,
  listarTopGanhadoresSupabase,
  listarUsuariosSupabase,
  obterStatusSupabase,
  buscarFundoMonetizacaoSupabase,
  marcarIndicacaoBonificadaSupabase,
  registrarIndicacaoSupabase,
  salvarFundoMonetizacaoSupabase,
  buscarCupomConfigAtualSupabase,
  buscarSorteioConfigHojeSupabase,
  removerCupomConfigSupabase,
  removerSorteioConfigSupabase,
  salvarCupomConfigSupabase,
  salvarCupomResgateSupabase,
  listarCuponsSupabase,
  salvarCupomSupabase,
  excluirCupomSupabase,
  listarAchadosSupabase,
  salvarAchadoSupabase,
  excluirAchadoSupabase,
  normalizarDataValidade,
  atualizarPublicacaoSupabaseResultado,
  buscarPerfisAutoresSupabase,
  buscarPerfisPorNomeOuLoginSupabase,
  buscarPublicacaoPorIdSupabase,
  corrigirMarcaIndaiaNeuwsSupabase,
  excluirPublicacaoSupabaseResultado,
  listarComentariosBloqueadosSupabase,
  listarPublicacoesPorUsuarioSupabase,
  listarPublicacoesSupabase,
  salvarComentarioBloqueadoSupabase,
  salvarPublicacaoSupabase,
  salvarPublicacaoSupabaseResultado,
  salvarSorteioConfigSupabase,
  salvarSorteioParticipacaoSupabase,
  atualizarServicoSupabase,
  buscarServicoPorIdSupabase,
  excluirServicoSupabase,
  incrementarContatoWhatsappServicoSupabase,
  incrementarVisualizacaoServicoSupabase,
  listarServicosPorUsuarioSupabase,
  listarServicosSupabase,
  salvarServicoSupabase,
  salvarUsuarioSupabase,
  atualizarComissaoRepresentanteSupabase,
  atualizarRepresentanteSupabase,
  buscarRepresentanteFlexivelSupabase,
  buscarRepresentantePorCodigoSupabase,
  buscarRepresentantePorIdSupabase,
  buscarRepresentantePorUsuarioSupabase,
  ehUuidValido,
  excluirRepresentanteSupabase,
  excluirUsuarioSupabase,
  excluirComissaoRepresentanteSupabase,
  atualizarStatusComissaoSupabase,
  listarComerciosPorRepresentanteCodigoSupabase,
  listarComissoesPorRepresentanteSupabase,
  listarComissoesRepresentantesSupabase,
  listarRepresentantesSupabase,
  listarRepresentantesSupabaseResultado,
  salvarComissaoRepresentanteSupabase,
  salvarRepresentanteSupabase,
  atualizarBonusComercioSupabase,
  atualizarCriadorSupabase,
  atualizarEnvioTarefaSupabase,
  atualizarPedidoCriadorSupabase,
  atualizarTarefaDivulgacaoSupabase,
  excluirTarefaDivulgacaoSupabase,
  listarBonusComercioSupabase,
  listarCriadoresSupabase,
  listarEnviosTarefasSupabase,
  listarPedidosCriadoresSupabase,
  listarTarefasDivulgacaoSupabase,
  salvarBonusComercioSupabase,
  salvarCriadorSupabase,
  salvarEnvioTarefaSupabase,
  salvarPedidoCriadorSupabase,
  atualizarPedidoPlanoSupabase,
  excluirPedidoPlanoSupabase,
  listarPedidosPlanosSupabase,
  salvarPedidoPlanoSupabase,
  ehUrlVideoPublicaPermanente,
  ehUrlVideoTemporaria,
  excluirVideoRubiStorageSupabase,
  garantirBucketVideosRubiSupabase,
  salvarTarefaDivulgacaoSupabase,
  supabaseAtivo,
  uploadVideoRubiStorageSupabase,
  zerarTodosCadastrosSupabase,
  type SobrouRegistroZerarSupabase,
  type BonusComercioSupabaseRow,
  type ComissaoRepresentanteSupabaseRow,
  type CriadorLocalSupabaseRow,
  type EnvioTarefaSupabaseRow,
  type PedidoCriadorSupabaseRow,
  type PedidoPlanoSupabaseRow,
  type RepresentanteSupabaseRow,
  type ServicoSupabaseRow,
  type TarefaDivulgacaoSupabaseRow,
  type UsuarioSupabaseRow,
  atualizarFixadaNoticiaSupabase,
  carregarCapaInicioSupabase,
  carregarConfigNoticiasSupabase,
  carregarDestaquesAdmSupabase,
  carregarVideosAdmSupabase,
  salvarVideosAdmSupabase,
  excluirNoticiaRealSupabase,
  listarNoticiasReaisSupabase,
  salvarCapaInicioSupabase,
  salvarConfigNoticiasSupabase,
  salvarDestaquesAdmSupabase,
  salvarNoticiasReaisSupabase,
  type ConfigNoticiasSupabase,
  carregarCacheVagasPublicasSupabase,
  excluirRegistroPublicacaoSupabase,
  listarCandidaturasSupabase,
  listarCurriculosPrivadosSupabase,
  listarVagasEmpresasPortalSupabase,
  salvarCacheVagasPublicasSupabase,
  salvarCandidaturaSupabase,
  salvarCurriculoPrivadoSupabase,
  salvarVagaEmpresaPortalSupabase,
  buscarEspecialistaPorIdSupabase,
  excluirEspecialistaSupabase,
  listarEspecialistasSupabase,
  migrarCodigoIndicadorSupabase,
  salvarEspecialistaSupabase,
  type EspecialistaSupabaseRecord,
  corrigirJsonNeuws,
  atualizarStatusVideoPublicacaoSupabase,
  listarVideosPublicacoesSupabase,
  type MetaVideoPublicacao,
  type CacheVagasPublicasSupabase,
  type CurriculoRegistroServidor,
} from './server/supabase.ts';
import {
  FONTES_NOTICIAS_CONFIANCA,
  INTERVALO_ATUALIZACAO_NOTICIAS_MS,
  buscarESincronizarNoticiasIndaiatuba,
  buscarOgImagePagina,
  classificarCategoriaDeterministica,
  ehNoticiaPrevisaoTempo,
  horaAtualHHMMIndaiatuba,
  normalizarLinkNoticia,
  testarFonteNoticia,
} from './server/noticiasIndaiatuba.ts';
import {
  calcularRelevanciaLocalNoticia,
  chaveNormalizadaFotoNoticia,
  coletarUrlsFotoRepetidas,
  ehImagemNoticiaValida,
  ordenarNoticiasPorRelevanciaEData,
} from './src/utils/noticiasRelevancia.ts';
import {
  INTERVALO_ATUALIZACAO_VAGAS_MS,
  URL_PAT_INDAIATUBA,
  URL_PREFEITURA_RSS,
  classificarAreaVaga,
  formatarDataBR,
  gerarCurriculoProfissionalComIA,
  sincronizarTodasFontesVagas,
} from './server/empregos.ts';
import {
  moderarComentarioComIA,
  verificarXingamentoOuOfensaTexto,
} from './server/moderacaoComentarios.ts';
import {
  BONUS_COMERCIO_VALORES,
  CATEGORIAS_SERVICO,
  CATEGORIAS_TEMPO_REAL_IA,
  SAQUE_MINIMO_PIX,
  VALORES_COMISSAO_REPRESENTANTE,
  montarLinkRepresentantePublico,
  type AnuncioPlanoGerado,
  type AtualizacaoTempoRealIA,
  type AchadoIndaiatuba,
  type BonusComercioRegistro,
  type CatalogoItem,
  type CategoriaComercio,
  type CategoriaTempoRealIA,
  type Comercio,
  type ComissaoRepresentante,
  type ComercioRepresentanteResumo,
  type ContaUsuarioSaldo,
  type CriadorLocalPerfil,
  type CupomDoDiaConfig,
  type CupomDoDiaDestaque,
  type CupomEmpresa,
  type CupomResgate,
  type TopEmpresaSemanaItem,
  type EnvioTarefaUsuario,
  type EstatisticasVisitas,
  type EventoPortal,
  type FundoMonetizacaoConfig,
  type HabilidadeCriador,
  type IndicadoResumo,
  type MeuPlanoStatus,
  type MonetizadorPerfil,
  type OrigemVisualizacaoComercio,
  type MovimentoSaldo,
  type OrigemExtrato,
  type PagamentoMonetizador,
  type PedidoCriadorLocal,
  type PedidoPlano,
  type PedidoSaquePix,
  AREAS_ESPECIALISTA,
  type EspecialistaPerfil,
  type RepresentantePerfil,
  type ServicoAutonomo,
  type TarefaDivulgacao,
  type TipoPedidoCriador,
  type PlanoConfigItem,
  type PortalData,
  type Publicacao,
  type SorteioRelampagoEstado,
  type StatusFonteNoticia,
  type CapaInicioConfig,
  type NoticiaRealItem,
  type NoticiasEstadoPublico,
  type TipoVideoPortal,
  type TrilhaVideoRubi,
  type VideoRubiGerado,
  type VozVideoPortal,
  normalizarStatusVideoPortal,
  STATUS_VIDEO_PUBLICADO,
  STATUS_VIDEO_RASCUNHO,
  type StatusVideoPortal,
  AREAS_VAGA_EMPREGO,
  type AreaVagaEmprego,
  type CanalCandidatura,
  type CandidaturaVagaItem,
  type CurriculoDadosForm,
  type CurriculoEmpregoAnterior,
  type CurriculoSalvo,
  type StatusCandidatura,
  type VagaEmpregoItem,
  corrigirMarcaIndaiaNews,
  sanitizarTextoPortuguesComAcento,
  type VagasEstadoPublico,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const VIDEOS_PORTAL_DIR = path.resolve(DATA_DIR, 'videos-portal');
const DB_FILE = path.resolve(DATA_DIR, 'portal-db.json');

function garantirDirVideosPortal() {
  if (!fs.existsSync(VIDEOS_PORTAL_DIR)) {
    fs.mkdirSync(VIDEOS_PORTAL_DIR, { recursive: true });
  }
}

function salvarVideoLocalPermanente(videoId: string, mp4Buffer: Buffer, ext: 'mp4' | 'webm' = 'mp4'): string {
  garantirDirVideosPortal();
  const safeId = videoId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `vid-${Date.now()}`;
  const nomeArquivo = `${safeId}.${ext}`;
  const caminho = path.join(VIDEOS_PORTAL_DIR, nomeArquivo);
  fs.writeFileSync(caminho, mp4Buffer);
  return `/api/videos-portal/${nomeArquivo}`;
}

function excluirVideoLocalPermanente(urlOrId?: string | null) {
  const bruto = String(urlOrId || '').trim();
  if (!bruto) return;
  try {
    const matchUrl = bruto.match(/\/api\/videos-portal\/([a-zA-Z0-9_-]+\.(?:mp4|webm))/i);
    if (matchUrl) {
      const p = path.join(VIDEOS_PORTAL_DIR, path.basename(matchUrl[1]));
      if (fs.existsSync(p)) fs.unlinkSync(p);
      return;
    }
    const safeId = bruto.replace(/[^a-zA-Z0-9_-]/g, '');
    if (safeId) {
      for (const ext of ['mp4', 'webm']) {
        const p = path.join(VIDEOS_PORTAL_DIR, `${safeId}.${ext}`);
        if (fs.existsSync(p)) fs.unlinkSync(p);
      }
    }
  } catch {
    // ignora falha de limpeza em disco
  }
}

function dataHojeIndaiatuba(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function mesAtualIndaiatuba(): string {
  return dataHojeIndaiatuba().slice(0, 7);
}

function diaEpochIndaiatuba(): number {
  const [ano, mes, dia] = dataHojeIndaiatuba().split('-').map(Number);
  return Math.floor(Date.UTC(ano || 2026, (mes || 1) - 1, dia || 1) / 86_400_000);
}

function obterSemanaAtualIndaiatuba(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(new Date());
  const ano = Number(parts.find((p) => p.type === 'year')?.value || '2026');
  const mes = Number(parts.find((p) => p.type === 'month')?.value || '1');
  const dia = Number(parts.find((p) => p.type === 'day')?.value || '1');
  const wd = (parts.find((p) => p.type === 'weekday')?.value || 'Mon').slice(0, 3);
  const mapaOffset: Record<string, number> = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };
  const offset = mapaOffset[wd] ?? 0;
  const segundaUtc = new Date(Date.UTC(ano, mes - 1, dia - offset));
  return segundaUtc.toISOString().slice(0, 10);
}

function ensureDb(): PortalData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const inicial: PortalData = {
      ...structuredClone(DADOS_INICIAIS),
      visitas: {
        onlineAgora: 0,
        visitasHoje: 0,
        totalVisitas: 0,
        dataHoje: dataHojeIndaiatuba(),
        visitantesHojeIds: [],
      },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(inicial, null, 2), 'utf-8');
    return inicial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as PortalData;
    if (!Array.isArray(parsed.comercios) || !Array.isArray(parsed.publicacoes)) {
      throw new Error('Estrutura inválida');
    }
    let alterou = false;
    if (!Array.isArray(parsed.tempoRealIA)) {
      parsed.tempoRealIA = [];
      alterou = true;
    }
    if (!parsed.visitas || typeof parsed.visitas.totalVisitas !== 'number') {
      parsed.visitas = {
        onlineAgora: 0,
        visitasHoje: 0,
        totalVisitas: 0,
        dataHoje: dataHojeIndaiatuba(),
        visitantesHojeIds: [],
      };
      alterou = true;
    }
    const nomeEhTesteResidual = (valor?: unknown): boolean => {
      const txt = String(valor || '').trim().toLowerCase();
      if (!txt) return false;
      return (
        txt.includes('comercio invalido') ||
        txt.includes('comércio inválido') ||
        txt.includes('padaria teste rep') ||
        txt.includes('teste rep verificacao') ||
        txt.includes('teste rep verificação') ||
        txt.includes('loja de teste')
      );
    };
    const idsPubsResiduais = new Set([
      'pub-1',
      'pub-2',
      'pub-3',
      'pub-4',
      'pub-col-1',
      'pub-col-2',
      'pub-voz-1',
      'pub-voz-2',
      'pub-1797624698232',
    ]);
    const loginsTesteResiduais = [
      'testerep1797872436844',
      'testecominv1797893685967',
      'testecom1797893679887',
    ];
    const parsedExt = parsed as PortalData & {
      monetizadores?: Array<{ id?: string; nome?: string; login?: string; email?: string }>;
      comerciosUsuarios?: Array<{ id?: string; login?: string; email?: string }>;
      pedidosPlanos?: Array<{ id?: string; nomeComercio?: string; comercioId?: string; usuarioId?: string }>;
      visualizadoresPorPub?: Record<string, string[]>;
      sessoesUsuarios?: Array<{ usuarioId?: string }>;
    };
    const idsUsuariosTesteRemovidos = new Set<string>();
    const comFiltrados = parsed.comercios.filter((c) => {
      if (nomeEhTesteResidual(c?.nome)) {
        if (c?.id) idsUsuariosTesteRemovidos.add(c.id);
        return false;
      }
      return true;
    });
    if (comFiltrados.length !== parsed.comercios.length) {
      parsed.comercios = comFiltrados;
      alterou = true;
    }
    const pubsFiltradas = parsed.publicacoes.filter(
      (p) => !idsPubsResiduais.has(String(p?.id || '')) && !nomeEhTesteResidual(p?.autorNome)
    );
    if (pubsFiltradas.length !== parsed.publicacoes.length) {
      parsed.publicacoes = pubsFiltradas;
      alterou = true;
    }
    if (Array.isArray(parsedExt.monetizadores)) {
      const monFiltrados = parsedExt.monetizadores.filter((m) => {
        const ehTeste =
          nomeEhTesteResidual(m?.nome) ||
          loginsTesteResiduais.includes(String(m?.login || '').toLowerCase());
        if (ehTeste) {
          if (m?.id) idsUsuariosTesteRemovidos.add(m.id);
          return false;
        }
        return true;
      });
      if (monFiltrados.length !== parsedExt.monetizadores.length) {
        parsedExt.monetizadores = monFiltrados;
        alterou = true;
      }
    }
    if (Array.isArray(parsedExt.comerciosUsuarios)) {
      const comUsrFiltrados = parsedExt.comerciosUsuarios.filter((u) => {
        const ehTeste =
          idsUsuariosTesteRemovidos.has(String(u?.id || '')) ||
          loginsTesteResiduais.includes(String(u?.login || '').toLowerCase());
        if (ehTeste) {
          if (u?.id) idsUsuariosTesteRemovidos.add(u.id);
          return false;
        }
        return true;
      });
      if (comUsrFiltrados.length !== parsedExt.comerciosUsuarios.length) {
        parsedExt.comerciosUsuarios = comUsrFiltrados;
        alterou = true;
      }
    }
    if (Array.isArray(parsedExt.pedidosPlanos)) {
      const pedFiltrados = parsedExt.pedidosPlanos.filter(
        (p) =>
          !nomeEhTesteResidual(p?.nomeComercio) &&
          !idsUsuariosTesteRemovidos.has(String(p?.comercioId || '')) &&
          !idsUsuariosTesteRemovidos.has(String(p?.usuarioId || ''))
      );
      if (pedFiltrados.length !== parsedExt.pedidosPlanos.length) {
        parsedExt.pedidosPlanos = pedFiltrados;
        alterou = true;
      }
    }
    if (Array.isArray(parsedExt.sessoesUsuarios) && idsUsuariosTesteRemovidos.size > 0) {
      const sessFiltradas = parsedExt.sessoesUsuarios.filter(
        (s) => !idsUsuariosTesteRemovidos.has(String(s?.usuarioId || ''))
      );
      if (sessFiltradas.length !== parsedExt.sessoesUsuarios.length) {
        parsedExt.sessoesUsuarios = sessFiltradas;
        alterou = true;
      }
    }
    if (parsedExt.visualizadoresPorPub && typeof parsedExt.visualizadoresPorPub === 'object') {
      for (const idPub of idsPubsResiduais) {
        if (idPub in parsedExt.visualizadoresPorPub) {
          delete parsedExt.visualizadoresPorPub[idPub];
          alterou = true;
        }
      }
    }
    const chavesLimparNeuws = [
      'comercios',
      'publicacoes',
      'cupons',
      'achados',
      'eventos',
      'servicos',
      'pedidosPlanos',
      'monetizadores',
      'comerciosUsuarios',
      'representantes',
      'capaInicio',
      'cupomConfig',
    ] as const;
    for (const chave of chavesLimparNeuws) {
      const regParsed = parsed as unknown as Record<string, unknown>;
      if (regParsed[chave] !== undefined) {
        const resSan = corrigirJsonNeuws(regParsed[chave]);
        if (resSan.alterou) {
          regParsed[chave] = resSan.valor;
          alterou = true;
        }
      }
    }
    if (alterou) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
    }
    return parsed;
  } catch {
    const inicial: PortalData = {
      ...structuredClone(DADOS_INICIAIS),
      visitas: {
        onlineAgora: 0,
        visitasHoje: 0,
        totalVisitas: 0,
        dataHoje: dataHojeIndaiatuba(),
        visitantesHojeIds: [],
      },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(inicial, null, 2), 'utf-8');
    return inicial;
  }
}

let dbCache: PortalData = ensureDb();
const sessoesOnline = new Map<string, number>();
const TTL_ONLINE_MS = 35_000;

function limparEContarOnline(): number {
  const limite = Date.now() - TTL_ONLINE_MS;
  for (const [tabId, vistoEm] of sessoesOnline.entries()) {
    if (vistoEm < limite) {
      sessoesOnline.delete(tabId);
    }
  }
  return sessoesOnline.size;
}

function garantirDiaAtualVisitas(): boolean {
  const hoje = dataHojeIndaiatuba();
  if (!dbCache.visitas) {
    dbCache.visitas = {
      onlineAgora: 0,
      visitasHoje: 0,
      totalVisitas: 0,
      dataHoje: hoje,
      visitantesHojeIds: [],
    };
    return true;
  }
  if (dbCache.visitas.dataHoje !== hoje) {
    dbCache.visitas = {
      ...dbCache.visitas,
      dataHoje: hoje,
      visitasHoje: 0,
      visitantesHojeIds: [],
    };
    return true;
  }
  return false;
}

function garantirDiaAtualSorteio(): boolean {
  const hoje = dataHojeIndaiatuba();
  if (dbCache.sorteioRelampago && dbCache.sorteioRelampago.data !== hoje) {
    dbCache.sorteioRelampago = undefined;
    return true;
  }
  return false;
}

function obterResumoVisitas(minimoOnline = 0): EstatisticasVisitas {
  if (garantirDiaAtualVisitas()) {
    saveDb(dbCache);
  }
  const onlineAgora = Math.max(minimoOnline, limparEContarOnline());
  return {
    onlineAgora,
    visitasHoje: dbCache.visitas?.visitasHoje ?? 0,
    totalVisitas: dbCache.visitas?.totalVisitas ?? 0,
  };
}

function saveDb(data: PortalData) {
  dbCache = data;
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function horaAtualIndaiatuba(): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

function addTempoReal(texto: string) {
  dbCache.tempoReal = [
    {
      id: `tr-${Date.now()}`,
      texto,
      horario: 'Agora',
    },
    ...dbCache.tempoReal,
  ].slice(0, 12);
}

function addTempoRealIA(
  categoria: CategoriaTempoRealIA,
  titulo: string,
  texto: string
): AtualizacaoTempoRealIA {
  const agora = new Date().toISOString();
  const item: AtualizacaoTempoRealIA = {
    id: `tria-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    hora: horaAtualIndaiatuba(),
    categoria,
    titulo: titulo.trim().slice(0, 110),
    texto: texto.trim().slice(0, 260),
    criadoEm: agora,
  };
  dbCache.tempoRealIA = [item, ...(dbCache.tempoRealIA || [])].slice(0, 40);
  return item;
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '40mb' }));

  const PLANOS_CONFIG_PADRAO: PlanoConfigItem[] = [
    {
      id: 'ouro',
      nome: 'PLANO OURO',
      duracao: '6 meses de divulgação',
      parcelado: '6x R$49,90',
      valorPix: 'R$299,40',
      ativo: true,
    },
    {
      id: 'rubi',
      nome: 'PLANO RUBI',
      duracao: '12 meses completos · Mais Vantajoso',
      parcelado: '12x R$49,90',
      valorPix: 'R$598,80',
      ativo: true,
    },
  ];

  type MonetizadorArmazenado = MonetizadorPerfil & { senhaHash: string };

  const obterListaMonetizadores = (): MonetizadorArmazenado[] => {
    const reg = dbCache as unknown as { monetizadores?: MonetizadorArmazenado[] };
    if (!Array.isArray(reg.monetizadores)) {
      reg.monetizadores = [];
    }
    return reg.monetizadores;
  };

  const obterListaSaquesPix = (): PedidoSaquePix[] => {
    const reg = dbCache as unknown as { saquesPix?: PedidoSaquePix[] };
    if (!Array.isArray(reg.saquesPix)) {
      reg.saquesPix = [];
    }
    return reg.saquesPix;
  };

  type ComercioAuthArmazenado = {
    id: string;
    tipo?: 'Comercio' | 'Colunista';
    login?: string;
    email: string;
    senhaHash: string;
    foto?: string;
    codigoIndicacao: string;
    indicadoPor?: string;
    indicacaoBonificada?: boolean;
    indicadosCount?: number;
    meusIndicados?: IndicadoResumo[];
    saldo: number;
    saldoPendente?: number;
    pontosHoje?: number;
    pontosMes?: number;
    missoesConcluidasHoje?: string[];
    dataMissoes?: string;
    extrato?: MovimentoSaldo[];
  };

  type FundoMonetizacaoArmazenado = {
    mesReferencia: string;
    receitaPlanosMes: number;
    percentualFundo?: number;
    atualizadoEm?: string;
    ultimoFechamentoEm?: string;
    ultimoValorDistribuido?: number;
    ultimoTotalPontos?: number;
  };

  const obterListaComerciosAuth = (): ComercioAuthArmazenado[] => {
    const reg = dbCache as unknown as { comerciosUsuarios?: ComercioAuthArmazenado[] };
    if (!Array.isArray(reg.comerciosUsuarios)) {
      reg.comerciosUsuarios = [];
    }
    return reg.comerciosUsuarios;
  };

  const obterMapaCodigosIndicacaoCache = (): Record<string, string> => {
    const reg = dbCache as unknown as { codigosIndicacaoCache?: Record<string, string> };
    if (!reg.codigosIndicacaoCache || typeof reg.codigosIndicacaoCache !== 'object') {
      reg.codigosIndicacaoCache = {};
    }
    return reg.codigosIndicacaoCache;
  };

  const obterMapaAliasCodigosIndicacao = (): Record<string, string> => {
    const reg = dbCache as unknown as { aliasCodigosIndicacao?: Record<string, string> };
    if (!reg.aliasCodigosIndicacao || typeof reg.aliasCodigosIndicacao !== 'object') {
      reg.aliasCodigosIndicacao = {};
    }
    return reg.aliasCodigosIndicacao;
  };

  const resolverCodigoIndicacaoCanonico = (cod?: string | null): string => {
    let atual = String(cod || '').trim().toUpperCase();
    if (!atual) return '';
    const aliases = obterMapaAliasCodigosIndicacao();
    const visitados = new Set<string>();
    for (let i = 0; i < 6; i++) {
      if (visitados.has(atual)) break;
      visitados.add(atual);
      const prox = String(aliases[atual] || '').trim().toUpperCase();
      if (!prox || prox === atual) break;
      atual = prox;
    }
    return atual;
  };

  const ehCodigoIndValido = (cod?: string | null): boolean => {
    const c = String(cod || '').trim().toUpperCase();
    return (
      c.startsWith('IND-') &&
      !c.startsWith('IND-REP') &&
      !c.startsWith('REPUSR-') &&
      /^IND-[A-Z0-9]{4,}$/.test(c)
    );
  };

  const gerarCodigoIndicacaoUnico = (
    nome: string,
    usados: Set<string>,
    fallbackLetra = 'X'
  ): string => {
    const prefixoBase = String(nome || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, fallbackLetra);

    for (let i = 0; i < 90; i++) {
      const cand = `IND-${prefixoBase}${Math.floor(100 + Math.random() * 900)}`;
      if (!usados.has(cand)) {
        usados.add(cand);
        return cand;
      }
    }
    const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < 200; i++) {
      const p = `${prefixoBase.slice(0, 2)}${letras[i % letras.length]}`;
      const cand = `IND-${p}${Math.floor(100 + Math.random() * 900)}`;
      if (!usados.has(cand)) {
        usados.add(cand);
        return cand;
      }
    }
    const fallback = `IND-${prefixoBase}${String(Date.now()).slice(-4)}`;
    usados.add(fallback);
    return fallback;
  };

  const normalizarWhatsappChavePessoa = (valor?: string | null): string => {
    const dig = normalizarDigitsWhatsapp(valor);
    if (dig.length < 10) return '';
    return dig.length >= 11 ? dig.slice(-11) : dig.slice(-10);
  };

  const emailsOuLoginsConflitam = (
    a: { login?: string | null; email?: string | null },
    b: { login?: string | null; email?: string | null }
  ): boolean => {
    const la = String(a.login || '').trim().toLowerCase();
    const lb = String(b.login || '').trim().toLowerCase();
    const ea = String(a.email || '').trim().toLowerCase();
    const eb = String(b.email || '').trim().toLowerCase();
    if (la && lb && la !== lb) return true;
    if (ea && eb && ea !== eb) return true;
    return false;
  };

  const saoMesmaPessoaCriterios = (
    a: { ids?: Array<string | null | undefined>; login?: string | null; email?: string | null; whatsapp?: string | null },
    b: { ids?: Array<string | null | undefined>; login?: string | null; email?: string | null; whatsapp?: string | null }
  ): boolean => {
    const idsA = (a.ids || []).map((x) => String(x || '').trim()).filter(Boolean);
    const idsB = (b.ids || []).map((x) => String(x || '').trim()).filter(Boolean);
    if (idsA.length > 0 && idsB.some((id) => idsA.includes(id))) return true;

    const la = String(a.login || '').trim().toLowerCase();
    const lb = String(b.login || '').trim().toLowerCase();
    const ea = String(a.email || '').trim().toLowerCase();
    const eb = String(b.email || '').trim().toLowerCase();
    if (la && lb && la === lb) return true;
    if (ea && eb && ea === eb) return true;
    if (la && eb && la === eb) return true;
    if (ea && lb && ea === lb) return true;

    const wa = normalizarWhatsappChavePessoa(a.whatsapp);
    const wb = normalizarWhatsappChavePessoa(b.whatsapp);
    if (wa && wb && wa.slice(-10) === wb.slice(-10)) {
      if (emailsOuLoginsConflitam(a, b)) return false;
      return true;
    }
    return false;
  };

  const coletarCodigosIndicacaoUsadosAsync = async (): Promise<Set<string>> => {
    const usados = new Set<string>();
    const add = (cod?: string | null) => {
      const limpo = String(cod || '').trim().toUpperCase();
      if (limpo) usados.add(limpo);
    };
    for (const m of obterListaMonetizadores()) add(m.codigoIndicacao);
    for (const c of obterListaComerciosAuth()) add(c.codigoIndicacao);
    for (const c of dbCache.comercios) add(c.codigoIndicacao);
    for (const s of obterListaServicosLocal()) add(s.codigoIndicacao);
    for (const r of obterRepresentantesLocal()) add(r.codigoIndicacao);
    const regEsp = dbCache as unknown as { especialistas?: Array<{ codigoIndicacao?: string }> };
    for (const e of regEsp.especialistas || []) add(e.codigoIndicacao);
    for (const v of Object.values(obterMapaCodigosIndicacaoCache())) add(v);
    for (const [k, v] of Object.entries(obterMapaAliasCodigosIndicacao())) {
      add(k);
      add(v);
    }

    if (supabaseAtivo()) {
      const [usersSupa, srvsSupa, repsSupa, espsSupa] = await Promise.all([
        listarUsuariosSupabase().catch(() => null),
        listarServicosSupabase().catch(() => null),
        listarRepresentantesSupabase().catch(() => null),
        listarEspecialistasSupabase().catch(() => null),
      ]);
      for (const u of usersSupa || []) add(u.codigo_indicacao);
      for (const s of srvsSupa || []) add(s.codigo_indicacao);
      for (const r of repsSupa || []) add(r.codigo_indicacao);
      for (const e of espsSupa || []) add(e.codigoIndicacao);
    }
    return usados;
  };

  const buscarCodigoIndicacaoExistenteDaPessoa = async (crit: {
    usuarioId?: string | null;
    login?: string | null;
    email?: string | null;
    whatsapp?: string | null;
  }): Promise<string | undefined> => {
    const candidatos: Array<{ cod: string; ts: number }> = [];
    const mapaCodigos = obterMapaCodigosIndicacaoCache();

    const avaliar = (
      pessoa: { ids?: Array<string | null | undefined>; login?: string | null; email?: string | null; whatsapp?: string | null },
      codRaw?: string | null,
      criadoEm?: string | null
    ) => {
      if (!saoMesmaPessoaCriterios({ ids: [crit.usuarioId], ...crit }, pessoa)) return;
      const cod = resolverCodigoIndicacaoCanonico(codRaw);
      if (!ehCodigoIndValido(cod)) return;
      const tsParsed = Date.parse(String(criadoEm || ''));
      const ts = Number.isFinite(tsParsed) && tsParsed > 0 ? tsParsed : Number.MAX_SAFE_INTEGER;
      candidatos.push({ cod, ts });
    };

    for (const m of obterListaMonetizadores()) {
      avaliar({ ids: [m.id], login: m.login, email: m.email, whatsapp: m.whatsapp }, m.codigoIndicacao || mapaCodigos[`usr:${m.id}`], m.criadoEm);
    }
    for (const cAuth of obterListaComerciosAuth()) {
      const cLoc = dbCache.comercios.find((x) => x.id === cAuth.id);
      avaliar({ ids: [cAuth.id], login: cAuth.login, email: cAuth.email, whatsapp: cLoc?.whatsapp }, cAuth.codigoIndicacao || cLoc?.codigoIndicacao || mapaCodigos[`usr:${cAuth.id}`], cLoc?.criadoEm);
    }
    for (const cLoc of dbCache.comercios) {
      avaliar({ ids: [cLoc.id], login: cLoc.loginCriado, whatsapp: cLoc.whatsapp }, cLoc.codigoIndicacao || mapaCodigos[`usr:${cLoc.id}`], cLoc.criadoEm);
    }
    for (const s of obterListaServicosLocal()) {
      avaliar({ ids: [s.usuarioId, s.id], whatsapp: s.whatsapp }, s.codigoIndicacao || mapaCodigos[`srv:${s.id}`], s.criadoEm);
    }
    for (const r of obterRepresentantesLocal()) {
      avaliar({ ids: [r.usuarioId, r.id], login: r.login, email: r.email, whatsapp: r.whatsapp }, r.codigoIndicacao || mapaCodigos[`rep:${r.id}`], r.criadoEm);
    }
    const regEsp = dbCache as unknown as { especialistas?: EspecialistaSupabaseRecord[] };
    for (const e of regEsp.especialistas || []) {
      avaliar({ ids: [e.id], email: e.email, whatsapp: e.whatsapp }, e.codigoIndicacao || mapaCodigos[`esp:${e.id}`], e.criadoEm);
    }

    if (supabaseAtivo()) {
      const [usersSupa, srvsSupa, repsSupa, espsSupa] = await Promise.all([
        listarUsuariosSupabase().catch(() => null),
        listarServicosSupabase().catch(() => null),
        listarRepresentantesSupabase().catch(() => null),
        listarEspecialistasSupabase().catch(() => null),
      ]);
      for (const u of usersSupa || []) {
        avaliar({ ids: [u.id], login: u.login, email: u.email, whatsapp: u.whatsapp }, u.codigo_indicacao || mapaCodigos[`usr:${u.id}`], u.data_cadastro);
      }
      for (const s of srvsSupa || []) {
        avaliar({ ids: [s.usuario_id, s.id], whatsapp: s.whatsapp }, s.codigo_indicacao || mapaCodigos[`srv:${s.id}`], s.criado_em);
      }
      for (const r of repsSupa || []) {
        avaliar({ ids: [r.usuario_id, r.id], login: r.login, email: r.email, whatsapp: r.whatsapp }, r.codigo_indicacao || mapaCodigos[`rep:${r.id}`], r.criado_em);
      }
      for (const e of espsSupa || []) {
        avaliar({ ids: [e.id], email: e.email, whatsapp: e.whatsapp }, e.codigoIndicacao || mapaCodigos[`esp:${e.id}`], e.criadoEm);
      }
    }

    if (candidatos.length === 0) return undefined;
    candidatos.sort((a, b) => a.ts - b.ts);
    return candidatos[0].cod;
  };

  let ultimoBackfillCodigosMs = 0;
  let backfillCodigosPromessa: Promise<void> | null = null;

  const garantirCodigosIndicacaoExistentes = async (forcado = false): Promise<void> => {
    if (!forcado && Date.now() - ultimoBackfillCodigosMs < 15000) return;
    if (backfillCodigosPromessa) {
      await backfillCodigosPromessa;
      return;
    }
    backfillCodigosPromessa = (async () => {
      try {
        const mapaCodigos = obterMapaCodigosIndicacaoCache();
        const aliasMap = obterMapaAliasCodigosIndicacao();
        const usados = await coletarCodigosIndicacaoUsadosAsync();
        let alterouLocal = false;

        const monLocais = obterListaMonetizadores();
        const comAuthLocais = obterListaComerciosAuth();
        const servLocais = obterListaServicosLocal();
        const repLocais = obterRepresentantesLocal();
        const regEsp = dbCache as unknown as { especialistas?: EspecialistaSupabaseRecord[] };
        if (!Array.isArray(regEsp.especialistas)) regEsp.especialistas = [];
        const espLocais = regEsp.especialistas;

        const [usuariosSupa, servicosSupa, repsSupa, espsSupa] = supabaseAtivo()
          ? await Promise.all([
              listarUsuariosSupabase().catch(() => null).then((r) => r || []),
              listarServicosSupabase().catch(() => null).then((r) => r || []),
              listarRepresentantesSupabase().catch(() => null).then((r) => r || []),
              listarEspecialistasSupabase().catch(() => null).then((r) => r || []),
            ])
          : [[], [], [], []];

        type OrigemNode = 'usr' | 'mon_loc' | 'com_auth' | 'com_loc' | 'srv' | 'rep' | 'esp';
        interface NodePessoa {
          origem: OrigemNode;
          id: string;
          usuarioId?: string;
          nome: string;
          login?: string;
          email?: string;
          whatsapp?: string;
          fallbackLetra: string;
          prioridadeBase: number;
          ts: number;
          codigoAtual?: string;
          codigoCache?: string;
          noSupabase: boolean;
          rawRef?: unknown;
        }

        const parseTs = (iso?: string | null): number => {
          const t = Date.parse(String(iso || ''));
          return Number.isFinite(t) && t > 0 ? t : Number.MAX_SAFE_INTEGER;
        };

        const nodes: NodePessoa[] = [];
        const idsUsrSupa = new Set<string>();
        for (const u of usuariosSupa) {
          idsUsrSupa.add(u.id);
          nodes.push({
            origem: 'usr',
            id: u.id,
            usuarioId: u.id,
            nome: u.nome || 'Portal',
            login: u.login || undefined,
            email: u.email || undefined,
            whatsapp: u.whatsapp || undefined,
            fallbackLetra: u.tipo === 'Comercio' ? 'C' : 'X',
            prioridadeBase: u.tipo === 'Monetizador' ? 0 : 1,
            ts: parseTs(u.data_cadastro),
            codigoAtual: String(u.codigo_indicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`usr:${u.id}`],
            noSupabase: true,
            rawRef: u,
          });
        }
        for (const m of monLocais) {
          if (idsUsrSupa.has(m.id)) continue;
          nodes.push({
            origem: 'mon_loc',
            id: m.id,
            usuarioId: m.id,
            nome: m.nome || 'User',
            login: m.login || undefined,
            email: m.email || undefined,
            whatsapp: m.whatsapp || undefined,
            fallbackLetra: 'X',
            prioridadeBase: 0,
            ts: parseTs(m.criadoEm),
            codigoAtual: String(m.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`usr:${m.id}`],
            noSupabase: false,
            rawRef: m,
          });
        }
        for (const cAuth of comAuthLocais) {
          if (idsUsrSupa.has(cAuth.id)) continue;
          const comRef = dbCache.comercios.find((c) => c.id === cAuth.id);
          nodes.push({
            origem: 'com_auth',
            id: cAuth.id,
            usuarioId: cAuth.id,
            nome: comRef?.nome || cAuth.login || 'Comercio',
            login: cAuth.login || undefined,
            email: cAuth.email || undefined,
            whatsapp: comRef?.whatsapp || undefined,
            fallbackLetra: 'C',
            prioridadeBase: 1,
            ts: parseTs(comRef?.criadoEm),
            codigoAtual: String(cAuth.codigoIndicacao || comRef?.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`usr:${cAuth.id}`],
            noSupabase: false,
            rawRef: cAuth,
          });
        }
        for (const c of dbCache.comercios) {
          if (idsUsrSupa.has(c.id)) continue;
          if (comAuthLocais.some((a) => a.id === c.id)) continue;
          nodes.push({
            origem: 'com_loc',
            id: c.id,
            usuarioId: c.id,
            nome: c.nome || 'Comercio',
            login: c.loginCriado || undefined,
            whatsapp: c.whatsapp || undefined,
            fallbackLetra: 'C',
            prioridadeBase: 1,
            ts: parseTs(c.criadoEm),
            codigoAtual: String(c.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`usr:${c.id}`],
            noSupabase: false,
            rawRef: c,
          });
        }

        const idsSrvSupa = new Set<string>();
        for (const s of servicosSupa) {
          idsSrvSupa.add(s.id);
          const sLoc = servLocais.find((x) => x.id === s.id);
          nodes.push({
            origem: 'srv',
            id: s.id,
            usuarioId: s.usuario_id || sLoc?.usuarioId || undefined,
            nome: s.nome || 'Servico',
            whatsapp: s.whatsapp || undefined,
            fallbackLetra: 'S',
            prioridadeBase: 2,
            ts: parseTs(s.criado_em || sLoc?.criadoEm),
            codigoAtual: String(s.codigo_indicacao || sLoc?.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`srv:${s.id}`],
            noSupabase: true,
            rawRef: s,
          });
        }
        for (const sLoc of servLocais) {
          if (idsSrvSupa.has(sLoc.id)) continue;
          nodes.push({
            origem: 'srv',
            id: sLoc.id,
            usuarioId: sLoc.usuarioId || undefined,
            nome: sLoc.nome || 'Servico',
            whatsapp: sLoc.whatsapp || undefined,
            fallbackLetra: 'S',
            prioridadeBase: 2,
            ts: parseTs(sLoc.criadoEm),
            codigoAtual: String(sLoc.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`srv:${sLoc.id}`],
            noSupabase: false,
            rawRef: sLoc,
          });
        }

        const idsRepSupa = new Set<string>();
        for (const r of repsSupa) {
          const rid = String(r.id || '');
          if (rid) idsRepSupa.add(rid);
          const rLoc = repLocais.find((x) => x.id === rid || x.codigo === r.codigo);
          nodes.push({
            origem: 'rep',
            id: rid || r.codigo,
            usuarioId: String(r.usuario_id || rLoc?.usuarioId || '').trim() || undefined,
            nome: r.nome || 'Representante',
            login: r.login || rLoc?.login || undefined,
            email: r.email || rLoc?.email || undefined,
            whatsapp: r.whatsapp || rLoc?.whatsapp || undefined,
            fallbackLetra: 'R',
            prioridadeBase: 3,
            ts: parseTs(r.criado_em || rLoc?.criadoEm),
            codigoAtual: String(r.codigo_indicacao || rLoc?.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: (rid ? mapaCodigos[`rep:${rid}`] : undefined),
            noSupabase: true,
            rawRef: r,
          });
        }
        for (const rLoc of repLocais) {
          if (idsRepSupa.has(rLoc.id)) continue;
          nodes.push({
            origem: 'rep',
            id: rLoc.id,
            usuarioId: rLoc.usuarioId || undefined,
            nome: rLoc.nome || 'Representante',
            login: rLoc.login || undefined,
            email: rLoc.email || undefined,
            whatsapp: rLoc.whatsapp || undefined,
            fallbackLetra: 'R',
            prioridadeBase: 3,
            ts: parseTs(rLoc.criadoEm),
            codigoAtual: String(rLoc.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`rep:${rLoc.id}`],
            noSupabase: false,
            rawRef: rLoc,
          });
        }

        const idsEspSupa = new Set<string>();
        for (const e of espsSupa) {
          idsEspSupa.add(e.id);
          const eLoc = espLocais.find((x) => x.id === e.id);
          nodes.push({
            origem: 'esp',
            id: e.id,
            nome: e.nome || 'Especialista',
            email: e.email || undefined,
            whatsapp: e.whatsapp || undefined,
            fallbackLetra: 'E',
            prioridadeBase: 4,
            ts: parseTs(e.criadoEm || eLoc?.criadoEm),
            codigoAtual: String(e.codigoIndicacao || eLoc?.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`esp:${e.id}`],
            noSupabase: true,
            rawRef: e,
          });
        }
        for (const eLoc of espLocais) {
          if (idsEspSupa.has(eLoc.id)) continue;
          nodes.push({
            origem: 'esp',
            id: eLoc.id,
            nome: eLoc.nome || 'Especialista',
            email: eLoc.email || undefined,
            whatsapp: eLoc.whatsapp || undefined,
            fallbackLetra: 'E',
            prioridadeBase: 4,
            ts: parseTs(eLoc.criadoEm),
            codigoAtual: String(eLoc.codigoIndicacao || '').trim().toUpperCase() || undefined,
            codigoCache: mapaCodigos[`esp:${eLoc.id}`],
            noSupabase: false,
            rawRef: eLoc,
          });
        }

        // Union-Find para agrupar todos os papéis da mesma pessoa sem mesclar logins/emails conflitantes
        const parent = nodes.map((_, i) => i);
        const find = (i: number): number => {
          while (parent[i] !== i) {
            parent[i] = parent[parent[i]];
            i = parent[i];
          }
          return i;
        };
        const membrosPorRaiz = (raizesMap: Map<number, number[]>, r: number): number[] =>
          raizesMap.get(r) || [r];

        const gruposMap = new Map<number, number[]>();
        for (let i = 0; i < nodes.length; i++) gruposMap.set(i, [i]);

        const tentarUnir = (i: number, j: number, exigirSemConflito: boolean) => {
          const ri = find(i);
          const rj = find(j);
          if (ri === rj) return;
          if (exigirSemConflito) {
            const mi = membrosPorRaiz(gruposMap, ri);
            const mj = membrosPorRaiz(gruposMap, rj);
            for (const ai of mi) {
              for (const bi of mj) {
                if (emailsOuLoginsConflitam(nodes[ai], nodes[bi])) return;
              }
            }
          }
          parent[rj] = ri;
          gruposMap.set(ri, [...membrosPorRaiz(gruposMap, ri), ...membrosPorRaiz(gruposMap, rj)]);
          gruposMap.delete(rj);
        };

        // Pass 1: vínculos fortes (id / usuarioId / login / email)
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i];
            const b = nodes[j];
            const mesmoUid =
              (a.usuarioId && b.usuarioId && a.usuarioId === b.usuarioId) ||
              (a.origem === 'usr' && b.usuarioId && b.usuarioId === a.id) ||
              (b.origem === 'usr' && a.usuarioId && a.usuarioId === b.id);
            const la = String(a.login || '').trim().toLowerCase();
            const lb = String(b.login || '').trim().toLowerCase();
            const ea = String(a.email || '').trim().toLowerCase();
            const eb = String(b.email || '').trim().toLowerCase();
            const mesmoLoginOuEmail =
              (la && lb && la === lb) ||
              (ea && eb && ea === eb) ||
              (la && eb && la === eb) ||
              (ea && lb && ea === lb);
            if (mesmoUid || mesmoLoginOuEmail) {
              tentarUnir(i, j, false);
            }
          }
        }
        // Pass 2: WhatsApp idêntico quando não houver conflito de login ou email
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const wa = normalizarWhatsappChavePessoa(nodes[i].whatsapp);
            const wb = normalizarWhatsappChavePessoa(nodes[j].whatsapp);
            if (wa && wb && wa.slice(-10) === wb.slice(-10)) {
              tentarUnir(i, j, true);
            }
          }
        }

        const gruposFinais = new Map<number, NodePessoa[]>();
        for (let i = 0; i < nodes.length; i++) {
          const r = find(i);
          const arr = gruposFinais.get(r) || [];
          arr.push(nodes[i]);
          gruposFinais.set(r, arr);
        }

        const codigosDesativadosParaMigrar: Array<{
          antigo: string;
          canonico: string;
          indicadorIdCanonico?: string;
        }> = [];

        for (const grupo of gruposFinais.values()) {
          // Escolhe o código IND mais antigo do primeiro cadastro da pessoa
          const candidatosCod: Array<{
            cod: string;
            ts: number;
            prioridade: number;
            indicadorId?: string;
          }> = [];
          for (const n of grupo) {
            const addCand = (raw?: string | null, prioExtra = 0) => {
              const cod = String(raw || '').trim().toUpperCase();
              if (!ehCodigoIndValido(cod)) return;
              candidatosCod.push({
                cod,
                ts: n.ts,
                prioridade: n.prioridadeBase + prioExtra,
                indicadorId: n.usuarioId || n.id,
              });
            };
            addCand(n.codigoAtual, 0);
            addCand(n.codigoCache, 10);
          }

          const candidatosAtivos = candidatosCod.filter((c) => !aliasMap[c.cod]);
          const pool = candidatosAtivos.length > 0 ? candidatosAtivos : candidatosCod;
          pool.sort((a, b) => {
            if (a.ts !== b.ts) return a.ts - b.ts;
            if (a.prioridade !== b.prioridade) return a.prioridade - b.prioridade;
            return a.cod.localeCompare(b.cod);
          });

          const primeiroNode = [...grupo].sort((a, b) => {
            if (a.ts !== b.ts) return a.ts - b.ts;
            return a.prioridadeBase - b.prioridadeBase;
          })[0];

          const codigoCanonico =
            pool[0]?.cod ||
            gerarCodigoIndicacaoUnico(
              primeiroNode.nome || 'Portal',
              usados,
              primeiroNode.fallbackLetra
            );

          if (aliasMap[codigoCanonico]) {
            delete aliasMap[codigoCanonico];
            alterouLocal = true;
          }

          const usrCanonico =
            grupo.find((n) => n.origem === 'usr' && n.prioridadeBase === 0) ||
            grupo.find((n) => n.origem === 'usr') ||
            grupo.find((n) => Boolean(n.usuarioId)) ||
            primeiroNode;
          const indicadorIdCanonico = usrCanonico.usuarioId || usrCanonico.id;

          // Desativa códigos IND duplicados do mesmo grupo e migra tudo para o código mais antigo
          const codigosUnicosGrupo = new Set<string>(candidatosCod.map((c) => c.cod));
          for (const codDup of codigosUnicosGrupo) {
            if (codDup === codigoCanonico) continue;
            if (aliasMap[codDup] !== codigoCanonico) {
              aliasMap[codDup] = codigoCanonico;
              alterouLocal = true;
            }
            for (const [k, v] of Object.entries(aliasMap)) {
              if (v === codDup && k !== codigoCanonico) {
                aliasMap[k] = codigoCanonico;
                alterouLocal = true;
              }
            }
            codigosDesativadosParaMigrar.push({
              antigo: codDup,
              canonico: codigoCanonico,
              indicadorIdCanonico,
            });
          }

          // Propaga o único código IND canônico para todos os papéis da pessoa
          for (const n of grupo) {
            if (n.origem === 'usr') {
              if (mapaCodigos[`usr:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`usr:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              if (n.codigoAtual !== codigoCanonico && supabaseAtivo()) {
                await atualizarUsuarioSupabaseResultado(n.id, {
                  codigo_indicacao: codigoCanonico,
                }).catch(() => {});
              }
              const mLoc = monLocais.find((m) => m.id === n.id);
              if (mLoc && mLoc.codigoIndicacao !== codigoCanonico) {
                mLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              const cAuth = comAuthLocais.find((c) => c.id === n.id);
              if (cAuth && cAuth.codigoIndicacao !== codigoCanonico) {
                cAuth.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              const cLoc = dbCache.comercios.find((c) => c.id === n.id);
              if (cLoc && cLoc.codigoIndicacao !== codigoCanonico) {
                cLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
            } else if (n.origem === 'mon_loc') {
              if (mapaCodigos[`usr:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`usr:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const mLoc = n.rawRef as MonetizadorArmazenado;
              if (mLoc.codigoIndicacao !== codigoCanonico) {
                mLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
            } else if (n.origem === 'com_auth') {
              if (mapaCodigos[`usr:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`usr:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const cAuth = n.rawRef as ComercioAuthArmazenado;
              if (cAuth.codigoIndicacao !== codigoCanonico) {
                cAuth.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              const cLoc = dbCache.comercios.find((c) => c.id === n.id);
              if (cLoc && cLoc.codigoIndicacao !== codigoCanonico) {
                cLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
            } else if (n.origem === 'com_loc') {
              if (mapaCodigos[`usr:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`usr:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const cLoc = n.rawRef as Comercio;
              if (cLoc.codigoIndicacao !== codigoCanonico) {
                cLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
            } else if (n.origem === 'srv') {
              if (mapaCodigos[`srv:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`srv:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const sLoc = servLocais.find((x) => x.id === n.id);
              if (sLoc && sLoc.codigoIndicacao !== codigoCanonico) {
                sLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              if (n.noSupabase && n.codigoAtual !== codigoCanonico) {
                await atualizarServicoSupabase(n.id, {
                  codigo_indicacao: codigoCanonico,
                }).catch(() => {});
              }
            } else if (n.origem === 'rep') {
              if (mapaCodigos[`rep:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`rep:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const rLoc = repLocais.find((x) => x.id === n.id);
              if (rLoc && rLoc.codigoIndicacao !== codigoCanonico) {
                rLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              if (n.noSupabase && n.codigoAtual !== codigoCanonico) {
                const rawRep = n.rawRef as RepresentanteSupabaseRow;
                await atualizarRepresentanteSupabase(
                  { id: n.id, codigo: rawRep.codigo, usuarioId: n.usuarioId },
                  { codigo_indicacao: codigoCanonico }
                ).catch(() => {});
              }
            } else if (n.origem === 'esp') {
              if (mapaCodigos[`esp:${n.id}`] !== codigoCanonico) {
                mapaCodigos[`esp:${n.id}`] = codigoCanonico;
                alterouLocal = true;
              }
              const eLoc = espLocais.find((x) => x.id === n.id);
              if (eLoc && eLoc.codigoIndicacao !== codigoCanonico) {
                eLoc.codigoIndicacao = codigoCanonico;
                alterouLocal = true;
              }
              if (n.noSupabase && n.codigoAtual !== codigoCanonico) {
                const rawEsp = n.rawRef as EspecialistaSupabaseRecord;
                await salvarEspecialistaSupabase({
                  ...rawEsp,
                  codigoIndicacao: codigoCanonico,
                }).catch(() => {});
              }
            }
          }
        }

        // Migra todas as referências de códigos desativados no Supabase e no cache local
        for (const mig of codigosDesativadosParaMigrar) {
          if (supabaseAtivo()) {
            await migrarCodigoIndicadorSupabase(
              mig.antigo,
              mig.canonico,
              mig.indicadorIdCanonico
            ).catch(() => {});
          }
          for (const m of monLocais) {
            if ((m.indicadoPor || '').toUpperCase() === mig.antigo) {
              m.indicadoPor = mig.canonico;
              alterouLocal = true;
            }
          }
          for (const c of dbCache.comercios) {
            if ((c.indicadoPor || '').toUpperCase() === mig.antigo) {
              c.indicadoPor = mig.canonico;
              alterouLocal = true;
            }
          }
          for (const s of servLocais) {
            if ((s.indicadoPor || '').toUpperCase() === mig.antigo) {
              s.indicadoPor = mig.canonico;
              alterouLocal = true;
            }
          }
          for (const r of repLocais) {
            if ((r.indicadoPor || '').toUpperCase() === mig.antigo) {
              r.indicadoPor = mig.canonico;
              alterouLocal = true;
            }
          }
          for (const e of espLocais) {
            if ((e.indicadoPor || '').toUpperCase() === mig.antigo) {
              e.indicadoPor = mig.canonico;
              alterouLocal = true;
            }
          }
          const regBonus = dbCache as unknown as {
            bonusComercio?: BonusComercioRegistro[];
          };
          for (const b of regBonus.bonusComercio || []) {
            if ((b.indicadorCodigo || '').toUpperCase() === mig.antigo) {
              b.indicadorCodigo = mig.canonico;
              if (mig.indicadorIdCanonico) b.indicadorId = mig.indicadorIdCanonico;
              alterouLocal = true;
            }
          }
        }

        if (alterouLocal) {
          saveDb(dbCache);
        }
        ultimoBackfillCodigosMs = Date.now();
      } catch (err) {
        console.warn('[indicacoes] Erro no backfill/unificação de códigos:', err);
      } finally {
        backfillCodigosPromessa = null;
      }
    })();
    await backfillCodigosPromessa;
  };

  const obterMapaVisualizadoresPorPub = (): Record<string, string[]> => {
    const reg = dbCache as unknown as { visualizadoresPorPub?: Record<string, string[]> };
    if (!reg.visualizadoresPorPub || typeof reg.visualizadoresPorPub !== 'object') {
      reg.visualizadoresPorPub = {};
    }
    return reg.visualizadoresPorPub;
  };

  const obterMapaAutoresVisitantesPorPub = (): Record<string, string> => {
    const reg = dbCache as unknown as { autoresVisitantesPorPub?: Record<string, string> };
    if (!reg.autoresVisitantesPorPub || typeof reg.autoresVisitantesPorPub !== 'object') {
      reg.autoresVisitantesPorPub = {};
    }
    return reg.autoresVisitantesPorPub;
  };

  const hashIdentidadeVisualizador = (chave: string): string =>
    crypto.createHash('sha256').update(chave).digest('hex').slice(0, 16);

  type ComentarioBloqueadoLocal = {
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
  };

  type RegistroBloqueioComentario = {
    data: string;
    tentativas: number;
    bloqueadoAte?: string;
    semMissaoData?: string;
  };

  const obterComentariosBloqueadosLocal = (): ComentarioBloqueadoLocal[] => {
    const reg = dbCache as unknown as { comentariosBloqueados?: ComentarioBloqueadoLocal[] };
    if (!Array.isArray(reg.comentariosBloqueados)) {
      reg.comentariosBloqueados = [];
    }
    return reg.comentariosBloqueados;
  };

  const obterControleBloqueioComentarios = (): Record<string, RegistroBloqueioComentario> => {
    const reg = dbCache as unknown as {
      controleBloqueioComentarios?: Record<string, RegistroBloqueioComentario>;
    };
    if (!reg.controleBloqueioComentarios || typeof reg.controleBloqueioComentarios !== 'object') {
      reg.controleBloqueioComentarios = {};
    }
    return reg.controleBloqueioComentarios;
  };

  const obterHashesIdentidadeComentario = (
    req: express.Request,
    usuarioId?: string,
    visitanteId?: unknown
  ): { principal: string; todos: string[] } => {
    const todos: string[] = [];
    if (usuarioId) {
      todos.push(hashIdentidadeVisualizador(`u:${usuarioId}`));
    }
    const visLimpo =
      typeof visitanteId === 'string' && visitanteId.trim().length >= 4
        ? visitanteId.trim().slice(0, 80)
        : '';
    if (visLimpo) {
      todos.push(hashIdentidadeVisualizador(`v:${visLimpo}`));
    }
    const ipBruto = String(req.ip || req.headers['x-forwarded-for'] || 'anon').slice(0, 80);
    const uaBruto = String(req.headers['user-agent'] || '').slice(0, 120);
    const hashIpUa = hashIdentidadeVisualizador(`ip:${ipBruto}|${uaBruto}`);
    if (!usuarioId || todos.length === 0) {
      todos.push(hashIpUa);
    }
    const unicos = Array.from(new Set(todos));
    return { principal: unicos[0], todos: unicos };
  };

  const verificarBloqueio24hComentario = (hashes: string[]): string | null => {
    const mapa = obterControleBloqueioComentarios();
    const agora = Date.now();
    for (const h of hashes) {
      const reg = mapa[h];
      if (reg?.bloqueadoAte) {
        const ate = Date.parse(reg.bloqueadoAte);
        if (Number.isFinite(ate) && ate > agora) {
          return reg.bloqueadoAte;
        }
      }
    }
    return null;
  };

  const estaBloqueadoMissaoComentarioHoje = (usuarioId: string): boolean => {
    const hoje = dataHojeIndaiatuba();
    const mapa = obterControleBloqueioComentarios();
    const hashUser = hashIdentidadeVisualizador(`u:${usuarioId}`);
    const reg = mapa[hashUser];
    if (!reg) return false;
    if (reg.semMissaoData === hoje) return true;
    if (reg.bloqueadoAte && Date.parse(reg.bloqueadoAte) > Date.now()) return true;
    return false;
  };

  const registrarInfracaoComentario = (
    hashes: string[],
    usuarioId?: string
  ): { tentativasHoje: number; bloqueado24h: boolean; bloqueadoAte?: string } => {
    const hoje = dataHojeIndaiatuba();
    const mapa = obterControleBloqueioComentarios();
    let maxTentativas = 0;
    let bloqueadoAteFinal: string | undefined;

    for (const h of hashes) {
      const atual = mapa[h];
      const base: RegistroBloqueioComentario =
        atual && atual.data === hoje
          ? { ...atual }
          : { data: hoje, tentativas: 0 };
      base.tentativas += 1;
      if (base.tentativas > maxTentativas) {
        maxTentativas = base.tentativas;
      }
      if (base.tentativas >= 3) {
        const ate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        base.bloqueadoAte = ate;
        bloqueadoAteFinal = ate;
        if (usuarioId) {
          base.semMissaoData = hoje;
        }
      }
      mapa[h] = base;
    }

    if (usuarioId && maxTentativas >= 3) {
      const hUser = hashIdentidadeVisualizador(`u:${usuarioId}`);
      if (mapa[hUser]) {
        mapa[hUser].semMissaoData = hoje;
      }
    }

    return {
      tentativasHoje: maxTentativas,
      bloqueado24h: Boolean(bloqueadoAteFinal),
      bloqueadoAte: bloqueadoAteFinal,
    };
  };

  const normalizarPercentualFundo = (valor?: unknown): number => {
    const num = Number(valor);
    if (!Number.isFinite(num) || num <= 0) return 30;
    return Number(Math.min(100, Math.max(1, num)).toFixed(2));
  };

  const obterFundoMonetizacaoArmazenado = (): FundoMonetizacaoArmazenado => {
    const reg = dbCache as unknown as { fundoMonetizacao?: FundoMonetizacaoArmazenado };
    const mesAtual = mesAtualIndaiatuba();
    if (!reg.fundoMonetizacao || typeof reg.fundoMonetizacao !== 'object') {
      reg.fundoMonetizacao = {
        mesReferencia: mesAtual,
        receitaPlanosMes: 0,
        percentualFundo: 30,
      };
    } else if (typeof reg.fundoMonetizacao.percentualFundo !== 'number') {
      reg.fundoMonetizacao.percentualFundo = 30;
    }
    return reg.fundoMonetizacao;
  };

  const calcularTotalPontosMes = (): number => {
    let total = 0;
    const idsContados = new Set<string>();
    for (const m of obterListaMonetizadores()) {
      if (!m?.id || idsContados.has(m.id)) continue;
      idsContados.add(m.id);
      total += Math.max(0, Math.floor(Number(m.pontosMes || 0)));
    }
    for (const c of obterListaComerciosAuth()) {
      if (!c?.id || idsContados.has(c.id)) continue;
      idsContados.add(c.id);
      total += Math.max(0, Math.floor(Number(c.pontosMes || 0)));
    }
    return total;
  };

  const calcularValorMilPontosEstimado = (
    fundoDistribuivel: number,
    totalPontosMes: number
  ): number => {
    if (fundoDistribuivel <= 0 || totalPontosMes <= 0) return 0;
    return Number(((fundoDistribuivel / totalPontosMes) * 1000).toFixed(2));
  };

  const obterFundoMonetizacao = (): FundoMonetizacaoConfig => {
    const arm = obterFundoMonetizacaoArmazenado();
    const receitaPlanosMes = Math.max(0, Number(Number(arm.receitaPlanosMes || 0).toFixed(2)));
    const percentualFundo = normalizarPercentualFundo(arm.percentualFundo);
    const fundoDistribuivel = Number((receitaPlanosMes * (percentualFundo / 100)).toFixed(2));
    const totalPontosMes = calcularTotalPontosMes();
    const valorMilPontosEstimado = calcularValorMilPontosEstimado(
      fundoDistribuivel,
      totalPontosMes
    );
    return {
      mesReferencia: arm.mesReferencia || mesAtualIndaiatuba(),
      receitaPlanosMes,
      percentualFundo,
      fundoDistribuivel,
      totalPontosMes,
      valorMilPontosEstimado,
      atualizadoEm: arm.atualizadoEm,
      ultimoFechamentoEm: arm.ultimoFechamentoEm,
      ultimoValorDistribuido: arm.ultimoValorDistribuido,
      ultimoTotalPontos: arm.ultimoTotalPontos,
    };
  };

  const calcularSaldoEstimadoMes = (pontosMes: number, fundo?: FundoMonetizacaoConfig): number => {
    const cfg = fundo || obterFundoMonetizacao();
    const pts = Math.max(0, Math.floor(Number(pontosMes || 0)));
    if (pts <= 0 || cfg.totalPontosMes <= 0 || cfg.fundoDistribuivel <= 0) {
      return 0;
    }
    return Number(((cfg.fundoDistribuivel / cfg.totalPontosMes) * pts).toFixed(2));
  };

  const montarContaSaldoComercio = (
    com: Comercio,
    auth?: Partial<ComercioAuthArmazenado> | null,
    rowSupa?: UsuarioSupabaseRow | null
  ): ContaUsuarioSaldo => {
    const tipoConta: 'Comercio' | 'Colunista' =
      rowSupa?.tipo === 'Colunista' || auth?.tipo === 'Colunista' ? 'Colunista' : 'Comercio';
    const fotoResolvida =
      rowSupa && rowSupa.foto !== undefined && rowSupa.foto !== null
        ? rowSupa.foto || undefined
        : auth && auth.foto !== undefined
        ? auth.foto || undefined
        : com.foto || undefined;
    const fundo = obterFundoMonetizacao();
    const pontosMes = Math.max(0, Math.floor(Number(auth?.pontosMes || 0)));
    const extratoAtual = Array.isArray(auth?.extrato) ? auth.extrato : [];
    const pontosHoje =
      typeof auth?.pontosHoje === 'number'
        ? Math.max(0, Math.floor(auth.pontosHoje))
        : calcularPontosHojeDeExtrato(extratoAtual);

    return {
      id: com.id,
      tipo: tipoConta,
      nome: rowSupa?.nome || com.nome,
      login: rowSupa?.login || auth?.login || undefined,
      whatsapp: rowSupa?.whatsapp || com.whatsapp,
      email: auth?.email || rowSupa?.email || '',
      cidade: rowSupa?.cidade || 'Indaiatuba',
      horarioFuncionamento: rowSupa?.horario_funcionamento || com.horarioFuncionamento || undefined,
      foto: fotoResolvida,
      codigoIndicacao:
        auth?.codigoIndicacao ||
        rowSupa?.codigo_indicacao ||
        com.codigoIndicacao ||
        `IND-${com.id.slice(-6).toUpperCase()}`,
      statusAprovacao:
        rowSupa?.status_aprovacao || com.statusAprovacao || undefined,
      saldo: Number(
        typeof auth?.saldo === 'number' ? auth.saldo : rowSupa?.saldo || 0
      ),
      saldoPendente: Number(auth?.saldoPendente || 0),
      pontosHoje,
      pontosMes,
      saldoEstimadoMes: calcularSaldoEstimadoMes(pontosMes, fundo),
      valorMilPontosEstimado: fundo.valorMilPontosEstimado || 0,
      percentualFundo: fundo.percentualFundo,
      mesReferencia: fundo.mesReferencia,
      totalPontosMes: fundo.totalPontosMes,
      extrato: extratoAtual,
      meusIndicados: Array.isArray(auth?.meusIndicados) ? auth.meusIndicados : [],
    };
  };

  const dataIndaiatubaDeIsoEstrita = (iso?: string): string => {
    if (!iso) return dataHojeIndaiatuba();
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return dataHojeIndaiatuba();
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt);
  };

  const formatarDiaMesCurto = (yyyyMmDd: string): string => {
    const partes = yyyyMmDd.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}`;
    return yyyyMmDd;
  };

  const calcularPontosHojeDeExtrato = (extrato?: MovimentoSaldo[]): number => {
    if (!Array.isArray(extrato)) return 0;
    const hoje = dataHojeIndaiatuba();
    let total = 0;
    for (const mov of extrato) {
      if (mov.unidade !== 'pontos' && !(typeof mov.pontos === 'number' && mov.pontos > 0)) {
        continue;
      }
      if (dataIndaiatubaDeIso(mov.data) === hoje) {
        total += Math.max(0, Math.floor(Number(mov.pontos || 0)));
      }
    }
    return total;
  };

  const identificarChaveMovimento = (mov: MovimentoSaldo): string | undefined => {
    if (mov.chaveUnica) return mov.chaveUnica;
    const desc = String(mov.descricao || '').toLowerCase();
    const dia = dataIndaiatubaDeIso(mov.data);
    if (mov.unidade === 'pontos' || (typeof mov.pontos === 'number' && mov.pontos > 0)) {
      if (desc.includes('1ª postagem') || desc.includes('publicou hoje') || desc.includes('publicou em')) {
        return `missao:postar:${dia}`;
      }
      if (desc.includes('1º comentário') || desc.includes('comentou hoje') || desc.includes('comentou em')) {
        return `missao:comentar:${dia}`;
      }
    }
    return undefined;
  };

  const adicionarMovimentoExtrato = (
    conta: { extrato?: MovimentoSaldo[] },
    mov: {
      chaveUnica?: string;
      origem: OrigemExtrato;
      descricao: string;
      valor: number;
      pontos?: number;
      unidade?: 'BRL' | 'pontos';
      status: 'liberado' | 'pendente';
      data?: string;
    }
  ) => {
    if (!Array.isArray(conta.extrato)) {
      conta.extrato = [];
    }
    if (mov.chaveUnica) {
      const idx = conta.extrato.findIndex(
        (item) => identificarChaveMovimento(item) === mov.chaveUnica
      );
      if (idx >= 0) {
        conta.extrato[idx] = {
          ...conta.extrato[idx],
          chaveUnica: mov.chaveUnica,
          descricao: mov.descricao.trim().slice(0, 140),
          ...(typeof mov.pontos === 'number' ? { pontos: Math.floor(mov.pontos) } : {}),
          ...(mov.unidade ? { unidade: mov.unidade } : {}),
        };
        return;
      }
    }
    conta.extrato.unshift({
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...(mov.chaveUnica ? { chaveUnica: mov.chaveUnica } : {}),
      data: mov.data || new Date().toISOString(),
      origem: mov.origem,
      descricao: mov.descricao.trim().slice(0, 140),
      valor: Number(mov.valor.toFixed(2)),
      ...(typeof mov.pontos === 'number' ? { pontos: Math.floor(mov.pontos) } : {}),
      ...(mov.unidade ? { unidade: mov.unidade } : {}),
      status: mov.status,
    });
    conta.extrato = conta.extrato.slice(0, 200);
  };

  let cacheReconciliacao: {
    expiraEm: number;
    publicacoes: Publicacao[];
    indicacoes: Array<{
      id: string;
      indicador_id: string;
      indicador_codigo: string;
      indicado_id: string;
      indicado_nome: string;
      bonificada: boolean;
      criado_em: string;
    }>;
    usuariosIndicacao: Array<{
      id: string;
      nome: string;
      foto?: string;
      indicadoPor?: string;
      criadoEm: string;
      indicacaoBonificada?: boolean;
    }>;
  } | null = null;

  const invalidarCacheReconciliacaoPontos = () => {
    cacheReconciliacao = null;
  };

  const obterDadosReconciliacaoSupabase = async () => {
    const agora = Date.now();
    if (cacheReconciliacao && cacheReconciliacao.expiraEm > agora) {
      return cacheReconciliacao;
    }
    let pubsSupa: Publicacao[] = [];
    let indSupa: Array<{
      id: string;
      indicador_id: string;
      indicador_codigo: string;
      indicado_id: string;
      indicado_nome: string;
      bonificada: boolean;
      criado_em: string;
    }> = [];
    const mapaUsuariosInd = new Map<
      string,
      {
        id: string;
        nome: string;
        foto?: string;
        indicadoPor?: string;
        criadoEm: string;
        indicacaoBonificada?: boolean;
      }
    >();
    if (supabaseAtivo()) {
      const mesAtual = mesAtualIndaiatuba();
      const [p, i, fundoSupa, usSupa] = await Promise.all([
        listarPublicacoesSupabase().catch(() => null),
        listarIndicacoesSupabase().catch(() => null),
        buscarFundoMonetizacaoSupabase(mesAtual).catch(() => null),
        listarUsuariosSupabase().catch(() => null),
      ]);
      if (Array.isArray(p)) pubsSupa = p;
      if (Array.isArray(i)) indSupa = i;
      if (fundoSupa) {
        const arm = obterFundoMonetizacaoArmazenado();
        arm.mesReferencia = fundoSupa.mes_referencia || mesAtual;
        arm.receitaPlanosMes = Math.max(0, Number(fundoSupa.receita_planos_mes || 0));
        arm.percentualFundo = normalizarPercentualFundo(fundoSupa.percentual_fundo);
        if (fundoSupa.atualizado_em) arm.atualizadoEm = fundoSupa.atualizado_em;
        if (fundoSupa.ultimo_fechamento_em) {
          arm.ultimoFechamentoEm = fundoSupa.ultimo_fechamento_em;
        }
        if (typeof fundoSupa.ultimo_valor_distribuido === 'number') {
          arm.ultimoValorDistribuido = fundoSupa.ultimo_valor_distribuido;
        }
        if (typeof fundoSupa.ultimo_total_pontos === 'number') {
          arm.ultimoTotalPontos = fundoSupa.ultimo_total_pontos;
        }
      }
      if (Array.isArray(usSupa) && usSupa.length > 0) {
        const hoje = dataHojeIndaiatuba();
        const listaMon = obterListaMonetizadores();
        const listaCom = obterListaComerciosAuth();
        for (const u of usSupa) {
          mapaUsuariosInd.set(u.id, {
            id: u.id,
            nome: u.nome,
            foto: u.foto || undefined,
            indicadoPor: u.indicado_por ? u.indicado_por.trim().toUpperCase() : undefined,
            criadoEm: u.data_cadastro,
            indicacaoBonificada: Boolean(u.indicacao_bonificada),
          });
          if (u.tipo === 'Monetizador') {
            const existenteMon = listaMon.find((m) => m.id === u.id);
            if (!existenteMon) {
              const convertido = converterRowParaMonetizador(u, hoje);
              listaMon.push({
                ...convertido,
                saldoPendente: 0,
                pontosHoje: 0,
                pontosMes: 0,
                extrato: [],
              });
            } else {
              if (u.indicado_por && !existenteMon.indicadoPor) {
                existenteMon.indicadoPor = u.indicado_por.trim().toUpperCase();
              }
              if (u.foto !== undefined && u.foto !== null) {
                existenteMon.foto = u.foto || undefined;
              }
            }
          } else {
            const existenteCom = listaCom.find((c) => c.id === u.id);
            if (!existenteCom) {
              listaCom.push({
                id: u.id,
                tipo: u.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
                login: u.login || undefined,
                email: u.email,
                senhaHash: u.senha,
                foto: u.foto || undefined,
                codigoIndicacao: u.codigo_indicacao,
                indicadoPor: u.indicado_por ? u.indicado_por.trim().toUpperCase() : undefined,
                indicacaoBonificada: Boolean(u.indicacao_bonificada),
                indicadosCount: Number(u.indicados_count || 0),
                saldo: Number(u.saldo || 0),
                saldoPendente: 0,
                pontosHoje: 0,
                pontosMes: 0,
                missoesConcluidasHoje:
                  u.data_missoes === hoje && Array.isArray(u.missoes_concluidas_hoje)
                    ? u.missoes_concluidas_hoje
                    : [],
                dataMissoes: hoje,
                extrato: [],
              });
            } else if (u.indicado_por && !existenteCom.indicadoPor) {
              existenteCom.indicadoPor = u.indicado_por.trim().toUpperCase();
            }
          }
        }
      }
    }
    for (const m of obterListaMonetizadores()) {
      if (!mapaUsuariosInd.has(m.id)) {
        mapaUsuariosInd.set(m.id, {
          id: m.id,
          nome: m.nome,
          foto: m.foto || undefined,
          indicadoPor: m.indicadoPor ? m.indicadoPor.trim().toUpperCase() : undefined,
          criadoEm: m.criadoEm,
          indicacaoBonificada: Boolean(m.indicacaoBonificada),
        });
      }
    }
    const mapaPubs = new Map<string, Publicacao>();
    for (const pub of dbCache.publicacoes || []) {
      if (pub?.id) mapaPubs.set(pub.id, pub);
    }
    for (const pub of pubsSupa) {
      if (pub?.id) mapaPubs.set(pub.id, pub);
    }
    cacheReconciliacao = {
      expiraEm: agora + 10_000,
      publicacoes: Array.from(mapaPubs.values()),
      indicacoes: indSupa,
      usuariosIndicacao: Array.from(mapaUsuariosInd.values()),
    };
    return cacheReconciliacao;
  };

  const reconciliarPontosComDados = (
    alvo: {
      id: string;
      codigoIndicacao?: string;
      indicadosCount?: number;
      meusIndicados?: IndicadoResumo[];
      pontosHoje?: number;
      pontosMes?: number;
      missoesConcluidasHoje?: string[];
      dataMissoes?: string;
      extrato?: MovimentoSaldo[];
    },
    publicacoes: Publicacao[],
    indicacoes: Array<{
      id: string;
      indicador_id: string;
      indicador_codigo: string;
      indicado_id: string;
      indicado_nome: string;
      bonificada: boolean;
      criado_em: string;
    }>,
    opcoes?: {
      marcarMissoesDePublicacoes?: boolean;
      usuariosIndicacao?: Array<{
        id: string;
        nome: string;
        foto?: string;
        indicadoPor?: string;
        criadoEm: string;
        indicacaoBonificada?: boolean;
      }>;
    }
  ) => {
    const hoje = dataHojeIndaiatuba();
    const mesAtual = mesAtualIndaiatuba();
    const marcarMissoes = opcoes?.marcarMissoesDePublicacoes !== false;

    if (alvo.dataMissoes !== hoje) {
      alvo.dataMissoes = hoje;
      alvo.missoesConcluidasHoje = [];
    }
    if (!Array.isArray(alvo.missoesConcluidasHoje)) {
      alvo.missoesConcluidasHoje = [];
    }

    const porChave = new Map<string, MovimentoSaldo>();
    const semChave: MovimentoSaldo[] = [];
    for (const mov of Array.isArray(alvo.extrato) ? alvo.extrato : []) {
      const chave = identificarChaveMovimento(mov);
      if (chave) {
        const existente = porChave.get(chave);
        if (!existente) {
          porChave.set(chave, { ...mov, chaveUnica: chave });
        }
      } else {
        semChave.push(mov);
      }
    }

    const garantirMov = (
      chave: string,
      mov: {
        origem: OrigemExtrato;
        descricao: string;
        pontos: number;
        data: string;
      },
      atualizarSeMaior = false
    ) => {
      const existente = porChave.get(chave);
      if (!existente) {
        porChave.set(chave, {
          id: `rec-${chave.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
          chaveUnica: chave,
          data: mov.data,
          origem: mov.origem,
          descricao: mov.descricao,
          valor: 0,
          pontos: mov.pontos,
          unidade: 'pontos',
          status: 'liberado',
        });
      } else if (atualizarSeMaior && mov.pontos > Number(existente.pontos || 0)) {
        porChave.set(chave, {
          ...existente,
          descricao: mov.descricao,
          pontos: mov.pontos,
        });
      }
    };

    // 1. Missões concluídas hoje já salvas no cadastro (Supabase / local)
    if (alvo.missoesConcluidasHoje.includes('postar')) {
      garantirMov(`missao:postar:${hoje}`, {
        origem: 'Views',
        descricao: 'Publicou hoje',
        pontos: 50,
        data: new Date().toISOString(),
      });
    }
    if (alvo.missoesConcluidasHoje.includes('comentar')) {
      garantirMov(`missao:comentar:${hoje}`, {
        origem: 'Views',
        descricao: 'Comentou hoje',
        pontos: 10,
        data: new Date().toISOString(),
      });
    }

    // 2. Publicações, comentários e visualizações reais no Supabase
    const usuariosQuePublicaram = new Set<string>();
    const postouNoDia = new Map<string, string>();
    const comentouNoDia = new Map<string, string>();

    for (const pub of publicacoes) {
      if (pub.usuarioId) {
        usuariosQuePublicaram.add(pub.usuarioId);
      }
      if (pub.usuarioId === alvo.id) {
        const dia = dataIndaiatubaDeIso(pub.criadoEm);
        if (dia.startsWith(mesAtual)) {
          const prev = postouNoDia.get(dia);
          if (!prev || new Date(pub.criadoEm).getTime() < new Date(prev).getTime()) {
            postouNoDia.set(dia, pub.criadoEm);
          }
        }
        const views = Math.max(0, Math.floor(Number(pub.visualizacoes || 0)));
        const blocos = Math.floor(views / 100);
        if (blocos >= 1) {
          garantirMov(
            `views:pub:${pub.id}`,
            {
              origem: 'Views',
              descricao: `Visualizações em "${(pub.titulo || pub.texto || 'Publicação').slice(0, 42)}" (${views} views)`,
              pontos: blocos * 20,
              data: pub.criadoEm || new Date().toISOString(),
            },
            true
          );
        }
      }
      for (const com of Array.isArray(pub.comentarios) ? pub.comentarios : []) {
        if (com.usuarioId === alvo.id) {
          const dia = dataIndaiatubaDeIso(com.criadoEm);
          if (dia.startsWith(mesAtual)) {
            const prev = comentouNoDia.get(dia);
            if (!prev || new Date(com.criadoEm).getTime() < new Date(prev).getTime()) {
              comentouNoDia.set(dia, com.criadoEm);
            }
          }
        }
      }
    }

    for (const [dia, iso] of postouNoDia.entries()) {
      garantirMov(`missao:postar:${dia}`, {
        origem: 'Views',
        descricao: dia === hoje ? 'Publicou hoje' : `Publicou em ${formatarDiaMesCurto(dia)}`,
        pontos: 50,
        data: iso,
      });
      if (marcarMissoes && dia === hoje && !alvo.missoesConcluidasHoje.includes('postar')) {
        alvo.missoesConcluidasHoje.push('postar');
      }
    }

    for (const [dia, iso] of comentouNoDia.entries()) {
      garantirMov(`missao:comentar:${dia}`, {
        origem: 'Views',
        descricao: dia === hoje ? 'Comentou hoje' : `Comentou em ${formatarDiaMesCurto(dia)}`,
        pontos: 10,
        data: iso,
      });
      if (marcarMissoes && dia === hoje && !alvo.missoesConcluidasHoje.includes('comentar')) {
        alvo.missoesConcluidasHoje.push('comentar');
      }
    }

    // 3. Todos os usuários indicados (public.usuarios.indicado_por = meu codigoIndicacao + tabela indicacoes)
    const meuCodigoUpper = String(alvo.codigoIndicacao || '').trim().toUpperCase();
    const mapaIndicados = new Map<string, IndicadoResumo>();
    const usuariosInd = opcoes?.usuariosIndicacao || cacheReconciliacao?.usuariosIndicacao || [];

    if (meuCodigoUpper) {
      for (const uInd of usuariosInd) {
        if (
          uInd.id !== alvo.id &&
          (uInd.indicadoPor || '').trim().toUpperCase() === meuCodigoUpper
        ) {
          const amigoPublicou = usuariosQuePublicaram.has(uInd.id);
          mapaIndicados.set(uInd.id, {
            id: uInd.id,
            nome: uInd.nome,
            foto: uInd.foto || undefined,
            dataCadastro: uInd.criadoEm,
            publicou: amigoPublicou,
            pontosGanhos: 200,
            status: amigoPublicou
              ? 'Cadastrou e publicou · +200 pts'
              : 'Cadastro confirmado · +200 pts',
          });
        }
      }
    }

    for (const ind of indicacoes) {
      if (
        ind.indicado_id !== alvo.id &&
        (ind.indicador_id === alvo.id ||
          (meuCodigoUpper &&
            ind.indicador_codigo?.toUpperCase() === meuCodigoUpper))
      ) {
        if (!mapaIndicados.has(ind.indicado_id)) {
          const amigoPublicou = usuariosQuePublicaram.has(ind.indicado_id);
          const uRef = usuariosInd.find((u) => u.id === ind.indicado_id);
          mapaIndicados.set(ind.indicado_id, {
            id: ind.indicado_id,
            nome: uRef?.nome || ind.indicado_nome,
            foto: uRef?.foto || undefined,
            dataCadastro: uRef?.criadoEm || ind.criado_em,
            publicou: amigoPublicou,
            pontosGanhos: 200,
            status: amigoPublicou
              ? 'Cadastrou e publicou · +200 pts'
              : 'Cadastro confirmado · +200 pts',
          });
        }
      }
    }

    const meusIndicadosLista = Array.from(mapaIndicados.values()).sort(
      (a, b) => new Date(b.dataCadastro).getTime() - new Date(a.dataCadastro).getTime()
    );

    // Credita automaticamente +200 pontos por cada indicado (sem duplicar ao recarregar)
    for (const indItem of meusIndicadosLista) {
      garantirMov(`indicacao:amigo:${indItem.id}`, {
        origem: 'Indicação',
        descricao: `Indicação: ${indItem.nome} (${indItem.publicou ? 'cadastrou e publicou' : 'cadastrado'})`,
        pontos: 200,
        data: indItem.dataCadastro || new Date().toISOString(),
      });
    }

    const extratoFinal = [...Array.from(porChave.values()), ...semChave]
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
      .slice(0, 200);

    let totalMes = 0;
    let totalHoje = 0;
    for (const mov of extratoFinal) {
      const ehPts =
        mov.unidade === 'pontos' || (typeof mov.pontos === 'number' && mov.pontos > 0);
      if (!ehPts) continue;
      const pts = Math.max(0, Math.floor(Number(mov.pontos || 0)));
      const dia = dataIndaiatubaDeIso(mov.data);
      if (dia.startsWith(mesAtual)) {
        totalMes += pts;
      }
      if (dia === hoje) {
        totalHoje += pts;
      }
    }

    alvo.extrato = extratoFinal;
    alvo.pontosMes = totalMes;
    alvo.pontosHoje = totalHoje;
    alvo.meusIndicados = meusIndicadosLista;
    if (meusIndicadosLista.length > Number(alvo.indicadosCount || 0)) {
      alvo.indicadosCount = meusIndicadosLista.length;
    }
  };

  const reconciliarPontosUsuarioAsync = async (
    alvo: {
      id: string;
      codigoIndicacao?: string;
      indicadosCount?: number;
      meusIndicados?: IndicadoResumo[];
      pontosHoje?: number;
      pontosMes?: number;
      missoesConcluidasHoje?: string[];
      dataMissoes?: string;
      extrato?: MovimentoSaldo[];
    },
    opcoes?: { marcarMissoesDePublicacoes?: boolean }
  ) => {
    const dados = await obterDadosReconciliacaoSupabase();
    let usuariosInd = dados.usuariosIndicacao;
    if (supabaseAtivo() && alvo.codigoIndicacao) {
      const indicadosDireto = await listarIndicadosPorCodigoSupabase(alvo.codigoIndicacao).catch(
        () => []
      );
      if (indicadosDireto.length > 0) {
        const mapa = new Map(usuariosInd.map((u) => [u.id, u]));
        for (const u of indicadosDireto) {
          mapa.set(u.id, {
            id: u.id,
            nome: u.nome,
            foto: u.foto || undefined,
            indicadoPor: u.indicado_por ? u.indicado_por.trim().toUpperCase() : undefined,
            criadoEm: u.data_cadastro,
            indicacaoBonificada: Boolean(u.indicacao_bonificada),
          });
        }
        usuariosInd = Array.from(mapa.values());
      }
    }
    reconciliarPontosComDados(alvo, dados.publicacoes, dados.indicacoes, {
      ...opcoes,
      usuariosIndicacao: usuariosInd,
    });
    for (const m of obterListaMonetizadores()) {
      if (m.id !== alvo.id) {
        reconciliarPontosComDados(m, dados.publicacoes, dados.indicacoes, {
          usuariosIndicacao: usuariosInd,
        });
      }
    }
    for (const cAuth of obterListaComerciosAuth()) {
      if (cAuth.id !== alvo.id) {
        reconciliarPontosComDados(cAuth, dados.publicacoes, dados.indicacoes, {
          usuariosIndicacao: usuariosInd,
        });
      }
    }
  };

  const hidratarMonetizadorLocal = (monSupa: MonetizadorArmazenado): MonetizadorArmazenado => {
    const lista = obterListaMonetizadores();
    const local = lista.find((m) => m.id === monSupa.id);
    if (!local) {
      const novo: MonetizadorArmazenado = {
        ...monSupa,
        saldoPendente: Number(monSupa.saldoPendente || 0),
        pontosMes: Math.max(0, Math.floor(Number(monSupa.pontosMes || 0))),
        extrato: Array.isArray(monSupa.extrato) ? monSupa.extrato : [],
      };
      lista.push(novo);
      return novo;
    }
    const hoje = dataHojeIndaiatuba();
    const missoesCombinadas =
      local.dataMissoes === hoje
        ? Array.from(
            new Set([
              ...(Array.isArray(local.missoesConcluidasHoje) ? local.missoesConcluidasHoje : []),
              ...(monSupa.dataMissoes === hoje && Array.isArray(monSupa.missoesConcluidasHoje)
                ? monSupa.missoesConcluidasHoje
                : []),
            ])
          )
        : monSupa.missoesConcluidasHoje;
    local.nome = monSupa.nome || local.nome;
    local.whatsapp = monSupa.whatsapp || local.whatsapp;
    local.foto = monSupa.foto !== undefined ? monSupa.foto : local.foto;
    local.saldo = Number(typeof local.saldo === 'number' ? local.saldo : monSupa.saldo || 0);
    local.saldoPendente =
      typeof local.saldoPendente === 'number'
        ? local.saldoPendente
        : Number(monSupa.saldoPendente || 0);
    local.pontosMes = Math.max(0, Math.floor(Number(local.pontosMes || monSupa.pontosMes || 0)));
    local.indicadosCount = Math.max(
      Number(local.indicadosCount || 0),
      Number(monSupa.indicadosCount || 0)
    );
    local.indicacaoBonificada = Boolean(
      local.indicacaoBonificada || monSupa.indicacaoBonificada
    );
    local.dataMissoes = hoje;
    local.missoesConcluidasHoje = missoesCombinadas;
    local.extrato =
      Array.isArray(local.extrato) && local.extrato.length > 0
        ? local.extrato
        : monSupa.extrato || [];
    return local;
  };

  const obterTopGanhadores = () => {
    return [...obterListaMonetizadores()]
      .sort((a, b) => (b.saldo || 0) - (a.saldo || 0))
      .slice(0, 5)
      .map((m) => ({
        id: m.id,
        nome: m.nome,
        cidade: m.cidade,
        saldo: m.saldo || 0,
        foto: m.foto || undefined,
      }));
  };

  const obterTopGanhadoresComSupabase = async () => {
    const supa = await listarTopGanhadoresSupabase(8);
    const locais = obterListaMonetizadores().map((m) => ({
      id: m.id,
      nome: m.nome,
      cidade: m.cidade,
      saldo: m.saldo || 0,
      foto: m.foto || undefined,
    }));
    const mapa = new Map<
      string,
      { id: string; nome: string; cidade: string; saldo: number; foto?: string }
    >();
    for (const item of [...locais, ...supa]) {
      if (!item.id) continue;
      const prev = mapa.get(item.id);
      if (!prev) {
        mapa.set(item.id, item);
      } else {
        mapa.set(item.id, {
          id: item.id,
          nome: item.nome || prev.nome,
          cidade: item.cidade || prev.cidade,
          saldo: Math.max(Number(prev.saldo || 0), Number(item.saldo || 0)),
          foto: item.foto || prev.foto,
        });
      }
    }
    return Array.from(mapa.values())
      .sort((a, b) => (b.saldo || 0) - (a.saldo || 0))
      .slice(0, 5);
  };

  const hashSenha = (senha: string): string => {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(senha, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  };

  const verificarSenha = (senha: string, hashArmazenado: string): boolean => {
    const [salt, key] = hashArmazenado.split(':');
    if (!salt || !key) return false;
    const derived = crypto.scryptSync(senha, salt, 64).toString('hex');
    const bufA = Buffer.from(key, 'hex');
    const bufB = Buffer.from(derived, 'hex');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  };

  const sanitizarMonetizador = (m: MonetizadorArmazenado): MonetizadorPerfil => {
    const hoje = dataHojeIndaiatuba();
    const { senhaHash: _omitido, ...limpo } = m;
    if (limpo.dataMissoes !== hoje) {
      limpo.dataMissoes = hoje;
      limpo.missoesConcluidasHoje = [];
    }
    const fundo = obterFundoMonetizacao();
    const extratoFinal = Array.isArray(limpo.extrato) ? limpo.extrato : [];
    const pontosMes = Math.max(0, Math.floor(Number(limpo.pontosMes || 0)));
    const pontosHoje =
      typeof limpo.pontosHoje === 'number'
        ? Math.max(0, Math.floor(limpo.pontosHoje))
        : calcularPontosHojeDeExtrato(extratoFinal);
    limpo.saldo = Number(limpo.saldo || 0);
    limpo.saldoPendente = Number(limpo.saldoPendente || 0);
    limpo.pontosHoje = pontosHoje;
    limpo.pontosMes = pontosMes;
    limpo.saldoEstimadoMes = calcularSaldoEstimadoMes(pontosMes, fundo);
    limpo.valorMilPontosEstimado = fundo.valorMilPontosEstimado || 0;
    limpo.percentualFundo = fundo.percentualFundo;
    limpo.mesReferencia = fundo.mesReferencia;
    limpo.totalPontosMes = fundo.totalPontosMes;
    limpo.extrato = extratoFinal;
    limpo.meusIndicados = Array.isArray(limpo.meusIndicados) ? limpo.meusIndicados : [];
    return limpo;
  };

  const validarUrlFotoPerfil = (valor: unknown): { valida: boolean; valor?: string } => {
    if (valor === undefined) return { valida: true, valor: undefined };
    if (typeof valor !== 'string') return { valida: false };
    const limpo = valor.trim();
    if (!limpo) return { valida: true, valor: '' };
    if (limpo.length > 2_000_000) return { valida: false };
    if (
      /^https?:\/\//i.test(limpo) ||
      /^\/(?!\/)/.test(limpo) ||
      /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(limpo)
    ) {
      return { valida: true, valor: limpo };
    }
    return { valida: false };
  };

  const normalizarDigitsWhatsapp = (valor?: string | null) => (valor || '').replace(/\D/g, '');

  const buscarDuplicidadeLocal = (dados: {
    email: string;
    whatsapp: string;
    login?: string;
  }): string | null => {
    const emailLimpo = dados.email.trim().toLowerCase();
    const loginLimpo = (dados.login || '').trim().toLowerCase();
    const whatsDigits = normalizarDigitsWhatsapp(dados.whatsapp);

    for (const m of obterListaMonetizadores()) {
      if (loginLimpo && m.login && m.login.trim().toLowerCase() === loginLimpo) {
        return 'Este login já está em uso. Escolha outro login ou entre na sua conta.';
      }
      if (emailLimpo && m.email.trim().toLowerCase() === emailLimpo) {
        return 'Este e-mail já está cadastrado. Use a aba Já tenho conta para entrar.';
      }
      if (whatsDigits && normalizarDigitsWhatsapp(m.whatsapp) === whatsDigits) {
        return 'Este WhatsApp já está cadastrado. Use a aba Já tenho conta para entrar.';
      }
    }

    for (const cAuth of obterListaComerciosAuth()) {
      const com = dbCache.comercios.find((c) => c.id === cAuth.id);
      if (loginLimpo && cAuth.login && cAuth.login.trim().toLowerCase() === loginLimpo) {
        return 'Este login já está em uso. Escolha outro login ou entre na sua conta.';
      }
      if (emailLimpo && cAuth.email.trim().toLowerCase() === emailLimpo) {
        return 'Este e-mail já está cadastrado. Use a aba Já tenho conta para entrar.';
      }
      if (whatsDigits && com && normalizarDigitsWhatsapp(com.whatsapp) === whatsDigits) {
        return 'Este WhatsApp já está cadastrado. Use a aba Já tenho conta para entrar.';
      }
    }

    return null;
  };

  type RegistroPapelMonetizador = {
    solicitado: boolean;
    criadoEm: string;
  };

  const obterMapaPapeisMonetizador = (): Record<string, RegistroPapelMonetizador> => {
    const reg = dbCache as unknown as {
      papeisMonetizador?: Record<string, RegistroPapelMonetizador>;
    };
    if (!reg.papeisMonetizador || typeof reg.papeisMonetizador !== 'object') {
      reg.papeisMonetizador = {};
    }
    return reg.papeisMonetizador;
  };

  const encontrarRepDoUsuario = (
    usuario: { id: string; login?: string | null; email?: string | null; whatsapp?: string | null },
    reps: Array<{
      id?: string | null;
      usuario_id?: string | null;
      usuarioId?: string | null;
      login?: string | null;
      email?: string | null;
      whatsapp?: string | null;
      status_aprovacao?: string | null;
      statusAprovacao?: string | null;
      criado_em?: string | null;
      criadoEm?: string | null;
      senha?: string | null;
      codigo?: string | null;
      codigo_indicacao?: string | null;
      codigoIndicacao?: string | null;
    }>
  ) => {
    const loginU = String(usuario.login || '').trim().toLowerCase();
    const emailU = String(usuario.email || '').trim().toLowerCase();
    const whatsU = normalizarDigitsWhatsapp(usuario.whatsapp);
    const ult10U = whatsU.slice(-10);
    return reps.find((r) => {
      const rUid = String(r.usuario_id || r.usuarioId || '').trim();
      if (rUid && rUid === usuario.id) return true;
      const rLogin = String(r.login || '').trim().toLowerCase();
      const rEmail = String(r.email || '').trim().toLowerCase();
      if (loginU && rLogin && rLogin === loginU) return true;
      if (emailU && rEmail && rEmail === emailU) return true;
      if (loginU && rEmail && rEmail === loginU) return true;
      if (emailU && rLogin && rLogin === emailU) return true;
      const rWhats = normalizarDigitsWhatsapp(r.whatsapp);
      if (
        whatsU.length >= 8 &&
        rWhats.length >= 8 &&
        (rWhats === whatsU || (rWhats.length >= 10 && whatsU.length >= 10 && rWhats.slice(-10) === ult10U))
      ) {
        return true;
      }
      return false;
    });
  };

  const ehContaSombraRepresentante = (
    m: {
      id: string;
      codigoIndicacao?: string | null;
      codigo_indicacao?: string | null;
      saldo?: number | string | null;
      saldoPendente?: number | null;
      pontosMes?: number | null;
      indicadosCount?: number | null;
      indicados_count?: number | null;
      missoesConcluidasHoje?: string[] | null;
      missoes_concluidas_hoje?: string[] | null;
      indicadoPor?: string | null;
      indicado_por?: string | null;
      indicacaoBonificada?: boolean | null;
      indicacao_bonificada?: boolean | null;
      statusAprovacao?: string | null;
      status_aprovacao?: string | null;
      criadoEm?: string | null;
      data_cadastro?: string | null;
    },
    rep?: {
      statusAprovacao?: string | null;
      status_aprovacao?: string | null;
      criadoEm?: string | null;
      criado_em?: string | null;
    } | null
  ): boolean => {
    const papelMonReg = obterMapaPapeisMonetizador()[m.id];
    if (papelMonReg && papelMonReg.solicitado === false) return true;
    if (!rep) return false;
    if (papelMonReg?.solicitado) return false;
    const cod = String(m.codigoIndicacao ?? m.codigo_indicacao ?? '').trim().toUpperCase();
    if (cod.startsWith('REPUSR-') || cod.startsWith('IND-REP')) return true;
    const missoes = m.missoesConcluidasHoje ?? m.missoes_concluidas_hoje ?? [];
    const semAtividade =
      Number(m.saldo || 0) <= 0 &&
      Number(m.saldoPendente || 0) <= 0 &&
      Number(m.pontosMes || 0) <= 0 &&
      Number(m.indicadosCount ?? m.indicados_count ?? 0) <= 0 &&
      !(Array.isArray(missoes) && missoes.length > 0) &&
      !(m.indicadoPor ?? m.indicado_por) &&
      !(m.indicacaoBonificada ?? m.indicacao_bonificada);
    const statusMon = String(m.statusAprovacao ?? m.status_aprovacao ?? 'aprovado');
    const statusRep = String(rep.statusAprovacao ?? rep.status_aprovacao ?? 'pendente');
    if (statusMon !== statusRep) return false;
    const tMon = Date.parse(String(m.criadoEm ?? m.data_cadastro ?? '')) || 0;
    const tRep = Date.parse(String(rep.criadoEm ?? rep.criado_em ?? '')) || 0;
    const criadosJuntos = tMon > 0 && tRep > 0 && Math.abs(tMon - tRep) <= 5 * 60 * 1000;
    return semAtividade && criadosJuntos;
  };

  const USER_SESSION_SECRET =
    process.env.USER_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

  type SessaoPersistenteUsuario = {
    hash: string;
    usuarioId: string;
    tipo: 'Monetizador' | 'Comercio' | 'Colunista';
    exp: number;
  };

  const NOME_COOKIE_SESSAO = 'portal_indaiatuba_sessao';

  const obterListaSessoesUsuarios = (): SessaoPersistenteUsuario[] => {
    const reg = dbCache as unknown as { sessoesUsuarios?: SessaoPersistenteUsuario[] };
    if (!Array.isArray(reg.sessoesUsuarios)) {
      reg.sessoesUsuarios = [];
    }
    return reg.sessoesUsuarios;
  };

  const lerCookie = (req: express.Request, nome: string): string => {
    const header = req.headers.cookie || '';
    if (!header) return '';
    for (const parte of header.split(';')) {
      const idx = parte.indexOf('=');
      if (idx <= 0) continue;
      if (parte.slice(0, idx).trim() === nome) {
        try {
          return decodeURIComponent(parte.slice(idx + 1).trim());
        } catch {
          return parte.slice(idx + 1).trim();
        }
      }
    }
    return '';
  };

  const requisicaoSegura = (req: express.Request): boolean => {
    const xfProto = String(req.headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(req.secure || xfProto === 'https');
  };

  const emitirCookieSessao = (
    req: express.Request,
    res: express.Response,
    usuarioId: string,
    tipo: 'Monetizador' | 'Comercio' | 'Colunista'
  ) => {
    const segredoSessao = crypto.randomBytes(32).toString('base64url');
    const hash = crypto.createHash('sha256').update(segredoSessao).digest('hex');
    const agora = Date.now();
    const exp = agora + 30 * 24 * 60 * 60 * 1000;
    const reg = dbCache as unknown as { sessoesUsuarios?: SessaoPersistenteUsuario[] };
    reg.sessoesUsuarios = [
      { hash, usuarioId, tipo, exp },
      ...obterListaSessoesUsuarios().filter((s) => s.exp > agora),
    ].slice(0, 500);
    saveDb(dbCache);

    const maxAgeSeg = 30 * 24 * 60 * 60;
    const seguro = requisicaoSegura(req);
    const partes = [
      `${NOME_COOKIE_SESSAO}=${encodeURIComponent(segredoSessao)}`,
      'Path=/',
      `Max-Age=${maxAgeSeg}`,
      'HttpOnly',
      seguro ? 'SameSite=None' : 'SameSite=Lax',
    ];
    if (seguro) {
      partes.push('Secure');
      partes.push('Partitioned');
    }
    res.setHeader('Set-Cookie', partes.join('; '));
  };

  const limparCookieSessao = (req: express.Request, res: express.Response) => {
    const bruto = lerCookie(req, NOME_COOKIE_SESSAO);
    if (bruto) {
      const hash = crypto.createHash('sha256').update(bruto).digest('hex');
      const reg = dbCache as unknown as { sessoesUsuarios?: SessaoPersistenteUsuario[] };
      reg.sessoesUsuarios = obterListaSessoesUsuarios().filter((s) => s.hash !== hash);
      saveDb(dbCache);
    }
    const seguro = requisicaoSegura(req);
    const partes = [
      `${NOME_COOKIE_SESSAO}=`,
      'Path=/',
      'Max-Age=0',
      'HttpOnly',
      seguro ? 'SameSite=None' : 'SameSite=Lax',
    ];
    if (seguro) {
      partes.push('Secure');
      partes.push('Partitioned');
    }
    res.setHeader('Set-Cookie', partes.join('; '));
  };

  const verificarCsrfSeCookie = (req: express.Request, usouCookie: boolean): boolean => {
    if (!usouCookie) return true;
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
    if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim();
    const origin = String(req.headers.origin || '');
    if (origin && host) {
      try {
        if (new URL(origin).host === host) return true;
      } catch {
        return false;
      }
    }
    return false;
  };

  const obterUltimoResetCadastrosEm = (): number => {
    const reg = dbCache as unknown as { ultimoResetCadastrosEm?: number };
    return typeof reg.ultimoResetCadastrosEm === 'number' && Number.isFinite(reg.ultimoResetCadastrosEm)
      ? reg.ultimoResetCadastrosEm
      : 0;
  };

  const criarTokenUsuario = (
    usuarioId: string,
    tipo: 'Monetizador' | 'Comercio' | 'Colunista'
  ): string => {
    const agora = Date.now();
    const payload = Buffer.from(
      JSON.stringify({
        uid: usuarioId,
        tipo,
        iat: agora,
        exp: agora + 30 * 24 * 60 * 60 * 1000,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  };

  const verificarTokenUsuario = (
    token: string
  ): { usuarioId: string; tipo: 'Monetizador' | 'Comercio' | 'Colunista' } | null => {
    const partes = token.split('.');
    if (partes.length !== 2) return null;
    const [payload, sig] = partes;
    if (!payload || !sig) return null;
    const esperado = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const bufA = Buffer.from(sig);
    const bufB = Buffer.from(esperado);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        uid?: string;
        tipo?: 'Monetizador' | 'Comercio' | 'Colunista';
        iat?: number;
        exp?: number;
      };
      if (
        typeof decoded.uid === 'string' &&
        (decoded.tipo === 'Monetizador' ||
          decoded.tipo === 'Comercio' ||
          decoded.tipo === 'Colunista') &&
        typeof decoded.exp === 'number' &&
        decoded.exp > Date.now()
      ) {
        const emitidoEm =
          typeof decoded.iat === 'number'
            ? decoded.iat
            : decoded.exp - 30 * 24 * 60 * 60 * 1000;
        const resetEm = obterUltimoResetCadastrosEm();
        if (resetEm > 0 && emitidoEm <= resetEm) {
          return null;
        }
        return { usuarioId: decoded.uid, tipo: decoded.tipo };
      }
      return null;
    } catch {
      return null;
    }
  };

  const extrairSessaoUsuario = (
    req: express.Request
  ): { usuarioId: string; tipo: 'Monetizador' | 'Comercio' | 'Colunista' } | null => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      const parsed = verificarTokenUsuario(token);
      if (parsed) return parsed;
    }
    const brutoCookie = lerCookie(req, NOME_COOKIE_SESSAO);
    if (!brutoCookie) return null;
    const hash = crypto.createHash('sha256').update(brutoCookie).digest('hex');
    const achado = obterListaSessoesUsuarios().find(
      (s) => s.hash === hash && s.exp > Date.now()
    );
    if (!achado) return null;
    if (!verificarCsrfSeCookie(req, true)) return null;
    return { usuarioId: achado.usuarioId, tipo: achado.tipo };
  };

  type SessaoPersistenteRepresentante = {
    hash: string;
    repId: string;
    codigo: string;
    usuarioId?: string;
    exp: number;
  };

  const obterListaSessoesRepresentantes = (): SessaoPersistenteRepresentante[] => {
    const reg = dbCache as unknown as { sessoesRepresentantes?: SessaoPersistenteRepresentante[] };
    if (!Array.isArray(reg.sessoesRepresentantes)) {
      reg.sessoesRepresentantes = [];
    }
    return reg.sessoesRepresentantes;
  };

  const criarTokenRepresentante = (
    repId: string,
    codigo: string,
    usuarioId?: string
  ): string => {
    const agora = Date.now();
    const exp = agora + 30 * 24 * 60 * 60 * 1000;
    const payload = Buffer.from(
      JSON.stringify({
        role: 'representante',
        rid: repId,
        cod: codigo.trim().toUpperCase(),
        ...(usuarioId ? { uid: usuarioId } : {}),
        iat: agora,
        exp,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const token = `${payload}.${sig}`;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const reg = dbCache as unknown as { sessoesRepresentantes?: SessaoPersistenteRepresentante[] };
    reg.sessoesRepresentantes = [
      { hash, repId, codigo: codigo.trim().toUpperCase(), usuarioId, exp },
      ...obterListaSessoesRepresentantes().filter((s) => s.exp > agora && s.hash !== hash),
    ].slice(0, 500);
    saveDb(dbCache);
    return token;
  };

  const extrairSessaoRepresentante = (
    req: express.Request
  ): { repId: string; codigo: string; usuarioId?: string } | null => {
    const xRep = typeof req.headers['x-representante-token'] === 'string'
      ? req.headers['x-representante-token'].trim()
      : '';
    const authHeader = req.headers.authorization || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = xRep || bearer;
    if (!token) return null;

    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const persistida = obterListaSessoesRepresentantes().find(
      (s) => s.hash === hash && s.exp > Date.now()
    );
    if (persistida) {
      return {
        repId: persistida.repId,
        codigo: persistida.codigo,
        usuarioId: persistida.usuarioId,
      };
    }

    const partes = token.split('.');
    if (partes.length !== 2) return null;
    const [payload, sig] = partes;
    if (!payload || !sig) return null;
    const esperado = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const bufA = Buffer.from(sig);
    const bufB = Buffer.from(esperado);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        role?: string;
        rid?: string;
        cod?: string;
        uid?: string;
        iat?: number;
        exp?: number;
      };
      if (
        decoded.role === 'representante' &&
        typeof decoded.rid === 'string' &&
        typeof decoded.cod === 'string' &&
        typeof decoded.exp === 'number' &&
        decoded.exp > Date.now()
      ) {
        const emitidoEm =
          typeof decoded.iat === 'number'
            ? decoded.iat
            : decoded.exp - 30 * 24 * 60 * 60 * 1000;
        const resetEm = obterUltimoResetCadastrosEm();
        if (resetEm > 0 && emitidoEm <= resetEm) {
          return null;
        }
        return {
          repId: decoded.rid,
          codigo: decoded.cod,
          usuarioId: typeof decoded.uid === 'string' ? decoded.uid : undefined,
        };
      }
      return null;
    } catch {
      return null;
    }
  };

  const revogarTokenRepresentante = (req: express.Request) => {
    const xRep = typeof req.headers['x-representante-token'] === 'string'
      ? req.headers['x-representante-token'].trim()
      : '';
    const authHeader = req.headers.authorization || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = xRep || bearer;
    if (!token) return;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const reg = dbCache as unknown as { sessoesRepresentantes?: SessaoPersistenteRepresentante[] };
    reg.sessoesRepresentantes = obterListaSessoesRepresentantes().filter((s) => s.hash !== hash);
    saveDb(dbCache);
  };

  type SessaoPersistenteProfissional = {
    hash: string;
    servicoId: string;
    exp: number;
  };

  const PROFISSIONAL_SESSION_SECRET =
    process.env.PROFISSIONAL_SESSION_SECRET ||
    crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update('profissional_servico_v1')
      .digest('hex');

  const obterListaSessoesProfissionais = (): SessaoPersistenteProfissional[] => {
    const reg = dbCache as unknown as {
      sessoesProfissionais?: SessaoPersistenteProfissional[];
    };
    if (!Array.isArray(reg.sessoesProfissionais)) {
      reg.sessoesProfissionais = [];
    }
    return reg.sessoesProfissionais;
  };

  const obterMapaSenhasProfissionaisLocal = (): Record<string, string> => {
    const reg = dbCache as unknown as {
      senhasProfissionaisLocal?: Record<string, string>;
    };
    if (!reg.senhasProfissionaisLocal || typeof reg.senhasProfissionaisLocal !== 'object') {
      reg.senhasProfissionaisLocal = {};
    }
    return reg.senhasProfissionaisLocal;
  };

  const criarTokenProfissional = (servicoId: string): string => {
    const agora = Date.now();
    const exp = agora + 14 * 24 * 60 * 60 * 1000;
    const payload = Buffer.from(
      JSON.stringify({
        role: 'profissional_servico',
        sid: servicoId,
        iat: agora,
        exp,
        nonce: crypto.randomBytes(12).toString('base64url'),
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', PROFISSIONAL_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const token = `${payload}.${sig}`;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const reg = dbCache as unknown as {
      sessoesProfissionais?: SessaoPersistenteProfissional[];
    };
    reg.sessoesProfissionais = [
      { hash, servicoId, exp },
      ...obterListaSessoesProfissionais().filter((s) => s.exp > agora && s.hash !== hash),
    ].slice(0, 500);
    saveDb(dbCache);
    return token;
  };

  const extrairTokenProfissional = (req: express.Request): string => {
    const xProf =
      typeof req.headers['x-profissional-token'] === 'string'
        ? req.headers['x-profissional-token'].trim()
        : '';
    if (xProf) return xProf;
    const authHeader = req.headers.authorization || '';
    return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  };

  const extrairSessaoProfissional = (
    req: express.Request
  ): { servicoId: string } | null => {
    const token = extrairTokenProfissional(req);
    if (!token) return null;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const persistida = obterListaSessoesProfissionais().find(
      (s) => s.hash === hash && s.exp > Date.now()
    );
    if (!persistida) {
      return null;
    }
    const partes = token.split('.');
    if (partes.length !== 2) return null;
    const [payload, sig] = partes;
    if (!payload || !sig) return null;
    const esperado = crypto
      .createHmac('sha256', PROFISSIONAL_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const bufA = Buffer.from(sig);
    const bufB = Buffer.from(esperado);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        role?: string;
        sid?: string;
        exp?: number;
      };
      if (
        decoded.role === 'profissional_servico' &&
        decoded.sid === persistida.servicoId &&
        typeof decoded.exp === 'number' &&
        decoded.exp > Date.now()
      ) {
        return { servicoId: persistida.servicoId };
      }
      return null;
    } catch {
      return null;
    }
  };

  const revogarTokenProfissional = (req: express.Request) => {
    const token = extrairTokenProfissional(req);
    if (!token) return;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const reg = dbCache as unknown as {
      sessoesProfissionais?: SessaoPersistenteProfissional[];
    };
    reg.sessoesProfissionais = obterListaSessoesProfissionais().filter(
      (s) => s.hash !== hash
    );
    saveDb(dbCache);
  };

  const revogarTodasSessoesProfissional = (servicoId: string) => {
    const reg = dbCache as unknown as {
      sessoesProfissionais?: SessaoPersistenteProfissional[];
    };
    reg.sessoesProfissionais = obterListaSessoesProfissionais().filter(
      (s) => s.servicoId !== servicoId
    );
    saveDb(dbCache);
  };

  const exigirProfissional: express.RequestHandler = (req, res, next) => {
    const sessao = extrairSessaoProfissional(req);
    if (!sessao?.servicoId) {
      return res.status(401).json({
        erro: 'Sessão de profissional inválida ou expirada. Entre novamente com WhatsApp e senha.',
      });
    }
    (req as express.Request & { sessaoProfissional?: { servicoId: string } }).sessaoProfissional =
      sessao;
    return next();
  };

  app.get('/api/supabase/status', (_req, res) => {
    res.json(obterStatusSupabase());
  });

  const resolverPerfilAutorLocal = (
    usuarioId?: string
  ): { nome?: string; foto?: string } => {
    if (!usuarioId) return {};
    const mon = obterListaMonetizadores().find((m) => m.id === usuarioId);
    if (mon) {
      return { nome: mon.nome, foto: mon.foto || undefined };
    }
    const com = dbCache.comercios.find((c) => c.id === usuarioId);
    const comAuth = obterListaComerciosAuth().find((c) => c.id === usuarioId);
    if (com || comAuth) {
      return {
        nome: com?.nome,
        foto: comAuth?.foto || com?.foto || undefined,
      };
    }
    return {};
  };

  // Nenhum ID de seed fictício: apenas publicações reais vindas do Supabase são exibidas.

  const enriquecerPublicacoesComAutorFoto = async (
    pubs: Publicacao[]
  ): Promise<Publicacao[]> => {
    const idsFaltandoFoto = new Set<string>();
    const termosLegados = new Set<string>();

    const prelim = pubs.map((p) => {
      const donoId = p.usuarioId || p.comercioId;
      let autorFoto = p.autorFoto;
      if (!autorFoto && donoId) {
        const perfil = resolverPerfilAutorLocal(donoId);
        if (perfil.foto) {
          autorFoto = perfil.foto;
        } else {
          idsFaltandoFoto.add(donoId);
        }
      }

      const comentariosEnriquecidos = Array.isArray(p.comentarios)
        ? p.comentarios.map((c) => {
            if (c.tipoAutor === 'visitante' || (!c.usuarioId && c.autor === 'Visitante')) {
              return { ...c, autorFoto: undefined };
            }
            if (c.autorFoto) return c;
            if (c.usuarioId) {
              const perfilCom = resolverPerfilAutorLocal(c.usuarioId);
              if (perfilCom.foto) {
                return { ...c, autorFoto: perfilCom.foto };
              }
              idsFaltandoFoto.add(c.usuarioId);
              return c;
            }
            if (c.autor && !c.id.startsWith('c-')) {
              const termo = c.autor.trim();
              if (termo) {
                termosLegados.add(termo);
                const primeiro = termo.split(/\s+/)[0];
                if (primeiro && primeiro !== termo) termosLegados.add(primeiro);
              }
            }
            return c;
          })
        : [];

      return {
        ...p,
        ...(autorFoto ? { autorFoto } : {}),
        comentarios: comentariosEnriquecidos,
      };
    });

    if ((idsFaltandoFoto.size === 0 && termosLegados.size === 0) || !supabaseAtivo()) {
      return prelim;
    }

    const [perfisSupa, perfisPorNome] = await Promise.all([
      idsFaltandoFoto.size > 0
        ? buscarPerfisAutoresSupabase(Array.from(idsFaltandoFoto))
        : Promise.resolve({} as Record<string, { nome?: string; foto?: string }>),
      termosLegados.size > 0
        ? buscarPerfisPorNomeOuLoginSupabase(Array.from(termosLegados))
        : Promise.resolve(
            {} as Record<string, { id: string; nome?: string; login?: string; foto?: string }>
          ),
    ]);

    return prelim.map((p) => {
      const donoId = p.usuarioId || p.comercioId;
      const perfil = donoId ? perfisSupa[donoId] : undefined;
      const fotoPublicacao = p.autorFoto || perfil?.foto;

      const comentariosAtualizados = Array.isArray(p.comentarios)
        ? p.comentarios.map((c) => {
            if (c.tipoAutor === 'visitante' || (!c.usuarioId && c.autor === 'Visitante')) {
              return { ...c, autorFoto: undefined };
            }
            if (c.autorFoto) return c;

            if (c.usuarioId) {
              const perfilCom = perfisSupa[c.usuarioId];
              if (perfilCom?.foto) {
                return {
                  ...c,
                  autorFoto: perfilCom.foto,
                  autor: c.autor || perfilCom.nome || 'Usuário',
                };
              }
              return c;
            }

            // Comentários antigos salvos antes do vínculo por usuarioId
            if (!c.id.startsWith('c-')) {
              const autorLower = (c.autor || '').trim().toLowerCase();
              const primeiroLower = autorLower.split(/\s+/)[0] || '';
              const matchPorNome =
                (autorLower ? perfisPorNome[autorLower] : undefined) ||
                (primeiroLower ? perfisPorNome[primeiroLower] : undefined);
              if (matchPorNome?.foto) {
                return {
                  ...c,
                  autorFoto: matchPorNome.foto,
                };
              }
              if (p.usuarioId && fotoPublicacao) {
                return {
                  ...c,
                  autorFoto: fotoPublicacao,
                };
              }
            }

            return c;
          })
        : [];

      return {
        ...p,
        ...(p.autorFoto
          ? {}
          : perfil?.foto
            ? {
                autorFoto: perfil.foto,
                autorNome: p.autorNome || perfil.nome || 'Morador de Indaiatuba',
              }
            : {}),
        comentarios: comentariosAtualizados,
      };
    });
  };

  const sincronizarPublicacoesComSupabase = async (): Promise<Publicacao[]> => {
    const locaisPorId = new Map(dbCache.publicacoes.map((p) => [p.id, p]));
    const ordenarMaisNovas = (lista: Publicacao[]) =>
      [...lista].sort(
        (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
      );

    if (!supabaseAtivo()) {
      return [];
    }

    const remotas = await listarPublicacoesSupabase();
    if (!remotas) {
      return [];
    }

    const idsSeedFicticios = new Set([
      'pub-1',
      'pub-2',
      'pub-3',
      'pub-4',
      'pub-col-1',
      'pub-col-2',
      'pub-voz-1',
      'pub-voz-2',
    ]);
    const vistos = new Set<string>();
    const mescladas: Publicacao[] = [];
    for (const rem of remotas) {
      if (idsSeedFicticios.has(rem.id) || vistos.has(rem.id)) continue;
      if (
        rem.tipo === ('noticia_real' as string) ||
        rem.tipo === ('config_noticias' as string) ||
        rem.tipo === ('config_capa' as string) ||
        rem.tipo === ('config_destaques_adm' as string)
      ) {
        continue;
      }
      vistos.add(rem.id);
      const local = locaisPorId.get(rem.id);
      mescladas.push({
        ...rem,
        blocos100ViewsCreditados: local?.blocos100ViewsCreditados ?? 0,
      });
    }

    const ordenadas = ordenarMaisNovas(mescladas);
    dbCache.publicacoes = ordenadas;
    return ordenadas;
  };

  const ehTextoPlanoRubi = (valor?: string | null): boolean =>
    String(valor || '').toLowerCase().includes('rubi');

  const escolherMaiorPlano = (
    a?: 'basico' | 'ouro' | 'rubi' | null,
    b?: 'basico' | 'ouro' | 'rubi' | null
  ): 'ouro' | 'rubi' | undefined => {
    if (a === 'rubi' || b === 'rubi') return 'rubi';
    if (a === 'ouro' || b === 'ouro') return 'ouro';
    return undefined;
  };

  const ehImagemValidaCard = (url?: string | null): boolean => {
    if (typeof url !== 'string') return false;
    const limpo = url.trim();
    if (!limpo) return false;
    if (limpo.startsWith('data:video/')) return false;
    if (limpo.includes('/api/planos/video-')) return false;
    if (limpo.includes('/video-rubi')) return false;
    return true;
  };

  const timestampVideoRubi = (v?: Partial<VideoRubiGerado> | null): number => {
    if (!v) return 0;
    return Date.parse(v.publicadoEm || v.criadoEm || '') || 0;
  };

  const normalizarStreamVideoComercio = (
    comercioId: string,
    video: VideoRubiGerado
  ): VideoRubiGerado => {
    const urlPrincipal = video.videoUrl || video.streamUrl || '';
    if (video.videoInvalido || ehUrlVideoTemporaria(urlPrincipal)) {
      return {
        ...video,
        videoUrl: '',
        streamUrl: '',
        downloadUrl: '',
        videoInvalido: true,
        avisoVideoInvalido:
          video.avisoVideoInvalido ||
          'Este vídeo antigo está com endereço temporário e não abre mais. Gere e publique o vídeo novamente.',
      };
    }
    if (ehUrlVideoPublicaPermanente(urlPrincipal)) {
      const limpa = urlPrincipal.trim();
      return {
        ...video,
        videoUrl: limpa,
        streamUrl: limpa,
        downloadUrl: limpa,
        videoInvalido: false,
      };
    }
    const streamUrl = `/api/comercios/${encodeURIComponent(comercioId)}/video-rubi?v=${encodeURIComponent(video.id || 'atual')}`;
    const downloadUrl = `${streamUrl}&download=1`;
    return {
      ...video,
      streamUrl,
      downloadUrl,
    };
  };

  const sanitizarVideoParaPortal = (
    comercioId: string,
    video?: VideoRubiGerado | null
  ): VideoRubiGerado | undefined => {
    if (!video) return undefined;
    if (video.rascunho || video.statusVideo === STATUS_VIDEO_RASCUNHO) return undefined;
    if (!video.videoUrl && !video.streamUrl && !video.videoInvalido) return undefined;
    const normalizado = normalizarStreamVideoComercio(comercioId, video);
    if (normalizado.videoInvalido) return normalizado;
    if (ehUrlVideoPublicaPermanente(normalizado.videoUrl)) {
      return { ...normalizado, statusVideo: STATUS_VIDEO_PUBLICADO, rascunho: false };
    }
    const urlBase = normalizado.streamUrl || normalizado.videoUrl;
    return {
      ...normalizado,
      statusVideo: STATUS_VIDEO_PUBLICADO,
      rascunho: false,
      videoUrl: urlBase,
    };
  };

  const sanitizarPublicacaoParaPortal = (pub: Publicacao): Publicacao => {
    const pubCorrigida: Publicacao = {
      ...pub,
      autorNome: corrigirMarcaIndaiaNews(pub.autorNome || ''),
      ...(pub.titulo ? { titulo: corrigirMarcaIndaiaNews(pub.titulo) } : {}),
      texto: corrigirMarcaIndaiaNews(pub.texto || ''),
      ...(Array.isArray(pub.comentarios)
        ? {
            comentarios: pub.comentarios.map((cm) => ({
              ...cm,
              autor: corrigirMarcaIndaiaNews(cm.autor || ''),
              texto: corrigirMarcaIndaiaNews(cm.texto || ''),
            })),
          }
        : {}),
    };
    const ehVideo = pubCorrigida.tipo === 'video' || pubCorrigida.midiaTipo === 'video';
    const ehVideoDataUrl =
      (typeof pubCorrigida.videoUrl === 'string' &&
        pubCorrigida.videoUrl.startsWith('data:video/')) ||
      (typeof pubCorrigida.midiaUrl === 'string' &&
        pubCorrigida.midiaUrl.startsWith('data:video/'));
    if (!ehVideoDataUrl && !ehVideo) return pubCorrigida;
    const statusVideoNorm = normalizarStatusVideoPortal(pubCorrigida.statusVideo, false);
    if (
      pubCorrigida.videoInvalido ||
      ehUrlVideoTemporaria(pubCorrigida.videoUrl) ||
      ehUrlVideoTemporaria(pubCorrigida.midiaUrl)
    ) {
      return {
        ...pubCorrigida,
        midiaTipo: 'video',
        statusVideo: statusVideoNorm,
        videoUrl: '',
        midiaUrl: '',
        videoInvalido: true,
      };
    }
    if (ehUrlVideoPublicaPermanente(pubCorrigida.videoUrl)) {
      const limpa = pubCorrigida.videoUrl!.trim();
      return {
        ...pubCorrigida,
        midiaTipo: 'video',
        statusVideo: statusVideoNorm,
        videoUrl: limpa,
        midiaUrl:
          ehImagemValidaCard(pubCorrigida.midiaUrl) &&
          !pubCorrigida.midiaUrl!.includes('/api/planos/video-')
            ? pubCorrigida.midiaUrl!
            : limpa,
        videoInvalido: false,
      };
    }
    const urlStream = `/api/planos/video-publicacao/${encodeURIComponent(pubCorrigida.id)}`;
    return {
      ...pubCorrigida,
      midiaTipo: 'video',
      statusVideo: statusVideoNorm,
      videoUrl:
        typeof pubCorrigida.videoUrl === 'string' &&
        pubCorrigida.videoUrl.trim() &&
        !pubCorrigida.videoUrl.startsWith('data:video/')
          ? pubCorrigida.videoUrl
          : urlStream,
      midiaUrl: urlStream,
    };
  };

  const listarComerciosAprovadosSupabase = async (): Promise<Comercio[]> => {
    if (!supabaseAtivo()) return [];
    const [usuariosSupa, pedidosRows, publicacoesRows] = await Promise.all([
      listarUsuariosSupabase(),
      listarPedidosPlanosSupabase(),
      listarPublicacoesSupabase(),
    ]);
    if (!Array.isArray(usuariosSupa)) return [];

    const usuariosPorId = new Map<string, UsuarioSupabaseRow>();
    const usuariosPorWhats = new Map<string, UsuarioSupabaseRow>();
    const usuariosPorNome = new Map<string, UsuarioSupabaseRow>();
    for (const u of usuariosSupa) {
      usuariosPorId.set(u.id, u);
      const dig = normalizarDigitsWhatsapp(u.whatsapp);
      if (dig.length >= 8 && !usuariosPorWhats.has(dig)) {
        usuariosPorWhats.set(dig, u);
      }
      const nomeL = (u.nome || '').trim().toLowerCase();
      if (nomeL && !usuariosPorNome.has(nomeL)) {
        usuariosPorNome.set(nomeL, u);
      }
    }

    const pubsComerciais = (publicacoesRows || [])
      .filter((p) => p.tipo === 'anuncio' || p.tipo === 'comercio')
      .slice()
      .sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0));
    const pubPorChave = new Map<string, Publicacao>();
    const pubFotoPorChave = new Map<string, Publicacao>();
    for (const p of pubsComerciais) {
      if (p.comercioId && !pubPorChave.has(`id:${p.comercioId}`)) {
        pubPorChave.set(`id:${p.comercioId}`, p);
      }
      if (p.usuarioId && !pubPorChave.has(`id:${p.usuarioId}`)) {
        pubPorChave.set(`id:${p.usuarioId}`, p);
      }
      const dig = normalizarDigitsWhatsapp(p.whatsapp);
      if (dig.length >= 8 && !pubPorChave.has(`w:${dig}`)) {
        pubPorChave.set(`w:${dig}`, p);
      }
      const nomeLower = (p.autorNome || '').trim().toLowerCase();
      if (nomeLower && !pubPorChave.has(`n:${nomeLower}`)) {
        pubPorChave.set(`n:${nomeLower}`, p);
      }

      if (p.midiaTipo === 'foto' && ehImagemValidaCard(p.midiaUrl)) {
        if (p.comercioId && !pubFotoPorChave.has(`id:${p.comercioId}`)) {
          pubFotoPorChave.set(`id:${p.comercioId}`, p);
        }
        if (p.usuarioId && !pubFotoPorChave.has(`id:${p.usuarioId}`)) {
          pubFotoPorChave.set(`id:${p.usuarioId}`, p);
        }
        if (dig.length >= 8 && !pubFotoPorChave.has(`w:${dig}`)) {
          pubFotoPorChave.set(`w:${dig}`, p);
        }
        if (nomeLower && !pubFotoPorChave.has(`n:${nomeLower}`)) {
          pubFotoPorChave.set(`n:${nomeLower}`, p);
        }
      }
    }

    const ehPedidoPlanoAtivo = (p: PedidoPlanoSupabaseRow): boolean =>
      normalizarStatusPedidoPlano(p.status) === 'ativo' || p.pago === true;

    const ehPedidoPlanoRubi = (p: PedidoPlanoSupabaseRow): boolean => {
      const anuncioPlano =
        p.anuncio_gerado && typeof p.anuncio_gerado === 'object'
          ? String((p.anuncio_gerado as Record<string, unknown>).plano || '')
          : '';
      return (
        ehTextoPlanoRubi(p.plano_tipo) ||
        ehTextoPlanoRubi(p.plano) ||
        ehTextoPlanoRubi(anuncioPlano)
      );
    };

    // Indexa o maior plano ativo (Rubi sempre acima de Ouro) por ID, WhatsApp e nome
    const planosAtivosPorChave = new Map<string, 'ouro' | 'rubi'>();
    const pedidosAtivos = (pedidosRows || []).filter(ehPedidoPlanoAtivo);
    for (const ped of pedidosAtivos) {
      const tipo: 'ouro' | 'rubi' = ehPedidoPlanoRubi(ped) ? 'rubi' : 'ouro';
      const chaves = [
        ped.comercio_id ? `id:${ped.comercio_id}` : '',
        ped.usuario_id ? `id:${ped.usuario_id}` : '',
        `id:${ped.id}`,
      ].filter(Boolean);
      const dig = normalizarDigitsWhatsapp(ped.whatsapp);
      if (dig.length >= 8) chaves.push(`w:${dig}`);
      const nomeLower = (ped.nome_comercio || '').trim().toLowerCase();
      if (nomeLower) chaves.push(`n:${nomeLower}`);
      for (const ch of chaves) {
        const atual = planosAtivosPorChave.get(ch);
        const maior = escolherMaiorPlano(atual, tipo);
        if (maior) planosAtivosPorChave.set(ch, maior);
      }
    }

    const catalogoPorChave = new Map<string, CatalogoItem[]>();
    const videoPorChave = new Map<string, VideoRubiGerado>();

    const registrarVideoMaisNovo = (chaves: string[], candidato: VideoRubiGerado | null) => {
      if (!candidato || !candidato.videoUrl) return;
      const tsCand = timestampVideoRubi(candidato);
      for (const ch of chaves) {
        if (!ch) continue;
        const atual = videoPorChave.get(ch);
        if (!atual) {
          videoPorChave.set(ch, candidato);
          continue;
        }
        const tsAtual = timestampVideoRubi(atual);
        if (tsCand > tsAtual || (tsCand === tsAtual && Boolean(candidato.publicacaoId) && !atual.publicacaoId)) {
          videoPorChave.set(ch, candidato);
        }
      }
    };

    const extrairVideoPedido = (ped: PedidoPlanoSupabaseRow): VideoRubiGerado | null => {
      const vDireto =
        ped.video_gerado && typeof ped.video_gerado === 'object'
          ? (ped.video_gerado as Partial<VideoRubiGerado>)
          : null;
      const vAnuncio =
        ped.anuncio_gerado && typeof ped.anuncio_gerado === 'object'
          ? (ped.anuncio_gerado as { videoRubi?: Partial<VideoRubiGerado> }).videoRubi || null
          : null;
      const candDireto = vDireto?.videoUrl ? (vDireto as VideoRubiGerado) : null;
      const candAnuncio = vAnuncio?.videoUrl ? (vAnuncio as VideoRubiGerado) : null;
      if (candDireto && candAnuncio) {
        return timestampVideoRubi(candDireto) >= timestampVideoRubi(candAnuncio)
          ? candDireto
          : candAnuncio;
      }
      return candDireto || candAnuncio || null;
    };

    for (const ped of pedidosRows || []) {
      const cat = Array.isArray(ped.catalogo)
        ? (ped.catalogo as CatalogoItem[])
            .filter((it) => it && typeof it.nome === 'string' && it.nome.trim())
            .slice(0, 20)
        : [];
      const vid = extrairVideoPedido(ped);
      const chaves = [
        ped.comercio_id ? `id:${ped.comercio_id}` : '',
        ped.usuario_id ? `id:${ped.usuario_id}` : '',
        `id:${ped.id}`,
      ].filter(Boolean);
      const dig = normalizarDigitsWhatsapp(ped.whatsapp);
      if (dig.length >= 8) chaves.push(`w:${dig}`);
      const nomeLower = (ped.nome_comercio || '').trim().toLowerCase();
      if (nomeLower) chaves.push(`n:${nomeLower}`);

      for (const ch of chaves) {
        if (cat.length > 0 && !catalogoPorChave.has(ch)) {
          catalogoPorChave.set(ch, cat);
        }
      }
      if (vid && !vid.rascunho && vid.statusVideo !== STATUS_VIDEO_RASCUNHO) {
        registrarVideoMaisNovo(chaves, vid);
      }
    }

    // Também recupera vídeos publicados diretamente na tabela publicacoes (garante persistência mesmo se pedidos_planos não tiver a coluna video_gerado)
    for (const pub of publicacoesRows || []) {
      const ehVideo = pub.tipo === 'video' || pub.midiaTipo === 'video';
      if (!ehVideo) continue;
      if (pub.statusVideo === STATUS_VIDEO_RASCUNHO) continue;
      const urlVideoPub =
        typeof pub.videoUrl === 'string' && pub.videoUrl.trim()
          ? pub.videoUrl.trim()
          : typeof pub.midiaUrl === 'string' && pub.midiaUrl.startsWith('data:video/')
            ? pub.midiaUrl.trim()
            : '';
      const invalido = Boolean(pub.videoInvalido) || !urlVideoPub || ehUrlVideoTemporaria(urlVideoPub);

      const chaves = [
        pub.comercioId ? `id:${pub.comercioId}` : '',
        pub.usuarioId ? `id:${pub.usuarioId}` : '',
      ].filter(Boolean);
      const dig = normalizarDigitsWhatsapp(pub.whatsapp);
      if (dig.length >= 8) chaves.push(`w:${dig}`);
      const nomeLower = (pub.autorNome || '').trim().toLowerCase();
      if (nomeLower) chaves.push(`n:${nomeLower}`);

      const vidPub: VideoRubiGerado = {
        id: pub.id,
        comercioNome: pub.autorNome,
        whatsapp: pub.whatsapp || '',
        titulo: pub.titulo || `${pub.autorNome} — Vídeo`,
        preco: pub.precoPromocao || '',
        texto: pub.texto || '',
        videoUrl: invalido ? '' : urlVideoPub,
        mimeType: 'video/mp4',
        extensao: 'mp4',
        duracaoSegundos: 10,
        largura: 540,
        altura: 960,
        imagemConfirmada: !invalido,
        temAudioConfirmado: !invalido,
        publicacaoId: pub.id,
        publicadoEm: pub.criadoEm,
        videoInvalido: invalido || undefined,
        avisoVideoInvalido: invalido
          ? 'Vídeo antigo com endereço temporário. Gere e publique novamente.'
          : undefined,
        criadoEm: pub.criadoEm,
      };
      if (!invalido) {
        registrarVideoMaisNovo(chaves, vidPub);
      } else {
        for (const ch of chaves) {
          if (ch && !videoPorChave.has(ch)) {
            videoPorChave.set(ch, vidPub);
          }
        }
      }
    }

    const buscarMelhorPlanoChaves = (chaves: string[]): 'ouro' | 'rubi' | undefined => {
      let melhor: 'ouro' | 'rubi' | undefined;
      for (const ch of chaves) {
        if (!ch) continue;
        melhor = escolherMaiorPlano(melhor, planosAtivosPorChave.get(ch));
      }
      return melhor;
    };

    const buscarMelhorVideoChaves = (chaves: string[]): VideoRubiGerado | undefined => {
      let melhor: VideoRubiGerado | undefined;
      for (const ch of chaves) {
        if (!ch) continue;
        const cand = videoPorChave.get(ch);
        if (!cand) continue;
        if (
          !melhor ||
          timestampVideoRubi(cand) > timestampVideoRubi(melhor) ||
          (timestampVideoRubi(cand) === timestampVideoRubi(melhor) &&
            Boolean(cand.publicacaoId) &&
            !melhor.publicacaoId)
        ) {
          melhor = cand;
        }
      }
      return melhor;
    };

    const buscarCatalogoChaves = (chaves: string[]): CatalogoItem[] | undefined => {
      for (const ch of chaves) {
        if (!ch) continue;
        const cat = catalogoPorChave.get(ch);
        if (cat && cat.length > 0) return cat;
      }
      return undefined;
    };

    const mapaComercios = new Map<string, Comercio>();

    const encontrarExistente = (ids: string[], dig: string, nomeLower: string): Comercio | undefined => {
      for (const id of ids) {
        if (id && mapaComercios.has(id)) return mapaComercios.get(id);
      }
      for (const c of mapaComercios.values()) {
        const cDig = normalizarDigitsWhatsapp(c.whatsapp);
        if (dig.length >= 8 && cDig === dig) return c;
        if (nomeLower && c.nome.trim().toLowerCase() === nomeLower) return c;
      }
      return undefined;
    };

    for (const u of usuariosSupa) {
      if (
        (u.tipo === 'Comercio' || u.tipo === 'Colunista') &&
        u.status_aprovacao === 'aprovado'
      ) {
        const dig = normalizarDigitsWhatsapp(u.whatsapp);
        const nomeLower = (u.nome || '').trim().toLowerCase();
        const chaves = [
          `id:${u.id}`,
          dig.length >= 8 ? `w:${dig}` : '',
          nomeLower ? `n:${nomeLower}` : '',
        ].filter(Boolean);
        const planoAtivo = buscarMelhorPlanoChaves(chaves);
        const pub =
          pubPorChave.get(`id:${u.id}`) ||
          (dig.length >= 8 ? pubPorChave.get(`w:${dig}`) : undefined) ||
          (nomeLower ? pubPorChave.get(`n:${nomeLower}`) : undefined);
        const pubFoto =
          pubFotoPorChave.get(`id:${u.id}`) ||
          (dig.length >= 8 ? pubFotoPorChave.get(`w:${dig}`) : undefined) ||
          (nomeLower ? pubFotoPorChave.get(`n:${nomeLower}`) : undefined);
        const catMatch = buscarCatalogoChaves(chaves);
        const vidMatch = buscarMelhorVideoChaves(chaves);
        const com = converterRowParaComercio(u);
        const comCacheLocal = dbCache.comercios.find((c) => c.id === u.id);
        const fotoCadastrada = ehImagemValidaCard(u.foto)
          ? u.foto!
          : ehImagemValidaCard(comCacheLocal?.foto)
            ? comCacheLocal!.foto!
            : ehImagemValidaCard(pubFoto?.midiaUrl)
              ? pubFoto!.midiaUrl!
              : ehImagemValidaCard(com.foto)
                ? com.foto
                : ehImagemValidaCard(pub?.midiaUrl)
                  ? pub!.midiaUrl!
                  : '';
        const planoFinalUsuario = escolherMaiorPlano(com.planoDestaque, planoAtivo);
        mapaComercios.set(com.id, {
          ...com,
          horarioFuncionamento: com.horarioFuncionamento || comCacheLocal?.horarioFuncionamento,
          foto: fotoCadastrada,
          anuncioTitulo: com.anuncioTitulo || pub?.titulo || undefined,
          anuncioTexto: com.anuncioTexto || pub?.texto || undefined,
          anuncioPreco: com.anuncioPreco || pub?.precoPromocao || undefined,
          ...(planoFinalUsuario ? { planoDestaque: planoFinalUsuario } : {}),
          ...(catMatch && catMatch.length > 0 ? { catalogo: catMatch } : {}),
          ...(vidMatch ? { videoRubi: normalizarStreamVideoComercio(com.id, vidMatch) } : {}),
        });
      }
    }

    for (const ped of pedidosAtivos) {
      const dig = normalizarDigitsWhatsapp(ped.whatsapp);
      const nomePedidoLower = (ped.nome_comercio || '').trim().toLowerCase();
      const usuarioMatch =
        (ped.comercio_id ? usuariosPorId.get(ped.comercio_id) : undefined) ||
        (ped.usuario_id ? usuariosPorId.get(ped.usuario_id) : undefined) ||
        (dig.length >= 8 ? usuariosPorWhats.get(dig) : undefined) ||
        (nomePedidoLower ? usuariosPorNome.get(nomePedidoLower) : undefined);

      const idAlvo = ped.comercio_id || usuarioMatch?.id || ped.usuario_id || ped.id;
      const planoTipo: 'ouro' | 'rubi' = ehPedidoPlanoRubi(ped) ? 'rubi' : 'ouro';
      const anuncioSalvo =
        ped.anuncio_gerado && typeof ped.anuncio_gerado === 'object'
          ? (ped.anuncio_gerado as Partial<AnuncioPlanoGerado>)
          : undefined;
      const chaves = [
        `id:${idAlvo}`,
        usuarioMatch?.id ? `id:${usuarioMatch.id}` : '',
        ped.comercio_id ? `id:${ped.comercio_id}` : '',
        ped.usuario_id ? `id:${ped.usuario_id}` : '',
        `id:${ped.id}`,
        dig.length >= 8 ? `w:${dig}` : '',
        nomePedidoLower ? `n:${nomePedidoLower}` : '',
      ].filter(Boolean);

      const catPedido = Array.isArray(ped.catalogo)
        ? (ped.catalogo as CatalogoItem[])
            .filter((it) => it && typeof it.nome === 'string' && it.nome.trim())
            .slice(0, 20)
        : [];
      const catFinal =
        catPedido.length > 0 ? catPedido : buscarCatalogoChaves(chaves);
      const vidPedido = extrairVideoPedido(ped);
      const vidChaves = buscarMelhorVideoChaves(chaves);
      const vidFinal =
        vidPedido && vidChaves
          ? timestampVideoRubi(vidPedido) >= timestampVideoRubi(vidChaves)
            ? vidPedido
            : vidChaves
          : vidPedido || vidChaves;

      const pubMatch =
        pubPorChave.get(`id:${idAlvo}`) ||
        (usuarioMatch?.id ? pubPorChave.get(`id:${usuarioMatch.id}`) : undefined) ||
        (ped.usuario_id ? pubPorChave.get(`id:${ped.usuario_id}`) : undefined) ||
        (dig.length >= 8 ? pubPorChave.get(`w:${dig}`) : undefined) ||
        (nomePedidoLower ? pubPorChave.get(`n:${nomePedidoLower}`) : undefined);

      const existente = encontrarExistente(
        [idAlvo, usuarioMatch?.id || '', ped.comercio_id || '', ped.usuario_id || ''],
        dig,
        nomePedidoLower
      );
      const melhorPlanoChaves = buscarMelhorPlanoChaves(chaves);
      // Nunca usa foto de perfil pessoal de Monetizador como imagem de card de empresa
      const comCacheMerge = dbCache.comercios.find((c) => c.id === idAlvo || (usuarioMatch?.id && c.id === usuarioMatch.id));
      const fotoUsuarioValida =
        (usuarioMatch?.tipo === 'Comercio' || usuarioMatch?.tipo === 'Colunista') &&
        ehImagemValidaCard(usuarioMatch?.foto)
          ? usuarioMatch!.foto!
          : ehImagemValidaCard(comCacheMerge?.foto)
            ? comCacheMerge!.foto!
            : '';

      if (existente) {
        const planoFinal = escolherMaiorPlano(
          existente.planoDestaque,
          escolherMaiorPlano(planoTipo, melhorPlanoChaves)
        );
        const pubFotoExist =
          pubFotoPorChave.get(`id:${idAlvo}`) ||
          (usuarioMatch?.id ? pubFotoPorChave.get(`id:${usuarioMatch.id}`) : undefined) ||
          (ped.usuario_id ? pubFotoPorChave.get(`id:${ped.usuario_id}`) : undefined) ||
          (dig.length >= 8 ? pubFotoPorChave.get(`w:${dig}`) : undefined) ||
          (nomePedidoLower ? pubFotoPorChave.get(`n:${nomePedidoLower}`) : undefined);
        const fotoFinalExistente =
          fotoUsuarioValida ||
          (ehImagemValidaCard(existente.foto) ? existente.foto : '') ||
          (ehImagemValidaCard(pubFotoExist?.midiaUrl) ? pubFotoExist!.midiaUrl! : '') ||
          (ehImagemValidaCard(vidFinal?.logoFoto) ? vidFinal!.logoFoto! : '') ||
          (ehImagemValidaCard(pubMatch?.midiaUrl) ? pubMatch!.midiaUrl! : '') ||
          (ehImagemValidaCard(anuncioSalvo?.bannerEmpresas) ? anuncioSalvo!.bannerEmpresas! : '') ||
          '';
        const vidMesclado =
          vidFinal && existente.videoRubi
            ? timestampVideoRubi(vidFinal) >= timestampVideoRubi(existente.videoRubi)
              ? vidFinal
              : existente.videoRubi
            : vidFinal || existente.videoRubi;

        mapaComercios.set(existente.id, {
          ...existente,
          ...(planoFinal ? { planoDestaque: planoFinal } : {}),
          foto: fotoFinalExistente,
          anuncioTitulo:
            existente.anuncioTitulo ||
            anuncioSalvo?.titulo ||
            pubMatch?.titulo ||
            undefined,
          anuncioTexto:
            existente.anuncioTexto ||
            anuncioSalvo?.texto ||
            pubMatch?.texto ||
            undefined,
          anuncioPreco:
            existente.anuncioPreco ||
            anuncioSalvo?.precoPromocao ||
            pubMatch?.precoPromocao ||
            undefined,
          ...(catFinal && catFinal.length > 0 ? { catalogo: catFinal } : {}),
          ...(vidMesclado
            ? { videoRubi: normalizarStreamVideoComercio(existente.id, vidMesclado) }
            : {}),
        });
      } else {
        const nomeFinal =
          ped.nome_comercio ||
          anuncioSalvo?.comercioNome ||
          usuarioMatch?.nome ||
          'Comércio Destaque';
        const categoriaFinal = (anuncioSalvo?.categoria ||
          pubMatch?.categoria ||
          usuarioMatch?.categoria ||
          'Comércios') as CategoriaComercio;
        const tituloFinal =
          anuncioSalvo?.titulo ||
          pubMatch?.titulo ||
          usuarioMatch?.anuncio_titulo ||
          undefined;
        const textoFinal =
          anuncioSalvo?.texto ||
          pubMatch?.texto ||
          usuarioMatch?.anuncio_texto ||
          undefined;
        const precoFinal =
          anuncioSalvo?.precoPromocao ||
          pubMatch?.precoPromocao ||
          usuarioMatch?.anuncio_preco ||
          undefined;
        const pubFotoNova =
          pubFotoPorChave.get(`id:${idAlvo}`) ||
          (usuarioMatch?.id ? pubFotoPorChave.get(`id:${usuarioMatch.id}`) : undefined) ||
          (ped.usuario_id ? pubFotoPorChave.get(`id:${ped.usuario_id}`) : undefined) ||
          (dig.length >= 8 ? pubFotoPorChave.get(`w:${dig}`) : undefined) ||
          (nomePedidoLower ? pubFotoPorChave.get(`n:${nomePedidoLower}`) : undefined);
        // Prioriza logo cadastrada do comércio; depois banner/foto mais recente do anúncio (nunca foto pessoal de Monetizador)
        const fotoFinal =
          fotoUsuarioValida ||
          (ehImagemValidaCard(pubFotoNova?.midiaUrl) ? pubFotoNova!.midiaUrl! : '') ||
          (ehImagemValidaCard(vidFinal?.logoFoto) ? vidFinal!.logoFoto! : '') ||
          (ehImagemValidaCard(pubMatch?.midiaUrl) ? pubMatch!.midiaUrl! : '') ||
          (ehImagemValidaCard(anuncioSalvo?.bannerEmpresas) ? anuncioSalvo!.bannerEmpresas! : '') ||
          '';
        const planoFinal = escolherMaiorPlano(planoTipo, melhorPlanoChaves) || planoTipo;

        mapaComercios.set(idAlvo, {
          id: idAlvo,
          nome: nomeFinal,
          whatsapp: ped.whatsapp || usuarioMatch?.whatsapp || '',
          categoria: categoriaFinal,
          endereco: usuarioMatch?.endereco || pubMatch?.endereco || 'Indaiatuba - SP',
          bairro: usuarioMatch?.bairro || pubMatch?.bairro || 'Centro',
          descricao:
            textoFinal ||
            usuarioMatch?.descricao ||
            `${nomeFinal} — Anunciante ${planoFinal === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'} no INDAIÁ NEWS — Portal de Indaiatuba.`,
          foto: fotoFinal,
          lat: typeof usuarioMatch?.lat === 'number' ? usuarioMatch.lat : -23.0905,
          lng: typeof usuarioMatch?.lng === 'number' ? usuarioMatch.lng : -47.213,
          anuncioTitulo: tituloFinal,
          anuncioTexto: textoFinal,
          anuncioPreco: precoFinal,
          planoDestaque: planoFinal,
          ...(catFinal && catFinal.length > 0 ? { catalogo: catFinal } : {}),
          ...(vidFinal
            ? { videoRubi: normalizarStreamVideoComercio(idAlvo, vidFinal) }
            : {}),
          representanteCodigo:
            ped.representante_codigo || usuarioMatch?.representante_codigo || undefined,
          statusAprovacao: 'aprovado',
          criadoEm: ped.ativado_em || ped.criado_em || new Date().toISOString(),
        });
      }
    }

    const pesoPlano = (p?: 'ouro' | 'rubi') => (p === 'rubi' ? 0 : p === 'ouro' ? 1 : 2);
    return Array.from(mapaComercios.values())
      .map((c) => {
        const temVideoPublicadoRubi = Boolean(c.videoRubi?.publicacaoId);
        const temCatalogoRubi = Array.isArray(c.catalogo) && c.catalogo.length > 0;
        const temPlanoAtivo = c.planoDestaque === 'ouro' || c.planoDestaque === 'rubi';
        const atualizadoPlano =
          temPlanoAtivo && (temVideoPublicadoRubi || temCatalogoRubi)
            ? { ...c, planoDestaque: 'rubi' as const }
            : c;
        return {
          ...atualizadoPlano,
          nome: corrigirMarcaIndaiaNews(atualizadoPlano.nome),
          descricao: corrigirMarcaIndaiaNews(atualizadoPlano.descricao || ''),
          ...(atualizadoPlano.anuncioTitulo
            ? { anuncioTitulo: corrigirMarcaIndaiaNews(atualizadoPlano.anuncioTitulo) }
            : {}),
          ...(atualizadoPlano.anuncioTexto
            ? { anuncioTexto: corrigirMarcaIndaiaNews(atualizadoPlano.anuncioTexto) }
            : {}),
          ...(atualizadoPlano.videoRubi
            ? {
                videoRubi: {
                  ...atualizadoPlano.videoRubi,
                  comercioNome: corrigirMarcaIndaiaNews(
                    atualizadoPlano.videoRubi.comercioNome || ''
                  ),
                  titulo: corrigirMarcaIndaiaNews(
                    atualizadoPlano.videoRubi.titulo || ''
                  ),
                  texto: corrigirMarcaIndaiaNews(
                    atualizadoPlano.videoRubi.texto || ''
                  ),
                },
              }
            : {}),
        };
      })
      .sort((a, b) => {
        const da = pesoPlano(a.planoDestaque);
        const db = pesoPlano(b.planoDestaque);
        if (da !== db) return da - db;
        return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
      });
  };

  const obterListaServicosLocal = (): ServicoAutonomo[] => {
    const reg = dbCache as unknown as { servicos?: ServicoAutonomo[] };
    if (!Array.isArray(reg.servicos)) reg.servicos = [];
    return reg.servicos;
  };

  const urlFotoSegura = (valor: unknown): string | undefined => {
    if (typeof valor !== 'string') return undefined;
    const limpo = valor.trim();
    if (!limpo) return undefined;
    if (limpo.startsWith('data:image/') && limpo.length < 3_500_000) return limpo;
    if (/^https?:\/\//i.test(limpo) && limpo.length < 1500) return limpo;
    return undefined;
  };

  const normalizarFotosServico = (
    fotosRaw: unknown,
    fotoLegacyRaw?: unknown
  ): string[] => {
    const lista: string[] = [];
    if (Array.isArray(fotosRaw)) {
      for (const item of fotosRaw) {
        const valida = urlFotoSegura(item);
        if (valida && !lista.includes(valida)) {
          lista.push(valida);
          if (lista.length >= 4) break;
        }
      }
    }
    const capaLegacy = urlFotoSegura(fotoLegacyRaw);
    if (lista.length === 0 && capaLegacy) {
      lista.push(capaLegacy);
    } else if (capaLegacy && lista.includes(capaLegacy) && lista[0] !== capaLegacy) {
      return [capaLegacy, ...lista.filter((f) => f !== capaLegacy)].slice(0, 4);
    }
    return lista.slice(0, 4);
  };

  const normalizarDuracaoVideoServico = (valor: unknown): number | undefined => {
    const n = Number(valor);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return Math.round(n);
  };

  const processarVideoServico = async (
    videoRaw: unknown,
    duracaoRaw: unknown,
    servicoId: string
  ): Promise<
    { ok: true; videoUrl?: string; videoDuracaoSeg?: number } | { ok: false; erro: string }
  > => {
    if (videoRaw === undefined || videoRaw === null || videoRaw === '') {
      return { ok: true, videoUrl: undefined, videoDuracaoSeg: undefined };
    }
    if (typeof videoRaw !== 'string') {
      return { ok: false, erro: 'Formato de vídeo inválido.' };
    }
    const limpo = videoRaw.trim();
    if (!limpo) {
      return { ok: true, videoUrl: undefined, videoDuracaoSeg: undefined };
    }
    const duracao = normalizarDuracaoVideoServico(duracaoRaw);
    if (typeof duracao === 'number' && duracao > 60) {
      return {
        ok: false,
        erro: `O vídeo tem ${duracao} segundos. O limite é de até 60 segundos.`,
      };
    }
    if (/^https?:\/\//i.test(limpo) && limpo.length < 2000) {
      return {
        ok: true,
        videoUrl: limpo,
        videoDuracaoSeg: duracao && duracao <= 60 ? duracao : undefined,
      };
    }
    const matchData = /^data:(video\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i.exec(limpo);
    if (!matchData) {
      return {
        ok: false,
        erro: 'Formato de vídeo não suportado. Envie um vídeo MP4 ou WebM de até 60 segundos.',
      };
    }
    const mimeType = matchData[1].toLowerCase();
    const base64Clean = matchData[2].replace(/\s+/g, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length < 128) {
      return { ok: false, erro: 'O arquivo de vídeo está vazio ou inválido.' };
    }
    if (buffer.length > 26 * 1024 * 1024) {
      return {
        ok: false,
        erro: 'O vídeo é muito grande (máximo 25 MB). Envie um vídeo mais curto.',
      };
    }
    if (!supabaseAtivo()) {
      return {
        ok: false,
        erro: 'Armazenamento de vídeo indisponível no momento (Supabase não configurado).',
      };
    }
    const uploadRes = await uploadVideoRubiStorageSupabase({
      comercioId: 'servicos',
      videoId: `srv-${servicoId}-${Date.now()}`,
      buffer,
      mimeType,
    });
    if (!uploadRes.ok) {
      return {
        ok: false,
        erro: uploadRes.erro || 'Não foi possível enviar o vídeo agora. Tente novamente.',
      };
    }
    return {
      ok: true,
      videoUrl: uploadRes.publicUrl,
      videoDuracaoSeg: duracao && duracao <= 60 ? duracao : undefined,
    };
  };

  const converterRowParaServico = (row: ServicoSupabaseRow): ServicoAutonomo => {
    const fotosNorm = normalizarFotosServico(row.fotos, row.foto);
    const capa = fotosNorm[0] || (row.foto ? String(row.foto) : undefined);
    const fotoProf = urlFotoSegura(row.foto_profissional);
    const dur = normalizarDuracaoVideoServico(row.video_duracao_seg);
    const mapaCodigos = obterMapaCodigosIndicacaoCache();
    const codResolvido =
      (row.codigo_indicacao && String(row.codigo_indicacao).trim().toUpperCase()) ||
      mapaCodigos[`srv:${row.id}`] ||
      undefined;
    return {
      id: String(row.id),
      usuarioId: row.usuario_id ? String(row.usuario_id) : undefined,
      nome: String(row.nome || ''),
      profissao: String(row.profissao || 'Outro'),
      descricao: String(row.descricao || ''),
      bairros: String(row.bairros || ''),
      whatsapp: String(row.whatsapp || ''),
      precoAPartir: row.preco_a_partir ? String(row.preco_a_partir) : undefined,
      fotoProfissional: fotoProf,
      foto: capa,
      fotos: fotosNorm.length > 0 ? fotosNorm : undefined,
      videoUrl: row.video_url ? String(row.video_url) : undefined,
      videoDuracaoSeg: row.video_url && dur && dur <= 60 ? dur : undefined,
      planoDestaque:
        row.plano_destaque === 'ouro' || row.plano_destaque === 'rubi'
          ? row.plano_destaque
          : 'basico',
      statusAprovacao:
        row.status_aprovacao === 'aprovado' || row.status_aprovacao === 'rejeitado'
          ? row.status_aprovacao
          : 'pendente',
      pausado: Boolean(row.pausado),
      visualizacoes: Math.max(0, Number(row.visualizacoes || 0)),
      contatosWhatsapp: Math.max(0, Number(row.contatos_whatsapp || 0)),
      temSenha: Boolean(
        (typeof row.senha_hash === 'string' && row.senha_hash.trim()) ||
          obterMapaSenhasProfissionaisLocal()[String(row.id)]
      ),
      indicadoPor: row.indicado_por ? String(row.indicado_por).trim().toUpperCase() : undefined,
      representanteCodigo: row.representante_codigo
        ? String(row.representante_codigo).trim().toUpperCase()
        : undefined,
      codigoIndicacao: codResolvido,
      criadoEm: String(row.criado_em || new Date().toISOString()),
    };
  };

  const sanitizarServicoPublico = (s: ServicoAutonomo): ServicoAutonomo => {
    const fotosNorm = normalizarFotosServico(s.fotos, s.foto);
    return {
      id: s.id,
      nome: corrigirMarcaIndaiaNews(s.nome),
      profissao: corrigirMarcaIndaiaNews(s.profissao),
      descricao: corrigirMarcaIndaiaNews(s.descricao),
      bairros: corrigirMarcaIndaiaNews(s.bairros),
      whatsapp: s.whatsapp,
      precoAPartir: s.precoAPartir,
      fotoProfissional: urlFotoSegura(s.fotoProfissional),
      foto: fotosNorm[0] || s.foto,
      fotos: fotosNorm.length > 0 ? fotosNorm : undefined,
      videoUrl: s.videoUrl,
      videoDuracaoSeg: s.videoUrl ? s.videoDuracaoSeg : undefined,
      planoDestaque: s.planoDestaque,
      statusAprovacao: s.statusAprovacao,
      criadoEm: s.criadoEm,
    };
  };

  const ordenarServicos = (lista: ServicoAutonomo[]): ServicoAutonomo[] =>
    [...lista].sort((a, b) => {
      const da = a.planoDestaque === 'rubi' ? 0 : a.planoDestaque === 'ouro' ? 1 : 2;
      const db = b.planoDestaque === 'rubi' ? 0 : b.planoDestaque === 'ouro' ? 1 : 2;
      if (da !== db) return da - db;
      return (Date.parse(a.criadoEm) || 0) - (Date.parse(b.criadoEm) || 0);
    });

  const listarTodosServicosSincronizados = async (): Promise<ServicoAutonomo[]> => {
    const locais = obterListaServicosLocal();
    if (!supabaseAtivo()) return locais;
    const remotosRows = await listarServicosSupabase();
    if (!Array.isArray(remotosRows)) return locais;
    const locaisMap = new Map(locais.map((l) => [l.id, l]));
    const mapaCodigos = obterMapaCodigosIndicacaoCache();
    const remotos = remotosRows.map((row) => {
      const conv = converterRowParaServico(row);
      const loc = locaisMap.get(conv.id);
      return {
        ...conv,
        indicadoPor: conv.indicadoPor || loc?.indicadoPor,
        representanteCodigo: conv.representanteCodigo || loc?.representanteCodigo,
        codigoIndicacao:
          conv.codigoIndicacao || loc?.codigoIndicacao || mapaCodigos[`srv:${conv.id}`],
      };
    });
    (dbCache as unknown as { servicos?: ServicoAutonomo[] }).servicos = remotos;
    return remotos;
  };

  const listarServicosAprovadosPublico = async (): Promise<ServicoAutonomo[]> => {
    if (!supabaseAtivo()) return [];
    const remotosRows = await listarServicosSupabase();
    if (!remotosRows) return [];
    return ordenarServicos(
      remotosRows
        .map(converterRowParaServico)
        .filter((s) => s.statusAprovacao === 'aprovado' && !s.pausado)
    ).map(sanitizarServicoPublico);
  };

  const INTERVALO_VISITA_COMERCIO_HORA_MS = 60 * 60 * 1000;

  const dataIndaiatubaDeIso = (iso?: string): string => {
    if (!iso) return '';
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return '';
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  interface VisualizacaoComercioSemanaEntry {
    pagina: number;
    anuncios: number;
    videos?: number;
    cupons?: number;
    achados?: number;
    viewersPagina?: string[];
    visitasPorChaveEmMs?: Record<string, number>;
  }

  interface HistoricoSemanaComercioResumo {
    semanaInicio: string;
    encerradoEm: string;
    porComercio: Record<
      string,
      {
        nome?: string;
        pagina: number;
        anuncios: number;
        videos: number;
        cupons: number;
        achados: number;
        total: number;
      }
    >;
    topEmpresas: TopEmpresaSemanaItem[];
  }

  interface EstadoVisualizacoesSemanaisComercios {
    semanaInicio: string;
    porComercio: Record<string, VisualizacaoComercioSemanaEntry>;
    historico?: HistoricoSemanaComercioResumo[];
  }

  const garantirSemanaAtualComercios = (): {
    estado: EstadoVisualizacoesSemanaisComercios;
    alterou: boolean;
  } => {
    const semanaAtual = obterSemanaAtualIndaiatuba();
    const reg = dbCache as PortalData & {
      visualizacoesSemanaisComercios?: EstadoVisualizacoesSemanaisComercios;
    };
    const prev = reg.visualizacoesSemanaisComercios;

    if (!prev || typeof prev !== 'object' || !prev.porComercio) {
      reg.visualizacoesSemanaisComercios = {
        semanaInicio: semanaAtual,
        porComercio: {},
        historico: Array.isArray(prev?.historico) ? prev.historico : [],
      };
      return { estado: reg.visualizacoesSemanaisComercios, alterou: true };
    }

    if (prev.semanaInicio !== semanaAtual) {
      const historicoAtual = Array.isArray(prev.historico) ? [...prev.historico] : [];
      const porComercioPrev = prev.porComercio || {};
      const porComercioHist: HistoricoSemanaComercioResumo['porComercio'] = {};
      const rankingSemanaAnterior: TopEmpresaSemanaItem[] = [];

      for (const [cid, entry] of Object.entries(porComercioPrev)) {
        const pagina = Math.max(0, Number(entry?.pagina || 0));
        const anuncios = Math.max(0, Number(entry?.anuncios || 0));
        const videos = Math.max(0, Number(entry?.videos || 0));
        const cupons = Math.max(0, Number(entry?.cupons || 0));
        const achados = Math.max(0, Number(entry?.achados || 0));
        const total = pagina + anuncios + videos + cupons + achados;
        if (total <= 0) continue;
        const comLocal = dbCache.comercios.find((c) => c.id === cid);
        porComercioHist[cid] = {
          ...(comLocal?.nome ? { nome: corrigirMarcaIndaiaNews(comLocal.nome) } : {}),
          pagina,
          anuncios,
          videos,
          cupons,
          achados,
          total,
        };
        rankingSemanaAnterior.push({
          posicao: 0,
          comercioId: cid,
          nome: corrigirMarcaIndaiaNews(comLocal?.nome || cid),
          categoria: comLocal?.categoria || 'Comércios',
          bairro: comLocal?.bairro || 'Indaiatuba',
          foto: comLocal?.foto || '',
          plano: comLocal?.planoDestaque === 'rubi' ? 'rubi' : 'ouro',
          viewsPagina: pagina,
          viewsAnuncios: anuncios + videos + cupons + achados,
          viewsVideos: videos,
          viewsCupons: cupons,
          viewsAchados: achados,
          totalViews: total,
        });
      }

      if (prev.semanaInicio && Object.keys(porComercioHist).length > 0) {
        rankingSemanaAnterior.sort((a, b) => b.totalViews - a.totalViews);
        const novoRegistroHistorico: HistoricoSemanaComercioResumo = {
          semanaInicio: prev.semanaInicio,
          encerradoEm: new Date().toISOString(),
          porComercio: porComercioHist,
          topEmpresas: rankingSemanaAnterior
            .slice(0, 5)
            .map((item, idx) => ({ ...item, posicao: idx + 1 })),
        };
        const filtrado = historicoAtual.filter(
          (h) => h.semanaInicio !== prev.semanaInicio
        );
        historicoAtual.length = 0;
        historicoAtual.push(novoRegistroHistorico, ...filtrado);
      }

      reg.visualizacoesSemanaisComercios = {
        semanaInicio: semanaAtual,
        porComercio: {},
        historico: historicoAtual.slice(0, 52),
      };
      return { estado: reg.visualizacoesSemanaisComercios, alterou: true };
    }

    if (!Array.isArray(prev.historico)) {
      prev.historico = [];
      return { estado: prev, alterou: true };
    }

    return { estado: prev, alterou: false };
  };

  const registrarVisitaComercioSemana = (params: {
    comercioId: string;
    origem: OrigemVisualizacaoComercio;
    chavesViewer: string[];
    agoraMs?: number;
  }): { contou: boolean; alterouSemana: boolean; totalEntry: number } => {
    const cid = String(params.comercioId || '').trim();
    if (!cid) return { contou: false, alterouSemana: false, totalEntry: 0 };
    const agoraMs = params.agoraMs ?? Date.now();
    const { estado, alterou: alterouSemana } = garantirSemanaAtualComercios();

    const raw = estado.porComercio[cid];
    const atual: VisualizacaoComercioSemanaEntry = {
      pagina: Math.max(0, Number(raw?.pagina || 0)),
      anuncios: Math.max(0, Number(raw?.anuncios || 0)),
      videos: Math.max(0, Number(raw?.videos || 0)),
      cupons: Math.max(0, Number(raw?.cupons || 0)),
      achados: Math.max(0, Number(raw?.achados || 0)),
      visitasPorChaveEmMs: { ...(raw?.visitasPorChaveEmMs || {}) },
    };

    const visitas = atual.visitasPorChaveEmMs || {};
    // Remove timestamps expirados (> 2h) para manter o banco enxuto
    for (const [chave, ts] of Object.entries(visitas)) {
      if (!Number.isFinite(ts) || agoraMs - ts > INTERVALO_VISITA_COMERCIO_HORA_MS * 2) {
        delete visitas[chave];
      }
    }

    let ultimoTsRecente = 0;
    for (const chave of params.chavesViewer) {
      const ts = Number(visitas[chave] || 0);
      if (ts > 0 && agoraMs - ts < INTERVALO_VISITA_COMERCIO_HORA_MS && ts > ultimoTsRecente) {
        ultimoTsRecente = ts;
      }
    }

    if (ultimoTsRecente > 0) {
      for (const chave of params.chavesViewer) {
        if (!visitas[chave]) visitas[chave] = ultimoTsRecente;
      }
      atual.visitasPorChaveEmMs = visitas;
      estado.porComercio[cid] = atual;
      return {
        contou: false,
        alterouSemana,
        totalEntry:
          atual.pagina +
          atual.anuncios +
          (atual.videos || 0) +
          (atual.cupons || 0) +
          (atual.achados || 0),
      };
    }

    if (params.origem === 'pagina') {
      atual.pagina += 1;
    } else if (params.origem === 'video') {
      atual.videos = (atual.videos || 0) + 1;
    } else if (params.origem === 'cupom') {
      atual.cupons = (atual.cupons || 0) + 1;
    } else if (params.origem === 'achado') {
      atual.achados = (atual.achados || 0) + 1;
    } else {
      atual.anuncios += 1;
    }

    for (const chave of params.chavesViewer) {
      visitas[chave] = agoraMs;
    }
    atual.visitasPorChaveEmMs = visitas;
    estado.porComercio[cid] = atual;

    return {
      contou: true,
      alterouSemana: true,
      totalEntry:
        atual.pagina +
        atual.anuncios +
        (atual.videos || 0) +
        (atual.cupons || 0) +
        (atual.achados || 0),
    };
  };

  const resolverDonoComercioParaPublicacao = (
    pub: Publicacao,
    comerciosLista: Comercio[]
  ): Comercio | undefined => {
    if (pub.comercioId) {
      const porComId = comerciosLista.find((c) => c.id === pub.comercioId);
      if (porComId) return porComId;
    }
    if (pub.usuarioId) {
      const porUsrId = comerciosLista.find((c) => c.id === pub.usuarioId);
      if (porUsrId) return porUsrId;
    }
    const digPub = normalizarDigitsWhatsapp(pub.whatsapp);
    if (digPub.length >= 8) {
      const porWhats = comerciosLista.find(
        (c) => normalizarDigitsWhatsapp(c.whatsapp) === digPub
      );
      if (porWhats) return porWhats;
    }
    const autorNorm = corrigirMarcaIndaiaNews(pub.autorNome || '')
      .trim()
      .toLowerCase();
    if (autorNorm) {
      const porNome = comerciosLista.find(
        (c) => corrigirMarcaIndaiaNews(c.nome || '').trim().toLowerCase() === autorNorm
      );
      if (porNome) return porNome;
    }
    return undefined;
  };

  const obterMapaPlanosConfirmadosComercios = (
    comerciosAprovados: Comercio[],
    pedidosTodos: PedidoPlano[]
  ): Map<string, 'ouro' | 'rubi'> => {
    const mapa = new Map<string, 'ouro' | 'rubi'>();
    const agoraMs = Date.now();
    for (const c of comerciosAprovados) {
      if (c.statusAprovacao !== 'aprovado') continue;
      if (ehNomeIndaNews(c.nome)) {
        mapa.set(c.id, 'rubi');
        continue;
      }
      const pedidosDaEmpresa = pedidosTodos.filter(
        (p) => p.comercioId === c.id || p.usuarioId === c.id
      );
      const ativos = pedidosDaEmpresa.filter((p) => {
        if (normalizarStatusPedidoPlano(p.status) !== 'ativo') return false;
        if (p.vencimentoEm) {
          const vencMs = Date.parse(p.vencimentoEm);
          if (Number.isFinite(vencMs) && vencMs <= agoraMs) return false;
        }
        return true;
      });
      if (ativos.length > 0) {
        const temRubi = ativos.some(
          (p) => ehTextoPlanoRubi(p.planoTipo) || ehTextoPlanoRubi(p.plano)
        );
        mapa.set(c.id, temRubi ? 'rubi' : 'ouro');
        continue;
      }
      const temPedidoPendenteOuRecusado = pedidosDaEmpresa.length > 0;
      if (
        !temPedidoPendenteOuRecusado &&
        (c.planoDestaque === 'rubi' || c.planoDestaque === 'ouro')
      ) {
        mapa.set(c.id, c.planoDestaque);
      }
    }
    return mapa;
  };

  const obterTopEmpresasSemana = (
    comerciosPortal: Comercio[],
    planosConfirmados: Map<string, 'ouro' | 'rubi'>
  ): TopEmpresaSemanaItem[] => {
    const { estado, alterou } = garantirSemanaAtualComercios();
    if (alterou) {
      saveDb(dbCache);
    }

    const pubsSemanaPorComercio = new Map<string, { anuncios: number; videos: number }>();
    for (const pub of dbCache.publicacoes || []) {
      const viewsPub = Math.max(0, Number(pub?.visualizacoes || 0));
      if (viewsPub <= 0) continue;
      const dataPub = dataIndaiatubaDeIsoEstrita(pub.criadoEm);
      if (!dataPub || dataPub < estado.semanaInicio) continue;
      const donoComercio = resolverDonoComercioParaPublicacao(pub, comerciosPortal);
      if (!donoComercio) continue;
      const atualMap = pubsSemanaPorComercio.get(donoComercio.id) || {
        anuncios: 0,
        videos: 0,
      };
      if (pub.tipo === 'video' || pub.midiaTipo === 'video') {
        atualMap.videos += viewsPub;
      } else {
        atualMap.anuncios += viewsPub;
      }
      pubsSemanaPorComercio.set(donoComercio.id, atualMap);
    }

    const lista: TopEmpresaSemanaItem[] = [];
    for (const c of comerciosPortal) {
      const plano = planosConfirmados.get(c.id);
      if (!plano) continue;
      const entry = estado.porComercio[c.id];
      const pubsEstaSemana = pubsSemanaPorComercio.get(c.id);
      const viewsPagina = Math.max(0, Number(entry?.pagina || 0));
      const viewsAnunciosTracked = Math.max(0, Number(entry?.anuncios || 0));
      const viewsVideosTracked = Math.max(0, Number(entry?.videos || 0));
      const viewsAnunciosBase = Math.max(
        viewsAnunciosTracked,
        pubsEstaSemana?.anuncios || 0
      );
      const viewsVideos = Math.max(
        viewsVideosTracked,
        pubsEstaSemana?.videos || 0
      );
      const viewsCupons = Math.max(0, Number(entry?.cupons || 0));
      const viewsAchados = Math.max(0, Number(entry?.achados || 0));
      const viewsAnunciosTotal =
        viewsAnunciosBase + viewsVideos + viewsCupons + viewsAchados;
      const totalViews = viewsPagina + viewsAnunciosTotal;
      if (totalViews <= 0) continue;
      lista.push({
        posicao: 0,
        comercioId: c.id,
        nome: corrigirMarcaIndaiaNews(c.nome),
        categoria: c.categoria,
        bairro: c.bairro || 'Indaiatuba',
        foto: c.foto || '',
        plano,
        viewsPagina,
        viewsAnuncios: viewsAnunciosTotal,
        viewsVideos,
        viewsCupons,
        viewsAchados,
        totalViews,
      });
    }
    lista.sort((a, b) => {
      if (b.totalViews !== a.totalViews) return b.totalViews - a.totalViews;
      if (a.plano !== b.plano) return a.plano === 'rubi' ? -1 : 1;
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
    return lista.slice(0, 5).map((item, idx) => ({ ...item, posicao: idx + 1 }));
  };

  const sincronizarCuponsEAchadosComSupabase = async () => {
    if (!supabaseAtivo()) return;
    try {
      const [remoteCupons, remoteAchados] = await Promise.all([
        listarCuponsSupabase(),
        listarAchadosSupabase(),
      ]);
      if (Array.isArray(remoteCupons)) {
        dbCache.cupons = remoteCupons.map((c) => {
          const cod = c.codigo.toUpperCase();
          return (cod === 'RACE20' || cod === 'INDAIA20') && !c.linkUrl
            ? { ...c, linkUrl: 'https://www.raceindaiatuba.com.br' }
            : c;
        });
      }
      const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
      if (Array.isArray(remoteAchados)) {
        reg.achados = remoteAchados.map((a) =>
          /race|corrida/i.test(a.titulo) && !a.linkUrl
            ? { ...a, linkUrl: 'https://www.raceindaiatuba.com.br' }
            : a
        );
      }
    } catch {
      // mantém estado em memória apenas se houver falha de rede
    }
  };

  const obterCuponsAtivosPublico = (
    comerciosAprovados: Comercio[],
    planosConfirmados?: Map<string, 'ouro' | 'rubi'>
  ): CupomEmpresa[] => {
    const hoje = dataHojeIndaiatuba();
    const mapaComercios = new Map(comerciosAprovados.map((c) => [c.id, c]));
    const lista = Array.isArray(dbCache.cupons) ? dbCache.cupons : [];
    return lista
      .filter((cupom) => {
        if (!cupom?.id || !cupom.comercioId) return false;
        if (!cupom.desconto?.trim() || !cupom.codigo?.trim() || !cupom.validade?.trim()) {
          return false;
        }
        const valNorm = normalizarDataValidade(cupom.validade);
        if (!valNorm || valNorm < hoje) return false;
        const st = (cupom.statusAprovacao || 'aprovado').toLowerCase();
        if (cupom.pausado || st !== 'aprovado') {
          return false;
        }
        if (!mapaComercios.has(cupom.comercioId)) return false;
        if (planosConfirmados && !planosConfirmados.has(cupom.comercioId)) return false;
        return true;
      })
      .map((cupom) => {
        const com = mapaComercios.get(cupom.comercioId)!;
        const plano = planosConfirmados?.get(cupom.comercioId) || cupom.planoComercio;
        return {
          ...cupom,
          validade: normalizarDataValidade(cupom.validade),
          planoComercio: plano,
          statusAprovacao: 'aprovado' as const,
          titulo: corrigirMarcaIndaiaNews(cupom.titulo),
          desconto: corrigirMarcaIndaiaNews(cupom.desconto),
          ...(cupom.regras ? { regras: corrigirMarcaIndaiaNews(cupom.regras) } : {}),
          comercioNome: corrigirMarcaIndaiaNews(com.nome || cupom.comercioNome),
          comercioFoto: com.foto || cupom.comercioFoto,
          comercioCategoria: com.categoria || cupom.comercioCategoria,
          comercioWhatsapp: com.whatsapp || cupom.comercioWhatsapp,
          comercioBairro: com.bairro || cupom.comercioBairro,
        };
      })
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
  };

  const obterCupomDoDiaDestaque = (
    cuponsAtivos: CupomEmpresa[]
  ): CupomDoDiaDestaque | null => {
    if (cuponsAtivos.length === 0) return null;
    const rubiPool = cuponsAtivos.filter((c) => c.planoComercio === 'rubi');
    const poolBase = rubiPool.length > 0 ? rubiPool : cuponsAtivos;
    const poolOrdenado = [...poolBase].sort(
      (a, b) =>
        (Date.parse(a.criadoEm || '') || 0) - (Date.parse(b.criadoEm || '') || 0) ||
        a.id.localeCompare(b.id)
    );
    const indice = diaEpochIndaiatuba() % poolOrdenado.length;
    const escolhido = poolOrdenado[indice];
    if (!escolhido) return null;
    return {
      ...escolhido,
      planoComercio: escolhido.planoComercio === 'rubi' ? 'rubi' : 'ouro',
      dataReferencia: dataHojeIndaiatuba(),
    };
  };

  const obterAchadosAtivosPublico = (
    comerciosAprovados: Comercio[],
    planosConfirmados: Map<string, 'ouro' | 'rubi'>
  ): AchadoIndaiatuba[] => {
    const hoje = dataHojeIndaiatuba();
    const mapaComercios = new Map(comerciosAprovados.map((c) => [c.id, c]));
    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const lista = Array.isArray(reg.achados) ? reg.achados : [];
    return lista
      .filter((ach) => {
        if (!ach?.id || !ach.comercioId || !ach.titulo?.trim() || !ach.foto?.trim()) return false;
        if (!Number.isFinite(ach.precoAntigo) || !Number.isFinite(ach.precoNovo)) return false;
        if (ach.precoNovo <= 0 || ach.precoAntigo <= ach.precoNovo) return false;
        const valNorm = normalizarDataValidade(ach.validade);
        if (!valNorm || valNorm < hoje) return false;
        const st = (ach.statusAprovacao || 'aprovado').toLowerCase();
        if (st !== 'aprovado') return false;
        if (!mapaComercios.has(ach.comercioId)) return false;
        if (!planosConfirmados.has(ach.comercioId)) return false;
        return true;
      })
      .map((ach) => {
        const com = mapaComercios.get(ach.comercioId)!;
        const plano = planosConfirmados.get(ach.comercioId) || ach.planoComercio || 'ouro';
        return {
          ...ach,
          validade: normalizarDataValidade(ach.validade),
          planoComercio: plano,
          titulo: corrigirMarcaIndaiaNews(ach.titulo),
          comercioNome: corrigirMarcaIndaiaNews(com.nome || ach.comercioNome),
          comercioFoto: com.foto || ach.comercioFoto,
          comercioBairro: com.bairro || ach.comercioBairro,
          comercioCategoria: com.categoria || ach.comercioCategoria,
          comercioWhatsapp: com.whatsapp || ach.comercioWhatsapp,
        };
      })
      .sort((a, b) => {
        if (a.planoComercio !== b.planoComercio) {
          return a.planoComercio === 'rubi' ? -1 : 1;
        }
        return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
      });
  };

  const REGEX_EVENTO_ACIDENTE_CRIME =
    /\b(acidente|colisao|colis[aã]o|batida|atropelamento|capotamento|morto|morte|morreu|obito|[oó]bito|ferido|vitima|v[ií]tima|baleado|homicidio|homic[ií]dio|assassinato|roubo|furto|assalto|prisao|pris[aã]o|preso|policia|pol[ií]cia|gcm|bombeiro|ocorrencia|ocorr[eê]ncia|delegacia|incendio|inc[eê]ndio|tragedia|trag[eé]dia|crime)\b/i;

  const REGEX_CIDADE_REGIAO_EVENTO =
    /\b(indaiatuba|salto|itu|elias fausto|monte mor|campinas)\b/i;

  const obterEventosFuturosPublico = (): EventoPortal[] => {
    const hoje = dataHojeIndaiatuba();
    const lista = Array.isArray(dbCache.eventos) ? dbCache.eventos : [];
    return lista
      .filter((ev) => {
        if (!ev?.id || !ev.titulo?.trim() || !ev.data?.trim() || !ev.hora?.trim() || !ev.local?.trim()) {
          return false;
        }
        if (ev.data < hoje) return false;
        if (!REGEX_CIDADE_REGIAO_EVENTO.test(`${ev.cidade || ''} ${ev.local || ''}`)) return false;
        if (REGEX_EVENTO_ACIDENTE_CRIME.test(`${ev.titulo} ${ev.descricao || ''}`)) return false;
        return true;
      })
      .map((ev) => ({
        ...ev,
        titulo: corrigirMarcaIndaiaNews(ev.titulo),
        descricao: corrigirMarcaIndaiaNews(ev.descricao || ''),
        ...(ev.fonteNome ? { fonteNome: corrigirMarcaIndaiaNews(ev.fonteNome) } : {}),
      }))
      .sort((a, b) => a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora));
  };

  // ===== ESPECIALISTAS (PLANO ESPECIALISTA) =====
  const AREAS_ESPECIALISTA_VALIDAS = new Set<string>(AREAS_ESPECIALISTA);

  const criarTokenEspecialista = (especialistaId: string): string => {
    const agora = Date.now();
    const exp = agora + 90 * 24 * 60 * 60 * 1000;
    const payload = Buffer.from(
      JSON.stringify({
        role: 'especialista',
        eid: especialistaId,
        iat: agora,
        exp,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  };

  const extrairIdEspecialistaToken = (req: express.Request): string | null => {
    const rawHeader =
      typeof req.headers['x-especialista-token'] === 'string'
        ? req.headers['x-especialista-token'].trim()
        : '';
    if (!rawHeader) return null;
    const partes = rawHeader.split('.');
    if (partes.length !== 2) return null;
    const [payload, sig] = partes;
    if (!payload || !sig) return null;
    const esperado = crypto
      .createHmac('sha256', USER_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const bufSig = Buffer.from(sig);
    const bufEsp = Buffer.from(esperado);
    if (bufSig.length !== bufEsp.length || !crypto.timingSafeEqual(bufSig, bufEsp)) {
      return null;
    }
    try {
      const dados = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        role?: string;
        eid?: string;
        exp?: number;
      };
      if (dados.role !== 'especialista' || !dados.eid) return null;
      if (typeof dados.exp === 'number' && dados.exp < Date.now()) return null;
      return String(dados.eid).trim();
    } catch {
      return null;
    }
  };

  const validarCodigosIndicacaoERep = async (params: {
    codigoIndicadorRaw?: unknown;
    representanteCodigoRaw?: unknown;
    autoCodigoProibido?: string;
  }): Promise<
    | {
        ok: true;
        codigoIndicador?: string;
        indicadorId?: string;
        representanteCodigo?: string;
      }
    | { ok: false; erro: string; campo: 'codigoIndicador' | 'representanteCodigo' }
  > => {
    const refLimpaRaw =
      typeof params.codigoIndicadorRaw === 'string'
        ? params.codigoIndicadorRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30)
        : '';
    const repLimpa =
      typeof params.representanteCodigoRaw === 'string'
        ? params.representanteCodigoRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30)
        : '';

    let codigoIndicadorFinal: string | undefined;
    let indicadorIdFinal: string | undefined;
    if (refLimpaRaw) {
      if (!/^[A-Z0-9_-]{4,30}$/.test(refLimpaRaw)) {
        return { ok: false, erro: 'Código não encontrado', campo: 'codigoIndicador' };
      }
      await garantirCodigosIndicacaoExistentes();
      const refLimpa = resolverCodigoIndicacaoCanonico(refLimpaRaw);
      const autoProibidoCanon = params.autoCodigoProibido
        ? resolverCodigoIndicacaoCanonico(params.autoCodigoProibido)
        : '';
      if (autoProibidoCanon && refLimpa === autoProibidoCanon) {
        return { ok: false, erro: 'Código não encontrado', campo: 'codigoIndicador' };
      }
      const listaMon = obterListaMonetizadores();
      const listaCom = obterListaComerciosAuth();
      const listaSrvLocal = obterListaServicosLocal();
      const listaRepLocal = obterRepresentantesLocal();
      const regEspVal = dbCache as unknown as { especialistas?: EspecialistaSupabaseRecord[] };
      const listaEspLocal = Array.isArray(regEspVal.especialistas) ? regEspVal.especialistas : [];
      const mapaCodigos = obterMapaCodigosIndicacaoCache();

      const indicadorSupa = supabaseAtivo()
        ? await buscarUsuarioPorCodigoIndicacaoSupabase(refLimpa)
        : null;
      const indicadorLocal =
        listaMon.find((m) => resolverCodigoIndicacaoCanonico(m.codigoIndicacao) === refLimpa) ||
        listaCom.find((c) => resolverCodigoIndicacaoCanonico(c.codigoIndicacao) === refLimpa) ||
        dbCache.comercios.find((c) => resolverCodigoIndicacaoCanonico(c.codigoIndicacao) === refLimpa);

      const servicoLocal = listaSrvLocal.find(
        (s) =>
          resolverCodigoIndicacaoCanonico(s.codigoIndicacao) === refLimpa ||
          resolverCodigoIndicacaoCanonico(mapaCodigos[`srv:${s.id}`]) === refLimpa
      );
      const repLocalInd = listaRepLocal.find(
        (r) =>
          resolverCodigoIndicacaoCanonico(r.codigoIndicacao) === refLimpa ||
          resolverCodigoIndicacaoCanonico(mapaCodigos[`rep:${r.id}`]) === refLimpa
      );
      const espLocalInd = listaEspLocal.find(
        (e) =>
          resolverCodigoIndicacaoCanonico(e.codigoIndicacao) === refLimpa ||
          resolverCodigoIndicacaoCanonico(mapaCodigos[`esp:${e.id}`]) === refLimpa
      );

      let servicoSupaRow: ServicoSupabaseRow | null = null;
      let repSupaRow: RepresentanteSupabaseRow | null = null;
      let espSupaRow: EspecialistaSupabaseRecord | null = null;
      if (
        !indicadorSupa &&
        !indicadorLocal &&
        !servicoLocal &&
        !repLocalInd &&
        !espLocalInd &&
        supabaseAtivo()
      ) {
        const [srvsSupa, repsSupa, espsSupa] = await Promise.all([
          listarServicosSupabase().catch(() => null),
          listarRepresentantesSupabase().catch(() => null),
          listarEspecialistasSupabase().catch(() => null),
        ]);
        servicoSupaRow =
          (srvsSupa || []).find(
            (s) =>
              resolverCodigoIndicacaoCanonico(s.codigo_indicacao) === refLimpa ||
              resolverCodigoIndicacaoCanonico(mapaCodigos[`srv:${s.id}`]) === refLimpa
          ) || null;
        repSupaRow =
          (repsSupa || []).find(
            (r) =>
              resolverCodigoIndicacaoCanonico(r.codigo_indicacao) === refLimpa ||
              (r.id ? resolverCodigoIndicacaoCanonico(mapaCodigos[`rep:${r.id}`]) === refLimpa : false)
          ) || null;
        espSupaRow =
          (espsSupa || []).find(
            (e) =>
              resolverCodigoIndicacaoCanonico(e.codigoIndicacao) === refLimpa ||
              resolverCodigoIndicacaoCanonico(mapaCodigos[`esp:${e.id}`]) === refLimpa
          ) || null;
      }

      if (
        !indicadorSupa &&
        !indicadorLocal &&
        !servicoLocal &&
        !repLocalInd &&
        !espLocalInd &&
        !servicoSupaRow &&
        !repSupaRow &&
        !espSupaRow
      ) {
        const entradaCache = Object.entries(mapaCodigos).find(
          ([, v]) => resolverCodigoIndicacaoCanonico(v) === refLimpa
        );
        if (entradaCache) {
          codigoIndicadorFinal = refLimpa;
          indicadorIdFinal = entradaCache[0].replace(/^(usr|srv|rep|esp):/, '');
        }
      }

      codigoIndicadorFinal =
        codigoIndicadorFinal ||
        resolverCodigoIndicacaoCanonico(indicadorSupa?.codigo_indicacao) ||
        resolverCodigoIndicacaoCanonico(indicadorLocal?.codigoIndicacao) ||
        resolverCodigoIndicacaoCanonico(servicoLocal?.codigoIndicacao) ||
        (servicoSupaRow
          ? resolverCodigoIndicacaoCanonico(mapaCodigos[`srv:${servicoSupaRow.id}`] || servicoSupaRow.codigo_indicacao)
          : undefined) ||
        resolverCodigoIndicacaoCanonico(repLocalInd?.codigoIndicacao) ||
        (repSupaRow?.id
          ? resolverCodigoIndicacaoCanonico(mapaCodigos[`rep:${repSupaRow.id}`] || repSupaRow.codigo_indicacao)
          : undefined) ||
        resolverCodigoIndicacaoCanonico(espLocalInd?.codigoIndicacao) ||
        (espSupaRow
          ? resolverCodigoIndicacaoCanonico(mapaCodigos[`esp:${espSupaRow.id}`] || espSupaRow.codigoIndicacao)
          : undefined);
      indicadorIdFinal =
        indicadorIdFinal ||
        indicadorSupa?.id ||
        indicadorLocal?.id ||
        servicoLocal?.usuarioId ||
        servicoLocal?.id ||
        servicoSupaRow?.usuario_id ||
        servicoSupaRow?.id ||
        repLocalInd?.usuarioId ||
        repLocalInd?.id ||
        repSupaRow?.usuario_id ||
        repSupaRow?.id ||
        espLocalInd?.id ||
        espSupaRow?.id ||
        undefined;
      if (!codigoIndicadorFinal || !indicadorIdFinal) {
        return { ok: false, erro: 'Código não encontrado', campo: 'codigoIndicador' };
      }
    }

    let representanteCodigoFinal: string | undefined;
    if (repLimpa) {
      if (!/^[A-Z0-9_-]{4,30}$/.test(repLimpa) || !repLimpa.startsWith('REP-')) {
        return { ok: false, erro: 'Código não encontrado', campo: 'representanteCodigo' };
      }
      let statusRep: string | undefined;
      let codigoEncontrado: string | undefined;
      const repsLocais = Array.isArray(
        (dbCache as unknown as { representantes?: RepresentantePerfil[] }).representantes
      )
        ? ((dbCache as unknown as { representantes?: RepresentantePerfil[] })
            .representantes as RepresentantePerfil[])
        : [];
      const repLocal = repsLocais.find((r) => (r.codigo || '').toUpperCase() === repLimpa);
      if (supabaseAtivo()) {
        const rowSupa = await buscarRepresentanteFlexivelSupabase({ codigo: repLimpa });
        if (rowSupa) {
          codigoEncontrado = String(rowSupa.codigo || repLimpa).trim().toUpperCase();
          statusRep = String(
            rowSupa.status_aprovacao || rowSupa.status || (rowSupa.aprovado ? 'aprovado' : 'pendente')
          )
            .trim()
            .toLowerCase();
        } else {
          const resLista = await listarRepresentantesSupabaseResultado();
          if (Array.isArray(resLista.rows)) {
            const achado = resLista.rows.find(
              (r) => String(r.codigo || '').trim().toUpperCase() === repLimpa
            );
            if (achado) {
              codigoEncontrado = String(achado.codigo || repLimpa).trim().toUpperCase();
              statusRep = String(
                achado.status_aprovacao ||
                  achado.status ||
                  (achado.aprovado ? 'aprovado' : 'pendente')
              )
                .trim()
                .toLowerCase();
            }
          }
        }
      }
      if (!codigoEncontrado && repLocal) {
        codigoEncontrado = repLocal.codigo.toUpperCase();
        statusRep = repLocal.statusAprovacao;
      }
      if (!codigoEncontrado) {
        return { ok: false, erro: 'Código não encontrado', campo: 'representanteCodigo' };
      }
      if (statusRep !== 'aprovado') {
        return {
          ok: false,
          erro: 'Representante com cadastro pendente de aprovação do ADM.',
          campo: 'representanteCodigo',
        };
      }
      representanteCodigoFinal = codigoEncontrado;
    }

    return {
      ok: true,
      codigoIndicador: codigoIndicadorFinal,
      indicadorId: indicadorIdFinal,
      representanteCodigo: representanteCodigoFinal,
    };
  };

  const sanitizarEspecialista = (
    esp: EspecialistaSupabaseRecord
  ): EspecialistaPerfil => {
    const { senhaHash: _omitido, ...limpo } = esp;
    return limpo;
  };

  const normalizarWhatsappDigitos = (valor: string): string =>
    String(valor || '').replace(/\D/g, '');

  const obterListaEspecialistasDbCache = (): EspecialistaSupabaseRecord[] => {
    const reg = dbCache as unknown as { especialistas?: EspecialistaSupabaseRecord[] };
    if (!Array.isArray(reg.especialistas)) {
      reg.especialistas = [];
    }
    return reg.especialistas;
  };

  const listarTodosEspecialistas = async (): Promise<EspecialistaSupabaseRecord[]> => {
    if (supabaseAtivo()) {
      const lista = await listarEspecialistasSupabase();
      if (Array.isArray(lista)) {
        return lista;
      }
    }
    return [...obterListaEspecialistasDbCache()];
  };

  const buscarEspecialistaPorId = async (
    id: string
  ): Promise<EspecialistaSupabaseRecord | null> => {
    if (!id) return null;
    if (supabaseAtivo()) {
      const row = await buscarEspecialistaPorIdSupabase(id);
      if (row) return row;
    }
    return obterListaEspecialistasDbCache().find((e) => e.id === id) || null;
  };

  const persistirEspecialista = async (
    esp: EspecialistaSupabaseRecord
  ): Promise<{ ok: boolean; erro?: string }> => {
    if (supabaseAtivo()) {
      const resSupa = await salvarEspecialistaSupabase(esp);
      if (!resSupa.ok) {
        return { ok: false, erro: resSupa.erro || 'Erro ao salvar especialista no Supabase.' };
      }
    }
    const lista = obterListaEspecialistasDbCache();
    const idx = lista.findIndex((item) => item.id === esp.id);
    if (idx >= 0) {
      lista[idx] = esp;
    } else {
      lista.unshift(esp);
    }
    saveDb(dbCache);
    return { ok: true };
  };

  const listarEspecialistasAprovadosPublico = async (): Promise<EspecialistaPerfil[]> => {
    const todos = await listarTodosEspecialistas();
    return todos
      .filter((e) => e.statusAprovacao === 'aprovado' && e.pagamentoConfirmado === true)
      .map((e) => ({
        ...sanitizarEspecialista(e),
        email: '',
      }))
      .sort(
        (a, b) =>
          (Date.parse(b.aprovadoEm || b.criadoEm) || 0) -
          (Date.parse(a.aprovadoEm || a.criadoEm) || 0)
      );
  };

  app.get('/api/especialistas', async (_req, res) => {
    try {
      const especialistas = await listarEspecialistasAprovadosPublico();
      return res.json({ especialistas });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao listar especialistas.',
      });
    }
  });

  app.post('/api/especialistas/cadastrar', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const nome = String(body.nome || '').trim();
      const areaRaw = String(body.area || '').trim();
      const whatsapp = String(body.whatsapp || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const foto = String(body.foto || '').trim();
      const descricao = String(body.descricao || '').trim();
      const senha = String(body.senha || '');
      const confirmarSenha =
        body.confirmarSenha !== undefined ? String(body.confirmarSenha || '') : senha;
      const fotosTrabalhosRaw = Array.isArray(body.fotosTrabalhos) ? body.fotosTrabalhos : [];
      const fotosTrabalhos = fotosTrabalhosRaw
        .map((item) => String(item || '').trim())
        .filter((url) => url.startsWith('data:image/') || /^https?:\/\//i.test(url))
        .slice(0, 6);
      const videoApresentacaoUrl = String(body.videoApresentacaoUrl || '').trim();
      const querVideoIa = Boolean(body.querVideoIa);

      if (nome.length < 2) {
        return res.status(400).json({ erro: 'Informe seu nome completo.' });
      }
      if (!AREAS_ESPECIALISTA_VALIDAS.has(areaRaw)) {
        return res.status(400).json({ erro: 'Escolha uma área válida.' });
      }
      const whatsappDigitos = normalizarWhatsappDigitos(whatsapp);
      if (whatsappDigitos.length < 10) {
        return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ erro: 'Informe um e-mail válido.' });
      }
      if (descricao.length < 10) {
        return res
          .status(400)
          .json({ erro: 'Descreva seu trabalho com pelo menos 10 caracteres.' });
      }
      if (senha.length < 6) {
        return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres.' });
      }
      if (senha !== confirmarSenha) {
        return res.status(400).json({ erro: 'As senhas não conferem.' });
      }
      if (foto && !foto.startsWith('data:image/') && !/^https?:\/\//i.test(foto)) {
        return res.status(400).json({ erro: 'Formato de foto inválido.' });
      }
      if (
        videoApresentacaoUrl &&
        !videoApresentacaoUrl.startsWith('data:video/') &&
        !/^https?:\/\//i.test(videoApresentacaoUrl)
      ) {
        return res.status(400).json({ erro: 'Formato de vídeo inválido.' });
      }

      const existentes = await listarTodosEspecialistas();
      const duplicado = existentes.some((item) => {
        const mesmoEmail =
          Boolean(item.email) && item.email.trim().toLowerCase() === email;
        const itemDigitos = normalizarWhatsappDigitos(item.whatsapp);
        const mesmoZap =
          itemDigitos.length >= 10 &&
          (itemDigitos === whatsappDigitos ||
            itemDigitos.slice(-11) === whatsappDigitos.slice(-11));
        return mesmoEmail || mesmoZap;
      });
      if (duplicado) {
        return res.status(409).json({
          erro: 'Este e-mail ou WhatsApp já está cadastrado. Faça login.',
        });
      }

      const codEspExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
        email,
        whatsapp,
      });
      const usadosEsp = codEspExistente ? new Set<string>() : await coletarCodigosIndicacaoUsadosAsync();
      const codigoIndicacaoEsp =
        codEspExistente || gerarCodigoIndicacaoUnico(nome, usadosEsp, 'E');

      const codigosRes = await validarCodigosIndicacaoERep({
        codigoIndicadorRaw: body.codigoIndicador ?? body.indicadoPor,
        representanteCodigoRaw: body.representanteCodigo,
        autoCodigoProibido: codigoIndicacaoEsp,
      });
      if (!codigosRes.ok) {
        return res.status(400).json({ erro: codigosRes.erro, campo: codigosRes.campo });
      }

      const agora = new Date().toISOString();
      const novo: EspecialistaSupabaseRecord = {
        id: `esp-${crypto.randomUUID()}`,
        nome: nome.slice(0, 120),
        area: areaRaw,
        whatsapp: whatsapp.slice(0, 30),
        email: email.slice(0, 160),
        foto: foto || '',
        descricao: descricao.slice(0, 1000),
        fotosTrabalhos: fotosTrabalhos.length > 0 ? fotosTrabalhos : undefined,
        videoApresentacaoUrl: querVideoIa ? undefined : videoApresentacaoUrl || undefined,
        querVideoIa,
        statusAprovacao: 'pendente',
        pagamentoConfirmado: false,
        videoIaCriado: false,
        codigoIndicacao: codigoIndicacaoEsp,
        indicadoPor: codigosRes.codigoIndicador,
        representanteCodigo: codigosRes.representanteCodigo,
        senhaHash: hashSenha(senha),
        criadoEm: agora,
      };
      obterMapaCodigosIndicacaoCache()[`esp:${novo.id}`] = codigoIndicacaoEsp;

      const salvo = await persistirEspecialista(novo);
      if (!salvo.ok) {
        return res.status(500).json({ erro: salvo.erro || 'Não foi possível salvar o cadastro.' });
      }

      const tokenEspecialista = criarTokenEspecialista(novo.id);
      return res.status(201).json({
        especialista: sanitizarEspecialista(novo),
        tokenEspecialista,
        mensagem:
          'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.',
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao cadastrar especialista.',
      });
    }
  });

  app.post('/api/especialistas/login', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const identificadorRaw = String(body.identificador || body.email || '').trim();
      const senha = String(body.senha || '');
      if (!identificadorRaw || !senha) {
        return res.status(400).json({ erro: 'E-mail/WhatsApp ou senha incorretos.' });
      }

      const idEmail = identificadorRaw.toLowerCase();
      const idDigitos = normalizarWhatsappDigitos(identificadorRaw);
      const todos = await listarTodosEspecialistas();
      const encontrado = todos.find((item) => {
        if (item.email && item.email.trim().toLowerCase() === idEmail) return true;
        if (idDigitos.length >= 10) {
          const itemDigitos = normalizarWhatsappDigitos(item.whatsapp);
          return (
            itemDigitos === idDigitos ||
            (itemDigitos.length >= 10 && itemDigitos.slice(-11) === idDigitos.slice(-11))
          );
        }
        return false;
      });

      if (!encontrado || !encontrado.senhaHash || !verificarSenha(senha, encontrado.senhaHash)) {
        return res.status(401).json({ erro: 'E-mail/WhatsApp ou senha incorretos.' });
      }

      const tokenEspecialista = criarTokenEspecialista(encontrado.id);
      return res.json({
        especialista: sanitizarEspecialista(encontrado),
        tokenEspecialista,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao entrar como especialista.',
      });
    }
  });

  app.get('/api/especialistas/meu', async (req, res) => {
    try {
      const eid = extrairIdEspecialistaToken(req);
      if (!eid) {
        return res.status(401).json({ erro: 'Sessão de especialista não encontrada.' });
      }
      const esp = await buscarEspecialistaPorId(eid);
      if (!esp) {
        return res.status(404).json({ erro: 'Cadastro de especialista não encontrado.' });
      }
      return res.json({ especialista: sanitizarEspecialista(esp) });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao consultar especialista.',
      });
    }
  });

  app.put('/api/especialistas/perfil', async (req, res) => {
    try {
      const eid = extrairIdEspecialistaToken(req);
      if (!eid) {
        return res
          .status(403)
          .json({ erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.' });
      }
      const esp = await buscarEspecialistaPorId(eid);
      if (!esp) {
        return res.status(404).json({ erro: 'Cadastro de especialista não encontrado.' });
      }
      if (esp.statusAprovacao !== 'aprovado' || esp.pagamentoConfirmado !== true) {
        return res
          .status(403)
          .json({ erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.' });
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const foto = body.foto !== undefined ? String(body.foto || '').trim() : esp.foto || '';
      const descricao =
        body.descricao !== undefined ? String(body.descricao || '').trim() : esp.descricao;
      const fotosTrabalhos =
        body.fotosTrabalhos !== undefined
          ? (Array.isArray(body.fotosTrabalhos) ? body.fotosTrabalhos : [])
              .map((item) => String(item || '').trim())
              .filter((url) => url.startsWith('data:image/') || /^https?:\/\//i.test(url))
              .slice(0, 6)
          : esp.fotosTrabalhos;
      const querVideoIa =
        body.querVideoIa !== undefined ? Boolean(body.querVideoIa) : Boolean(esp.querVideoIa);
      const videoApresentacaoUrl =
        body.videoApresentacaoUrl !== undefined
          ? String(body.videoApresentacaoUrl || '').trim()
          : esp.videoApresentacaoUrl || '';

      if (descricao.length < 10) {
        return res
          .status(400)
          .json({ erro: 'Descreva seu trabalho com pelo menos 10 caracteres.' });
      }
      if (foto && !foto.startsWith('data:image/') && !/^https?:\/\//i.test(foto)) {
        return res.status(400).json({ erro: 'Formato de foto inválido.' });
      }
      if (
        videoApresentacaoUrl &&
        !videoApresentacaoUrl.startsWith('data:video/') &&
        !/^https?:\/\//i.test(videoApresentacaoUrl)
      ) {
        return res.status(400).json({ erro: 'Formato de vídeo inválido.' });
      }

      const atualizado: EspecialistaSupabaseRecord = {
        ...esp,
        foto,
        descricao: descricao.slice(0, 1000),
        fotosTrabalhos: fotosTrabalhos && fotosTrabalhos.length > 0 ? fotosTrabalhos : undefined,
        querVideoIa,
        videoApresentacaoUrl: querVideoIa ? undefined : videoApresentacaoUrl || undefined,
      };
      const salvo = await persistirEspecialista(atualizado);
      if (!salvo.ok) {
        return res.status(500).json({
          erro: salvo.erro || 'Não foi possível salvar as alterações do perfil.',
        });
      }
      return res.json({ especialista: sanitizarEspecialista(atualizado) });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar perfil.',
      });
    }
  });

  app.post('/api/especialistas/publicar', async (req, res) => {
    try {
      const eid = extrairIdEspecialistaToken(req);
      if (!eid) {
        return res.status(403).json({
          erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.',
        });
      }
      const esp = await buscarEspecialistaPorId(eid);
      if (!esp) {
        return res.status(404).json({ erro: 'Cadastro de especialista não encontrado.' });
      }
      if (esp.statusAprovacao !== 'aprovado' || esp.pagamentoConfirmado !== true) {
        return res.status(403).json({
          erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.',
        });
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const titulo = String(body.titulo || '').trim();
      const texto = String(body.texto || '').trim();
      const foto = String(body.foto || '').trim();

      if (titulo.length < 3 || texto.length < 10) {
        return res.status(400).json({ erro: 'Preencha título e texto da publicação.' });
      }
      if (foto && !foto.startsWith('data:image/') && !/^https?:\/\//i.test(foto)) {
        return res.status(400).json({ erro: 'Formato de imagem inválido.' });
      }

      const novaPub: Publicacao = {
        id: `pub-esp-${crypto.randomUUID()}`,
        tipo: 'colunista',
        autorNome: esp.nome,
        autorFoto: esp.foto || undefined,
        categoria: esp.area,
        profissao: esp.area,
        whatsapp: esp.whatsapp,
        titulo: titulo.slice(0, 140),
        texto: texto.slice(0, 1500),
        midiaTipo: foto ? 'foto' : 'nenhum',
        midiaUrl: foto || undefined,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        comentarios: [],
        criadoEm: new Date().toISOString(),
      };

      if (supabaseAtivo()) {
        const salvoSupa = await salvarPublicacaoSupabaseResultado(novaPub);
        if (!salvoSupa.ok) {
          return res.status(500).json({
            erro: salvoSupa.erro || 'Não foi possível salvar a publicação no Supabase.',
          });
        }
      }
      dbCache.publicacoes.unshift(novaPub);
      saveDb(dbCache);
      return res.status(201).json({ publicacao: novaPub });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao publicar conteúdo.',
      });
    }
  });

  app.post('/api/especialistas/video-ia', async (req, res) => {
    try {
      const eid = extrairIdEspecialistaToken(req);
      if (!eid) {
        return res.status(403).json({
          erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.',
        });
      }
      const esp = await buscarEspecialistaPorId(eid);
      if (!esp) {
        return res.status(404).json({ erro: 'Cadastro de especialista não encontrado.' });
      }
      if (esp.statusAprovacao !== 'aprovado' || esp.pagamentoConfirmado !== true) {
        return res.status(403).json({
          erro: 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.',
        });
      }
      if (esp.videoIaCriado) {
        return res.status(409).json({
          erro: 'Você já utilizou o 1 vídeo de apresentação incluído no Plano Especialista.',
        });
      }

      const roteiro = [
        `Olá, Indaiatuba! Eu sou ${esp.nome}, especialista em ${esp.area}.`,
        esp.descricao.slice(0, 220),
        `Quer conversar direto comigo e agendar atendimento? Clique no botão do WhatsApp no meu perfil no INDAIÁ NEWS!`,
      ];

      const atualizado: EspecialistaSupabaseRecord = {
        ...esp,
        videoIaCriado: true,
        videoIaTitulo: `Apresentação — ${esp.nome} (${esp.area})`,
        videoIaRoteiro: roteiro,
        videoIaCriadoEm: new Date().toISOString(),
      };
      const salvo = await persistirEspecialista(atualizado);
      if (!salvo.ok) {
        return res.status(500).json({
          erro: salvo.erro || 'Não foi possível registrar seu vídeo de apresentação.',
        });
      }
      return res.json({ especialista: sanitizarEspecialista(atualizado) });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao gerar vídeo de apresentação.',
      });
    }
  });

  app.get('/api/portal', async (_req, res) => {
    if (garantirDiaAtualSorteio()) {
      saveDb(dbCache);
    }
    await sincronizarCuponsEAchadosComSupabase();
    const hoje = dataHojeIndaiatuba();
    const [
      comerciosAprovados,
      publicacoesSincronizadas,
      servicosPublicos,
      especialistasPublicos,
      cupomConfigSupa,
      sorteioConfigSupa,
      pedidosTodosPlanos,
    ] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      sincronizarPublicacoesComSupabase(),
      listarServicosAprovadosPublico(),
      listarEspecialistasAprovadosPublico(),
      supabaseAtivo() ? buscarCupomConfigAtualSupabase() : Promise.resolve(null),
      supabaseAtivo() ? buscarSorteioConfigHojeSupabase(hoje) : Promise.resolve(null),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const publicacoesEnriquecidas = await enriquecerPublicacoesComAutorFoto(
      publicacoesSincronizadas
    );
    const cupomConfigReal =
      cupomConfigSupa &&
      comerciosAprovados.some((c) => c.id === cupomConfigSupa.comercioId)
        ? cupomConfigSupa
        : null;
    const sorteioReal =
      sorteioConfigSupa && sorteioConfigSupa.premio?.trim()
        ? sorteioConfigSupa
        : null;

    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    const comerciosPortal = comerciosAprovados.map((c) => {
      const base = {
        ...c,
        planoPagoConfirmado: planosConfirmados.has(c.id),
      };
      if (!base.videoRubi) return base;
      const vPortal = sanitizarVideoParaPortal(base.id, base.videoRubi);
      return { ...base, videoRubi: vPortal || null };
    });
    const cuponsAtivos = obterCuponsAtivosPublico(comerciosAprovados, planosConfirmados);
    const cupomDoDia = obterCupomDoDiaDestaque(cuponsAtivos);
    const achadosAtivos = obterAchadosAtivosPublico(comerciosAprovados, planosConfirmados);
    const topEmpresasSemana = obterTopEmpresasSemana(comerciosPortal, planosConfirmados);

    const destaquesAdmIds = await obterDestaquesAdmIdsAtual();
    const destaquesSet = new Set(destaquesAdmIds);
    const publicacoesPortal = publicacoesEnriquecidas
      .filter((p) => {
        const ehVideo = p.tipo === 'video' || p.midiaTipo === 'video';
        if (ehVideo && p.statusVideo === STATUS_VIDEO_RASCUNHO) return false;
        return true;
      })
      .map((p) => {
        const san = sanitizarPublicacaoParaPortal(p);
        return destaquesSet.has(san.id) ? { ...san, destaqueAdm: true } : san;
      });

    res.json({
      comercios: comerciosPortal,
      publicacoes: publicacoesPortal,
      tempoReal: [],
      tempoRealIA: [],
      visitas: obterResumoVisitas(0),
      cupomResgates: dbCache.cupomResgates || [],
      sorteioRelampago: sorteioReal,
      cupomConfig: cupomConfigReal,
      cupomDoDia,
      cupons: cuponsAtivos,
      achados: achadosAtivos,
      topEmpresasSemana,
      eventos: obterEventosFuturosPublico(),
      planosConfig: dbCache.planosConfig || PLANOS_CONFIG_PADRAO,
      fundoMonetizacao: obterFundoMonetizacao(),
      topGanhadores: await obterTopGanhadoresComSupabase(),
      servicos: servicosPublicos,
      especialistas: especialistasPublicos,
      noticiasReais: await obterEstadoNoticiasRapido(),
      capaInicio: await obterCapaInicioAtual(),
      destaquesAdmIds,
      supabaseStatus: obterStatusSupabase(),
    });
  });

  app.get('/api/cupons/meus', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para ver seus cupons.' });
    }
    await sincronizarCuponsEAchadosComSupabase();
    const lista = Array.isArray(dbCache.cupons) ? dbCache.cupons : [];
    const meus = lista
      .filter((c) => c.comercioId === sessao.usuarioId)
      .map((c) => ({
        ...c,
        validade: normalizarDataValidade(c.validade),
        statusAprovacao: c.statusAprovacao || 'aprovado',
      }))
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    return res.json({ cupons: meus });
  });

  app.post('/api/cupons', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const ehAdm = ehRequisicaoAdm(req);
    if (!sessao?.usuarioId && !ehAdm) {
      return res.status(401).json({
        erro: 'Entre com sua conta de Comércio cadastrada para criar um cupom real.',
      });
    }

    const body = req.body ?? {};
    const titulo = typeof body.titulo === 'string' ? body.titulo.trim().slice(0, 120) : '';
    const desconto = typeof body.desconto === 'string' ? body.desconto.trim().slice(0, 40) : '';
    const codigoBruto = typeof body.codigo === 'string' ? body.codigo.trim() : '';
    const codigo = codigoBruto
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24);
    const validade = typeof body.validade === 'string' ? normalizarDataValidade(body.validade) : '';
    const regras = typeof body.regras === 'string' ? body.regras.trim().slice(0, 240) : '';
    const linkUrl = typeof body.linkUrl === 'string' ? body.linkUrl.trim() : typeof body.link === 'string' ? body.link.trim() : undefined;
    const cupomId = typeof body.id === 'string' ? body.id.trim() : '';
    const hoje = dataHojeIndaiatuba();

    if (titulo.length < 3) {
      return res.status(400).json({ erro: 'Informe o título da promoção do cupom.' });
    }
    if (!desconto) {
      return res.status(400).json({ erro: 'Informe o desconto (ex: 20% OFF ou R$ 15 OFF).' });
    }
    if (codigo.length < 3) {
      return res.status(400).json({ erro: 'Informe um código de cupom com pelo menos 3 caracteres.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validade) || validade < hoje) {
      return res.status(400).json({ erro: 'Informe uma validade igual ou posterior à data de hoje.' });
    }

    const mod = verificarXingamentoOuOfensaTexto(`${titulo} ${desconto} ${regras}`);
    if (!mod.permitido) {
      return res.status(400).json({ erro: mod.motivo || 'Texto do cupom não permitido.' });
    }

    const [comerciosAprovados, pedidosTodosPlanos] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    const comercioIdPedido =
      typeof body.comercioId === 'string' && body.comercioId.trim() ? body.comercioId.trim() : '';
    let comercioAlvo = ehAdm && comercioIdPedido
      ? comerciosAprovados.find((c) => c.id === comercioIdPedido)
      : undefined;

    if (!comercioAlvo && sessao?.usuarioId) {
      comercioAlvo = comerciosAprovados.find(
        (c) => c.id === sessao.usuarioId || (comercioIdPedido && c.id === comercioIdPedido)
      );
    }

    if (!comercioAlvo) {
      return res.status(403).json({
        erro: 'Somente empresas com pagamento confirmado pelo ADM (Plano Ouro ou Rubi) podem criar cupons.',
      });
    }

    const planoComercio = planosConfirmados.get(comercioAlvo.id);
    if (!planoComercio && !ehAdm) {
      return res.status(403).json({
        erro: 'Somente empresas com pagamento confirmado pelo ADM (Plano Ouro ou Rubi) podem criar cupons.',
      });
    }

    const existente = cupomId ? (dbCache.cupons || []).find((c) => c.id === cupomId && (ehAdm || c.comercioId === comercioAlvo.id)) : null;

    const cupomFinal: CupomEmpresa = {
      id: existente ? existente.id : `cup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      comercioId: comercioAlvo.id,
      comercioNome: comercioAlvo.nome,
      comercioFoto: comercioAlvo.foto || undefined,
      comercioCategoria: comercioAlvo.categoria,
      comercioWhatsapp: comercioAlvo.whatsapp,
      comercioBairro: comercioAlvo.bairro,
      planoComercio: planoComercio || comercioAlvo.planoDestaque || 'ouro',
      titulo: corrigirMarcaIndaiaNews(titulo),
      desconto: corrigirMarcaIndaiaNews(desconto),
      codigo,
      validade,
      ...(regras ? { regras: corrigirMarcaIndaiaNews(regras) } : {}),
      ...(linkUrl ? { linkUrl } : {}),
      statusAprovacao: ehAdm ? 'aprovado' : 'pendente',
      pausado: existente ? Boolean(existente.pausado) : false,
      criadoEm: existente ? existente.criadoEm : new Date().toISOString(),
    };

    const salvoSupa = await salvarCupomSupabase(cupomFinal);
    if (!salvoSupa.ok) {
      return res.status(502).json({
        erro:
          salvoSupa.erro ||
          'Não foi possível salvar o cupom no banco Supabase. Tente novamente.',
        ...(salvoSupa.colunasFaltando ? { colunasFaltando: salvoSupa.colunasFaltando } : {}),
      });
    }

    if (!Array.isArray(dbCache.cupons)) dbCache.cupons = [];
    if (existente) {
      dbCache.cupons = dbCache.cupons.map((c) => (c.id === cupomFinal.id ? cupomFinal : c));
    } else {
      dbCache.cupons = [cupomFinal, ...dbCache.cupons].slice(0, 120);
    }

    const cuponsAtivos = obterCuponsAtivosPublico(comerciosAprovados, planosConfirmados);
    return res.status(201).json({
      cupom: cupomFinal,
      cupons: cuponsAtivos,
      cupomDoDia: obterCupomDoDiaDestaque(cuponsAtivos),
      ...(salvoSupa.aviso ? { aviso: salvoSupa.aviso } : {}),
      ...(salvoSupa.colunasFaltando ? { colunasFaltando: salvoSupa.colunasFaltando } : {}),
    });
  });

  app.delete('/api/cupons/:id', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const ehAdm = ehRequisicaoAdm(req);
    if (!sessao?.usuarioId && !ehAdm) {
      return res.status(401).json({ erro: 'Faça login para excluir o cupom.' });
    }
    await sincronizarCuponsEAchadosComSupabase();
    const { id } = req.params;
    const lista = Array.isArray(dbCache.cupons) ? dbCache.cupons : [];
    const alvo = lista.find((c) => c.id === id);
    if (!alvo) {
      return res.status(404).json({ erro: 'Cupom não encontrado.' });
    }
    if (!ehAdm && alvo.comercioId !== sessao?.usuarioId) {
      return res.status(403).json({ erro: 'Você só pode excluir cupons da sua empresa.' });
    }
    const delSupa = await excluirCupomSupabase(id);
    if (!delSupa.ok) {
      return res.status(502).json({
        erro: delSupa.erro || 'Não foi possível excluir o cupom no banco Supabase.',
      });
    }
    dbCache.cupons = lista.filter((c) => c.id !== id);

    const [comerciosAprovados, pedidosTodosPlanos] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    const cuponsAtivos = obterCuponsAtivosPublico(comerciosAprovados, planosConfirmados);
    return res.json({
      ok: true,
      cupons: cuponsAtivos,
      cupomDoDia: obterCupomDoDiaDestaque(cuponsAtivos),
    });
  });

  app.get('/api/achados/meus', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para ver seus achados.' });
    }
    await sincronizarCuponsEAchadosComSupabase();
    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const lista = Array.isArray(reg.achados) ? reg.achados : [];
    const meus = lista
      .filter((a) => a.comercioId === sessao.usuarioId)
      .map((a) => ({
        ...a,
        validade: normalizarDataValidade(a.validade),
        statusAprovacao: a.statusAprovacao || 'aprovado',
      }))
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    return res.json({ achados: meus });
  });

  app.post('/api/achados', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const ehAdm = ehRequisicaoAdm(req);
    if (!sessao?.usuarioId && !ehAdm) {
      return res.status(401).json({
        erro: 'Entre com sua conta de Comércio cadastrada para criar um achado.',
      });
    }

    const body = req.body ?? {};
    const titulo = typeof body.titulo === 'string' ? body.titulo.trim().slice(0, 120) : '';
    const foto = typeof body.foto === 'string' ? body.foto.trim() : '';
    const precoAntigoNum = Number(
      String(body.precoAntigo ?? '')
        .replace(/[^\d.,]/g, '')
        .replace(',', '.')
    );
    const precoNovoNum = Number(
      String(body.precoNovo ?? '')
        .replace(/[^\d.,]/g, '')
        .replace(',', '.')
    );
    const validade = typeof body.validade === 'string' ? normalizarDataValidade(body.validade) : '';
    const linkUrl = typeof body.linkUrl === 'string' ? body.linkUrl.trim() : typeof body.link === 'string' ? body.link.trim() : undefined;
    const achadoId = typeof body.id === 'string' ? body.id.trim() : '';
    const hoje = dataHojeIndaiatuba();

    if (titulo.length < 3) {
      return res.status(400).json({ erro: 'Informe o título da promoção (mín. 3 caracteres).' });
    }
    if (
      !foto ||
      (!foto.startsWith('data:image/') && !foto.startsWith('http://') && !foto.startsWith('https://') && !foto.startsWith('/'))
    ) {
      return res.status(400).json({ erro: 'Envie uma foto válida do produto.' });
    }
    if (!Number.isFinite(precoAntigoNum) || precoAntigoNum <= 0) {
      return res.status(400).json({ erro: 'Informe um preço antigo válido maior que zero.' });
    }
    if (!Number.isFinite(precoNovoNum) || precoNovoNum <= 0 || precoNovoNum >= precoAntigoNum) {
      return res.status(400).json({
        erro: 'O preço novo deve ser maior que zero e menor que o preço antigo.',
      });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validade) || validade < hoje) {
      return res.status(400).json({ erro: 'Informe uma validade igual ou posterior à data de hoje.' });
    }

    const mod = verificarXingamentoOuOfensaTexto(titulo);
    if (!mod.permitido) {
      return res.status(400).json({ erro: mod.motivo || 'Título do achado não permitido.' });
    }

    const [comerciosAprovados, pedidosTodosPlanos] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    const comercioIdPedido =
      typeof body.comercioId === 'string' && body.comercioId.trim() ? body.comercioId.trim() : '';
    let comercioAlvo =
      ehAdm && comercioIdPedido
        ? comerciosAprovados.find((c) => c.id === comercioIdPedido)
        : undefined;
    if (!comercioAlvo && sessao?.usuarioId) {
      comercioAlvo = comerciosAprovados.find(
        (c) => c.id === sessao.usuarioId || (comercioIdPedido && c.id === comercioIdPedido)
      );
    }

    if (!comercioAlvo) {
      return res.status(403).json({
        erro: 'Somente empresas com pagamento confirmado pelo ADM (Plano Ouro ou Rubi) podem publicar achados.',
      });
    }

    const planoComercio = planosConfirmados.get(comercioAlvo.id);
    if (!planoComercio && !ehAdm) {
      return res.status(403).json({
        erro: 'Somente empresas com pagamento confirmado pelo ADM (Plano Ouro ou Rubi) podem publicar achados.',
      });
    }

    const descontoPercentual = Math.max(
      1,
      Math.min(99, Math.round(((precoAntigoNum - precoNovoNum) / precoAntigoNum) * 100))
    );

    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const listaAchados = Array.isArray(reg.achados) ? reg.achados : [];
    const existenteAchado = achadoId ? listaAchados.find((a) => a.id === achadoId && (ehAdm || a.comercioId === comercioAlvo.id)) : null;

    const achadoFinal: AchadoIndaiatuba = {
      id: existenteAchado ? existenteAchado.id : `ach-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      comercioId: comercioAlvo.id,
      comercioNome: comercioAlvo.nome,
      comercioFoto: comercioAlvo.foto || undefined,
      comercioBairro: comercioAlvo.bairro,
      comercioCategoria: comercioAlvo.categoria,
      comercioWhatsapp: comercioAlvo.whatsapp,
      planoComercio: planoComercio || comercioAlvo.planoDestaque || 'ouro',
      titulo: corrigirMarcaIndaiaNews(titulo),
      foto,
      precoAntigo: Number(precoAntigoNum.toFixed(2)),
      precoNovo: Number(precoNovoNum.toFixed(2)),
      descontoPercentual,
      validade,
      ...(linkUrl ? { linkUrl } : {}),
      statusAprovacao: ehAdm ? 'aprovado' : 'pendente',
      criadoEm: existenteAchado ? existenteAchado.criadoEm : new Date().toISOString(),
    };

    const salvoAchado = await salvarAchadoSupabase(achadoFinal);
    if (!salvoAchado.ok) {
      return res.status(502).json({
        erro:
          salvoAchado.erro ||
          'Não foi possível salvar o achado no banco Supabase. Tente novamente.',
        ...(salvoAchado.colunasFaltando ? { colunasFaltando: salvoAchado.colunasFaltando } : {}),
      });
    }

    if (!Array.isArray(reg.achados)) reg.achados = [];
    if (existenteAchado) {
      reg.achados = reg.achados.map((a) => (a.id === achadoFinal.id ? achadoFinal : a));
    } else {
      reg.achados = [achadoFinal, ...reg.achados].slice(0, 150);
    }

    return res.status(201).json({
      achado: achadoFinal,
      achados: obterAchadosAtivosPublico(comerciosAprovados, planosConfirmados),
      ...(salvoAchado.aviso ? { aviso: salvoAchado.aviso } : {}),
      ...(salvoAchado.colunasFaltando ? { colunasFaltando: salvoAchado.colunasFaltando } : {}),
    });
  });

  app.delete('/api/achados/:id', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const ehAdm = ehRequisicaoAdm(req);
    if (!sessao?.usuarioId && !ehAdm) {
      return res.status(401).json({ erro: 'Faça login para excluir o achado.' });
    }
    await sincronizarCuponsEAchadosComSupabase();
    const { id } = req.params;
    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const lista = Array.isArray(reg.achados) ? reg.achados : [];
    const alvo = lista.find((a) => a.id === id);
    if (!alvo) {
      return res.status(404).json({ erro: 'Achado não encontrado.' });
    }
    if (!ehAdm && alvo.comercioId !== sessao?.usuarioId) {
      return res.status(403).json({ erro: 'Você só pode excluir achados da sua empresa.' });
    }
    const delAchado = await excluirAchadoSupabase(id);
    if (!delAchado.ok) {
      return res.status(502).json({
        erro: delAchado.erro || 'Não foi possível excluir o achado no banco Supabase.',
      });
    }
    reg.achados = lista.filter((a) => a.id !== id);

    const [comerciosAprovados, pedidosTodosPlanos] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    return res.json({
      ok: true,
      achados: obterAchadosAtivosPublico(comerciosAprovados, planosConfirmados),
    });
  });

  app.post('/api/comercios/:id/visualizacao', async (req, res) => {
    const comercioId = String(req.params.id || '').trim();
    if (!comercioId) {
      return res.status(400).json({ erro: 'Empresa inválida.' });
    }
    const sessaoViewer = extrairSessaoUsuario(req);
    const origemBruta = typeof req.body?.origem === 'string' ? req.body.origem.trim() : 'pagina';
    const origem: OrigemVisualizacaoComercio =
      origemBruta === 'anuncio' ||
      origemBruta === 'video' ||
      origemBruta === 'cupom' ||
      origemBruta === 'achado'
        ? origemBruta
        : 'pagina';

    const visitanteLimpo =
      typeof req.body?.visitanteId === 'string' && req.body.visitanteId.trim().length >= 4
        ? req.body.visitanteId.trim().slice(0, 80)
        : '';

    const chavesViewer: string[] = [];
    if (sessaoViewer?.usuarioId) {
      chavesViewer.push(hashIdentidadeVisualizador(`u:${sessaoViewer.usuarioId}`));
    }
    if (visitanteLimpo) {
      chavesViewer.push(hashIdentidadeVisualizador(`v:${visitanteLimpo}`));
    }
    if (chavesViewer.length === 0) {
      const ipBruto = String(req.ip || req.headers['x-forwarded-for'] || 'anon').slice(0, 80);
      const uaBruto = String(req.headers['user-agent'] || '').slice(0, 120);
      chavesViewer.push(hashIdentidadeVisualizador(`ip:${ipBruto}|${uaBruto}`));
    }

    const { contou, alterouSemana, totalEntry } = registrarVisitaComercioSemana({
      comercioId,
      origem,
      chavesViewer,
    });
    if (contou || alterouSemana) {
      saveDb(dbCache);
    }

    const [comerciosAprovados, pedidosTodosPlanos] = await Promise.all([
      listarComerciosAprovadosSupabase(),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosAprovados,
      pedidosTodosPlanos
    );
    return res.json({
      ok: true,
      contou,
      viewsSemana: totalEntry,
      topEmpresasSemana: obterTopEmpresasSemana(comerciosAprovados, planosConfirmados),
    });
  });

  app.post('/api/eventos', async (req, res) => {
    const body = req.body ?? {};
    const sessao = extrairSessaoUsuario(req);
    const ehAdm = ehRequisicaoAdm(req);
    if (!sessao?.usuarioId && !ehAdm) {
      return res.status(401).json({
        erro: 'Entre ou faça cadastro para divulgar um evento em Indaiatuba e região.',
      });
    }

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim().slice(0, 140) : '';
    const catBruta = typeof body.categoria === 'string' ? body.categoria.trim() : '';
    const categoria: 'Cultura' | 'Shows e Feiras' | 'Esportes' =
      catBruta === 'Shows e Feiras'
        ? 'Shows e Feiras'
        : catBruta === 'Esportes'
          ? 'Esportes'
          : 'Cultura';
    const data = typeof body.data === 'string' ? body.data.trim().slice(0, 10) : '';
    const hora = typeof body.hora === 'string' ? body.hora.trim().slice(0, 16) : '';
    const local = typeof body.local === 'string' ? body.local.trim().slice(0, 160) : '';
    const cidade = typeof body.cidade === 'string' ? body.cidade.trim().slice(0, 60) : 'Indaiatuba';
    const descricao = typeof body.descricao === 'string' ? body.descricao.trim().slice(0, 800) : '';
    const imagem = typeof body.imagem === 'string' ? body.imagem.trim() : '';
    const hoje = dataHojeIndaiatuba();

    if (titulo.length < 4) {
      return res.status(400).json({ erro: 'Informe o nome do evento.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data < hoje) {
      return res.status(400).json({ erro: 'Eventos devem ter data futura ou de hoje.' });
    }
    if (!hora) {
      return res.status(400).json({ erro: 'Informe o horário do evento.' });
    }
    if (local.length < 3) {
      return res.status(400).json({ erro: 'Informe o local do evento.' });
    }
    if (!REGEX_CIDADE_REGIAO_EVENTO.test(`${cidade} ${local}`)) {
      return res.status(400).json({
        erro: 'Eventos aceitos somente em Indaiatuba e região (Indaiatuba, Salto, Itu, Elias Fausto, Monte Mor ou Campinas).',
      });
    }
    if (REGEX_EVENTO_ACIDENTE_CRIME.test(`${titulo} ${descricao}`)) {
      return res.status(400).json({
        erro: 'Ocorrências policiais ou acidentes não podem ser publicados em Eventos.',
      });
    }
    const mod = verificarXingamentoOuOfensaTexto(`${titulo} ${local} ${descricao}`);
    if (!mod.permitido) {
      return res.status(400).json({ erro: mod.motivo || 'Texto não permitido em Eventos.' });
    }

    const perfil = sessao?.usuarioId ? resolverPerfilAutorLocal(sessao.usuarioId) : { nome: 'Portal' };
    const novoEvento: EventoPortal = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titulo: corrigirMarcaIndaiaNews(titulo),
      categoria,
      data,
      hora,
      local,
      cidade,
      descricao: corrigirMarcaIndaiaNews(descricao || `${titulo} em ${local}, ${cidade}.`),
      ...(imagem && (imagem.startsWith('http') || imagem.startsWith('data:image/') || imagem.startsWith('/'))
        ? { imagem }
        : {}),
      fonteNome: perfil.nome || 'INDAIÁ NEWS',
      usuarioId: sessao?.usuarioId,
      criadoEm: new Date().toISOString(),
    };

    if (!Array.isArray(dbCache.eventos)) dbCache.eventos = [];
    dbCache.eventos = [novoEvento, ...dbCache.eventos].slice(0, 120);
    saveDb(dbCache);

    return res.status(201).json({
      evento: novoEvento,
      eventos: obterEventosFuturosPublico(),
    });
  });

  app.get('/api/servicos', async (_req, res) => {
    const aprovados = await listarServicosAprovadosPublico();
    return res.json({ servicos: aprovados });
  });

  app.get('/api/servicos/meus', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para ver seus serviços.' });
    }
    await garantirCodigosIndicacaoExistentes();
    let meus: ServicoAutonomo[] = [];
    if (supabaseAtivo()) {
      const remotosRows = await listarServicosPorUsuarioSupabase(sessao.usuarioId);
      if (remotosRows) {
        const remotos = remotosRows.map(converterRowParaServico);
        const idsRemotos = new Set(remotos.map((s) => s.id));
        const locaisUsuario = obterListaServicosLocal().filter(
          (s) => s.usuarioId === sessao.usuarioId && !idsRemotos.has(s.id)
        );
        meus = [...remotos, ...locaisUsuario];
      } else {
        meus = obterListaServicosLocal().filter((s) => s.usuarioId === sessao.usuarioId);
      }
    } else {
      meus = obterListaServicosLocal().filter((s) => s.usuarioId === sessao.usuarioId);
    }
    meus.sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    return res.json({ servicos: meus });
  });

  app.post('/api/servicos', async (req, res) => {
    const {
      nome,
      profissao,
      descricao,
      bairros,
      whatsapp,
      precoAPartir,
      fotoProfissional,
      foto,
      fotos,
      videoUrl,
      videoDuracaoSeg,
      senha,
      confirmarSenha,
      semVinculoConta,
      codigoIndicador,
      indicadoPor,
      representanteCodigo,
    } = req.body ?? {};
    const sessao = semVinculoConta === true ? null : extrairSessaoUsuario(req);
    const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 100) : '';
    const profissaoLimpa =
      typeof profissao === 'string' &&
      (CATEGORIAS_SERVICO as readonly string[]).includes(profissao.trim())
        ? profissao.trim()
        : 'Outro';
    const descLimpa = typeof descricao === 'string' ? descricao.trim().slice(0, 800) : '';
    const bairrosLimpo = typeof bairros === 'string' ? bairros.trim().slice(0, 200) : '';
    const whatsLimpo = typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : '';
    const whatsDigitos = normalizarDigitsWhatsapp(whatsLimpo);
    const precoLimpo =
      typeof precoAPartir === 'string' ? precoAPartir.trim().slice(0, 40) : '';
    const senhaStr = typeof senha === 'string' ? senha : '';
    const confirmarStr = typeof confirmarSenha === 'string' ? confirmarSenha : '';
    const fotoProfLimpa = urlFotoSegura(fotoProfissional);
    const fotosNorm = normalizarFotosServico(fotos, foto);
    const fotoCapa = fotosNorm[0] || undefined;

    if (nomeLimpo.length < 2) {
      return res.status(400).json({ erro: 'Informe seu nome ou nome do serviço.' });
    }
    if (descLimpa.length < 10) {
      return res
        .status(400)
        .json({ erro: 'Descreva o que você faz com pelo menos 10 caracteres.' });
    }
    if (bairrosLimpo.length < 3) {
      return res
        .status(400)
        .json({ erro: 'Informe os bairros que atende em Indaiatuba.' });
    }
    if (whatsDigitos.length < 10) {
      return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
    }
    if (senhaStr.length < 6) {
      return res
        .status(400)
        .json({ erro: 'Crie uma senha com pelo menos 6 caracteres para acessar seu serviço.' });
    }
    if (senhaStr !== confirmarStr) {
      return res.status(400).json({ erro: 'A confirmação de senha não confere.' });
    }

    const codigosRes = await validarCodigosIndicacaoERep({
      codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
      representanteCodigoRaw: representanteCodigo,
    });
    if (!codigosRes.ok) {
      return res.status(400).json({ erro: codigosRes.erro, campo: codigosRes.campo });
    }

    // Evita dois profissionais com o mesmo WhatsApp de login
    const todosExistentes = supabaseAtivo()
      ? (await listarServicosSupabase()) || []
      : [];
    const duplicadoRemoto = todosExistentes.some(
      (s) => normalizarDigitsWhatsapp(s.whatsapp) === whatsDigitos
    );
    const duplicadoLocal = obterListaServicosLocal().some(
      (s) => normalizarDigitsWhatsapp(s.whatsapp) === whatsDigitos
    );
    if (duplicadoRemoto || duplicadoLocal) {
      return res.status(409).json({
        erro: 'Já existe um serviço cadastrado com este WhatsApp. Entre em Conta > Sou Profissional, Meu Serviço.',
      });
    }

    const novoId = `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const videoRes = await processarVideoServico(videoUrl, videoDuracaoSeg, novoId);
    if (!videoRes.ok) {
      return res.status(400).json({ erro: videoRes.erro });
    }

    const codSrvExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
      usuarioId: sessao?.usuarioId || undefined,
      whatsapp: whatsLimpo,
    });
    const usadosSrv = codSrvExistente ? new Set<string>() : await coletarCodigosIndicacaoUsadosAsync();
    const codigoIndicacaoSrv =
      codSrvExistente || gerarCodigoIndicacaoUnico(nomeLimpo, usadosSrv, 'S');
    const senhaHash = hashSenha(senhaStr);

    const novo: ServicoAutonomo = {
      id: novoId,
      usuarioId: sessao?.usuarioId || undefined,
      nome: nomeLimpo,
      profissao: profissaoLimpa,
      descricao: descLimpa,
      bairros: bairrosLimpo,
      whatsapp: whatsLimpo,
      precoAPartir: precoLimpo || undefined,
      fotoProfissional: fotoProfLimpa,
      foto: fotoCapa,
      fotos: fotosNorm.length > 0 ? fotosNorm : undefined,
      videoUrl: videoRes.videoUrl,
      videoDuracaoSeg: videoRes.videoDuracaoSeg,
      planoDestaque: 'basico',
      statusAprovacao: 'pendente',
      pausado: false,
      visualizacoes: 0,
      contatosWhatsapp: 0,
      temSenha: true,
      indicadoPor: codigosRes.codigoIndicador,
      representanteCodigo: codigosRes.representanteCodigo,
      codigoIndicacao: codigoIndicacaoSrv,
      criadoEm: new Date().toISOString(),
    };

    obterMapaCodigosIndicacaoCache()[`srv:${novo.id}`] = codigoIndicacaoSrv;

    if (supabaseAtivo()) {
      const saveRes = await salvarServicoSupabase({
        id: novo.id,
        usuario_id: novo.usuarioId || null,
        nome: novo.nome,
        profissao: novo.profissao,
        descricao: novo.descricao,
        bairros: novo.bairros,
        whatsapp: novo.whatsapp,
        preco_a_partir: novo.precoAPartir || null,
        foto_profissional: novo.fotoProfissional || null,
        foto: novo.foto || null,
        fotos: fotosNorm.length > 0 ? fotosNorm : null,
        video_url: novo.videoUrl || null,
        video_duracao_seg: novo.videoDuracaoSeg || null,
        plano_destaque: 'basico',
        status_aprovacao: 'pendente',
        pausado: false,
        visualizacoes: 0,
        contatos_whatsapp: 0,
        indicado_por: novo.indicadoPor || null,
        representante_codigo: novo.representanteCodigo || null,
        codigo_indicacao: codigoIndicacaoSrv,
        senha_hash: senhaHash,
        criado_em: novo.criadoEm,
      });
      if (!saveRes.ok) {
        if (novo.videoUrl) {
          void excluirVideoRubiStorageSupabase(novo.videoUrl);
        }
        return res.status(502).json({
          erro: saveRes.erro || 'Não foi possível salvar seu serviço no banco agora.',
        });
      }
    }

    const senhasLocal = obterMapaSenhasProfissionaisLocal();
    senhasLocal[novo.id] = senhaHash;
    const lista = obterListaServicosLocal();
    lista.unshift(novo);
    saveDb(dbCache);

    return res.status(201).json({ servico: novo });
  });

  app.post('/api/servicos/:id/contato-whatsapp', async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const lista = obterListaServicosLocal();
    const local = lista.find((s) => s.id === id);
    if (local && local.statusAprovacao === 'aprovado') {
      local.contatosWhatsapp = Math.max(0, Number(local.contatosWhatsapp || 0)) + 1;
      saveDb(dbCache);
    }

    if (supabaseAtivo()) {
      const remoto = await buscarServicoPorIdSupabase(id);
      if (remoto && remoto.status_aprovacao === 'aprovado') {
        const novoTotal = await incrementarContatoWhatsappServicoSupabase(id);
        if (typeof novoTotal === 'number' && local) {
          local.contatosWhatsapp = novoTotal;
          saveDb(dbCache);
        }
      }
    }

    return res.json({ ok: true });
  });

  app.post('/api/servicos/:id/visualizacao', async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const lista = obterListaServicosLocal();
    const local = lista.find((s) => s.id === id);
    if (local && local.statusAprovacao === 'aprovado' && !local.pausado) {
      local.visualizacoes = Math.max(0, Number(local.visualizacoes || 0)) + 1;
      saveDb(dbCache);
    }

    if (supabaseAtivo()) {
      const remoto = await buscarServicoPorIdSupabase(id);
      if (remoto && remoto.status_aprovacao === 'aprovado' && !remoto.pausado) {
        const novoTotal = await incrementarVisualizacaoServicoSupabase(id);
        if (typeof novoTotal === 'number' && local) {
          local.visualizacoes = novoTotal;
          saveDb(dbCache);
        }
      }
    }

    return res.json({ ok: true });
  });

  // =========================================================================
  // ÁREA ISOLADA DO PROFISSIONAL DE SERVIÇOS (WhatsApp + senha)
  // Nunca acessa ADM, comércio, representante ou monetizador.
  // =========================================================================
  const buscarServicoRowPorWhatsapp = async (
    whatsDigitos: string
  ): Promise<{ row: ServicoSupabaseRow | null; local: ServicoAutonomo | undefined }> => {
    if (supabaseAtivo()) {
      const rows = await listarServicosSupabase();
      if (Array.isArray(rows)) {
        const match = rows.find(
          (r) => normalizarDigitsWhatsapp(r.whatsapp) === whatsDigitos
        );
        if (match) {
          const local = obterListaServicosLocal().find((s) => s.id === match.id);
          return { row: match, local };
        }
      }
    }
    const localOnly = obterListaServicosLocal().find(
      (s) => normalizarDigitsWhatsapp(s.whatsapp) === whatsDigitos
    );
    return { row: null, local: localOnly };
  };

  app.post('/api/profissional/login', async (req, res) => {
    try {
      const { whatsapp, senha } = req.body ?? {};
      const whatsDigitos = normalizarDigitsWhatsapp(
        typeof whatsapp === 'string' ? whatsapp : ''
      );
      const senhaStr = typeof senha === 'string' ? senha : '';
      if (whatsDigitos.length < 10) {
        return res.status(400).json({ erro: 'Informe o WhatsApp cadastrado com DDD.' });
      }
      if (!senhaStr) {
        return res.status(400).json({ erro: 'Informe sua senha.' });
      }

      const { row, local } = await buscarServicoRowPorWhatsapp(whatsDigitos);
      const servicoId = row?.id || local?.id;
      if (!servicoId) {
        return res.status(401).json({ erro: 'WhatsApp ou senha inválidos.' });
      }

      const hashArmazenado =
        (typeof row?.senha_hash === 'string' && row.senha_hash.trim()) ||
        obterMapaSenhasProfissionaisLocal()[servicoId] ||
        '';
      if (!hashArmazenado) {
        return res.status(403).json({
          precisaCriarSenha: true,
          erro: 'Este cadastro ainda não tem senha. Toque em "Esqueci ou criar senha" para criar seu primeiro acesso.',
        });
      }

      if (!verificarSenha(senhaStr, hashArmazenado)) {
        return res.status(401).json({ erro: 'WhatsApp ou senha inválidos.' });
      }

      const token = criarTokenProfissional(servicoId);
      const servico = row ? converterRowParaServico(row) : local!;
      return res.json({ token, servico });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao entrar no painel.',
      });
    }
  });

  app.post('/api/profissional/primeiro-acesso', async (req, res) => {
    try {
      const { whatsapp, senha, confirmarSenha } = req.body ?? {};
      const whatsDigitos = normalizarDigitsWhatsapp(
        typeof whatsapp === 'string' ? whatsapp : ''
      );
      const senhaStr = typeof senha === 'string' ? senha : '';
      const confirmarStr = typeof confirmarSenha === 'string' ? confirmarSenha : '';

      if (whatsDigitos.length < 10) {
        return res.status(400).json({ erro: 'Informe o WhatsApp cadastrado com DDD.' });
      }
      if (senhaStr.length < 6) {
        return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres.' });
      }
      if (senhaStr !== confirmarStr) {
        return res.status(400).json({ erro: 'A confirmação de senha não confere.' });
      }

      const { row, local } = await buscarServicoRowPorWhatsapp(whatsDigitos);
      const servicoId = row?.id || local?.id;
      if (!servicoId) {
        return res.status(404).json({
          erro: 'Não encontramos nenhum serviço cadastrado com este WhatsApp.',
        });
      }

      const hashExistente =
        (typeof row?.senha_hash === 'string' && row.senha_hash.trim()) ||
        obterMapaSenhasProfissionaisLocal()[servicoId] ||
        '';
      if (hashExistente) {
        return res.status(403).json({
          erro: 'Este serviço já possui senha cadastrada. Por segurança, peça ao ADM para redefinir sua senha no card.',
        });
      }

      const novoHash = hashSenha(senhaStr);
      if (supabaseAtivo()) {
        const upRes = await atualizarServicoSupabase(servicoId, {
          senha_hash: novoHash,
        });
        if (!upRes.ok) {
          return res.status(502).json({
            erro: upRes.erro || 'Não foi possível salvar sua senha no banco agora.',
          });
        }
      }
      obterMapaSenhasProfissionaisLocal()[servicoId] = novoHash;
      if (local) local.temSenha = true;
      saveDb(dbCache);

      const token = criarTokenProfissional(servicoId);
      const servicoAtualizado = row
        ? converterRowParaServico({ ...row, senha_hash: novoHash })
        : { ...local!, temSenha: true };

      return res.json({ token, servico: servicoAtualizado });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao criar senha.',
      });
    }
  });

  app.post('/api/profissional/sair', (req, res) => {
    revogarTokenProfissional(req);
    return res.json({ ok: true });
  });

  app.get('/api/profissional/meu-servico', exigirProfissional, async (req, res) => {
    const sessao = (
      req as express.Request & { sessaoProfissional?: { servicoId: string } }
    ).sessaoProfissional!;
    const id = sessao.servicoId;
    await garantirCodigosIndicacaoExistentes();

    if (supabaseAtivo()) {
      const row = await buscarServicoPorIdSupabase(id);
      if (row) {
        return res.json({ servico: converterRowParaServico(row) });
      }
    }
    const local = obterListaServicosLocal().find((s) => s.id === id);
    if (!local) {
      return res.status(404).json({ erro: 'Serviço não encontrado.' });
    }
    return res.json({ servico: local });
  });

  app.post('/api/profissional/meu-servico', exigirProfissional, async (req, res) => {
    try {
      const sessao = (
        req as express.Request & { sessaoProfissional?: { servicoId: string } }
      ).sessaoProfissional!;
      const id = sessao.servicoId;

      const lista = obterListaServicosLocal();
      const local = lista.find((s) => s.id === id);
      const remoto = supabaseAtivo() ? await buscarServicoPorIdSupabase(id) : null;
      if (!remoto && !local) {
        return res.status(404).json({ erro: 'Serviço não encontrado.' });
      }

      const atual = remoto ? converterRowParaServico(remoto) : local!;
      const {
        nome,
        profissao,
        descricao,
        bairros,
        whatsapp,
        precoAPartir,
        fotoProfissional,
        fotos,
        foto,
        videoUrl,
        videoDuracaoSeg,
        removerVideo,
      } = req.body ?? {};

      const nomeLimpo =
        typeof nome === 'string' ? nome.trim().slice(0, 100) : atual.nome;
      const profissaoLimpa =
        typeof profissao === 'string' &&
        (CATEGORIAS_SERVICO as readonly string[]).includes(profissao.trim())
          ? profissao.trim()
          : atual.profissao;
      const descLimpa =
        typeof descricao === 'string' ? descricao.trim().slice(0, 800) : atual.descricao;
      const bairrosLimpo =
        typeof bairros === 'string' ? bairros.trim().slice(0, 200) : atual.bairros;
      const whatsLimpo =
        typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : atual.whatsapp;
      const whatsDigitos = normalizarDigitsWhatsapp(whatsLimpo);
      const precoLimpo =
        typeof precoAPartir === 'string'
          ? precoAPartir.trim().slice(0, 40)
          : atual.precoAPartir || '';

      if (nomeLimpo.length < 2) {
        return res.status(400).json({ erro: 'Informe seu nome ou nome do serviço.' });
      }
      if (descLimpa.length < 10) {
        return res
          .status(400)
          .json({ erro: 'Descreva o que você faz com pelo menos 10 caracteres.' });
      }
      if (bairrosLimpo.length < 3) {
        return res
          .status(400)
          .json({ erro: 'Informe os bairros que atende em Indaiatuba.' });
      }
      if (whatsDigitos.length < 10) {
        return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
      }

      const whatsAtualDigitos = normalizarDigitsWhatsapp(atual.whatsapp);
      if (whatsDigitos !== whatsAtualDigitos) {
        const todosRows = supabaseAtivo() ? (await listarServicosSupabase()) || [] : [];
        const conflitoRemoto = todosRows.some(
          (r) => r.id !== id && normalizarDigitsWhatsapp(r.whatsapp) === whatsDigitos
        );
        const conflitoLocal = lista.some(
          (s) => s.id !== id && normalizarDigitsWhatsapp(s.whatsapp) === whatsDigitos
        );
        if (conflitoRemoto || conflitoLocal) {
          return res.status(409).json({
            erro: 'Este WhatsApp já está sendo usado por outro serviço cadastrado.',
          });
        }
      }

      const novaFotoProfissional =
        fotoProfissional === undefined
          ? atual.fotoProfissional
          : fotoProfissional === null || fotoProfissional === ''
            ? undefined
            : urlFotoSegura(fotoProfissional);

      const fotosNorm = normalizarFotosServico(fotos, foto);
      const fotoCapa = fotosNorm[0] || undefined;

      const videoAnterior = atual.videoUrl;
      let novoVideoUrl: string | undefined = videoAnterior;
      let novaDuracao: number | undefined = atual.videoDuracaoSeg;

      if (removerVideo === true || videoUrl === null || videoUrl === '') {
        novoVideoUrl = undefined;
        novaDuracao = undefined;
      } else if (typeof videoUrl === 'string' && videoUrl.trim()) {
        const videoLimpo = videoUrl.trim();
        if (videoLimpo === videoAnterior) {
          novoVideoUrl = videoAnterior;
          const durInformada = normalizarDuracaoVideoServico(videoDuracaoSeg);
          if (durInformada && durInformada <= 60) novaDuracao = durInformada;
        } else {
          const proc = await processarVideoServico(videoLimpo, videoDuracaoSeg, id);
          if (!proc.ok) {
            return res.status(400).json({ erro: proc.erro });
          }
          novoVideoUrl = proc.videoUrl;
          novaDuracao = proc.videoDuracaoSeg;
        }
      }

      // Regra de aprovação:
      // Troca de foto, vídeo, descrição, bairros e preço de aprovado entra na hora.
      // Troca de nome, profissão ou WhatsApp volta para Pendente para ADM conferir.
      const camposSensiveisMudaram: string[] = [];
      if (nomeLimpo !== atual.nome.trim()) camposSensiveisMudaram.push('nome');
      if (profissaoLimpa !== atual.profissao.trim()) camposSensiveisMudaram.push('profissão');
      if (whatsDigitos !== whatsAtualDigitos) camposSensiveisMudaram.push('WhatsApp');

      const voltouPendente =
        camposSensiveisMudaram.length > 0 && atual.statusAprovacao === 'aprovado';
      const novoStatus: 'pendente' | 'aprovado' | 'rejeitado' = voltouPendente
        ? 'pendente'
        : atual.statusAprovacao;

      if (supabaseAtivo()) {
        const upRes = await atualizarServicoSupabase(id, {
          nome: nomeLimpo,
          profissao: profissaoLimpa,
          descricao: descLimpa,
          bairros: bairrosLimpo,
          whatsapp: whatsLimpo,
          preco_a_partir: precoLimpo || null,
          foto_profissional: novaFotoProfissional || null,
          foto: fotoCapa || null,
          fotos: fotosNorm.length > 0 ? fotosNorm : [],
          video_url: novoVideoUrl || null,
          video_duracao_seg: novoVideoUrl && novaDuracao ? novaDuracao : null,
          status_aprovacao: novoStatus,
        });
        if (!upRes.ok) {
          return res.status(502).json({
            erro: upRes.erro || 'Não foi possível salvar as alterações agora.',
          });
        }
      }

      if (videoAnterior && videoAnterior !== novoVideoUrl) {
        void excluirVideoRubiStorageSupabase(videoAnterior);
      }

      const atualizado: ServicoAutonomo = {
        ...atual,
        nome: nomeLimpo,
        profissao: profissaoLimpa,
        descricao: descLimpa,
        bairros: bairrosLimpo,
        whatsapp: whatsLimpo,
        precoAPartir: precoLimpo || undefined,
        fotoProfissional: novaFotoProfissional,
        foto: fotoCapa,
        fotos: fotosNorm.length > 0 ? fotosNorm : undefined,
        videoUrl: novoVideoUrl,
        videoDuracaoSeg: novoVideoUrl ? novaDuracao : undefined,
        statusAprovacao: novoStatus,
      };

      if (local) {
        Object.assign(local, atualizado);
      } else {
        lista.unshift(atualizado);
      }
      saveDb(dbCache);

      return res.json({
        servico: atualizado,
        voltouPendente,
        camposAlterados: camposSensiveisMudaram,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao salvar alterações.',
      });
    }
  });

  app.post('/api/profissional/meu-servico/pausar', exigirProfissional, async (req, res) => {
    try {
      const sessao = (
        req as express.Request & { sessaoProfissional?: { servicoId: string } }
      ).sessaoProfissional!;
      const id = sessao.servicoId;
      const pausadoNovo = Boolean(req.body?.pausado);

      const lista = obterListaServicosLocal();
      const local = lista.find((s) => s.id === id);
      const remoto = supabaseAtivo() ? await buscarServicoPorIdSupabase(id) : null;
      if (!remoto && !local) {
        return res.status(404).json({ erro: 'Serviço não encontrado.' });
      }

      if (supabaseAtivo()) {
        const upRes = await atualizarServicoSupabase(id, { pausado: pausadoNovo });
        if (!upRes.ok) {
          return res.status(502).json({
            erro: upRes.erro || 'Não foi possível atualizar a visibilidade do serviço.',
          });
        }
      }

      const atual = remoto ? converterRowParaServico(remoto) : local!;
      const atualizado: ServicoAutonomo = { ...atual, pausado: pausadoNovo };
      if (local) local.pausado = pausadoNovo;
      else lista.unshift(atualizado);
      saveDb(dbCache);

      return res.json({ servico: atualizado });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao pausar/reativar serviço.',
      });
    }
  });

  app.get('/api/publicacoes/minhas', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para ver suas publicações.' });
    }

    let lista: Publicacao[] = [];
    if (supabaseAtivo()) {
      const remotas = await listarPublicacoesPorUsuarioSupabase(sessao.usuarioId);
      if (remotas) {
        lista = remotas;
      } else {
        lista = dbCache.publicacoes.filter(
          (p) => (p.usuarioId || p.comercioId) === sessao.usuarioId
        );
      }
    } else {
      lista = dbCache.publicacoes.filter(
        (p) => (p.usuarioId || p.comercioId) === sessao.usuarioId
      );
    }

    const normalizarTextoMatch = (valor?: string) =>
      String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
    const nomesBatem = (a?: string, b?: string) => {
      const na = normalizarTextoMatch(a);
      const nb = normalizarTextoMatch(b);
      if (!na || !nb) return false;
      if (na === nb) return true;
      const menor = na.length <= nb.length ? na : nb;
      const maior = na.length <= nb.length ? nb : na;
      return menor.length >= 4 && maior.startsWith(`${menor} `);
    };

    type ItemExtraConta = {
      id: string;
      tipo: 'video' | 'catalogo' | 'anuncio';
      titulo: string;
      descricao?: string;
      fotoUrl?: string;
      videoUrl?: string;
      criadoEm: string;
      status: string;
      totalItensCatalogo?: number;
    };
    const itensExtras: ItemExtraConta[] = [];

    // Para contas de Comércio/Colunista, busca também publicações, vídeos, anúncios e catálogos vinculados ao mesmo comércio no Supabase
    if (sessao.tipo !== 'Monetizador') {
      const uSupa = supabaseAtivo()
        ? await buscarUsuarioPorIdSupabase(sessao.usuarioId)
        : null;
      const comLocalBase = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const comerciosAprov = supabaseAtivo() ? await listarComerciosAprovadosSupabase() : [];
      const todosComercios = [...dbCache.comercios];
      for (const ca of comerciosAprov) {
        if (!todosComercios.some((c) => c.id === ca.id)) todosComercios.push(ca);
      }

      const idsVinculados = new Set<string>([sessao.usuarioId]);
      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const pedidosDoComercio = todosPedidos.filter(
        (p) =>
          (p.usuarioId && idsVinculados.has(p.usuarioId)) ||
          (p.comercioId && idsVinculados.has(p.comercioId))
      );

      for (const p of pedidosDoComercio) {
        if (p.comercioId === sessao.usuarioId) idsVinculados.add(p.comercioId);
        if (p.usuarioId === sessao.usuarioId) idsVinculados.add(p.usuarioId);
      }

      const comerciosDoUsuario = todosComercios.filter((c) => idsVinculados.has(c.id));
      const nomesExatosSemId = new Set<string>();
      const addNomeExato = (n?: string) => {
        const l = normalizarTextoMatch(n);
        if (l) nomesExatosSemId.add(l);
      };
      addNomeExato(uSupa?.nome || comLocalBase?.nome);
      for (const p of pedidosDoComercio) addNomeExato(p.nomeComercio);
      for (const c of comerciosDoUsuario) addNomeExato(c.nome);

      const porIdPub = new Map<string, Publicacao>();
      for (const p of lista) {
        if (p?.id) porIdPub.set(p.id, p);
      }

      const todasPublicacoes = supabaseAtivo()
        ? (await listarPublicacoesSupabase()) || dbCache.publicacoes
        : dbCache.publicacoes;

      for (const pub of todasPublicacoes) {
        if (!pub?.id || porIdPub.has(pub.id)) continue;
        const temOwnerId = Boolean(pub.usuarioId || pub.comercioId);
        const matchId =
          (pub.usuarioId && idsVinculados.has(pub.usuarioId)) ||
          (pub.comercioId && idsVinculados.has(pub.comercioId));
        // Somente usa nome exato para publicações legadas sem usuarioId e sem comercioId
        const matchNomeLegado =
          !temOwnerId &&
          pub.autorNome &&
          nomesExatosSemId.has(normalizarTextoMatch(pub.autorNome));
        if (matchId || matchNomeLegado) {
          porIdPub.set(pub.id, pub);
        }
      }
      lista = Array.from(porIdPub.values());

      const fotoLogoPadrao =
        uSupa?.foto || comerciosDoUsuario.find((c) => c.foto)?.foto || '';
      const temVideoNaListaPub = lista.some(
        (p) => p.midiaTipo === 'video' || p.tipo === 'video' || Boolean(p.videoUrl)
      );

      // Vídeos Rubi salvos em pedidos_planos ou comercios
      const videosVistos = new Set<string>();
      for (const p of pedidosDoComercio) {
        const vg = p.videoGerado;
        if (!vg || (!vg.videoUrl && !vg.streamUrl)) continue;
        const chaveV = vg.id || vg.streamUrl || vg.videoUrl;
        if (videosVistos.has(chaveV)) continue;
        videosVistos.add(chaveV);
        const jaNaPub = lista.some(
          (pub) =>
            pub.titulo &&
            vg.titulo &&
            normalizarTextoMatch(pub.titulo) === normalizarTextoMatch(vg.titulo) &&
            (pub.midiaTipo === 'video' || pub.tipo === 'video')
        );
        if (!jaNaPub && (!temVideoNaListaPub || videosVistos.size > 0)) {
          itensExtras.push({
            id: `extra-vid-${vg.id || p.id}`,
            tipo: 'video',
            titulo: vg.titulo || `Vídeo Rubi · ${p.nomeComercio}`,
            descricao: vg.texto || vg.comercioNome || '',
            fotoUrl: vg.posterUrl || vg.logoFoto || fotoLogoPadrao || undefined,
            videoUrl: vg.streamUrl || vg.videoUrl || undefined,
            criadoEm: vg.publicadoEm || p.atualizadoEm || p.criadoEm,
            status: vg.publicadoEm || vg.publicacaoId ? 'Publicado' : 'Salvo na conta',
          });
        }
      }
      for (const c of comerciosDoUsuario) {
        const vg = c.videoRubi;
        if (!vg || (!vg.videoUrl && !vg.streamUrl) || vg.videoInvalido) continue;
        const chaveV = vg.id || vg.streamUrl || vg.videoUrl;
        if (videosVistos.has(chaveV)) continue;
        videosVistos.add(chaveV);
        const jaNaPub = lista.some(
          (pub) =>
            pub.titulo &&
            vg.titulo &&
            normalizarTextoMatch(pub.titulo) === normalizarTextoMatch(vg.titulo) &&
            (pub.midiaTipo === 'video' || pub.tipo === 'video')
        );
        if (!jaNaPub) {
          itensExtras.push({
            id: `extra-comvid-${vg.id || c.id}`,
            tipo: 'video',
            titulo: vg.titulo || `Vídeo Rubi · ${c.nome}`,
            descricao: vg.texto || c.descricao || '',
            fotoUrl: vg.posterUrl || vg.logoFoto || c.foto || fotoLogoPadrao || undefined,
            videoUrl: vg.streamUrl || vg.videoUrl || undefined,
            criadoEm: vg.publicadoEm || c.criadoEm,
            status: 'Publicado',
          });
        }
      }

      // Catálogo Rubi salvo em pedidos_planos ou comercios
      const catalogoMaior =
        pedidosDoComercio
          .filter((p) => Array.isArray(p.catalogo) && p.catalogo.length > 0)
          .sort((a, b) => (b.catalogo?.length || 0) - (a.catalogo?.length || 0))[0] || null;
      const comercioComCatalogo =
        comerciosDoUsuario.find((c) => Array.isArray(c.catalogo) && c.catalogo.length > 0) || null;
      const itensCat =
        (catalogoMaior?.catalogo && catalogoMaior.catalogo.length > 0
          ? catalogoMaior.catalogo
          : comercioComCatalogo?.catalogo) || [];
      if (itensCat.length > 0) {
        const primeiraFotoCat =
          itensCat.find((i) => i.foto)?.foto || fotoLogoPadrao || undefined;
        itensExtras.push({
          id: `extra-cat-${catalogoMaior?.id || comercioComCatalogo?.id || sessao.usuarioId}`,
          tipo: 'catalogo',
          titulo: `Catálogo Digital (${itensCat.length} ${itensCat.length === 1 ? 'item' : 'itens'})`,
          descricao: itensCat
            .slice(0, 3)
            .map((i) => i.nome)
            .filter(Boolean)
            .join(', '),
          fotoUrl: primeiraFotoCat,
          criadoEm:
            catalogoMaior?.atualizadoEm ||
            catalogoMaior?.criadoEm ||
            comercioComCatalogo?.criadoEm ||
            new Date().toISOString(),
          status: 'Publicado',
          totalItensCatalogo: itensCat.length,
        });
      }

      // Anúncio salvo em comercios/pedidos_planos caso ainda não esteja em publicacoes
      for (const p of pedidosDoComercio) {
        const ag = p.anuncioGerado;
        if (!ag || !ag.titulo) continue;
        const jaNaPub = lista.some(
          (pub) =>
            pub.titulo &&
            normalizarTextoMatch(pub.titulo) === normalizarTextoMatch(ag.titulo)
        );
        if (!jaNaPub) {
          itensExtras.push({
            id: `extra-anun-${ag.id || p.id}`,
            tipo: 'anuncio',
            titulo: ag.titulo,
            descricao: ag.texto || '',
            fotoUrl: ag.bannerEmpresas || ag.bannerStatus || fotoLogoPadrao || undefined,
            criadoEm: ag.geradoEm || p.atualizadoEm || p.criadoEm,
            status: 'Publicado',
          });
        }
      }
      for (const c of comerciosDoUsuario) {
        if (!c.anuncioTitulo) continue;
        const jaNaPub = lista.some(
          (pub) =>
            pub.titulo &&
            normalizarTextoMatch(pub.titulo) === normalizarTextoMatch(c.anuncioTitulo)
        );
        const jaNoExtra = itensExtras.some(
          (ex) =>
            ex.tipo === 'anuncio' &&
            normalizarTextoMatch(ex.titulo) === normalizarTextoMatch(c.anuncioTitulo)
        );
        if (!jaNaPub && !jaNoExtra) {
          itensExtras.push({
            id: `extra-comanun-${c.id}`,
            tipo: 'anuncio',
            titulo: c.anuncioTitulo,
            descricao: c.anuncioTexto || c.descricao || '',
            fotoUrl: c.foto || fotoLogoPadrao || undefined,
            criadoEm: c.criadoEm,
            status: 'Publicado',
          });
        }
      }
    }

    const ordenadas = [...lista].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    );
    const extrasOrdenados = [...itensExtras].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    );
    const enriquecidas = (await enriquecerPublicacoesComAutorFoto(ordenadas)).map((p) => ({
      ...p,
      autorNome: corrigirMarcaIndaiaNews(p.autorNome || ''),
      titulo: p.titulo ? corrigirMarcaIndaiaNews(p.titulo) : p.titulo,
      texto: corrigirMarcaIndaiaNews(p.texto || ''),
    }));
    const extrasSanitizados = extrasOrdenados.map((ex) => ({
      ...ex,
      titulo: corrigirMarcaIndaiaNews(ex.titulo || ''),
      descricao: ex.descricao ? corrigirMarcaIndaiaNews(ex.descricao) : ex.descricao,
    }));
    return res.json({ publicacoes: enriquecidas, itensExtras: extrasSanitizados });
  });

  app.post('/api/cupom-do-dia/resgatar', async (req, res) => {
    const { visitanteId, comercioId, comercioNome } = req.body ?? {};
    const hoje = dataHojeIndaiatuba();
    const sessao = extrairSessaoUsuario(req);
    const visitante =
      typeof visitanteId === 'string' && visitanteId.trim()
        ? visitanteId.trim().slice(0, 80)
        : `visitante-${Date.now()}`;

    const lista = Array.isArray(dbCache.cupomResgates) ? dbCache.cupomResgates : [];
    const existente = lista.find((r) => r.visitanteId === visitante && r.data === hoje);
    if (existente) {
      const totalResgatesHoje = lista.filter((r) => r.data === hoje).length;
      return res.json({ resgate: existente, totalResgatesHoje });
    }

    const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
    const novo: CupomResgate = {
      codigo: `IND-${sufixo}`,
      visitanteId: visitante,
      comercioId: String(comercioId || 'com-1').slice(0, 60),
      comercioNome: String(comercioNome || 'Comércio de Indaiatuba').slice(0, 100),
      data: hoje,
      criadoEm: new Date().toISOString(),
    };
    dbCache.cupomResgates = [novo, ...lista].slice(0, 500);
    addTempoReal(`Cupom do Dia resgatado para ${novo.comercioNome}`);
    if (sessao?.usuarioId) {
      const alvoExtrato =
        obterListaMonetizadores().find((m) => m.id === sessao.usuarioId) ||
        obterListaComerciosAuth().find((c) => c.id === sessao.usuarioId);
      if (alvoExtrato) {
        adicionarMovimentoExtrato(alvoExtrato, {
          origem: 'Cupom',
          descricao: `Cupom do Dia resgatado: ${novo.comercioNome} (${novo.codigo})`,
          valor: 0,
          status: 'liberado',
          data: novo.criadoEm,
        });
      }
    }
    saveDb(dbCache);
    await salvarCupomResgateSupabase(novo, sessao?.usuarioId);

    const totalResgatesHoje = dbCache.cupomResgates.filter((r) => r.data === hoje).length;
    return res.status(201).json({ resgate: novo, totalResgatesHoje });
  });

  app.post('/api/sorteio-relampago/participar', async (req, res) => {
    const { visitanteId } = req.body ?? {};
    const hoje = dataHojeIndaiatuba();
    const sessao = extrairSessaoUsuario(req);
    garantirDiaAtualSorteio();
    const visitante =
      typeof visitanteId === 'string' && visitanteId.trim()
        ? visitanteId.trim().slice(0, 80)
        : `visitante-${Date.now()}`;

    const atual =
      (supabaseAtivo() ? await buscarSorteioConfigHojeSupabase(hoje) : null) ||
      (dbCache.sorteioRelampago?.data === hoje && dbCache.sorteioRelampago?.premio?.trim()
        ? dbCache.sorteioRelampago
        : null);
    if (!atual) {
      return res.status(404).json({ erro: 'Nenhum Sorteio Relâmpago ativo hoje.' });
    }
    const jaParticipa = atual.participantesIds.includes(visitante);
    if (!jaParticipa) {
      atual.participantesIds = [...atual.participantesIds, visitante];
      atual.totalParticipantes = atual.participantesIds.length;
      dbCache.sorteioRelampago = atual;
      if (sessao?.usuarioId) {
        const alvoSorteio =
          obterListaMonetizadores().find((m) => m.id === sessao.usuarioId) ||
          obterListaComerciosAuth().find((c) => c.id === sessao.usuarioId);
        if (alvoSorteio) {
          adicionarMovimentoExtrato(alvoSorteio, {
            origem: 'Sorteio',
            descricao: `Participação no Sorteio Relâmpago (${atual.premio})`,
            valor: 0,
            status: 'liberado',
          });
        }
      }
      saveDb(dbCache);
      await salvarSorteioParticipacaoSupabase(atual, visitante, sessao?.usuarioId);
    }

    return res.status(jaParticipa ? 200 : 201).json({
      participando: true,
      sorteioRelampago: atual,
    });
  });

  app.get('/api/visitas', (_req, res) => {
    res.json(obterResumoVisitas(0));
  });

  app.post('/api/visitas/registrar', (req, res) => {
    const { visitanteId, tabId } = req.body ?? {};
    const tab = typeof tabId === 'string' && tabId.trim() ? tabId.trim().slice(0, 80) : '';
    const visitante =
      typeof visitanteId === 'string' && visitanteId.trim()
        ? visitanteId.trim().slice(0, 80)
        : tab;

    if (tab) {
      sessoesOnline.set(tab, Date.now());
    }

    let alterou = garantirDiaAtualVisitas();
    const registros = dbCache.visitas!;
    const listaIds = Array.isArray(registros.visitantesHojeIds)
      ? registros.visitantesHojeIds
      : [];

    if (visitante && !listaIds.includes(visitante)) {
      registros.visitantesHojeIds = [...listaIds, visitante].slice(-5000);
      registros.visitasHoje = (registros.visitasHoje || 0) + 1;
      registros.totalVisitas = (registros.totalVisitas || 0) + 1;
      alterou = true;
    }

    if (alterou) {
      saveDb(dbCache);
    }

    return res.json(obterResumoVisitas(tab ? 1 : 0));
  });

  app.post('/api/visitas/heartbeat', (req, res) => {
    const { tabId } = req.body ?? {};
    const tab = typeof tabId === 'string' && tabId.trim() ? tabId.trim().slice(0, 80) : '';
    if (tab) {
      sessoesOnline.set(tab, Date.now());
    }
    return res.json(obterResumoVisitas(tab ? 1 : 0));
  });

  app.post('/api/visitas/sair', (req, res) => {
    const { tabId } = req.body ?? {};
    if (typeof tabId === 'string' && tabId.trim()) {
      sessoesOnline.delete(tabId.trim().slice(0, 80));
    }
    return res.status(204).end();
  });

  app.post('/api/comercios', async (req, res) => {
    const {
      nome,
      login,
      whatsapp,
      email,
      senha,
      categoria,
      endereco,
      bairro,
      descricao,
      foto,
      codigoIndicador,
      indicadoPor,
      representanteCodigo,
      planoEscolhido,
      formaPagamento,
    } = req.body ?? {};
    if (!nome || !whatsapp || !categoria || !endereco || !descricao) {
      return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios do cadastro.' });
    }

    const nomeLimpo = String(nome).trim().slice(0, 100);
    const loginLimpo = String(login || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .slice(0, 40);
    const whatsappLimpo = String(whatsapp).trim().slice(0, 30);
    const emailLimpo = String(email || '').trim().toLowerCase().slice(0, 120);
    const senhaStr = typeof senha === 'string' ? senha : '';

    if (loginLimpo.length < 3) {
      return res.status(400).json({
        erro: 'Informe um login com pelo menos 3 caracteres (sem espaços).',
      });
    }
    if (normalizarDigitsWhatsapp(whatsappLimpo).length < 8) {
      return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
    }
    if (!emailLimpo || !emailLimpo.includes('@')) {
      return res.status(400).json({ erro: 'Informe um e-mail válido para concluir o cadastro.' });
    }
    if (senhaStr.length < 4) {
      return res.status(400).json({
        erro: 'Informe uma senha com pelo menos 4 caracteres para seu acesso.',
      });
    }

    const validacaoFoto = validarUrlFotoPerfil(foto);
    if (!validacaoFoto.valida) {
      return res.status(400).json({
        erro: 'Formato de foto inválido. Escolha outra imagem da galeria (PNG, JPG ou WEBP).',
      });
    }

    const dupLocal = buscarDuplicidadeLocal({
      email: emailLimpo,
      whatsapp: whatsappLimpo,
      login: loginLimpo,
    });
    if (dupLocal) {
      return res.status(409).json({ erro: dupLocal });
    }

    const dupSupa = await buscarDuplicidadeUsuarioSupabase({
      email: emailLimpo,
      whatsapp: whatsappLimpo,
      login: loginLimpo,
    });
    if (dupSupa) {
      return res.status(409).json({ erro: dupSupa.erro });
    }

    const offsetLat = ((dbCache.comercios.length % 7) - 3) * 0.0032;
    const offsetLng = ((dbCache.comercios.length % 5) - 2) * 0.0038;
    const comercioId = `com-${Date.now()}`;
    const criadoEm = new Date().toISOString();

    const codComExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
      login: loginLimpo,
      email: emailLimpo,
      whatsapp: whatsappLimpo,
    });
    const usadosCom = codComExistente ? new Set<string>() : await coletarCodigosIndicacaoUsadosAsync();
    const codigoIndicacao =
      codComExistente || gerarCodigoIndicacaoUnico(nomeLimpo, usadosCom, 'C');
    obterMapaCodigosIndicacaoCache()[`usr:${comercioId}`] = codigoIndicacao;

    const fotoLimpa = validacaoFoto.valor || '';

    const codigosRes = await validarCodigosIndicacaoERep({
      codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
      representanteCodigoRaw: representanteCodigo,
      autoCodigoProibido: codigoIndicacao,
    });
    if (!codigosRes.ok) {
      return res.status(400).json({ erro: codigosRes.erro, campo: codigosRes.campo });
    }
    const repCodigoConfirmado = codigosRes.representanteCodigo;
    const indicadoPorConfirmado = codigosRes.codigoIndicador;

    const novoComercio: Comercio = {
      id: comercioId,
      nome: nomeLimpo,
      whatsapp: whatsappLimpo,
      categoria,
      endereco: String(endereco).trim().slice(0, 180),
      bairro: String(bairro || 'Centro').trim().slice(0, 80),
      descricao: String(descricao).trim().slice(0, 600),
      foto: fotoLimpa,
      lat: -23.0905 + offsetLat,
      lng: -47.213 + offsetLng,
      indicadoPor: indicadoPorConfirmado,
      representanteCodigo: repCodigoConfirmado,
      codigoIndicacao,
      statusAprovacao: 'pendente',
      criadoEm,
    };

    const novaPublicacao: Publicacao = {
      id: `pub-${Date.now()}`,
      tipo: 'comercio',
      usuarioId: novoComercio.id,
      comercioId: novoComercio.id,
      autorNome: novoComercio.nome,
      categoria: novoComercio.categoria,
      whatsapp: novoComercio.whatsapp,
      endereco: novoComercio.endereco,
      titulo: `Novo comércio em Indaiatuba: ${novoComercio.nome}`,
      texto: novoComercio.descricao,
      midiaTipo: novoComercio.foto ? 'foto' : 'nenhum',
      midiaUrl: novoComercio.foto || undefined,
      curtidas: 0,
      amei: 0,
      apoiar: 0,
      visualizacoes: 1,
      blocos100ViewsCreditados: 0,
      comentarios: [],
      criadoEm,
    };

    const senhaHashComercio = hashSenha(senhaStr);

    const usuarioRow: UsuarioSupabaseRow = {
      id: novoComercio.id,
      nome: novoComercio.nome,
      login: loginLimpo,
      whatsapp: novoComercio.whatsapp,
      email: emailLimpo,
      senha: senhaHashComercio,
      codigo_indicacao: codigoIndicacao,
      indicado_por: indicadoPorConfirmado || null,
      representante_codigo: repCodigoConfirmado || null,
      saldo: 0,
      tipo: 'Comercio',
      cidade: 'Indaiatuba',
      categoria: novoComercio.categoria,
      endereco: novoComercio.endereco,
      bairro: novoComercio.bairro,
      descricao: novoComercio.descricao,
      foto: fotoLimpa || null,
      lat: novoComercio.lat,
      lng: novoComercio.lng,
      status_aprovacao: 'pendente',
      data_cadastro: criadoEm,
    };

    const resSupa = await salvarUsuarioSupabase(usuarioRow);
    if (!resSupa.ok) {
      return res.status(502).json({
        erro: resSupa.erro || 'Não foi possível salvar seu cadastro no Supabase.',
      });
    }

    const listaComAuth = obterListaComerciosAuth();
    listaComAuth.unshift({
      id: comercioId,
      login: loginLimpo,
      email: emailLimpo,
      senhaHash: senhaHashComercio,
      foto: fotoLimpa || undefined,
      codigoIndicacao,
      indicadoPor: indicadoPorConfirmado,
      saldo: 0,
      saldoPendente: 0,
      pontosMes: 0,
      missoesConcluidasHoje: [],
      dataMissoes: dataHojeIndaiatuba(),
      extrato: [],
    });

    let pedidoPlanoCriado: PedidoPlano | null = null;
    const planoEscolhaNorm =
      planoEscolhido === 'rubi' || planoEscolhido === 'ouro' ? planoEscolhido : null;
    if (planoEscolhaNorm) {
      const formaEscolha: 'pix' | 'cartao' = formaPagamento === 'cartao' ? 'cartao' : 'pix';
      const listaConfigs = Array.isArray(dbCache.planosConfig) && dbCache.planosConfig.length > 0
        ? dbCache.planosConfig
        : PLANOS_CONFIG_PADRAO;
      const cfgPlano = listaConfigs.find((c) => c.id === planoEscolhaNorm);
      const valorEscolhido =
        formaEscolha === 'cartao'
          ? cfgPlano?.parcelado || (planoEscolhaNorm === 'rubi' ? '12x de R$ 49,90' : '6x de R$ 49,90')
          : cfgPlano?.valorPix || (planoEscolhaNorm === 'rubi' ? 'R$ 598,80' : 'R$ 299,40');
      const dtVencBase = new Date(criadoEm);
      const dtVenc = Number.isNaN(dtVencBase.getTime()) ? new Date() : dtVencBase;
      dtVenc.setMonth(dtVenc.getMonth() + (planoEscolhaNorm === 'rubi' ? 12 : 6));
      const vencimentoIso = dtVenc.toISOString();

      pedidoPlanoCriado = {
        id: `ped-${Date.now()}`,
        plano: planoEscolhaNorm === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
        planoTipo: planoEscolhaNorm,
        formaPagamento: formaEscolha,
        valor: valorEscolhido,
        nomeComercio: novoComercio.nome,
        whatsapp: novoComercio.whatsapp,
        comercioId: novoComercio.id,
        usuarioId: novoComercio.id,
        indicadoPor: indicadoPorConfirmado,
        representanteCodigo: repCodigoConfirmado,
        status: 'aguardando_pagamento',
        pago: false,
        catalogo: [],
        criadoEm,
        vencimentoEm: vencimentoIso,
        atualizadoEm: criadoEm,
      };

      if (supabaseAtivo()) {
        const linhaPedido: PedidoPlanoSupabaseRow = {
          id: pedidoPlanoCriado.id,
          comercio_id: pedidoPlanoCriado.comercioId || null,
          usuario_id: pedidoPlanoCriado.usuarioId || null,
          nome_comercio: pedidoPlanoCriado.nomeComercio,
          whatsapp: pedidoPlanoCriado.whatsapp,
          plano: pedidoPlanoCriado.plano,
          plano_tipo: planoEscolhaNorm,
          valor: pedidoPlanoCriado.valor,
          forma_pagamento: pedidoPlanoCriado.formaPagamento,
          indicado_por: pedidoPlanoCriado.indicadoPor || null,
          representante_codigo: pedidoPlanoCriado.representanteCodigo || null,
          status: 'aguardando_pagamento',
          pago: false,
          catalogo: [],
          criado_em: pedidoPlanoCriado.criadoEm,
          ativado_em: null,
          atualizado_em: criadoEm,
        };
        let resPed = await salvarPedidoPlanoSupabase(linhaPedido);
        if (!resPed.ok && resPed.erro?.toLowerCase().includes('pago')) {
          const { pago: _omit, ...semPago } = linhaPedido;
          await salvarPedidoPlanoSupabase(semPago);
        }
      }

      const listaPedidos = Array.isArray((dbCache as unknown as Record<string, unknown>).pedidosPlanos)
        ? ((dbCache as unknown as Record<string, unknown>).pedidosPlanos as PedidoPlano[])
        : [];
      (dbCache as unknown as Record<string, unknown>).pedidosPlanos = [
        pedidoPlanoCriado,
        ...listaPedidos,
      ].slice(0, 200);
    }

    dbCache.comercios = [novoComercio, ...dbCache.comercios];
    dbCache.publicacoes = [novaPublicacao, ...dbCache.publicacoes];
    addTempoReal(`${novoComercio.nome} acabou de se cadastrar em ${novoComercio.categoria}`);
    addTempoRealIA(
      'Comércios',
      `Novo comércio: ${novoComercio.nome}`,
      `${novoComercio.categoria} no bairro ${novoComercio.bairro}. ${novoComercio.descricao.slice(0, 120)}`
    );
    saveDb(dbCache);
    await salvarPublicacaoSupabase(novaPublicacao, novoComercio.id);

    const tokenUsuario = criarTokenUsuario(novoComercio.id, 'Comercio');
    emitirCookieSessao(req, res, novoComercio.id, 'Comercio');
    const fundo = obterFundoMonetizacao();

    return res.status(201).json({
      comercio: novoComercio,
      publicacao: novaPublicacao,
      pedidoPlano: pedidoPlanoCriado,
      tempoRealIA: dbCache.tempoRealIA,
      tokenUsuario,
      topGanhadores: await obterTopGanhadoresComSupabase(),
      usuario: {
        id: novoComercio.id,
        tipo: 'Comercio',
        nome: novoComercio.nome,
        login: loginLimpo,
        email: emailLimpo,
        whatsapp: novoComercio.whatsapp,
        cidade: 'Indaiatuba',
        foto: fotoLimpa || undefined,
        codigoIndicacao,
        saldo: 0,
        saldoPendente: 0,
        pontosMes: 0,
        saldoEstimadoMes: 0,
        mesReferencia: fundo.mesReferencia,
        totalPontosMes: fundo.totalPontosMes,
        extrato: [],
      },
    });
  });

  app.post('/api/publicacoes', async (req, res) => {
    const sessaoPub = extrairSessaoUsuario(req);
    if (!sessaoPub?.usuarioId) {
      return res.status(401).json({
        erro: 'Você precisa entrar ou fazer seu cadastro antes de publicar no Portal.',
      });
    }

    const body = req.body ?? {};
    const modoPublicacao = body.modoPublicacao === 'publicacao' ? 'publicacao' : 'comercio';
    const tipo = body.tipo;
    const tiposPermitidos = ['comercio', 'anuncio', 'video', 'colunista', 'voz_do_povo'];
    if (!tiposPermitidos.includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo de publicação inválido.' });
    }

    const perfilAutor = resolverPerfilAutorLocal(sessaoPub.usuarioId);
    let nomeAutorResolvido = perfilAutor.nome || '';
    let fotoAutorResolvida = perfilAutor.foto || '';
    if ((!nomeAutorResolvido || !fotoAutorResolvida) && supabaseAtivo()) {
      const rowAutor = await buscarUsuarioPorIdSupabase(sessaoPub.usuarioId);
      if (rowAutor) {
        nomeAutorResolvido = nomeAutorResolvido || rowAutor.nome || '';
        fotoAutorResolvida = fotoAutorResolvida || rowAutor.foto || '';
      }
    }

    const autorNomeFinal =
      modoPublicacao === 'publicacao'
        ? (nomeAutorResolvido || String(body.autorNome || '').trim() || 'Morador de Indaiatuba').slice(0, 100)
        : String(body.autorNome || '').trim().slice(0, 100);

    if (!autorNomeFinal || !body.texto || !String(body.texto).trim()) {
      return res.status(400).json({
        erro:
          modoPublicacao === 'publicacao'
            ? 'Preencha a descrição da sua publicação.'
            : 'Informe o nome e a descrição do anúncio.',
      });
    }

    if (tipo === 'voz_do_povo') {
      const textoCheck = `${autorNomeFinal} ${String(body.bairro || '')} ${String(body.texto || '')}`;
      const modVoz = verificarXingamentoOuOfensaTexto(textoCheck);
      if (!modVoz.permitido) {
        return res.status(400).json({
          erro:
            modVoz.motivo ||
            'Publicação bloqueada: não são permitidos xingamentos ou ofensas na Voz do Povo.',
        });
      }
    }

    if (modoPublicacao === 'publicacao' && !String(body.titulo || '').trim()) {
      return res.status(400).json({ erro: 'Preencha o título da sua publicação.' });
    }

    const urlMidia =
      typeof body.midiaUrl === 'string' && body.midiaUrl.trim() ? body.midiaUrl.trim() : '';
    const urlVideo =
      typeof body.videoUrl === 'string' && body.videoUrl.trim() ? body.videoUrl.trim() : '';
    const midiaTipoResolvido: 'foto' | 'video' | 'nenhum' =
      body.midiaTipo === 'video' && (urlMidia || urlVideo)
        ? 'video'
        : urlVideo
        ? 'video'
        : urlMidia
        ? 'foto'
        : 'nenhum';

    if (
      sessaoPub.tipo !== 'Monetizador' &&
      tipo !== 'voz_do_povo' &&
      midiaTipoResolvido === 'video'
    ) {
      const planoAtual = await obterMeuPlanoUsuario({ usuarioId: sessaoPub.usuarioId });
      if (planoAtual.planoAtivo === 'ouro' || (modoPublicacao === 'comercio' && planoAtual.planoAtivo !== 'rubi')) {
        return res.status(403).json({
          erro: 'Vídeo exclusivo do Plano Rubi.',
        });
      }
    }

    const nova: Publicacao = {
      id: `pub-${Date.now()}`,
      tipo:
        modoPublicacao === 'publicacao'
          ? midiaTipoResolvido === 'video'
            ? 'video'
            : 'anuncio'
          : tipo,
      usuarioId: sessaoPub.usuarioId,
      comercioId:
        modoPublicacao === 'publicacao'
          ? undefined
          : body.comercioId
          ? String(body.comercioId)
          : undefined,
      autorNome: autorNomeFinal,
      categoria: body.categoria ? String(body.categoria).trim().slice(0, 60) : undefined,
      profissao: body.profissao ? String(body.profissao).trim().slice(0, 80) : undefined,
      bairro: body.bairro ? String(body.bairro).trim().slice(0, 80) : undefined,
      subtipoVoz:
        body.subtipoVoz === 'Reclamação' || body.subtipoVoz === 'Elogio'
          ? body.subtipoVoz
          : undefined,
      whatsapp:
        modoPublicacao === 'publicacao'
          ? undefined
          : body.whatsapp
          ? String(body.whatsapp).trim().slice(0, 30)
          : undefined,
      endereco:
        modoPublicacao === 'publicacao'
          ? undefined
          : body.endereco
          ? String(body.endereco).trim().slice(0, 180)
          : undefined,
      titulo: body.titulo
        ? corrigirMarcaIndaiaNews(String(body.titulo).trim()).slice(0, 140)
        : undefined,
      texto: corrigirMarcaIndaiaNews(String(body.texto).trim()).slice(0, 1200),
      precoPromocao:
        modoPublicacao === 'publicacao'
          ? undefined
          : body.precoPromocao
          ? String(body.precoPromocao).trim().slice(0, 60)
          : undefined,
      midiaTipo: midiaTipoResolvido,
      midiaUrl:
        urlMidia || (urlVideo && midiaTipoResolvido === 'video' ? urlVideo : undefined),
      videoUrl: urlVideo || (midiaTipoResolvido === 'video' ? urlMidia : undefined),
      videoRoteiro: Array.isArray(body.videoRoteiro) ? body.videoRoteiro.slice(0, 4) : undefined,
      curtidas: 0,
      amei: 0,
      apoiar: 0,
      visualizacoes: 0,
      blocos100ViewsCreditados: 0,
      comentarios: [],
      criadoEm: new Date().toISOString(),
    };

    if (supabaseAtivo()) {
      const resSupa = await salvarPublicacaoSupabaseResultado(nova, sessaoPub.usuarioId);
      if (!resSupa.ok) {
        return res.status(502).json({
          erro: resSupa.erro || 'Não foi possível salvar sua publicação no Supabase.',
        });
      }
    }

    const visitanteAutor =
      typeof body.visitanteId === 'string' && body.visitanteId.trim().length >= 4
        ? body.visitanteId.trim().slice(0, 80)
        : '';
    if (visitanteAutor) {
      obterMapaAutoresVisitantesPorPub()[nova.id] = visitanteAutor;
    }

    let comerciosAtualizados: Comercio[] | undefined;
    if (modoPublicacao !== 'publicacao') {
      const targetId =
        typeof body.comercioId === 'string' && body.comercioId.trim()
          ? body.comercioId.trim()
          : sessaoPub.usuarioId;
      const idx = dbCache.comercios.findIndex((c) => c.id === targetId);
      if (idx >= 0) {
        dbCache.comercios[idx] = {
          ...dbCache.comercios[idx],
          anuncioTitulo: nova.titulo || dbCache.comercios[idx].anuncioTitulo,
          anuncioTexto: nova.texto || dbCache.comercios[idx].anuncioTexto,
          anuncioPreco: nova.precoPromocao || dbCache.comercios[idx].anuncioPreco,
          foto:
            nova.midiaTipo === 'foto' && nova.midiaUrl
              ? nova.midiaUrl
              : dbCache.comercios[idx].foto,
          criadoEm: nova.criadoEm,
        };
      }
      if (supabaseAtivo()) {
        const patchUsuario: Partial<UsuarioSupabaseRow> = {
          anuncio_titulo: nova.titulo || null,
          anuncio_texto: nova.texto || null,
          anuncio_preco: nova.precoPromocao || null,
          ...(nova.categoria ? { categoria: nova.categoria } : {}),
        };
        if (nova.midiaTipo === 'foto' && nova.midiaUrl && sessaoPub.tipo !== 'Monetizador') {
          patchUsuario.foto = nova.midiaUrl;
        }
        await atualizarUsuarioSupabaseResultado(sessaoPub.usuarioId, patchUsuario);
        comerciosAtualizados = await listarComerciosAprovadosSupabase();
      }
    }

    const novaParaResposta: Publicacao = {
      ...nova,
      ...(fotoAutorResolvida ? { autorFoto: fotoAutorResolvida } : {}),
    };

    dbCache.publicacoes = [nova, ...dbCache.publicacoes];
    invalidarCacheReconciliacaoPontos();
    if (tipo === 'voz_do_povo') {
      const temMidia = Boolean(nova.midiaUrl) || Boolean(nova.videoUrl);
      const rotuloMidia =
        nova.midiaUrl && nova.videoUrl
          ? 'com foto e vídeo'
          : nova.videoUrl
          ? 'com vídeo'
          : nova.midiaUrl
          ? 'com foto'
          : '';
      addTempoReal(
        `Nova manifestação na Voz do Povo ${rotuloMidia ? `${rotuloMidia} ` : ''}(${nova.bairro || 'Indaiatuba'})`
      );
      addTempoRealIA(
        'Voz do Povo',
        temMidia
          ? `Voz do Povo em Destaque (${rotuloMidia}) · ${nova.bairro || 'Indaiatuba'}`
          : `${nova.subtipoVoz || 'Manifestação'} em ${nova.bairro || 'Indaiatuba'}`,
        nova.texto.slice(0, 160)
      );
    } else if (tipo === 'colunista') {
      addTempoReal(`${nova.autorNome} publicou um novo artigo em Colunistas`);
      addTempoRealIA(
        'Comércios',
        nova.titulo || `Coluna de ${nova.autorNome}`,
        nova.texto.slice(0, 160)
      );
    } else if (modoPublicacao === 'publicacao') {
      addTempoReal(`${nova.autorNome} fez uma nova publicação no feed`);
      addTempoRealIA(
        'Comércios',
        nova.titulo || `Publicação de ${nova.autorNome}`,
        nova.texto.slice(0, 160)
      );
    } else if (tipo === 'video') {
      addTempoReal(`${nova.autorNome} enviou um vídeo curto comercial`);
      addTempoRealIA(
        'Promoções',
        nova.titulo || `Vídeo novo de ${nova.autorNome}`,
        nova.texto.slice(0, 160)
      );
    } else {
      addTempoReal(`${nova.autorNome} publicou um novo anúncio no portal`);
      addTempoRealIA(
        'Promoções',
        nova.titulo || `Oferta de ${nova.autorNome}`,
        `${nova.precoPromocao ? `${nova.precoPromocao} · ` : ''}${nova.texto.slice(0, 140)}`
      );
    }

    saveDb(dbCache);
    return res.status(201).json({
      publicacao: novaParaResposta,
      ...(Array.isArray(comerciosAtualizados) ? { comercios: comerciosAtualizados } : {}),
      tempoReal: dbCache.tempoReal,
      tempoRealIA: dbCache.tempoRealIA,
    });
  });

  app.put('/api/publicacoes/extra', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para editar este item.' });
    }
    const { tipo, tituloAnterior, titulo, descricao, fotoUrl, videoUrl } = req.body ?? {};
    const tituloLimpo = corrigirMarcaIndaiaNews(String(titulo || '').trim()).slice(0, 140);
    const descLimpa = corrigirMarcaIndaiaNews(String(descricao || '').trim()).slice(0, 1200);
    if (!tituloLimpo) {
      return res.status(400).json({ erro: 'Informe o título.' });
    }
    const normalizarCmp = (v?: string) =>
      String(v || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    const titAntNorm = normalizarCmp(tituloAnterior);

    try {
      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const pedidosUser = todosPedidos.filter(
        (p) => p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId
      );
      for (const ped of pedidosUser) {
        if (tipo === 'video' && ped.videoGerado) {
          const bate = !titAntNorm || normalizarCmp(ped.videoGerado.titulo) === titAntNorm;
          if (bate) {
            const videoAtualizado = {
              ...ped.videoGerado,
              titulo: tituloLimpo,
              texto: descLimpa || ped.videoGerado.texto,
              ...(fotoUrl ? { posterUrl: String(fotoUrl).trim(), logoFoto: String(fotoUrl).trim() } : {}),
              ...(videoUrl ? { videoUrl: String(videoUrl).trim() } : {}),
            };
            await atualizarPedidoPlanoSupabase(ped.id, { video_gerado: videoAtualizado as unknown as Record<string, unknown> });
          }
        } else if (tipo === 'anuncio' && ped.anuncioGerado) {
          const bate = !titAntNorm || normalizarCmp(ped.anuncioGerado.titulo) === titAntNorm;
          if (bate) {
            const anuncioAtualizado = {
              ...ped.anuncioGerado,
              titulo: tituloLimpo,
              texto: descLimpa || ped.anuncioGerado.texto,
              ...(fotoUrl ? { bannerEmpresas: String(fotoUrl).trim() } : {}),
            };
            await atualizarPedidoPlanoSupabase(ped.id, { anuncio_gerado: anuncioAtualizado as unknown as Record<string, unknown> });
          }
        }
      }

      dbCache.comercios = dbCache.comercios.map((c) => {
        if (c.id !== sessao.usuarioId && !pedidosUser.some((p) => p.comercioId === c.id)) {
          return c;
        }
        if (tipo === 'video' && c.videoRubi) {
          return {
            ...c,
            videoRubi: {
              ...c.videoRubi,
              titulo: tituloLimpo,
              texto: descLimpa || c.videoRubi.texto,
              ...(fotoUrl ? { posterUrl: String(fotoUrl).trim(), logoFoto: String(fotoUrl).trim() } : {}),
              ...(videoUrl ? { videoUrl: String(videoUrl).trim() } : {}),
            },
          };
        }
        if (tipo === 'anuncio') {
          return {
            ...c,
            anuncioTitulo: tituloLimpo,
            anuncioTexto: descLimpa || c.anuncioTexto,
            ...(fotoUrl ? { foto: String(fotoUrl).trim() } : {}),
          };
        }
        return c;
      });
      saveDb(dbCache);
      return res.json({ ok: true, comercios: dbCache.comercios });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar item.',
      });
    }
  });

  app.delete('/api/publicacoes/extra', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para excluir este item.' });
    }
    const { tipo, titulo, videoUrl } = req.body ?? {};
    const normalizarCmp = (v?: string) =>
      String(v || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    const titNorm = normalizarCmp(titulo);

    try {
      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const pedidosUser = todosPedidos.filter(
        (p) => p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId
      );
      const idsComercio = new Set<string>([sessao.usuarioId]);
      for (const ped of pedidosUser) {
        if (ped.comercioId) idsComercio.add(ped.comercioId);
        if (tipo === 'video' && ped.videoGerado) {
          const bate =
            (videoUrl && ped.videoGerado.videoUrl === videoUrl) ||
            (titNorm && normalizarCmp(ped.videoGerado.titulo) === titNorm) ||
            !titNorm;
          if (bate) {
            await atualizarPedidoPlanoSupabase(ped.id, { video_gerado: null });
          }
        } else if (tipo === 'catalogo') {
          await atualizarPedidoPlanoSupabase(ped.id, { catalogo: [] });
        } else if (tipo === 'anuncio' && ped.anuncioGerado) {
          const bate = !titNorm || normalizarCmp(ped.anuncioGerado.titulo) === titNorm;
          if (bate) {
            await atualizarPedidoPlanoSupabase(ped.id, { anuncio_gerado: null });
          }
        }
      }

      dbCache.comercios = dbCache.comercios.map((c) => {
        if (!idsComercio.has(c.id)) return c;
        if (tipo === 'video') {
          return { ...c, videoRubi: null };
        }
        if (tipo === 'catalogo') {
          return { ...c, catalogo: [] };
        }
        if (tipo === 'anuncio') {
          return { ...c, anuncioTitulo: undefined, anuncioTexto: undefined };
        }
        return c;
      });
      saveDb(dbCache);
      return res.json({ ok: true, comercios: dbCache.comercios });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao excluir item.',
      });
    }
  });

  app.put('/api/publicacoes/:id', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para editar sua publicação.' });
    }

    const { id } = req.params;
    let pub = dbCache.publicacoes.find((p) => p.id === id);
    if (!pub && supabaseAtivo()) {
      pub = (await buscarPublicacaoPorIdSupabase(id)) || undefined;
    }
    if (!pub) {
      return res.status(404).json({ erro: 'Publicação não encontrada.' });
    }

    const donoId = pub.usuarioId || pub.comercioId;
    let autorizado = Boolean(donoId && donoId === sessao.usuarioId);
    if (!autorizado && donoId && supabaseAtivo()) {
      const todosPeds = await listarTodosPedidosPlanosSincronizados();
      autorizado = todosPeds.some(
        (p) =>
          (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId) &&
          (p.comercioId === donoId || p.usuarioId === donoId)
      );
    }
    if (!autorizado) {
      return res.status(403).json({ erro: 'Você só pode editar suas próprias publicações.' });
    }

    const body = req.body ?? {};
    const tituloLimpo =
      typeof body.titulo === 'string'
        ? corrigirMarcaIndaiaNews(body.titulo.trim()).slice(0, 140)
        : corrigirMarcaIndaiaNews(pub.titulo || '');
    const textoLimpo =
      typeof body.texto === 'string'
        ? corrigirMarcaIndaiaNews(body.texto.trim()).slice(0, 1200)
        : '';
    const categoriaLimpa =
      typeof body.categoria === 'string' ? body.categoria.trim().slice(0, 60) : '';

    if (!textoLimpo) {
      return res.status(400).json({ erro: 'A descrição não pode ficar vazia.' });
    }

    const urlMidia =
      typeof body.midiaUrl === 'string' ? body.midiaUrl.trim() : pub.midiaUrl || '';
    const urlVideo =
      typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';

    let midiaTipoAtualizado: 'foto' | 'video' | 'nenhum' = pub.midiaTipo;
    let midiaUrlAtualizada: string | undefined = pub.midiaUrl;
    let videoUrlAtualizada: string | undefined = pub.videoUrl;

    if (body.midiaUrl !== undefined || body.midiaTipo !== undefined) {
      if (!urlMidia && !urlVideo) {
        midiaTipoAtualizado = 'nenhum';
        midiaUrlAtualizada = undefined;
        videoUrlAtualizada = undefined;
      } else if (body.midiaTipo === 'video') {
        midiaTipoAtualizado = 'video';
        midiaUrlAtualizada = urlMidia || urlVideo;
        videoUrlAtualizada = urlVideo || urlMidia;
      } else {
        midiaTipoAtualizado = 'foto';
        midiaUrlAtualizada = urlMidia;
        videoUrlAtualizada = undefined;
      }
    }

    if (
      sessao.tipo !== 'Monetizador' &&
      pub.tipo !== 'voz_do_povo' &&
      midiaTipoAtualizado === 'video'
    ) {
      const planoAtual = await obterMeuPlanoUsuario({ usuarioId: sessao.usuarioId });
      if (planoAtual.planoAtivo === 'ouro') {
        return res.status(403).json({
          erro: 'Vídeo exclusivo do Plano Rubi.',
        });
      }
    }

    // Preserva integralmente usuarioId, curtidas, amei, apoiar, visualizacoes, blocos100ViewsCreditados e comentarios
    const atualizada: Publicacao = {
      ...pub,
      autorNome: corrigirMarcaIndaiaNews(pub.autorNome || ''),
      titulo: tituloLimpo || undefined,
      texto: textoLimpo,
      categoria: categoriaLimpa || undefined,
      midiaTipo: midiaTipoAtualizado,
      midiaUrl: midiaUrlAtualizada,
      videoUrl: videoUrlAtualizada,
    };

    if (supabaseAtivo()) {
      const resSupa = await atualizarPublicacaoSupabaseResultado(atualizada);
      if (!resSupa.ok) {
        return res.status(502).json({
          erro: resSupa.erro || 'Não foi possível atualizar a publicação no Supabase.',
        });
      }
    }

    const idx = dbCache.publicacoes.findIndex((p) => p.id === id);
    if (idx >= 0) {
      dbCache.publicacoes[idx] = atualizada;
    } else {
      dbCache.publicacoes = [atualizada, ...dbCache.publicacoes];
    }

    // Sincroniza título/texto/vídeo com o cadastro da empresa (página principal e página da empresa)
    dbCache.comercios = dbCache.comercios.map((c) => {
      if (c.videoRubi && (c.videoRubi.publicacaoId === id || c.videoRubi.id === id)) {
        return {
          ...c,
          anuncioTitulo: tituloLimpo || c.anuncioTitulo,
          anuncioTexto: textoLimpo || c.anuncioTexto,
          videoRubi: {
            ...c.videoRubi,
            titulo: tituloLimpo || c.videoRubi.titulo,
            texto: textoLimpo || c.videoRubi.texto,
            ...(videoUrlAtualizada ? { videoUrl: videoUrlAtualizada } : {}),
          },
        };
      }
      return c;
    });
    saveDb(dbCache);

    const [resposta] = await enriquecerPublicacoesComAutorFoto([atualizada]);
    return res.json({ publicacao: resposta || atualizada, comercios: dbCache.comercios });
  });

  app.delete('/api/publicacoes/:id', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para excluir sua publicação.' });
    }

    const { id } = req.params;
    let pub = dbCache.publicacoes.find((p) => p.id === id);
    if (!pub && supabaseAtivo()) {
      pub = (await buscarPublicacaoPorIdSupabase(id)) || undefined;
    }
    if (!pub) {
      return res.status(404).json({ erro: 'Publicação não encontrada.' });
    }

    const donoId = pub.usuarioId || pub.comercioId;
    let autorizado = Boolean(donoId && donoId === sessao.usuarioId);
    let todosPeds: PedidoPlano[] = [];
    if (supabaseAtivo()) {
      todosPeds = await listarTodosPedidosPlanosSincronizados();
      if (!autorizado && donoId) {
        autorizado = todosPeds.some(
          (p) =>
            (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId) &&
            (p.comercioId === donoId || p.usuarioId === donoId)
        );
      }
    }
    if (!autorizado) {
      return res.status(403).json({ erro: 'Você só pode excluir suas próprias publicações.' });
    }

    if (supabaseAtivo()) {
      const resSupa = await excluirPublicacaoSupabaseResultado(id);
      if (!resSupa.ok) {
        return res.status(502).json({
          erro: resSupa.erro || 'Não foi possível excluir a publicação no Supabase.',
        });
      }
      // Se essa publicação era um vídeo Rubi salvo no pedido do plano, limpa lá também
      const videoUrlPub = pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '');
      for (const ped of todosPeds) {
        const vg = ped.videoGerado;
        if (!vg) continue;
        const bate =
          vg.publicacaoId === id ||
          vg.id === id ||
          (Boolean(videoUrlPub) && vg.videoUrl === videoUrlPub);
        if (bate) {
          await atualizarPedidoPlanoSupabase(ped.id, { video_gerado: null });
        }
      }
    }

    const videoUrlPub = pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '');
    dbCache.publicacoes = dbCache.publicacoes.filter((p) => p.id !== id);
    dbCache.comercios = dbCache.comercios.map((c) => {
      const vg = c.videoRubi;
      if (!vg) return c;
      const bate =
        vg.publicacaoId === id ||
        vg.id === id ||
        (Boolean(videoUrlPub) && vg.videoUrl === videoUrlPub);
      return bate ? { ...c, videoRubi: null } : c;
    });
    const mapaVistos = obterMapaVisualizadoresPorPub();
    delete mapaVistos[id];
    const mapaAutoresVis = obterMapaAutoresVisitantesPorPub();
    delete mapaAutoresVis[id];
    saveDb(dbCache);

    return res.json({ ok: true, id, comercios: dbCache.comercios });
  });

  app.post('/api/publicacoes/:id/reacao', async (req, res) => {
    const { id } = req.params;
    const { tipo, delta } = req.body ?? {};
    const pub = dbCache.publicacoes.find((p) => p.id === id);
    if (!pub) {
      return res.status(404).json({ erro: 'Publicação não encontrada.' });
    }
    const step = delta === -1 ? -1 : 1;
    if (tipo === 'curtir') pub.curtidas = Math.max(0, pub.curtidas + step);
    else if (tipo === 'amei') pub.amei = Math.max(0, pub.amei + step);
    else if (tipo === 'apoiar') pub.apoiar = Math.max(0, pub.apoiar + step);
    else return res.status(400).json({ erro: 'Tipo de reação inválido.' });

    saveDb(dbCache);
    await salvarPublicacaoSupabase(pub);
    return res.json({ publicacao: pub });
  });

  const concluirMissaoComentarHoje = async (usuarioId: string) => {
    const hoje = dataHojeIndaiatuba();
    const lista = obterListaMonetizadores();
    const listaComAuth = obterListaComerciosAuth();
    let achadoMon = lista.find((m) => m.id === usuarioId);
    let achadoCom = listaComAuth.find((c) => c.id === usuarioId);
    let comDados = dbCache.comercios.find((c) => c.id === usuarioId);
    let rowSupaCache: UsuarioSupabaseRow | null = null;

    if (!achadoMon && !achadoCom && supabaseAtivo()) {
      const rowSupa = await buscarUsuarioPorIdSupabase(usuarioId);
      if (rowSupa) {
        rowSupaCache = rowSupa;
        if (rowSupa.tipo === 'Monetizador') {
          achadoMon = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
        } else {
          comDados = comDados || converterRowParaComercio(rowSupa);
          achadoCom = {
            id: rowSupa.id,
            tipo: rowSupa.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
            login: rowSupa.login || undefined,
            email: rowSupa.email,
            senhaHash: rowSupa.senha,
            foto: rowSupa.foto || undefined,
            codigoIndicacao: rowSupa.codigo_indicacao,
            indicadoPor: rowSupa.indicado_por || undefined,
            indicacaoBonificada: Boolean(rowSupa.indicacao_bonificada),
            indicadosCount: Number(rowSupa.indicados_count || 0),
            saldo: Number(rowSupa.saldo || 0),
            saldoPendente: 0,
            pontosMes: 0,
            missoesConcluidasHoje: [],
            dataMissoes: hoje,
            extrato: [],
          };
          listaComAuth.unshift(achadoCom);
        }
      }
    }

    const alvo = achadoMon || achadoCom;
    if (!alvo) {
      return {
        ganhouMissaoHoje: false,
        pontosMissao: 0,
        jaConcluidaHoje: false,
      };
    }

    if (alvo.dataMissoes !== hoje) {
      alvo.dataMissoes = hoje;
      alvo.missoesConcluidasHoje = [];
    }
    if (!Array.isArray(alvo.missoesConcluidasHoje)) {
      alvo.missoesConcluidasHoje = [];
    }

    const jaEstavaConcluida = alvo.missoesConcluidasHoje.includes('comentar');
    const penalizadoHoje = estaBloqueadoMissaoComentarioHoje(alvo.id);
    let pontosAdicionados = 0;

    if (!jaEstavaConcluida && !penalizadoHoje) {
      const pontos = 10;
      alvo.missoesConcluidasHoje.push('comentar');
      pontosAdicionados = pontos;
      adicionarMovimentoExtrato(alvo, {
        chaveUnica: `missao:comentar:${hoje}`,
        origem: 'Views',
        descricao: 'Comentou hoje',
        valor: 0,
        pontos,
        unidade: 'pontos',
        status: 'liberado',
      });
      saveDb(dbCache);
      await atualizarUsuarioSupabase(alvo.id, {
        missoes_concluidas_hoje: alvo.missoesConcluidasHoje,
        data_missoes: alvo.dataMissoes,
        indicacao_bonificada: Boolean(alvo.indicacaoBonificada),
      });
    }

    invalidarCacheReconciliacaoPontos();
    await reconciliarPontosUsuarioAsync(alvo);
    const topGanhadores = await obterTopGanhadoresComSupabase();

    if (achadoMon) {
      return {
        ganhouMissaoHoje: !jaEstavaConcluida && !penalizadoHoje && pontosAdicionados > 0,
        pontosMissao: pontosAdicionados,
        jaConcluidaHoje: jaEstavaConcluida,
        monetizador: sanitizarMonetizador(achadoMon),
        topGanhadores,
      };
    }

    return {
      ganhouMissaoHoje: !jaEstavaConcluida && !penalizadoHoje && pontosAdicionados > 0,
      pontosMissao: pontosAdicionados,
      jaConcluidaHoje: jaEstavaConcluida,
      contaSaldo: comDados
        ? montarContaSaldoComercio(comDados, achadoCom!, rowSupaCache)
        : undefined,
      topGanhadores,
    };
  };

  app.post('/api/publicacoes/:id/comentar', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const usuarioIdLogado = sessao?.usuarioId || undefined;
    const { id } = req.params;
    const { texto, visitanteId } = req.body ?? {};
    const textoLimpo = typeof texto === 'string' ? texto.trim().slice(0, 400) : '';

    if (!textoLimpo) {
      return res.status(400).json({ erro: 'Escreva um comentário antes de enviar.' });
    }

    const identidade = obterHashesIdentidadeComentario(req, usuarioIdLogado, visitanteId);
    const bloqueadoAte = verificarBloqueio24hComentario(identidade.todos);
    if (bloqueadoAte) {
      return res.status(429).json({
        bloqueado: true,
        bloqueado24h: true,
        bloqueadoAte,
        erro: 'Você atingiu 3 comentários bloqueados hoje e está impedido de comentar por 24 horas.',
      });
    }

    let pub = dbCache.publicacoes.find((p) => p.id === id);
    if (!pub && supabaseAtivo()) {
      const remota = await buscarPublicacaoPorIdSupabase(id);
      if (remota) {
        pub = remota;
        dbCache.publicacoes.push(remota);
      }
    }
    if (!pub) {
      return res.status(404).json({ erro: 'Publicação não encontrada.' });
    }

    let nomeAutor = 'Visitante';
    let fotoAutor: string | undefined;
    if (usuarioIdLogado) {
      let perfilAutor = resolverPerfilAutorLocal(usuarioIdLogado);
      if ((!perfilAutor.nome || !perfilAutor.foto) && supabaseAtivo()) {
        const rowUsuario = await buscarUsuarioPorIdSupabase(usuarioIdLogado);
        if (rowUsuario) {
          perfilAutor = {
            nome: perfilAutor.nome || rowUsuario.nome || rowUsuario.login || 'Usuário',
            foto: perfilAutor.foto || rowUsuario.foto || undefined,
          };
        }
      }
      nomeAutor = (perfilAutor.nome || 'Usuário').trim().slice(0, 80);
      fotoAutor = perfilAutor.foto;
    }

    // Trava obrigatória de IA antes de salvar ou mostrar qualquer comentário
    let resultadoModeracao: Awaited<ReturnType<typeof moderarComentarioComIA>>;
    try {
      resultadoModeracao = await moderarComentarioComIA(aiClient, textoLimpo);
    } catch (err) {
      const erroComStatus = err as Error & { status?: number };
      return res.status(erroComStatus.status || 503).json({
        erro:
          erroComStatus.message ||
          'Não foi possível verificar o comentário agora. Tente novamente em instantes.',
      });
    }

    if (!resultadoModeracao.permitido) {
      const agoraIso = new Date().toISOString();
      const infracao = registrarInfracaoComentario(identidade.todos, usuarioIdLogado);
      const registroBloqueado: ComentarioBloqueadoLocal = {
        id: `bloq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        publicacaoId: pub.id,
        texto: textoLimpo,
        tipoAutor: usuarioIdLogado ? 'cadastrado' : 'visitante',
        usuarioId: usuarioIdLogado,
        autorNome: usuarioIdLogado ? nomeAutor : 'Visitante',
        identidadeHash: identidade.principal,
        motivo: resultadoModeracao.motivo || 'Conteúdo não permitido.',
        categoria: resultadoModeracao.categoria || 'bloqueado',
        origemBloqueio: resultadoModeracao.origem || 'ia',
        criadoEm: agoraIso,
      };

      const listaBloq = obterComentariosBloqueadosLocal();
      listaBloq.unshift(registroBloqueado);
      if (listaBloq.length > 200) listaBloq.length = 200;
      saveDb(dbCache);

      if (supabaseAtivo()) {
        await salvarComentarioBloqueadoSupabase(registroBloqueado);
      }

      const mensagemUsuario = infracao.bloqueado24h
        ? 'Comentário não permitido. Respeite as pessoas. Você atingiu 3 comentários bloqueados hoje e está bloqueado de comentar por 24 horas.'
        : 'Comentário não permitido. Respeite as pessoas.';

      return res.status(400).json({
        bloqueado: true,
        bloqueado24h: infracao.bloqueado24h,
        bloqueadoAte: infracao.bloqueadoAte,
        tentativasBloqueadasHoje: infracao.tentativasHoje,
        erro: mensagemUsuario,
      });
    }

    const comentarioPersistido = usuarioIdLogado
      ? {
          id: `comen-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          usuarioId: usuarioIdLogado,
          tipoAutor: 'cadastrado' as const,
          autor: nomeAutor,
          texto: textoLimpo,
          criadoEm: new Date().toISOString(),
        }
      : {
          id: `comen-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          tipoAutor: 'visitante' as const,
          autor: 'Visitante',
          texto: textoLimpo,
          criadoEm: new Date().toISOString(),
        };

    if (!Array.isArray(pub.comentarios)) {
      pub.comentarios = [];
    }
    pub.comentarios.push(comentarioPersistido);

    if (supabaseAtivo()) {
      const salvoSupa = await salvarPublicacaoSupabaseResultado(pub);
      if (!salvoSupa.ok) {
        pub.comentarios.pop();
        return res.status(500).json({
          erro:
            salvoSupa.erro ||
            'Não foi possível salvar seu comentário no Supabase. Tente novamente.',
        });
      }
    }

    saveDb(dbCache);

    if (!usuarioIdLogado) {
      const [pubEnriquecida] = await enriquecerPublicacoesComAutorFoto([{ ...pub }]);
      return res.status(201).json({
        comentario: comentarioPersistido,
        publicacao: pubEnriquecida,
        missaoProcessada: true,
        ganhouMissaoHoje: false,
        pontosMissao: 0,
      });
    }

    const resultadoMissao = await concluirMissaoComentarHoje(usuarioIdLogado);

    const comentarioResposta = {
      ...comentarioPersistido,
      ...(fotoAutor ? { autorFoto: fotoAutor } : {}),
    };

    const [pubEnriquecida] = await enriquecerPublicacoesComAutorFoto([
      {
        ...pub,
        comentarios: pub.comentarios.map((c) =>
          c.id === comentarioPersistido.id ? comentarioResposta : c
        ),
      },
    ]);

    return res.status(201).json({
      comentario: comentarioResposta,
      publicacao: pubEnriquecida,
      missaoProcessada: true,
      ganhouMissaoHoje: resultadoMissao.ganhouMissaoHoje,
      pontosMissao: resultadoMissao.pontosMissao,
      jaConcluidaHoje: resultadoMissao.jaConcluidaHoje,
      ...(resultadoMissao.monetizador ? { monetizador: resultadoMissao.monetizador } : {}),
      ...(resultadoMissao.contaSaldo ? { contaSaldo: resultadoMissao.contaSaldo } : {}),
      ...(Array.isArray(resultadoMissao.topGanhadores)
        ? { topGanhadores: resultadoMissao.topGanhadores }
        : {}),
    });
  });

  app.post('/api/publicacoes/visualizar', async (req, res) => {
    const { ids, visitanteId } = req.body ?? {};
    if (!Array.isArray(ids)) {
      return res.status(400).json({ erro: 'Lista de publicações inválida.' });
    }
    const idsUnicos = Array.from(
      new Set(ids.filter((item): item is string => typeof item === 'string').slice(0, 20))
    );

    const sessaoViewer = extrairSessaoUsuario(req);
    const visitanteLimpo =
      typeof visitanteId === 'string' && visitanteId.trim().length >= 4
        ? visitanteId.trim().slice(0, 80)
        : '';

    const chavesViewer: string[] = [];
    if (sessaoViewer?.usuarioId) {
      chavesViewer.push(hashIdentidadeVisualizador(`u:${sessaoViewer.usuarioId}`));
    }
    if (visitanteLimpo) {
      chavesViewer.push(hashIdentidadeVisualizador(`v:${visitanteLimpo}`));
    }
    if (chavesViewer.length === 0) {
      const ipBruto = String(req.ip || req.headers['x-forwarded-for'] || 'anon').slice(0, 80);
      const uaBruto = String(req.headers['user-agent'] || '').slice(0, 120);
      chavesViewer.push(hashIdentidadeVisualizador(`ip:${ipBruto}|${uaBruto}`));
    }

    const mapaVistos = obterMapaVisualizadoresPorPub();
    const mapaAutoresVisitantes = obterMapaAutoresVisitantesPorPub();
    const atualizadas: Record<string, number> = {};
    const pubsAlteradas: Publicacao[] = [];
    let alterouBanco = false;

    const [comerciosAprovados, pedidosTodosPlanos] =
      idsUnicos.length > 0
        ? await Promise.all([
            listarComerciosAprovadosSupabase(),
            listarTodosPedidosPlanosSincronizados(),
          ])
        : [[], []];
    const comerciosParaMatch =
      comerciosAprovados.length > 0 ? comerciosAprovados : dbCache.comercios;

    for (const id of idsUnicos) {
      const pub = dbCache.publicacoes.find((p) => p.id === id);
      if (!pub) continue;

      const comercioDono = resolverDonoComercioParaPublicacao(pub, comerciosParaMatch);
      if (comercioDono) {
        const origemPub: OrigemVisualizacaoComercio =
          pub.tipo === 'video' || pub.midiaTipo === 'video' ? 'video' : 'anuncio';
        const resVisita = registrarVisitaComercioSemana({
          comercioId: comercioDono.id,
          origem: origemPub,
          chavesViewer,
        });
        if (resVisita.contou || resVisita.alterouSemana) {
          alterouBanco = true;
        }
      }

      const donoId = pub.usuarioId || pub.comercioId;
      const ehProprioUsuario = Boolean(sessaoViewer?.usuarioId && donoId && sessaoViewer.usuarioId === donoId);
      const ehProprioVisitante = Boolean(
        visitanteLimpo && mapaAutoresVisitantes[pub.id] && mapaAutoresVisitantes[pub.id] === visitanteLimpo
      );

      // Nunca conta visualização da própria pessoa para pontos (autor da publicação ou mesmo navegador de criação)
      if (ehProprioUsuario || ehProprioVisitante) {
        atualizadas[pub.id] = pub.visualizacoes;
        continue;
      }

      const listaVistos = Array.isArray(mapaVistos[pub.id]) ? mapaVistos[pub.id] : [];
      const jaVisualizou = chavesViewer.some((c) => listaVistos.includes(c));

      // Trava anti-spam: visualização repetida da mesma pessoa/dispositivo não conta novamente para pontos
      if (jaVisualizou) {
        for (const c of chavesViewer) {
          if (!listaVistos.includes(c)) {
            listaVistos.push(c);
            alterouBanco = true;
          }
        }
        mapaVistos[pub.id] = listaVistos.slice(-10000);
        atualizadas[pub.id] = pub.visualizacoes;
        continue;
      }

      for (const c of chavesViewer) {
        if (!listaVistos.includes(c)) {
          listaVistos.push(c);
        }
      }
      mapaVistos[pub.id] = listaVistos.slice(-10000);

      pub.visualizacoes += 1;
      atualizadas[pub.id] = pub.visualizacoes;
      pubsAlteradas.push(pub);
      alterouBanco = true;

      // Somente publicações vinculadas a um usuário cadastrado real pontuam (20 pts a cada 100 views válidas)
      if (!donoId) continue;

      const blocosAtuais = Math.floor(pub.visualizacoes / 100);
      const blocosCreditados = Number(pub.blocos100ViewsCreditados || 0);
      if (blocosAtuais <= blocosCreditados) continue;

      let contaMon = obterListaMonetizadores().find((m) => m.id === donoId);
      let contaCom = obterListaComerciosAuth().find((c) => c.id === donoId);
      if (!contaMon && !contaCom && supabaseAtivo()) {
        const rowSupa = await buscarUsuarioPorIdSupabase(donoId);
        if (rowSupa) {
          const hoje = dataHojeIndaiatuba();
          if (rowSupa.tipo === 'Monetizador') {
            contaMon = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
          } else {
            contaCom = {
              id: rowSupa.id,
              tipo: rowSupa.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
              login: rowSupa.login || undefined,
              email: rowSupa.email,
              senhaHash: rowSupa.senha,
              foto: rowSupa.foto || undefined,
              codigoIndicacao: rowSupa.codigo_indicacao,
              saldo: Number(rowSupa.saldo || 0),
              saldoPendente: 0,
              pontosMes: 0,
              extrato: [],
            };
            obterListaComerciosAuth().unshift(contaCom);
          }
        }
      }

      const alvoDono = contaMon || contaCom;
      if (alvoDono) {
        const novosBlocos = blocosAtuais - blocosCreditados;
        const pontosGanhos = novosBlocos * 20;
        pub.blocos100ViewsCreditados = blocosAtuais;
        adicionarMovimentoExtrato(alvoDono, {
          chaveUnica: `views:pub:${pub.id}`,
          origem: 'Views',
          descricao: `Visualizações em "${(pub.titulo || pub.autorNome || 'Publicação').slice(0, 42)}" (${pub.visualizacoes} views)`,
          valor: 0,
          pontos: blocosAtuais * 20,
          unidade: 'pontos',
          status: 'liberado',
        });
        invalidarCacheReconciliacaoPontos();
      }
    }

    if (alterouBanco) {
      saveDb(dbCache);
    }
    for (const pub of pubsAlteradas) {
      await salvarPublicacaoSupabase(pub);
    }
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosParaMatch,
      pedidosTodosPlanos
    );
    return res.json({
      visualizacoes: atualizadas,
      topEmpresasSemana: obterTopEmpresasSemana(comerciosParaMatch, planosConfirmados),
    });
  });

  const executarComTimeout = async <T,>(
    promessa: Promise<T>,
    ms: number,
    rotulo: string
  ): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promessa,
        new Promise<T>((_, reject) => {
          timer = setTimeout(() => reject(new Error(`timeout:${rotulo}`)), ms);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const obterDinhoConfigDb = (): DinhoConfigDb => {
    const extra = dbCache as PortalData & { dinhoConfig?: Partial<DinhoConfigDb> };
    if (!extra.dinhoConfig || typeof extra.dinhoConfig !== 'object') {
      extra.dinhoConfig = {
        faqs: [],
        lugares: LUGARES_PUBLICOS_INDAIATUBA.map((l) => ({ ...l })),
        perguntasSemResposta: [],
        atualizadoEm: new Date().toISOString(),
      };
    }
    if (!Array.isArray(extra.dinhoConfig.faqs)) extra.dinhoConfig.faqs = [];
    if (!Array.isArray(extra.dinhoConfig.lugares) || extra.dinhoConfig.lugares.length === 0) {
      extra.dinhoConfig.lugares = LUGARES_PUBLICOS_INDAIATUBA.map((l) => ({ ...l }));
    }
    if (!Array.isArray(extra.dinhoConfig.perguntasSemResposta)) {
      extra.dinhoConfig.perguntasSemResposta = [];
    }
    return extra.dinhoConfig as DinhoConfigDb;
  };

  const registrarPerguntaSemRespostaDinho = (perguntaBruta: string) => {
    const limpa = sanitizarPerguntaParaLogDinho(perguntaBruta);
    if (!limpa) return;
    const cfg = obterDinhoConfigDb();
    const norm = normalizarTextoDinho(limpa);
    if (!norm) return;
    const existente = cfg.perguntasSemResposta.find(
      (p) => normalizarTextoDinho(p.texto) === norm
    );
    const agora = new Date().toISOString();
    if (existente) {
      existente.vezes = Math.min(9999, (existente.vezes || 1) + 1);
      existente.ultimaEm = agora;
    } else {
      cfg.perguntasSemResposta.unshift({
        id: `perg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        texto: limpa,
        vezes: 1,
        ultimaEm: agora,
        status: 'pendente',
      });
      cfg.perguntasSemResposta = cfg.perguntasSemResposta.slice(0, 100);
    }
    cfg.atualizadoEm = agora;
    saveDb(dbCache);
  };

  const validarAcaoTipoDinho = (valor: unknown): TipoAcaoDinho | undefined => {
    if (typeof valor !== 'string') return undefined;
    return OPCOES_ACAO_DINHO.some((o) => o.tipo === valor) ? (valor as TipoAcaoDinho) : undefined;
  };

  const validarUrlMapaDinho = (valor: unknown, enderecoFallback: string): string => {
    if (typeof valor === 'string') {
      const limpa = valor.trim();
      if (/^https:\/\//i.test(limpa) || /^http:\/\//i.test(limpa)) {
        return limpa.slice(0, 500);
      }
    }
    const q = encodeURIComponent(`${enderecoFallback} Indaiatuba SP`);
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  };

  app.get('/api/dinho/conhecimento', (_req, res) => {
    const cfg = obterDinhoConfigDb();
    return res.json({
      faqs: cfg.faqs.filter((f) => f && f.ativo),
      lugares: cfg.lugares,
      atualizadoEm: cfg.atualizadoEm || '',
    });
  });

  const responderChatDinho = async (req: express.Request, res: express.Response) => {
    const inicio = Date.now();
    const { pergunta, historico } = req.body ?? {};
    const perguntaLimpa = typeof pergunta === 'string' ? pergunta.trim() : '';
    if (!perguntaLimpa) {
      return res.status(400).json({ erro: 'Digite sua dúvida para o Dinho.' });
    }

    const planosConfigAtuais = Array.isArray(dbCache.planosConfig)
      ? dbCache.planosConfig
      : DADOS_INICIAIS.planosConfig || [];
    const dinhoCfg = obterDinhoConfigDb();

    // Busca rápida de comércios, serviços e notícias reais (limite de 2s para nunca travar)
    let comerciosAprovados: Comercio[] = Array.isArray(dbCache.comercios)
      ? dbCache.comercios.filter((c) => c.statusAprovacao === 'aprovado' || !c.statusAprovacao)
      : [];
    let servicosAprovados: ServicoAutonomo[] = [];
    let noticiasLista: Array<{ id?: string; titulo: string; categoria?: string; fonteNome?: string }> = [];

    const [resNoticias] = await Promise.allSettled([
      executarComTimeout(obterEstadoNoticiasRapido(), 1000, 'noticias'),
    ]);
    if (resNoticias.status === 'fulfilled' && Array.isArray(resNoticias.value?.noticias)) {
      noticiasLista = resNoticias.value.noticias.slice(0, 30).map((n) => ({
        id: n.id,
        titulo: n.titulo,
        categoria: n.categoria,
        fonteNome: n.fonteNome,
      }));
    }

    if (supabaseAtivo()) {
      const [resComercios, resServicos] = await Promise.allSettled([
        executarComTimeout(listarComerciosAprovadosSupabase(), 2000, 'comercios'),
        executarComTimeout(listarServicosAprovadosPublico(), 2000, 'servicos'),
      ]);
      if (resComercios.status === 'fulfilled' && Array.isArray(resComercios.value)) {
        comerciosAprovados = resComercios.value;
      }
      if (resServicos.status === 'fulfilled' && Array.isArray(resServicos.value)) {
        servicosAprovados = resServicos.value;
      }
    } else {
      try {
        servicosAprovados = await executarComTimeout(listarServicosAprovadosPublico(), 800, 'servicos-local');
      } catch {
        servicosAprovados = [];
      }
    }

    const contextoLocal = {
      comercios: comerciosAprovados,
      servicos: servicosAprovados,
      planosConfig: planosConfigAtuais,
      cupomConfig: dbCache.cupomConfig || null,
      noticiasReais: noticiasLista,
      saqueMinimoPix: SAQUE_MINIMO_PIX,
      limiteBannersOuro: 10,
      limiteBannersRubi: 30,
      limiteVideosRubi: 30,
      faqsAdm: dinhoCfg.faqs,
      lugaresAdm: dinhoCfg.lugares,
    };

    // 1) Base completa local + FAQs aprovadas pelo ADM + lugares oficiais + dados vivos
    const regraDireta = resolverRegraLocalDinho(perguntaLimpa, contextoLocal);
    if (regraDireta) {
      return res.json({
        resposta: regraDireta.resposta,
        comerciosIds: regraDireta.comerciosIds,
        servicosIds: regraDireta.servicosIds,
        lugares: regraDireta.lugares || [],
        acoes: regraDireta.acoes,
        origem: 'local',
      });
    }

    // 2) Se não há IA configurada, tenta busca local por palavras-chave
    if (!aiClient) {
      const buscaLocal = buscarPorPerguntaLivreLocal(perguntaLimpa, contextoLocal);
      if (buscaLocal) {
        return res.json({
          resposta: buscaLocal.resposta,
          comerciosIds: buscaLocal.comerciosIds,
          servicosIds: buscaLocal.servicosIds,
          acoes: buscaLocal.acoes,
          origem: 'local',
        });
      }
      registrarPerguntaSemRespostaDinho(perguntaLimpa);
      return res.status(503).json({
        erro: 'Não encontrei uma resposta pronta para essa pergunta agora. Tente novamente ou use os atalhos do Portal.',
        podeTentarDeNovo: true,
      });
    }

    // 3) Consulta rápida à IA (gemini-helium) respeitando orçamento total < 8s
    const restanteMs = Math.max(1500, 6200 - (Date.now() - inicio));
    try {
      const catalogoResumo = comerciosAprovados.slice(0, 40).map((c) => ({
        id: c.id,
        nome: c.nome,
        categoria: c.categoria,
        bairro: c.bairro,
        anuncio: (c.anuncioTitulo || c.descricao || '').slice(0, 80),
      }));
      const servicosResumo = servicosAprovados.slice(0, 25).map((s) => ({
        id: s.id,
        nome: s.nome,
        profissao: s.profissao,
        bairros: (s.bairros || '').slice(0, 60),
      }));

      const historicoTexto = Array.isArray(historico)
        ? historico
            .slice(-4)
            .map(
              (m: { papel?: string; texto?: string }) =>
                `${m.papel === 'usuario' ? 'Usuário' : 'Dinho'}: ${String(m.texto || '').slice(0, 180)}`
            )
            .join('\n')
        : '';

      const prompt = `Comércios aprovados em Indaiatuba (${comerciosAprovados.length} total):\n${JSON.stringify(catalogoResumo)}\n\nServiços autônomos aprovados (${servicosAprovados.length} total):\n${JSON.stringify(servicosResumo)}\n\nNotícias recentes (${noticiasLista.length} total):\n${JSON.stringify(noticiasLista.slice(0, 10))}\n\n${
        historicoTexto ? `Histórico recente:\n${historicoTexto}\n\n` : ''
      }Pergunta do morador: ${perguntaLimpa}`;

      const interaction = await executarComTimeout(
        aiClient.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          system_instruction:
            'Você é o Dinho do INDAIÁ NEWS — Portal de Indaiatuba. Responda sempre em português simples, curto e objetivo, sem palavras em inglês. Nunca peça senha, CPF ou dados de pagamento. Nunca invente preço, endereço, empresa, promoção ou notícia fora dos dados fornecidos. Se não houver informação real, diga que não encontrou. Planos: Ouro (6 meses) 6x R$49,90 ou R$299,40 Pix (até 10 banners/mês); Rubi (12 meses) 12x R$49,90 ou R$598,80 Pix (catálogo e até 30 vídeos/mês). Representante: 40% 1ª venda e 40% renovação (Ouro R$119,76 / Rubi R$239,52 após pagamento confirmado pelo ADM). Saque mínimo Monetizador: R$20,00 no fechamento do mês.',
          store: false,
          generation_config: { thinking_level: 'minimal' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                resposta: {
                  type: 'string',
                  description: 'Resposta clara, curta e amigável em português.',
                },
                comerciosIds: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'IDs exatos dos comércios recomendados da lista.',
                },
                servicosIds: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'IDs exatos dos serviços recomendados da lista.',
                },
              },
              required: ['resposta', 'comerciosIds', 'servicosIds'],
            },
          },
        }),
        restanteMs,
        'gemini'
      );

      const bruto = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(bruto) as {
        resposta?: string;
        comerciosIds?: string[];
        servicosIds?: string[];
      };

      const comerciosIds = Array.isArray(parsed.comerciosIds) ? parsed.comerciosIds : [];
      const servicosIds = Array.isArray(parsed.servicosIds) ? parsed.servicosIds : [];
      const acoes: AcaoDinho[] = [];
      if (comerciosIds.length > 0) {
        acoes.push({
          id: 'ia-ver-empresas',
          tipo: 'abrir_empresas',
          rotulo: 'Ver Empresas',
          destaque: 'primario',
        });
      }
      if (servicosIds.length > 0) {
        acoes.push({
          id: 'ia-ver-servicos',
          tipo: 'abrir_servicos',
          rotulo: 'Ver Serviços',
          destaque: 'roxo',
        });
      }

      return res.json({
        resposta: parsed.resposta || 'Posso ajudar você a encontrar comércios e serviços em Indaiatuba.',
        comerciosIds,
        servicosIds,
        acoes,
        origem: 'ia',
      });
    } catch (erro) {
      const msg = erro instanceof Error ? erro.message : 'Erro desconhecido';
      console.warn('Aviso no atendimento do Dinho (fallback local):', msg.slice(0, 160));

      const buscaLocal = buscarPorPerguntaLivreLocal(perguntaLimpa, contextoLocal);
      if (buscaLocal) {
        return res.json({
          resposta: buscaLocal.resposta,
          comerciosIds: buscaLocal.comerciosIds,
          servicosIds: buscaLocal.servicosIds,
          acoes: buscaLocal.acoes,
          origem: 'local_fallback',
        });
      }

      registrarPerguntaSemRespostaDinho(perguntaLimpa);
      return res.status(msg.startsWith('timeout:') ? 504 : 503).json({
        erro: 'Não consegui responder agora em tempo hábil. Toque em Tentar de novo ou escolha um atalho abaixo.',
        podeTentarDeNovo: true,
      });
    }
  };

  app.post('/api/dinho/chat', responderChatDinho);
  app.post('/api/bobi/chat', responderChatDinho);

  app.get('/api/tempo-real-ia', async (_req, res) => {
    const estado = await obterEstadoNoticiasRapido();
    res.json({ atualizacoes: [], noticiasReais: estado });
  });

  app.post('/api/tempo-real-ia/atualizar', async (_req, res) => {
    return res.status(410).json({
      erro: 'As notícias agora são atualizadas automaticamente apenas a partir de fontes oficiais e jornais confiáveis de Indaiatuba.',
    });
  });

  app.post('/api/tempo-real-ia/legado-desativado', async (req, res) => {
    const { assunto, categoria } = req.body ?? {};
    if (!aiClient) {
      return res.status(503).json({
        erro: 'A chave de inteligência artificial não está configurada no painel de Segredos do servidor.',
      });
    }

    try {
      const categoriaEscolhida =
        typeof categoria === 'string' &&
        CATEGORIAS_TEMPO_REAL_IA.includes(categoria as CategoriaTempoRealIA)
          ? (categoria as CategoriaTempoRealIA)
          : undefined;

      const recentes = (dbCache.tempoRealIA || [])
        .slice(0, 6)
        .map((item) => `[${item.categoria}] ${item.titulo}`)
        .join('\n');

      const comerciosResumo = dbCache.comercios
        .slice(0, 8)
        .map((c) => `${c.nome} (${c.categoria}, ${c.bairro}, oferta: ${c.anuncioPreco || c.anuncioTitulo || 'destaque'})`)
        .join('; ');

      const publicacoesResumo = dbCache.publicacoes
        .slice(0, 12)
        .map((p) => {
          const prefixo =
            p.tipo === 'voz_do_povo'
              ? `Voz do Povo (${p.bairro || 'Indaiatuba'})`
              : p.tipo === 'colunista'
              ? `Colunista ${p.autorNome} (${p.profissao || 'Especialista'})`
              : p.tipo === 'video'
              ? `Vídeo de ${p.autorNome}`
              : `${p.autorNome} (${p.categoria || 'Comércio'})`;
          return `- [${prefixo}] ${p.titulo ? `${p.titulo}: ` : ''}${p.texto.slice(0, 110)}`;
        })
        .join('\n');

      const assuntoLimpo = typeof assunto === 'string' ? assunto.trim().slice(0, 300) : '';

      const prompt = [
        `Horário atual em Indaiatuba: ${horaAtualIndaiatuba()}.`,
        `Comércios locais ativos: ${comerciosResumo}.`,
        publicacoesResumo ? `Todas as publicações recentes do Portal:\n${publicacoesResumo}` : '',
        `Últimas notas já publicadas (não repita tema igual):\n${recentes}`,
        categoriaEscolhida
          ? `Categoria obrigatória para esta nota: ${categoriaEscolhida}.`
          : `Escolha uma categoria variada entre: ${CATEGORIAS_TEMPO_REAL_IA.join(', ')}.`,
        assuntoLimpo
          ? `Solicitação ou acontecimento enviado no campo Acontecendo Agora / Tempo Real - IA: "${assuntoLimpo}". Gere a nota jornalística objetiva e informativa sobre este tema em Indaiatuba.`
          : 'A partir das publicações do Portal e dos acontecimentos da cidade, gere uma atualização inédita e útil em tempo real sobre comércios, promoções, trânsito, clima, eventos, vagas, saúde, segurança, esportes ou Voz do Povo em Indaiatuba (use bairros e avenidas reais como Cidade Nova, Centro, Parque Ecológico, Jardim Morada do Sol, Av. Presidente Kennedy, Av. Eng. Fábio Roberto Barnabé, Distrito Industrial).',
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await aiClient.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction:
          'Você é a redação de IA em tempo real do INDAIÁ NEWS — Portal de Indaiatuba. Escreva exclusivamente em português do Brasil, sem nenhuma palavra em inglês. Crie notas curtas, diretas, confiáveis e úteis para moradores e comerciantes de Indaiatuba. O título deve ser claro e curto (até 75 caracteres) e o texto deve ter 1 a 2 frases objetivas (até 190 caracteres).',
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
                enum: [...CATEGORIAS_TEMPO_REAL_IA],
                description: 'Categoria exata da atualização.',
              },
              titulo: {
                type: 'string',
                description: 'Título curto e direto em português.',
              },
              texto: {
                type: 'string',
                description: 'Texto curto e informativo em português.',
              },
            },
            required: ['categoria', 'titulo', 'texto'],
          },
        },
      });

      const bruto = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(bruto) as {
        categoria?: string;
        titulo?: string;
        texto?: string;
      };

      const catFinal: CategoriaTempoRealIA =
        categoriaEscolhida ||
        (CATEGORIAS_TEMPO_REAL_IA.includes(parsed.categoria as CategoriaTempoRealIA)
          ? (parsed.categoria as CategoriaTempoRealIA)
          : 'Comércios');

      const tituloFinal = parsed.titulo?.trim() || 'Atualização em Indaiatuba';
      const textoFinal =
        parsed.texto?.trim() || 'Confira as informações mais recentes da cidade no portal.';

      const atualizacao = addTempoRealIA(catFinal, tituloFinal, textoFinal);
      addTempoReal(`${catFinal}: ${tituloFinal}`);
      saveDb(dbCache);

      const ordenadas = [...dbCache.tempoRealIA].sort(
        (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
      );

      return res.status(201).json({
        atualizacao,
        atualizacoes: ordenadas,
        tempoReal: dbCache.tempoReal,
      });
    } catch (erro) {
      const msg = erro instanceof Error ? erro.message : 'Erro desconhecido';
      console.warn('Aviso ao atualizar Acontecendo Agora:', msg.slice(0, 180));
      const limiteAtingido = msg.includes('429') || msg.toLowerCase().includes('rate limit');
      return res.status(limiteAtingido ? 429 : 500).json({
        erro: limiteAtingido
          ? 'O limite gratuito de atualizações da IA foi atingido no momento. As novas publicações do Portal continuam atualizando o painel automaticamente.'
          : 'Não foi possível gerar a atualização de Tempo Real - IA agora. Tente novamente em instantes.',
      });
    }
  });

  const escaparRegexBanner = (s: string): string =>
    s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const formatarWhatsappBannerBR = (raw: string): string => {
    let dig = String(raw || '').replace(/\D/g, '');
    if ((dig.length === 12 || dig.length === 13) && dig.startsWith('55')) {
      dig = dig.slice(2);
    }
    if (dig.length === 11) {
      return `(${dig.slice(0, 2)}) ${dig.slice(2, 7)}-${dig.slice(7)}`;
    }
    if (dig.length === 10) {
      return `(${dig.slice(0, 2)}) ${dig.slice(2, 6)}-${dig.slice(6)}`;
    }
    return '';
  };

  const sanitizarTextoBannerAnuncio = (params: {
    nome: string;
    categoria: string;
    titulo: string;
    texto: string;
    whatsapp: string;
  }) => {
    const nomeLimpo = String(params.nome || '').trim();
    const catLimpa = String(params.categoria || '').trim();
    const whatsFmt = formatarWhatsappBannerBR(params.whatsapp);

    let titulo = String(params.titulo || '').trim();
    let texto = String(params.texto || '').trim();

    if (nomeLimpo) {
      const rxNome = escaparRegexBanner(nomeLimpo);
      // Remove prefixo do nome do comércio no título (ex.: "RACE MOBILIDADE: Oferta...")
      titulo = titulo
        .replace(new RegExp(`^${rxNome}\\s*[:\\-–—|·]?\\s*`, 'i'), '')
        .replace(new RegExp(`\\s*[:\\-–—|·]?\\s*${rxNome}$`, 'i'), '')
        .trim();
      // Remove repetições do nome do comércio na descrição
      texto = texto
        .replace(new RegExp(`\\s+(?:na|no|da|do|com\\s+a|com\\s+o|em)\\s+${rxNome}(?=[\\s.,!?:;]|$)`, 'gi'), '')
        .replace(new RegExp(`^${rxNome}\\s*[:\\-–—,]?\\s*`, 'i'), '')
        .replace(new RegExp(rxNome, 'gi'), '')
        .trim();
    }

    if (catLimpa) {
      const rxCat = escaparRegexBanner(catLimpa);
      titulo = titulo.replace(new RegExp(`\\s*\\(\\s*${rxCat}\\s*\\)`, 'gi'), '').trim();
      texto = texto.replace(new RegExp(`\\s*\\(\\s*${rxCat}\\s*\\)`, 'gi'), '').trim();
    }

    // Limpa espaços duplos e pontuações soltas
    titulo = titulo
      .replace(/\s{2,}/g, ' ')
      .replace(/^[:\-–—·,.\s]+|[:\-–—·,\s]+$/g, '')
      .trim();
    texto = texto
      .replace(/\b(?:55)?\d{10,11}\b/g, (m) => formatarWhatsappBannerBR(m) || m)
      .replace(/\s+([.,!?;:])/g, '$1')
      .replace(/:\s*\./g, '.')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[:\-–—·,.\s]+/, '')
      .trim();

    if (!titulo) {
      titulo = catLimpa ? `Destaque em ${catLimpa}` : 'Oferta em Indaiatuba';
    }
    if (/^oferta\s+especial\s+em\s+/i.test(titulo) && texto.length > 0 && texto.length <= 54) {
      titulo = texto.replace(/\.$/, '');
    }

    const chamadaWhatsapp = whatsFmt
      ? `Chamar no WhatsApp ${whatsFmt}`
      : 'Chamar no WhatsApp';

    return { titulo, texto, chamadaWhatsapp, whatsFmt };
  };

  app.post('/api/planos/criar-com-ia', async (req, res) => {
    const {
      comercioNome,
      oferta,
      categoria,
      precoPromocao,
      whatsapp,
      plano,
      forcarModeloPortal,
    } = req.body ?? {};
    const nome = String(comercioNome || 'Seu Comércio').trim().slice(0, 80);
    const ofertaTxt = String(oferta || 'Oferta especial em Indaiatuba').trim().slice(0, 300);
    const catTxt = String(categoria || 'Comércios').trim().slice(0, 60);
    const precoInformado = String(precoPromocao || '').trim().slice(0, 45);
    const whatsTxt = String(whatsapp || '').trim().slice(0, 30);
    const whatsFmt = formatarWhatsappBannerBR(whatsTxt);
    const planoTipo = identificarPlanoTipo(String(plano || 'ouro'));

    const matchPreco = ofertaTxt.match(/(R\$\s*\d+(?:[.,]\d{1,2})?|\d+\s*%(\s*off|\s*de\s*desconto)?)/i);
    const precoExtraido = precoInformado || (matchPreco ? matchPreco[0].toUpperCase() : 'Condição Especial');

    const modeloPortal = () => {
      const limpo = sanitizarTextoBannerAnuncio({
        nome,
        categoria: catTxt,
        titulo: ofertaTxt.length <= 48 ? ofertaTxt : `Novidades em ${catTxt}`,
        texto: `${ofertaTxt.replace(/\.$/, '')}. Atendimento rápido e direto em Indaiatuba!`,
        whatsapp: whatsTxt,
      });
      return {
        titulo: limpo.titulo.slice(0, 80),
        precoPromocao: precoExtraido,
        texto: limpo.texto,
        chamadaWhatsapp: limpo.chamadaWhatsapp,
        planoTipo,
      };
    };

    if (Boolean(forcarModeloPortal) || !aiClient) {
      return res.json({
        ...modeloPortal(),
        usouModeloPortal: true,
        motivoModeloPortal: !aiClient ? 'IA externa não configurada no servidor.' : undefined,
      });
    }

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      const chamadaIa = aiClient.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Crie um anúncio vendedor 100% em português do Brasil para o comércio "${nome}" (categoria: ${catTxt}, plano: ${
          planoTipo === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO'
        }, WhatsApp: ${whatsFmt || 'em aberto'}) em Indaiatuba. Oferta informada: "${ofertaTxt}". Preço/promoção: "${precoExtraido}".
Regras obrigatórias:
- titulo: curto, descrevendo APENAS o que está sendo anunciado (ex.: "Corridas e entregas em Indaiatuba"). PROIBIDO colocar o nome do comércio "${nome}" ou a categoria entre parênteses no título.
- texto: 1 ou 2 frases curtas e diretas em português. PROIBIDO repetir o nome do comércio "${nome}" e PROIBIDO escrever "(${catTxt})".
- chamadaWhatsapp: exatamente "Chamar no WhatsApp${whatsFmt ? ` ${whatsFmt}` : ''}". Nunca escreva o número sem formatação.`,
        system_instruction:
          'Você é redator comercial em Indaiatuba. Responda apenas em JSON válido 100% em português do Brasil, sem palavras em inglês, sem repetir o nome do comércio no título, na descrição ou na chamada, e sem colocar categoria entre parênteses.',
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              titulo: { type: 'string' },
              precoPromocao: { type: 'string' },
              texto: { type: 'string' },
              chamadaWhatsapp: { type: 'string' },
            },
            required: ['titulo', 'precoPromocao', 'texto', 'chamadaWhatsapp'],
          },
        },
      });

      const limitePromesa = new Promise<never>((_resolve, reject) => {
        timeoutHandle = setTimeout(() => {
          reject(new Error('TIMEOUT_IA'));
        }, 22000);
      });

      const interaction = await Promise.race([chamadaIa, limitePromesa]);
      if (timeoutHandle) clearTimeout(timeoutHandle);

      const bruto = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(bruto) as {
        titulo?: string;
        precoPromocao?: string;
        texto?: string;
        chamadaWhatsapp?: string;
      };
      const base = modeloPortal();
      const limpo = sanitizarTextoBannerAnuncio({
        nome,
        categoria: catTxt,
        titulo: parsed.titulo?.trim() || base.titulo,
        texto: parsed.texto?.trim() || base.texto,
        whatsapp: whatsTxt,
      });
      return res.json({
        titulo: limpo.titulo.slice(0, 80),
        precoPromocao: parsed.precoPromocao?.trim() || base.precoPromocao,
        texto: limpo.texto || base.texto,
        chamadaWhatsapp: limpo.chamadaWhatsapp,
        planoTipo,
        usouModeloPortal: false,
      });
    } catch (err) {
      if (timeoutHandle) clearTimeout(timeoutHandle);
      const msg = err instanceof Error ? err.message : 'Erro desconhecido na IA.';
      const lower = msg.toLowerCase();

      if (msg === 'TIMEOUT_IA') {
        return res.status(504).json({
          erro: 'A IA demorou mais que o limite permitido (30s) para responder. Use o Modelo Pronto do Portal para gerar seu anúncio agora.',
          timeout: true,
        });
      }

      const iaNaoConfigurada =
        lower.includes('api key') ||
        lower.includes('api_key') ||
        lower.includes('unauthorized') ||
        lower.includes('permission') ||
        lower.includes('unauthenticated') ||
        lower.includes('403') ||
        lower.includes('401');

      if (iaNaoConfigurada) {
        return res.json({
          ...modeloPortal(),
          usouModeloPortal: true,
          motivoModeloPortal: 'IA externa sem chave ativa; gerado com o modelo pronto do Portal.',
        });
      }

      return res.status(502).json({
        erro: `Não foi possível gerar com a IA externa: ${msg.slice(0, 180)}`,
        falhaIa: true,
      });
    }
  });

  app.post('/api/planos/salvar-anuncio-gerado', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 100);
      const categoria = String(body.categoria || 'Comércios').trim().slice(0, 60);
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const titulo = String(body.titulo || '').trim().slice(0, 140);
      const texto = String(body.texto || '').trim().slice(0, 1200);
      const precoPromocao = String(body.precoPromocao || '').trim().slice(0, 60);
      const chamadaWhatsapp = String(body.chamadaWhatsapp || '').trim().slice(0, 180);
      const plano: 'ouro' | 'rubi' = body.plano === 'rubi' ? 'rubi' : 'ouro';
      const bannerEmpresas =
        typeof body.bannerEmpresas === 'string' &&
        body.bannerEmpresas.startsWith('data:image/') &&
        body.bannerEmpresas.length < 2_500_000
          ? body.bannerEmpresas
          : '';
      const bannerStatus =
        typeof body.bannerStatus === 'string' &&
        body.bannerStatus.startsWith('data:image/') &&
        body.bannerStatus.length < 2_500_000
          ? body.bannerStatus
          : '';

      if (!comercioNome || !titulo || !texto) {
        return res.status(400).json({ erro: 'Dados incompletos para salvar o anúncio gerado.' });
      }

      const agoraIso = new Date().toISOString();
      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const digitos = normalizarDigitsWhatsapp(whatsapp);
      const pedidoAlvo =
        todosPedidos.find(
          (p) =>
            normalizarStatusPedidoPlano(p.status) === 'ativo' &&
            ((sessao?.usuarioId &&
              (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId)) ||
              (digitos.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digitos))
        ) ||
        todosPedidos.find(
          (p) =>
            (sessao?.usuarioId &&
              (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId)) ||
            (digitos.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digitos)
        ) ||
        null;

      const anuncioGerado: AnuncioPlanoGerado = {
        id: `anun-${Date.now()}`,
        titulo,
        texto,
        precoPromocao,
        chamadaWhatsapp,
        comercioNome,
        categoria,
        whatsapp,
        plano:
          pedidoAlvo && normalizarStatusPedidoPlano(pedidoAlvo.status) === 'ativo'
            ? identificarPlanoTipo(pedidoAlvo.plano)
            : plano,
        bannerEmpresas,
        bannerStatus,
        usouModeloPortal: Boolean(body.usouModeloPortal),
        geradoEm: agoraIso,
        pedidoPlanoId: pedidoAlvo?.id,
      };

      let salvoNoSupabase = false;
      let erroSupaMsg = '';

      if (supabaseAtivo()) {
        if (pedidoAlvo) {
          const resPed = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
            anuncio_gerado: anuncioGerado as unknown as Record<string, unknown>,
            atualizado_em: agoraIso,
          });
          if (resPed.ok) {
            salvoNoSupabase = true;
          } else if (
            resPed.erro &&
            resPed.erro.toLowerCase().includes('anuncio_gerado')
          ) {
            erroSupaMsg = '';
          } else if (resPed.erro) {
            erroSupaMsg = resPed.erro;
          }
        }

        const alvoUsuarioId =
          sessao?.usuarioId || pedidoAlvo?.comercioId || pedidoAlvo?.usuarioId;
        if (alvoUsuarioId) {
          const resUsr = await atualizarUsuarioSupabaseResultado(alvoUsuarioId, {
            anuncio_titulo: titulo,
            anuncio_texto: texto,
            anuncio_preco: precoPromocao,
            categoria,
            ...(bannerEmpresas ? { foto: bannerEmpresas } : {}),
          });
          if (resUsr.ok && (resUsr.linhas ?? 0) > 0) {
            salvoNoSupabase = true;
          } else if (!salvoNoSupabase && resUsr.erro) {
            erroSupaMsg = resUsr.erro;
          }
        }

        if (!pedidoAlvo && !sessao?.usuarioId && !salvoNoSupabase) {
          const registroRascunho: PedidoPlanoSupabaseRow = {
            id: `ped-ia-${Date.now()}`,
            comercio_id: null,
            usuario_id: null,
            nome_comercio: comercioNome,
            whatsapp: whatsapp || 'Não informado',
            plano: plano === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
            plano_tipo: plano,
            valor: plano === 'rubi' ? 'R$598,80' : 'R$299,40',
            forma_pagamento: 'pix',
            status: 'aguardando_pagamento',
            pago: false,
            catalogo: [],
            anuncio_gerado: anuncioGerado as unknown as Record<string, unknown>,
            criado_em: agoraIso,
            atualizado_em: agoraIso,
          };
          const resNovo = await salvarPedidoPlanoSupabase(registroRascunho);
          if (resNovo.ok) {
            salvoNoSupabase = true;
          } else if (resNovo.erro?.toLowerCase().includes('anuncio_gerado')) {
            const { anuncio_gerado: _omit, ...semAnun } = registroRascunho;
            const retry = await salvarPedidoPlanoSupabase(semAnun);
            if (retry.ok) salvoNoSupabase = true;
          }
        }
      }

      if (pedidoAlvo) {
        const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
        if (Array.isArray(reg.pedidosPlanos)) {
          const idx = reg.pedidosPlanos.findIndex((p) => p.id === pedidoAlvo.id);
          if (idx >= 0) {
            reg.pedidosPlanos[idx] = {
              ...reg.pedidosPlanos[idx],
              anuncioGerado,
              atualizadoEm: agoraIso,
            };
          }
        }
      }
      saveDb(dbCache);

      return res.json({
        ok: true,
        salvoNoSupabase,
        pedidoId: pedidoAlvo?.id,
        anuncioGerado,
        ...(erroSupaMsg ? { aviso: erroSupaMsg } : {}),
      });
    } catch (err) {
      return res.status(500).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Erro ao salvar anúncio gerado no Supabase.',
      });
    }
  });

  app.post('/api/planos/publicar-anuncio', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 100);
      const categoria = String(body.categoria || 'Comércios').trim().slice(0, 60);
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const titulo = String(body.titulo || '').trim().slice(0, 140);
      const texto = String(body.texto || '').trim().slice(0, 1000);
      const precoPromocao = String(body.precoPromocao || '').trim().slice(0, 60);
      const chamadaWhatsapp = String(body.chamadaWhatsapp || '').trim().slice(0, 180);
      const bannerEmpresas =
        typeof body.bannerEmpresas === 'string' &&
        body.bannerEmpresas.startsWith('data:image/') &&
        body.bannerEmpresas.length < 2_500_000
          ? body.bannerEmpresas
          : '';
      const bannerStatus =
        typeof body.bannerStatus === 'string' &&
        body.bannerStatus.startsWith('data:image/') &&
        body.bannerStatus.length < 2_500_000
          ? body.bannerStatus
          : '';

      if (!comercioNome || !titulo || !texto) {
        return res
          .status(400)
          .json({ erro: 'Informe o nome do comércio, título e texto para publicar.' });
      }

      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const digitosBody = normalizarDigitsWhatsapp(whatsapp);
      const nomeLower = comercioNome.trim().toLowerCase();

      const pedidoAtivoMatch =
        todosPedidos.find(
          (p) =>
            normalizarStatusPedidoPlano(p.status) === 'ativo' &&
            ((sessao?.usuarioId &&
              (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId)) ||
              (digitosBody.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digitosBody) ||
              (nomeLower && p.nomeComercio.trim().toLowerCase() === nomeLower))
        ) || null;

      if (!sessao?.usuarioId && !pedidoAtivoMatch) {
        return res.status(401).json({
          erro: 'Nenhum plano ativo encontrado para este comércio e sua sessão não está conectada. Entre na sua conta ou informe exatamente o nome do comércio com plano ativo (ex: RACE).',
        });
      }

      const usuarioIdAlvo =
        sessao?.usuarioId ||
        pedidoAtivoMatch?.comercioId ||
        pedidoAtivoMatch?.usuarioId ||
        undefined;

      let whatsappUsuario = whatsapp || pedidoAtivoMatch?.whatsapp || '';
      let userSupa: UsuarioSupabaseRow | null = null;
      if (supabaseAtivo()) {
        if (usuarioIdAlvo) {
          userSupa = await buscarUsuarioPorIdSupabase(usuarioIdAlvo);
        }
        if (!userSupa) {
          const listaSupa = await listarUsuariosSupabase();
          userSupa =
            (listaSupa || []).find(
              (u) =>
                (digitosBody.length >= 8 &&
                  normalizarDigitsWhatsapp(u.whatsapp) === digitosBody) ||
                (nomeLower && u.nome.trim().toLowerCase() === nomeLower)
            ) || null;
        }
        if (!whatsappUsuario && userSupa?.whatsapp) {
          whatsappUsuario = userSupa.whatsapp;
        }
      }

      const statusAprovacaoAlvo = usuarioIdAlvo
        ? await obterStatusAprovacaoConta(usuarioIdAlvo)
        : undefined;
      if (statusAprovacaoAlvo === 'pendente' || statusAprovacaoAlvo === 'rejeitado') {
        return res.status(403).json({
          erro:
            statusAprovacaoAlvo === 'rejeitado'
              ? 'Cadastro recusado pelo ADM. Criação bloqueada.'
              : 'Seu cadastro ainda está pendente de aprovação do ADM.',
        });
      }

      const meuPlano = await obterMeuPlanoUsuario({
        usuarioId: userSupa?.id || usuarioIdAlvo,
        whatsapp: whatsappUsuario,
      });

      const pedidoEfetivo = meuPlano.pedidoAtual || pedidoAtivoMatch;
      const planoAtivoReal =
        meuPlano.planoAtivo ||
        (pedidoAtivoMatch && !usuarioIdAlvo
          ? identificarPlanoTipo(pedidoAtivoMatch.plano)
          : null);

      if (!planoAtivoReal) {
        return res.status(403).json({
          erro: 'Seu plano ainda está pendente ou inativo. Aguarde a aprovação do ADM para publicar anúncios.',
        });
      }

      const planoSelecionado: 'ouro' | 'rubi' = planoAtivoReal;

      const bannerParaVitrine = bannerEmpresas || bannerStatus;
      const textoPublicado = chamadaWhatsapp
        ? `${texto}\n\n${chamadaWhatsapp}`
        : texto;

      const comercioIdFinal = userSupa?.id || usuarioIdAlvo || pedidoEfetivo?.id || `com-${Date.now()}`;
      const novaPub: Publicacao = {
        id: `pub-${Date.now()}`,
        tipo: 'anuncio',
        usuarioId: userSupa?.id,
        comercioId: comercioIdFinal,
        autorNome: comercioNome,
        autorFoto: userSupa?.foto || bannerParaVitrine || undefined,
        categoria,
        bairro: userSupa?.bairro || 'Centro',
        whatsapp: whatsappUsuario || undefined,
        endereco: userSupa?.endereco || 'Indaiatuba - SP',
        titulo,
        texto: textoPublicado,
        precoPromocao: precoPromocao || undefined,
        midiaTipo: bannerParaVitrine ? 'foto' : 'nenhum',
        midiaUrl: bannerParaVitrine || undefined,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        blocos100ViewsCreditados: 0,
        comentarios: [],
        criadoEm: new Date().toISOString(),
      };

      if (supabaseAtivo()) {
        const resPub = await salvarPublicacaoSupabaseResultado(novaPub, userSupa?.id);
        if (!resPub.ok) {
          return res.status(502).json({
            erro: resPub.erro || 'Não foi possível salvar a publicação no Supabase.',
          });
        }

        if (userSupa?.id) {
          const patchUsuario: Partial<UsuarioSupabaseRow> = {
            anuncio_titulo: titulo,
            anuncio_texto: texto,
            anuncio_preco: precoPromocao || null,
            categoria,
            ...(bannerParaVitrine ? { foto: bannerParaVitrine } : {}),
            ...(userSupa.tipo === 'Comercio' || userSupa.tipo === 'Colunista'
              ? { status_aprovacao: 'aprovado' as const }
              : {}),
          };
          const resUsr = await atualizarUsuarioSupabaseResultado(userSupa.id, patchUsuario);
          if (!resUsr.ok) {
            return res.status(502).json({
              erro: resUsr.erro || 'Erro ao atualizar dados do comércio no Supabase.',
            });
          }
        }

        if (pedidoEfetivo) {
          const anuncioGerado: AnuncioPlanoGerado = {
            id: `anun-${Date.now()}`,
            titulo,
            texto,
            precoPromocao,
            chamadaWhatsapp,
            comercioNome,
            categoria,
            whatsapp: whatsappUsuario,
            plano: planoSelecionado,
            bannerEmpresas: bannerParaVitrine,
            bannerStatus: bannerStatus || bannerParaVitrine,
            usouModeloPortal: Boolean(body.usouModeloPortal),
            geradoEm: new Date().toISOString(),
            pedidoPlanoId: pedidoEfetivo.id,
          };
          const patchPedido: Partial<PedidoPlanoSupabaseRow> = {
            anuncio_gerado: anuncioGerado as unknown as Record<string, unknown>,
            atualizado_em: new Date().toISOString(),
            ...(whatsappUsuario ? { whatsapp: whatsappUsuario } : {}),
          };
          const resPed = await atualizarPedidoPlanoSupabase(pedidoEfetivo.id, patchPedido);
          if (!resPed.ok && resPed.erro?.toLowerCase().includes('anuncio_gerado')) {
            await atualizarPedidoPlanoSupabase(pedidoEfetivo.id, {
              atualizado_em: new Date().toISOString(),
              ...(whatsappUsuario ? { whatsapp: whatsappUsuario } : {}),
            });
          }
        }
      }

      dbCache.publicacoes = [novaPub, ...dbCache.publicacoes];
      invalidarCacheReconciliacaoPontos();

      addTempoReal(
        `${comercioNome} publicou um anúncio ${planoSelecionado === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}`
      );
      addTempoRealIA(
        'Promoções',
        titulo,
        `${precoPromocao ? `${precoPromocao} · ` : ''}${texto.slice(0, 140)}`
      );

      let comerciosAtualizados = await listarComerciosAprovadosSupabase();
      const idxExist = comerciosAtualizados.findIndex(
        (c) =>
          c.id === comercioIdFinal ||
          (digitosBody.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digitosBody) ||
          (nomeLower && c.nome.trim().toLowerCase() === nomeLower)
      );
      const comercioPublicado: Comercio = {
        id: idxExist >= 0 ? comerciosAtualizados[idxExist].id : comercioIdFinal,
        nome: comercioNome,
        whatsapp: whatsappUsuario,
        categoria: categoria as CategoriaComercio,
        endereco: userSupa?.endereco || 'Indaiatuba - SP',
        bairro: userSupa?.bairro || 'Centro',
        descricao: texto,
        foto: bannerParaVitrine || userSupa?.foto || '',
        lat: typeof userSupa?.lat === 'number' ? userSupa.lat : -23.0905,
        lng: typeof userSupa?.lng === 'number' ? userSupa.lng : -47.213,
        anuncioTitulo: titulo,
        anuncioTexto: texto,
        anuncioPreco: precoPromocao || undefined,
        planoDestaque: planoSelecionado,
        statusAprovacao: 'aprovado',
        criadoEm: novaPub.criadoEm,
      };
      if (idxExist >= 0) {
        comerciosAtualizados[idxExist] = {
          ...comerciosAtualizados[idxExist],
          ...comercioPublicado,
        };
      } else {
        comerciosAtualizados = [comercioPublicado, ...comerciosAtualizados];
      }

      dbCache.comercios = comerciosAtualizados;
      saveDb(dbCache);

      return res.status(201).json({
        publicacao: novaPub,
        comercio: comercioPublicado,
        comercios: comerciosAtualizados,
        planoDestaque: planoSelecionado,
        tempoReal: dbCache.tempoReal,
        tempoRealIA: dbCache.tempoRealIA,
      });
    } catch (err) {
      return res.status(500).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Erro ao publicar anúncio no Portal.',
      });
    }
  });

  const normalizarStatusPedidoPlano = (
    status?: string | null
  ): 'aguardando_pagamento' | 'ativo' | 'recusado' => {
    const s = String(status || '').trim().toLowerCase();
    if (s === 'ativo' || s === 'pago' || s === 'aprovado' || s === 'confirmado' || s === 'liberado') {
      return 'ativo';
    }
    if (s === 'recusado' || s === 'cancelado') return 'recusado';
    return 'aguardando_pagamento';
  };

  const identificarPlanoTipo = (plano?: string | null): 'ouro' | 'rubi' =>
    String(plano || '')
      .toLowerCase()
      .includes('rubi')
      ? 'rubi'
      : 'ouro';

  const calcularVencimentoPlanoIso = (
    inicioIso: string | undefined | null,
    plano: 'ouro' | 'rubi'
  ): string => {
    const base = inicioIso ? new Date(inicioIso) : new Date();
    const dt = Number.isNaN(base.getTime()) ? new Date() : new Date(base.getTime());
    dt.setMonth(dt.getMonth() + (plano === 'rubi' ? 12 : 6));
    return dt.toISOString();
  };

  const ehNomeIndaNews = (nome?: string | null): boolean => {
    const norm = String(nome || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    return norm.includes('indaia news') || norm.includes('inda news');
  };

  const converterRowParaPedidoPlano = (row: PedidoPlanoSupabaseRow): PedidoPlano => {
    const anuncioObj =
      row.anuncio_gerado && typeof row.anuncio_gerado === 'object'
        ? (row.anuncio_gerado as Record<string, unknown>)
        : null;
    const videoDireto =
      row.video_gerado && typeof row.video_gerado === 'object'
        ? (row.video_gerado as unknown as VideoRubiGerado)
        : null;
    const videoEmAnuncio =
      anuncioObj?.videoRubi && typeof anuncioObj.videoRubi === 'object'
        ? (anuncioObj.videoRubi as unknown as VideoRubiGerado)
        : null;
    const planoTipo: 'ouro' | 'rubi' =
      row.plano_tipo === 'rubi' || row.plano_tipo === 'ouro'
        ? row.plano_tipo
        : identificarPlanoTipo(row.plano);
    const statusNorm = normalizarStatusPedidoPlano(row.status);
    const ativadoEmFinal =
      row.ativado_em ||
      (statusNorm === 'ativo' ? row.atualizado_em || row.criado_em : undefined);
    const vencimentoEmFinal =
      row.vencimento_em ||
      calcularVencimentoPlanoIso(ativadoEmFinal || row.criado_em, planoTipo);
    return {
      id: row.id,
      plano: row.plano,
      planoTipo,
      formaPagamento: row.forma_pagamento === 'cartao' ? 'cartao' : 'pix',
      valor: row.valor,
      nomeComercio: row.nome_comercio,
      whatsapp: row.whatsapp,
      comercioId: row.comercio_id || undefined,
      usuarioId: row.usuario_id || undefined,
      indicadoPor: row.indicado_por ? String(row.indicado_por).trim().toUpperCase() : undefined,
      representanteCodigo: row.representante_codigo
        ? String(row.representante_codigo).trim().toUpperCase()
        : undefined,
      status: statusNorm,
      pago: row.pago === true || statusNorm === 'ativo',
      catalogo: Array.isArray(row.catalogo) ? (row.catalogo as CatalogoItem[]) : [],
      anuncioGerado: row.anuncio_gerado
        ? (row.anuncio_gerado as unknown as AnuncioPlanoGerado)
        : undefined,
      videoGerado: videoDireto || videoEmAnuncio || undefined,
      criadoEm: row.criado_em,
      ativadoEm: ativadoEmFinal || undefined,
      vencimentoEm: vencimentoEmFinal || undefined,
      atualizadoEm: row.atualizado_em || undefined,
    };
  };

  const listarTodosPedidosPlanosSincronizados = async (): Promise<PedidoPlano[]> => {
    const locais = obterListaPedidosPlanos();
    if (!supabaseAtivo()) {
      return [...locais].sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    }
    const remotosRows = await listarPedidosPlanosSupabase();
    if (!Array.isArray(remotosRows)) {
      return [...locais].sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    }
    const locaisMap = new Map(locais.map((l) => [l.id, l]));
    const ordenados = remotosRows
      .map((row) => {
        const conv = converterRowParaPedidoPlano(row);
        const loc = locaisMap.get(conv.id);
        return {
          ...conv,
          vencimentoEm: conv.vencimentoEm || loc?.vencimentoEm,
          rascunhosVideos: Array.isArray(loc?.rascunhosVideos) ? loc.rascunhosVideos : [],
        };
      })
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
    (dbCache as unknown as { pedidosPlanos?: PedidoPlano[] }).pedidosPlanos = ordenados.slice(0, 200);
    return ordenados;
  };

  const obterMeuPlanoUsuario = async (params: {
    usuarioId?: string;
    whatsapp?: string;
    nomeComercio?: string;
  }): Promise<MeuPlanoStatus> => {
    const todos = await listarTodosPedidosPlanosSincronizados();
    const uid = (params.usuarioId || '').trim();
    const whatsDigitos = normalizarDigitsWhatsapp(params.whatsapp || '');
    const nomeLower = (params.nomeComercio || '').trim().toLowerCase();

    // Sempre busca primeiro pelo ID exato da conta logada (nunca herda plano de outro comércio pelo mesmo WhatsApp/nome)
    let meus = uid
      ? todos.filter((p) => p.usuarioId === uid || p.comercioId === uid)
      : [];

    // Somente para chamadas legadas sem usuarioId usa WhatsApp/nome
    if (!uid && meus.length === 0) {
      meus = todos.filter((p) => {
        if (whatsDigitos.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === whatsDigitos) {
          return true;
        }
        if (nomeLower && (p.nomeComercio || '').trim().toLowerCase() === nomeLower) {
          return true;
        }
        return false;
      });
    }

    if (meus.length === 0) {
      return { pedidoAtual: null, planoAtivo: null, catalogo: [], videoGerado: null };
    }

    const ativos = meus.filter((p) => normalizarStatusPedidoPlano(p.status) === 'ativo');
    const ativoRubi = ativos.find(
      (p) => ehTextoPlanoRubi(p.planoTipo) || ehTextoPlanoRubi(p.plano)
    );
    const ativoMaisRecente = ativoRubi || ativos[0] || null;
    if (ativoMaisRecente) {
      const planoAtivo: 'ouro' | 'rubi' =
        ehTextoPlanoRubi(ativoMaisRecente.planoTipo) || ehTextoPlanoRubi(ativoMaisRecente.plano)
          ? 'rubi'
          : 'ouro';
      const dataInicio =
        ativoMaisRecente.ativadoEm || ativoMaisRecente.atualizadoEm || ativoMaisRecente.criadoEm;
      const dataVencimento =
        ativoMaisRecente.vencimentoEm || calcularVencimentoPlanoIso(dataInicio, planoAtivo);
      const pedidoNormalizado: PedidoPlano = {
        ...ativoMaisRecente,
        status: 'ativo',
        pago: true,
        ativadoEm: dataInicio,
        vencimentoEm: dataVencimento,
      };
      const catalogoSalvo =
        planoAtivo === 'rubi'
          ? (Array.isArray(ativoMaisRecente.catalogo) && ativoMaisRecente.catalogo.length > 0
              ? ativoMaisRecente.catalogo
              : ativos.find((p) => Array.isArray(p.catalogo) && p.catalogo.length > 0)?.catalogo ||
                [])
          : [];
      const videoSalvo =
        planoAtivo === 'rubi'
          ? ativoMaisRecente.videoGerado ||
            ativos.find((p) => p.videoGerado && p.videoGerado.videoUrl)?.videoGerado ||
            null
          : null;
      const rascunhosMap = new Map<string, VideoRubiGerado>();
      if (planoAtivo === 'rubi') {
        for (const p of ativos) {
          const listaRasc = Array.isArray(p.rascunhosVideos) ? p.rascunhosVideos : [];
          for (const rv of listaRasc) {
            if (rv && rv.id && rv.videoUrl && !rascunhosMap.has(rv.id)) {
              rascunhosMap.set(rv.id, rv);
            }
          }
          if (p.videoGerado?.id && p.videoGerado.videoUrl && !p.videoGerado.publicacaoId && !rascunhosMap.has(p.videoGerado.id)) {
            rascunhosMap.set(p.videoGerado.id, { ...p.videoGerado, rascunho: true });
          }
        }
      }
      const rascunhosVideos = Array.from(rascunhosMap.values())
        .sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0))
        .slice(0, 12);
      return {
        pedidoAtual: pedidoNormalizado,
        planoAtivo,
        dataInicio,
        dataVencimento,
        catalogo: catalogoSalvo,
        videoGerado: videoSalvo,
        rascunhosVideos,
      };
    }

    const aguardando = meus.find(
      (p) => normalizarStatusPedidoPlano(p.status) === 'aguardando_pagamento'
    );
    if (aguardando) {
      return {
        pedidoAtual: aguardando,
        planoAtivo: null,
        catalogo: [],
        videoGerado: null,
      };
    }
    return {
      pedidoAtual: meus[0],
      planoAtivo: null,
      catalogo: [],
      videoGerado: null,
    };
  };

  const LIMITE_BANNERS_OURO_MES = 10;
  const LIMITE_BANNERS_RUBI_MES = 30;

  interface RegistroBannerGerado {
    id: string;
    usuarioId?: string;
    comercioId?: string;
    whatsapp?: string;
    nomeComercio?: string;
    plano: 'ouro' | 'rubi';
    criadoEm: string;
  }

  const obterHistoricoBanners = (): RegistroBannerGerado[] => {
    const reg = dbCache as unknown as { historicoBannersMes?: RegistroBannerGerado[] };
    if (!Array.isArray(reg.historicoBannersMes)) {
      reg.historicoBannersMes = [];
    }
    return reg.historicoBannersMes;
  };

  const salvarHistoricoBanner = (item: RegistroBannerGerado) => {
    const historico = obterHistoricoBanners();
    historico.unshift(item);
    if (historico.length > 500) {
      historico.length = 500;
    }
    saveDb(dbCache);
  };

  const obterCotaBannersMes = (params: {
    comercioId?: string;
    usuarioId?: string;
    whatsapp?: string;
    nomeComercio?: string;
    planoAtivo: 'ouro' | 'rubi';
  }) => {
    const mesKey = mesAtualIndaiatuba();
    const limiteMensal =
      params.planoAtivo === 'rubi' ? LIMITE_BANNERS_RUBI_MES : LIMITE_BANNERS_OURO_MES;
    const historico = obterHistoricoBanners();
    const digitos = normalizarDigitsWhatsapp(params.whatsapp || '');
    const nomeLower = (params.nomeComercio || '').trim().toLowerCase();

    const bannersNoMes = historico.filter((h) => {
      if (!h.criadoEm || !h.criadoEm.startsWith(mesKey)) return false;
      if (params.usuarioId && h.usuarioId === params.usuarioId) return true;
      if (
        params.comercioId &&
        (h.comercioId === params.comercioId || h.usuarioId === params.comercioId)
      ) {
        return true;
      }
      if (digitos && digitos.length >= 8 && normalizarDigitsWhatsapp(h.whatsapp || '') === digitos) {
        return true;
      }
      if (nomeLower && (h.nomeComercio || '').trim().toLowerCase() === nomeLower) {
        return true;
      }
      return false;
    }).length;

    const bannersRestantes = Math.max(0, limiteMensal - bannersNoMes);
    return {
      mesKey,
      bannersNoMes,
      limiteMensal,
      bannersRestantes,
    };
  };

  const obterStatusAprovacaoConta = async (
    usuarioId?: string
  ): Promise<'pendente' | 'aprovado' | 'rejeitado' | ''> => {
    const uid = String(usuarioId || '').trim();
    if (!uid) return '';
    const comLocal = dbCache.comercios.find((c) => c.id === uid);
    const monLocal = obterListaMonetizadores().find((m) => m.id === uid);
    let st = comLocal?.statusAprovacao || monLocal?.statusAprovacao || '';
    if (supabaseAtivo()) {
      const uSupa = await buscarUsuarioPorIdSupabase(uid);
      if (uSupa?.status_aprovacao) {
        st = uSupa.status_aprovacao;
      }
    }
    return st === 'aprovado' || st === 'pendente' || st === 'rejeitado' ? st : '';
  };

  const ativarPlanosParaComercioAprovado = async (params: {
    comercioId: string;
    usuarioRow?: UsuarioSupabaseRow | null;
    comercioLocal?: Comercio;
    agoraIso?: string;
    forcarRubiSeIndaNews?: boolean;
  }): Promise<{ alterado: boolean; planoAtivado?: 'ouro' | 'rubi' }> => {
    const cid = String(params.comercioId || '').trim();
    if (!cid) return { alterado: false };
    const agoraIso = params.agoraIso || new Date().toISOString();

    let uSupa = params.usuarioRow || null;
    if (!uSupa && supabaseAtivo()) {
      uSupa = await buscarUsuarioPorIdSupabase(cid);
    }
    const comLocal = params.comercioLocal || dbCache.comercios.find((c) => c.id === cid);
    const statusConta = uSupa?.status_aprovacao || comLocal?.statusAprovacao || '';
    if (statusConta !== 'aprovado') {
      return { alterado: false };
    }

    const nomeRef = (uSupa?.nome || comLocal?.nome || '').trim();
    const whatsRef = (uSupa?.whatsapp || comLocal?.whatsapp || '').trim();
    const nomeLower = nomeRef.toLowerCase();
    const whatsDig = normalizarDigitsWhatsapp(whatsRef);
    const ehIndaNews = Boolean(params.forcarRubiSeIndaNews && ehNomeIndaNews(nomeRef));

    const todosPedidos = await listarTodosPedidosPlanosSincronizados();
    const pedidosMatch = todosPedidos.filter((p) => {
      if (p.comercioId === cid || p.usuarioId === cid) return true;
      const semVinculoDeOutraConta =
        (!p.comercioId && !p.usuarioId) ||
        (ehIndaNews && ehNomeIndaNews(p.nomeComercio));
      if (!semVinculoDeOutraConta) return false;
      if (whatsDig.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === whatsDig) return true;
      if (nomeLower && (p.nomeComercio || '').trim().toLowerCase() === nomeLower) return true;
      return false;
    });

    const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
    if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];

    let alterado = false;
    let maiorPlanoAtivado: 'ouro' | 'rubi' | undefined =
      comLocal?.planoDestaque === 'rubi' || comLocal?.planoDestaque === 'ouro'
        ? comLocal.planoDestaque
        : undefined;

    for (const ped of pedidosMatch) {
      const stAtual = normalizarStatusPedidoPlano(ped.status);
      if (stAtual === 'recusado') continue;

      const planoAtualPed: 'ouro' | 'rubi' =
        ehTextoPlanoRubi(ped.planoTipo) || ehTextoPlanoRubi(ped.plano) ? 'rubi' : 'ouro';
      const precisaUpgradeIndaNews = ehIndaNews && planoAtualPed !== 'rubi';
      const precisaAtivar = stAtual === 'aguardando_pagamento';
      const precisaPagoOuVencimento = !ped.pago || !ped.ativadoEm || !ped.vencimentoEm;
      const precisaVincular = ped.comercioId !== cid || !ped.usuarioId;

      if (!precisaAtivar && !precisaUpgradeIndaNews && !precisaPagoOuVencimento && !precisaVincular) {
        maiorPlanoAtivado = escolherMaiorPlano(maiorPlanoAtivado, planoAtualPed);
        continue;
      }

      const planoFinal: 'ouro' | 'rubi' = ehIndaNews ? 'rubi' : planoAtualPed;
      const planoNomeFinal =
        planoFinal === 'rubi'
          ? ehTextoPlanoRubi(ped.plano)
            ? ped.plano
            : 'PLANO RUBI'
          : ped.plano || 'PLANO OURO';
      const valorFinal =
        planoFinal === 'rubi' && precisaUpgradeIndaNews
          ? 'R$598,80'
          : ped.valor || (planoFinal === 'rubi' ? 'R$598,80' : 'R$299,40');
      const inicioIso = ped.ativadoEm || ped.criadoEm || agoraIso;
      const vencimentoIso =
        !precisaUpgradeIndaNews && ped.vencimentoEm
          ? ped.vencimentoEm
          : calcularVencimentoPlanoIso(inicioIso, planoFinal);

      if (supabaseAtivo()) {
        const camposUpdate: Partial<PedidoPlanoSupabaseRow> = {
          comercio_id: cid,
          usuario_id: ped.usuarioId || cid,
          plano: planoNomeFinal,
          plano_tipo: planoFinal,
          valor: valorFinal,
          status: 'ativo',
          pago: true,
          ativado_em: inicioIso,
          vencimento_em: vencimentoIso,
          atualizado_em: agoraIso,
        };
        const resSupa = await atualizarPedidoPlanoSupabase(ped.id, camposUpdate);
        if (resSupa.ok && (resSupa.linhas ?? 0) === 0) {
          await salvarPedidoPlanoSupabase({
            id: ped.id,
            comercio_id: cid,
            usuario_id: ped.usuarioId || cid,
            nome_comercio: ped.nomeComercio || nomeRef || 'Comércio',
            whatsapp: ped.whatsapp || whatsRef || '',
            plano: planoNomeFinal,
            plano_tipo: planoFinal,
            valor: valorFinal,
            forma_pagamento: ped.formaPagamento || 'pix',
            representante_codigo: ped.representanteCodigo || uSupa?.representante_codigo || null,
            status: 'ativo',
            pago: true,
            catalogo: ped.catalogo || [],
            criado_em: ped.criadoEm || inicioIso,
            ativado_em: inicioIso,
            vencimento_em: vencimentoIso,
            atualizado_em: agoraIso,
          });
        }
      }

      let pedLocal = reg.pedidosPlanos.find((lp) => lp.id === ped.id);
      if (!pedLocal) {
        pedLocal = { ...ped };
        reg.pedidosPlanos.unshift(pedLocal);
      }
      pedLocal.comercioId = cid;
      pedLocal.usuarioId = pedLocal.usuarioId || cid;
      pedLocal.plano = planoNomeFinal;
      pedLocal.planoTipo = planoFinal;
      pedLocal.valor = valorFinal;
      pedLocal.status = 'ativo';
      pedLocal.pago = true;
      pedLocal.ativadoEm = inicioIso;
      pedLocal.vencimentoEm = vencimentoIso;
      pedLocal.atualizadoEm = agoraIso;

      maiorPlanoAtivado = escolherMaiorPlano(maiorPlanoAtivado, planoFinal);
      alterado = true;

      if (precisaAtivar) {
        const repCodigo = (pedLocal.representanteCodigo || uSupa?.representante_codigo || '').trim().toUpperCase();
        const indicadoPor = uSupa?.indicado_por || pedLocal.indicadoPor || undefined;
        let comissaoRepGerada = false;
        if (repCodigo && repCodigo.startsWith('REP-')) {
          const comissoesExistentes = await listarTodasComissoesSincronizadas();
          const jaTemComissao = comissoesExistentes.some((c) => c.pedidoPlanoId === pedLocal.id);
          if (jaTemComissao) {
            comissaoRepGerada = true;
          } else {
            const comissaoRep = await gerarComissaoParaVendaPlano({
              representanteCodigo: repCodigo,
              comercioId: cid,
              comercioNome: pedLocal.nomeComercio || nomeRef,
              pedidoPlanoId: pedLocal.id,
              plano: planoFinal,
            });
            comissaoRepGerada = Boolean(comissaoRep);
          }
        }
        if (!comissaoRepGerada && indicadoPor) {
          const todosBonus = await listarTodosBonusComercioSincronizados();
          const jaTemBonus = todosBonus.some(
            (b) => b.pedidoPlanoId === pedLocal.id || b.comercioId === cid
          );
          if (!jaTemBonus) {
            await gerarBonusComercioPorIndicacao({
              indicadorCodigo: indicadoPor,
              comercioId: cid,
              comercioNome: pedLocal.nomeComercio || nomeRef,
              pedidoPlanoId: pedLocal.id,
              plano: planoFinal,
            });
          }
        }
      }
    }

    const precisaCriarRubiIndaNews = ehIndaNews && maiorPlanoAtivado !== 'rubi';
    const precisaCriarDeDestaque =
      pedidosMatch.length === 0 &&
      (comLocal?.planoDestaque === 'rubi' || comLocal?.planoDestaque === 'ouro');

    if (precisaCriarRubiIndaNews || precisaCriarDeDestaque) {
      const planoNovo: 'ouro' | 'rubi' = ehIndaNews
        ? 'rubi'
        : comLocal?.planoDestaque === 'rubi'
          ? 'rubi'
          : 'ouro';
      const inicioIso = uSupa?.data_cadastro || comLocal?.criadoEm || agoraIso;
      const vencimentoIso = calcularVencimentoPlanoIso(inicioIso, planoNovo);
      const novoPed: PedidoPlano = {
        id: `ped-aprov-${cid}`,
        plano: planoNovo === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
        planoTipo: planoNovo,
        formaPagamento: 'pix',
        valor: planoNovo === 'rubi' ? 'R$598,80' : 'R$299,40',
        nomeComercio: nomeRef || 'Comércio',
        whatsapp: whatsRef || 'Indaiatuba',
        comercioId: cid,
        usuarioId: cid,
        representanteCodigo: uSupa?.representante_codigo || comLocal?.representanteCodigo || undefined,
        status: 'ativo',
        pago: true,
        catalogo: [],
        criadoEm: inicioIso,
        ativadoEm: inicioIso,
        vencimentoEm: vencimentoIso,
        atualizadoEm: agoraIso,
      };
      if (supabaseAtivo()) {
        await salvarPedidoPlanoSupabase({
          id: novoPed.id,
          comercio_id: cid,
          usuario_id: cid,
          nome_comercio: novoPed.nomeComercio,
          whatsapp: novoPed.whatsapp,
          plano: novoPed.plano,
          plano_tipo: planoNovo,
          valor: novoPed.valor,
          forma_pagamento: 'pix',
          representante_codigo: novoPed.representanteCodigo || null,
          status: 'ativo',
          pago: true,
          catalogo: [],
          criado_em: inicioIso,
          ativado_em: inicioIso,
          vencimento_em: vencimentoIso,
          atualizado_em: agoraIso,
        });
      }
      reg.pedidosPlanos = [novoPed, ...reg.pedidosPlanos.filter((lp) => lp.id !== novoPed.id)].slice(
        0,
        200
      );
      maiorPlanoAtivado = escolherMaiorPlano(maiorPlanoAtivado, planoNovo);
      alterado = true;
    }

    if (comLocal && maiorPlanoAtivado) {
      comLocal.statusAprovacao = 'aprovado';
      if (comLocal.planoDestaque !== maiorPlanoAtivado) {
        comLocal.planoDestaque = maiorPlanoAtivado;
        alterado = true;
      }
    }

    if (alterado) {
      saveDb(dbCache);
    }

    return { alterado, planoAtivado: maiorPlanoAtivado };
  };

  let reconciliacaoPlanosPromise: Promise<void> | null = null;
  const reconciliarPlanosComerciosAprovados = async (): Promise<void> => {
    if (reconciliacaoPlanosPromise) return reconciliacaoPlanosPromise;
    reconciliacaoPlanosPromise = (async () => {
      try {
        const agoraIso = new Date().toISOString();
        const usuariosSupa = supabaseAtivo() ? await listarUsuariosSupabase() : null;
        const pedidosTodos = await listarTodosPedidosPlanosSincronizados();

        const aprovadosMap = new Map<
          string,
          { id: string; usuarioRow?: UsuarioSupabaseRow | null; comercioLocal?: Comercio }
        >();

        for (const c of dbCache.comercios) {
          if (c.statusAprovacao === 'aprovado') {
            aprovadosMap.set(c.id, { id: c.id, comercioLocal: c });
          }
        }
        if (Array.isArray(usuariosSupa)) {
          for (const u of usuariosSupa) {
            if ((u.tipo === 'Comercio' || u.tipo === 'Colunista') && u.status_aprovacao === 'aprovado') {
              const prev = aprovadosMap.get(u.id);
              aprovadosMap.set(u.id, {
                id: u.id,
                usuarioRow: u,
                comercioLocal: prev?.comercioLocal || dbCache.comercios.find((c) => c.id === u.id),
              });
            }
          }
        }

        for (const entry of aprovadosMap.values()) {
          const nome = (entry.usuarioRow?.nome || entry.comercioLocal?.nome || '').trim();
          const whatsDig = normalizarDigitsWhatsapp(
            entry.usuarioRow?.whatsapp || entry.comercioLocal?.whatsapp || ''
          );
          const nomeLower = nome.toLowerCase();
          const ehIndaNews = ehNomeIndaNews(nome);
          const temPendente = pedidosTodos.some((p) => {
            const st = normalizarStatusPedidoPlano(p.status);
            if (st !== 'aguardando_pagamento') return false;
            if (p.comercioId === entry.id || p.usuarioId === entry.id) return true;
            if (!p.comercioId && !p.usuarioId) {
              if (whatsDig.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === whatsDig) return true;
              if (nomeLower && (p.nomeComercio || '').trim().toLowerCase() === nomeLower) return true;
            }
            return false;
          });
          const indaNewsSemRubiAtivo =
            ehIndaNews &&
            !pedidosTodos.some(
              (p) =>
                normalizarStatusPedidoPlano(p.status) === 'ativo' &&
                (ehTextoPlanoRubi(p.planoTipo) || ehTextoPlanoRubi(p.plano)) &&
                (p.comercioId === entry.id ||
                  p.usuarioId === entry.id ||
                  ehNomeIndaNews(p.nomeComercio))
            );
          if (temPendente || indaNewsSemRubiAtivo) {
            await ativarPlanosParaComercioAprovado({
              comercioId: entry.id,
              usuarioRow: entry.usuarioRow,
              comercioLocal: entry.comercioLocal,
              agoraIso,
              forcarRubiSeIndaNews: true,
            });
          }
        }
      } catch (err) {
        console.warn('[planos] Aviso ao reconciliar comércios aprovados:', err);
      } finally {
        reconciliacaoPlanosPromise = null;
      }
    })();
    return reconciliacaoPlanosPromise;
  };

  app.get(['/api/planos/meu', '/api/planos/meu-plano'], async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      const sessao = extrairSessaoUsuario(req);
      if (!sessao?.usuarioId) {
        return res.json({ pedidoAtual: null, planoAtivo: null, catalogo: [], videoGerado: null });
      }
      let whatsappUsuario = '';
      let nomeUsuario = '';
      let statusAprovacaoConta = '';
      let usuarioSupaRow: UsuarioSupabaseRow | null = null;
      let comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
      whatsappUsuario = comLocal?.whatsapp || monLocal?.whatsapp || '';
      nomeUsuario = comLocal?.nome || monLocal?.nome || '';
      statusAprovacaoConta = comLocal?.statusAprovacao || '';

      if (supabaseAtivo()) {
        const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
        if (uSupa) {
          usuarioSupaRow = uSupa;
          whatsappUsuario = uSupa.whatsapp || whatsappUsuario;
          nomeUsuario = uSupa.nome || nomeUsuario;
          if (uSupa.status_aprovacao) {
            statusAprovacaoConta = uSupa.status_aprovacao;
          }
        }
      }

      if (statusAprovacaoConta === 'aprovado') {
        await ativarPlanosParaComercioAprovado({
          comercioId: sessao.usuarioId,
          usuarioRow: usuarioSupaRow,
          comercioLocal: comLocal,
          forcarRubiSeIndaNews: true,
        });
        comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId) || comLocal;
      }

      const status = await obterMeuPlanoUsuario({
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
        nomeComercio: nomeUsuario,
      });

      // Quem ainda não foi aprovado pelo ADM (pendente ou recusado) continua estritamente trancado
      if (statusAprovacaoConta === 'pendente' || statusAprovacaoConta === 'rejeitado') {
        const pedidoSeguro =
          status.pedidoAtual && normalizarStatusPedidoPlano(status.pedidoAtual.status) === 'ativo'
            ? {
                ...status.pedidoAtual,
                status: statusAprovacaoConta === 'rejeitado' ? ('recusado' as const) : ('aguardando_pagamento' as const),
                pago: false,
              }
            : status.pedidoAtual;
        return res.json({
          pedidoAtual: pedidoSeguro,
          planoAtivo: null,
          catalogo: [],
          videoGerado: null,
        });
      }

      const statusPedidoAtual = status.pedidoAtual
        ? normalizarStatusPedidoPlano(status.pedidoAtual.status)
        : '';
      const pedidoPendente = statusPedidoAtual === 'aguardando_pagamento';

      // Busca comércio aprovado no Supabase EXCLUSIVAMENTE pelo ID da conta logada (nunca por WhatsApp/nome)
      if ((!status.planoAtivo || status.planoAtivo === 'ouro') && !pedidoPendente && supabaseAtivo()) {
        const comerciosAprovados = await listarComerciosAprovadosSupabase();
        const comAprov = comerciosAprovados.find((c) => c.id === sessao.usuarioId);
        if (comAprov) {
          comLocal = comLocal ? { ...comLocal, ...comAprov } : comAprov;
          statusAprovacaoConta = comAprov.statusAprovacao || 'aprovado';
        }
      }

      // Apenas comércio explicitamente aprovado E sem pedido pendente pode herdar planoDestaque do próprio registro
      const ehComercioAprovado =
        Boolean(comLocal && comLocal.id === sessao.usuarioId) &&
        (comLocal?.statusAprovacao === 'aprovado' || statusAprovacaoConta === 'aprovado') &&
        !pedidoPendente;

      if (ehComercioAprovado && comLocal) {
        const planoComercio =
          ehNomeIndaNews(comLocal.nome || nomeUsuario)
            ? 'rubi'
            : comLocal.planoDestaque === 'rubi' || comLocal.planoDestaque === 'ouro'
            ? comLocal.planoDestaque
            : null;
        const planoResolvido = escolherMaiorPlano(
          status.planoAtivo || undefined,
          planoComercio || undefined
        );
        if (planoResolvido && planoResolvido !== status.planoAtivo) {
          status.planoAtivo = planoResolvido;
        }
      }

      if (status.planoAtivo === 'rubi') {
        if (
          (!Array.isArray(status.catalogo) || status.catalogo.length === 0) &&
          comLocal &&
          comLocal.id === sessao.usuarioId &&
          Array.isArray(comLocal.catalogo) &&
          comLocal.catalogo.length > 0
        ) {
          status.catalogo = comLocal.catalogo.slice(0, 20);
        }
        if (
          !status.videoGerado &&
          comLocal &&
          comLocal.id === sessao.usuarioId &&
          comLocal.videoRubi?.videoUrl
        ) {
          status.videoGerado = comLocal.videoRubi;
        }
        const regPeds = (dbCache as unknown as { pedidosPlanos?: PedidoPlano[] }).pedidosPlanos || [];
        const pedComRascunhos = regPeds.find(
          (p) =>
            (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId) &&
            Array.isArray(p.rascunhosVideos) &&
            p.rascunhosVideos.length > 0
        );
        const mapaRasc = new Map<string, VideoRubiGerado>();
        for (const v of [
          ...(status.rascunhosVideos || []),
          ...(pedComRascunhos?.rascunhosVideos || []),
        ]) {
          if (v?.id && !mapaRasc.has(v.id)) mapaRasc.set(v.id, v);
        }
        if (supabaseAtivo()) {
          const pubsVideosSupa = await listarVideosPublicacoesSupabase().catch(() => null);
          if (Array.isArray(pubsVideosSupa)) {
            for (const { publicacao: pub, metaVideo } of pubsVideosSupa) {
              const ehDoComercio =
                pub.comercioId === sessao.usuarioId ||
                pub.usuarioId === sessao.usuarioId ||
                metaVideo?.comercioId === sessao.usuarioId;
              if (!ehDoComercio) continue;
              const vidId = String(metaVideo?.videoId || pub.id).trim();
              if (!vidId || mapaRasc.has(vidId)) continue;
              const stVid = normalizarStatusVideoPortal(
                pub.statusVideo ?? metaVideo?.status_video,
                Boolean(metaVideo?.rascunho)
              );
              const urlVid = pub.videoUrl || pub.midiaUrl || '';
              if (!urlVid) continue;
              mapaRasc.set(vidId, {
                id: vidId,
                publicacaoId: pub.id,
                pedidoPlanoId: metaVideo?.pedidoPlanoId || status.pedidoAtual?.id,
                comercioNome: metaVideo?.comercioNome || pub.autorNome || 'Comércio',
                whatsapp: metaVideo?.whatsapp || pub.whatsapp || '',
                titulo: pub.titulo || 'Vídeo Rubi',
                preco: metaVideo?.preco || pub.precoPromocao || '',
                texto: pub.texto || '',
                logoFoto: metaVideo?.logoFoto || pub.autorFoto,
                posterUrl: metaVideo?.posterUrl,
                videoUrl: urlVid,
                streamUrl: urlVid,
                downloadUrl: `${urlVid}${urlVid.includes('?') ? '&' : '?'}download=1`,
                mimeType: 'video/mp4',
                extensao: 'mp4',
                duracaoSegundos: 10,
                largura: 540,
                altura: 960,
                tipoVideo: metaVideo?.tipoVideo,
                voz: metaVideo?.voz,
                trilhaAudio: metaVideo?.trilhaAudio,
                comVoz: Boolean(metaVideo?.comVoz),
                imagemConfirmada: true,
                temAudioConfirmado: true,
                criadoEm: metaVideo?.criadoEm || pub.criadoEm,
                publicadoEm: stVid === STATUS_VIDEO_PUBLICADO ? metaVideo?.publicadoEm || pub.criadoEm : undefined,
                rascunho: stVid === STATUS_VIDEO_RASCUNHO,
                statusVideo: stVid,
              });
            }
          }
        }
        status.rascunhosVideos = Array.from(mapaRasc.values())
          .sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0))
          .slice(0, 40);
      } else {
        // Contas pendentes, sem plano ou Ouro nunca recebem catálogo nem vídeo Rubi
        status.catalogo = [];
        status.videoGerado = null;
        status.rascunhosVideos = [];
      }

      if (
        status.planoAtivo &&
        (!status.pedidoAtual || normalizarStatusPedidoPlano(status.pedidoAtual.status) !== 'ativo')
      ) {
        const inicioIso =
          status.pedidoAtual?.ativadoEm ||
          comLocal?.criadoEm ||
          status.pedidoAtual?.criadoEm ||
          new Date().toISOString();
        const vencimentoIso =
          status.pedidoAtual?.vencimentoEm ||
          calcularVencimentoPlanoIso(inicioIso, status.planoAtivo);
        status.pedidoAtual = {
          id: status.pedidoAtual?.id || `plano-ativo-${sessao.usuarioId}`,
          plano: status.planoAtivo === 'rubi' ? 'Plano Rubi' : 'Plano Ouro',
          planoTipo: status.planoAtivo,
          formaPagamento: status.pedidoAtual?.formaPagamento || 'pix',
          valor: status.pedidoAtual?.valor || 'Ativo',
          nomeComercio: comLocal?.nome || nomeUsuario || status.pedidoAtual?.nomeComercio || 'Comércio',
          whatsapp: comLocal?.whatsapp || whatsappUsuario || status.pedidoAtual?.whatsapp || '',
          comercioId: sessao.usuarioId,
          usuarioId: sessao.usuarioId,
          status: 'ativo',
          pago: true,
          catalogo: status.catalogo,
          videoGerado: status.videoGerado,
          criadoEm: comLocal?.criadoEm || status.pedidoAtual?.criadoEm || inicioIso,
          ativadoEm: inicioIso,
          vencimentoEm: vencimentoIso,
        };
      }

      if (status.planoAtivo) {
        const inicioFinal =
          status.dataInicio ||
          status.pedidoAtual?.ativadoEm ||
          status.pedidoAtual?.criadoEm ||
          comLocal?.criadoEm ||
          new Date().toISOString();
        const vencimentoFinal =
          status.dataVencimento ||
          status.pedidoAtual?.vencimentoEm ||
          calcularVencimentoPlanoIso(inicioFinal, status.planoAtivo);
        status.dataInicio = inicioFinal;
        status.dataVencimento = vencimentoFinal;
        if (status.pedidoAtual) {
          status.pedidoAtual.pago = true;
          status.pedidoAtual.ativadoEm = status.pedidoAtual.ativadoEm || inicioFinal;
          status.pedidoAtual.vencimentoEm = status.pedidoAtual.vencimentoEm || vencimentoFinal;
        }
        const cotaBanners = obterCotaBannersMes({
          comercioId: sessao.usuarioId,
          usuarioId: sessao.usuarioId,
          whatsapp: comLocal?.whatsapp || whatsappUsuario,
          nomeComercio: comLocal?.nome || nomeUsuario,
          planoAtivo: status.planoAtivo,
        });
        status.bannersNoMes = cotaBanners.bannersNoMes;
        status.limiteBannersMes = cotaBanners.limiteMensal;
        status.bannersRestantes = cotaBanners.bannersRestantes;
      }

      if (status.planoAtivo === 'rubi') {
        const cota = await obterCotaVideosRubiMes({
          comercioId: sessao.usuarioId,
          usuarioId: sessao.usuarioId,
        });
        return res.json({
          ...status,
          videosNoMes: cota.videosNoMes,
          limiteVideosMes: cota.limiteMensal,
          dataLiberacaoVideos: cota.dataLiberacao,
        });
      }
      return res.json({
        ...status,
        videosNoMes: 0,
        limiteVideosMes: 30,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao consultar status do plano.',
      });
    }
  });

  const localizarOuCriarPedidoRubiComercio = async (params: {
    sessaoUsuarioId?: string;
    comercioIdBody?: string;
    pedidoPlanoIdBody?: string;
    comercioNome: string;
    whatsapp: string;
  }) => {
    if (!params.sessaoUsuarioId) {
      const errAcesso = new Error('Faça login com sua conta de Comércio para usar o Plano Rubi.') as Error & { statusCode?: number };
      errAcesso.statusCode = 401;
      throw errAcesso;
    }

    const statusAprov = await obterStatusAprovacaoConta(params.sessaoUsuarioId);
    if (statusAprov === 'pendente' || statusAprov === 'rejeitado') {
      const errLock = new Error('Seu cadastro ainda está pendente de aprovação do ADM.') as Error & { statusCode?: number };
      errLock.statusCode = 403;
      throw errLock;
    }

    const todos = await listarTodosPedidosPlanosSincronizados();
    const digitos = normalizarDigitsWhatsapp(params.whatsapp);
    const nomeLower = params.comercioNome.trim().toLowerCase();

    const pontuar = (p: PedidoPlano): number => {
      let score = 0;
      if (params.pedidoPlanoIdBody && p.id === params.pedidoPlanoIdBody) score += 100;
      if (
        params.sessaoUsuarioId &&
        (p.usuarioId === params.sessaoUsuarioId || p.comercioId === params.sessaoUsuarioId)
      ) {
        score += 40;
      }
      if (
        params.comercioIdBody &&
        (p.comercioId === params.comercioIdBody || p.usuarioId === params.comercioIdBody)
      ) {
        score += 40;
      }
      if (digitos.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digitos) score += 30;
      if (nomeLower && p.nomeComercio.trim().toLowerCase() === nomeLower) score += 25;
      if (score > 0 && identificarPlanoTipo(p.plano) === 'rubi') score += 15;
      if (score > 0 && normalizarStatusPedidoPlano(p.status) === 'ativo') score += 10;
      return score;
    };

    const candidatos = todos
      .map((p) => ({ p, s: pontuar(p) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);

    let pedidoAlvo = candidatos[0]?.p || null;

    let userMatch: UsuarioSupabaseRow | null = null;
    if (supabaseAtivo()) {
      const uidBusca =
        params.sessaoUsuarioId ||
        params.comercioIdBody ||
        pedidoAlvo?.comercioId ||
        pedidoAlvo?.usuarioId;
      if (uidBusca) {
        userMatch = await buscarUsuarioPorIdSupabase(uidBusca);
      }
      if (!userMatch) {
        const listaSupa = await listarUsuariosSupabase();
        userMatch =
          (listaSupa || []).find(
            (u) =>
              (digitos.length >= 8 && normalizarDigitsWhatsapp(u.whatsapp) === digitos) ||
              (nomeLower && u.nome.trim().toLowerCase() === nomeLower)
          ) || null;
      }
    }

    const comLocalSessao = dbCache.comercios.find((c) => c.id === params.sessaoUsuarioId);
    const temRubiAtivo =
      (pedidoAlvo &&
        normalizarStatusPedidoPlano(pedidoAlvo.status) === 'ativo' &&
        (ehTextoPlanoRubi(pedidoAlvo.planoTipo) || ehTextoPlanoRubi(pedidoAlvo.plano))) ||
      (statusAprov === 'aprovado' && comLocalSessao?.planoDestaque === 'rubi');

    if (!temRubiAtivo) {
      const errLock = new Error('Recurso exclusivo para Comércio aprovado com Plano Rubi ativo.') as Error & { statusCode?: number };
      errLock.statusCode = 403;
      throw errLock;
    }

    const agoraIso = new Date().toISOString();
    if (!pedidoAlvo) {
      const vencimentoIso = calcularVencimentoPlanoIso(agoraIso, 'rubi');
      const novoPedido: PedidoPlano = {
        id: `ped-rubi-${Date.now()}`,
        plano: 'PLANO RUBI',
        planoTipo: 'rubi',
        formaPagamento: 'pix',
        valor: 'R$598,80',
        nomeComercio: params.comercioNome || userMatch?.nome || 'Comércio Rubi',
        whatsapp: params.whatsapp || userMatch?.whatsapp || 'Não informado',
        comercioId: userMatch?.id || params.comercioIdBody || params.sessaoUsuarioId || undefined,
        usuarioId: params.sessaoUsuarioId || userMatch?.id || undefined,
        status: 'ativo',
        pago: true,
        catalogo: [],
        criadoEm: agoraIso,
        ativadoEm: agoraIso,
        vencimentoEm: vencimentoIso,
        atualizadoEm: agoraIso,
      };
      if (supabaseAtivo()) {
        const rowInsert: PedidoPlanoSupabaseRow = {
          id: novoPedido.id,
          comercio_id: novoPedido.comercioId || null,
          usuario_id: novoPedido.usuarioId || null,
          nome_comercio: novoPedido.nomeComercio,
          whatsapp: novoPedido.whatsapp,
          plano: 'PLANO RUBI',
          plano_tipo: 'rubi',
          valor: novoPedido.valor,
          forma_pagamento: 'pix',
          status: 'ativo',
          pago: true,
          catalogo: [],
          criado_em: agoraIso,
          ativado_em: agoraIso,
          vencimento_em: vencimentoIso,
          atualizado_em: agoraIso,
        };
        const resIns = await salvarPedidoPlanoSupabase(rowInsert);
        if (!resIns.ok) {
          throw new Error(resIns.erro || 'Erro ao criar registro Plano Rubi no Supabase.');
        }
      }
      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];
      reg.pedidosPlanos = [novoPedido, ...reg.pedidosPlanos];
      pedidoAlvo = novoPedido;
    }

    const comercioIdPublico =
      pedidoAlvo.comercioId ||
      userMatch?.id ||
      pedidoAlvo.usuarioId ||
      pedidoAlvo.id;

    return { pedidoAlvo, userMatch, comercioIdPublico };
  };

  app.post('/api/planos/catalogo', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const bruto = Array.isArray(body.catalogo) ? body.catalogo : [];
      const comercioNomeBody = String(body.comercioNome || '').trim().slice(0, 100);
      const whatsappBody = String(body.whatsapp || '').trim().slice(0, 30);
      const comercioIdBody = String(body.comercioId || '').trim().slice(0, 80);
      const pedidoPlanoIdBody = String(body.pedidoPlanoId || '').trim().slice(0, 80);

      let nomeBase = comercioNomeBody;
      let whatsBase = whatsappBody;
      if ((!nomeBase || !whatsBase) && sessao?.usuarioId) {
        const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
        const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
        nomeBase = nomeBase || comLocal?.nome || monLocal?.nome || '';
        whatsBase = whatsBase || comLocal?.whatsapp || monLocal?.whatsapp || '';
        if ((!nomeBase || !whatsBase) && supabaseAtivo()) {
          const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
          nomeBase = nomeBase || uSupa?.nome || '';
          whatsBase = whatsBase || uSupa?.whatsapp || '';
        }
      }

      if (!sessao?.usuarioId && !nomeBase) {
        return res
          .status(400)
          .json({ erro: 'Informe o nome do comércio para salvar o catálogo no Supabase.' });
      }

      const { pedidoAlvo, comercioIdPublico } = await localizarOuCriarPedidoRubiComercio({
        sessaoUsuarioId: sessao?.usuarioId,
        comercioIdBody,
        pedidoPlanoIdBody,
        comercioNome: nomeBase || 'Comércio Rubi',
        whatsapp: whatsBase,
      });

      const catalogoLimpo: CatalogoItem[] = bruto
        .slice(0, 20)
        .map((item: Partial<CatalogoItem>, idx: number) => ({
          id: String(item?.id || `cat-${Date.now()}-${idx}`).slice(0, 60),
          nome: String(item?.nome || '').trim().slice(0, 90),
          preco: String(item?.preco || '').trim().slice(0, 40),
          descricao: String(item?.descricao || '').trim().slice(0, 260) || undefined,
          foto:
            typeof item?.foto === 'string' &&
            (item.foto.startsWith('data:image/') || /^https?:\/\//i.test(item.foto)) &&
            item.foto.length < 1_500_000
              ? item.foto
              : undefined,
        }))
        .filter((item: CatalogoItem) => Boolean(item.nome));

      const agoraIso = new Date().toISOString();
      if (supabaseAtivo()) {
        const resSupa = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
          catalogo: catalogoLimpo,
          ...(sessao?.usuarioId && !pedidoAlvo.usuarioId
            ? { usuario_id: sessao.usuarioId }
            : {}),
          ...(comercioIdPublico && !pedidoAlvo.comercioId
            ? { comercio_id: comercioIdPublico }
            : {}),
          ...(nomeBase ? { nome_comercio: nomeBase } : {}),
          ...(whatsBase ? { whatsapp: whatsBase } : {}),
          atualizado_em: agoraIso,
        });
        if (!resSupa.ok) {
          return res
            .status(400)
            .json({ erro: resSupa.erro || 'Erro ao salvar catálogo no Supabase.' });
        }
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];
      const localPed = reg.pedidosPlanos.find((p) => p.id === pedidoAlvo.id);
      if (localPed) {
        localPed.catalogo = catalogoLimpo;
        if (sessao?.usuarioId && !localPed.usuarioId) localPed.usuarioId = sessao.usuarioId;
        if (comercioIdPublico && !localPed.comercioId) localPed.comercioId = comercioIdPublico;
        if (nomeBase) localPed.nomeComercio = nomeBase;
        if (whatsBase) localPed.whatsapp = whatsBase;
        localPed.atualizadoEm = agoraIso;
      }

      const comerciosAtualizados = await listarComerciosAprovadosSupabase();
      if (comerciosAtualizados.length > 0) {
        dbCache.comercios = comerciosAtualizados;
      }
      const digAlvo = normalizarDigitsWhatsapp(whatsBase);
      const nomeAlvoLower = nomeBase.trim().toLowerCase();
      const comLocal = dbCache.comercios.find(
        (c) =>
          c.id === comercioIdPublico ||
          (sessao?.usuarioId && c.id === sessao.usuarioId) ||
          (digAlvo.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digAlvo) ||
          (nomeAlvoLower && c.nome.trim().toLowerCase() === nomeAlvoLower)
      );
      if (comLocal) comLocal.catalogo = catalogoLimpo;
      saveDb(dbCache);

      return res.json({
        ok: true,
        catalogo: catalogoLimpo,
        pedidoId: pedidoAlvo.id,
        comercioId: comercioIdPublico,
        linkCatalogo: `/?catalogo=${encodeURIComponent(comercioIdPublico)}`,
        comercios: dbCache.comercios,
      });
    } catch (err) {
      const statusHttp =
        err && typeof err === 'object' && typeof (err as { statusCode?: number }).statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : 500;
      return res.status(statusHttp).json({
        erro: err instanceof Error ? err.message : 'Erro ao salvar catálogo no Supabase.',
      });
    }
  });

  interface VideoRubiCacheItem {
    filePath: string;
    mimeType: string;
    nomeArquivo: string;
    createdAt: number;
  }

  const videosRubiArquivoCache = new Map<string, VideoRubiCacheItem>();

  const montarNomeArquivoVideoRubi = (
    comercioNome: string,
    extensao: 'mp4' | 'webm'
  ): string => {
    const slug = (comercioNome || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    return `${slug || 'comercio'}-video-rubi.${extensao}`;
  };

  const limparCacheVideosRubiAntigos = () => {
    const agora = Date.now();
    for (const [k, item] of videosRubiArquivoCache.entries()) {
      if (agora - item.createdAt > 2 * 60 * 60 * 1000) {
        videosRubiArquivoCache.delete(k);
        try {
          if (fs.existsSync(item.filePath)) fs.unlinkSync(item.filePath);
        } catch {
          // ignora
        }
      }
    }
    while (videosRubiArquivoCache.size > 25) {
      const primeiro = videosRubiArquivoCache.keys().next().value;
      if (!primeiro) break;
      const antigo = videosRubiArquivoCache.get(primeiro);
      videosRubiArquivoCache.delete(primeiro);
      if (antigo) {
        try {
          if (fs.existsSync(antigo.filePath)) fs.unlinkSync(antigo.filePath);
        } catch {
          // ignora
        }
      }
    }
  };

  const registrarVideoRubiCache = (
    buf: Buffer,
    extensao: 'mp4' | 'webm',
    comercioNome: string
  ): {
    token: string;
    nomeArquivo: string;
    downloadUrl: string;
    streamUrl: string;
  } => {
    limparCacheVideosRubiAntigos();
    const token = crypto.randomBytes(16).toString('hex');
    const nomeArquivo = montarNomeArquivoVideoRubi(comercioNome, extensao);
    const filePath = path.join(os.tmpdir(), `rubi-dl-${token}.${extensao}`);
    fs.writeFileSync(filePath, buf);
    videosRubiArquivoCache.set(token, {
      filePath,
      mimeType: extensao === 'webm' ? 'video/webm' : 'video/mp4',
      nomeArquivo,
      createdAt: Date.now(),
    });
    const arqEnc = encodeURIComponent(nomeArquivo);
    return {
      token,
      nomeArquivo,
      downloadUrl: `/api/planos/video-rubi/${token}/${arqEnc}?download=1`,
      streamUrl: `/api/planos/video-rubi/${token}/${arqEnc}`,
    };
  };

  app.post('/api/planos/preparar-download-video-rubi', (req, res) => {
    try {
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || 'comercio').trim().slice(0, 100);
      const extensao: 'mp4' | 'webm' = body.extensao === 'webm' ? 'webm' : 'mp4';
      const rawUrl =
        typeof body.videoUrl === 'string'
          ? body.videoUrl.trim()
          : typeof body.videoDataUrl === 'string'
            ? body.videoDataUrl.trim()
            : '';
      const idxB64 = rawUrl.indexOf(';base64,');
      if (!rawUrl.startsWith('data:video/') || idxB64 < 11 || idxB64 > 200) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo inválido para preparar o download.',
        });
      }
      const cabecalhoMime = rawUrl.slice(5, idxB64).toLowerCase();
      const buf = Buffer.from(rawUrl.slice(idxB64 + 8), 'base64');
      if (buf.length < 128 || buf.length > 30 * 1024 * 1024) {
        return res.status(400).json({
          erro: 'Tamanho do arquivo de vídeo inválido para download.',
        });
      }
      const extFinal: 'mp4' | 'webm' =
        cabecalhoMime.includes('webm') || extensao === 'webm'
          ? body.extensao === 'mp4'
            ? 'mp4'
            : 'webm'
          : 'mp4';
      const cacheInfo = registrarVideoRubiCache(buf, extFinal, comercioNome);
      return res.json({
        ok: true,
        ...cacheInfo,
      });
    } catch (err) {
      return res.status(500).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Erro ao preparar o link de download do vídeo.',
      });
    }
  });

  const servirVideoRubiCache = (req: express.Request, res: express.Response) => {
    const token = String(req.params.token || '').trim();
    if (!/^[a-f0-9]{16,64}$/i.test(token)) {
      return res.status(404).json({ erro: 'Vídeo não encontrado.' });
    }
    const item = videosRubiArquivoCache.get(token);
    if (!item || !fs.existsSync(item.filePath)) {
      return res.status(404).json({
        erro: 'Arquivo de vídeo expirado no servidor. Gere ou abra novamente o vídeo.',
      });
    }

    const stat = fs.statSync(item.filePath);
    const total = stat.size;
    const ehDownload = req.query.download === '1';
    const nomeBruto = String(req.params.arquivo || req.query.arquivo || item.nomeArquivo || 'video-rubi.mp4');
    const safeNome = nomeBruto.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 80) || item.nomeArquivo;

    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader(
      'Content-Disposition',
      `${ehDownload ? 'attachment' : 'inline'}; filename="${safeNome}"`
    );

    const rangeHeader = req.headers.range;
    if (!ehDownload && typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
      const partes = rangeHeader.replace(/bytes=/, '').split('-');
      const start = Math.max(0, Number.parseInt(partes[0] || '0', 10) || 0);
      const endReq = partes[1] ? Number.parseInt(partes[1], 10) : total - 1;
      const end = Math.min(total - 1, Number.isFinite(endReq) ? endReq : total - 1);
      if (start >= total || end < start) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(item.filePath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(total));
    fs.createReadStream(item.filePath).pipe(res);
  };

  app.get('/api/planos/video-rubi/:token', servirVideoRubiCache);
  app.get('/api/planos/video-rubi/:token/:arquivo', servirVideoRubiCache);

  const videosPersistidosCache = new Map<
    string,
    { buffer: Buffer; mimeType: string; nomeArquivo: string; expiraEm: number }
  >();

  const limparVideosPersistidosCache = () => {
    const agora = Date.now();
    for (const [k, v] of videosPersistidosCache.entries()) {
      if (v.expiraEm <= agora) videosPersistidosCache.delete(k);
    }
    while (videosPersistidosCache.size > 20) {
      const oldest = videosPersistidosCache.keys().next().value;
      if (!oldest) break;
      videosPersistidosCache.delete(oldest);
    }
  };

  const decodificarDataUrlVideo = (
    rawUrl: string
  ): { buffer: Buffer; mimeType: string } | null => {
    const limpo = rawUrl.trim();
    const idx = limpo.indexOf(';base64,');
    if (!limpo.startsWith('data:video/') || idx < 11) return null;
    const mimeRaw = limpo.slice(5, idx).split(';')[0].trim().toLowerCase();
    const mimeType = mimeRaw.includes('webm') ? 'video/webm' : 'video/mp4';
    const buffer = Buffer.from(limpo.slice(idx + 8), 'base64');
    if (buffer.length < 128) return null;
    return { buffer, mimeType };
  };

  const servirBufferVideoComRange = (
    req: express.Request,
    res: express.Response,
    item: { buffer: Buffer; mimeType: string; nomeArquivo: string }
  ) => {
    const total = item.buffer.length;
    const ehDownload = req.query.download === '1';
    const safeNome =
      item.nomeArquivo.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 80) || 'video-rubi.mp4';

    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.setHeader(
      'Content-Disposition',
      `${ehDownload ? 'attachment' : 'inline'}; filename="${safeNome}"`
    );

    const rangeHeader = req.headers.range;
    if (!ehDownload && typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
      const partes = rangeHeader.replace(/bytes=/, '').split('-');
      const start = Math.max(0, Number.parseInt(partes[0] || '0', 10) || 0);
      const endReq = partes[1] ? Number.parseInt(partes[1], 10) : total - 1;
      const end = Math.min(total - 1, Number.isFinite(endReq) ? endReq : total - 1);
      if (start >= total || end < start) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(end - start + 1));
      res.end(item.buffer.subarray(start, end + 1));
      return;
    }

    res.setHeader('Content-Length', String(total));
    res.end(item.buffer);
  };

  app.get('/api/videos-portal/:arquivo', (req, res) => {
    const bruto = path.basename(String(req.params.arquivo || '').trim());
    if (!/^[a-zA-Z0-9_-]+\.(mp4|webm)$/i.test(bruto)) {
      return res.status(404).json({ erro: 'Vídeo não encontrado.' });
    }
    const caminho = path.join(VIDEOS_PORTAL_DIR, bruto);
    if (!fs.existsSync(caminho)) {
      return res.status(404).json({ erro: 'Arquivo de vídeo não encontrado no servidor.' });
    }
    const stat = fs.statSync(caminho);
    const total = stat.size;
    const ehDownload = req.query.download === '1';
    const mimeType = bruto.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4';

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader(
      'Content-Disposition',
      `${ehDownload ? 'attachment' : 'inline'}; filename="${bruto}"`
    );

    const rangeHeader = req.headers.range;
    if (!ehDownload && typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
      const partes = rangeHeader.replace(/bytes=/, '').split('-');
      const start = Math.max(0, Number.parseInt(partes[0] || '0', 10) || 0);
      const endReq = partes[1] ? Number.parseInt(partes[1], 10) : total - 1;
      const end = Math.min(total - 1, Number.isFinite(endReq) ? endReq : total - 1);
      if (start >= total || end < start) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(caminho, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(total));
    fs.createReadStream(caminho).pipe(res);
  });

  app.get('/api/comercios/:id/video-rubi', async (req, res) => {
    try {
      const comercioId = String(req.params.id || '').trim();
      const version = String(req.query.v || 'atual').trim();
      if (!comercioId) {
        return res.status(404).json({ erro: 'Vídeo não encontrado.' });
      }
      limparVideosPersistidosCache();
      const cacheKey = `com:${comercioId}:${version}`;
      const cached = videosPersistidosCache.get(cacheKey);
      if (cached) {
        servirBufferVideoComRange(req, res, cached);
        return;
      }

      const candidatos: VideoRubiGerado[] = [];
      const [todosPedidos, publicacoesSupa] = await Promise.all([
        listarTodosPedidosPlanosSincronizados(),
        supabaseAtivo() ? listarPublicacoesSupabase() : Promise.resolve(dbCache.publicacoes),
      ]);
      const comLocal = dbCache.comercios.find((c) => c.id === comercioId);
      const digAlvo = normalizarDigitsWhatsapp(comLocal?.whatsapp || '');
      const nomeAlvo = (comLocal?.nome || '').trim().toLowerCase();

      for (const ped of todosPedidos) {
        const bate =
          ped.comercioId === comercioId ||
          ped.usuarioId === comercioId ||
          ped.id === comercioId ||
          (digAlvo.length >= 8 && normalizarDigitsWhatsapp(ped.whatsapp) === digAlvo) ||
          (nomeAlvo && ped.nomeComercio.trim().toLowerCase() === nomeAlvo);
        if (bate && ped.videoGerado?.videoUrl?.startsWith('data:video/')) {
          candidatos.push(ped.videoGerado);
        }
      }
      for (const pub of publicacoesSupa || []) {
        const ehVid = pub.tipo === 'video' || pub.midiaTipo === 'video';
        const urlVid = pub.videoUrl?.trim()
          ? pub.videoUrl.trim()
          : pub.midiaUrl?.trim()
            ? pub.midiaUrl.trim()
            : '';
        if (!ehVid || !urlVid) continue;
        const bate =
          pub.comercioId === comercioId ||
          pub.usuarioId === comercioId ||
          pub.id === comercioId ||
          (digAlvo.length >= 8 && normalizarDigitsWhatsapp(pub.whatsapp) === digAlvo) ||
          (nomeAlvo && pub.autorNome.trim().toLowerCase() === nomeAlvo);
        if (bate) {
          candidatos.push({
            id: pub.id,
            comercioNome: pub.autorNome,
            whatsapp: pub.whatsapp || '',
            titulo: pub.titulo || '',
            preco: pub.precoPromocao || '',
            texto: pub.texto || '',
            videoUrl: urlVid,
            mimeType: 'video/mp4',
            extensao: 'mp4',
            duracaoSegundos: 10,
            publicacaoId: pub.id,
            publicadoEm: pub.criadoEm,
            criadoEm: pub.criadoEm,
          });
        }
      }
      if (comLocal?.videoRubi?.videoUrl?.startsWith('data:video/')) {
        candidatos.push(comLocal.videoRubi);
      }

      candidatos.sort((a, b) => timestampVideoRubi(b) - timestampVideoRubi(a));
      const escolhido =
        (version && version !== 'atual'
          ? candidatos.find((c) => c.id === version || c.publicacaoId === version)
          : undefined) || candidatos[0];
      if (!escolhido?.videoUrl) {
        return res.status(404).json({ erro: 'Vídeo Rubi não encontrado para este comércio.' });
      }

      let rawVideoUrl = escolhido.videoUrl;
      if (ehUrlVideoPublicaPermanente(rawVideoUrl)) {
        res.redirect(302, rawVideoUrl.trim());
        return;
      }
      if (ehUrlVideoTemporaria(rawVideoUrl)) {
        return res.status(404).json({
          erro: 'Vídeo antigo com endereço temporário indisponível. Gere e publique novamente.',
          videoInvalido: true,
        });
      }
      if (!rawVideoUrl.startsWith('data:video/') && supabaseAtivo()) {
        const pubIdBusca = escolhido.publicacaoId || escolhido.id;
        if (pubIdBusca) {
          const pubCompleta = await buscarPublicacaoPorIdSupabase(pubIdBusca);
          if (ehUrlVideoPublicaPermanente(pubCompleta?.videoUrl)) {
            res.redirect(302, pubCompleta!.videoUrl!.trim());
            return;
          }
          if (pubCompleta?.videoUrl?.startsWith('data:video/')) {
            rawVideoUrl = pubCompleta.videoUrl;
          } else if (pubCompleta?.midiaUrl?.startsWith('data:video/')) {
            rawVideoUrl = pubCompleta.midiaUrl;
          }
        }
      }
      if (!rawVideoUrl.startsWith('data:video/')) {
        return res.status(404).json({
          erro: 'Vídeo Rubi indisponível. Gere e publique novamente.',
          videoInvalido: true,
        });
      }

      const decoded = decodificarDataUrlVideo(rawVideoUrl);
      if (!decoded) {
        return res.status(404).json({ erro: 'Arquivo de vídeo inválido.', videoInvalido: true });
      }
      const entry = {
        ...decoded,
        nomeArquivo: montarNomeArquivoVideoRubi(escolhido.comercioNome || 'comercio', decoded.mimeType === 'video/webm' ? 'webm' : 'mp4'),
        expiraEm: Date.now() + 15 * 60 * 1000,
      };
      videosPersistidosCache.set(cacheKey, entry);
      servirBufferVideoComRange(req, res, entry);
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao transmitir vídeo Rubi.',
      });
    }
  });

  app.get('/api/planos/video-publicacao/:id', async (req, res) => {
    try {
      const pubId = String(req.params.id || '').trim();
      if (!pubId) {
        return res.status(404).json({ erro: 'Vídeo da publicação não encontrado.', videoInvalido: true });
      }
      limparVideosPersistidosCache();
      const cacheKey = `pub:${pubId}`;
      const cached = videosPersistidosCache.get(cacheKey);
      if (cached) {
        servirBufferVideoComRange(req, res, cached);
        return;
      }

      let pub: Publicacao | null | undefined = null;
      if (supabaseAtivo()) {
        pub = await buscarPublicacaoPorIdSupabase(pubId);
      }
      if (!pub) {
        pub = dbCache.publicacoes.find((p) => p.id === pubId) || null;
      }
      if (!pub) {
        return res.status(404).json({
          erro: 'Vídeo da publicação não encontrado. Gere e publique novamente.',
          videoInvalido: true,
        });
      }
      if (ehUrlVideoPublicaPermanente(pub.videoUrl)) {
        res.redirect(302, pub.videoUrl!.trim());
        return;
      }
      if (ehUrlVideoPublicaPermanente(pub.midiaUrl)) {
        res.redirect(302, pub.midiaUrl!.trim());
        return;
      }
      const rawUrl = pub.videoUrl?.startsWith('data:video/')
        ? pub.videoUrl
        : pub.midiaUrl?.startsWith('data:video/')
          ? pub.midiaUrl
          : '';
      if (!rawUrl) {
        return res.status(404).json({
          erro: 'Vídeo antigo com endereço temporário indisponível. Gere e publique novamente.',
          videoInvalido: true,
        });
      }
      const decoded = decodificarDataUrlVideo(rawUrl);
      if (!decoded) {
        return res.status(404).json({ erro: 'Arquivo de vídeo inválido.', videoInvalido: true });
      }
      const entry = {
        ...decoded,
        nomeArquivo: montarNomeArquivoVideoRubi(pub.autorNome || 'comercio', decoded.mimeType === 'video/webm' ? 'webm' : 'mp4'),
        expiraEm: Date.now() + 15 * 60 * 1000,
      };
      videosPersistidosCache.set(cacheKey, entry);
      servirBufferVideoComRange(req, res, entry);
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao transmitir vídeo da publicação.',
      });
    }
  });

  const dividirTextoParaTtsPtBr = (texto: string, maxChars = 175): string[] => {
    const limpo = (texto || '').replace(/\s+/g, ' ').trim();
    if (!limpo) return [];
    if (limpo.length <= maxChars) return [limpo];

    const sentencas = limpo
      .split(/(?<=[.!?;,])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const blocos: string[] = [];
    let atual = '';
    for (const s of sentencas) {
      if (s.length > maxChars) {
        if (atual) {
          blocos.push(atual);
          atual = '';
        }
        const palavras = s.split(' ');
        let sub = '';
        for (const pal of palavras) {
          const cand = sub ? `${sub} ${pal}` : pal;
          if (cand.length > maxChars && sub) {
            blocos.push(sub);
            sub = pal;
          } else {
            sub = cand;
          }
        }
        if (sub) atual = sub;
      } else {
        const cand = atual ? `${atual} ${s}` : s;
        if (cand.length > maxChars && atual) {
          blocos.push(atual);
          atual = s;
        } else {
          atual = cand;
        }
      }
    }
    if (atual) blocos.push(atual);
    return blocos;
  };

  const obterListaVideosAdm = (): VideoRubiGerado[] => {
    const reg = dbCache as unknown as { videosAdm?: VideoRubiGerado[] };
    if (!Array.isArray(reg.videosAdm)) reg.videosAdm = [];
    return reg.videosAdm;
  };

  const obterAudioVozRubiServidor = async (params: {
    texto: string;
    titulo?: string;
    voz?: VozVideoPortal;
  }): Promise<{ buffer: Buffer; extensao: 'wav' | 'mp3' | 'ogg'; origem: string }> => {
    const textoSan = sanitizarTextoPortuguesComAcento(params.texto || '');
    const tituloSan = sanitizarTextoPortuguesComAcento(params.titulo || '');
    const falaLimpa = (textoSan || '').trim() || (tituloSan || '').trim();
    if (!falaLimpa) {
      throw new Error('Informe o Texto do vídeo para gerar a narração em português.');
    }
    const vozSelecionada: string =
      params.voz === 'Aoede' ||
      params.voz === 'Puck' ||
      params.voz === 'Charon' ||
      params.voz === 'Kore'
        ? params.voz
        : 'Kore';
    let ultimaFalha = '';

    if (audioAi) {
      for (let tentativa = 0; tentativa < 2; tentativa += 1) {
        try {
          const interaction = await Promise.race([
            audioAi.interactions.create({
              model: 'gemini-3.8-flash-lite-tts',
              input: [
                {
                  type: 'text',
                  text: falaLimpa,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style:
                        'Locutor comercial brasileiro em português do Brasil, lendo exatamente o texto informado palavra por palavra, com dicção clara e sem adicionar nem trocar palavras',
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [{ language: 'pt-BR', voice: vozSelecionada }],
              },
              store: false,
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('Tempo limite na geração de voz IA.')), 12000)
            ),
          ]);
          const audioOut = interaction.output_audio;
          if (audioOut?.data) {
            const buf = Buffer.from(audioOut.data, 'base64');
            if (buf.length > 300) {
              const mime = String(audioOut.mime_type || 'audio/wav').toLowerCase();
              const extensao: 'wav' | 'mp3' | 'ogg' =
                mime.includes('mp3') || mime.includes('mpeg')
                  ? 'mp3'
                  : mime.includes('ogg')
                    ? 'ogg'
                    : 'wav';
              return {
                buffer: buf,
                extensao,
                origem: `gemini-tts:${vozSelecionada}`,
              };
            }
          }
          ultimaFalha = 'A IA não retornou dados de áudio válidos.';
        } catch (err) {
          ultimaFalha =
            err instanceof Error ? err.message : 'Falha na geração de voz via Gemini TTS.';
        }
      }
    }

    try {
      const partesTts = dividirTextoParaTtsPtBr(falaLimpa, 175);
      const buffers: Buffer[] = [];
      for (const parte of partesTts) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
            parte
          )}&tl=pt-BR&client=tw-ob`;
          const ttsResp = await fetch(ttsUrl, {
            signal: controller.signal,
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            },
          });
          if (!ttsResp.ok) {
            ultimaFalha = ultimaFalha || `Serviço de voz retornou status ${ttsResp.status}.`;
            break;
          }
          const arrBuf = await ttsResp.arrayBuffer();
          if (arrBuf.byteLength > 300) {
            buffers.push(Buffer.from(arrBuf));
          }
        } finally {
          clearTimeout(timer);
        }
      }
      if (buffers.length > 0 && buffers.length === partesTts.length) {
        return {
          buffer: Buffer.concat(buffers),
          extensao: 'mp3',
          origem: 'ptbr-tts',
        };
      }
    } catch (err) {
      ultimaFalha =
        ultimaFalha ||
        (err instanceof Error ? err.message : 'Erro ao consultar síntese de voz PT-BR.');
    }

    throw new Error(
      ultimaFalha || 'Não foi possível gerar a voz em português agora.'
    );
  };

  const LIMITE_VIDEOS_RUBI_MES = 30;

  const obterMesAtualSP = (): string =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
    }).format(new Date());

  const ehDataIsoDoMesSP = (iso?: string | null, mesKey?: string): boolean => {
    if (!iso) return false;
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return false;
    const chave = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
    }).format(dt);
    return chave === (mesKey || obterMesAtualSP());
  };

  const calcularDataLiberacaoProximoMes = (mesKey: string): string => {
    const [anoStr, mesStr] = mesKey.split('-');
    const ano = Number(anoStr) || new Date().getUTCFullYear();
    const mes = Number(mesStr) || new Date().getUTCMonth() + 1;
    const proxMes = mes >= 12 ? 1 : mes + 1;
    const proxAno = mes >= 12 ? ano + 1 : ano;
    return `01/${String(proxMes).padStart(2, '0')}/${proxAno}`;
  };

  const coletarIdsVideosMesComercio = (params: {
    comercioId?: string;
    usuarioId?: string;
    whatsapp?: string;
    nomeComercio?: string;
    mesKey: string;
    pedidos: PedidoPlano[];
    publicacoes: Publicacao[];
  }): { ids: Set<string>; historico: Array<{ id: string; criadoEm: string }> } => {
    const ids = new Set<string>();
    const historicoMap = new Map<string, string>();
    const dig = normalizarDigitsWhatsapp(params.whatsapp || '');
    const nomeL = (params.nomeComercio || '').trim().toLowerCase();

    const bateComercio = (alvo: {
      comercioId?: string;
      usuarioId?: string;
      whatsapp?: string;
      nome?: string;
    }): boolean => {
      if (params.comercioId && (alvo.comercioId === params.comercioId || alvo.usuarioId === params.comercioId)) {
        return true;
      }
      if (params.usuarioId && (alvo.usuarioId === params.usuarioId || alvo.comercioId === params.usuarioId)) {
        return true;
      }
      // Nunca mistura vídeos de comércios diferentes quando ambos possuem ID próprio
      const alvoTemId = Boolean(alvo.comercioId || alvo.usuarioId);
      const consultaTemId = Boolean(params.comercioId || params.usuarioId);
      if (alvoTemId && consultaTemId) {
        return false;
      }
      if (dig.length >= 8 && normalizarDigitsWhatsapp(alvo.whatsapp) === dig) {
        return true;
      }
      if (nomeL && (alvo.nome || '').trim().toLowerCase() === nomeL) {
        return true;
      }
      return false;
    };

    const registrarId = (idRaw?: string | null, criadoEm?: string | null) => {
      const id = String(idRaw || '').trim();
      const data = String(criadoEm || '').trim();
      if (!id || !data) return;
      if (ehDataIsoDoMesSP(data, params.mesKey)) {
        ids.add(id);
        if (!historicoMap.has(id)) historicoMap.set(id, data);
      }
    };

    for (const ped of params.pedidos) {
      if (
        !bateComercio({
          comercioId: ped.comercioId,
          usuarioId: ped.usuarioId,
          whatsapp: ped.whatsapp,
          nome: ped.nomeComercio,
        })
      ) {
        continue;
      }
      const candidatos = [
        ...(ped.videoGerado ? [ped.videoGerado] : []),
        ...(Array.isArray(ped.rascunhosVideos) ? ped.rascunhosVideos : []),
      ];
      for (const vid of candidatos) {
        if (!vid) continue;
        if (Array.isArray(vid.historicoVideosMes)) {
          for (const h of vid.historicoVideosMes) {
            registrarId(h?.id, h?.criadoEm);
          }
        }
        registrarId(vid.id || `ped-vid-${ped.id}`, vid.criadoEm || vid.publicadoEm || ped.atualizadoEm);
      }
    }

    for (const pub of params.publicacoes) {
      if (pub.tipo !== 'video' && pub.midiaTipo !== 'video') continue;
      if (
        !bateComercio({
          comercioId: pub.comercioId,
          usuarioId: pub.usuarioId,
          whatsapp: pub.whatsapp,
          nome: pub.autorNome,
        })
      ) {
        continue;
      }
      registrarId(pub.id, pub.criadoEm);
    }

    const historico = Array.from(historicoMap.entries())
      .map(([id, criadoEm]) => ({ id, criadoEm }))
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0))
      .slice(0, 100);

    return { ids, historico };
  };

  const obterCotaVideosRubiMes = async (params: {
    comercioId?: string;
    usuarioId?: string;
    whatsapp?: string;
    nomeComercio?: string;
  }) => {
    const mesKey = obterMesAtualSP();
    const [pedidos, publicacoes] = await Promise.all([
      listarTodosPedidosPlanosSincronizados(),
      supabaseAtivo() ? listarPublicacoesSupabase() : Promise.resolve(dbCache.publicacoes),
    ]);
    const coleta = coletarIdsVideosMesComercio({
      comercioId: params.comercioId,
      usuarioId: params.usuarioId,
      whatsapp: params.whatsapp,
      nomeComercio: params.nomeComercio,
      mesKey,
      pedidos,
      publicacoes: publicacoes || [],
    });
    return {
      mesKey,
      videosNoMes: coleta.ids.size,
      limiteMensal: LIMITE_VIDEOS_RUBI_MES,
      dataLiberacao: calcularDataLiberacaoProximoMes(mesKey),
      historico: coleta.historico,
    };
  };

  interface JobVideoRubiPayload {
    sessaoUsuarioId?: string;
    comercioIdBody?: string;
    pedidoPlanoIdBody?: string;
    comercioNome: string;
    whatsapp: string;
    mostrarWhatsapp: boolean;
    titulo: string;
    preco: string;
    texto: string;
    logoFoto?: string;
    trilhaSolicitada: TrilhaVideoRubi;
    tipoVideo: TipoVideoPortal;
    voz: VozVideoPortal;
    querVoz: boolean;
    origemAdm?: boolean;
  }

  interface JobVideoRubiEstado {
    jobId: string;
    status: 'na_fila' | 'gerando' | 'concluido' | 'erro';
    etapa: string;
    payload: JobVideoRubiPayload;
    criadoEmMs: number;
    atualizadoEmMs: number;
    resultado?: Record<string, unknown>;
    erro?: string;
    codigoStatus?: number;
    resolveSync?: Array<{
      resolve: (val: Record<string, unknown>) => void;
      reject: (err: Error & { codigoStatus?: number }) => void;
    }>;
  }

  const jobsVideosRubi = new Map<string, JobVideoRubiEstado>();
  const filaVideosRubi: string[] = [];
  let jobVideoRubiAtivoId: string | null = null;
  let processandoVideoRubi = false;

  const limparJobsVideosRubiAntigos = () => {
    const limiteMs = Date.now() - 10 * 60 * 1000;
    for (const [id, job] of jobsVideosRubi.entries()) {
      if (
        (job.status === 'concluido' || job.status === 'erro') &&
        job.atualizadoEmMs < limiteMs
      ) {
        jobsVideosRubi.delete(id);
      }
    }
  };

  const obterPosicaoFilaVideoRubi = (jobId: string): { posicaoFila: number; totalFila: number } => {
    const idx = filaVideosRubi.indexOf(jobId);
    const totalFila = filaVideosRubi.length + (jobVideoRubiAtivoId ? 1 : 0);
    if (jobVideoRubiAtivoId === jobId) {
      return { posicaoFila: 0, totalFila };
    }
    if (idx >= 0) {
      return { posicaoFila: idx + (jobVideoRubiAtivoId ? 2 : 1), totalFila };
    }
    return { posicaoFila: 0, totalFila };
  };

  const executarGeracaoVideoRubiCore = async (
    job: JobVideoRubiEstado
  ): Promise<Record<string, unknown>> => {
    if (!ffmpegPath) {
      const err = new Error('Codificador de vídeo MP4 indisponível no servidor.') as Error & {
        codigoStatus?: number;
      };
      err.codigoStatus = 500;
      throw err;
    }

    const {
      sessaoUsuarioId,
      comercioIdBody,
      pedidoPlanoIdBody,
      comercioNome,
      whatsapp,
      mostrarWhatsapp,
      titulo,
      preco,
      texto,
      logoFoto,
      trilhaSolicitada,
      tipoVideo,
      voz,
      querVoz,
      origemAdm,
    } = job.payload;

    let cotaAntes: Awaited<ReturnType<typeof obterCotaVideosRubiMes>> | null = null;
    if (!origemAdm) {
      // Revalida limite mensal imediatamente antes de renderizar (evita ultrapassar se enfileirar 2x em 29/30)
      cotaAntes = await obterCotaVideosRubiMes({
        comercioId: comercioIdBody,
        usuarioId: sessaoUsuarioId,
        whatsapp,
        nomeComercio: comercioNome,
      });
      if (cotaAntes.videosNoMes >= cotaAntes.limiteMensal) {
        const err = new Error(
          `Você atingiu o limite de ${cotaAntes.limiteMensal} vídeos neste mês. Novo limite libera em ${cotaAntes.dataLiberacao}. Anúncios e catálogos continuam liberados.`
        ) as Error & { codigoStatus?: number };
        err.codigoStatus = 429;
        throw err;
      }
    }

    let vozAudioBuffer: Buffer | null = null;
    let vozExtensao: 'wav' | 'mp3' | 'ogg' = 'mp3';
    let avisoVoz: string | undefined;
    let trilhaEfetiva: TrilhaVideoRubi = trilhaSolicitada;

    const deveGerarVoz = querVoz && voz !== 'sem_voz';
    if (deveGerarVoz) {
      job.etapa = 'Gerando voz em português e trilha sonora...';
      job.atualizadoEmMs = Date.now();
      try {
        const vozRes = await obterAudioVozRubiServidor({ texto, titulo, voz });
        vozAudioBuffer = vozRes.buffer;
        vozExtensao = vozRes.extensao;
      } catch (errVoz) {
        const motivo =
          errVoz instanceof Error && errVoz.message
            ? errVoz.message
            : 'Falha ao gerar a narração em português.';
        if (trilhaEfetiva === 'sem_audio') {
          trilhaEfetiva = 'animada';
          avisoVoz = `${motivo} O vídeo foi entregue com a trilha Animada para não ficar mudo.`;
        } else {
          avisoVoz = `${motivo} O vídeo foi gerado com a música de fundo selecionada.`;
        }
      }
    } else {
      job.etapa = 'Gerando trilha sonora...';
      job.atualizadoEmMs = Date.now();
    }

    job.etapa = 'Animando e montando vídeo MP4...';
    job.atualizadoEmMs = Date.now();

    const render = await gerarVideoRubiNoServidor({
      ffmpegPath,
      comercioNome,
      logoFoto,
      titulo,
      preco,
      texto,
      whatsapp,
      mostrarWhatsapp,
      trilhaAudio: trilhaEfetiva,
      tipoVideo,
      vozAudioBuffer,
      vozExtensao,
      duracaoSegundos: 10,
    });

    job.etapa = 'Salvando vídeo pronto...';
    job.atualizadoEmMs = Date.now();

    const cacheInfo = registrarVideoRubiCache(render.mp4Buffer, 'mp4', comercioNome);
    const agoraIso = new Date().toISOString();
    const novoVideoId = `${origemAdm ? 'vid-adm' : 'vid-rubi'}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const urlLocalPersistente = salvarVideoLocalPermanente(novoVideoId, render.mp4Buffer, 'mp4');
    const videoUrl = `data:video/mp4;base64,${render.mp4Buffer.toString('base64')}`;

    if (origemAdm) {
      let urlAdmPersistente = urlLocalPersistente;
      if (supabaseAtivo()) {
        const resUploadAdm = await uploadVideoRubiStorageSupabase({
          comercioId: 'adm-portal',
          videoId: novoVideoId,
          buffer: render.mp4Buffer,
          mimeType: 'video/mp4',
        });
        if (resUploadAdm.ok && ehUrlVideoPublicaPermanente(resUploadAdm.publicUrl)) {
          urlAdmPersistente = resUploadAdm.publicUrl;
        }
      }

      const metaVideoAdm: MetaVideoPublicacao = {
        videoId: novoVideoId,
        status_video: STATUS_VIDEO_RASCUNHO,
        rascunho: true,
        destaque_adm: false,
        origemAdm: true,
        comercioId: 'adm-portal',
        comercioNome: comercioNome || 'INDAIÁ NEWS',
        whatsapp: whatsapp || '',
        preco: preco || '',
        tipoVideo,
        voz: deveGerarVoz ? voz : 'sem_voz',
        trilhaAudio: trilhaEfetiva,
        comVoz: Boolean(vozAudioBuffer),
        posterUrl: render.posterDataUrl,
        logoFoto,
        criadoEm: agoraIso,
      };

      const pubRascunhoAdm: Publicacao = {
        id: novoVideoId,
        tipo: 'video',
        usuarioId: undefined,
        comercioId: 'adm-portal',
        autorNome: comercioNome || 'INDAIÁ NEWS',
        autorFoto:
          (ehImagemValidaCard(logoFoto) ? logoFoto : undefined) ||
          (ehImagemValidaCard(render.posterDataUrl) ? render.posterDataUrl : undefined),
        categoria: 'Comércios',
        bairro: 'Centro',
        whatsapp: whatsapp || undefined,
        endereco: 'Indaiatuba - SP',
        titulo: titulo || 'Vídeo INDAIÁ NEWS',
        texto: texto || titulo || comercioNome || 'Vídeo INDAIÁ NEWS',
        precoPromocao: preco || undefined,
        midiaTipo: 'video',
        midiaUrl: urlAdmPersistente,
        videoUrl: urlAdmPersistente,
        videoInvalido: false,
        statusVideo: STATUS_VIDEO_RASCUNHO,
        destaqueAdm: false,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        blocos100ViewsCreditados: 0,
        comentarios: [],
        criadoEm: agoraIso,
      };

      let salvoNoSupabase = false;
      let avisoSalvamento = '';
      if (supabaseAtivo()) {
        const resPubSupa = await salvarPublicacaoSupabaseResultado(
          pubRascunhoAdm,
          null,
          metaVideoAdm
        );
        if (resPubSupa.ok) {
          salvoNoSupabase = true;
        } else {
          avisoSalvamento = resPubSupa.erro || 'Não foi possível salvar o rascunho no Supabase.';
        }
      }

      const videoAdm: VideoRubiGerado = {
        id: novoVideoId,
        publicacaoId: novoVideoId,
        comercioNome: comercioNome || 'INDAIÁ NEWS',
        whatsapp: whatsapp || '',
        titulo: titulo || 'Vídeo INDAIÁ NEWS',
        preco,
        texto,
        logoFoto,
        posterUrl: render.posterDataUrl,
        videoUrl: urlAdmPersistente,
        mimeType: 'video/mp4',
        extensao: 'mp4',
        duracaoSegundos: Math.round(render.duracaoSegundos || 10),
        largura: render.largura,
        altura: render.altura,
        tipoVideo,
        voz: deveGerarVoz ? voz : 'sem_voz',
        origemAdm: true,
        trilhaAudio: trilhaEfetiva,
        comVoz: Boolean(vozAudioBuffer),
        imagemConfirmada: render.imagemConfirmada,
        temAudioConfirmado: render.temAudioConfirmado,
        ...(avisoVoz ? { avisoVoz } : {}),
        downloadUrl: `${urlAdmPersistente}${urlAdmPersistente.includes('?') ? '&' : '?'}download=1`,
        streamUrl: urlAdmPersistente,
        nomeArquivoDownload: cacheInfo.nomeArquivo,
        criadoEm: agoraIso,
        rascunho: true,
        statusVideo: STATUS_VIDEO_RASCUNHO,
      };

      let listaAdm = obterListaVideosAdm();
      if (listaAdm.length === 0 && supabaseAtivo()) {
        const remotos = await carregarVideosAdmSupabase();
        if (Array.isArray(remotos) && remotos.length > 0) {
          listaAdm = remotos;
        }
      }
      const proxAdm = [
        videoAdm,
        ...listaAdm.filter((v) => v.id !== videoAdm.id),
      ].slice(0, 200);
      (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = proxAdm;
      dbCache.publicacoes = [
        pubRascunhoAdm,
        ...dbCache.publicacoes.filter((p) => p.id !== pubRascunhoAdm.id),
      ];
      if (supabaseAtivo()) {
        const resLista = await salvarVideosAdmSupabase(proxAdm);
        if (resLista.ok) salvoNoSupabase = true;
      }
      saveDb(dbCache);
      return {
        ok: true,
        origemAdm: true,
        salvoNoSupabase,
        ...(avisoSalvamento ? { avisoSalvamento } : {}),
        ...(avisoVoz ? { avisoVoz } : {}),
        videoGerado: videoAdm,
        maxVolumeDb: render.maxVolumeDb,
      };
    }

    const { pedidoAlvo, userMatch, comercioIdPublico } = await localizarOuCriarPedidoRubiComercio({
      sessaoUsuarioId,
      comercioIdBody,
      pedidoPlanoIdBody,
      comercioNome,
      whatsapp,
    });

    let urlRubiPersistente = urlLocalPersistente;
    if (supabaseAtivo()) {
      const resUploadRubi = await uploadVideoRubiStorageSupabase({
        comercioId: comercioIdPublico,
        videoId: novoVideoId,
        buffer: render.mp4Buffer,
        mimeType: 'video/mp4',
      });
      if (resUploadRubi.ok && ehUrlVideoPublicaPermanente(resUploadRubi.publicUrl)) {
        urlRubiPersistente = resUploadRubi.publicUrl;
      }
    }

    const historicoAtual = (cotaAntes?.historico || []).filter((h) => h.id !== novoVideoId);
    const historicoAtualizado = [{ id: novoVideoId, criadoEm: agoraIso }, ...historicoAtual].slice(
      0,
      100
    );
    const videosNoMesAtualizado = Math.max(
      (cotaAntes?.videosNoMes || 0) + 1,
      historicoAtualizado.filter((h) => ehDataIsoDoMesSP(h.criadoEm, cotaAntes?.mesKey)).length
    );

    const videoGerado: VideoRubiGerado = {
      id: novoVideoId,
      publicacaoId: novoVideoId,
      comercioNome,
      whatsapp: whatsapp || pedidoAlvo.whatsapp || '',
      titulo,
      preco,
      texto,
      logoFoto,
      posterUrl: render.posterDataUrl,
      videoUrl: urlRubiPersistente,
      mimeType: 'video/mp4',
      extensao: 'mp4',
      duracaoSegundos: Math.round(render.duracaoSegundos || 10),
      largura: render.largura,
      altura: render.altura,
      tipoVideo,
      voz: deveGerarVoz ? voz : 'sem_voz',
      trilhaAudio: trilhaEfetiva,
      comVoz: Boolean(vozAudioBuffer),
      imagemConfirmada: render.imagemConfirmada,
      temAudioConfirmado: render.temAudioConfirmado,
      ...(avisoVoz ? { avisoVoz } : {}),
      downloadUrl: `${urlRubiPersistente}${urlRubiPersistente.includes('?') ? '&' : '?'}download=1`,
      streamUrl: urlRubiPersistente,
      nomeArquivoDownload: cacheInfo.nomeArquivo,
      historicoVideosMes: historicoAtualizado,
      criadoEm: agoraIso,
      pedidoPlanoId: pedidoAlvo.id,
      rascunho: true,
      statusVideo: STATUS_VIDEO_RASCUNHO,
    };

    const videoGeradoComDataUrl: VideoRubiGerado = {
      ...videoGerado,
      videoUrl,
    };

    const metaVideoRubi: MetaVideoPublicacao = {
      videoId: novoVideoId,
      status_video: STATUS_VIDEO_RASCUNHO,
      rascunho: true,
      destaque_adm: false,
      origemAdm: false,
      pedidoPlanoId: pedidoAlvo.id,
      comercioId: comercioIdPublico,
      comercioNome,
      whatsapp: videoGerado.whatsapp,
      preco,
      tipoVideo,
      voz: deveGerarVoz ? voz : 'sem_voz',
      trilhaAudio: trilhaEfetiva,
      comVoz: Boolean(vozAudioBuffer),
      posterUrl: render.posterDataUrl,
      logoFoto,
      criadoEm: agoraIso,
    };

    const pubRascunhoRubi: Publicacao = {
      id: novoVideoId,
      tipo: 'video',
      usuarioId: userMatch?.id || sessaoUsuarioId,
      comercioId: comercioIdPublico,
      autorNome: comercioNome,
      autorFoto:
        (ehImagemValidaCard(logoFoto) ? logoFoto : undefined) ||
        (userMatch?.tipo === 'Comercio' && ehImagemValidaCard(userMatch?.foto) ? userMatch!.foto! : undefined),
      categoria: (userMatch?.categoria || 'Comércios') as CategoriaComercio,
      bairro: userMatch?.bairro || 'Centro',
      whatsapp: videoGerado.whatsapp || undefined,
      endereco: userMatch?.endereco || 'Indaiatuba - SP',
      titulo,
      texto: texto || titulo || comercioNome,
      precoPromocao: preco || undefined,
      midiaTipo: 'video',
      midiaUrl: urlRubiPersistente,
      videoUrl: urlRubiPersistente,
      videoInvalido: false,
      statusVideo: STATUS_VIDEO_RASCUNHO,
      destaqueAdm: false,
      curtidas: 0,
      amei: 0,
      apoiar: 0,
      visualizacoes: 0,
      blocos100ViewsCreditados: 0,
      comentarios: [],
      criadoEm: agoraIso,
    };

    let salvoNoSupabase = false;
    let avisoSalvamento = '';
    if (supabaseAtivo()) {
      const resPubRasc = await salvarPublicacaoSupabaseResultado(
        pubRascunhoRubi,
        userMatch?.id || sessaoUsuarioId || null,
        metaVideoRubi
      );
      if (resPubRasc.ok) {
        salvoNoSupabase = true;
      } else {
        avisoSalvamento = resPubRasc.erro || '';
      }

      const jaTemVideoPublicadoNoPedido = Boolean(
        pedidoAlvo.videoGerado &&
          !pedidoAlvo.videoGerado.rascunho &&
          pedidoAlvo.videoGerado.statusVideo !== STATUS_VIDEO_RASCUNHO
      );
      if (!jaTemVideoPublicadoNoPedido) {
        const resDireto = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
          video_gerado: videoGerado as unknown as Record<string, unknown>,
          atualizado_em: agoraIso,
        });
        if (resDireto.ok) {
          salvoNoSupabase = true;
        } else {
          const anuncioExistente =
            pedidoAlvo.anuncioGerado && typeof pedidoAlvo.anuncioGerado === 'object'
              ? { ...pedidoAlvo.anuncioGerado }
              : {
                  titulo: videoGerado.titulo,
                  texto: videoGerado.texto,
                  precoPromocao: videoGerado.preco,
                  chamadaWhatsapp: `Chame ${comercioNome} no WhatsApp`,
                  comercioNome,
                  categoria: 'Comércios',
                  whatsapp: videoGerado.whatsapp,
                  plano: 'rubi' as const,
                  bannerEmpresas: '',
                  bannerStatus: '',
                  geradoEm: agoraIso,
                  pedidoPlanoId: pedidoAlvo.id,
                };
          const resFallback = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
            anuncio_gerado: {
              ...anuncioExistente,
              videoRubi: videoGerado,
            } as unknown as Record<string, unknown>,
            atualizado_em: agoraIso,
          });
          if (resFallback.ok) {
            salvoNoSupabase = true;
          } else if (!salvoNoSupabase) {
            avisoSalvamento =
              avisoSalvamento ||
              resDireto.erro ||
              resFallback.erro ||
              'Vídeo pronto para prévia e download, mas não foi possível salvar no painel agora.';
          }
        }
      }
    }

    const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
    if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];
    const localPed = reg.pedidosPlanos.find((p) => p.id === pedidoAlvo.id);
    if (localPed) {
      const rascExistentes = Array.isArray(localPed.rascunhosVideos)
        ? localPed.rascunhosVideos
        : [];
      localPed.rascunhosVideos = [
        videoGerado,
        ...rascExistentes.filter((rv) => rv.id !== videoGerado.id),
      ].slice(0, 60);
      if (
        !localPed.videoGerado ||
        localPed.videoGerado.rascunho ||
        localPed.videoGerado.statusVideo === STATUS_VIDEO_RASCUNHO
      ) {
        localPed.videoGerado = videoGerado;
      }
      localPed.atualizadoEm = agoraIso;
    } else {
      reg.pedidosPlanos.unshift({
        ...pedidoAlvo,
        rascunhosVideos: [videoGerado],
        videoGerado,
        atualizadoEm: agoraIso,
      });
      reg.pedidosPlanos = reg.pedidosPlanos.slice(0, 200);
    }

    dbCache.publicacoes = [
      pubRascunhoRubi,
      ...dbCache.publicacoes.filter((p) => p.id !== pubRascunhoRubi.id),
    ];

    const comerciosAtualizados = await listarComerciosAprovadosSupabase();
    if (comerciosAtualizados.length > 0) {
      dbCache.comercios = comerciosAtualizados;
    }
    // Vídeo recém-gerado fica salvo como Rascunho em Meus Vídeos; só vai para o portal ao clicar em Publicar
    saveDb(dbCache);

    const comerciosSanitizados = dbCache.comercios.map((c) => {
      if (!c.videoRubi) return c;
      const vPortal = sanitizarVideoParaPortal(c.id, c.videoRubi);
      return { ...c, videoRubi: vPortal || null };
    });

    return {
      ok: true,
      salvoNoSupabase,
      ...(avisoSalvamento ? { avisoSalvamento } : {}),
      ...(avisoVoz ? { avisoVoz } : {}),
      videoGerado: videoGeradoComDataUrl,
      maxVolumeDb: render.maxVolumeDb,
      comercioId: comercioIdPublico,
      pedidoId: pedidoAlvo.id,
      videosNoMes: videosNoMesAtualizado,
      limiteMensal: cotaAntes?.limiteMensal || LIMITE_VIDEOS_RUBI_MES,
      dataLiberacao: cotaAntes?.dataLiberacao || '',
      comercios: comerciosSanitizados,
    };
  };

  const processarProximoFilaVideosRubi = () => {
    if (processandoVideoRubi) return;
    limparJobsVideosRubiAntigos();
    const proximoId = filaVideosRubi.shift();
    if (!proximoId) return;
    const job = jobsVideosRubi.get(proximoId);
    if (!job) {
      processarProximoFilaVideosRubi();
      return;
    }

    processandoVideoRubi = true;
    jobVideoRubiAtivoId = job.jobId;
    job.status = 'gerando';
    job.etapa = 'Iniciando geração do vídeo...';
    job.atualizadoEmMs = Date.now();

    void Promise.race([
      executarGeracaoVideoRubiCore(job),
      new Promise<never>((_, reject) =>
        setTimeout(() => {
          const e = new Error('Tempo limite na geração do vídeo. Tente novamente.') as Error & {
            codigoStatus?: number;
          };
          e.codigoStatus = 504;
          reject(e);
        }, 95_000)
      ),
    ])
      .then((resultado) => {
        job.status = 'concluido';
        job.etapa = 'Vídeo MP4 pronto!';
        job.resultado = resultado;
        job.atualizadoEmMs = Date.now();
        if (job.resolveSync) {
          for (const waiter of job.resolveSync) waiter.resolve(resultado);
          job.resolveSync = undefined;
        }
      })
      .catch((err: unknown) => {
        const msg =
          err instanceof Error
            ? err.message
            : 'Não foi possível gerar o vídeo MP4 no servidor.';
        const codigo =
          err && typeof err === 'object' && 'codigoStatus' in err
            ? Number((err as { codigoStatus?: number }).codigoStatus) || 500
            : 500;
        job.status = 'erro';
        job.erro = msg;
        job.codigoStatus = codigo;
        job.atualizadoEmMs = Date.now();
        if (job.resolveSync) {
          const e = new Error(msg) as Error & { codigoStatus?: number };
          e.codigoStatus = codigo;
          for (const waiter of job.resolveSync) waiter.reject(e);
          job.resolveSync = undefined;
        }
      })
      .finally(() => {
        processandoVideoRubi = false;
        jobVideoRubiAtivoId = null;
        processarProximoFilaVideosRubi();
      });
  };

  app.get('/api/planos/gerar-video-rubi/status/:jobId', (req, res) => {
    limparJobsVideosRubiAntigos();
    const jobId = String(req.params.jobId || '').trim();
    const job = jobsVideosRubi.get(jobId);
    if (!job) {
      return res.status(404).json({
        erro: 'Pedido de vídeo não encontrado ou expirado. Tente gerar novamente.',
      });
    }
    if (
      (job.status === 'na_fila' || job.status === 'gerando') &&
      Date.now() - job.criadoEmMs > 110_000
    ) {
      job.status = 'erro';
      job.codigoStatus = 504;
      job.erro = 'Tempo limite excedido ao gerar o vídeo. Tente novamente.';
      job.atualizadoEmMs = Date.now();
    }
    const { posicaoFila, totalFila } = obterPosicaoFilaVideoRubi(jobId);
    if (job.status === 'na_fila') {
      return res.json({
        ok: true,
        status: 'na_fila',
        posicaoFila,
        totalFila,
        etapa: `Você é o ${posicaoFila}º da fila, aguarde, seu vídeo começa sozinho.`,
      });
    }
    if (job.status === 'gerando') {
      return res.json({
        ok: true,
        status: 'gerando',
        posicaoFila: 0,
        totalFila,
        etapa: job.etapa,
      });
    }
    if (job.status === 'concluido') {
      return res.json({
        ok: true,
        status: 'concluido',
        posicaoFila: 0,
        totalFila,
        resultado: job.resultado,
      });
    }
    return res.json({
      ok: false,
      status: 'erro',
      codigoStatus: job.codigoStatus || 500,
      erro: job.erro || 'Não foi possível gerar o vídeo MP4 no servidor.',
    });
  });

  app.post('/api/planos/gerar-video-rubi', async (req, res) => {
    try {
      if (!ffmpegPath) {
        return res.status(500).json({
          erro: 'Codificador de vídeo MP4 indisponível no servidor.',
        });
      }

      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 100);
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const mostrarWhatsapp = Boolean(body.mostrarWhatsapp);
      const titulo = String(body.titulo || '').trim().slice(0, 120);
      const preco = String(body.preco || '').trim().slice(0, 50);
      const texto = String(body.texto || '').trim().slice(0, 500);
      const logoFoto =
        typeof body.logoFoto === 'string' &&
        (body.logoFoto.startsWith('data:image/') || /^https?:\/\//i.test(body.logoFoto)) &&
        body.logoFoto.length < 4_500_000
          ? body.logoFoto
          : undefined;
      const trilhaSolicitada: TrilhaVideoRubi =
        body.trilhaAudio === 'animada' ||
        body.trilhaAudio === 'calma' ||
        body.trilhaAudio === 'loja_promocao' ||
        body.trilhaAudio === 'sem_audio'
          ? body.trilhaAudio
          : 'animada';
      const tipoVideo: TipoVideoPortal =
        body.tipoVideo === 'promocao' ||
        body.tipoVideo === 'institucional' ||
        body.tipoVideo === 'produto'
          ? body.tipoVideo
          : 'animado';
      const voz: VozVideoPortal =
        body.voz === 'Aoede' ||
        body.voz === 'Puck' ||
        body.voz === 'Charon' ||
        body.voz === 'sem_voz' ||
        body.voz === 'Kore'
          ? body.voz
          : body.lerTextoComVoz === false
            ? 'sem_voz'
            : 'Kore';
      const querVoz = voz !== 'sem_voz' && Boolean(body.lerTextoComVoz !== false);
      const modoFila = Boolean(body.modoFila);

      if (!comercioNome || (!texto && !titulo)) {
        return res.status(400).json({
          erro: 'Preencha o nome da empresa e o Texto do vídeo para gerar o vídeo.',
        });
      }

      if (!sessao?.usuarioId) {
        return res.status(401).json({
          erro: 'Entre com sua conta de Comércio aprovada para gerar vídeos no Plano Rubi.',
        });
      }
      const stAprovVideo = await obterStatusAprovacaoConta(sessao.usuarioId);
      if (stAprovVideo === 'pendente' || stAprovVideo === 'rejeitado') {
        return res.status(403).json({
          erro: 'Seu cadastro ainda está pendente de aprovação do ADM.',
        });
      }
      const meuPlanoVideo = await obterMeuPlanoUsuario({
        usuarioId: sessao.usuarioId,
        whatsapp,
        nomeComercio: comercioNome,
      });
      const comLocalVideo = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const ehRubiPermitido =
        meuPlanoVideo.planoAtivo === 'rubi' ||
        (stAprovVideo === 'aprovado' &&
          (comLocalVideo?.planoDestaque === 'rubi' || ehNomeIndaNews(comLocalVideo?.nome)));
      if (!ehRubiPermitido) {
        return res.status(403).json({
          erro: 'Criar vídeo é benefício do Plano Rubi.',
        });
      }

      const cota = await obterCotaVideosRubiMes({
        comercioId: String(body.comercioId || '').trim() || undefined,
        usuarioId: sessao?.usuarioId,
        whatsapp,
        nomeComercio: comercioNome,
      });
      if (cota.videosNoMes >= cota.limiteMensal) {
        return res.status(429).json({
          erro: `Você atingiu o limite de ${cota.limiteMensal} vídeos neste mês. Novo limite libera em ${cota.dataLiberacao}. Anúncios e catálogos continuam liberados.`,
          videosNoMes: cota.videosNoMes,
          limiteMensal: cota.limiteMensal,
          dataLiberacao: cota.dataLiberacao,
        });
      }

      const jobId = `job-vid-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      const job: JobVideoRubiEstado = {
        jobId,
        status: 'na_fila',
        etapa: 'Aguardando vez na fila...',
        payload: {
          sessaoUsuarioId: sessao?.usuarioId,
          comercioIdBody: String(body.comercioId || '').trim() || undefined,
          pedidoPlanoIdBody: String(body.pedidoPlanoId || '').trim() || undefined,
          comercioNome,
          whatsapp,
          mostrarWhatsapp,
          titulo,
          preco,
          texto,
          logoFoto,
          trilhaSolicitada,
          tipoVideo,
          voz,
          querVoz,
        },
        criadoEmMs: Date.now(),
        atualizadoEmMs: Date.now(),
      };

      jobsVideosRubi.set(jobId, job);
      filaVideosRubi.push(jobId);

      if (modoFila) {
        const estavaOcupado = processandoVideoRubi || Boolean(jobVideoRubiAtivoId);
        const { posicaoFila, totalFila } = obterPosicaoFilaVideoRubi(jobId);
        processarProximoFilaVideosRubi();
        const posAtual = estavaOcupado
          ? obterPosicaoFilaVideoRubi(jobId)
          : { posicaoFila: 0, totalFila: Math.max(1, totalFila) };
        return res.status(202).json({
          ok: true,
          jobId,
          status: estavaOcupado && posAtual.posicaoFila > 0 ? 'na_fila' : 'gerando',
          posicaoFila: estavaOcupado ? Math.max(1, posAtual.posicaoFila || posicaoFila) : 0,
          totalFila: posAtual.totalFila,
          videosNoMes: cota.videosNoMes,
          limiteMensal: cota.limiteMensal,
          dataLiberacao: cota.dataLiberacao,
        });
      }

      const resultado = await new Promise<Record<string, unknown>>((resolve, reject) => {
        job.resolveSync = [{ resolve, reject }];
        processarProximoFilaVideosRubi();
      });

      return res.json(resultado);
    } catch (err) {
      const codigo =
        err && typeof err === 'object' && 'codigoStatus' in err
          ? Number((err as { codigoStatus?: number }).codigoStatus) || 500
          : 500;
      return res.status(codigo).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Não foi possível gerar o vídeo MP4 no servidor.',
      });
    }
  });

  app.post('/api/planos/excluir-video-rubi', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const ehAdm = ehRequisicaoAdm(req);
      if (!sessao?.usuarioId && !ehAdm) {
        return res.status(401).json({ erro: 'Faça login para excluir este vídeo.' });
      }
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 100);
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const videoIdAlvo = String(body.videoId || '').trim();
      const pedidoPlanoIdBody = String(body.pedidoPlanoId || '').trim();
      const comercioIdBody = String(body.comercioId || '').trim();

      if (videoIdAlvo) {
        excluirVideoLocalPermanente(videoIdAlvo);
        if (ehAdm) {
          let listaAdm = obterListaVideosAdm();
          if (listaAdm.length === 0 && supabaseAtivo()) {
            const rem = await carregarVideosAdmSupabase();
            if (Array.isArray(rem)) listaAdm = rem;
          }
          const proxAdm = listaAdm.filter(
            (v) => v.id !== videoIdAlvo && v.publicacaoId !== videoIdAlvo
          );
          (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = proxAdm;
          if (supabaseAtivo()) {
            await salvarVideosAdmSupabase(proxAdm).catch(() => undefined);
          }
        }
      }

      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const digAlvo = normalizarDigitsWhatsapp(whatsapp);
      const nomeLower = comercioNome.toLowerCase();

      const pedidosParaLimpar = todosPedidos.filter((p) => {
        if (videoIdAlvo) {
          const temNoRasc =
            Array.isArray(p.rascunhosVideos) && p.rascunhosVideos.some((rv) => rv.id === videoIdAlvo);
          return p.videoGerado?.id === videoIdAlvo || temNoRasc;
        }
        if (pedidoPlanoIdBody && p.id === pedidoPlanoIdBody) return true;
        if (
          sessao?.usuarioId &&
          (p.usuarioId === sessao.usuarioId || p.comercioId === sessao.usuarioId) &&
          p.videoGerado
        ) {
          return true;
        }
        if (
          comercioIdBody &&
          (p.comercioId === comercioIdBody || p.usuarioId === comercioIdBody) &&
          p.videoGerado
        ) {
          return true;
        }
        if (digAlvo.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digAlvo && p.videoGerado) {
          return true;
        }
        if (nomeLower && p.nomeComercio.trim().toLowerCase() === nomeLower && p.videoGerado) {
          return true;
        }
        return false;
      });

      const agoraIso = new Date().toISOString();
      const publicacoesParaExcluir = new Set<string>();
      if (videoIdAlvo) {
        publicacoesParaExcluir.add(videoIdAlvo);
      }
      for (const ped of pedidosParaLimpar) {
        const limparPrincipal = !videoIdAlvo || ped.videoGerado?.id === videoIdAlvo;
        if (limparPrincipal) {
          if (ped.videoGerado?.videoUrl && ehUrlVideoPublicaPermanente(ped.videoGerado.videoUrl)) {
            void excluirVideoRubiStorageSupabase(ped.videoGerado.videoUrl);
          }
          if (ped.videoGerado?.publicacaoId) {
            publicacoesParaExcluir.add(ped.videoGerado.publicacaoId);
          }
          if (supabaseAtivo()) {
            const patchLimpo: Record<string, unknown> = {
              video_gerado: null,
              atualizado_em: agoraIso,
            };
            if (ped.anuncioGerado && typeof ped.anuncioGerado === 'object') {
              const copiaAnuncio = { ...(ped.anuncioGerado as unknown as Record<string, unknown>) };
              if ('videoRubi' in copiaAnuncio) {
                delete copiaAnuncio.videoRubi;
                patchLimpo.anuncio_gerado = copiaAnuncio;
              }
            }
            const resPed = await atualizarPedidoPlanoSupabase(
              ped.id,
              patchLimpo as Partial<PedidoPlanoSupabaseRow>
            );
            if (!resPed.ok && resPed.erro?.toLowerCase().includes('video_gerado')) {
              if (ped.anuncioGerado && typeof ped.anuncioGerado === 'object') {
                const copiaAnuncio = { ...(ped.anuncioGerado as unknown as Record<string, unknown>) };
                delete copiaAnuncio.videoRubi;
                await atualizarPedidoPlanoSupabase(ped.id, {
                  anuncio_gerado: copiaAnuncio,
                  atualizado_em: agoraIso,
                });
              }
            }
          }
        }
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (Array.isArray(reg.pedidosPlanos)) {
        for (const p of reg.pedidosPlanos) {
          const batePedido =
            pedidosParaLimpar.some((alvo) => alvo.id === p.id) ||
            (videoIdAlvo &&
              (p.videoGerado?.id === videoIdAlvo ||
                (Array.isArray(p.rascunhosVideos) &&
                  p.rascunhosVideos.some((rv) => rv.id === videoIdAlvo))));
          if (batePedido) {
            if (Array.isArray(p.rascunhosVideos)) {
              p.rascunhosVideos = videoIdAlvo
                ? p.rascunhosVideos.filter((rv) => rv.id !== videoIdAlvo)
                : [];
            }
            if (!videoIdAlvo || p.videoGerado?.id === videoIdAlvo) {
              p.videoGerado = undefined;
              p.atualizadoEm = agoraIso;
              if (p.anuncioGerado && typeof p.anuncioGerado === 'object') {
                delete (p.anuncioGerado as unknown as Record<string, unknown>).videoRubi;
              }
            }
          }
        }
      }

      // Remove publicação vinculada se o vídeo tiver sido salvo no feed/Supabase
      if (body.publicacaoId && typeof body.publicacaoId === 'string') {
        publicacoesParaExcluir.add(body.publicacaoId);
      }
      for (const pubId of publicacoesParaExcluir) {
        if (supabaseAtivo()) {
          await excluirPublicacaoSupabaseResultado(pubId).catch(() => undefined);
        }
        dbCache.publicacoes = dbCache.publicacoes.filter((pub) => pub.id !== pubId);
        videosPersistidosCache.delete(`pub:${pubId}`);
      }

      for (const c of dbCache.comercios) {
        const bate = videoIdAlvo
          ? c.videoRubi?.id === videoIdAlvo
          : (comercioIdBody && c.id === comercioIdBody) ||
            (sessao?.usuarioId && c.id === sessao.usuarioId) ||
            (digAlvo.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digAlvo) ||
            (nomeLower && c.nome.trim().toLowerCase() === nomeLower);
        if (bate && c.videoRubi) {
          c.videoRubi = null;
          for (const k of videosPersistidosCache.keys()) {
            if (k.startsWith(`com:${c.id}:`)) videosPersistidosCache.delete(k);
          }
        }
      }

      saveDb(dbCache);
      return res.json({
        ok: true,
        comercios: dbCache.comercios,
        publicacoesRemovidas: Array.from(publicacoesParaExcluir),
      });
    } catch (err) {
      const statusHttp =
        err && typeof err === 'object' && typeof (err as { statusCode?: number }).statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : 500;
      return res.status(statusHttp).json({
        erro: err instanceof Error ? err.message : 'Erro ao excluir vídeo Rubi.',
      });
    }
  });

  app.post('/api/planos/publicar-video-rubi', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const videoIn = (body.videoGerado || body) as Partial<VideoRubiGerado>;
      const comercioNome = String(videoIn.comercioNome || body.comercioNome || '').trim().slice(0, 100);
      const whatsapp = String(videoIn.whatsapp || body.whatsapp || '').trim().slice(0, 30);
      const titulo = String(videoIn.titulo || `${comercioNome}: Oferta em Vídeo`).trim().slice(0, 120);
      const preco = String(videoIn.preco || '').trim().slice(0, 50);
      const texto = String(videoIn.texto || '').trim().slice(0, 500);
      let videoUrl = typeof videoIn.videoUrl === 'string' ? videoIn.videoUrl : '';
      const posterUrl = typeof videoIn.posterUrl === 'string' ? videoIn.posterUrl : undefined;
      const logoFoto = typeof videoIn.logoFoto === 'string' ? videoIn.logoFoto : undefined;

      if (!comercioNome) {
        return res.status(400).json({
          erro: 'Informe o comércio antes de publicar o vídeo no Portal.',
        });
      }

      if (videoUrl.trim().toLowerCase().startsWith('blob:')) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo MP4 indisponível ou em endereço temporário expirado. Gere o vídeo novamente antes de publicar.',
        });
      }

      const { pedidoAlvo, userMatch, comercioIdPublico } = await localizarOuCriarPedidoRubiComercio({
        sessaoUsuarioId: sessao?.usuarioId,
        comercioIdBody: String(body.comercioId || '').trim(),
        pedidoPlanoIdBody: String(videoIn.pedidoPlanoId || body.pedidoPlanoId || '').trim(),
        comercioNome,
        whatsapp,
      });

      // Resolve o arquivo real MP4 (data URL, cache do servidor, ou link público permanente já no Storage)
      let urlPublicaPermanente = ehUrlVideoPublicaPermanente(videoUrl) ? videoUrl.trim() : '';
      let bufferMp4: Buffer | null = null;
      let mimeMp4 = videoIn.mimeType?.includes('webm') ? 'video/webm' : 'video/mp4';

      if (!urlPublicaPermanente) {
        if (videoUrl.startsWith('data:video/')) {
          const dec = decodificarDataUrlVideo(videoUrl);
          if (dec) {
            bufferMp4 = dec.buffer;
            mimeMp4 = dec.mimeType;
          }
        } else if (videoUrl.includes('/api/planos/video-rubi/')) {
          const matchToken = videoUrl.match(/\/api\/planos\/video-rubi\/([a-f0-9]{16,64})/i);
          const itemCache = matchToken ? videosRubiArquivoCache.get(matchToken[1]) : undefined;
          if (itemCache && fs.existsSync(itemCache.filePath)) {
            bufferMp4 = fs.readFileSync(itemCache.filePath);
            mimeMp4 = itemCache.mimeType;
          }
        }
        if (!bufferMp4 && pedidoAlvo.videoGerado?.videoUrl) {
          const salvoRaw = pedidoAlvo.videoGerado.videoUrl;
          if (ehUrlVideoPublicaPermanente(salvoRaw)) {
            urlPublicaPermanente = salvoRaw.trim();
          } else if (salvoRaw.startsWith('data:video/')) {
            const decSalvo = decodificarDataUrlVideo(salvoRaw);
            if (decSalvo) {
              bufferMp4 = decSalvo.buffer;
              mimeMp4 = decSalvo.mimeType;
            }
          }
        }
      }

      if (!urlPublicaPermanente && !bufferMp4) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo MP4 indisponível ou em endereço temporário expirado. Gere o vídeo novamente antes de publicar.',
        });
      }

      const agoraIso = new Date().toISOString();
      const videoIdEfetivo = videoIn.id || `vid-rubi-${Date.now()}`;

      // Envia o arquivo MP4 REAL para o Supabase Storage (ou arquivo local permanente se Storage indisponível)
      if (!urlPublicaPermanente && bufferMp4) {
        if (supabaseAtivo()) {
          const resUpload = await uploadVideoRubiStorageSupabase({
            comercioId: comercioIdPublico,
            videoId: videoIdEfetivo,
            buffer: bufferMp4,
            mimeType: mimeMp4,
          });
          if (resUpload.ok && ehUrlVideoPublicaPermanente(resUpload.publicUrl)) {
            urlPublicaPermanente = resUpload.publicUrl;
          }
        }
        if (!ehUrlVideoPublicaPermanente(urlPublicaPermanente)) {
          urlPublicaPermanente = salvarVideoLocalPermanente(
            videoIdEfetivo,
            bufferMp4,
            mimeMp4.includes('webm') ? 'webm' : 'mp4'
          );
        }
      }

      if (!ehUrlVideoPublicaPermanente(urlPublicaPermanente)) {
        return res.status(502).json({
          erro: 'Não foi possível obter um link público permanente para o vídeo. Tente publicar novamente.',
        });
      }

      const pubExistenteId =
        String(videoIn.publicacaoId || '').trim() ||
        (supabaseAtivo() && (await buscarPublicacaoPorIdSupabase(videoIdEfetivo))
          ? videoIdEfetivo
          : '');
      const pubId = pubExistenteId || videoIdEfetivo;
      const textoCompleto = [
        texto || `${comercioNome} — ${titulo}`,
        whatsapp ? `Chame no WhatsApp: ${whatsapp}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const fotoAutorComercial =
        (ehImagemValidaCard(logoFoto) ? logoFoto : undefined) ||
        (userMatch?.tipo === 'Comercio' && ehImagemValidaCard(userMatch?.foto) ? userMatch!.foto! : undefined) ||
        undefined;

      const pubVideo: Publicacao = {
        id: pubId,
        tipo: 'video',
        usuarioId: userMatch?.id || sessao?.usuarioId,
        comercioId: comercioIdPublico,
        autorNome: comercioNome,
        autorFoto: fotoAutorComercial,
        categoria: (userMatch?.categoria || 'Comércios') as CategoriaComercio,
        bairro: userMatch?.bairro || 'Centro',
        whatsapp: whatsapp || userMatch?.whatsapp || undefined,
        endereco: userMatch?.endereco || 'Indaiatuba - SP',
        titulo,
        texto: textoCompleto,
        precoPromocao: preco || undefined,
        midiaTipo: 'video',
        midiaUrl: urlPublicaPermanente,
        videoUrl: urlPublicaPermanente,
        videoInvalido: false,
        statusVideo: STATUS_VIDEO_PUBLICADO,
        destaqueAdm: false,
        curtidas: 0,
        amei: 0,
        apoiar: 0,
        visualizacoes: 0,
        blocos100ViewsCreditados: 0,
        comentarios: [],
        criadoEm: agoraIso,
      };

      const metaVideoRubi: MetaVideoPublicacao = {
        videoId: videoIdEfetivo,
        status_video: STATUS_VIDEO_PUBLICADO,
        rascunho: false,
        destaque_adm: false,
        origemAdm: false,
        pedidoPlanoId: pedidoAlvo.id,
        comercioId: comercioIdPublico,
        comercioNome,
        whatsapp: whatsapp || pedidoAlvo.whatsapp || '',
        preco: preco || '',
        tipoVideo: videoIn.tipoVideo,
        voz: videoIn.voz,
        trilhaAudio: videoIn.trilhaAudio,
        comVoz: Boolean(videoIn.comVoz),
        posterUrl,
        logoFoto,
        criadoEm: videoIn.criadoEm || agoraIso,
        publicadoEm: agoraIso,
      };

      if (supabaseAtivo()) {
        const resPub = await salvarPublicacaoSupabaseResultado(
          pubVideo,
          userMatch?.id || sessao?.usuarioId || null,
          metaVideoRubi
        );
        if (!resPub.ok) {
          return res.status(502).json({
            erro: resPub.erro || 'Não foi possível salvar a publicação do vídeo no Supabase.',
            codigo: resPub.codigo || 'SUPABASE_ERRO',
          });
        }
        if (userMatch?.id) {
          await atualizarUsuarioSupabaseResultado(userMatch.id, {
            ...(userMatch.tipo === 'Comercio' || userMatch.tipo === 'Colunista'
              ? { status_aprovacao: 'aprovado' as const }
              : {}),
            anuncio_titulo: userMatch.anuncio_titulo || titulo,
            anuncio_texto: userMatch.anuncio_texto || texto || titulo,
            anuncio_preco: userMatch.anuncio_preco || preco || null,
          }).catch(() => undefined);
        }
      }

      const videoAtualizado: VideoRubiGerado = {
        ...(videoIn as VideoRubiGerado),
        id: videoIdEfetivo,
        comercioNome,
        whatsapp: whatsapp || pedidoAlvo.whatsapp || '',
        titulo,
        preco: preco || 'Condição Especial',
        texto,
        logoFoto,
        posterUrl,
        videoUrl: urlPublicaPermanente,
        streamUrl: urlPublicaPermanente,
        downloadUrl: urlPublicaPermanente,
        mimeType: mimeMp4,
        extensao: mimeMp4.includes('webm') ? 'webm' : 'mp4',
        duracaoSegundos: Number(videoIn.duracaoSegundos || 10),
        largura: Number(videoIn.largura || 540),
        altura: Number(videoIn.altura || 960),
        imagemConfirmada: true,
        temAudioConfirmado: videoIn.temAudioConfirmado !== false,
        publicacaoId: pubId,
        publicadoEm: agoraIso,
        videoInvalido: false,
        rascunho: false,
        statusVideo: STATUS_VIDEO_PUBLICADO,
        pedidoPlanoId: pedidoAlvo.id,
        criadoEm: videoIn.criadoEm || agoraIso,
      };

      if (supabaseAtivo()) {
        const resPed = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
          video_gerado: videoAtualizado as unknown as Record<string, unknown>,
          atualizado_em: agoraIso,
        });
        if (!resPed.ok) {
          const anuncioExistente =
            pedidoAlvo.anuncioGerado && typeof pedidoAlvo.anuncioGerado === 'object'
              ? { ...pedidoAlvo.anuncioGerado }
              : {
                  titulo,
                  texto,
                  precoPromocao: preco,
                  chamadaWhatsapp: `Chame ${comercioNome} no WhatsApp`,
                  comercioNome,
                  categoria: 'Comércios',
                  whatsapp: videoAtualizado.whatsapp,
                  plano: 'rubi' as const,
                  bannerEmpresas: '',
                  bannerStatus: '',
                  geradoEm: agoraIso,
                  pedidoPlanoId: pedidoAlvo.id,
                };
          const resFallback = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
            anuncio_gerado: {
              ...anuncioExistente,
              videoRubi: videoAtualizado,
            } as unknown as Record<string, unknown>,
            atualizado_em: agoraIso,
          });
          if (!resFallback.ok && !resPed.ok) {
            console.warn('[publicar-video-rubi] Aviso ao atualizar pedidos_planos:', resFallback.erro || resPed.erro);
          }
        }
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];
      const localPed = reg.pedidosPlanos.find((p) => p.id === pedidoAlvo.id);
      if (localPed) {
        localPed.videoGerado = videoAtualizado;
        const rascAtual = Array.isArray(localPed.rascunhosVideos) ? localPed.rascunhosVideos : [];
        localPed.rascunhosVideos = [
          videoAtualizado,
          ...rascAtual.filter((rv) => rv.id !== videoAtualizado.id),
        ].slice(0, 60);
        localPed.atualizadoEm = agoraIso;
      }

      dbCache.publicacoes = [
        pubVideo,
        ...dbCache.publicacoes.filter((p) => p.id !== pubId),
      ];
      invalidarCacheReconciliacaoPontos();

      addTempoReal(`${comercioNome} publicou um Vídeo Plano Rubi`);
      addTempoRealIA('Comércios', titulo, `${preco ? `${preco} · ` : ''}${texto.slice(0, 140)}`);

      let comerciosAtualizados = await listarComerciosAprovadosSupabase();
      const digAlvo = normalizarDigitsWhatsapp(whatsapp);
      const nomeLower = comercioNome.toLowerCase();
      const fotoCadastrada =
        userMatch?.tipo === 'Comercio' && ehImagemValidaCard(userMatch?.foto)
          ? userMatch!.foto!
          : '';
      const idxExist = comerciosAtualizados.findIndex(
        (c) =>
          c.id === comercioIdPublico ||
          (digAlvo.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digAlvo) ||
          (nomeLower && c.nome.trim().toLowerCase() === nomeLower)
      );
      if (idxExist >= 0) {
        const atual = comerciosAtualizados[idxExist];
        comerciosAtualizados[idxExist] = {
          ...atual,
          planoDestaque: escolherMaiorPlano(atual.planoDestaque, 'rubi') || 'rubi',
          videoRubi: sanitizarVideoParaPortal(atual.id, videoAtualizado) || null,
          foto: fotoCadastrada || (ehImagemValidaCard(logoFoto) ? logoFoto! : '') || (ehImagemValidaCard(atual.foto) ? atual.foto : ''),
        };
      } else {
        comerciosAtualizados = [
          {
            id: comercioIdPublico,
            nome: comercioNome,
            whatsapp: videoAtualizado.whatsapp,
            categoria: (userMatch?.categoria || 'Comércios') as CategoriaComercio,
            endereco: userMatch?.endereco || 'Indaiatuba - SP',
            bairro: userMatch?.bairro || 'Centro',
            descricao: texto || titulo,
            foto: fotoCadastrada || (ehImagemValidaCard(logoFoto) ? logoFoto! : ''),
            lat: typeof userMatch?.lat === 'number' ? userMatch.lat : -23.0905,
            lng: typeof userMatch?.lng === 'number' ? userMatch.lng : -47.213,
            anuncioTitulo: titulo,
            anuncioTexto: texto,
            anuncioPreco: preco || undefined,
            planoDestaque: 'rubi',
            videoRubi: sanitizarVideoParaPortal(comercioIdPublico, videoAtualizado) || null,
            statusAprovacao: 'aprovado',
            criadoEm: agoraIso,
          },
          ...comerciosAtualizados,
        ];
      }

      dbCache.comercios = comerciosAtualizados;
      saveDb(dbCache);

      return res.status(201).json({
        ok: true,
        status: STATUS_VIDEO_PUBLICADO,
        mensagem: 'Vídeo publicado com sucesso',
        publicacao: sanitizarPublicacaoParaPortal(pubVideo),
        videoGerado: videoAtualizado,
        comercios: comerciosAtualizados.map((c) =>
          c.videoRubi ? { ...c, videoRubi: sanitizarVideoParaPortal(c.id, c.videoRubi) || null } : c
        ),
        tempoReal: dbCache.tempoReal,
        tempoRealIA: dbCache.tempoRealIA,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao publicar vídeo Rubi no Portal.',
      });
    }
  });

  app.post('/api/planos/salvar-video-rubi', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 100);
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const titulo = String(body.titulo || '').trim().slice(0, 120);
      const preco = String(body.preco || '').trim().slice(0, 50);
      const texto = String(body.texto || '').trim().slice(0, 500);
      const logoFoto =
        typeof body.logoFoto === 'string' &&
        (body.logoFoto.startsWith('data:image/') || /^https?:\/\//i.test(body.logoFoto)) &&
        body.logoFoto.length < 1_200_000
          ? body.logoFoto
          : undefined;
      const videoUrl =
        typeof body.videoUrl === 'string' &&
        body.videoUrl.startsWith('data:video/') &&
        body.videoUrl.length < 12_000_000
          ? body.videoUrl
          : '';
      const mimeType = String(body.mimeType || 'video/mp4').slice(0, 60);
      const extensao: 'mp4' | 'webm' = body.extensao === 'mp4' ? 'mp4' : 'webm';
      const duracaoSegundos = Math.max(1, Math.min(30, Number(body.duracaoSegundos || 10)));
      const trilhaAudio =
        body.trilhaAudio === 'animada' ||
        body.trilhaAudio === 'calma' ||
        body.trilhaAudio === 'loja_promocao' ||
        body.trilhaAudio === 'sem_audio'
          ? body.trilhaAudio
          : 'animada';
      const comVoz = Boolean(body.comVoz);
      const temAudioConfirmado = Boolean(body.temAudioConfirmado);
      const imagemConfirmada = Boolean(body.imagemConfirmada);
      const largura = Number(body.largura || 540);
      const altura = Number(body.altura || 960);
      const posterUrl =
        typeof body.posterUrl === 'string' &&
        body.posterUrl.startsWith('data:image/') &&
        body.posterUrl.length < 400_000
          ? body.posterUrl
          : undefined;
      const avisoVoz =
        typeof body.avisoVoz === 'string' && body.avisoVoz.trim()
          ? body.avisoVoz.trim().slice(0, 300)
          : undefined;
      const avisoFormato =
        typeof body.avisoFormato === 'string' && body.avisoFormato.trim()
          ? body.avisoFormato.trim().slice(0, 300)
          : undefined;

      if (!comercioNome || !videoUrl) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo inválido ou nome do comércio ausente para salvar.',
        });
      }

      if (!imagemConfirmada) {
        return res.status(400).json({
          erro: 'O arquivo de vídeo precisa ter imagem vertical e duração confirmadas antes de salvar.',
        });
      }

      if ((trilhaAudio !== 'sem_audio' || comVoz) && !temAudioConfirmado) {
        return res.status(400).json({
          erro: 'O vídeo não teve a trilha de áudio confirmada no arquivo final e não pode ser salvo.',
        });
      }

      const { pedidoAlvo, userMatch, comercioIdPublico } = await localizarOuCriarPedidoRubiComercio({
        sessaoUsuarioId: sessao?.usuarioId,
        comercioIdBody: String(body.comercioId || '').trim(),
        pedidoPlanoIdBody: String(body.pedidoPlanoId || '').trim(),
        comercioNome,
        whatsapp,
      });

      const agoraIso = new Date().toISOString();
      const videoGerado: VideoRubiGerado = {
        id: String(body.id || `vid-rubi-${Date.now()}`).slice(0, 60),
        comercioNome,
        whatsapp: whatsapp || pedidoAlvo.whatsapp || '',
        titulo: titulo || `${comercioNome}: Oferta Especial`,
        preco: preco || 'Condição Especial',
        texto,
        logoFoto,
        ...(posterUrl ? { posterUrl } : {}),
        videoUrl,
        mimeType,
        extensao,
        duracaoSegundos,
        largura,
        altura,
        trilhaAudio,
        comVoz,
        imagemConfirmada,
        temAudioConfirmado,
        ...(avisoVoz ? { avisoVoz } : {}),
        ...(avisoFormato ? { avisoFormato } : {}),
        criadoEm: agoraIso,
        pedidoPlanoId: pedidoAlvo.id,
      };

      let salvoNoSupabase = false;
      let erroSupaMsg = '';

      if (supabaseAtivo()) {
        const resDireto = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
          video_gerado: videoGerado as unknown as Record<string, unknown>,
          atualizado_em: agoraIso,
        });
        if (resDireto.ok) {
          salvoNoSupabase = true;
        } else {
          const anuncioExistente =
            pedidoAlvo.anuncioGerado && typeof pedidoAlvo.anuncioGerado === 'object'
              ? { ...pedidoAlvo.anuncioGerado }
              : {
                  titulo: videoGerado.titulo,
                  texto: videoGerado.texto,
                  precoPromocao: videoGerado.preco,
                  chamadaWhatsapp: `Chame ${comercioNome} no WhatsApp`,
                  comercioNome,
                  categoria: 'Comércios',
                  whatsapp: videoGerado.whatsapp,
                  plano: 'rubi' as const,
                  bannerEmpresas: '',
                  bannerStatus: '',
                  geradoEm: agoraIso,
                  pedidoPlanoId: pedidoAlvo.id,
                };
          const resFallbackAnuncio = await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
            anuncio_gerado: {
              ...anuncioExistente,
              videoRubi: videoGerado,
            } as unknown as Record<string, unknown>,
            atualizado_em: agoraIso,
          });
          if (resFallbackAnuncio.ok) {
            salvoNoSupabase = true;
          } else {
            const pubVideo: Publicacao = {
              id: `pub-vid-${Date.now()}`,
              tipo: 'video',
              usuarioId: userMatch?.id,
              comercioId: comercioIdPublico,
              autorNome: comercioNome,
              autorFoto: logoFoto,
              categoria: 'Comércios',
              bairro: userMatch?.bairro || 'Centro',
              whatsapp: videoGerado.whatsapp || undefined,
              endereco: userMatch?.endereco || 'Indaiatuba - SP',
              titulo: videoGerado.titulo,
              texto: videoGerado.texto || videoGerado.titulo,
              precoPromocao: videoGerado.preco,
              midiaTipo: 'video',
              midiaUrl: videoUrl,
              videoUrl,
              curtidas: 0,
              amei: 0,
              apoiar: 0,
              visualizacoes: 0,
              blocos100ViewsCreditados: 0,
              comentarios: [],
              criadoEm: agoraIso,
            };
            const resPub = await salvarPublicacaoSupabaseResultado(pubVideo, userMatch?.id);
            if (resPub.ok) {
              salvoNoSupabase = true;
            } else {
              erroSupaMsg =
                resDireto.erro || resFallbackAnuncio.erro || resPub.erro || 'Erro ao salvar vídeo no Supabase.';
            }
          }
        }
      }

      if (supabaseAtivo() && !salvoNoSupabase && erroSupaMsg) {
        return res.status(502).json({ erro: erroSupaMsg });
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) reg.pedidosPlanos = [];
      const localPed = reg.pedidosPlanos.find((p) => p.id === pedidoAlvo.id);
      if (localPed) {
        localPed.videoGerado = videoGerado;
        localPed.atualizadoEm = agoraIso;
      }

      const comerciosAtualizados = await listarComerciosAprovadosSupabase();
      if (comerciosAtualizados.length > 0) {
        dbCache.comercios = comerciosAtualizados;
      }
      saveDb(dbCache);

      let linksCache: {
        nomeArquivo: string;
        downloadUrl: string;
        streamUrl: string;
      } | null = null;
      const idxVidB64 = videoUrl.indexOf(';base64,');
      if (videoUrl.startsWith('data:video/') && idxVidB64 >= 11 && idxVidB64 <= 200) {
        try {
          const bufVid = Buffer.from(videoUrl.slice(idxVidB64 + 8), 'base64');
          if (bufVid.length >= 128) {
            const regCache = registrarVideoRubiCache(bufVid, extensao, comercioNome);
            linksCache = {
              nomeArquivo: regCache.nomeArquivo,
              downloadUrl: regCache.downloadUrl,
              streamUrl: regCache.streamUrl,
            };
          }
        } catch {
          // segue sem cache HTTP se buffer inválido
        }
      }

      return res.json({
        ok: true,
        salvoNoSupabase,
        videoGerado: {
          ...videoGerado,
          ...(linksCache
            ? {
                downloadUrl: linksCache.downloadUrl,
                streamUrl: linksCache.streamUrl,
                nomeArquivoDownload: linksCache.nomeArquivo,
              }
            : {}),
        },
        pedidoId: pedidoAlvo.id,
        comercioId: comercioIdPublico,
        comercios: dbCache.comercios,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao salvar vídeo Rubi no Supabase.',
      });
    }
  });

  const execFileAsync = promisify(execFile);

  const extrairBufferDataUrl = (
    dataUrl: unknown,
    prefixoEsperado: 'video/' | 'audio/',
    maxBytes: number
  ): { buf: Buffer; mime: string } | null => {
    if (typeof dataUrl !== 'string') return null;
    const limpo = dataUrl.trim();
    const idxB64 = limpo.indexOf(';base64,');
    if (!limpo.startsWith('data:') || idxB64 < 10 || idxB64 > 200) return null;
    const cabecalho = limpo.slice(5, idxB64).toLowerCase();
    const mime = (cabecalho.split(';')[0] || '').trim();
    if (!mime.startsWith(prefixoEsperado)) return null;
    const buf = Buffer.from(limpo.slice(idxB64 + 8), 'base64');
    if (buf.length < 128 || buf.length > maxBytes) return null;
    return { buf, mime };
  };

  app.post('/api/planos/finalizar-video-rubi', async (req, res) => {
    const arquivosTemp: string[] = [];
    try {
      if (!ffmpegPath) {
        return res.status(500).json({
          erro: 'Conversor de vídeo MP4 com áudio indisponível no servidor.',
        });
      }

      const body = req.body ?? {};
      const precisaAudio = body.precisaAudio !== false;
      const duracaoSegundos = Math.max(2, Math.min(15, Number(body.duracaoSegundos || 10)));
      const larguraAlvo = Number(body.largura) === 720 ? 720 : 540;
      const alturaAlvo = Number(body.altura) === 1280 ? 1280 : 960;
      const fpsSaida = Math.max(12, Math.min(30, Number(body.framerateSaida || 24)));

      const audioEntrada = body.audioWavDataUrl
        ? extrairBufferDataUrl(body.audioWavDataUrl, 'audio/', 15 * 1024 * 1024)
        : null;

      if (precisaAudio && body.audioWavDataUrl && !audioEntrada) {
        return res.status(400).json({
          erro: 'Arquivo de trilha sonora inválido para combinação com o vídeo.',
        });
      }

      const idBase = `rubi-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const tmpDir = os.tmpdir();

      let audioPath: string | null = null;
      if (audioEntrada) {
        const extAudio =
          audioEntrada.mime.includes('mp3') || audioEntrada.mime.includes('mpeg')
            ? 'mp3'
            : audioEntrada.mime.includes('ogg')
            ? 'ogg'
            : 'wav';
        audioPath = path.join(tmpDir, `${idBase}-audio.${extAudio}`);
        arquivosTemp.push(audioPath);
        fs.writeFileSync(audioPath, audioEntrada.buf);
      }

      const outPath = path.join(tmpDir, `${idBase}-final.mp4`);
      arquivosTemp.push(outPath);

      const filtroVideoVertical = `fps=${fpsSaida},scale=${larguraAlvo}:${alturaAlvo}:force_original_aspect_ratio=decrease,pad=${larguraAlvo}:${alturaAlvo}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p`;

      const framesBrutos = Array.isArray(body.framesBase64) ? body.framesBase64 : null;
      let ffmpegArgs: string[];

      if (framesBrutos && framesBrutos.length >= 10 && framesBrutos.length <= 360) {
        const framePrefix = path.join(tmpDir, `${idBase}-frame_%04d.jpg`);
        for (let idx = 0; idx < framesBrutos.length; idx += 1) {
          const item = framesBrutos[idx];
          if (typeof item !== 'string') {
            return res.status(400).json({ erro: 'Um dos quadros de imagem do vídeo é inválido.' });
          }
          const b64Limpo = item.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '').trim();
          const bufFrame = Buffer.from(b64Limpo, 'base64');
          if (bufFrame.length < 300 || bufFrame.length > 2 * 1024 * 1024) {
            return res.status(400).json({
              erro: 'Um dos quadros desenhados para o vídeo ficou vazio ou corrompido.',
            });
          }
          const framePath = path.join(
            tmpDir,
            `${idBase}-frame_${String(idx).padStart(4, '0')}.jpg`
          );
          arquivosTemp.push(framePath);
          fs.writeFileSync(framePath, bufFrame);
        }

        const framerateEntrada = Math.max(
          1,
          Math.min(30, Number(body.framerate || framesBrutos.length / duracaoSegundos || 12))
        );

        ffmpegArgs = [
          '-y',
          '-framerate',
          String(framerateEntrada),
          '-i',
          framePrefix,
          ...(audioPath ? ['-i', audioPath] : []),
          '-map',
          '0:v:0',
          ...(audioPath ? ['-map', '1:a:0'] : []),
          '-vf',
          filtroVideoVertical,
          '-c:v',
          'libx264',
          '-profile:v',
          'baseline',
          '-level',
          '3.1',
          '-preset',
          'ultrafast',
          '-crf',
          '24',
          '-g',
          String(fpsSaida),
          ...(audioPath
            ? ['-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2']
            : ['-an']),
          '-t',
          String(duracaoSegundos),
          '-movflags',
          '+faststart',
          outPath,
        ];
      } else {
        const videoEntrada = extrairBufferDataUrl(body.videoDataUrl, 'video/', 30 * 1024 * 1024);
        if (!videoEntrada) {
          return res.status(400).json({
            erro: 'Quadros ou arquivo de vídeo gravado ausentes para gerar o MP4.',
          });
        }
        const extVideo = videoEntrada.mime.includes('mp4') ? 'mp4' : 'webm';
        const videoPath = path.join(tmpDir, `${idBase}-in.${extVideo}`);
        arquivosTemp.push(videoPath);
        fs.writeFileSync(videoPath, videoEntrada.buf);

        ffmpegArgs = audioPath
          ? [
              '-y',
              '-i',
              videoPath,
              '-i',
              audioPath,
              '-map',
              '0:v:0',
              '-map',
              '1:a:0',
              '-vf',
              filtroVideoVertical,
              '-c:v',
              'libx264',
              '-profile:v',
              'baseline',
              '-level',
              '3.1',
              '-preset',
              'ultrafast',
              '-crf',
              '24',
              '-g',
              String(fpsSaida),
              '-c:a',
              'aac',
              '-b:a',
              '128k',
              '-ar',
              '44100',
              '-ac',
              '2',
              '-t',
              String(duracaoSegundos),
              '-movflags',
              '+faststart',
              outPath,
            ]
          : precisaAudio
          ? [
              '-y',
              '-i',
              videoPath,
              '-map',
              '0:v:0',
              '-map',
              '0:a:0',
              '-vf',
              filtroVideoVertical,
              '-c:v',
              'libx264',
              '-profile:v',
              'baseline',
              '-level',
              '3.1',
              '-preset',
              'ultrafast',
              '-crf',
              '24',
              '-g',
              String(fpsSaida),
              '-c:a',
              'aac',
              '-b:a',
              '128k',
              '-ar',
              '44100',
              '-ac',
              '2',
              '-t',
              String(duracaoSegundos),
              '-movflags',
              '+faststart',
              outPath,
            ]
          : [
              '-y',
              '-i',
              videoPath,
              '-map',
              '0:v:0',
              '-an',
              '-vf',
              filtroVideoVertical,
              '-c:v',
              'libx264',
              '-profile:v',
              'baseline',
              '-level',
              '3.1',
              '-preset',
              'ultrafast',
              '-crf',
              '24',
              '-g',
              String(fpsSaida),
              '-t',
              String(duracaoSegundos),
              '-movflags',
              '+faststart',
              outPath,
            ];
      }

      if (precisaAudio && !audioPath && !body.videoDataUrl) {
        return res.status(422).json({
          erro: 'A trilha de áudio não foi gerada para embutir no vídeo.',
        });
      }

      await execFileAsync(ffmpegPath, ffmpegArgs, {
        timeout: 80_000,
        maxBuffer: 8 * 1024 * 1024,
      });

      if (!fs.existsSync(outPath)) {
        return res.status(500).json({
          erro: 'A conversão final para MP4 não gerou arquivo de saída.',
        });
      }

      const outBuf = fs.readFileSync(outPath);
      if (outBuf.length < (duracaoSegundos >= 5 ? 12_000 : 1_500)) {
        return res.status(422).json({
          erro: 'O arquivo MP4 gerado ficou pequeno demais ou incompleto.',
        });
      }

      const probeArgs = [
        '-i',
        outPath,
        '-vf',
        'blackdetect=d=0.5:pix_th=0.10',
        ...(precisaAudio ? ['-af', 'volumedetect'] : []),
        '-f',
        'null',
        '-',
      ];
      const probeRes = await execFileAsync(ffmpegPath, probeArgs, {
        timeout: 20_000,
        maxBuffer: 4 * 1024 * 1024,
      }).catch((err: { stderr?: string }) => ({ stderr: String(err?.stderr || ''), stdout: '' }));

      const stderrProbe = String(probeRes.stderr || '');
      const temVideoH264 = /Video:\s*h264/i.test(stderrProbe);
      const regexDim = new RegExp(`\\b${larguraAlvo}x${alturaAlvo}\\b`);
      const ehVerticalAlvo = regexDim.test(stderrProbe);
      if (!temVideoH264 || !ehVerticalAlvo) {
        return res.status(422).json({
          erro: `O vídeo MP4 final não ficou no formato vertical ${larguraAlvo}x${alturaAlvo} H.264 compatível com WhatsApp.`,
        });
      }

      const durMatch = /Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(stderrProbe);
      const duracaoReal = durMatch
        ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
        : 0;
      if (duracaoReal < Math.max(1, duracaoSegundos - 0.8)) {
        return res.status(422).json({
          erro: `Duração do vídeo (${duracaoReal.toFixed(1)}s) ficou abaixo dos ${duracaoSegundos}s esperados.`,
        });
      }

      let totalPretoSegundos = 0;
      for (const m of stderrProbe.matchAll(/black_duration:\s*([\d.]+)/g)) {
        totalPretoSegundos += Number(m[1] || 0);
      }
      if (totalPretoSegundos >= Math.min(1.2, duracaoSegundos * 0.35)) {
        return res.status(422).json({
          erro: 'O vídeo gerado apresentou tela preta e foi bloqueado antes do salvamento.',
        });
      }

      let maxVolumeDb: number | null = null;
      if (precisaAudio) {
        const temAudioAac = /Audio:\s*aac/i.test(stderrProbe);
        const matchVol = /max_volume:\s*([-\d.]+)\s*dB/i.exec(stderrProbe);
        maxVolumeDb = matchVol ? Number(matchVol[1]) : null;
        if (
          !temAudioAac ||
          maxVolumeDb === null ||
          !Number.isFinite(maxVolumeDb) ||
          maxVolumeDb <= -60
        ) {
          return res.status(422).json({
            erro: 'O arquivo MP4 final ficou sem trilha de áudio audível. Tente gerar novamente.',
          });
        }
      }

      const comercioNomeCache = String(body.comercioNome || 'comercio').trim().slice(0, 100);
      const cacheMux = registrarVideoRubiCache(outBuf, 'mp4', comercioNomeCache);

      return res.json({
        ok: true,
        videoUrl: `data:video/mp4;base64,${outBuf.toString('base64')}`,
        mimeType: 'video/mp4',
        extensao: 'mp4',
        largura: larguraAlvo,
        altura: alturaAlvo,
        duracaoSegundos: Number(duracaoReal.toFixed(2)),
        imagemConfirmada: true,
        temAudioConfirmado: precisaAudio,
        maxVolumeDb,
        downloadUrl: cacheMux.downloadUrl,
        streamUrl: cacheMux.streamUrl,
        nomeArquivoDownload: cacheMux.nomeArquivo,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao combinar vídeo e trilha sonora em MP4.';
      return res.status(500).json({
        erro:
          msg.includes('Output stream') || msg.includes('matches no streams')
            ? 'O vídeo gravado não possuía faixa de áudio e não recebeu trilha de áudio substituta.'
            : `Não foi possível finalizar o vídeo MP4 com áudio: ${msg}`,
      });
    } finally {
      for (const arq of arquivosTemp) {
        try {
          if (fs.existsSync(arq)) fs.unlinkSync(arq);
        } catch {
          // ignora falha de limpeza
        }
      }
    }
  });

  app.post('/api/planos/gerar-voz-rubi', async (req, res) => {
    try {
      const body = req.body ?? {};
      const texto = String(body.texto || '').trim().slice(0, 500);
      const titulo = String(body.titulo || '').trim().slice(0, 120);
      const comercioNome = String(body.comercioNome || '').trim().slice(0, 80);
      const falaLimpa = texto || titulo;
      if (!falaLimpa) {
        return res.status(400).json({
          erro: 'Informe o Texto do vídeo para gerar a voz em português.',
        });
      }

      const voz = await obterAudioVozRubiServidor({ texto, titulo });
      return res.json({
        ok: true,
        audioBase64: voz.buffer.toString('base64'),
        mimeType:
          voz.extensao === 'mp3'
            ? 'audio/mpeg'
            : voz.extensao === 'ogg'
            ? 'audio/ogg'
            : 'audio/wav',
        origem: voz.origem,
        textoFalado: falaLimpa,
        comercioNome,
      });
    } catch (err) {
      return res.status(502).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Não foi possível gerar a voz em português agora. Tente novamente ou gere sem voz.',
      });
    }
  });

  app.get('/api/catalogo/:id', async (req, res) => {
    try {
      const alvo = decodeURIComponent(String(req.params.id || '')).trim();
      if (!alvo) {
        return res.status(400).json({ erro: 'Identificador do catálogo não informado.' });
      }
      const alvoLower = alvo.toLowerCase();
      const slugify = (s: string) =>
        s
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const [comercios, pedidos] = await Promise.all([
        listarComerciosAprovadosSupabase(),
        listarTodosPedidosPlanosSincronizados(),
      ]);

      const listaComercios = comercios.length > 0 ? comercios : dbCache.comercios;

      const comMatch = listaComercios.find(
        (c) =>
          c.id === alvo ||
          c.id.toLowerCase() === alvoLower ||
          c.nome.trim().toLowerCase() === alvoLower ||
          slugify(c.nome) === alvoLower
      );

      const pedMatch = pedidos.find(
        (p) =>
          p.id === alvo ||
          p.comercioId === alvo ||
          p.usuarioId === alvo ||
          p.nomeComercio.trim().toLowerCase() === alvoLower ||
          slugify(p.nomeComercio) === alvoLower ||
          (comMatch &&
            ((p.comercioId && p.comercioId === comMatch.id) ||
              (p.usuarioId && p.usuarioId === comMatch.id) ||
              (comMatch.whatsapp &&
                normalizarDigitsWhatsapp(p.whatsapp) ===
                  normalizarDigitsWhatsapp(comMatch.whatsapp)) ||
              p.nomeComercio.trim().toLowerCase() === comMatch.nome.trim().toLowerCase()))
      );

      if (!comMatch && !pedMatch) {
        return res.status(404).json({ erro: 'Catálogo deste comércio não encontrado.' });
      }

      const catalogo =
        (comMatch?.catalogo && comMatch.catalogo.length > 0 ? comMatch.catalogo : null) ||
        (pedMatch?.catalogo && pedMatch.catalogo.length > 0 ? pedMatch.catalogo : null) ||
        [];

      const comercioPublico: Comercio = comMatch || {
        id: pedMatch!.comercioId || pedMatch!.usuarioId || pedMatch!.id,
        nome: pedMatch!.nomeComercio,
        whatsapp: pedMatch!.whatsapp,
        categoria: 'Loja de Roupas',
        endereco: 'Indaiatuba - SP',
        bairro: 'Centro',
        descricao: `Catálogo oficial de ${pedMatch!.nomeComercio} em Indaiatuba.`,
        foto: '',
        lat: -23.0905,
        lng: -47.213,
        planoDestaque: pedMatch!.planoTipo || 'rubi',
        catalogo,
        statusAprovacao: 'aprovado',
        criadoEm: pedMatch!.criadoEm,
      };

      return res.json({
        comercio: comercioPublico,
        catalogo,
        pedidoId: pedMatch?.id,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao carregar catálogo do comércio.',
      });
    }
  });

  app.post('/api/planos/gerar-criativo-ia', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      if (!sessao?.usuarioId) {
        return res.status(401).json({ erro: 'Faça login para usar os recursos de IA do plano.' });
      }
      const { tipo, comercioNome, oferta, categoria, preco } = req.body ?? {};
      const tipoCriativo =
        tipo === 'video' ? 'video' : tipo === 'imagem' ? 'imagem' : 'banner';

      let whatsappUsuario = '';
      const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
      whatsappUsuario = comLocal?.whatsapp || monLocal?.whatsapp || '';
      if (!whatsappUsuario && supabaseAtivo()) {
        const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
        whatsappUsuario = uSupa?.whatsapp || '';
      }
      const stAprovCriativo = await obterStatusAprovacaoConta(sessao.usuarioId);
      if (stAprovCriativo === 'pendente' || stAprovCriativo === 'rejeitado') {
        return res.status(403).json({
          erro: 'Seu cadastro ainda está pendente de aprovação do ADM.',
        });
      }
      const meuPlano = await obterMeuPlanoUsuario({
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
      });
      if (!meuPlano.planoAtivo) {
        return res.status(403).json({
          erro: 'Recurso disponível apenas após o ADM confirmar seu Plano Ouro ou Rubi.',
        });
      }
      if (tipoCriativo === 'video' && meuPlano.planoAtivo !== 'rubi') {
        return res.status(403).json({
          erro: 'Criar vídeo com IA é exclusivo do Plano Rubi ativo.',
        });
      }

      const nome = String(comercioNome || comLocal?.nome || 'Seu Comércio')
        .trim()
        .slice(0, 80);
      const ofertaTxt = String(oferta || 'Oferta especial em Indaiatuba')
        .trim()
        .slice(0, 260);
      const catTxt = String(categoria || comLocal?.categoria || 'Comércios')
        .trim()
        .slice(0, 60);
      const precoTxt = String(preco || '').trim().slice(0, 40);

      const whatsFmtCriativo = formatarWhatsappBannerBR(comLocal?.whatsapp || whatsappUsuario || '');
      const chamadaCriativoLimpa = whatsFmtCriativo
        ? `Chamar no WhatsApp ${whatsFmtCriativo}`
        : 'Chamar no WhatsApp';

      const fallback = () => {
        const limpo = sanitizarTextoBannerAnuncio({
          nome,
          categoria: catTxt,
          titulo: ofertaTxt.length <= 48 ? ofertaTxt : `Novidades em ${catTxt}`,
          texto: ofertaTxt.slice(0, 110),
          whatsapp: comLocal?.whatsapp || whatsappUsuario || '',
        });
        return {
          titulo: limpo.titulo.slice(0, 60),
          subtitulo: limpo.texto.slice(0, 110),
          precoDestaque: precoTxt || 'Condição Especial Hoje',
          chamada: chamadaCriativoLimpa,
          selo: meuPlano.planoAtivo === 'rubi' ? 'PLANO RUBI · INDAIATUBA' : 'DESTAQUE INDAIATUBA',
          cenas: [
            {
              titulo: nome,
              texto: limpo.texto.slice(0, 90),
              destaque: catTxt,
            },
            {
              titulo: precoTxt || 'Oferta Imperdível',
              texto: 'Qualidade e atendimento rápido em Indaiatuba.',
              destaque: 'Só por tempo limitado',
            },
            {
              titulo: 'Fale com a gente!',
              texto: chamadaCriativoLimpa,
              destaque: 'INDAIÁ NEWS · Portal de Indaiatuba',
            },
          ],
        };
      };

      if (!aiClient) {
        return res.json(fallback());
      }

      try {
        const interaction = await aiClient.interactions.create({
          model: 'gemini-4-hydrogen',
          input: `Gere o conteúdo criativo para um ${
            tipoCriativo === 'video'
              ? 'vídeo curto promocional de 3 cenas'
              : tipoCriativo === 'imagem'
                ? 'card promocional quadrado'
                : 'banner promocional largo'
          } 100% em português do Brasil para o comércio "${nome}" (categoria: ${catTxt}, oferta: "${ofertaTxt}", preço: "${precoTxt || 'a combinar'}") em Indaiatuba.
Regras: NÃO repita o nome do comércio "${nome}" no título, no subtítulo ou na chamada. NÃO coloque "(${catTxt})" entre parênteses. A chamada deve ser exatamente "${chamadaCriativoLimpa}".`,
          system_instruction:
            'Você é designer e redator publicitário em Indaiatuba. Responda apenas em JSON válido, 100% em português do Brasil, com frases curtas e fortes para arte gráfica, sem repetir o nome do comércio nem a categoria entre parênteses.',
          store: false,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                titulo: { type: 'string' },
                subtitulo: { type: 'string' },
                precoDestaque: { type: 'string' },
                chamada: { type: 'string' },
                selo: { type: 'string' },
                cenas: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      titulo: { type: 'string' },
                      texto: { type: 'string' },
                      destaque: { type: 'string' },
                    },
                    required: ['titulo', 'texto', 'destaque'],
                  },
                },
              },
              required: ['titulo', 'subtitulo', 'precoDestaque', 'chamada', 'selo', 'cenas'],
            },
          },
        });
        const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as {
          titulo?: string;
          subtitulo?: string;
          precoDestaque?: string;
          chamada?: string;
          selo?: string;
          cenas?: Array<{ titulo?: string; texto?: string; destaque?: string }>;
        };
        const base = fallback();
        const limpo = sanitizarTextoBannerAnuncio({
          nome,
          categoria: catTxt,
          titulo: parsed.titulo?.trim() || base.titulo,
          texto: parsed.subtitulo?.trim() || base.subtitulo,
          whatsapp: comLocal?.whatsapp || whatsappUsuario || '',
        });
        return res.json({
          titulo: limpo.titulo.slice(0, 60),
          subtitulo: limpo.texto.slice(0, 110) || base.subtitulo,
          precoDestaque: parsed.precoDestaque?.trim() || base.precoDestaque,
          chamada: chamadaCriativoLimpa,
          selo: parsed.selo?.trim() || base.selo,
          cenas:
            Array.isArray(parsed.cenas) && parsed.cenas.length >= 3
              ? parsed.cenas.slice(0, 3).map((c, idx) => ({
                  titulo: c.titulo?.trim() || base.cenas[idx].titulo,
                  texto:
                    idx === 2
                      ? chamadaCriativoLimpa
                      : c.texto?.trim() || base.cenas[idx].texto,
                  destaque: c.destaque?.trim() || base.cenas[idx].destaque,
                }))
              : base.cenas,
        });
      } catch {
        return res.json(fallback());
      }
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao gerar criativo com IA.',
      });
    }
  });

  app.get('/api/planos/cota-banners', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      const sessao = extrairSessaoUsuario(req);
      if (!sessao?.usuarioId) {
        return res.status(401).json({ erro: 'Faça login para consultar a cota de banners.' });
      }
      let whatsappUsuario = '';
      let nomeUsuario = '';
      const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
      whatsappUsuario = comLocal?.whatsapp || monLocal?.whatsapp || '';
      nomeUsuario = comLocal?.nome || monLocal?.nome || '';
      if (!whatsappUsuario && supabaseAtivo()) {
        const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
        whatsappUsuario = uSupa?.whatsapp || whatsappUsuario;
        nomeUsuario = uSupa?.nome || nomeUsuario;
      }
      const meuPlano = await obterMeuPlanoUsuario({
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
      });
      if (!meuPlano.planoAtivo) {
        return res.status(403).json({
          erro: 'Recurso exclusivo para Plano Ouro ou Rubi ativo.',
          bannersNoMes: 0,
          limiteMensal: 10,
          bannersRestantes: 0,
        });
      }
      const cota = obterCotaBannersMes({
        comercioId: sessao.usuarioId,
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
        nomeComercio: nomeUsuario,
        planoAtivo: meuPlano.planoAtivo,
      });
      return res.json({
        plano: meuPlano.planoAtivo,
        ...cota,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao consultar cota de banners.',
      });
    }
  });

  app.post('/api/planos/gerar-banner-ia', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      const sessao = extrairSessaoUsuario(req);
      if (!sessao?.usuarioId) {
        return res.status(401).json({ erro: 'Faça login para gerar banner com IA.' });
      }

      const {
        comercioNome,
        categoria,
        titulo,
        descricao,
        preco,
        whatsapp,
        fotoLogo,
        variacao,
      } = req.body ?? {};

      let whatsappUsuario = '';
      let nomeUsuario = '';
      const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
      const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
      whatsappUsuario = comLocal?.whatsapp || monLocal?.whatsapp || '';
      nomeUsuario = comLocal?.nome || monLocal?.nome || '';
      if (!whatsappUsuario && supabaseAtivo()) {
        const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
        whatsappUsuario = uSupa?.whatsapp || whatsappUsuario;
        nomeUsuario = uSupa?.nome || nomeUsuario;
      }
      const stAprovBanner = await obterStatusAprovacaoConta(sessao.usuarioId);
      if (stAprovBanner === 'pendente' || stAprovBanner === 'rejeitado') {
        return res.status(403).json({
          erro: 'Seu cadastro ainda está pendente de aprovação do ADM.',
        });
      }
      const meuPlano = await obterMeuPlanoUsuario({
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
      });

      if (!meuPlano.planoAtivo) {
        return res.status(403).json({
          erro: 'Gerar banner com IA é exclusivo para contas com Plano Ouro ou Rubi ativo confirmado pelo ADM.',
        });
      }

      const cota = obterCotaBannersMes({
        comercioId: sessao.usuarioId,
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
        nomeComercio: nomeUsuario,
        planoAtivo: meuPlano.planoAtivo,
      });

      if (cota.bannersRestantes <= 0) {
        return res.status(403).json({
          erro: `Você atingiu o limite de ${cota.limiteMensal} banners com IA este mês (${
            meuPlano.planoAtivo === 'rubi' ? 'Plano Rubi: 30/mês' : 'Plano Ouro: 10/mês'
          }). Continue criando seus anúncios usando sua própria foto!`,
          bannersNoMes: cota.bannersNoMes,
          limiteMensal: cota.limiteMensal,
          bannersRestantes: 0,
        });
      }

      const nomeFinal = String(comercioNome || comLocal?.nome || nomeUsuario || 'Seu Comércio')
        .trim()
        .slice(0, 80);
      const catFinal = String(categoria || comLocal?.categoria || 'Comércios')
        .trim()
        .slice(0, 60);
      const tituloFinal = String(titulo || 'Oferta Especial em Indaiatuba')
        .trim()
        .slice(0, 100);
      const descFinal = String(descricao || 'Aproveite hoje mesmo no INDAIÁ NEWS — Portal de Indaiatuba.')
        .trim()
        .slice(0, 300);
      const precoFinal = String(preco || '').trim().slice(0, 40);
      const whatsFinal = String(whatsapp || comLocal?.whatsapp || whatsappUsuario || '').trim();

      const whatsFmtBanner = formatarWhatsappBannerBR(whatsFinal);
      const fallbackCreative = () => {
        const limpo = sanitizarTextoBannerAnuncio({
          nome: nomeFinal,
          categoria: catFinal,
          titulo: tituloFinal,
          texto: descFinal,
          whatsapp: whatsFinal,
        });
        return {
          tituloBanner: limpo.titulo.slice(0, 48),
          subtituloBanner: limpo.texto.slice(0, 90),
          destaqueOferta: precoFinal ? `Apenas ${precoFinal}` : 'Oferta Especial',
          chamadaWhatsapp: limpo.chamadaWhatsapp,
          selo:
            meuPlano.planoAtivo === 'rubi'
              ? 'PLANO RUBI · DESTAQUE INDAIATUBA'
              : 'PLANO OURO · DESTAQUE INDAIATUBA',
          estiloVisual: Number(variacao || 1) % 2 === 0 ? 'vibrante' : 'elegante',
        };
      };

      let creative = fallbackCreative();

      if (aiClient) {
        try {
          const interaction = await aiClient.interactions.create({
            model: 'gemini-4-hydrogen',
            input: `Você é um diretor de arte e redator publicitário de Indaiatuba.
Gere frases curtas, impactantes e legíveis em português do Brasil para o banner comercial do estabelecimento "${nomeFinal}" (Categoria: ${catFinal}).
Dados da oferta:
- Título original: "${tituloFinal}"
- Descrição: "${descFinal}"
- Preço ou Promoção: "${precoFinal || 'a combinar'}"
- Plano: ${meuPlano.planoAtivo === 'rubi' ? 'Plano Rubi (exclusivo e de alto padrão)' : 'Plano Ouro (destaque)'}
- Variação visual: #${variacao || 1}

Regras obrigatórias:
1. Responda APENAS em JSON válido.
2. Frases curtas, diretas, 100% em português brasileiro correto.
3. NUNCA repita o nome do comércio "${nomeFinal}" no tituloBanner, subtituloBanner ou chamadaWhatsapp (o nome já aparece no topo do banner).
4. NUNCA coloque a categoria entre parênteses como "(${catFinal})".
5. chamadaWhatsapp deve ser exatamente "Chamar no WhatsApp${whatsFmtBanner ? ` ${whatsFmtBanner}` : ''}". Nunca escreva número sem formatação.`,
            system_instruction:
              'Você é designer publicitário especialista em anúncios locais em Indaiatuba. Responda exclusivamente em JSON válido sem marcações markdown extras, sem repetir o nome do comércio nos textos internos e sem categoria entre parênteses.',
            store: false,
            generation_config: { thinking_level: 'low' },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  tituloBanner: { type: 'string', description: 'Título curto do que anuncia, sem nome da loja, máx 44 caracteres' },
                  subtituloBanner: { type: 'string', description: '1 ou 2 frases curtas sem repetir nome da loja nem categoria entre parênteses, máx 90 caracteres' },
                  destaqueOferta: { type: 'string', description: 'Destaque promocional ou preço formatado, máx 30 caracteres' },
                  chamadaWhatsapp: { type: 'string', description: 'Exatamente Chamar no WhatsApp com número formatado' },
                  selo: { type: 'string', description: 'Selo oficial de destaque' },
                  estiloVisual: { type: 'string', description: 'Estilo: elegante, vibrante, promocional ou moderno' },
                },
                required: ['tituloBanner', 'subtituloBanner', 'destaqueOferta', 'chamadaWhatsapp', 'selo'],
              },
            },
          });

          const rawText = interaction.output_text?.trim() || '{}';
          const parsed = JSON.parse(rawText) as {
            tituloBanner?: string;
            subtituloBanner?: string;
            destaqueOferta?: string;
            chamadaWhatsapp?: string;
            selo?: string;
            estiloVisual?: string;
          };

          const limpo = sanitizarTextoBannerAnuncio({
            nome: nomeFinal,
            categoria: catFinal,
            titulo: parsed.tituloBanner?.trim() || creative.tituloBanner,
            texto: parsed.subtituloBanner?.trim() || creative.subtituloBanner,
            whatsapp: whatsFinal,
          });

          creative = {
            tituloBanner: limpo.titulo.slice(0, 50) || creative.tituloBanner,
            subtituloBanner: limpo.texto.slice(0, 95) || creative.subtituloBanner,
            destaqueOferta: parsed.destaqueOferta?.trim().slice(0, 35) || creative.destaqueOferta,
            chamadaWhatsapp: limpo.chamadaWhatsapp,
            selo: parsed.selo?.trim().slice(0, 40) || creative.selo,
            estiloVisual: parsed.estiloVisual?.trim() || creative.estiloVisual,
          };
        } catch {
          // Mantém fallback limpo em caso de lentidão ou indisponibilidade
        }
      }

      // Registra o uso da cota de banner deste mês
      salvarHistoricoBanner({
        id: `ban-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        usuarioId: sessao.usuarioId,
        comercioId: sessao.usuarioId,
        whatsapp: whatsFinal,
        nomeComercio: nomeFinal,
        plano: meuPlano.planoAtivo,
        criadoEm: new Date().toISOString(),
      });

      const cotaAtualizada = obterCotaBannersMes({
        comercioId: sessao.usuarioId,
        usuarioId: sessao.usuarioId,
        whatsapp: whatsappUsuario,
        nomeComercio: nomeUsuario,
        planoAtivo: meuPlano.planoAtivo,
      });

      return res.json({
        sucesso: true,
        comercioNome: nomeFinal,
        categoria: catFinal,
        titulo: creative.tituloBanner,
        subtitulo: creative.subtituloBanner,
        precoDestaque: precoFinal || creative.destaqueOferta,
        chamadaWhatsapp: creative.chamadaWhatsapp,
        selo: creative.selo,
        estiloVisual: creative.estiloVisual,
        whatsapp: whatsFinal,
        fotoLogo: fotoLogo || undefined,
        variacao: Number(variacao || 1),
        plano: meuPlano.planoAtivo,
        bannersNoMes: cotaAtualizada.bannersNoMes,
        limiteMensal: cotaAtualizada.limiteMensal,
        bannersRestantes: cotaAtualizada.bannersRestantes,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao gerar banner com IA.',
      });
    }
  });

  const normalizarLoginEEmailCadastroPlano = (bruto: string): {
    login: string;
    email: string;
    ehEmail: boolean;
  } | null => {
    const limpo = String(bruto || '').trim().toLowerCase();
    if (!limpo) return null;
    if (limpo.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpo)) return null;
      const prefixoBruto = limpo.split('@')[0] || 'comercio';
      const loginDerivado = prefixoBruto.replace(/[^a-z0-9._-]/g, '').slice(0, 40);
      if (loginDerivado.length < 3) return null;
      return { login: loginDerivado, email: limpo.slice(0, 120), ehEmail: true };
    }
    const loginLimpo = limpo.replace(/[^a-z0-9._-]/g, '').slice(0, 40);
    if (loginLimpo.length < 3 || loginLimpo !== limpo.replace(/\s+/g, '')) return null;
    return {
      login: loginLimpo,
      email: `${loginLimpo}@comercio.indaiatuba.local`,
      ehEmail: false,
    };
  };

  const verificarLoginOuEmailDuplicadoComercio = async (params: {
    login: string;
    email: string;
    ehEmail: boolean;
  }): Promise<string | null> => {
    const loginL = params.login.trim().toLowerCase();
    const emailL = params.email.trim().toLowerCase();

    const mons = obterListaMonetizadores();
    const coms = obterListaComerciosAuth();
    if (
      mons.some((m) => (m.login || '').trim().toLowerCase() === loginL) ||
      coms.some((c) => (c.login || '').trim().toLowerCase() === loginL)
    ) {
      return `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
    }
    if (
      mons.some((m) => (m.email || '').trim().toLowerCase() === emailL) ||
      coms.some((c) => (c.email || '').trim().toLowerCase() === emailL)
    ) {
      return params.ehEmail
        ? `O e-mail "${params.email}" já está cadastrado. Escolha outro e-mail ou entre na sua conta.`
        : `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
    }

    if (supabaseAtivo()) {
      const usuariosSupa = await listarUsuariosSupabase();
      if (Array.isArray(usuariosSupa)) {
        for (const u of usuariosSupa) {
          if (u.login && u.login.trim().toLowerCase() === loginL) {
            return `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
          }
          if (u.email && u.email.trim().toLowerCase() === emailL) {
            return params.ehEmail
              ? `O e-mail "${params.email}" já está cadastrado. Escolha outro e-mail ou entre na sua conta.`
              : `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
          }
        }
      } else {
        const buscaEmail = await buscarUsuarioPorLoginOuEmailSupabase(emailL);
        if (buscaEmail.row) {
          return params.ehEmail
            ? `O e-mail "${params.email}" já está cadastrado. Escolha outro e-mail ou entre na sua conta.`
            : `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
        }
        const buscaLogin = await buscarUsuarioPorLoginOuEmailSupabase(loginL);
        if (buscaLogin.row) {
          return `O login "${params.login}" já está em uso. Escolha outro login ou entre na sua conta.`;
        }
      }
    }
    return null;
  };

  app.post('/api/planos/validar-login', async (req, res) => {
    try {
      const { loginOuEmail } = req.body ?? {};
      const parsed = normalizarLoginEEmailCadastroPlano(String(loginOuEmail || ''));
      if (!parsed) {
        return res.status(400).json({
          erro: 'Informe um login válido (mínimo 3 letras/números sem espaço) ou um e-mail válido.',
        });
      }
      const dupErro = await verificarLoginOuEmailDuplicadoComercio(parsed);
      if (dupErro) {
        return res.status(409).json({ erro: dupErro, disponivel: false });
      }
      return res.json({ disponivel: true, login: parsed.login, email: parsed.email });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao validar disponibilidade do login.',
      });
    }
  });

  app.post('/api/planos/cadastrar-e-pedir', async (req, res) => {
    try {
      const {
        nomeComercio,
        responsavel,
        whatsapp,
        categoria,
        loginOuEmail,
        senha,
        confirmarSenha,
        plano,
        planoId,
        formaPagamento,
        valor,
        codigoIndicador,
        indicadoPor,
        representanteCodigo,
      } = req.body ?? {};

      const nomeLimpo = String(nomeComercio || '').trim().slice(0, 100);
      const responsavelLimpo = String(responsavel || '').trim().slice(0, 100);
      const whatsappLimpo = String(whatsapp || '').trim().slice(0, 30);
      const categoriaLimpa = String(categoria || 'Serviços').trim().slice(0, 60);
      const senhaStr = typeof senha === 'string' ? senha : '';
      const confStr = typeof confirmarSenha === 'string' ? confirmarSenha : '';

      if (!nomeLimpo || !responsavelLimpo) {
        return res.status(400).json({ erro: 'Informe o nome do comércio e o nome do responsável.' });
      }
      if (normalizarDigitsWhatsapp(whatsappLimpo).length < 8) {
        return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
      }
      const parsedLogin = normalizarLoginEEmailCadastroPlano(String(loginOuEmail || ''));
      if (!parsedLogin) {
        return res.status(400).json({
          erro: 'Informe um login válido (mínimo 3 letras/números sem espaço) ou um e-mail válido.',
        });
      }
      if (senhaStr.length < 4) {
        return res.status(400).json({ erro: 'A senha deve ter pelo menos 4 caracteres.' });
      }
      if (senhaStr !== confStr) {
        return res.status(400).json({ erro: 'A confirmação de senha não confere com a senha.' });
      }

      const codPlanoExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
        login: parsedLogin.login,
        email: parsedLogin.email,
        whatsapp: whatsappLimpo,
      });
      const usadosPlano = codPlanoExistente ? new Set<string>() : await coletarCodigosIndicacaoUsadosAsync();
      const codigoIndicacao =
        codPlanoExistente || gerarCodigoIndicacaoUnico(nomeLimpo, usadosPlano, 'C');

      const codigosRes = await validarCodigosIndicacaoERep({
        codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
        representanteCodigoRaw: representanteCodigo,
        autoCodigoProibido: codigoIndicacao,
      });
      if (!codigosRes.ok) {
        return res.status(400).json({ erro: codigosRes.erro, campo: codigosRes.campo });
      }

      const dupErro = await verificarLoginOuEmailDuplicadoComercio(parsedLogin);
      if (dupErro) {
        return res.status(409).json({ erro: dupErro });
      }

      const planoTipo: 'ouro' | 'rubi' =
        planoId === 'rubi' || identificarPlanoTipo(String(plano || '')) === 'rubi'
          ? 'rubi'
          : 'ouro';
      const planoNome =
        String(plano || (planoTipo === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO'))
          .trim()
          .slice(0, 40);
      const formaFinal: 'pix' | 'cartao' = formaPagamento === 'cartao' ? 'cartao' : 'pix';
      const valorFinal = String(
        valor ||
          (planoTipo === 'rubi'
            ? formaFinal === 'pix'
              ? 'R$598,80'
              : '12x R$49,90'
            : formaFinal === 'pix'
            ? 'R$299,40'
            : '6x R$49,90')
      )
        .trim()
        .slice(0, 40);

      const repCodPedido = codigosRes.representanteCodigo;
      const indicadoPorPedido = codigosRes.codigoIndicador;

      const agoraIso = new Date().toISOString();
      const comercioId = `com-${Date.now()}`;
      const senhaHash = hashSenha(senhaStr);

      const usuarioRow: UsuarioSupabaseRow = {
        id: comercioId,
        nome: nomeLimpo,
        login: parsedLogin.login,
        whatsapp: whatsappLimpo,
        email: parsedLogin.email,
        senha: senhaHash,
        codigo_indicacao: codigoIndicacao,
        indicado_por: indicadoPorPedido || null,
        representante_codigo: repCodPedido || null,
        saldo: 0,
        tipo: 'Comercio',
        cidade: 'Indaiatuba',
        categoria: categoriaLimpa,
        endereco: 'Indaiatuba - SP',
        bairro: 'Centro',
        descricao: `Responsável: ${responsavelLimpo}`,
        foto: null,
        status_aprovacao: 'pendente',
        data_cadastro: agoraIso,
      };

      if (supabaseAtivo()) {
        const resUsuario = await salvarUsuarioSupabase(usuarioRow);
        if (!resUsuario.ok) {
          return res.status(502).json({
            erro: resUsuario.erro || 'Não foi possível salvar o cadastro do comércio no Supabase.',
          });
        }
      }

      const pedido: PedidoPlano = {
        id: `ped-${Date.now()}`,
        plano: planoNome,
        planoTipo,
        formaPagamento: formaFinal,
        valor: valorFinal,
        nomeComercio: nomeLimpo,
        whatsapp: whatsappLimpo,
        comercioId,
        usuarioId: comercioId,
        indicadoPor: indicadoPorPedido,
        representanteCodigo: repCodPedido,
        status: 'aguardando_pagamento',
        pago: false,
        catalogo: [],
        criadoEm: agoraIso,
      };

      if (supabaseAtivo()) {
        const dadosLinha: PedidoPlanoSupabaseRow = {
          id: pedido.id,
          comercio_id: comercioId,
          usuario_id: comercioId,
          nome_comercio: pedido.nomeComercio,
          whatsapp: pedido.whatsapp,
          plano: pedido.plano,
          plano_tipo: planoTipo,
          valor: pedido.valor,
          forma_pagamento: pedido.formaPagamento,
          indicado_por: indicadoPorPedido || null,
          representante_codigo: pedido.representanteCodigo || null,
          status: 'aguardando_pagamento',
          pago: false,
          catalogo: [],
          criado_em: pedido.criadoEm,
          ativado_em: null,
          vencimento_em: null,
          atualizado_em: agoraIso,
        };
        const resPed = await salvarPedidoPlanoSupabase(dadosLinha);
        if (!resPed.ok) {
          return res.status(400).json({
            erro:
              resPed.erro ||
              'Erro ao salvar pedido na tabela pedidos_planos do Supabase.',
          });
        }
      }

      const novoComercioLocal: Comercio = {
        id: comercioId,
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        categoria: categoriaLimpa as CategoriaComercio,
        endereco: 'Indaiatuba - SP',
        bairro: 'Centro',
        descricao: `Responsável: ${responsavelLimpo}`,
        foto: '',
        lat: -23.0905,
        lng: -47.213,
        indicadoPor: indicadoPorPedido,
        representanteCodigo: repCodPedido,
        codigoIndicacao,
        statusAprovacao: 'pendente',
        criadoEm: agoraIso,
      };
      obterMapaCodigosIndicacaoCache()[`usr:${comercioId}`] = codigoIndicacao;
      dbCache.comercios = [
        novoComercioLocal,
        ...dbCache.comercios.filter((c) => c.id !== comercioId),
      ];
      obterListaComerciosAuth().unshift({
        id: comercioId,
        login: parsedLogin.login,
        email: parsedLogin.email,
        senhaHash,
        codigoIndicacao,
        indicadoPor: indicadoPorPedido,
        saldo: 0,
        saldoPendente: 0,
        pontosMes: 0,
        missoesConcluidasHoje: [],
        dataMissoes: dataHojeIndaiatuba(),
        extrato: [],
      });
      const listaPed = Array.isArray((dbCache as unknown as Record<string, unknown>).pedidosPlanos)
        ? ((dbCache as unknown as Record<string, unknown>).pedidosPlanos as PedidoPlano[])
        : [];
      (dbCache as unknown as Record<string, unknown>).pedidosPlanos = [pedido, ...listaPed].slice(0, 200);
      saveDb(dbCache);

      return res.status(201).json({
        ok: true,
        comercioId,
        login: parsedLogin.login,
        email: parsedLogin.email,
        loginInformado: parsedLogin.ehEmail ? parsedLogin.email : parsedLogin.login,
        pedido,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao concluir cadastro e pedido.',
      });
    }
  });

  app.post('/api/planos/pedido', async (req, res) => {
    try {
      const {
        plano,
        formaPagamento,
        valor,
        nomeComercio,
        whatsapp,
        codigoIndicador,
        indicadoPor,
        representanteCodigo,
      } = req.body ?? {};
      if (!nomeComercio || !whatsapp) {
        return res.status(400).json({ erro: 'Informe o nome do comércio e o WhatsApp.' });
      }
      const sessao = extrairSessaoUsuario(req);
      let repCodPedido: string | undefined;
      let indicadoPorPedido: string | undefined;
      let comercioIdPedido: string | undefined;
      const usuarioIdPedido: string | undefined = sessao?.usuarioId;

      if (sessao?.usuarioId) {
        comercioIdPedido = sessao.usuarioId;
        const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
        if (comLocal?.representanteCodigo) repCodPedido = comLocal.representanteCodigo;
        if (comLocal?.indicadoPor) indicadoPorPedido = comLocal.indicadoPor;
        if ((!repCodPedido || !indicadoPorPedido) && supabaseAtivo()) {
          const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
          if (!repCodPedido && uSupa?.representante_codigo) repCodPedido = uSupa.representante_codigo;
          if (!indicadoPorPedido && uSupa?.indicado_por) indicadoPorPedido = uSupa.indicado_por;
        }
      }
      if (!comercioIdPedido) {
        const whatsDig = normalizarDigitsWhatsapp(String(whatsapp));
        if (whatsDig.length >= 8) {
          const comMatch = dbCache.comercios.find(
            (c) => normalizarDigitsWhatsapp(c.whatsapp) === whatsDig
          );
          if (comMatch) {
            comercioIdPedido = comMatch.id;
            repCodPedido = repCodPedido || comMatch.representanteCodigo || undefined;
            indicadoPorPedido = indicadoPorPedido || comMatch.indicadoPor || undefined;
          }
        }
      }

      const codigosBody = await validarCodigosIndicacaoERep({
        codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
        representanteCodigoRaw: representanteCodigo,
      });
      if (!codigosBody.ok) {
        return res.status(400).json({ erro: codigosBody.erro, campo: codigosBody.campo });
      }
      if (!repCodPedido && codigosBody.representanteCodigo) {
        repCodPedido = codigosBody.representanteCodigo;
      }
      if (!indicadoPorPedido && codigosBody.codigoIndicador) {
        indicadoPorPedido = codigosBody.codigoIndicador;
      }

      if (repCodPedido) {
        const validacaoExistente = await validarCodigosIndicacaoERep({
          representanteCodigoRaw: repCodPedido,
        });
        repCodPedido = validacaoExistente.ok ? validacaoExistente.representanteCodigo : undefined;
      }

      const planoNome = String(plano || 'PLANO OURO').trim().slice(0, 40);
      const planoTipo = identificarPlanoTipo(planoNome);

      if (sessao?.usuarioId) {
        const comAtivoCheck = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
        const statusAtualPedido = await obterMeuPlanoUsuario({
          usuarioId: sessao.usuarioId,
          whatsapp: String(whatsapp),
          nomeComercio: String(nomeComercio),
        });
        const planoComercioLocal =
          comAtivoCheck?.planoDestaque === 'rubi' || comAtivoCheck?.planoDestaque === 'ouro'
            ? comAtivoCheck.planoDestaque
            : undefined;
        const planoAtivoExistente = escolherMaiorPlano(
          statusAtualPedido.planoAtivo || undefined,
          planoComercioLocal
        );
        if (
          planoAtivoExistente === 'rubi' ||
          (planoAtivoExistente === 'ouro' && planoTipo === 'ouro')
        ) {
          return res.status(409).json({
            erro:
              planoAtivoExistente === 'rubi'
                ? 'Seu Plano Rubi já está ativo. Não é necessário criar novo pedido nem pagar novamente.'
                : 'Seu Plano Ouro já está ativo. Não é necessário criar novo pedido nem pagar novamente.',
            planoAtivo: planoAtivoExistente,
          });
        }
      }

      const agoraIso = new Date().toISOString();
      const vencimentoIso = calcularVencimentoPlanoIso(agoraIso, planoTipo);
      const listaAtual = Array.isArray((dbCache as unknown as Record<string, unknown>).pedidosPlanos)
        ? ((dbCache as unknown as Record<string, unknown>).pedidosPlanos as PedidoPlano[])
        : [];
      const pedidoPendenteExistente = sessao?.usuarioId
        ? listaAtual.find(
            (p) =>
              (p.comercioId === sessao.usuarioId || p.usuarioId === sessao.usuarioId) &&
              (p.status === 'aguardando_pagamento' || p.status === 'pendente')
          )
        : undefined;

      const pedido: PedidoPlano = {
        id: pedidoPendenteExistente?.id || `ped-${Date.now()}`,
        plano: planoNome,
        planoTipo,
        formaPagamento: formaPagamento === 'cartao' ? 'cartao' : 'pix',
        valor: String(valor || '').trim().slice(0, 40),
        nomeComercio: String(nomeComercio).trim().slice(0, 100),
        whatsapp: String(whatsapp).trim().slice(0, 30),
        comercioId: comercioIdPedido,
        usuarioId: usuarioIdPedido,
        indicadoPor: indicadoPorPedido || pedidoPendenteExistente?.indicadoPor,
        representanteCodigo: repCodPedido || pedidoPendenteExistente?.representanteCodigo,
        status: 'aguardando_pagamento',
        pago: false,
        catalogo: pedidoPendenteExistente?.catalogo || [],
        criadoEm: pedidoPendenteExistente?.criadoEm || agoraIso,
        vencimentoEm: vencimentoIso,
        atualizadoEm: agoraIso,
      };

      if (supabaseAtivo()) {
        const dadosLinha: PedidoPlanoSupabaseRow = {
          id: pedido.id,
          comercio_id: pedido.comercioId || null,
          usuario_id: pedido.usuarioId || null,
          nome_comercio: pedido.nomeComercio,
          whatsapp: pedido.whatsapp,
          plano: pedido.plano,
          plano_tipo: pedido.planoTipo || planoTipo,
          valor: pedido.valor,
          forma_pagamento: pedido.formaPagamento,
          indicado_por: pedido.indicadoPor || null,
          representante_codigo: pedido.representanteCodigo || null,
          status: 'aguardando_pagamento',
          pago: false,
          catalogo: pedido.catalogo || [],
          criado_em: pedido.criadoEm,
          ativado_em: null,
          atualizado_em: agoraIso,
        };
        let resSupa = await salvarPedidoPlanoSupabase(dadosLinha);
        if (!resSupa.ok && resSupa.erro?.toLowerCase().includes('pago')) {
          const { pago: _omit, ...semPago } = dadosLinha;
          resSupa = await salvarPedidoPlanoSupabase(semPago);
        }
        if (!resSupa.ok) {
          return res.status(400).json({
            erro:
              resSupa.erro ||
              'Erro ao salvar pedido na tabela pedidos_planos do Supabase.',
          });
        }
      }

      (dbCache as unknown as Record<string, unknown>).pedidosPlanos = [
        pedido,
        ...listaAtual.filter((p) => p.id !== pedido.id),
      ].slice(0, 200);
      saveDb(dbCache);
      return res.status(201).json({ pedido });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao registrar pedido de plano.',
      });
    }
  });

  app.post('/api/usuarios/login', async (req, res) => {
    const { loginOuEmail, login, email, senha } = req.body ?? {};
    const ident = String(loginOuEmail || login || email || '')
      .trim()
      .toLowerCase()
      .slice(0, 120);
    const senhaStr = String(senha || '');
    if (!ident || !senhaStr) {
      return res.status(400).json({ erro: 'Informe seu login (ou e-mail) e senha para entrar.' });
    }

    const hoje = dataHojeIndaiatuba();
    const buscaSupa = await buscarUsuarioPorLoginOuEmailSupabase(ident);
    if (buscaSupa.row) {
      if (!verificarSenha(senhaStr, buscaSupa.row.senha)) {
        return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
      }
      const tokenUsuario = criarTokenUsuario(buscaSupa.row.id, buscaSupa.row.tipo);
      emitirCookieSessao(req, res, buscaSupa.row.id, buscaSupa.row.tipo);
      const topGanhadores = await obterTopGanhadoresComSupabase();

      if (buscaSupa.row.tipo === 'Monetizador') {
        const monHidratado = hidratarMonetizadorLocal(converterRowParaMonetizador(buscaSupa.row, hoje));
        await reconciliarPontosUsuarioAsync(monHidratado);
        const monLimpo = sanitizarMonetizador(monHidratado);
        return res.json({
          tokenUsuario,
          tipo: 'Monetizador',
          monetizador: monLimpo,
          topGanhadores,
        });
      }
      const com = converterRowParaComercio(buscaSupa.row);
      const listaComAuth = obterListaComerciosAuth();
      let authLocalCom = listaComAuth.find((u) => u.id === com.id);
      if (!authLocalCom) {
        authLocalCom = {
          id: buscaSupa.row.id,
          tipo: buscaSupa.row.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
          login: buscaSupa.row.login || undefined,
          email: buscaSupa.row.email,
          senhaHash: buscaSupa.row.senha,
          foto: buscaSupa.row.foto || undefined,
          codigoIndicacao: buscaSupa.row.codigo_indicacao,
          saldo: Number(buscaSupa.row.saldo || 0),
          saldoPendente: 0,
          pontosMes: 0,
          missoesConcluidasHoje: [],
          dataMissoes: hoje,
          extrato: [],
        };
        listaComAuth.push(authLocalCom);
      }
      await reconciliarPontosUsuarioAsync(authLocalCom);
      const contaCom = montarContaSaldoComercio(com, authLocalCom, buscaSupa.row);
      return res.json({
        tokenUsuario,
        tipo: contaCom.tipo,
        comercio: com,
        usuario: contaCom,
        topGanhadores,
      });
    }

    const listaMon = obterListaMonetizadores();
    const monLocal = listaMon.find(
      (m) => m.email.toLowerCase() === ident || (m.login && m.login.toLowerCase() === ident)
    );
    if (monLocal) {
      if (!verificarSenha(senhaStr, monLocal.senhaHash)) {
        return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
      }
      const tokenUsuario = criarTokenUsuario(monLocal.id, 'Monetizador');
      emitirCookieSessao(req, res, monLocal.id, 'Monetizador');
      return res.json({
        tokenUsuario,
        tipo: 'Monetizador',
        monetizador: sanitizarMonetizador(monLocal),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    const comAuth = obterListaComerciosAuth().find(
      (u) => u.email.toLowerCase() === ident || (u.login && u.login.toLowerCase() === ident)
    );
    if (comAuth) {
      if (!verificarSenha(senhaStr, comAuth.senhaHash)) {
        return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
      }
      const com = dbCache.comercios.find((c) => c.id === comAuth.id);
      if (com) {
        const contaLocal = montarContaSaldoComercio(com, comAuth);
        const tipoCom = contaLocal.tipo === 'Colunista' ? 'Colunista' : 'Comercio';
        const tokenUsuario = criarTokenUsuario(com.id, tipoCom);
        emitirCookieSessao(req, res, com.id, tipoCom);
        return res.json({
          tokenUsuario,
          tipo: contaLocal.tipo,
          comercio: com,
          usuario: contaLocal,
          topGanhadores: await obterTopGanhadoresComSupabase(),
        });
      }
    }

    if (supabaseAtivo()) {
      const repSupa = await buscarRepresentanteFlexivelSupabase({
        login: ident,
        email: ident,
      });
      if (repSupa && repSupa.senha) {
        const senhaConfere =
          verificarSenha(senhaStr, String(repSupa.senha)) || String(repSupa.senha) === senhaStr;
        if (senhaConfere) {
          const hojeRep = dataHojeIndaiatuba();
          const agoraIso = new Date().toISOString();
          const repConvertido = converterRowParaRepresentante(repSupa);
          const loginRep =
            String(repSupa.login || '')
              .trim()
              .toLowerCase() ||
            ident.split('@')[0].replace(/[^a-z0-9._-]/g, '') ||
            repConvertido.codigo.toLowerCase();
          const emailRep =
            String(repSupa.email || '')
              .trim()
              .toLowerCase() || `${loginRep}@portal.indaiatuba.local`;
          let usuarioVinculadoId = ehUuidValido(String(repSupa.usuario_id || ''))
            ? String(repSupa.usuario_id)
            : '';
          let rowUsuarioReal = usuarioVinculadoId
            ? await buscarUsuarioPorIdSupabase(usuarioVinculadoId)
            : null;
          if (!rowUsuarioReal) {
            const buscaEmailRep = await buscarUsuarioPorLoginOuEmailSupabase(emailRep);
            rowUsuarioReal = buscaEmailRep.row;
            if (rowUsuarioReal) {
              usuarioVinculadoId = rowUsuarioReal.id;
            }
          }
          if (!rowUsuarioReal) {
            const novoUserId = ehUuidValido(usuarioVinculadoId)
              ? usuarioVinculadoId
              : crypto.randomUUID();
            const senhaHashFinal =
              String(repSupa.senha).includes(':')
                ? String(repSupa.senha)
                : hashSenha(senhaStr);
            const codRepExistenteShadow = await buscarCodigoIndicacaoExistenteDaPessoa({
              usuarioId: usuarioVinculadoId,
              login: loginRep,
              email: emailRep,
              whatsapp: repConvertido.whatsapp,
            });
            const usadosRepShadow = codRepExistenteShadow
              ? new Set<string>()
              : await coletarCodigosIndicacaoUsadosAsync();
            const codRepShadow =
              codRepExistenteShadow ||
              (repConvertido.codigoIndicacao && ehCodigoIndValido(repConvertido.codigoIndicacao)
                ? repConvertido.codigoIndicacao
                : gerarCodigoIndicacaoUnico(repConvertido.nome || 'Representante', usadosRepShadow, 'R'));
            const resCriaUser = await salvarUsuarioSupabase({
              id: novoUserId,
              nome: repConvertido.nome,
              login: loginRep,
              whatsapp: repConvertido.whatsapp,
              email: emailRep,
              senha: senhaHashFinal,
              codigo_indicacao: codRepShadow,
              saldo: 0,
              tipo: 'Monetizador',
              cidade: repConvertido.regiao || 'Indaiatuba',
              status_aprovacao: repConvertido.statusAprovacao,
              indicados_count: 0,
              indicacao_bonificada: false,
              missoes_concluidas_hoje: [],
              data_missoes: hojeRep,
              data_cadastro: repConvertido.criadoEm || agoraIso,
            });
            if (resCriaUser.ok && resCriaUser.row) {
              rowUsuarioReal = resCriaUser.row;
              usuarioVinculadoId = resCriaUser.row.id;
              obterMapaCodigosIndicacaoCache()[`usr:${usuarioVinculadoId}`] = codRepShadow;
              if (repConvertido.id) {
                obterMapaCodigosIndicacaoCache()[`rep:${repConvertido.id}`] = codRepShadow;
              }
              await atualizarRepresentanteSupabase(
                { id: String(repSupa.id || ''), codigo: repConvertido.codigo },
                { usuario_id: usuarioVinculadoId, codigo_indicacao: codRepShadow }
              );
            }
          }
          if (rowUsuarioReal) {
            const monRep = hidratarMonetizadorLocal(
              converterRowParaMonetizador(rowUsuarioReal, hojeRep)
            );
            const tokenUsuario = criarTokenUsuario(rowUsuarioReal.id, 'Monetizador');
            emitirCookieSessao(req, res, rowUsuarioReal.id, 'Monetizador');
            return res.json({
              tokenUsuario,
              tipo: 'Monetizador',
              monetizador: sanitizarMonetizador(monRep),
              topGanhadores: await obterTopGanhadoresComSupabase(),
            });
          }
        }
      }
    }

    if (buscaSupa.erro) {
      return res.status(502).json({ erro: buscaSupa.erro });
    }

    return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
  });

  app.post('/api/usuarios/logout', (req, res) => {
    limparCookieSessao(req, res);
    return res.status(204).end();
  });

  app.get('/api/usuarios/eu', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao) {
      return res.status(401).json({ erro: 'Sessão de usuário inválida ou expirada.' });
    }
    const hoje = dataHojeIndaiatuba();
    const topGanhadores = await obterTopGanhadoresComSupabase();
    const rowSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
    if (rowSupa) {
      const tokenUsuario = criarTokenUsuario(rowSupa.id, rowSupa.tipo);
      if (rowSupa.tipo === 'Monetizador') {
        const monEu = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
        await reconciliarPontosUsuarioAsync(monEu);
        return res.json({
          tokenUsuario,
          tipo: 'Monetizador',
          monetizador: sanitizarMonetizador(monEu),
          topGanhadores,
        });
      }
      const comSupaBase = converterRowParaComercio(rowSupa);
      const comLocalCacheEu = dbCache.comercios.find((c) => c.id === comSupaBase.id);
      const comSupa: Comercio = {
        ...comSupaBase,
        horarioFuncionamento:
          comSupaBase.horarioFuncionamento || comLocalCacheEu?.horarioFuncionamento,
      };
      const listaComAuth = obterListaComerciosAuth();
      let authComSupa = listaComAuth.find((u) => u.id === comSupa.id);
      if (!authComSupa) {
        authComSupa = {
          id: rowSupa.id,
          tipo: rowSupa.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
          login: rowSupa.login || undefined,
          email: rowSupa.email,
          senhaHash: rowSupa.senha,
          foto: rowSupa.foto || undefined,
          codigoIndicacao: rowSupa.codigo_indicacao,
          saldo: Number(rowSupa.saldo || 0),
          saldoPendente: 0,
          pontosMes: 0,
          missoesConcluidasHoje: [],
          dataMissoes: hoje,
          extrato: [],
        };
        listaComAuth.push(authComSupa);
      }
      await reconciliarPontosUsuarioAsync(authComSupa);
      const contaSupa = montarContaSaldoComercio(comSupa, authComSupa, rowSupa);
      return res.json({
        tokenUsuario,
        tipo: contaSupa.tipo,
        comercio: comSupa,
        usuario: contaSupa,
        topGanhadores,
      });
    }

    const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
    if (monLocal) {
      return res.json({
        tokenUsuario: criarTokenUsuario(monLocal.id, 'Monetizador'),
        tipo: 'Monetizador',
        monetizador: sanitizarMonetizador(monLocal),
        topGanhadores,
      });
    }

    const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
    if (comLocal) {
      const authComLocal = obterListaComerciosAuth().find((u) => u.id === comLocal.id);
      const contaLocal = montarContaSaldoComercio(comLocal, authComLocal);
      const tipoCom = contaLocal.tipo === 'Colunista' ? 'Colunista' : 'Comercio';
      return res.json({
        tokenUsuario: criarTokenUsuario(comLocal.id, tipoCom),
        tipo: contaLocal.tipo,
        comercio: comLocal,
        usuario: contaLocal,
        topGanhadores,
      });
    }

    return res.status(404).json({ erro: 'Usuário não encontrado.' });
  });

  const atualizarPerfilUsuarioHandler: express.RequestHandler = async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao) {
      return res.status(401).json({ erro: 'Faça login para editar seu cadastro.' });
    }

    const {
      nome,
      whatsapp,
      email,
      foto,
      novaSenha,
      cidade,
      categoria,
      bairro,
      endereco,
      descricao,
      horarioFuncionamento,
    } = req.body ?? {};
    const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 100) : '';
    const whatsappLimpo = typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : '';
    const emailInformado = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 120) : '';
    const senhaStr = typeof novaSenha === 'string' ? novaSenha : '';
    const cidadeLimpa = typeof cidade === 'string' ? cidade.trim().slice(0, 80) : undefined;
    const categoriaLimpa = typeof categoria === 'string' ? categoria.trim().slice(0, 60) : undefined;
    const bairroLimpo = typeof bairro === 'string' ? bairro.trim().slice(0, 80) : undefined;
    const enderecoLimpo = typeof endereco === 'string' ? endereco.trim().slice(0, 180) : undefined;
    const descricaoLimpa = typeof descricao === 'string' ? descricao.trim().slice(0, 600) : undefined;
    const horarioLimpo =
      typeof horarioFuncionamento === 'string'
        ? horarioFuncionamento.trim().slice(0, 120)
        : undefined;

    if (!nomeLimpo || whatsappLimpo.replace(/\D/g, '').length < 8) {
      return res.status(400).json({
        erro: 'Informe um nome válido e um WhatsApp com DDD.',
      });
    }

    if (emailInformado && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInformado)) {
      return res.status(400).json({
        erro: 'Informe um e-mail válido.',
      });
    }

    if (senhaStr && (senhaStr.length < 4 || senhaStr.length > 128)) {
      return res.status(400).json({
        erro: 'A nova senha deve ter entre 4 e 128 caracteres.',
      });
    }

    const validacaoFoto = validarUrlFotoPerfil(foto);
    if (!validacaoFoto.valida) {
      return res.status(400).json({
        erro: 'Formato de foto de perfil inválido. Use PNG, JPG, WEBP ou GIF.',
      });
    }

    const hoje = dataHojeIndaiatuba();
    const listaMon = obterListaMonetizadores();
    const listaComAuth = obterListaComerciosAuth();
    const monLocal = listaMon.find((m) => m.id === sessao.usuarioId);
    const comAuthLocal = listaComAuth.find((u) => u.id === sessao.usuarioId);
    const rowSupaById = supabaseAtivo() ? await buscarUsuarioPorIdSupabase(sessao.usuarioId) : null;

    const emailAtual = (
      rowSupaById?.email ||
      monLocal?.email ||
      comAuthLocal?.email ||
      ''
    )
      .trim()
      .toLowerCase();

    if (!emailAtual && !rowSupaById && !monLocal && !comAuthLocal) {
      return res.status(404).json({ erro: 'Conta autenticada não encontrada.' });
    }

    const emailFinal = emailInformado || emailAtual;
    if (emailFinal && supabaseAtivo()) {
      const dup = await buscarDuplicidadeUsuarioSupabase({
        email: emailFinal,
        whatsapp: whatsappLimpo,
        ignorarUsuarioId: sessao.usuarioId,
      });
      if (dup) {
        return res.status(409).json({
          erro:
            dup.campo === 'email'
              ? 'Este e-mail já está em uso por outra conta.'
              : dup.campo === 'whatsapp'
                ? 'Este WhatsApp já está em uso por outra conta.'
                : dup.erro,
        });
      }
    }

    const senhaHashNova = senhaStr ? hashSenha(senhaStr) : undefined;
    const tipoEfetivoInicial = rowSupaById?.tipo || sessao.tipo;
    const patchSupa: Partial<UsuarioSupabaseRow> = {
      nome: nomeLimpo,
      whatsapp: whatsappLimpo,
      ...(emailFinal ? { email: emailFinal } : {}),
    };
    if (validacaoFoto.valor !== undefined) {
      patchSupa.foto = validacaoFoto.valor || null;
    }
    if (senhaHashNova) {
      patchSupa.senha = senhaHashNova;
    }
    if (tipoEfetivoInicial === 'Monetizador') {
      if (cidadeLimpa) patchSupa.cidade = cidadeLimpa;
    } else {
      if (categoriaLimpa) patchSupa.categoria = categoriaLimpa;
      if (bairroLimpo !== undefined) patchSupa.bairro = bairroLimpo || 'Centro';
      if (enderecoLimpo !== undefined) patchSupa.endereco = enderecoLimpo || 'Indaiatuba - SP';
      if (descricaoLimpa !== undefined) patchSupa.descricao = descricaoLimpa;
      if (horarioLimpo !== undefined) patchSupa.horario_funcionamento = horarioLimpo;
    }

    let rowSupaAtualizada: UsuarioSupabaseRow | null = null;
    if (supabaseAtivo()) {
      const resId = await atualizarUsuarioSupabaseResultado(sessao.usuarioId, patchSupa);
      if (!resId.ok) {
        return res.status(502).json({
          erro: resId.erro || 'Não foi possível atualizar seu cadastro no Supabase.',
        });
      }
      if (resId.linhas === 0 && emailAtual) {
        const resEmail = await atualizarUsuarioPorEmailSupabase(emailAtual, patchSupa);
        if (!resEmail.ok) {
          return res.status(502).json({
            erro: resEmail.erro || 'Não foi possível atualizar seu cadastro no Supabase.',
          });
        }
        rowSupaAtualizada = resEmail.row;
      } else {
        rowSupaAtualizada = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
      }
    }

    const tipoEfetivo =
      rowSupaAtualizada?.tipo || rowSupaById?.tipo || sessao.tipo;

    if (tipoEfetivo === 'Monetizador') {
      let monAtualizado: MonetizadorArmazenado | undefined = monLocal;
      if (monAtualizado) {
        monAtualizado.nome = nomeLimpo;
        monAtualizado.whatsapp = whatsappLimpo;
        if (emailFinal) monAtualizado.email = emailFinal;
        if (cidadeLimpa) monAtualizado.cidade = cidadeLimpa;
        if (validacaoFoto.valor !== undefined) {
          monAtualizado.foto = validacaoFoto.valor || undefined;
        }
        if (senhaHashNova) {
          monAtualizado.senhaHash = senhaHashNova;
        }
        saveDb(dbCache);
      } else if (rowSupaAtualizada || rowSupaById) {
        const baseRow = rowSupaAtualizada || rowSupaById!;
        monAtualizado = converterRowParaMonetizador(
          {
            ...baseRow,
            nome: nomeLimpo,
            whatsapp: whatsappLimpo,
            ...(emailFinal ? { email: emailFinal } : {}),
            ...(cidadeLimpa ? { cidade: cidadeLimpa } : {}),
            ...(validacaoFoto.valor !== undefined ? { foto: validacaoFoto.valor } : {}),
            ...(senhaHashNova ? { senha: senhaHashNova } : {}),
          },
          hoje
        );
      }

      if (!monAtualizado) {
        return res.status(404).json({ erro: 'Cadastro de monetizador não encontrado.' });
      }

      // Se também existir vínculo em publicacoes/servicos, atualiza nome/foto lá também
      let alterouConteudo = false;
      for (const pub of dbCache.publicacoes) {
        if (pub.usuarioId === sessao.usuarioId) {
          pub.autorNome = nomeLimpo;
          pub.whatsapp = whatsappLimpo;
          if (validacaoFoto.valor !== undefined) {
            pub.autorFoto = validacaoFoto.valor || undefined;
          }
          alterouConteudo = true;
        }
      }
      if (alterouConteudo) saveDb(dbCache);

      const monFinal = hidratarMonetizadorLocal({
        ...monAtualizado,
        nome: rowSupaAtualizada?.nome || monAtualizado.nome,
        whatsapp: rowSupaAtualizada?.whatsapp || monAtualizado.whatsapp,
        email: rowSupaAtualizada?.email || monAtualizado.email,
        cidade: rowSupaAtualizada?.cidade || monAtualizado.cidade,
        foto:
          validacaoFoto.valor !== undefined
            ? validacaoFoto.valor || undefined
            : rowSupaAtualizada && rowSupaAtualizada.foto !== undefined
              ? rowSupaAtualizada.foto || undefined
              : monAtualizado.foto,
      });

      return res.json({
        tipo: 'Monetizador',
        monetizador: sanitizarMonetizador(monFinal),
        publicacoes: dbCache.publicacoes.map(sanitizarPublicacaoParaPortal),
        topGanhadores: await obterTopGanhadoresComSupabase(),
        mensagem: 'Perfil atualizado com sucesso',
      });
    }

    if (comAuthLocal) {
      if (emailFinal) comAuthLocal.email = emailFinal;
      if (validacaoFoto.valor !== undefined) {
        comAuthLocal.foto = validacaoFoto.valor;
      }
      if (senhaHashNova) {
        comAuthLocal.senhaHash = senhaHashNova;
      }
    }

    const idxComercio = dbCache.comercios.findIndex((c) => c.id === sessao.usuarioId);
    const comercioExistente =
      idxComercio >= 0
        ? dbCache.comercios[idxComercio]
        : rowSupaAtualizada || rowSupaById
          ? converterRowParaComercio((rowSupaAtualizada || rowSupaById)!)
          : null;

    if (!comercioExistente) {
      return res.status(404).json({ erro: 'Cadastro não encontrado.' });
    }

    const fotoComercioFinal =
      validacaoFoto.valor !== undefined ? validacaoFoto.valor : comercioExistente.foto || '';

    const comercioAtualizadoObj: Comercio = {
      ...comercioExistente,
      nome: nomeLimpo,
      whatsapp: whatsappLimpo,
      categoria: ((categoriaLimpa || comercioExistente.categoria || 'Comércios') as CategoriaComercio),
      bairro: bairroLimpo !== undefined ? bairroLimpo || 'Centro' : comercioExistente.bairro,
      endereco:
        enderecoLimpo !== undefined
          ? enderecoLimpo || 'Indaiatuba - SP'
          : comercioExistente.endereco,
      descricao:
        descricaoLimpa !== undefined ? descricaoLimpa : comercioExistente.descricao,
      horarioFuncionamento:
        horarioLimpo !== undefined
          ? horarioLimpo || undefined
          : comercioExistente.horarioFuncionamento,
      foto: fotoComercioFinal,
    };

    if (idxComercio >= 0) {
      dbCache.comercios[idxComercio] = comercioAtualizadoObj;
    } else {
      dbCache.comercios.unshift(comercioAtualizadoObj);
    }

    for (const pub of dbCache.publicacoes) {
      if (pub.usuarioId === sessao.usuarioId || pub.comercioId === sessao.usuarioId) {
        pub.autorNome = comercioAtualizadoObj.nome;
        pub.whatsapp = comercioAtualizadoObj.whatsapp;
        pub.categoria = comercioAtualizadoObj.categoria;
        pub.bairro = comercioAtualizadoObj.bairro;
        pub.endereco = comercioAtualizadoObj.endereco;
        if (validacaoFoto.valor !== undefined) {
          pub.autorFoto = validacaoFoto.valor || undefined;
        }
      }
    }
    if (Array.isArray(dbCache.cupons)) {
      for (const cupom of dbCache.cupons) {
        if (cupom.comercioId === sessao.usuarioId) {
          cupom.comercioNome = comercioAtualizadoObj.nome;
          cupom.comercioWhatsapp = comercioAtualizadoObj.whatsapp;
          cupom.comercioBairro = comercioAtualizadoObj.bairro;
          cupom.comercioCategoria = comercioAtualizadoObj.categoria;
          cupom.comercioFoto = fotoComercioFinal || undefined;
        }
      }
    }
    const regAch = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    if (Array.isArray(regAch.achados)) {
      for (const ach of regAch.achados) {
        if (ach.comercioId === sessao.usuarioId) {
          ach.comercioNome = comercioAtualizadoObj.nome;
          ach.comercioWhatsapp = comercioAtualizadoObj.whatsapp;
          ach.comercioBairro = comercioAtualizadoObj.bairro;
          ach.comercioCategoria = comercioAtualizadoObj.categoria;
          ach.comercioFoto = fotoComercioFinal || undefined;
        }
      }
    }
    saveDb(dbCache);

    const usuarioAtualizado = montarContaSaldoComercio(
      comercioAtualizadoObj,
      comAuthLocal,
      rowSupaAtualizada || rowSupaById
    );
    usuarioAtualizado.nome = comercioAtualizadoObj.nome;
    usuarioAtualizado.whatsapp = comercioAtualizadoObj.whatsapp;
    if (emailFinal) usuarioAtualizado.email = emailFinal;
    usuarioAtualizado.horarioFuncionamento = comercioAtualizadoObj.horarioFuncionamento;
    usuarioAtualizado.foto = fotoComercioFinal || undefined;

    const [comerciosPortalLista, pedidosTodosPlanos] = await Promise.all([
      supabaseAtivo()
        ? listarComerciosAprovadosSupabase()
        : Promise.resolve(dbCache.comercios),
      listarTodosPedidosPlanosSincronizados(),
    ]);
    const comerciosPortalComAtualizado = comerciosPortalLista.map((c) =>
      c.id === comercioAtualizadoObj.id
        ? {
            ...c,
            nome: comercioAtualizadoObj.nome,
            whatsapp: comercioAtualizadoObj.whatsapp,
            categoria: comercioAtualizadoObj.categoria,
            bairro: comercioAtualizadoObj.bairro,
            endereco: comercioAtualizadoObj.endereco,
            descricao: comercioAtualizadoObj.descricao,
            horarioFuncionamento: comercioAtualizadoObj.horarioFuncionamento,
            foto: fotoComercioFinal,
          }
        : c
    );
    const planosConfirmados = obterMapaPlanosConfirmadosComercios(
      comerciosPortalComAtualizado,
      pedidosTodosPlanos
    );
    const cuponsAtivos = obterCuponsAtivosPublico(
      comerciosPortalComAtualizado,
      planosConfirmados
    );
    const cupomDoDia = obterCupomDoDiaDestaque(cuponsAtivos);
    const achadosAtivos = obterAchadosAtivosPublico(
      comerciosPortalComAtualizado,
      planosConfirmados
    );
    const topEmpresasSemana = obterTopEmpresasSemana(
      comerciosPortalComAtualizado,
      planosConfirmados
    );

    return res.json({
      tipo: usuarioAtualizado.tipo,
      usuario: usuarioAtualizado,
      comercio: comercioAtualizadoObj,
      comercios: comerciosPortalComAtualizado,
      publicacoes: dbCache.publicacoes.map(sanitizarPublicacaoParaPortal),
      cupons: cuponsAtivos,
      cupomDoDia,
      achados: achadosAtivos,
      topEmpresasSemana,
      topGanhadores: await obterTopGanhadoresComSupabase(),
      mensagem: 'Perfil atualizado com sucesso',
    });
  };

  app.put('/api/usuarios/perfil', atualizarPerfilUsuarioHandler);
  app.post('/api/usuarios/perfil', atualizarPerfilUsuarioHandler);

  app.get('/api/indicacoes/validar', async (req, res) => {
    const codigoBruto = String(req.query.codigo || '').trim().toUpperCase();
    if (!codigoBruto || !/^[A-Z0-9_-]{4,30}$/.test(codigoBruto)) {
      return res.status(404).json({
        valido: false,
        erro: 'Código não encontrado',
      });
    }
    const check = await validarCodigosIndicacaoERep({ codigoIndicadorRaw: codigoBruto });
    if (!check.ok || !check.codigoIndicador) {
      return res.status(404).json({
        valido: false,
        erro: 'Código não encontrado',
      });
    }
    return res.json({
      valido: true,
      codigo: check.codigoIndicador.toUpperCase(),
    });
  });

  app.post('/api/monetizadores/cadastrar', async (req, res) => {
    const {
      nome,
      login,
      whatsapp,
      email,
      cidade,
      senha,
      foto,
      codigoIndicador,
      indicadoPor,
      representanteCodigo,
    } = req.body ?? {};
    const nomeLimpo = String(nome || '').trim().slice(0, 100);
    const loginLimpo = String(login || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .slice(0, 40);
    const whatsappLimpo = String(whatsapp || '').trim().slice(0, 30);
    const emailLimpo = String(email || '').trim().toLowerCase().slice(0, 120);
    const cidadeLimpa = String(cidade || 'Indaiatuba').trim().slice(0, 80) || 'Indaiatuba';
    const senhaStr = String(senha || '');

    if (
      !nomeLimpo ||
      loginLimpo.length < 3 ||
      normalizarDigitsWhatsapp(whatsappLimpo).length < 8 ||
      !emailLimpo ||
      !emailLimpo.includes('@') ||
      !cidadeLimpa ||
      senhaStr.length < 4
    ) {
      return res.status(400).json({
        erro: 'Preencha nome, login (mínimo 3 letras), WhatsApp com DDD, e-mail válido, cidade e senha (mínimo 4 caracteres).',
      });
    }

    const validacaoFoto = validarUrlFotoPerfil(foto);
    if (!validacaoFoto.valida) {
      return res.status(400).json({
        erro: 'Formato de foto de perfil inválido. Escolha outra imagem da galeria (PNG, JPG ou WEBP).',
      });
    }

    const hoje = dataHojeIndaiatuba();
    const lista = obterListaMonetizadores();
    const listaCom = obterListaComerciosAuth();
    const whatsDigitsNovo = normalizarDigitsWhatsapp(whatsappLimpo);
    const ult10Novo = whatsDigitsNovo.slice(-10);

    const bateLoginEmailWhats = (u: {
      login?: string | null;
      email?: string | null;
      whatsapp?: string | null;
    }) => {
      const uLogin = String(u.login || '').trim().toLowerCase();
      const uEmail = String(u.email || '').trim().toLowerCase();
      const uWhats = normalizarDigitsWhatsapp(u.whatsapp);
      return (
        (loginLimpo && uLogin && uLogin === loginLimpo) ||
        (emailLimpo && uEmail && uEmail === emailLimpo) ||
        (whatsDigitsNovo.length >= 8 &&
          uWhats.length >= 8 &&
          (uWhats === whatsDigitsNovo ||
            (uWhats.length >= 10 && whatsDigitsNovo.length >= 10 && uWhats.slice(-10) === ult10Novo)))
      );
    };

    // Verifica se já existe conta de Comércio/Colunista (nunca vincula Comércio!)
    for (const cAuth of listaCom) {
      const com = dbCache.comercios.find((c) => c.id === cAuth.id);
      if (bateLoginEmailWhats({ login: cAuth.login, email: cAuth.email, whatsapp: com?.whatsapp })) {
        return res.status(409).json({
          erro: 'Este login, e-mail ou WhatsApp já pertence a uma conta de Comércio. Comércio permanece separado.',
        });
      }
    }

    const candidatosUsuarios = new Map<
      string,
      {
        id: string;
        tipo: 'Monetizador' | 'Comercio' | 'Colunista';
        nome: string;
        login?: string;
        email: string;
        whatsapp: string;
        senhaHash: string;
        codigoIndicacao?: string;
        indicadoPor?: string;
        representanteCodigo?: string;
        statusAprovacao?: 'pendente' | 'aprovado' | 'rejeitado';
        criadoEm: string;
        saldo: number;
        indicadosCount: number;
        indicacaoBonificada: boolean;
        missoesConcluidasHoje: string[];
        foto?: string;
        rowSupa?: UsuarioSupabaseRow;
        localMon?: MonetizadorArmazenado;
      }
    >();

    for (const m of lista) {
      if (bateLoginEmailWhats(m)) {
        candidatosUsuarios.set(m.id, {
          id: m.id,
          tipo: 'Monetizador',
          nome: m.nome,
          login: m.login,
          email: m.email,
          whatsapp: m.whatsapp,
          senhaHash: m.senhaHash,
          codigoIndicacao: m.codigoIndicacao,
          indicadoPor: m.indicadoPor,
          representanteCodigo: m.representanteCodigo,
          statusAprovacao: m.statusAprovacao,
          criadoEm: m.criadoEm,
          saldo: m.saldo || 0,
          indicadosCount: m.indicadosCount || 0,
          indicacaoBonificada: Boolean(m.indicacaoBonificada),
          missoesConcluidasHoje: m.missoesConcluidasHoje || [],
          foto: m.foto,
          localMon: m,
        });
      }
    }

    if (supabaseAtivo()) {
      const usuariosSupa = await listarUsuariosSupabase();
      if (Array.isArray(usuariosSupa)) {
        for (const u of usuariosSupa) {
          if (!bateLoginEmailWhats(u)) continue;
          if (u.tipo !== 'Monetizador') {
            return res.status(409).json({
              erro: 'Este login, e-mail ou WhatsApp já pertence a uma conta de Comércio. Comércio permanece separado.',
            });
          }
          const localMon = lista.find((m) => m.id === u.id);
          candidatosUsuarios.set(u.id, {
            id: u.id,
            tipo: 'Monetizador',
            nome: u.nome,
            login: u.login || undefined,
            email: u.email,
            whatsapp: u.whatsapp,
            senhaHash: u.senha,
            codigoIndicacao: u.codigo_indicacao || localMon?.codigoIndicacao,
            indicadoPor: u.indicado_por || localMon?.indicadoPor || undefined,
            representanteCodigo: u.representante_codigo || localMon?.representanteCodigo || undefined,
            statusAprovacao: u.status_aprovacao || localMon?.statusAprovacao || 'pendente',
            criadoEm: u.data_cadastro || localMon?.criadoEm || new Date().toISOString(),
            saldo: Number(u.saldo || 0),
            indicadosCount: Number(u.indicados_count || 0),
            indicacaoBonificada: Boolean(u.indicacao_bonificada),
            missoesConcluidasHoje: Array.isArray(u.missoes_concluidas_hoje)
              ? u.missoes_concluidas_hoje
              : [],
            foto: u.foto || localMon?.foto || undefined,
            rowSupa: u,
            localMon,
          });
        }
      }
    }

    if (candidatosUsuarios.size > 1) {
      return res.status(409).json({
        erro: 'Os dados informados (login, e-mail ou WhatsApp) pertencem a contas diferentes. Verifique seus dados.',
      });
    }

    if (candidatosUsuarios.size === 1) {
      const existente = Array.from(candidatosUsuarios.values())[0];
      let repsRows: RepresentanteSupabaseRow[] = [];
      if (supabaseAtivo()) {
        const resReps = await listarRepresentantesSupabaseResultado();
        if (Array.isArray(resReps.rows)) {
          repsRows = resReps.rows;
        }
      }
      const repExistente =
        encontrarRepDoUsuario(existente, repsRows) ||
        encontrarRepDoUsuario(existente, obterRepresentantesLocal());

      if (!repExistente || !ehContaSombraRepresentante(existente, repExistente)) {
        return res.status(409).json({
          erro: 'Você já é Monetizador. Use a aba Já tenho conta para entrar.',
        });
      }

      // Conta existente é somente Representante -> vincula papel de Monetizador como Pendente
      const senhaRep =
        'senha' in repExistente && repExistente.senha ? String(repExistente.senha) : '';
      const senhaConfere =
        (existente.senhaHash && verificarSenha(senhaStr, existente.senhaHash)) ||
        (senhaRep &&
          (senhaRep.includes(':')
            ? verificarSenha(senhaStr, senhaRep)
            : senhaRep === senhaStr));
      if (!senhaConfere) {
        return res.status(401).json({
          erro: 'Este login já está cadastrado como Representante. Informe a mesma senha da sua conta de Representante para vincular o papel de Monetizador.',
        });
      }

      const codMonVincExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
        usuarioId: existente.id,
        login: existente.login || loginLimpo,
        email: existente.email || emailLimpo,
        whatsapp: existente.whatsapp || whatsappLimpo,
      });
      const usadosMonVinc = codMonVincExistente
        ? new Set<string>()
        : await coletarCodigosIndicacaoUsadosAsync();
      const codRepStr =
        'codigo_indicacao' in repExistente
          ? String(repExistente.codigo_indicacao || '')
          : String((repExistente as RepresentantePerfil).codigoIndicacao || '');
      const codigoIndicacaoFinal =
        codMonVincExistente ||
        (ehCodigoIndValido(existente.codigoIndicacao)
          ? resolverCodigoIndicacaoCanonico(existente.codigoIndicacao)
          : ehCodigoIndValido(codRepStr)
            ? resolverCodigoIndicacaoCanonico(codRepStr)
            : gerarCodigoIndicacaoUnico(existente.nome || nomeLimpo, usadosMonVinc, 'M'));

      const codigosResVinc = await validarCodigosIndicacaoERep({
        codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
        representanteCodigoRaw: representanteCodigo,
        autoCodigoProibido: codigoIndicacaoFinal,
      });
      if (!codigosResVinc.ok) {
        return res.status(400).json({
          erro: codigosResVinc.erro,
          campo: codigosResVinc.campo,
        });
      }

      const agoraIsoVinc = new Date().toISOString();
      const fotoLimpaVinc = validacaoFoto.valor || existente.foto || undefined;
      const indicadoPorFinalVinc = existente.indicadoPor || codigosResVinc.codigoIndicador;
      const repCodigoFinalVinc =
        existente.representanteCodigo || codigosResVinc.representanteCodigo;

      if (supabaseAtivo()) {
        const resUpd = await atualizarUsuarioSupabaseResultado(existente.id, {
          cidade: cidadeLimpa || 'Indaiatuba',
          foto: fotoLimpaVinc || null,
          codigo_indicacao: codigoIndicacaoFinal,
          status_aprovacao: 'pendente',
          ...(!existente.indicadoPor && indicadoPorFinalVinc
            ? { indicado_por: indicadoPorFinalVinc }
            : {}),
          ...(!existente.representanteCodigo && repCodigoFinalVinc
            ? { representante_codigo: repCodigoFinalVinc }
            : {}),
        });
        if (!resUpd.ok) {
          return res.status(502).json({
            erro: resUpd.erro || 'Não foi possível vincular o papel de Monetizador no Supabase.',
          });
        }
      }

      obterMapaPapeisMonetizador()[existente.id] = {
        solicitado: true,
        criadoEm: agoraIsoVinc,
      };
      obterMapaCodigosIndicacaoCache()[`usr:${existente.id}`] = codigoIndicacaoFinal;
      if (repExistente.id) {
        obterMapaCodigosIndicacaoCache()[`rep:${String(repExistente.id)}`] = codigoIndicacaoFinal;
      }

      const monAtualizado: MonetizadorArmazenado = existente.localMon || {
        id: existente.id,
        tipo: 'Monetizador',
        nome: existente.nome,
        login: existente.login,
        whatsapp: existente.whatsapp,
        email: existente.email,
        cidade: cidadeLimpa,
        foto: fotoLimpaVinc,
        codigoIndicacao: codigoIndicacaoFinal,
        indicadoPor: indicadoPorFinalVinc,
        representanteCodigo: repCodigoFinalVinc,
        indicacaoBonificada: existente.indicacaoBonificada,
        saldo: existente.saldo,
        saldoPendente: 0,
        pontosMes: 0,
        indicadosCount: existente.indicadosCount,
        missoesConcluidasHoje: existente.missoesConcluidasHoje,
        dataMissoes: hoje,
        extrato: [],
        statusAprovacao: 'pendente',
        criadoEm: existente.criadoEm,
        senhaHash: existente.senhaHash,
      };
      monAtualizado.codigoIndicacao = codigoIndicacaoFinal;
      monAtualizado.statusAprovacao = 'pendente';
      monAtualizado.cidade = cidadeLimpa || monAtualizado.cidade;
      if (fotoLimpaVinc) monAtualizado.foto = fotoLimpaVinc;
      if (!monAtualizado.indicadoPor && indicadoPorFinalVinc) {
        monAtualizado.indicadoPor = indicadoPorFinalVinc;
      }
      if (!monAtualizado.representanteCodigo && repCodigoFinalVinc) {
        monAtualizado.representanteCodigo = repCodigoFinalVinc;
      }
      if (!existente.localMon) {
        lista.unshift(monAtualizado);
      }

      addTempoReal(`${monAtualizado.nome} solicitou também o papel de Monetizador no Portal`);
      saveDb(dbCache);

      const tokenUsuario = criarTokenUsuario(monAtualizado.id, 'Monetizador');
      emitirCookieSessao(req, res, monAtualizado.id, 'Monetizador');

      return res.status(201).json({
        monetizador: sanitizarMonetizador(monAtualizado),
        tokenUsuario,
        topGanhadores: await obterTopGanhadoresComSupabase(),
        vinculadoPapel: true,
        mensagem:
          'Papel de Monetizador vinculado à sua conta de Representante! Seu cadastro como Monetizador entrou como pendente para aprovação do ADM.',
      });
    }

    const dupLocal = buscarDuplicidadeLocal({
      email: emailLimpo,
      whatsapp: whatsappLimpo,
      login: loginLimpo,
    });
    if (dupLocal) {
      return res.status(409).json({ erro: dupLocal });
    }

    const dupSupa = await buscarDuplicidadeUsuarioSupabase({
      email: emailLimpo,
      whatsapp: whatsappLimpo,
      login: loginLimpo,
    });
    if (dupSupa) {
      return res.status(409).json({ erro: dupSupa.erro });
    }

    const codMonNovoExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
      login: loginLimpo,
      email: emailLimpo,
      whatsapp: whatsappLimpo,
    });
    const usadosMon = codMonNovoExistente
      ? new Set<string>()
      : await coletarCodigosIndicacaoUsadosAsync();
    const codigoIndicacao =
      codMonNovoExistente || gerarCodigoIndicacaoUnico(nomeLimpo, usadosMon, 'X');

    const codigosRes = await validarCodigosIndicacaoERep({
      codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
      representanteCodigoRaw: representanteCodigo,
      autoCodigoProibido: codigoIndicacao,
    });
    if (!codigosRes.ok) {
      return res.status(400).json({
        erro: codigosRes.erro,
        campo: codigosRes.campo,
      });
    }
    const codigoIndicadorFinal = codigosRes.codigoIndicador;
    const indicadorIdFinal = codigosRes.indicadorId;
    const repCodigoFinal = codigosRes.representanteCodigo;

    const senhaHash = hashSenha(senhaStr);
    const fotoLimpa = validacaoFoto.valor || undefined;
    const novo: MonetizadorArmazenado = {
      id: `mon-${Date.now()}`,
      tipo: 'Monetizador',
      nome: nomeLimpo,
      login: loginLimpo,
      whatsapp: whatsappLimpo,
      email: emailLimpo,
      cidade: cidadeLimpa,
      foto: fotoLimpa,
      codigoIndicacao,
      indicadoPor: codigoIndicadorFinal,
      representanteCodigo: repCodigoFinal,
      indicacaoBonificada: false,
      saldo: 0,
      saldoPendente: 0,
      pontosMes: 0,
      indicadosCount: 0,
      missoesConcluidasHoje: [],
      dataMissoes: hoje,
      extrato: [],
      statusAprovacao: 'pendente',
      criadoEm: new Date().toISOString(),
      senhaHash,
    };

    const resSupa = await salvarUsuarioSupabase({
      id: novo.id,
      nome: novo.nome,
      login: novo.login,
      whatsapp: novo.whatsapp,
      email: novo.email,
      senha: novo.senhaHash,
      codigo_indicacao: novo.codigoIndicacao,
      indicado_por: novo.indicadoPor || null,
      representante_codigo: novo.representanteCodigo || null,
      saldo: novo.saldo,
      tipo: 'Monetizador',
      cidade: novo.cidade,
      foto: fotoLimpa || null,
      status_aprovacao: 'pendente',
      indicados_count: 0,
      indicacao_bonificada: false,
      missoes_concluidas_hoje: [],
      data_missoes: novo.dataMissoes,
      data_cadastro: novo.criadoEm,
    });

    if (!resSupa.ok) {
      return res.status(502).json({
        erro: resSupa.erro || 'Não foi possível salvar seu cadastro no Supabase.',
      });
    }

    lista.unshift(novo);
    obterMapaPapeisMonetizador()[novo.id] = {
      solicitado: true,
      criadoEm: novo.criadoEm,
    };
    addTempoReal(`${novo.nome} se cadastrou como Monetizador no Portal`);
    saveDb(dbCache);

    if (indicadorIdFinal && codigoIndicadorFinal) {
      novo.indicacaoBonificada = true;
      await atualizarUsuarioSupabase(novo.id, { indicacao_bonificada: true });
      await registrarIndicacaoSupabase({
        id: `ind-${Date.now()}`,
        indicador_id: indicadorIdFinal,
        indicador_codigo: codigoIndicadorFinal,
        indicado_id: novo.id,
        indicado_nome: novo.nome,
        indicado_email: novo.email,
        bonus_valor: 200,
        bonificada: true,
        criado_em: novo.criadoEm,
      });

      const padrinhoLocal =
        lista.find((m) => m.id === indicadorIdFinal) ||
        listaCom.find((c) => c.id === indicadorIdFinal);
      if (padrinhoLocal) {
        padrinhoLocal.indicadosCount = (padrinhoLocal.indicadosCount || 0) + 1;
        adicionarMovimentoExtrato(padrinhoLocal, {
          chaveUnica: `indicacao:amigo:${novo.id}`,
          origem: 'Indicação',
          descricao: `Indicação: ${novo.nome} (cadastrado)`,
          valor: 0,
          pontos: 200,
          unidade: 'pontos',
          status: 'liberado',
          data: novo.criadoEm,
        });
        await atualizarUsuarioSupabase(padrinhoLocal.id, {
          indicados_count: padrinhoLocal.indicadosCount,
        });
      } else {
        const rowPadrinho = await buscarUsuarioPorIdSupabase(indicadorIdFinal);
        if (rowPadrinho) {
          await atualizarUsuarioSupabase(indicadorIdFinal, {
            indicados_count: Number(rowPadrinho.indicados_count || 0) + 1,
          });
        }
      }
      saveDb(dbCache);
      invalidarCacheReconciliacaoPontos();
    }

    const tokenUsuario = criarTokenUsuario(novo.id, 'Monetizador');
    emitirCookieSessao(req, res, novo.id, 'Monetizador');

    return res.status(201).json({
      monetizador: sanitizarMonetizador(novo),
      tokenUsuario,
      topGanhadores: await obterTopGanhadoresComSupabase(),
    });
  });

  app.get('/api/monetizadores/:id', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const authHeader = req.headers.authorization || '';
    const tokenBruto = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const ehAdm = Boolean(tokenBruto && verificarTokenAdm(tokenBruto));
    if (!ehAdm && (!sessao || sessao.usuarioId !== req.params.id)) {
      return res.status(401).json({ erro: 'Faça login para visualizar seus dados.' });
    }

    const hoje = dataHojeIndaiatuba();
    const rowSupa = await buscarUsuarioPorIdSupabase(req.params.id);
    if (rowSupa) {
      if (rowSupa.tipo === 'Monetizador') {
        const monId = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
        await reconciliarPontosUsuarioAsync(monId);
        return res.json({
          monetizador: sanitizarMonetizador(monId),
          topGanhadores: await obterTopGanhadoresComSupabase(),
        });
      }
      const comSupa = converterRowParaComercio(rowSupa);
      const authComSupa = obterListaComerciosAuth().find((u) => u.id === comSupa.id);
      if (authComSupa) {
        await reconciliarPontosUsuarioAsync(authComSupa);
      }
      return res.json({
        contaSaldo: montarContaSaldoComercio(comSupa, authComSupa, rowSupa),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    const lista = obterListaMonetizadores();
    const achado = lista.find((m) => m.id === req.params.id);
    if (achado) {
      return res.json({
        monetizador: sanitizarMonetizador(achado),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    const comLocal = dbCache.comercios.find((c) => c.id === req.params.id);
    const authComLocal = obterListaComerciosAuth().find((u) => u.id === req.params.id);
    if (comLocal && authComLocal) {
      return res.json({
        contaSaldo: montarContaSaldoComercio(comLocal, authComLocal),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    return res.status(404).json({ erro: 'Conta não encontrada.' });
  });

  app.post('/api/monetizadores/:id/missao', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    const authHeader = req.headers.authorization || '';
    const tokenBruto = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const ehAdm = Boolean(tokenBruto && verificarTokenAdm(tokenBruto));
    if (!ehAdm && (!sessao || sessao.usuarioId !== req.params.id)) {
      return res.status(401).json({ erro: 'Usuário sem cadastro ou não autenticado não pontua.' });
    }

    const { missaoId } = req.body ?? {};
    const pontosPorMissao: Record<string, number> = {
      postar: 50,
      comentar: 10,
    };

    const pontos = pontosPorMissao[String(missaoId || '')];
    if (!pontos) {
      return res.status(400).json({ erro: 'Missão inválida.' });
    }

    const hoje = dataHojeIndaiatuba();
    const lista = obterListaMonetizadores();
    const listaComAuth = obterListaComerciosAuth();
    let achadoMon = lista.find((m) => m.id === req.params.id);
    let achadoCom = listaComAuth.find((c) => c.id === req.params.id);
    let comDados = dbCache.comercios.find((c) => c.id === req.params.id);
    let rowSupaCache: UsuarioSupabaseRow | null = null;

    if (!achadoMon && !achadoCom) {
      const rowSupa = await buscarUsuarioPorIdSupabase(req.params.id);
      if (rowSupa) {
        rowSupaCache = rowSupa;
        if (rowSupa.tipo === 'Monetizador') {
          achadoMon = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
        } else {
          comDados = comDados || converterRowParaComercio(rowSupa);
          achadoCom = {
            id: rowSupa.id,
            tipo: rowSupa.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
            login: rowSupa.login || undefined,
            email: rowSupa.email,
            senhaHash: rowSupa.senha,
            foto: rowSupa.foto || undefined,
            codigoIndicacao: rowSupa.codigo_indicacao,
            indicadoPor: rowSupa.indicado_por || undefined,
            indicacaoBonificada: Boolean(rowSupa.indicacao_bonificada),
            indicadosCount: Number(rowSupa.indicados_count || 0),
            saldo: Number(rowSupa.saldo || 0),
            saldoPendente: 0,
            pontosMes: 0,
            missoesConcluidasHoje: [],
            dataMissoes: hoje,
            extrato: [],
          };
          listaComAuth.unshift(achadoCom);
        }
      }
    }

    const alvo = achadoMon || achadoCom;
    if (!alvo) {
      return res.status(404).json({ erro: 'Usuário cadastrado não encontrado.' });
    }

    if (alvo.dataMissoes !== hoje) {
      alvo.dataMissoes = hoje;
      alvo.missoesConcluidasHoje = [];
    }
    if (!Array.isArray(alvo.missoesConcluidasHoje)) {
      alvo.missoesConcluidasHoje = [];
    }

    const chaveMissao = String(missaoId);
    const jaEstavaConcluida = alvo.missoesConcluidasHoje.includes(chaveMissao);
    const bloqueadoMissaoComentario =
      chaveMissao === 'comentar' && estaBloqueadoMissaoComentarioHoje(alvo.id);
    let pontosAdicionados = 0;

    if (!jaEstavaConcluida && !bloqueadoMissaoComentario) {
      alvo.missoesConcluidasHoje.push(chaveMissao);
      pontosAdicionados = pontos;
      adicionarMovimentoExtrato(alvo, {
        chaveUnica: `missao:${chaveMissao}:${hoje}`,
        origem: 'Views',
        descricao: chaveMissao === 'postar' ? 'Publicou hoje' : 'Comentou hoje',
        valor: 0,
        pontos,
        unidade: 'pontos',
        status: 'liberado',
      });
    }

    // Indicação só pontua 200 pontos uma única vez quando o amigo indicado publicar pela primeira vez
    let bonificouIndicacaoAgora = false;
    if (chaveMissao === 'postar' && alvo.indicadoPor && !alvo.indicacaoBonificada) {
      const nomeAlvo = achadoMon ? achadoMon.nome : comDados?.nome || 'Usuário';
      let padrinho: MonetizadorArmazenado | ComercioAuthArmazenado | undefined =
        lista.find((m) => m.codigoIndicacao === alvo.indicadoPor) ||
        listaComAuth.find((c) => c.codigoIndicacao === alvo.indicadoPor);

      if (!padrinho && supabaseAtivo()) {
        const rowPadrinho = await buscarUsuarioPorCodigoIndicacaoSupabase(alvo.indicadoPor);
        if (rowPadrinho) {
          if (rowPadrinho.tipo === 'Monetizador') {
            padrinho = hidratarMonetizadorLocal(converterRowParaMonetizador(rowPadrinho, hoje));
          } else {
            const comPadrinho: ComercioAuthArmazenado = {
              id: rowPadrinho.id,
              tipo: rowPadrinho.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
              login: rowPadrinho.login || undefined,
              email: rowPadrinho.email,
              senhaHash: rowPadrinho.senha,
              foto: rowPadrinho.foto || undefined,
              codigoIndicacao: rowPadrinho.codigo_indicacao,
              indicadoPor: rowPadrinho.indicado_por || undefined,
              indicacaoBonificada: Boolean(rowPadrinho.indicacao_bonificada),
              indicadosCount: Number(rowPadrinho.indicados_count || 0),
              saldo: Number(rowPadrinho.saldo || 0),
              saldoPendente: 0,
              pontosMes: 0,
              missoesConcluidasHoje: [],
              dataMissoes: hoje,
              extrato: [],
            };
            listaComAuth.unshift(comPadrinho);
            padrinho = comPadrinho;
          }
        }
      }

      if (padrinho) {
        padrinho.pontosMes = Math.max(0, Math.floor(Number(padrinho.pontosMes || 0))) + 200;
        padrinho.indicadosCount = (padrinho.indicadosCount || 0) + 1;
        adicionarMovimentoExtrato(padrinho, {
          chaveUnica: `indicacao:amigo:${alvo.id}`,
          origem: 'Indicação',
          descricao: `Amigo indicado (${nomeAlvo}) publicou`,
          valor: 0,
          pontos: 200,
          unidade: 'pontos',
          status: 'liberado',
        });
        await atualizarUsuarioSupabase(padrinho.id, {
          indicados_count: padrinho.indicadosCount,
        });
      }
      alvo.indicacaoBonificada = true;
      bonificouIndicacaoAgora = true;
    }

    if (!jaEstavaConcluida || bonificouIndicacaoAgora) {
      saveDb(dbCache);
      await atualizarUsuarioSupabase(alvo.id, {
        missoes_concluidas_hoje: alvo.missoesConcluidasHoje,
        data_missoes: alvo.dataMissoes,
        indicacao_bonificada: Boolean(alvo.indicacaoBonificada),
      });
      if (bonificouIndicacaoAgora) {
        await marcarIndicacaoBonificadaSupabase(alvo.id);
      }
    }

    invalidarCacheReconciliacaoPontos();
    await reconciliarPontosUsuarioAsync(alvo);

    if (achadoMon) {
      return res.json({
        jaConcluidaHoje: jaEstavaConcluida,
        pontosAdicionados,
        monetizador: sanitizarMonetizador(achadoMon),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    return res.json({
      jaConcluidaHoje: jaEstavaConcluida,
      pontosAdicionados,
      contaSaldo: montarContaSaldoComercio(comDados!, achadoCom!, rowSupaCache),
      topGanhadores: await obterTopGanhadoresComSupabase(),
    });
  });

  app.post('/api/monetizadores/:id/sacar-pix', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao || sessao.usuarioId !== req.params.id) {
      return res.status(401).json({ erro: 'Faça login na sua conta para solicitar saque via Pix.' });
    }

    const { chavePix, valor } = req.body ?? {};
    const chaveLimpa = typeof chavePix === 'string' ? chavePix.trim().slice(0, 140) : '';
    const valorNum = Number(Number(valor).toFixed(2));

    if (!chaveLimpa || chaveLimpa.length < 5) {
      return res.status(400).json({ erro: 'Informe uma Chave Pix válida (CPF, celular, e-mail ou aleatória).' });
    }
    if (!Number.isFinite(valorNum) || valorNum < SAQUE_MINIMO_PIX) {
      return res.status(400).json({
        erro: `O saque mínimo via Pix é de R$ ${SAQUE_MINIMO_PIX.toFixed(2).replace('.', ',')}.`,
      });
    }

    const lista = obterListaMonetizadores();
    let achado = lista.find((m) => m.id === req.params.id);
    const hoje = dataHojeIndaiatuba();
    let comAuth = obterListaComerciosAuth().find((u) => u.id === req.params.id);
    let comDados = dbCache.comercios.find((c) => c.id === req.params.id);
    let rowSupaCache: UsuarioSupabaseRow | null = null;

    if (!achado && !comAuth) {
      const rowSupa = await buscarUsuarioPorIdSupabase(req.params.id);
      if (rowSupa && rowSupa.tipo === 'Monetizador') {
        achado = hidratarMonetizadorLocal(converterRowParaMonetizador(rowSupa, hoje));
        lista.unshift(achado);
      } else if (rowSupa && rowSupa.tipo === 'Comercio') {
        rowSupaCache = rowSupa;
        comDados = comDados || converterRowParaComercio(rowSupa);
        comAuth = {
          id: rowSupa.id,
          email: rowSupa.email,
          senhaHash: rowSupa.senha,
          codigoIndicacao: rowSupa.codigo_indicacao,
          saldo: Number(rowSupa.saldo || 0),
          saldoPendente: 0,
          extrato: [],
        };
        obterListaComerciosAuth().unshift(comAuth);
      }
    }

    if (!achado && !(comAuth && comDados)) {
      return res.status(404).json({ erro: 'Conta não encontrada.' });
    }

    const alvo = achado || comAuth!;
    const nomeTitular = achado ? achado.nome : comDados!.nome;
    const saldoLiberadoAtual = Number(alvo.saldo || 0);
    if (valorNum > saldoLiberadoAtual) {
      return res.status(400).json({ erro: 'Valor solicitado excede seu Saldo Liberado atual.' });
    }

    alvo.saldo = Number((saldoLiberadoAtual - valorNum).toFixed(2));
    alvo.saldoPendente = Number(((alvo.saldoPendente || 0) + valorNum).toFixed(2));

    const agoraIso = new Date().toISOString();
    const novoSaque: PedidoSaquePix = {
      id: `pix-${Date.now()}`,
      monetizadorId: alvo.id,
      monetizadorNome: nomeTitular,
      chavePix: chaveLimpa,
      valor: valorNum,
      status: 'pendente',
      criadoEm: agoraIso,
    };
    const saques = obterListaSaquesPix();
    saques.unshift(novoSaque);

    adicionarMovimentoExtrato(alvo, {
      origem: 'Views',
      descricao: `Saque via Pix solicitado (${chaveLimpa})`,
      valor: -valorNum,
      status: 'pendente',
      data: agoraIso,
    });

    const pagamentos = obterListaPagamentos();
    pagamentos.unshift({
      id: novoSaque.id,
      monetizadorId: alvo.id,
      monetizadorNome: nomeTitular,
      tipo: 'pagamento',
      valor: valorNum,
      observacao: `Saque Pix: ${chaveLimpa}`.slice(0, 120),
      status: 'pendente',
      criadoEm: agoraIso,
    });

    addTempoReal(`${nomeTitular} solicitou saque via Pix no Portal`);
    saveDb(dbCache);
    await atualizarUsuarioSupabase(alvo.id, { saldo: alvo.saldo });

    if (achado) {
      return res.status(201).json({
        saque: novoSaque,
        monetizador: sanitizarMonetizador(achado),
        topGanhadores: await obterTopGanhadoresComSupabase(),
      });
    }

    return res.status(201).json({
      saque: novoSaque,
      contaSaldo: montarContaSaldoComercio(comDados!, comAuth!, rowSupaCache),
      topGanhadores: await obterTopGanhadoresComSupabase(),
    });
  });

  const ADM_HASH_SHA256 =
    '828f430cb5a13106385eb104c1d3a7cc3d3b753a2dae6ceb3407b83529edc65b';
  const ADM_SESSION_SECRET =
    process.env.ADM_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

  const verificarCodigoAdm = (codigoInformado: string): boolean => {
    const limpo = codigoInformado.trim().toUpperCase();
    if (!limpo) return false;
    if (
      process.env.ADM_CODIGO &&
      limpo === process.env.ADM_CODIGO.trim().toUpperCase()
    ) {
      return true;
    }
    const digestA = crypto.createHash('sha256').update(limpo).digest();
    const digestB = Buffer.from(ADM_HASH_SHA256, 'hex');
    return digestA.length === digestB.length && crypto.timingSafeEqual(digestA, digestB);
  };

  const criarTokenAdm = (): string => {
    const payload = Buffer.from(
      JSON.stringify({
        role: 'adm',
        exp: Date.now() + 12 * 60 * 60 * 1000,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', ADM_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  };

  const verificarTokenAdm = (token: string): boolean => {
    const partes = token.split('.');
    if (partes.length !== 2) return false;
    const [payload, sig] = partes;
    if (!payload || !sig) return false;
    const esperado = crypto
      .createHmac('sha256', ADM_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const bufA = Buffer.from(sig);
    const bufB = Buffer.from(esperado);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return false;
    }
    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        role?: string;
        exp?: number;
      };
      return decoded.role === 'adm' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
    } catch {
      return false;
    }
  };

  function ehRequisicaoAdm(req: express.Request): boolean {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    return Boolean(token && verificarTokenAdm(token));
  }

  const exigirAdmin: express.RequestHandler = (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !verificarTokenAdm(token)) {
      return res.status(401).json({ erro: 'Sessão ADM inválida ou expirada.' });
    }
    next();
  };

  const obterListaPedidosPlanos = (): PedidoPlano[] => {
    const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
    if (!Array.isArray(reg.pedidosPlanos)) {
      reg.pedidosPlanos = [];
    }
    return reg.pedidosPlanos.map((p) => {
      const planoTipo = p.planoTipo || identificarPlanoTipo(p.plano);
      const statusNorm = normalizarStatusPedidoPlano(p.status);
      const ativadoEmFinal =
        p.ativadoEm || (statusNorm === 'ativo' ? p.atualizadoEm || p.criadoEm : undefined);
      const vencimentoEmFinal =
        p.vencimentoEm ||
        calcularVencimentoPlanoIso(ativadoEmFinal || p.criadoEm, planoTipo);
      return {
        ...p,
        planoTipo,
        status: statusNorm,
        pago: Boolean(p.pago) || statusNorm === 'ativo',
        ...(ativadoEmFinal ? { ativadoEm: ativadoEmFinal } : {}),
        ...(vencimentoEmFinal ? { vencimentoEm: vencimentoEmFinal } : {}),
      };
    });
  };

  const obterListaPagamentos = (): PagamentoMonetizador[] => {
    const reg = dbCache as unknown as { pagamentosMonetizadores?: PagamentoMonetizador[] };
    if (!Array.isArray(reg.pagamentosMonetizadores)) {
      reg.pagamentosMonetizadores = [];
    }
    return reg.pagamentosMonetizadores;
  };

  const montarResumoAdm = async () => {
    if (garantirDiaAtualSorteio()) {
      saveDb(dbCache);
    }

    await garantirCodigosIndicacaoExistentes();
    await reconciliarPlanosComerciosAprovados();
    await sincronizarCuponsEAchadosComSupabase();

    const mapaCodigosAdm = obterMapaCodigosIndicacaoCache();
    const comAuthAdmLista = obterListaComerciosAuth();
    let comerciosAdm: Comercio[] = dbCache.comercios.map((c) => {
      const cAuth = comAuthAdmLista.find((a) => a.id === c.id);
      return {
        ...c,
        codigoIndicacao:
          c.codigoIndicacao || cAuth?.codigoIndicacao || mapaCodigosAdm[`usr:${c.id}`],
        statusAprovacao: c.statusAprovacao || 'aprovado',
      };
    });
    let monetizadoresAdm: MonetizadorPerfil[] = obterListaMonetizadores().map((m) => ({
      ...sanitizarMonetizador(m),
      codigoIndicacao: m.codigoIndicacao || mapaCodigosAdm[`usr:${m.id}`] || '',
      statusAprovacao: m.statusAprovacao || 'aprovado',
    }));
    let indicacoesSupabase: Awaited<ReturnType<typeof listarIndicacoesSupabase>> = null;
    let usuariosSupaLista: UsuarioSupabaseRow[] = [];

    let usuariosSupaSincronizados = false;
    if (supabaseAtivo()) {
      const [usuariosSupa, comerciosAprovadosSupa] = await Promise.all([
        listarUsuariosSupabase(),
        listarComerciosAprovadosSupabase(),
      ]);
      if (Array.isArray(usuariosSupa)) {
        usuariosSupaSincronizados = true;
        usuariosSupaLista = usuariosSupa;
        const hoje = dataHojeIndaiatuba();
        const supaCom = usuariosSupa
          .filter((u) => u.tipo === 'Comercio' || u.tipo === 'Colunista')
          .map((u) => {
            const c = converterRowParaComercio(u);
            return { ...c, statusAprovacao: c.statusAprovacao || 'pendente' };
          });
        const supaMon = usuariosSupa
          .filter((u) => u.tipo === 'Monetizador')
          .map((u) => {
            const m = sanitizarMonetizador(converterRowParaMonetizador(u, hoje));
            return { ...m, statusAprovacao: m.statusAprovacao || 'pendente' };
          });

        const idsComSupa = new Set(supaCom.map((c) => c.id));
        const idsMonSupa = new Set(supaMon.map((m) => m.id));
        const locaisMon = obterListaMonetizadores();
        comerciosAdm = supaCom;
        monetizadoresAdm = supaMon.map((m) => {
          const local = locaisMon.find((lm) => lm.id === m.id);
          return local
            ? sanitizarMonetizador(hidratarMonetizadorLocal({ ...local, ...m, senhaHash: local.senhaHash }))
            : m;
        });

        // Podar do cache local usuários que já não existem no Supabase para não reaparecerem
        const regCache = dbCache as unknown as {
          monetizadores?: MonetizadorArmazenado[];
          comerciosUsuarios?: ComercioAuthArmazenado[];
        };
        dbCache.comercios = dbCache.comercios.filter((c) => idsComSupa.has(c.id));
        regCache.monetizadores = locaisMon.filter((m) => idsMonSupa.has(m.id));
        if (Array.isArray(regCache.comerciosUsuarios)) {
          regCache.comerciosUsuarios = regCache.comerciosUsuarios.filter((u) => idsComSupa.has(u.id));
        }
      }
      if (Array.isArray(comerciosAprovadosSupa) && comerciosAprovadosSupa.length > 0) {
        const mapaAdm = new Map<string, Comercio>();
        for (const c of comerciosAdm) {
          mapaAdm.set(c.id, c);
        }
        for (const cAprov of comerciosAprovadosSupa) {
          const existente = mapaAdm.get(cAprov.id);
          if (existente) {
            const maiorPlano = escolherMaiorPlano(existente.planoDestaque, cAprov.planoDestaque);
            mapaAdm.set(cAprov.id, {
              ...existente,
              ...cAprov,
              statusAprovacao: existente.statusAprovacao || cAprov.statusAprovacao || 'aprovado',
              ...(maiorPlano ? { planoDestaque: maiorPlano } : {}),
            });
          } else {
            mapaAdm.set(cAprov.id, cAprov);
          }
        }
        comerciosAdm = Array.from(mapaAdm.values());
      }
      indicacoesSupabase = await listarIndicacoesSupabase();
    }

    const contasComercioCredenciais: Array<{
      id: string;
      login?: string;
      email?: string;
      whatsapp?: string;
      nome?: string;
      temSenha: boolean;
    }> = [];
    const idsCredenciaisVistos = new Set<string>();
    for (const u of usuariosSupaLista) {
      if (u.tipo !== 'Comercio' && u.tipo !== 'Colunista') continue;
      idsCredenciaisVistos.add(u.id);
      contasComercioCredenciais.push({
        id: u.id,
        login: (u.login || '').trim() || undefined,
        email: (u.email || '').trim() || undefined,
        whatsapp: u.whatsapp || undefined,
        nome: u.nome || undefined,
        temSenha: Boolean(u.senha && u.senha.includes(':')),
      });
    }
    if (!usuariosSupaSincronizados) {
      for (const cAuth of obterListaComerciosAuth()) {
        if (idsCredenciaisVistos.has(cAuth.id)) continue;
        const comLocal = dbCache.comercios.find((c) => c.id === cAuth.id);
        contasComercioCredenciais.push({
          id: cAuth.id,
          login: (cAuth.login || '').trim() || undefined,
          email: (cAuth.email || '').trim() || undefined,
          whatsapp: comLocal?.whatsapp || undefined,
          nome: comLocal?.nome || undefined,
          temSenha: Boolean(cAuth.senhaHash && cAuth.senhaHash.includes(':')),
        });
      }
    }
    const buscarCredencialComercio = (params: {
      id?: string;
      comercioId?: string;
      usuarioId?: string;
      whatsapp?: string;
      nome?: string;
    }) => {
      const dig = normalizarDigitsWhatsapp(params.whatsapp || '');
      const nomeL = (params.nome || '').trim().toLowerCase();
      const match =
        contasComercioCredenciais.find(
          (c) =>
            (params.id && c.id === params.id) ||
            (params.comercioId && c.id === params.comercioId) ||
            (params.usuarioId && c.id === params.usuarioId)
        ) ||
        (dig.length >= 8
          ? contasComercioCredenciais.find((c) => normalizarDigitsWhatsapp(c.whatsapp) === dig)
          : undefined) ||
        (nomeL
          ? contasComercioCredenciais.find((c) => (c.nome || '').trim().toLowerCase() === nomeL)
          : undefined);
      if (!match || !match.temSenha) return { temLogin: false as const, loginCriado: undefined };
      const loginDisplay = match.login || match.email;
      return loginDisplay
        ? { temLogin: true as const, loginCriado: loginDisplay }
        : { temLogin: false as const, loginCriado: undefined };
    };

    const pedidosPlanosBase = await listarTodosPedidosPlanosSincronizados();
    const pedidosPlanosAdm: PedidoPlano[] = pedidosPlanosBase.map((ped) => {
      const cred = buscarCredencialComercio({
        comercioId: ped.comercioId,
        usuarioId: ped.usuarioId,
        whatsapp: ped.whatsapp,
        nome: ped.nomeComercio,
      });
      const digPed = normalizarDigitsWhatsapp(ped.whatsapp);
      const nomePedL = (ped.nomeComercio || '').trim().toLowerCase();
      const comMatchAdm = comerciosAdm.find(
        (c) =>
          (ped.comercioId && c.id === ped.comercioId) ||
          (ped.usuarioId && c.id === ped.usuarioId) ||
          (digPed.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digPed) ||
          (nomePedL && c.nome.trim().toLowerCase() === nomePedL)
      );
      const usrMatchAdm = usuariosSupaLista.find(
        (u) =>
          (ped.comercioId && u.id === ped.comercioId) ||
          (ped.usuarioId && u.id === ped.usuarioId) ||
          (digPed.length >= 8 && normalizarDigitsWhatsapp(u.whatsapp) === digPed)
      );
      return {
        ...ped,
        indicadoPor:
          ped.indicadoPor ||
          comMatchAdm?.indicadoPor ||
          (usrMatchAdm?.indicado_por ? String(usrMatchAdm.indicado_por).trim().toUpperCase() : undefined),
        representanteCodigo:
          ped.representanteCodigo ||
          comMatchAdm?.representanteCodigo ||
          (usrMatchAdm?.representante_codigo
            ? String(usrMatchAdm.representante_codigo).trim().toUpperCase()
            : undefined),
        temLogin: cred.temLogin,
        ...(cred.loginCriado ? { loginCriado: cred.loginCriado } : {}),
      };
    });

    comerciosAdm = comerciosAdm.map((com) => {
      const dig = normalizarDigitsWhatsapp(com.whatsapp);
      const nomeL = (com.nome || '').trim().toLowerCase();
      const pedidosMatch = pedidosPlanosAdm.filter(
        (p) =>
          p.comercioId === com.id ||
          p.usuarioId === com.id ||
          (dig.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === dig) ||
          (nomeL && p.nomeComercio.trim().toLowerCase() === nomeL)
      );
      let maiorPlano = com.planoDestaque;
      for (const p of pedidosMatch) {
        if (normalizarStatusPedidoPlano(p.status) === 'ativo') {
          const tipoP = ehTextoPlanoRubi(p.planoTipo) || ehTextoPlanoRubi(p.plano) ? 'rubi' : 'ouro';
          maiorPlano = escolherMaiorPlano(maiorPlano, tipoP);
        }
      }
      const cred = buscarCredencialComercio({
        id: com.id,
        whatsapp: com.whatsapp,
        nome: com.nome,
      });
      const codIndCom =
        com.codigoIndicacao ||
        comAuthAdmLista.find((a) => a.id === com.id)?.codigoIndicacao ||
        usuariosSupaLista.find((u) => u.id === com.id)?.codigo_indicacao ||
        mapaCodigosAdm[`usr:${com.id}`];
      return {
        ...com,
        ...(codIndCom ? { codigoIndicacao: String(codIndCom).trim().toUpperCase() } : {}),
        ...(maiorPlano ? { planoDestaque: maiorPlano } : {}),
        temLogin: cred.temLogin,
        ...(cred.loginCriado ? { loginCriado: cred.loginCriado } : {}),
      };
    });

    const dadosRecAdm = await obterDadosReconciliacaoSupabase();
    for (const m of obterListaMonetizadores()) {
      reconciliarPontosComDados(m, dadosRecAdm.publicacoes, dadosRecAdm.indicacoes);
    }
    for (const cAuth of obterListaComerciosAuth()) {
      reconciliarPontosComDados(cAuth, dadosRecAdm.publicacoes, dadosRecAdm.indicacoes);
    }

    const fundoMonetizacao = obterFundoMonetizacao();
    const rateioPontos: Array<{
      id: string;
      nome: string;
      tipo: 'Monetizador' | 'Comercio' | 'Colunista';
      pontosMes: number;
      percentual: number;
      valorEstimado: number;
      saldo: number;
    }> = [];
    const idsRateio = new Set<string>();
    for (const m of obterListaMonetizadores()) {
      if (!m?.id || idsRateio.has(m.id)) continue;
      idsRateio.add(m.id);
      const pts = Math.max(0, Math.floor(Number(m.pontosMes || 0)));
      rateioPontos.push({
        id: m.id,
        nome: m.nome,
        tipo: 'Monetizador',
        pontosMes: pts,
        percentual:
          fundoMonetizacao.totalPontosMes > 0
            ? Number(((pts / fundoMonetizacao.totalPontosMes) * 100).toFixed(2))
            : 0,
        valorEstimado: calcularSaldoEstimadoMes(pts, fundoMonetizacao),
        saldo: Number(m.saldo || 0),
      });
    }
    for (const cAuth of obterListaComerciosAuth()) {
      if (!cAuth?.id || idsRateio.has(cAuth.id)) continue;
      idsRateio.add(cAuth.id);
      const comObj = dbCache.comercios.find((c) => c.id === cAuth.id);
      const pts = Math.max(0, Math.floor(Number(cAuth.pontosMes || 0)));
      rateioPontos.push({
        id: cAuth.id,
        nome: comObj?.nome || cAuth.login || cAuth.email,
        tipo: cAuth.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
        pontosMes: pts,
        percentual:
          fundoMonetizacao.totalPontosMes > 0
            ? Number(((pts / fundoMonetizacao.totalPontosMes) * 100).toFixed(2))
            : 0,
        valorEstimado: calcularSaldoEstimadoMes(pts, fundoMonetizacao),
        saldo: Number(cAuth.saldo || 0),
      });
    }
    rateioPontos.sort((a, b) => b.pontosMes - a.pontosMes);

    let comentariosBloqueados: Array<{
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
    }> = obterComentariosBloqueadosLocal().map(
      ({ identidadeHash: _hash, ...resto }) => resto
    );

    if (supabaseAtivo()) {
      const remotosBloq = await listarComentariosBloqueadosSupabase();
      if (Array.isArray(remotosBloq)) {
        const idsRemotos = new Set(remotosBloq.map((r) => r.id));
        comentariosBloqueados = [
          ...remotosBloq,
          ...comentariosBloqueados.filter((l) => !idsRemotos.has(l.id)),
        ].sort((a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm));
      }
    }

    const servicosAdm = await listarTodosServicosSincronizados();
    servicosAdm.sort((a, b) => {
      const pa = a.statusAprovacao === 'pendente' ? 0 : 1;
      const pb = b.statusAprovacao === 'pendente' ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
    });

    const planosConfirmadosAdm = obterMapaPlanosConfirmadosComercios(
      comerciosAdm,
      pedidosPlanosAdm
    );
    const cuponsAtivosAdm = obterCuponsAtivosPublico(comerciosAdm, planosConfirmadosAdm);
    const cupomDoDiaAtualAdm = obterCupomDoDiaDestaque(cuponsAtivosAdm);
    const cuponsTodosAdm = (Array.isArray(dbCache.cupons) ? dbCache.cupons : [])
      .map((cp) => ({
        ...cp,
        planoComercio: planosConfirmadosAdm.get(cp.comercioId) || cp.planoComercio,
        statusAprovacao: cp.pausado
          ? ('pausado' as const)
          : cp.statusAprovacao || ('aprovado' as const),
      }))
      .sort((a, b) => {
        const pa = a.statusAprovacao === 'pendente' ? 0 : 1;
        const pb = b.statusAprovacao === 'pendente' ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
      });
    const regAchados = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const achadosTodosAdm = (Array.isArray(regAchados.achados) ? regAchados.achados : [])
      .map((ach) => ({
        ...ach,
        planoComercio: planosConfirmadosAdm.get(ach.comercioId) || ach.planoComercio,
      }))
      .sort((a, b) => {
        const pa = a.statusAprovacao === 'pendente' ? 0 : 1;
        const pb = b.statusAprovacao === 'pendente' ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
      });
    const topEmpresasSemanaAdm = obterTopEmpresasSemana(comerciosAdm, planosConfirmadosAdm);

    const representantesAdmLista = await listarRepresentantesAdm().catch((err) => {
      console.warn('[adm/resumo] Falha ao listar representantes:', err);
      return [];
    });
    const monetizadoresAdmComSombra = monetizadoresAdm.map((m) => {
      const repMatch = encontrarRepDoUsuario(m, representantesAdmLista);
      return {
        ...m,
        ehSombraRepresentante: ehContaSombraRepresentante(m, repMatch),
      };
    });

    return {
      visitas: obterResumoVisitas(0),
      comercios: comerciosAdm,
      monetizadores: monetizadoresAdmComSombra,
      indicacoes: indicacoesSupabase || [],
      pedidosPlanos: pedidosPlanosAdm,
      pagamentos: obterListaPagamentos(),
      planosConfig: dbCache.planosConfig || PLANOS_CONFIG_PADRAO,
      cupomConfig:
        (supabaseAtivo() ? await buscarCupomConfigAtualSupabase() : null) ||
        dbCache.cupomConfig ||
        null,
      cupomDoDia: cupomDoDiaAtualAdm,
      cupons: cuponsTodosAdm,
      achados: achadosTodosAdm,
      topEmpresasSemana: topEmpresasSemanaAdm,
      semanaAtualInicio: obterSemanaAtualIndaiatuba(),
      historicoSemanalComercios: garantirSemanaAtualComercios().estado.historico || [],
      cupomResgates: dbCache.cupomResgates || [],
      sorteioRelampago:
        (supabaseAtivo() ? await buscarSorteioConfigHojeSupabase(dataHojeIndaiatuba()) : null) ||
        (dbCache.sorteioRelampago?.data === dataHojeIndaiatuba()
          ? dbCache.sorteioRelampago
          : null),
      fundoMonetizacao,
      rateioPontos,
      comentariosBloqueados,
      servicos: servicosAdm,
      especialistas: (await listarTodosEspecialistas().catch((err) => {
        console.warn('[adm/resumo] Falha ao listar especialistas:', err);
        return [];
      }))
        .map(sanitizarEspecialista)
        .sort((a, b) => {
          const pa = a.statusAprovacao === 'pendente' ? 0 : a.statusAprovacao === 'aprovado' ? 1 : 2;
          const pb = b.statusAprovacao === 'pendente' ? 0 : b.statusAprovacao === 'aprovado' ? 1 : 2;
          if (pa !== pb) return pa - pb;
          return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
        }),
      representantes: representantesAdmLista,
      comissoesRepresentantes: await listarTodasComissoesSincronizadas().catch((err) => {
        console.warn('[adm/resumo] Falha ao listar comissões:', err);
        return [];
      }),
      criadoresLocais: await listarTodosCriadoresSincronizados(),
      pedidosCriadores: await listarTodosPedidosCriadoresSincronizados(),
      tarefasDivulgacao: await listarTodasTarefasSincronizadas(),
      enviosTarefas: await listarTodosEnviosTarefasSincronizados(),
      bonusComercio: await listarTodosBonusComercioSincronizados(),
      supabaseStatus: obterStatusSupabase(),
    };
  };

  app.post('/api/adm/login', (req, res) => {
    const { codigo } = req.body ?? {};
    if (typeof codigo !== 'string' || !verificarCodigoAdm(codigo)) {
      return res.status(401).json({ erro: 'Código incorreto' });
    }
    return res.json({ token: criarTokenAdm() });
  });

  // =========================================================================
  // NOTÍCIAS REAIS DE INDAIATUBA (FONTES CONFIÁVEIS + ATUALIZAÇÃO 15 MIN)
  // =========================================================================
  const CAPA_INICIO_PADRAO: CapaInicioConfig = {
    tipo: 'foto',
    url: '/capa-indaiatuba.jpg',
    titulo: 'INDAIÁ NEWS',
    subtitulo: 'Notícias, comércio, serviços e empregos da nossa cidade.',
  };

  let cacheNoticiasReais: NoticiaRealItem[] = [];
  let cacheConfigNoticias: ConfigNoticiasSupabase = {
    ultimaBuscaEm: '',
    fontesBloqueadas: [],
    linksExcluidos: [],
    fontesStatus: undefined,
    avisoIndisponibilidade: undefined,
  };
  let cacheNoticiasCarregadoSupabase = false;
  let syncNoticiasEmAndamento: Promise<NoticiasEstadoPublico> | null = null;
  let cacheCapaInicio: CapaInicioConfig | null = null;

  const ordenarNoticiasReais = (lista: NoticiaRealItem[]): NoticiaRealItem[] =>
    ordenarNoticiasPorRelevanciaEData(lista);

  const montarFontesStatusPadrao = (cfg: ConfigNoticiasSupabase): StatusFonteNoticia[] => {
    const bloq = new Set(cfg.fontesBloqueadas || []);
    const mapa = new Map((cfg.fontesStatus || []).map((f) => [f.id, f]));
    return FONTES_NOTICIAS_CONFIANCA.map((fonte) => {
      const salvo = mapa.get(fonte.id);
      if (bloq.has(fonte.id)) {
        return {
          id: fonte.id,
          nome: fonte.nome,
          dominio: fonte.dominio,
          tipo: fonte.tipo,
          urlFeed: fonte.urlFeed,
          bloqueada: true,
          status: 'bloqueada',
          itensColetados: 0,
          ultimaTentativaEm: salvo?.ultimaTentativaEm,
          ultimaVezOkEm: salvo?.ultimaVezOkEm,
          ultimaVezOkFormatada: salvo?.ultimaVezOkFormatada,
        };
      }
      if (salvo) {
        return {
          ...salvo,
          id: fonte.id,
          nome: fonte.nome,
          dominio: fonte.dominio,
          tipo: fonte.tipo,
          urlFeed: fonte.urlFeed,
          bloqueada: false,
        };
      }
      return {
        id: fonte.id,
        nome: fonte.nome,
        dominio: fonte.dominio,
        tipo: fonte.tipo,
        urlFeed: fonte.urlFeed,
        bloqueada: false,
        status: 'ok',
        itensColetados: 0,
      };
    });
  };

  const higienizarNoticiasReais = (lista: NoticiaRealItem[]): NoticiaRealItem[] => {
    const ordenadas = ordenarNoticiasReais(lista);
    const titulosVistos = new Set<string>();
    const preFiltradas: NoticiaRealItem[] = [];
    for (const item of ordenadas) {
      if (!item?.linkOriginal || !item?.fonteNome || !item?.titulo) continue;
      if (ehNoticiaPrevisaoTempo(item.titulo)) continue;
      const chaveTitulo = `${item.fonteId || item.fonteNome}::${item.titulo
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')}`;
      if (titulosVistos.has(chaveTitulo)) continue;
      titulosVistos.add(chaveTitulo);
      const categoriaCorrigida = classificarCategoriaDeterministica(
        item.titulo,
        item.resumo || '',
        item.fonteId
      );
      preFiltradas.push(
        categoriaCorrigida !== item.categoria
          ? { ...item, categoria: categoriaCorrigida }
          : item
      );
    }

    // Remove qualquer foto de notícia repetida em 2+ matérias, ou que seja banner/anúncio/logo/foto de empresa
    const fotosRepetidas = coletarUrlsFotoRepetidas(preFiltradas);
    const fotosEmpresasDb = new Set<string>();
    for (const c of dbCache.comercios || []) {
      if (c.foto?.trim()) fotosEmpresasDb.add(c.foto.trim());
      if (c.videoRubi?.posterUrl?.trim()) fotosEmpresasDb.add(c.videoRubi.posterUrl.trim());
      if (c.videoRubi?.logoFoto?.trim()) fotosEmpresasDb.add(c.videoRubi.logoFoto.trim());
    }

    const comFotosLimpas = preFiltradas.map((item) => {
      const f = (item.fotoUrl || '').trim();
      const chave = chaveNormalizadaFotoNoticia(f);
      const fotoValida =
        Boolean(f) &&
        ehImagemNoticiaValida(f) &&
        !fotosEmpresasDb.has(f) &&
        !(chave && fotosRepetidas.has(chave));
      if (fotoValida) return item;
      if (!item.fotoUrl) return item;
      const { fotoUrl: _removida, ...semFoto } = item;
      return semFoto;
    });

    // Prioriza Indaiatuba e região (Salto, Itu, Elias Fausto, Monte Mor, Campinas).
    // Notícia nacional ou de outra região só entra se houver menos de 10 locais/regionais e nunca na frente delas.
    const locais = comFotosLimpas.filter(
      (n) => n.fixadaUrgente || calcularRelevanciaLocalNoticia(n) >= 1
    );
    if (locais.length >= 10) {
      return locais;
    }
    const nacionais = comFotosLimpas.filter(
      (n) => !n.fixadaUrgente && calcularRelevanciaLocalNoticia(n) === 0
    );
    return [
      ...locais,
      ...nacionais.slice(0, Math.max(0, 12 - locais.length)),
    ];
  };

  const garantirCacheNoticiasCarregado = async (): Promise<void> => {
    if (cacheNoticiasCarregadoSupabase) return;
    const localExtra = dbCache as PortalData & {
      noticiasReaisCache?: NoticiaRealItem[];
      noticiasControleCache?: ConfigNoticiasSupabase;
    };
    if (Array.isArray(localExtra.noticiasReaisCache) && cacheNoticiasReais.length === 0) {
      cacheNoticiasReais = localExtra.noticiasReaisCache;
    }
    if (localExtra.noticiasControleCache && !cacheConfigNoticias.ultimaBuscaEm) {
      cacheConfigNoticias = {
        ...cacheConfigNoticias,
        ...localExtra.noticiasControleCache,
      };
    }
    if (supabaseAtivo()) {
      const [remotas, cfgSupa] = await Promise.all([
        listarNoticiasReaisSupabase(),
        carregarConfigNoticiasSupabase(),
      ]);
      if (Array.isArray(remotas)) {
        cacheNoticiasReais = remotas;
      }
      if (cfgSupa) {
        cacheConfigNoticias = cfgSupa;
      }
    }
    cacheNoticiasReais = higienizarNoticiasReais(cacheNoticiasReais);
    cacheNoticiasCarregadoSupabase = true;
  };

  const persistirCacheLocalNoticias = () => {
    const localExtra = dbCache as PortalData & {
      noticiasReaisCache?: NoticiaRealItem[];
      noticiasControleCache?: ConfigNoticiasSupabase;
    };
    localExtra.noticiasReaisCache = cacheNoticiasReais.slice(0, 120);
    localExtra.noticiasControleCache = cacheConfigNoticias;
    saveDb(dbCache);
  };

  const construirEstadoPublicoNoticias = (): NoticiasEstadoPublico => {
    const bloq = new Set(cacheConfigNoticias.fontesBloqueadas || []);
    const excl = new Set(cacheConfigNoticias.linksExcluidos || []);
    const visiveis = higienizarNoticiasReais(
      cacheNoticiasReais.filter(
        (n) =>
          Boolean(n.linkOriginal) &&
          Boolean(n.fonteNome) &&
          !bloq.has(n.fonteId) &&
          !excl.has(n.linkNormalizado)
      )
    );
    const fontes = montarFontesStatusPadrao(cacheConfigNoticias);
    const indisponiveis = fontes
      .filter((f) => f.status === 'indisponivel' && !f.bloqueada)
      .map((f) => f.nome);
    const atualizadoEm = cacheConfigNoticias.ultimaBuscaEm || '';
    return {
      noticias: visiveis,
      atualizadoEm,
      atualizadoHora: atualizadoEm ? horaAtualHHMMIndaiatuba(atualizadoEm) : '',
      fontesIndisponiveis: indisponiveis,
      avisoIndisponibilidade:
        indisponiveis.length > 0
          ? `Fonte temporariamente indisponível: ${indisponiveis.join(', ')}. Exibindo últimas notícias salvas.`
          : undefined,
      fontes,
    };
  };

  // Resposta pública nunca expõe erros de fonte nem lista de fontes quebradas.
  const construirEstadoPublicoNoticiasLimpo = (
    estado: NoticiasEstadoPublico
  ): NoticiasEstadoPublico => ({
    noticias: estado.noticias,
    atualizadoEm: estado.atualizadoEm,
    atualizadoHora: estado.atualizadoHora,
    fontesIndisponiveis: [],
    avisoIndisponibilidade: undefined,
    fontes: [],
  });

  async function obterEstadoNoticiasRapido(): Promise<NoticiasEstadoPublico> {
    await garantirCacheNoticiasCarregado();
    return construirEstadoPublicoNoticias();
  }

  async function executarSincronizacaoNoticias(forcar = false): Promise<NoticiasEstadoPublico> {
    await garantirCacheNoticiasCarregado();
    const ultimaMs = cacheConfigNoticias.ultimaBuscaEm
      ? Date.parse(cacheConfigNoticias.ultimaBuscaEm) || 0
      : 0;
    const vencida = !ultimaMs || Date.now() - ultimaMs >= INTERVALO_ATUALIZACAO_NOTICIAS_MS;
    const semNoticiasAinda = cacheNoticiasReais.length === 0;

    if (!forcar && !vencida && !semNoticiasAinda) {
      return construirEstadoPublicoNoticias();
    }

    if (syncNoticiasEmAndamento) {
      return syncNoticiasEmAndamento;
    }

    syncNoticiasEmAndamento = (async () => {
      try {
        const bloq = new Set(cacheConfigNoticias.fontesBloqueadas || []);
        const excl = new Set(cacheConfigNoticias.linksExcluidos || []);
        const jaSalvos = new Set(cacheNoticiasReais.map((n) => n.linkNormalizado));

        const statusAnteriorPorFonte = new Map(
          (cacheConfigNoticias.fontesStatus || []).map((f) => [f.id, f])
        );

        const resultado = await buscarESincronizarNoticiasIndaiatuba({
          aiClient,
          linksJaSalvos: jaSalvos,
          linksExcluidos: excl,
          fontesBloqueadas: bloq,
          statusAnteriorPorFonte,
        });

        if (resultado.novasNoticias.length > 0) {
          if (supabaseAtivo()) {
            await salvarNoticiasReaisSupabase(resultado.novasNoticias);
          }
          const porId = new Map<string, NoticiaRealItem>();
          for (const n of [...resultado.novasNoticias, ...cacheNoticiasReais]) {
            if (!porId.has(n.id) && !excl.has(n.linkNormalizado)) {
              porId.set(n.id, n);
            }
          }
          cacheNoticiasReais = higienizarNoticiasReais(Array.from(porId.values())).slice(0, 120);
        }

        // Recupera og:image real para notícias locais em cache que perderam banner/anúncio na higienização
        const semFotoLocal = cacheNoticiasReais
          .filter(
            (n) =>
              !n.fotoUrl &&
              n.fonteId === 'comando_noticia' &&
              calcularRelevanciaLocalNoticia(n) >= 1
          )
          .slice(0, 8);
        if (semFotoLocal.length > 0) {
          await Promise.all(
            semFotoLocal.map(async (item) => {
              const og = await buscarOgImagePagina(item.linkOriginal).catch(() => '');
              if (og && ehImagemNoticiaValida(og)) {
                item.fotoUrl = og;
              }
            })
          );
          cacheNoticiasReais = higienizarNoticiasReais(cacheNoticiasReais).slice(0, 120);
        }

        cacheConfigNoticias = {
          ultimaBuscaEm: resultado.atualizadoEm,
          fontesBloqueadas: Array.from(bloq),
          linksExcluidos: Array.from(excl).slice(-500),
          fontesStatus: resultado.fontesStatus,
          avisoIndisponibilidade: resultado.avisoIndisponibilidade,
        };
        if (supabaseAtivo()) {
          await salvarConfigNoticiasSupabase(cacheConfigNoticias);
        }
        persistirCacheLocalNoticias();
        return construirEstadoPublicoNoticias();
      } catch (err) {
        console.warn(
          'Aviso ao sincronizar notícias reais:',
          err instanceof Error ? err.message : 'erro'
        );
        return construirEstadoPublicoNoticias();
      } finally {
        syncNoticiasEmAndamento = null;
      }
    })();

    return syncNoticiasEmAndamento;
  }

  async function obterCapaInicioAtual(): Promise<CapaInicioConfig> {
    if (cacheCapaInicio) return cacheCapaInicio;
    const localExtra = dbCache as PortalData & { capaInicio?: CapaInicioConfig };
    if (supabaseAtivo()) {
      const remota = await carregarCapaInicioSupabase();
      if (remota && remota.url) {
        cacheCapaInicio = remota;
        return remota;
      }
    }
    if (localExtra.capaInicio && localExtra.capaInicio.url) {
      cacheCapaInicio = localExtra.capaInicio;
      return localExtra.capaInicio;
    }
    return CAPA_INICIO_PADRAO;
  }

  let cacheDestaquesAdmIds: string[] | null = null;
  async function obterDestaquesAdmIdsAtual(): Promise<string[]> {
    if (cacheDestaquesAdmIds !== null) return cacheDestaquesAdmIds;
    const localExtra = dbCache as PortalData & { destaquesAdmIds?: string[] };
    if (supabaseAtivo()) {
      const remota = await carregarDestaquesAdmSupabase();
      if (Array.isArray(remota)) {
        cacheDestaquesAdmIds = remota;
        localExtra.destaquesAdmIds = remota;
        return remota;
      }
    }
    const locais = Array.isArray(localExtra.destaquesAdmIds)
      ? localExtra.destaquesAdmIds
      : [];
    cacheDestaquesAdmIds = locais;
    return locais;
  }

  const descreverCodigoClimaWmo = (code?: number): string => {
    if (typeof code !== 'number' || Number.isNaN(code)) return 'Tempo em Indaiatuba';
    if (code === 0) return 'Céu limpo';
    if (code === 1 || code === 2) return 'Poucas nuvens';
    if (code === 3) return 'Nublado';
    if (code === 45 || code === 48) return 'Neblina';
    if (code >= 51 && code <= 57) return 'Garoa';
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Chuva';
    if (code >= 95 && code <= 99) return 'Tempestade';
    return 'Parcialmente nublado';
  };

  // Cache simples em memória (30 min) para previsão do tempo real de Indaiatuba (Open-Meteo, sem chave)
  let cacheClimaIndaiatuba: {
    expiraEm: number;
    dataIso: string;
    dados: {
      ok: true;
      cidade: string;
      dataIso: string;
      temperaturaC: number;
      maximaC?: number;
      minimaC?: number;
      chuvaPct: number;
      sensacaoC?: number;
      umidadePct?: number;
      ventoKmh?: number;
      weatherCode?: number;
      condicao?: string;
      atualizadoHora: string;
      previsao: Array<{
        rotulo: 'Hoje' | 'Amanhã';
        dataIso: string;
        minimaC?: number;
        maximaC?: number;
        periodos: Array<{
          rotulo: 'Manhã' | 'Tarde' | 'Noite';
          temperaturaC: number;
          chuvaPct: number;
          weatherCode: number;
          condicao: string;
        }>;
      }>;
    };
  } | null = null;

  app.get('/api/clima-indaiatuba', async (_req, res) => {
    const agora = Date.now();
    const hojeIso = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(agora));

    if (
      cacheClimaIndaiatuba &&
      agora < cacheClimaIndaiatuba.expiraEm &&
      cacheClimaIndaiatuba.dataIso === hojeIso
    ) {
      return res.json(cacheClimaIndaiatuba.dados);
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=-23.09&longitude=-47.21&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=America%2FSao_Paulo&forecast_days=2';
      const resp = await fetch(url, { signal: ctrl.signal });
      if (!resp.ok) {
        return res.json({ ok: false });
      }
      const json = (await resp.json()) as {
        current?: {
          time?: string;
          temperature_2m?: number;
          relative_humidity_2m?: number;
          apparent_temperature?: number;
          weather_code?: number;
          wind_speed_10m?: number;
        };
        hourly?: {
          time?: string[];
          temperature_2m?: number[];
          precipitation_probability?: number[];
          weather_code?: number[];
        };
        daily?: {
          time?: string[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_probability_max?: number[];
          weather_code?: number[];
        };
      };
      const tempRaw = json?.current?.temperature_2m;
      const chuvaRaw = json?.daily?.precipitation_probability_max?.[0];
      if (typeof tempRaw !== 'number' || Number.isNaN(tempRaw)) {
        return res.json({ ok: false });
      }
      const maxRaw = json?.daily?.temperature_2m_max?.[0];
      const minRaw = json?.daily?.temperature_2m_min?.[0];
      const sensRaw = json?.current?.apparent_temperature;
      const umidRaw = json?.current?.relative_humidity_2m;
      const ventoRaw = json?.current?.wind_speed_10m;
      const codeRaw = json?.current?.weather_code ?? json?.daily?.weather_code?.[0];

      const hTimes = Array.isArray(json?.hourly?.time) ? json.hourly.time : [];
      const hTemps = Array.isArray(json?.hourly?.temperature_2m) ? json.hourly.temperature_2m : [];
      const hChuva = Array.isArray(json?.hourly?.precipitation_probability)
        ? json.hourly.precipitation_probability
        : [];
      const hCodes = Array.isArray(json?.hourly?.weather_code) ? json.hourly.weather_code : [];

      const montarPeriodo = (
        dataDia: string,
        rotulo: 'Manhã' | 'Tarde' | 'Noite',
        horaInicio: number,
        horaFim: number
      ) => {
        const temps: number[] = [];
        const chuvas: number[] = [];
        const codes: number[] = [];
        for (let i = 0; i < hTimes.length; i++) {
          const tStr = String(hTimes[i] || '');
          if (!tStr.startsWith(`${dataDia}T`)) continue;
          const hora = Number(tStr.slice(11, 13));
          if (Number.isNaN(hora) || hora < horaInicio || hora > horaFim) continue;
          const tv = hTemps[i];
          if (typeof tv === 'number' && !Number.isNaN(tv)) temps.push(tv);
          const cv = hChuva[i];
          if (typeof cv === 'number' && !Number.isNaN(cv)) chuvas.push(cv);
          const wv = hCodes[i];
          if (typeof wv === 'number' && !Number.isNaN(wv)) codes.push(wv);
        }
        if (temps.length === 0) return null;
        const tempMedia = Math.round(temps.reduce((acc, v) => acc + v, 0) / temps.length);
        const chuvaMax =
          chuvas.length > 0
            ? Math.max(0, Math.min(100, Math.round(Math.max(...chuvas))))
            : 0;
        const codeRep = codes.length > 0 ? codes[Math.floor(codes.length / 2)] : 0;
        return {
          rotulo,
          temperaturaC: tempMedia,
          chuvaPct: chuvaMax,
          weatherCode: codeRep,
          condicao: descreverCodigoClimaWmo(codeRep),
        };
      };

      const dailyTimes = Array.isArray(json?.daily?.time) ? json.daily.time : [];
      const previsao: Array<{
        rotulo: 'Hoje' | 'Amanhã';
        dataIso: string;
        minimaC?: number;
        maximaC?: number;
        periodos: Array<{
          rotulo: 'Manhã' | 'Tarde' | 'Noite';
          temperaturaC: number;
          chuvaPct: number;
          weatherCode: number;
          condicao: string;
        }>;
      }> = [];

      for (let d = 0; d < Math.min(2, dailyTimes.length); d++) {
        const dataDia = String(dailyTimes[d] || '');
        if (!dataDia) continue;
        const periodos = [
          montarPeriodo(dataDia, 'Manhã', 6, 11),
          montarPeriodo(dataDia, 'Tarde', 12, 17),
          montarPeriodo(dataDia, 'Noite', 18, 23),
        ].filter((p): p is NonNullable<typeof p> => Boolean(p));

        const minDia = json?.daily?.temperature_2m_min?.[d];
        const maxDia = json?.daily?.temperature_2m_max?.[d];
        previsao.push({
          rotulo: d === 0 ? 'Hoje' : 'Amanhã',
          dataIso: dataDia,
          ...(typeof minDia === 'number' && !Number.isNaN(minDia)
            ? { minimaC: Math.round(minDia) }
            : {}),
          ...(typeof maxDia === 'number' && !Number.isNaN(maxDia)
            ? { maximaC: Math.round(maxDia) }
            : {}),
          periodos,
        });
      }

      const dados = {
        ok: true as const,
        cidade: 'Indaiatuba',
        dataIso: hojeIso,
        temperaturaC: Math.round(tempRaw),
        ...(typeof maxRaw === 'number' && !Number.isNaN(maxRaw)
          ? { maximaC: Math.round(maxRaw) }
          : {}),
        ...(typeof minRaw === 'number' && !Number.isNaN(minRaw)
          ? { minimaC: Math.round(minRaw) }
          : {}),
        chuvaPct:
          typeof chuvaRaw === 'number' && !Number.isNaN(chuvaRaw)
            ? Math.max(0, Math.min(100, Math.round(chuvaRaw)))
            : 0,
        ...(typeof sensRaw === 'number' && !Number.isNaN(sensRaw)
          ? { sensacaoC: Math.round(sensRaw) }
          : {}),
        ...(typeof umidRaw === 'number' && !Number.isNaN(umidRaw)
          ? { umidadePct: Math.max(0, Math.min(100, Math.round(umidRaw))) }
          : {}),
        ...(typeof ventoRaw === 'number' && !Number.isNaN(ventoRaw)
          ? { ventoKmh: Math.round(ventoRaw) }
          : {}),
        ...(typeof codeRaw === 'number' && !Number.isNaN(codeRaw)
          ? { weatherCode: codeRaw }
          : {}),
        condicao: descreverCodigoClimaWmo(codeRaw),
        atualizadoHora: horaAtualHHMMIndaiatuba(new Date().toISOString()),
        previsao,
      };
      cacheClimaIndaiatuba = {
        expiraEm: agora + 30 * 60 * 1000,
        dataIso: hojeIso,
        dados,
      };
      return res.json(dados);
    } catch {
      return res.json({ ok: false });
    } finally {
      clearTimeout(timer);
    }
  });

  app.get('/api/noticias', async (_req, res) => {
    // Atualização forçada livre fica somente no ADM; rota pública respeita o intervalo de 15 minutos
    // e nunca expõe erros de fontes quebradas.
    const estado = await executarSincronizacaoNoticias(false);
    return res.json(construirEstadoPublicoNoticiasLimpo(estado));
  });

  type NoticiaImovelOficial = {
    titulo: string;
    link: string;
    fonte: string;
    dataIso: string;
    dataFormatada: string;
  };
  let cacheNoticiasImoveis: { atualizadoEm: number; itens: NoticiaImovelOficial[] } = {
    atualizadoEm: 0,
    itens: [],
  };

  app.get('/api/imoveis/noticias', async (_req, res) => {
    const agora = Date.now();
    if (cacheNoticiasImoveis.atualizadoEm > 0 && agora - cacheNoticiasImoveis.atualizadoEm < 30 * 60 * 1000) {
      return res.json({
        noticias: cacheNoticiasImoveis.itens,
        atualizadoEm: new Date(cacheNoticiasImoveis.atualizadoEm).toISOString(),
      });
    }

    const decodificarXml = (txt: string) =>
      txt
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/<[^>]+>/g, '')
        .trim();

    const extrairItensRss = (xml: string, fontePadrao: string): NoticiaImovelOficial[] => {
      const saida: NoticiaImovelOficial[] = [];
      const regexItem = /<item[\s\S]*?<\/item>/gi;
      let match: RegExpExecArray | null;
      while ((match = regexItem.exec(xml)) !== null) {
        const bloco = match[0];
        const tituloRaw = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(bloco)?.[1] || '';
        const linkRaw = /<link[^>]*>([\s\S]*?)<\/link>/i.exec(bloco)?.[1] || '';
        const pubDateRaw = /<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i.exec(bloco)?.[1] || '';
        const sourceRaw = /<source[^>]*>([\s\S]*?)<\/source>/i.exec(bloco)?.[1] || '';
        const titulo = decodificarXml(tituloRaw).replace(/\s+-\s+[^-]+$/, '').trim();
        const link = decodificarXml(linkRaw).trim();
        const fonte = decodificarXml(sourceRaw).trim() || fontePadrao;
        if (!titulo || !/^https?:\/\//i.test(link)) continue;
        const ts = Date.parse(decodificarXml(pubDateRaw));
        const dataIso = Number.isFinite(ts) ? new Date(ts).toISOString() : '';
        const dataFormatada = Number.isFinite(ts)
          ? new Intl.DateTimeFormat('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              timeZone: 'America/Sao_Paulo',
            }).format(new Date(ts))
          : '';
        saida.push({ titulo, link, fonte, dataIso, dataFormatada });
      }
      return saida;
    };

    const queries = [
      {
        url: 'https://news.google.com/rss/search?q=(site:caixa.gov.br+OR+site:gov.br+OR+site:agenciagov.ebc.com.br)+(%22Minha+Casa%22+OR+%22financiamento+habitacional%22+OR+%22credito+imobiliario%22)&hl=pt-BR&gl=BR&ceid=BR:pt-419',
        fontePadrao: 'Governo Federal / Caixa',
      },
      {
        url: 'https://agenciagov.ebc.com.br/noticias/ultimas-noticias/RSS',
        fontePadrao: 'Agência Gov (Governo Federal)',
      },
    ];

    const regexTema = /(minha casa|financiamento|habitacional|im[oó]ve[il]|habita[cç][aã]o|caixa|fgts|mcmv|moradia|sbpe)/i;
    const regexOficial = /(caixa|gov\.br|ag[eê]ncia gov|minist[eé]rio das cidades|governo federal|ebc)/i;
    const coletados: NoticiaImovelOficial[] = [];
    const vistos = new Set<string>();

    await Promise.all(
      queries.map(async ({ url, fontePadrao }) => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 7000);
        try {
          const resp = await fetch(url, {
            signal: ctrl.signal,
            headers: { 'User-Agent': 'INDAIÁ-NEWS-Portal/1.0' },
          });
          if (!resp.ok) return;
          const xml = await resp.text();
          for (const item of extrairItensRss(xml, fontePadrao)) {
            if (!regexTema.test(item.titulo)) continue;
            if (!regexOficial.test(`${item.fonte} ${item.link} ${item.titulo}`)) continue;
            const chave = item.titulo.toLowerCase().slice(0, 70);
            if (vistos.has(chave)) continue;
            vistos.add(chave);
            coletados.push(item);
          }
        } catch {
          // fonte temporariamente indisponível; nunca inventa notícia
        } finally {
          clearTimeout(timer);
        }
      })
    );

    coletados.sort((a, b) => (Date.parse(b.dataIso) || 0) - (Date.parse(a.dataIso) || 0));
    const finais = coletados.slice(0, 12);
    cacheNoticiasImoveis = { atualizadoEm: agora, itens: finais };
    return res.json({
      noticias: finais,
      atualizadoEm: new Date(agora).toISOString(),
    });
  });

  app.get('/api/capa-inicio', async (_req, res) => {
    return res.json({ capa: await obterCapaInicioAtual() });
  });

  app.get('/api/adm/noticias', exigirAdmin, async (_req, res) => {
    const estado = await obterEstadoNoticiasRapido();
    return res.json({
      ...estado,
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: (cacheConfigNoticias.linksExcluidos || []).length,
    });
  });

  app.post('/api/adm/noticias/atualizar', exigirAdmin, async (_req, res) => {
    const estado = await executarSincronizacaoNoticias(true);
    return res.json({
      ...estado,
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: (cacheConfigNoticias.linksExcluidos || []).length,
    });
  });

  app.delete('/api/adm/noticias/:id', exigirAdmin, async (req, res) => {
    await garantirCacheNoticiasCarregado();
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ erro: 'ID da notícia inválido.' });
    }
    const alvo = cacheNoticiasReais.find((n) => n.id === id);
    if (supabaseAtivo()) {
      const del = await excluirNoticiaRealSupabase(id);
      if (!del.ok) {
        return res.status(502).json({ erro: del.erro || 'Não foi possível excluir no Supabase.' });
      }
    }
    if (alvo?.linkNormalizado) {
      const norm = normalizarLinkNoticia(alvo.linkNormalizado) || alvo.linkNormalizado;
      if (!cacheConfigNoticias.linksExcluidos.includes(norm)) {
        cacheConfigNoticias.linksExcluidos = [...cacheConfigNoticias.linksExcluidos, norm].slice(-500);
      }
    }
    cacheNoticiasReais = cacheNoticiasReais.filter((n) => n.id !== id);
    if (supabaseAtivo()) {
      await salvarConfigNoticiasSupabase(cacheConfigNoticias);
    }
    persistirCacheLocalNoticias();
    return res.json({
      ok: true,
      ...construirEstadoPublicoNoticias(),
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: cacheConfigNoticias.linksExcluidos.length,
    });
  });

  app.post('/api/adm/noticias/:id/fixar', exigirAdmin, async (req, res) => {
    await garantirCacheNoticiasCarregado();
    const id = String(req.params.id || '').trim();
    const idx = cacheNoticiasReais.findIndex((n) => n.id === id);
    if (idx < 0) {
      return res.status(404).json({ erro: 'Notícia não encontrada.' });
    }
    const atual = cacheNoticiasReais[idx];
    const fixada =
      typeof req.body?.fixadaUrgente === 'boolean'
        ? req.body.fixadaUrgente
        : !atual.fixadaUrgente;
    const atualizada: NoticiaRealItem = { ...atual, fixadaUrgente: fixada };
    if (supabaseAtivo()) {
      const r = await atualizarFixadaNoticiaSupabase(atualizada);
      if (!r.ok) {
        return res.status(502).json({ erro: r.erro || 'Não foi possível atualizar no Supabase.' });
      }
    }
    cacheNoticiasReais[idx] = atualizada;
    cacheNoticiasReais = ordenarNoticiasReais(cacheNoticiasReais);
    persistirCacheLocalNoticias();
    return res.json({
      ok: true,
      ...construirEstadoPublicoNoticias(),
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: cacheConfigNoticias.linksExcluidos.length,
    });
  });

  app.post('/api/adm/noticias/fontes/bloquear', exigirAdmin, async (req, res) => {
    await garantirCacheNoticiasCarregado();
    const fonteId = String(req.body?.fonteId || '').trim();
    const fonteValida = FONTES_NOTICIAS_CONFIANCA.find((f) => f.id === fonteId);
    if (!fonteValida) {
      return res.status(400).json({ erro: 'Fonte não encontrada na lista oficial.' });
    }
    const setBloq = new Set(cacheConfigNoticias.fontesBloqueadas || []);
    const bloquear =
      typeof req.body?.bloqueada === 'boolean' ? req.body.bloqueada : !setBloq.has(fonteId);
    if (bloquear) setBloq.add(fonteId);
    else setBloq.delete(fonteId);

    cacheConfigNoticias = {
      ...cacheConfigNoticias,
      fontesBloqueadas: Array.from(setBloq),
    };
    if (supabaseAtivo()) {
      await salvarConfigNoticiasSupabase(cacheConfigNoticias);
    }
    persistirCacheLocalNoticias();
    return res.json({
      ok: true,
      ...construirEstadoPublicoNoticias(),
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: cacheConfigNoticias.linksExcluidos.length,
    });
  });

  app.post('/api/adm/noticias/fontes/testar', exigirAdmin, async (req, res) => {
    await garantirCacheNoticiasCarregado();
    const fonteId = String(req.body?.fonteId || '').trim();
    const fonteValida = FONTES_NOTICIAS_CONFIANCA.find((f) => f.id === fonteId);
    if (!fonteValida) {
      return res.status(400).json({ erro: 'Fonte não encontrada na lista oficial.' });
    }
    const statusAtual = montarFontesStatusPadrao(cacheConfigNoticias);
    const anterior = statusAtual.find((f) => f.id === fonteId);
    const teste = await testarFonteNoticia(fonteId, anterior);
    if (teste.status) {
      const novaLista = statusAtual.map((f) => (f.id === fonteId ? teste.status! : f));
      const indisponiveis = novaLista
        .filter((f) => f.status === 'indisponivel' && !f.bloqueada)
        .map((f) => f.nome);
      cacheConfigNoticias = {
        ...cacheConfigNoticias,
        fontesStatus: novaLista,
        avisoIndisponibilidade:
          indisponiveis.length > 0
            ? `Fonte temporariamente indisponível: ${indisponiveis.join(', ')}. Exibindo últimas notícias salvas.`
            : undefined,
      };
      if (supabaseAtivo()) {
        await salvarConfigNoticiasSupabase(cacheConfigNoticias);
      }
      persistirCacheLocalNoticias();
    }
    return res.json({
      ok: teste.ok,
      erro: teste.erro,
      duracaoMs: teste.duracaoMs,
      amostraTitulo: teste.amostraTitulo,
      amostraLink: teste.amostraLink,
      fonteStatus: teste.status,
      ...construirEstadoPublicoNoticias(),
      fontesBloqueadas: cacheConfigNoticias.fontesBloqueadas,
      totalExcluidas: cacheConfigNoticias.linksExcluidos.length,
    });
  });

  app.post('/api/adm/capa-inicio', exigirAdmin, async (req, res) => {
    const tipoRaw = req.body?.tipo === 'video' ? 'video' : 'foto';
    let urlFinal = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const tituloFinal =
      typeof req.body?.titulo === 'string' && req.body.titulo.trim()
        ? req.body.titulo.trim().slice(0, 90)
        : 'INDAIÁ NEWS';
    const subtituloFinal =
      typeof req.body?.subtitulo === 'string'
        ? req.body.subtitulo.trim().slice(0, 180)
        : 'Notícias, comércio, serviços e empregos da nossa cidade.';

    const ehUrlSegura =
      urlFinal.startsWith('https://') ||
      urlFinal.startsWith('http://') ||
      urlFinal.startsWith('/') ||
      (tipoRaw === 'foto' && urlFinal.startsWith('data:image/')) ||
      (tipoRaw === 'video' && urlFinal.startsWith('data:video/'));

    if (!urlFinal || !ehUrlSegura) {
      return res.status(400).json({
        erro:
          tipoRaw === 'video'
            ? 'Informe um link https:// de vídeo (.mp4/.webm) ou envie um arquivo de vídeo válido.'
            : 'Informe um link https:// de foto ou envie uma imagem válida.',
      });
    }

    // Se o ADM enviou vídeo em base64 e o Storage do Supabase está ativo, sobe para URL pública permanente
    if (tipoRaw === 'video' && urlFinal.startsWith('data:video/') && supabaseAtivo()) {
      try {
        const idxB64 = urlFinal.indexOf(';base64,');
        if (idxB64 > 0) {
          const mime = urlFinal.slice(5, idxB64) || 'video/mp4';
          const buf = Buffer.from(urlFinal.slice(idxB64 + 8), 'base64');
          const uploadRes = await uploadVideoRubiStorageSupabase({
            comercioId: 'capa-inicio',
            videoId: `capa-${Date.now()}`,
            buffer: buf,
            mimeType: mime,
          });
          if (uploadRes.ok && uploadRes.publicUrl) {
            urlFinal = uploadRes.publicUrl;
          }
        }
      } catch {
        // Mantém fallback seguro
      }
    }

    const novaCapa: CapaInicioConfig = {
      tipo: tipoRaw,
      url: urlFinal,
      titulo: tituloFinal,
      subtitulo: subtituloFinal,
      atualizadoEm: new Date().toISOString(),
    };

    if (supabaseAtivo()) {
      const saved = await salvarCapaInicioSupabase(novaCapa);
      if (!saved.ok) {
        return res.status(502).json({
          erro: saved.erro || 'Não foi possível salvar a capa do Início no Supabase.',
        });
      }
    }
    cacheCapaInicio = novaCapa;
    (dbCache as PortalData & { capaInicio?: CapaInicioConfig }).capaInicio = novaCapa;
    saveDb(dbCache);
    return res.json({ ok: true, capa: novaCapa });
  });

  app.post('/api/adm/capa-inicio/restaurar', exigirAdmin, async (_req, res) => {
    const padrao: CapaInicioConfig = {
      ...CAPA_INICIO_PADRAO,
      atualizadoEm: new Date().toISOString(),
    };
    if (supabaseAtivo()) {
      await salvarCapaInicioSupabase(padrao);
    }
    cacheCapaInicio = padrao;
    (dbCache as PortalData & { capaInicio?: CapaInicioConfig }).capaInicio = padrao;
    saveDb(dbCache);
    return res.json({ ok: true, capa: padrao });
  });

  app.get('/api/adm/destaques', exigirAdmin, async (_req, res) => {
    const ids = await obterDestaquesAdmIdsAtual();
    const setIds = new Set(ids);
    const publicacoes = (dbCache.publicacoes || [])
      .filter((p) => p && !['noticia_real', 'config_noticias', 'config_capa', 'config_destaques_adm'].includes(String(p.tipo)))
      .slice()
      .sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0))
      .slice(0, 80)
      .map((p) => ({
        id: p.id,
        tipo: p.tipo,
        autorNome: p.autorNome,
        titulo: p.titulo || '',
        texto: p.texto || '',
        midiaTipo: p.midiaTipo,
        midiaUrl: p.midiaUrl,
        videoUrl: p.videoUrl,
        criadoEm: p.criadoEm,
        destaqueAdm: setIds.has(p.id),
      }));
    return res.json({ ok: true, ids, publicacoes });
  });

  app.put('/api/adm/destaques/:id', exigirAdmin, async (req, res) => {
    const pubId = String(req.params.id || '').trim();
    if (!pubId) return res.status(400).json({ erro: 'ID da publicação inválido.' });
    const destacar = Boolean(req.body?.destaqueAdm);
    const atuais = await obterDestaquesAdmIdsAtual();
    const prox = destacar
      ? Array.from(new Set([pubId, ...atuais])).slice(0, 100)
      : atuais.filter((x) => x !== pubId);
    if (supabaseAtivo()) {
      const saved = await salvarDestaquesAdmSupabase(prox);
      if (!saved.ok) {
        return res.status(502).json({
          erro: saved.erro || 'Não foi possível salvar os destaques no Supabase.',
        });
      }
    }
    cacheDestaquesAdmIds = prox;
    (dbCache as PortalData & { destaquesAdmIds?: string[] }).destaquesAdmIds = prox;
    saveDb(dbCache);
    return res.json({ ok: true, ids: prox, id: pubId, destaqueAdm: destacar });
  });

  app.get('/api/adm/dinho', exigirAdmin, (_req, res) => {
    const cfg = obterDinhoConfigDb();
    return res.json({
      faqs: cfg.faqs,
      lugares: cfg.lugares,
      perguntasSemResposta: cfg.perguntasSemResposta,
      atualizadoEm: cfg.atualizadoEm || '',
    });
  });

  app.post('/api/adm/dinho/faqs', exigirAdmin, (req, res) => {
    const { id, pergunta, palavrasChave, resposta, acaoTipo, acaoRotulo, ativo } = req.body ?? {};
    const perguntaLimpa = typeof pergunta === 'string' ? pergunta.trim().slice(0, 180) : '';
    const respostaLimpa = typeof resposta === 'string' ? resposta.trim().slice(0, 1200) : '';
    if (!perguntaLimpa || !respostaLimpa) {
      return res.status(400).json({ erro: 'Informe a pergunta e a resposta oficial.' });
    }
    const chavesArr: string[] = Array.isArray(palavrasChave)
      ? palavrasChave.map((k) => String(k || '').trim()).filter((k) => k.length >= 2)
      : String(palavrasChave || '')
          .split(',')
          .map((k) => k.trim())
          .filter((k) => k.length >= 2);

    const cfg = obterDinhoConfigDb();
    const acaoValidada = validarAcaoTipoDinho(acaoTipo);
    const novoItem: FaqDinhoItem = {
      id: typeof id === 'string' && id.trim() ? id.trim() : `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pergunta: perguntaLimpa,
      palavrasChave: chavesArr.slice(0, 15),
      resposta: respostaLimpa,
      acaoTipo: acaoValidada,
      acaoRotulo: acaoValidada && typeof acaoRotulo === 'string' && acaoRotulo.trim()
        ? acaoRotulo.trim().slice(0, 48)
        : undefined,
      ativo: ativo !== false,
      atualizadoEm: new Date().toISOString(),
    };
    const idx = cfg.faqs.findIndex((f) => f.id === novoItem.id);
    if (idx >= 0) cfg.faqs[idx] = novoItem;
    else cfg.faqs.unshift(novoItem);
    cfg.atualizadoEm = novoItem.atualizadoEm;
    saveDb(dbCache);
    return res.json({ faq: novoItem, faqs: cfg.faqs });
  });

  app.delete('/api/adm/dinho/faqs/:id', exigirAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    const cfg = obterDinhoConfigDb();
    const antes = cfg.faqs.length;
    cfg.faqs = cfg.faqs.filter((f) => f.id !== id);
    if (cfg.faqs.length === antes) {
      return res.status(404).json({ erro: 'Pergunta frequente não encontrada.' });
    }
    cfg.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    return res.json({ ok: true, faqs: cfg.faqs });
  });

  app.post('/api/adm/dinho/lugares', exigirAdmin, (req, res) => {
    const { id, nome, categoria, endereco, bairro, horario, urlMapa, palavrasChave } = req.body ?? {};
    const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 140) : '';
    const enderecoLimpo = typeof endereco === 'string' ? endereco.trim().slice(0, 200) : '';
    const bairroLimpo = typeof bairro === 'string' ? bairro.trim().slice(0, 140) : '';
    if (!nomeLimpo || !enderecoLimpo || !bairroLimpo) {
      return res.status(400).json({ erro: 'Informe nome, endereço e bairro oficiais.' });
    }
    const chavesArr: string[] = Array.isArray(palavrasChave)
      ? palavrasChave.map((k) => String(k || '').trim()).filter((k) => k.length >= 2)
      : String(palavrasChave || '')
          .split(',')
          .map((k) => k.trim())
          .filter((k) => k.length >= 2);
    const cfg = obterDinhoConfigDb();
    const novoLugar: LugarPublicoDinho = {
      id: typeof id === 'string' && id.trim() ? id.trim() : `lug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: nomeLimpo,
      categoria: typeof categoria === 'string' && categoria.trim() ? categoria.trim().slice(0, 60) : 'Local Público',
      endereco: enderecoLimpo,
      bairro: bairroLimpo,
      horario: typeof horario === 'string' && horario.trim() ? horario.trim().slice(0, 120) : undefined,
      urlMapa: validarUrlMapaDinho(urlMapa, `${nomeLimpo} ${enderecoLimpo}`),
      palavrasChave: chavesArr.slice(0, 15),
    };
    const idx = cfg.lugares.findIndex((l) => l.id === novoLugar.id);
    if (idx >= 0) cfg.lugares[idx] = novoLugar;
    else cfg.lugares.push(novoLugar);
    cfg.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    return res.json({ lugar: novoLugar, lugares: cfg.lugares });
  });

  app.delete('/api/adm/dinho/lugares/:id', exigirAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    const cfg = obterDinhoConfigDb();
    const antes = cfg.lugares.length;
    cfg.lugares = cfg.lugares.filter((l) => l.id !== id);
    if (cfg.lugares.length === antes) {
      return res.status(404).json({ erro: 'Local não encontrado.' });
    }
    cfg.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    return res.json({ ok: true, lugares: cfg.lugares });
  });

  app.post('/api/adm/dinho/perguntas/:id/aprovar', exigirAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    const { pergunta, palavrasChave, resposta, acaoTipo, acaoRotulo } = req.body ?? {};
    const cfg = obterDinhoConfigDb();
    const alvo = cfg.perguntasSemResposta.find((p) => p.id === id);
    if (!alvo) {
      return res.status(404).json({ erro: 'Pergunta não encontrada.' });
    }
    const respostaLimpa = typeof resposta === 'string' ? resposta.trim().slice(0, 1200) : '';
    if (!respostaLimpa) {
      return res.status(400).json({ erro: 'Escreva a resposta oficial antes de aprovar.' });
    }
    const chavesArr: string[] = Array.isArray(palavrasChave)
      ? palavrasChave.map((k) => String(k || '').trim()).filter((k) => k.length >= 2)
      : String(palavrasChave || '')
          .split(',')
          .map((k) => k.trim())
          .filter((k) => k.length >= 2);
    const acaoValidada = validarAcaoTipoDinho(acaoTipo);
    const faq: FaqDinhoItem = {
      id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pergunta: (typeof pergunta === 'string' && pergunta.trim() ? pergunta.trim() : alvo.texto).slice(0, 180),
      palavrasChave: chavesArr.slice(0, 15),
      resposta: respostaLimpa,
      acaoTipo: acaoValidada,
      acaoRotulo: acaoValidada && typeof acaoRotulo === 'string' && acaoRotulo.trim()
        ? acaoRotulo.trim().slice(0, 48)
        : undefined,
      ativo: true,
      atualizadoEm: new Date().toISOString(),
    };
    cfg.faqs.unshift(faq);
    alvo.status = 'aprovada';
    cfg.atualizadoEm = faq.atualizadoEm;
    saveDb(dbCache);
    return res.json({
      faq,
      faqs: cfg.faqs,
      perguntasSemResposta: cfg.perguntasSemResposta,
    });
  });

  app.delete('/api/adm/dinho/perguntas/:id', exigirAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    const cfg = obterDinhoConfigDb();
    cfg.perguntasSemResposta = cfg.perguntasSemResposta.filter((p) => p.id !== id);
    cfg.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    return res.json({ ok: true, perguntasSemResposta: cfg.perguntasSemResposta });
  });

  // =========================================================================
  // EMPREGOS, VAGAS REAIS (PAT / PREFEITURA / EMPRESAS DO PORTAL) E CURRÍCULO IA
  // =========================================================================

  interface SessaoCandidato {
    candidatoId: string;
    whatsappNormalizado: string;
    criadoEm: string;
  }

  interface EmpregosLocalCache {
    vagasPublicas?: CacheVagasPublicasSupabase;
    vagasEmpresas?: VagaEmpregoItem[];
    curriculosPrivados?: CurriculoRegistroServidor[];
    candidaturas?: CandidaturaVagaItem[];
    sessoesCandidatos?: Array<{ token: string } & SessaoCandidato>;
  }

  const obterEmpregosLocal = (): EmpregosLocalCache => {
    const ref = dbCache as PortalData & { empregosCache?: EmpregosLocalCache };
    if (!ref.empregosCache || typeof ref.empregosCache !== 'object') {
      ref.empregosCache = {};
    }
    if (!Array.isArray(ref.empregosCache.vagasEmpresas)) ref.empregosCache.vagasEmpresas = [];
    if (!Array.isArray(ref.empregosCache.curriculosPrivados)) ref.empregosCache.curriculosPrivados = [];
    if (!Array.isArray(ref.empregosCache.candidaturas)) ref.empregosCache.candidaturas = [];
    if (!Array.isArray(ref.empregosCache.sessoesCandidatos)) ref.empregosCache.sessoesCandidatos = [];
    return ref.empregosCache;
  };

  let empregosCarregadoSupabase = false;
  let sincronizacaoVagasEmAndamento: Promise<CacheVagasPublicasSupabase> | null = null;

  const normalizarWhatsappEmprego = (raw: unknown): string =>
    String(raw || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);

  const sanitizarCurriculoPublicoParaDono = (c: CurriculoRegistroServidor): CurriculoSalvo => {
    const { senhaHash: _omitido, ...limpo } = c;
    return limpo;
  };

  const limparDadosFormCurriculo = (raw: Record<string, unknown>): CurriculoDadosForm => {
    const empregosBrutos = Array.isArray(raw.empregosAnteriores) ? raw.empregosAnteriores : [];
    const empregosAnteriores: CurriculoEmpregoAnterior[] = empregosBrutos
      .slice(0, 10)
      .map((item) => {
        const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        return {
          empresa: String(obj.empresa || '').trim().slice(0, 100),
          cargo: String(obj.cargo || '').trim().slice(0, 100),
          periodo: String(obj.periodo || '').trim().slice(0, 60),
          atividades: String(obj.atividades || '').trim().slice(0, 500),
        };
      })
      .filter((e) => e.empresa || e.cargo || e.atividades);

    const fotoRaw = String(raw.fotoUrl || '').trim();
    const fotoUrl =
      fotoRaw && fotoRaw.startsWith('data:image/') && fotoRaw.length <= 400_000
        ? fotoRaw
        : undefined;

    return {
      nome: String(raw.nome || '').trim().slice(0, 120),
      whatsapp: String(raw.whatsapp || '').trim().slice(0, 30),
      email: String(raw.email || '').trim().slice(0, 120),
      bairro: String(raw.bairro || '').trim().slice(0, 100),
      cargoDesejado: String(raw.cargoDesejado || '').trim().slice(0, 120),
      experiencia: String(raw.experiencia || '').trim().slice(0, 1200),
      empregosAnteriores,
      cursos: String(raw.cursos || '').trim().slice(0, 1000),
      escolaridade: String(raw.escolaridade || '').trim().slice(0, 120),
      habilidades: String(raw.habilidades || '').trim().slice(0, 1000),
      fotoUrl,
    };
  };

  const garantirEmpregosCarregado = async () => {
    if (empregosCarregadoSupabase) return;
    const local = obterEmpregosLocal();
    if (supabaseAtivo()) {
      const [cacheSupa, vagasEmpSupa, curSupa, candSupa] = await Promise.all([
        carregarCacheVagasPublicasSupabase(),
        listarVagasEmpresasPortalSupabase(),
        listarCurriculosPrivadosSupabase(),
        listarCandidaturasSupabase(),
      ]);
      if (cacheSupa && cacheSupa.vagas.length > 0) {
        local.vagasPublicas = cacheSupa;
      }
      if (Array.isArray(vagasEmpSupa) && vagasEmpSupa.length > 0) {
        const mapa = new Map<string, VagaEmpregoItem>();
        for (const v of local.vagasEmpresas || []) mapa.set(v.id, v);
        for (const v of vagasEmpSupa) mapa.set(v.id, v);
        local.vagasEmpresas = Array.from(mapa.values());
      }
      if (Array.isArray(curSupa) && curSupa.length > 0) {
        const mapa = new Map<string, CurriculoRegistroServidor>();
        for (const c of local.curriculosPrivados || []) mapa.set(c.id, c);
        for (const c of curSupa) mapa.set(c.id, c);
        local.curriculosPrivados = Array.from(mapa.values());
      }
      if (Array.isArray(candSupa) && candSupa.length > 0) {
        const mapa = new Map<string, CandidaturaVagaItem>();
        for (const c of local.candidaturas || []) mapa.set(c.id, c);
        for (const c of candSupa) mapa.set(c.id, c);
        local.candidaturas = Array.from(mapa.values());
      }
    }
    empregosCarregadoSupabase = true;
  };

  const executarSyncVagasOficiais = async (forcar = false): Promise<CacheVagasPublicasSupabase> => {
    await garantirEmpregosCarregado();
    const local = obterEmpregosLocal();
    const atual = local.vagasPublicas;
    const ultimaMs = atual?.atualizadoEm ? Date.parse(atual.atualizadoEm) || 0 : 0;
    const vencida = !ultimaMs || Date.now() - ultimaMs >= INTERVALO_ATUALIZACAO_VAGAS_MS;
    const semVagas = !atual || !Array.isArray(atual.vagas) || atual.vagas.length === 0;
    const faltandoFontesRegionais = !atual?.fontes?.some((f) => f.id === 'pat_salto');

    if (!forcar && !vencida && !semVagas && !faltandoFontesRegionais && atual) {
      return atual;
    }

    if (sincronizacaoVagasEmAndamento) {
      return sincronizacaoVagasEmAndamento;
    }

    sincronizacaoVagasEmAndamento = (async () => {
      try {
        const res = await sincronizarTodasFontesVagas(aiClient, atual?.vagas || []);
        const novoCache: CacheVagasPublicasSupabase = {
          vagas: res.vagas,
          fontes: res.fontes,
          fontesIndisponiveis: res.fontesIndisponiveis,
          avisoIndisponibilidade: res.avisoIndisponibilidade,
          atualizadoEm: res.atualizadoEm,
        };
        local.vagasPublicas = novoCache;
        saveDb(dbCache);
        if (supabaseAtivo()) {
          await salvarCacheVagasPublicasSupabase(novoCache);
        }
        return novoCache;
      } finally {
        sincronizacaoVagasEmAndamento = null;
      }
    })();

    return sincronizacaoVagasEmAndamento;
  };

  const detectarCidadeTextoRegional = (texto: string): string => {
    const norm = String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (/\bsalto\b/.test(norm)) return 'Salto - SP';
    if (/\bitu\b/.test(norm)) return 'Itu - SP';
    if (/\belias fausto\b/.test(norm)) return 'Elias Fausto - SP';
    if (/\bmonte mor\b/.test(norm)) return 'Monte Mor - SP';
    if (/\bcampinas\b/.test(norm)) return 'Campinas - SP';
    if (/\bindaiatuba\b/.test(norm)) return 'Indaiatuba - SP';
    return '';
  };

  const montarEstadoPublicoVagas = async (forcar = false): Promise<VagasEstadoPublico> => {
    const cachePub = await executarSyncVagasOficiais(forcar);
    const local = obterEmpregosLocal();
    const cidadesPermitidas = [
      'indaiatuba',
      'salto',
      'itu',
      'elias fausto',
      'monte mor',
      'campinas',
    ];
    const ehCidadePermitida = (v: VagaEmpregoItem) => {
      if (String(v.origem) === 'sine_emprega_brasil') return false;
      const origem = String(v.origem || '');
      if (
        origem.startsWith('pat_') ||
        origem.startsWith('prefeitura_')
      ) {
        return true;
      }
      const t = `${v.bairroOuCidade || ''} ${v.empresa || ''} ${v.fonteNome || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (!t.trim()) return true;
      return cidadesPermitidas.some((c) => t.includes(c)) || v.origem === 'empresa_portal';
    };

    const vagasEmpresasAprovadas = (local.vagasEmpresas || [])
      .filter((v) => v.statusAprovacao === 'aprovado')
      .map((v) => {
        const cidadeExplicita = detectarCidadeTextoRegional(v.bairroOuCidade || '');
        if (cidadeExplicita) return v;
        const com = dbCache.comercios.find((c) => c.id === v.empresaPortalId);
        const cidadeCom = com
          ? detectarCidadeTextoRegional(`${com.endereco || ''} ${com.bairro || ''}`)
          : '';
        return {
          ...v,
          bairroOuCidade: cidadeCom || (v.bairroOuCidade ? `${v.bairroOuCidade} - Indaiatuba - SP` : 'Indaiatuba - SP'),
        };
      })
      .filter(ehCidadePermitida)
      .sort((a, b) => Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao));

    const ehVagaPrefeituraValida = (v: VagaEmpregoItem) => {
      if (v.origem !== 'prefeitura_indaiatuba') return true;
      const tituloNorm = String(v.titulo || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return /\b(vaga|vagas|emprego|empregos|pat\b|processo seletivo|concurso publico|contratacao|estagio|jovem aprendiz|indaiatuba emprega|oportunidade de trabalho|mutirao de emprego)\b/.test(
        tituloNorm
      );
    };

    const vagasUnificadas = [
      ...vagasEmpresasAprovadas,
      ...(cachePub.vagas || []).filter(
        (v) =>
          Boolean(v.fonteNome) &&
          String(v.origem) !== 'sine_emprega_brasil' &&
          ehCidadePermitida(v) &&
          ehVagaPrefeituraValida(v)
      ),
    ];

    const fontes = Array.isArray(cachePub.fontes) && cachePub.fontes.length > 0
      ? cachePub.fontes
      : [
          {
            id: 'pat_indaiatuba',
            nome: 'PAT – Posto de Atendimento ao Trabalhador de Indaiatuba',
            url: URL_PAT_INDAIATUBA,
            status: 'ok' as const,
            itensColetados: 0,
          },
          {
            id: 'prefeitura_indaiatuba',
            nome: 'Prefeitura Municipal de Indaiatuba',
            url: URL_PREFEITURA_RSS,
            status: 'ok' as const,
            itensColetados: 0,
          },
        ];

    return {
      vagas: vagasUnificadas,
      atualizadoEm: cachePub.atualizadoEm || '',
      atualizadoHora: cachePub.atualizadoEm ? horaAtualHHMMIndaiatuba(cachePub.atualizadoEm) : '',
      fontes,
      fontesIndisponiveis: cachePub.fontesIndisponiveis || [],
      avisoIndisponibilidade: cachePub.avisoIndisponibilidade,
    };
  };

  const extrairTokenCandidato = (req: express.Request): string => {
    const auth = String(req.headers.authorization || '').trim();
    if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
    return '';
  };

  const obterCandidatoDaRequisicao = async (
    req: express.Request
  ): Promise<CurriculoRegistroServidor | null> => {
    await garantirEmpregosCarregado();
    const token = extrairTokenCandidato(req);
    if (!token) return null;
    const local = obterEmpregosLocal();
    const sessao = (local.sessoesCandidatos || []).find((s) => s.token === token);
    if (!sessao) return null;
    const cur = (local.curriculosPrivados || []).find((c) => c.id === sessao.candidatoId);
    return cur || null;
  };

  const gerarIdCurriculoPorWhatsapp = (whatsNorm: string): string =>
    `cur-${crypto.createHash('sha256').update(whatsNorm).digest('hex').slice(0, 18)}`;

  const verificarComercioOuroRubiLogado = async (req: express.Request) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) return null;
    let nomeComercio = '';
    let whatsappComercio = '';
    let emailComercio = '';
    let bairroComercio = '';
    let enderecoComercio = '';
    const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
    if (comLocal) {
      nomeComercio = comLocal.nome || '';
      whatsappComercio = comLocal.whatsapp || '';
      emailComercio = (comLocal as Comercio & { email?: string }).email || '';
      bairroComercio = comLocal.bairro || '';
      enderecoComercio = comLocal.endereco || '';
    }
    if (supabaseAtivo()) {
      const uSupa = await buscarUsuarioPorIdSupabase(sessao.usuarioId);
      if (uSupa) {
        nomeComercio = uSupa.nome || nomeComercio;
        whatsappComercio = uSupa.whatsapp || whatsappComercio;
        emailComercio = uSupa.email || emailComercio;
        bairroComercio = uSupa.bairro || bairroComercio;
      }
    }
    const planoInfo = await obterMeuPlanoUsuario({
      usuarioId: sessao.usuarioId,
      whatsapp: whatsappComercio,
      nomeComercio,
    });
    if (planoInfo.planoAtivo !== 'ouro' && planoInfo.planoAtivo !== 'rubi') {
      return null;
    }
    const cidadeComercio =
      detectarCidadeTextoRegional(`${enderecoComercio} ${bairroComercio}`) ||
      bairroComercio ||
      'Indaiatuba - SP';
    return {
      comercioId: sessao.usuarioId,
      nome: nomeComercio || 'Empresa do Portal',
      whatsapp: whatsappComercio,
      email: emailComercio,
      bairro: cidadeComercio,
      plano: planoInfo.planoAtivo,
    };
  };

  // --- Rotas públicas ---
  app.get('/api/empregos/vagas', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const forcar = String(req.query.forcar || '') === '1';
      const estado = await montarEstadoPublicoVagas(forcar);
      return res.json(estado);
    } catch (err) {
      console.error('Erro ao listar vagas:', err);
      return res.status(500).json({ erro: 'Não foi possível carregar as vagas agora.' });
    }
  });

  app.post('/api/empregos/curriculo/gerar-ia', async (req, res) => {
    try {
      if (!aiClient) {
        return res.status(503).json({
          erro: 'A geração com IA não está disponível no momento. Você ainda pode editar e salvar seu currículo normalmente.',
        });
      }
      const dados = limparDadosFormCurriculo((req.body ?? {}) as Record<string, unknown>);
      if (!dados.nome || !dados.cargoDesejado) {
        return res.status(400).json({
          erro: 'Informe pelo menos seu nome e o cargo desejado para gerar o currículo.',
        });
      }
      const resultado = await gerarCurriculoProfissionalComIA(aiClient, dados);
      return res.json({
        ok: true,
        resumoProfissional: resultado.resumoProfissional,
        textoFormatado: resultado.textoFormatado,
      });
    } catch (err) {
      console.error('Erro ao gerar currículo com IA:', err);
      return res.status(502).json({
        erro: 'Não foi possível gerar o texto com IA agora. Tente novamente em alguns instantes.',
      });
    }
  });

  // --- Auth privada do candidato (WhatsApp + senha) ---
  app.post('/api/empregos/candidato/cadastrar', async (req, res) => {
    try {
      await garantirEmpregosCarregado();
      const body = (req.body ?? {}) as Record<string, unknown>;
      const dados = limparDadosFormCurriculo(body);
      const senha = String(body.senha || '');
      const confirmarSenha = String(body.confirmarSenha ?? senha);
      const resumoProfissional = String(body.resumoProfissional || '').trim().slice(0, 1200);
      const textoFormatado = String(body.textoFormatado || '').trim().slice(0, 6000);

      const whatsNorm = normalizarWhatsappEmprego(dados.whatsapp);
      if (!dados.nome || dados.nome.length < 2) {
        return res.status(400).json({ erro: 'Informe seu nome completo.' });
      }
      if (whatsNorm.length < 10) {
        return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
      }
      if (!dados.cargoDesejado) {
        return res.status(400).json({ erro: 'Informe o cargo desejado.' });
      }
      if (senha.length < 6) {
        return res.status(400).json({ erro: 'Crie uma senha com pelo menos 6 caracteres.' });
      }
      if (senha !== confirmarSenha) {
        return res.status(400).json({ erro: 'As senhas não conferem.' });
      }

      const local = obterEmpregosLocal();
      const idCur = gerarIdCurriculoPorWhatsapp(whatsNorm);
      const existente = (local.curriculosPrivados || []).find(
        (c) => c.id === idCur || c.whatsappNormalizado === whatsNorm
      );
      if (existente) {
        return res.status(409).json({
          erro: 'Já existe um currículo salvo com este WhatsApp. Use a opção Entrar para editar.',
        });
      }

      const agoraIso = new Date().toISOString();
      const registro: CurriculoRegistroServidor = {
        ...dados,
        id: idCur,
        whatsappNormalizado: whatsNorm,
        resumoProfissional,
        textoFormatado,
        senhaHash: hashSenha(senha),
        criadoEm: agoraIso,
        atualizadoEm: agoraIso,
      };

      local.curriculosPrivados = [registro, ...(local.curriculosPrivados || [])];
      const token = crypto.randomBytes(32).toString('hex');
      local.sessoesCandidatos = [
        { token, candidatoId: registro.id, whatsappNormalizado: whatsNorm, criadoEm: agoraIso },
        ...(local.sessoesCandidatos || []).slice(0, 300),
      ];
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await salvarCurriculoPrivadoSupabase(registro);
      }

      return res.json({
        token,
        curriculo: sanitizarCurriculoPublicoParaDono(registro),
      });
    } catch (err) {
      console.error('Erro ao salvar currículo do candidato:', err);
      return res.status(500).json({ erro: 'Não foi possível salvar seu currículo agora.' });
    }
  });

  app.post('/api/empregos/candidato/entrar', async (req, res) => {
    try {
      await garantirEmpregosCarregado();
      const body = (req.body ?? {}) as Record<string, unknown>;
      const whatsNorm = normalizarWhatsappEmprego(body.whatsapp);
      const senha = String(body.senha || '');
      if (whatsNorm.length < 10 || !senha) {
        return res.status(400).json({ erro: 'Informe seu WhatsApp e sua senha.' });
      }
      const local = obterEmpregosLocal();
      const cur = (local.curriculosPrivados || []).find(
        (c) => c.whatsappNormalizado === whatsNorm
      );
      if (!cur || !verificarSenha(senha, cur.senhaHash)) {
        return res.status(401).json({ erro: 'WhatsApp ou senha incorretos.' });
      }
      const agoraIso = new Date().toISOString();
      const token = crypto.randomBytes(32).toString('hex');
      local.sessoesCandidatos = [
        { token, candidatoId: cur.id, whatsappNormalizado: whatsNorm, criadoEm: agoraIso },
        ...(local.sessoesCandidatos || []).slice(0, 300),
      ];
      saveDb(dbCache);
      return res.json({
        token,
        curriculo: sanitizarCurriculoPublicoParaDono(cur),
      });
    } catch (err) {
      console.error('Erro no login de candidato:', err);
      return res.status(500).json({ erro: 'Erro ao entrar no seu currículo.' });
    }
  });

  app.post('/api/empregos/candidato/sair', (req, res) => {
    const token = extrairTokenCandidato(req);
    if (token) {
      const local = obterEmpregosLocal();
      local.sessoesCandidatos = (local.sessoesCandidatos || []).filter((s) => s.token !== token);
      saveDb(dbCache);
    }
    return res.json({ ok: true });
  });

  app.get('/api/empregos/candidato/me', async (req, res) => {
    const cur = await obterCandidatoDaRequisicao(req);
    if (!cur) return res.status(401).json({ erro: 'Sessão inválida ou expirada.' });
    return res.json({ curriculo: sanitizarCurriculoPublicoParaDono(cur) });
  });

  app.put('/api/empregos/candidato/curriculo', async (req, res) => {
    try {
      const cur = await obterCandidatoDaRequisicao(req);
      if (!cur) return res.status(401).json({ erro: 'Entre com seu WhatsApp e senha para editar.' });
      const body = (req.body ?? {}) as Record<string, unknown>;
      const dados = limparDadosFormCurriculo(body);
      if (!dados.nome || !dados.cargoDesejado) {
        return res.status(400).json({ erro: 'Nome e cargo desejado são obrigatórios.' });
      }
      const agoraIso = new Date().toISOString();
      const atualizado: CurriculoRegistroServidor = {
        ...cur,
        ...dados,
        whatsapp: cur.whatsapp, // mantém login original
        whatsappNormalizado: cur.whatsappNormalizado,
        resumoProfissional:
          body.resumoProfissional !== undefined
            ? String(body.resumoProfissional || '').trim().slice(0, 1200)
            : cur.resumoProfissional,
        textoFormatado:
          body.textoFormatado !== undefined
            ? String(body.textoFormatado || '').trim().slice(0, 6000)
            : cur.textoFormatado,
        atualizadoEm: agoraIso,
      };
      const local = obterEmpregosLocal();
      local.curriculosPrivados = (local.curriculosPrivados || []).map((c) =>
        c.id === cur.id ? atualizado : c
      );
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await salvarCurriculoPrivadoSupabase(atualizado);
      }
      return res.json({ curriculo: sanitizarCurriculoPublicoParaDono(atualizado) });
    } catch (err) {
      console.error('Erro ao atualizar currículo:', err);
      return res.status(500).json({ erro: 'Não foi possível salvar as alterações.' });
    }
  });

  app.delete('/api/empregos/candidato/curriculo', async (req, res) => {
    try {
      const cur = await obterCandidatoDaRequisicao(req);
      if (!cur) return res.status(401).json({ erro: 'Entre para excluir seu currículo.' });
      const local = obterEmpregosLocal();
      local.curriculosPrivados = (local.curriculosPrivados || []).filter((c) => c.id !== cur.id);
      local.sessoesCandidatos = (local.sessoesCandidatos || []).filter(
        (s) => s.candidatoId !== cur.id
      );
      const candidaturasExcluir = (local.candidaturas || []).filter(
        (cand) => cand.candidatoId === cur.id
      );
      local.candidaturas = (local.candidaturas || []).filter((cand) => cand.candidatoId !== cur.id);
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await excluirRegistroPublicacaoSupabase(cur.id);
        for (const cand of candidaturasExcluir) {
          await excluirRegistroPublicacaoSupabase(cand.id);
        }
      }
      return res.json({ ok: true });
    } catch (err) {
      console.error('Erro ao excluir currículo:', err);
      return res.status(500).json({ erro: 'Não foi possível excluir seus dados agora.' });
    }
  });

  app.get('/api/empregos/candidato/candidaturas', async (req, res) => {
    const cur = await obterCandidatoDaRequisicao(req);
    if (!cur) return res.status(401).json({ erro: 'Entre para ver suas candidaturas.' });
    const local = obterEmpregosLocal();
    const minhas = (local.candidaturas || [])
      .filter((c) => c.candidatoId === cur.id)
      .sort((a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm));
    return res.json({ candidaturas: minhas });
  });

  app.post('/api/empregos/candidatar', async (req, res) => {
    try {
      const cur = await obterCandidatoDaRequisicao(req);
      if (!cur) {
        return res.status(401).json({
          erro: 'Salve ou entre no seu currículo antes de se candidatar.',
        });
      }
      const body = (req.body ?? {}) as Record<string, unknown>;
      const vagaId = String(body.vagaId || '').trim();
      const viaReq = String(body.via || 'whatsapp').trim() as CanalCandidatura;
      const via: CanalCandidatura = ['whatsapp', 'email', 'painel_empresa', 'link_externo'].includes(
        viaReq
      )
        ? viaReq
        : 'whatsapp';

      const estado = await montarEstadoPublicoVagas(false);
      const vaga = estado.vagas.find((v) => v.id === vagaId);
      if (!vaga) {
        return res.status(404).json({ erro: 'Vaga não encontrada ou encerrada.' });
      }

      const local = obterEmpregosLocal();
      const agoraIso = new Date().toISOString();
      const existente = (local.candidaturas || []).find(
        (c) => c.candidatoId === cur.id && c.vagaId === vaga.id
      );
      if (existente) {
        return res.json({ ok: true, jaCandidatado: true, candidatura: existente });
      }

      const curriculoSnapshot: CurriculoDadosForm = {
        nome: cur.nome,
        whatsapp: cur.whatsapp,
        email: cur.email,
        bairro: cur.bairro,
        cargoDesejado: cur.cargoDesejado,
        experiencia: cur.experiencia,
        empregosAnteriores: cur.empregosAnteriores,
        cursos: cur.cursos,
        escolaridade: cur.escolaridade,
        habilidades: cur.habilidades,
        fotoUrl: cur.fotoUrl,
      };

      const cand: CandidaturaVagaItem = {
        id: `cand-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        candidatoId: cur.id,
        candidatoNome: cur.nome,
        candidatoWhatsapp: cur.whatsapp,
        candidatoEmail: cur.email || undefined,
        vagaId: vaga.id,
        vagaTitulo: vaga.titulo,
        empresa: vaga.empresa || vaga.fonteNome,
        origem: vaga.origem,
        via,
        empresaPortalId: vaga.empresaPortalId,
        status: 'enviada',
        criadoEm: agoraIso,
        dataFormatada: formatarDataBR(agoraIso),
        curriculoResumo: cur.resumoProfissional,
        curriculoTexto: cur.textoFormatado,
        curriculoSnapshot,
      };

      local.candidaturas = [cand, ...(local.candidaturas || [])];
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await salvarCandidaturaSupabase(cand);
      }

      return res.json({ ok: true, candidatura: cand });
    } catch (err) {
      console.error('Erro ao registrar candidatura:', err);
      return res.status(500).json({ erro: 'Não foi possível registrar sua candidatura agora.' });
    }
  });

  // --- Rotas do Comércio Ouro / Rubi ---
  app.get('/api/comercio/vagas', async (req, res) => {
    try {
      await garantirEmpregosCarregado();
      const com = await verificarComercioOuroRubiLogado(req);
      if (!com) {
        return res.status(403).json({
          erro: 'Apenas comércios com Plano Ouro ou Rubi ativo podem publicar vagas e ver candidaturas.',
        });
      }
      const local = obterEmpregosLocal();
      const minhasVagas = (local.vagasEmpresas || [])
        .filter((v) => v.empresaPortalId === com.comercioId)
        .sort((a, b) => Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao));
      const minhasCandidaturas = (local.candidaturas || [])
        .filter((c) => c.empresaPortalId === com.comercioId)
        .sort((a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm));

      return res.json({
        empresa: com,
        vagas: minhasVagas,
        candidaturas: minhasCandidaturas,
      });
    } catch (err) {
      console.error('Erro em /api/comercio/vagas:', err);
      return res.status(500).json({ erro: 'Erro ao carregar vagas da sua empresa.' });
    }
  });

  app.post('/api/comercio/vagas', async (req, res) => {
    try {
      await garantirEmpregosCarregado();
      const com = await verificarComercioOuroRubiLogado(req);
      if (!com) {
        return res.status(403).json({
          erro: 'Apenas comércios com Plano Ouro ou Rubi ativo podem cadastrar vagas.',
        });
      }
      const body = (req.body ?? {}) as Record<string, unknown>;
      const titulo = String(body.titulo || '').trim().slice(0, 120);
      const requisitos = String(body.requisitos || '').trim().slice(0, 1500);
      if (!titulo || !requisitos) {
        return res.status(400).json({ erro: 'Informe o cargo e os requisitos da vaga.' });
      }
      const areaBody = String(body.area || '').trim();
      const area: AreaVagaEmprego = (AREAS_VAGA_EMPREGO as readonly string[]).includes(areaBody)
        ? (areaBody as AreaVagaEmprego)
        : classificarAreaVaga(`${titulo} ${requisitos}`);

      const cidadesPermitidas = [
        'indaiatuba',
        'salto',
        'itu',
        'elias fausto',
        'monte mor',
        'campinas',
      ];
      const cidadeInput = String(body.bairroOuCidade || com.bairro || 'Indaiatuba - SP').trim();
      const cidadeNorm = cidadeInput
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const cidadeValida =
        cidadesPermitidas.some((c) => cidadeNorm.includes(c)) ||
        detectarCidadeTextoRegional(com.bairro) !== '';
      const bairroOuCidadeFinal = detectarCidadeTextoRegional(cidadeInput)
        ? cidadeInput
        : detectarCidadeTextoRegional(com.bairro)
          ? `${cidadeInput} - ${detectarCidadeTextoRegional(com.bairro)}`
          : cidadeInput;
      if (!cidadeValida) {
        return res.status(400).json({
          erro: 'A vaga deve ser de uma das cidades da região: Indaiatuba, Salto, Itu, Elias Fausto, Monte Mor ou Campinas.',
        });
      }

      const tipoContratoBody = String(body.tipoContrato || 'CLT');
      const tipoContrato = ['CLT', 'Temporário', 'Estágio', 'Autônomo'].includes(tipoContratoBody)
        ? (tipoContratoBody as 'CLT' | 'Temporário' | 'Estágio' | 'Autônomo')
        : 'CLT';

      const agoraIso = new Date().toISOString();
      const vagaId = `vemp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const novaVaga: VagaEmpregoItem = {
        id: vagaId,
        titulo,
        empresa: com.nome,
        bairroOuCidade: bairroOuCidadeFinal.slice(0, 100),
        salario: String(body.salario || '').trim().slice(0, 60) || undefined,
        quantidade: Math.max(1, Math.min(99, parseInt(String(body.quantidade || '1'), 10) || 1)),
        experiencia: String(body.experiencia || '').trim().slice(0, 100) || undefined,
        escolaridade: String(body.escolaridade || '').trim().slice(0, 100) || undefined,
        requisitos,
        resumoIA: `${titulo} na ${com.nome}. ${requisitos.slice(0, 120)}`,
        area,
        semExperiencia: Boolean(body.semExperiencia),
        pcd: Boolean(body.pcd),
        jovemAprendiz: Boolean(body.jovemAprendiz),
        origem: 'empresa_portal',
        fonteNome: 'Empresa do Portal',
        dataPublicacao: agoraIso,
        dataFormatada: formatarDataBR(agoraIso),
        empresaPortalId: com.comercioId,
        empresaPortalPlano: com.plano,
        whatsappEmpresa: String(body.whatsappEmpresa || com.whatsapp || '').trim().slice(0, 30),
        emailEmpresa: String(body.emailEmpresa || com.email || '').trim().slice(0, 120) || undefined,
        statusAprovacao: 'pendente',
        tipoContrato,
        chaveDeduplicacao: `empresa-portal:${vagaId}`,
      };

      const local = obterEmpregosLocal();
      local.vagasEmpresas = [novaVaga, ...(local.vagasEmpresas || [])];
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await salvarVagaEmpresaPortalSupabase(novaVaga);
      }

      return res.json({ ok: true, vaga: novaVaga });
    } catch (err) {
      console.error('Erro ao criar vaga de comércio:', err);
      return res.status(500).json({ erro: 'Não foi possível cadastrar a vaga agora.' });
    }
  });

  app.delete('/api/comercio/vagas/:id', async (req, res) => {
    await garantirEmpregosCarregado();
    const com = await verificarComercioOuroRubiLogado(req);
    if (!com) return res.status(403).json({ erro: 'Acesso restrito a comércio Ouro ou Rubi.' });
    const id = String(req.params.id || '').trim();
    const local = obterEmpregosLocal();
    const alvo = (local.vagasEmpresas || []).find((v) => v.id === id);
    if (!alvo || alvo.empresaPortalId !== com.comercioId) {
      return res.status(404).json({ erro: 'Vaga não encontrada.' });
    }
    local.vagasEmpresas = (local.vagasEmpresas || []).filter((v) => v.id !== id);
    saveDb(dbCache);
    if (supabaseAtivo()) await excluirRegistroPublicacaoSupabase(id);
    return res.json({ ok: true });
  });

  app.post('/api/comercio/candidaturas/:id/status', async (req, res) => {
    await garantirEmpregosCarregado();
    const com = await verificarComercioOuroRubiLogado(req);
    if (!com) return res.status(403).json({ erro: 'Acesso restrito a comércio Ouro ou Rubi.' });
    const id = String(req.params.id || '').trim();
    const novoStatus = String(req.body?.status || '').trim() as StatusCandidatura;
    if (!['enviada', 'visualizada', 'em_contato'].includes(novoStatus)) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }
    const local = obterEmpregosLocal();
    const alvo = (local.candidaturas || []).find((c) => c.id === id);
    if (!alvo || alvo.empresaPortalId !== com.comercioId) {
      return res.status(404).json({ erro: 'Candidatura não encontrada.' });
    }
    alvo.status = novoStatus;
    saveDb(dbCache);
    if (supabaseAtivo()) await salvarCandidaturaSupabase(alvo);
    return res.json({ ok: true, candidatura: alvo });
  });

  // --- Rotas ADM de Empregos ---
  app.get('/api/adm/empregos', exigirAdmin, async (_req, res) => {
    await garantirEmpregosCarregado();
    const local = obterEmpregosLocal();
    const cachePub = local.vagasPublicas;
    const vagasEmpresas = (local.vagasEmpresas || []).sort(
      (a, b) => Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao)
    );
    const candidaturas = (local.candidaturas || []).sort(
      (a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm)
    );
    const curriculosResumo = (local.curriculosPrivados || []).map(sanitizarCurriculoPublicoParaDono);

    return res.json({
      atualizadoEm: cachePub?.atualizadoEm || '',
      atualizadoHora: cachePub?.atualizadoEm ? horaAtualHHMMIndaiatuba(cachePub.atualizadoEm) : '',
      totalVagasPublicas: cachePub?.vagas?.length || 0,
      fontes: cachePub?.fontes || [],
      avisoIndisponibilidade: cachePub?.avisoIndisponibilidade,
      vagasEmpresas,
      candidaturas,
      curriculos: curriculosResumo,
    });
  });

  app.post('/api/adm/empregos/atualizar-fontes', exigirAdmin, async (_req, res) => {
    try {
      const novoCache = await executarSyncVagasOficiais(true);
      return res.json({
        ok: true,
        atualizadoEm: novoCache.atualizadoEm,
        atualizadoHora: horaAtualHHMMIndaiatuba(novoCache.atualizadoEm),
        totalVagasPublicas: novoCache.vagas.length,
        fontes: novoCache.fontes,
        avisoIndisponibilidade: novoCache.avisoIndisponibilidade,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar fontes oficiais.',
      });
    }
  });

  app.post('/api/adm/empregos/vagas/:id/status', exigirAdmin, async (req, res) => {
    await garantirEmpregosCarregado();
    const id = String(req.params.id || '').trim();
    const status = String(req.body?.status || '').trim() as 'pendente' | 'aprovado' | 'rejeitado';
    if (!['pendente', 'aprovado', 'rejeitado'].includes(status)) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }
    const local = obterEmpregosLocal();
    const alvo = (local.vagasEmpresas || []).find((v) => v.id === id);
    if (!alvo) return res.status(404).json({ erro: 'Vaga não encontrada.' });
    alvo.statusAprovacao = status;
    saveDb(dbCache);
    if (supabaseAtivo()) await salvarVagaEmpresaPortalSupabase(alvo);
    return res.json({ ok: true, vaga: alvo });
  });

  app.delete('/api/adm/empregos/vagas/:id', exigirAdmin, async (req, res) => {
    await garantirEmpregosCarregado();
    const id = String(req.params.id || '').trim();
    const local = obterEmpregosLocal();
    local.vagasEmpresas = (local.vagasEmpresas || []).filter((v) => v.id !== id);
    saveDb(dbCache);
    if (supabaseAtivo()) await excluirRegistroPublicacaoSupabase(id);
    return res.json({ ok: true });
  });

  app.get('/api/adm/resumo', exigirAdmin, async (_req, res) => {
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/fundo-monetizacao', exigirAdmin, async (req, res) => {
    const { receitaPlanosMes, percentualFundo } = req.body ?? {};
    const receitaNum = Number(Number(receitaPlanosMes).toFixed(2));
    if (!Number.isFinite(receitaNum) || receitaNum < 0) {
      return res.status(400).json({ erro: 'Informe um valor válido em R$ para a receita dos planos Ouro/Rubi.' });
    }
    const arm = obterFundoMonetizacaoArmazenado();
    if (percentualFundo !== undefined && percentualFundo !== null && percentualFundo !== '') {
      const pctNum = Number(Number(percentualFundo).toFixed(2));
      if (!Number.isFinite(pctNum) || pctNum < 1 || pctNum > 100) {
        return res.status(400).json({ erro: 'A porcentagem do bolo deve ficar entre 1% e 100%.' });
      }
      arm.percentualFundo = pctNum;
    } else {
      arm.percentualFundo = normalizarPercentualFundo(arm.percentualFundo);
    }
    const mesRef = mesAtualIndaiatuba();
    const agoraIso = new Date().toISOString();
    arm.mesReferencia = mesRef;
    arm.receitaPlanosMes = receitaNum;
    arm.atualizadoEm = agoraIso;
    saveDb(dbCache);
    await salvarFundoMonetizacaoSupabase({
      id: `fundo-${mesRef}`,
      mes_referencia: mesRef,
      receita_planos_mes: receitaNum,
      percentual_fundo: arm.percentualFundo,
      atualizado_em: agoraIso,
      ultimo_fechamento_em: arm.ultimoFechamentoEm || null,
      ultimo_valor_distribuido:
        typeof arm.ultimoValorDistribuido === 'number' ? arm.ultimoValorDistribuido : null,
      ultimo_total_pontos:
        typeof arm.ultimoTotalPontos === 'number' ? arm.ultimoTotalPontos : null,
    });
    invalidarCacheReconciliacaoPontos();
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/fechar-mes-monetizacao', exigirAdmin, async (req, res) => {
    const arm = obterFundoMonetizacaoArmazenado();
    const { receitaPlanosMes, percentualFundo } = req.body ?? {};
    if (receitaPlanosMes !== undefined && receitaPlanosMes !== null && receitaPlanosMes !== '') {
      const receitaInformada = Number(Number(receitaPlanosMes).toFixed(2));
      if (!Number.isFinite(receitaInformada) || receitaInformada < 0) {
        return res.status(400).json({ erro: 'Valor inválido para receita dos planos Ouro/Rubi.' });
      }
      arm.receitaPlanosMes = receitaInformada;
    }
    if (percentualFundo !== undefined && percentualFundo !== null && percentualFundo !== '') {
      const pctNum = Number(Number(percentualFundo).toFixed(2));
      if (!Number.isFinite(pctNum) || pctNum < 1 || pctNum > 100) {
        return res.status(400).json({ erro: 'A porcentagem do bolo deve ficar entre 1% e 100%.' });
      }
      arm.percentualFundo = pctNum;
    }
    const pctFundo = normalizarPercentualFundo(arm.percentualFundo);
    const fundoDistribuivel = Number((Math.max(0, arm.receitaPlanosMes) * (pctFundo / 100)).toFixed(2));
    const totalPontos = calcularTotalPontosMes();
    if (fundoDistribuivel <= 0) {
      return res.status(400).json({
        erro: `Informe quanto entrou dos planos Ouro/Rubi no mês para calcular os ${pctFundo}% do bolo.`,
      });
    }
    if (totalPontos <= 0) {
      return res.status(400).json({
        erro: 'Nenhum usuário cadastrado acumulou pontos neste mês para dividir o fundo.',
      });
    }

    const mesRef = arm.mesReferencia || mesAtualIndaiatuba();
    const agoraIso = new Date().toISOString();
    const pagamentos = obterListaPagamentos();

    const processarConta = async (
      conta: {
        id: string;
        saldo: number;
        pontosMes?: number;
        extrato?: MovimentoSaldo[];
      },
      nomeConta: string
    ) => {
      const pts = Math.max(0, Math.floor(Number(conta.pontosMes || 0)));
      if (pts <= 0) {
        conta.pontosMes = 0;
        return;
      }
      const valorRateio = Number(((fundoDistribuivel / totalPontos) * pts).toFixed(2));
      if (valorRateio > 0) {
        conta.saldo = Number(((conta.saldo || 0) + valorRateio).toFixed(2));
        adicionarMovimentoExtrato(conta, {
          origem: 'Views',
          descricao: `Fechamento ${mesRef} · Rateio ${pctFundo}% planos Ouro/Rubi (${pts} pts)`,
          valor: valorRateio,
          unidade: 'BRL',
          status: 'liberado',
          data: agoraIso,
        });
        pagamentos.unshift({
          id: `rateio-${Date.now()}-${conta.id.slice(-4)}`,
          monetizadorId: conta.id,
          monetizadorNome: nomeConta,
          tipo: 'bonus',
          valor: valorRateio,
          observacao: `Fechamento mensal (${pts} pts de ${totalPontos} pts)`.slice(0, 120),
          status: 'pago',
          criadoEm: agoraIso,
        });
        await atualizarUsuarioSupabase(conta.id, { saldo: conta.saldo });
      }
      conta.pontosMes = 0;
    };

    for (const m of obterListaMonetizadores()) {
      await processarConta(m, m.nome);
    }
    for (const cAuth of obterListaComerciosAuth()) {
      const comObj = dbCache.comercios.find((c) => c.id === cAuth.id);
      await processarConta(cAuth, comObj?.nome || cAuth.login || cAuth.email);
    }

    arm.ultimoFechamentoEm = agoraIso;
    arm.ultimoValorDistribuido = fundoDistribuivel;
    arm.ultimoTotalPontos = totalPontos;
    arm.receitaPlanosMes = 0;
    arm.percentualFundo = pctFundo;
    arm.mesReferencia = mesAtualIndaiatuba();
    arm.atualizadoEm = agoraIso;

    addTempoReal(
      `Fechamento do mês concluído: R$ ${fundoDistribuivel.toFixed(2).replace('.', ',')} (${pctFundo}% dos planos) divididos por pontos!`
    );
    saveDb(dbCache);
    await salvarFundoMonetizacaoSupabase({
      id: `fundo-${arm.mesReferencia}`,
      mes_referencia: arm.mesReferencia,
      receita_planos_mes: 0,
      percentual_fundo: pctFundo,
      atualizado_em: agoraIso,
      ultimo_fechamento_em: agoraIso,
      ultimo_valor_distribuido: fundoDistribuivel,
      ultimo_total_pontos: totalPontos,
    });
    invalidarCacheReconciliacaoPontos();
    return res.json(await montarResumoAdm());
  });

  const atualizarStatusServicoAdm = async (
    id: string,
    params: { statusValido?: 'aprovado' | 'rejeitado' | 'pendente'; planoValido?: 'basico' | 'ouro' | 'rubi' }
  ): Promise<{ ok: true } | { ok: false; statusCode: number; erro: string }> => {
    const { statusValido, planoValido } = params;
    const lista = obterListaServicosLocal();
    const local = lista.find((s) => s.id === id);

    if (supabaseAtivo()) {
      const update: Partial<ServicoSupabaseRow> = {};
      if (statusValido) update.status_aprovacao = statusValido;
      if (planoValido) update.plano_destaque = planoValido;
      const resSupa = await atualizarServicoSupabase(id, update);
      if (!resSupa.ok) {
        return {
          ok: false,
          statusCode: 400,
          erro: resSupa.erro || 'Erro ao atualizar serviço no Supabase.',
        };
      }
      if ((resSupa.linhas ?? 0) === 0) {
        const existeSupa = await buscarServicoPorIdSupabase(id);
        if (existeSupa) {
          return {
            ok: false,
            statusCode: 400,
            erro: 'Não foi possível atualizar o serviço no Supabase. Verifique as permissões da tabela servicos.',
          };
        }
        if (!local) {
          return { ok: false, statusCode: 404, erro: 'Serviço não encontrado no Supabase.' };
        }
      }
    } else if (!local) {
      return { ok: false, statusCode: 404, erro: 'Serviço não encontrado.' };
    }

    if (local) {
      if (statusValido) local.statusAprovacao = statusValido;
      if (planoValido) local.planoDestaque = planoValido;
      saveDb(dbCache);
    }
    return { ok: true };
  };

  const atualizarStatusRepresentanteAdm = async (
    id: string,
    statusAprovacao: 'aprovado' | 'rejeitado' | 'pendente',
    extra?: { codigo?: string; login?: string; motivoRecusa?: string }
  ): Promise<{ ok: true } | { ok: false; statusCode: number; erro: string }> => {
    if (!supabaseAtivo()) {
      return {
        ok: false,
        statusCode: 502,
        erro: 'Supabase não configurado no servidor (SUPABASE_SERVICE_ROLE_KEY ausente).',
      };
    }

    const agoraIso = new Date().toISOString();
    const codigoExtra = typeof extra?.codigo === 'string' ? extra.codigo.trim().toUpperCase() : '';
    const loginExtra = typeof extra?.login === 'string' ? extra.login.trim().toLowerCase() : '';
    const motivoLimpo =
      typeof extra?.motivoRecusa === 'string' && extra.motivoRecusa.trim()
        ? extra.motivoRecusa.trim().slice(0, 240)
        : null;

    const locais = obterRepresentantesLocal();
    let local =
      locais.find((r) => r.id === id) ||
      (codigoExtra ? locais.find((r) => r.codigo.toUpperCase() === codigoExtra) : undefined) ||
      (loginExtra ? locais.find((r) => (r.login || '').toLowerCase() === loginExtra) : undefined);

    let usuarioIdReal =
      local?.usuarioId && ehUuidValido(local.usuarioId) ? local.usuarioId : '';

    let rowSupa = await buscarRepresentanteFlexivelSupabase({
      id,
      codigo: codigoExtra || local?.codigo,
      login: loginExtra || local?.login,
      email: local?.email,
      usuarioId: usuarioIdReal || undefined,
    });

    if (!rowSupa) {
      await garantirMigracaoRepresentantesSupabase(true);
      rowSupa = await buscarRepresentanteFlexivelSupabase({
        id,
        codigo: codigoExtra || local?.codigo,
        login: loginExtra || local?.login,
        email: local?.email,
        usuarioId: usuarioIdReal || undefined,
      });
    }

    if (!rowSupa) {
      return {
        ok: false,
        statusCode: 404,
        erro: 'Representante não encontrado na tabela representantes do Supabase.',
      };
    }

    const dadosBase = converterRowParaRepresentante(rowSupa);
    const codigoReal = (codigoExtra || dadosBase.codigo || '').trim().toUpperCase();
    const loginReal = (loginExtra || dadosBase.login || rowSupa.login || '')
      .trim()
      .toLowerCase();
    const emailReal = (dadosBase.email || rowSupa.email || '').trim().toLowerCase();

    if (rowSupa.usuario_id && ehUuidValido(String(rowSupa.usuario_id))) {
      usuarioIdReal = String(rowSupa.usuario_id);
    }

    // Sincroniza usuário vinculado em `usuarios` sem nunca usar id sintético rep-...
    let userSupaExistente = usuarioIdReal
      ? await buscarUsuarioPorIdSupabase(usuarioIdReal)
      : null;
    if (!userSupaExistente && (loginReal || emailReal)) {
      const buscaLogin = await buscarUsuarioPorLoginOuEmailSupabase(loginReal || emailReal);
      if (buscaLogin.row) {
        userSupaExistente = buscaLogin.row;
        usuarioIdReal = buscaLogin.row.id;
      }
    }

    // Sincroniza usuário vinculado em `usuarios` APENAS quando for conta-sombra exclusiva de Representante
    // (nunca sobrescreve o status de um Monetizador real aprovado/pendente/recusado!)
    if (userSupaExistente && ehContaSombraRepresentante(userSupaExistente, rowSupa)) {
      await atualizarUsuarioSupabaseResultado(userSupaExistente.id, {
        status_aprovacao: statusAprovacao,
      });
    }

    const camposUpdate: Partial<RepresentanteSupabaseRow> = {
      status: statusAprovacao === 'rejeitado' ? 'recusado' : statusAprovacao,
      status_aprovacao: statusAprovacao,
      aprovado: statusAprovacao === 'aprovado',
      ativo: statusAprovacao === 'aprovado',
      aprovado_em: statusAprovacao === 'aprovado' ? agoraIso : null,
      recusado_em: statusAprovacao === 'rejeitado' ? agoraIso : null,
      motivo_recusa: statusAprovacao === 'rejeitado' ? motivoLimpo : null,
      ...(usuarioIdReal && ehUuidValido(usuarioIdReal) ? { usuario_id: usuarioIdReal } : {}),
    };

    const resSupa = await atualizarRepresentanteSupabase(
      {
        id: rowSupa.id ? String(rowSupa.id) : id,
        codigo: codigoReal,
        login: loginReal,
        usuarioId: usuarioIdReal,
      },
      camposUpdate
    );

    if (!resSupa.ok || (resSupa.linhas ?? 0) === 0 || !resSupa.row) {
      return {
        ok: false,
        statusCode: 400,
        erro: resSupa.erro || 'Não foi possível atualizar o registro na tabela representantes do Supabase.',
      };
    }

    const atualizado = converterRowParaRepresentante(resSupa.row);
    if (local) {
      Object.assign(local, atualizado);
    } else {
      locais.unshift(atualizado);
    }
    saveDb(dbCache);

    return { ok: true };
  };

  app.post('/api/adm/cadastros/:tipo/:id/status', exigirAdmin, async (req, res) => {
    try {
      const tipo = String(req.params.tipo || '').trim();
      const id = String(req.params.id || '').trim();
      const { status } = req.body ?? {};
      if (status !== 'aprovado' && status !== 'pendente' && status !== 'rejeitado') {
        return res.status(400).json({ erro: 'Status inválido.' });
      }

      if (tipo === 'comercio') {
        const agoraIso = new Date().toISOString();
        let comercio = dbCache.comercios.find((c) => c.id === id);
        let usuarioSupaApos: UsuarioSupabaseRow | null = null;
        if (supabaseAtivo()) {
          const resSupa = await atualizarUsuarioSupabaseResultado(id, {
            status_aprovacao: status,
          });
          if (!resSupa.ok) {
            return res
              .status(400)
              .json({ erro: resSupa.erro || 'Erro ao atualizar comércio no Supabase.' });
          }
          if (resSupa.linhas === 0) {
            const existeSupa = await buscarUsuarioPorIdSupabase(id);
            if (existeSupa) {
              return res.status(400).json({
                erro: 'Não foi possível atualizar o comércio no Supabase. Verifique as permissões da tabela usuarios.',
              });
            }
            if (!comercio) {
              return res.status(404).json({ erro: 'Comércio não encontrado no Supabase.' });
            }
          }
          usuarioSupaApos = await buscarUsuarioPorIdSupabase(id);
        } else if (!comercio) {
          return res.status(404).json({ erro: 'Comércio não encontrado.' });
        }

        if (!comercio && usuarioSupaApos) {
          comercio = converterRowParaComercio(usuarioSupaApos);
          dbCache.comercios.unshift(comercio);
        }

        if (comercio) {
          comercio.statusAprovacao = status;
          if (status === 'aprovado') {
            addTempoReal(`Cadastro aprovado no Portal: ${comercio.nome}`);
          } else {
            comercio.planoDestaque = undefined;
          }
          saveDb(dbCache);
        }

        if (status === 'aprovado') {
          await ativarPlanosParaComercioAprovado({
            comercioId: id,
            usuarioRow: usuarioSupaApos,
            comercioLocal: comercio,
            agoraIso,
            forcarRubiSeIndaNews: true,
          });
        } else {
          const todosPedidos = await listarTodosPedidosPlanosSincronizados();
          const dig = normalizarDigitsWhatsapp(comercio?.whatsapp || usuarioSupaApos?.whatsapp || '');
          const nomeL = (comercio?.nome || usuarioSupaApos?.nome || '').trim().toLowerCase();
          const pedidosRel = todosPedidos.filter(
            (p) =>
              p.comercioId === id ||
              p.usuarioId === id ||
              (!p.comercioId &&
                !p.usuarioId &&
                ((dig.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === dig) ||
                  (nomeL && (p.nomeComercio || '').trim().toLowerCase() === nomeL)))
          );
          const regPed = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
          if (!Array.isArray(regPed.pedidosPlanos)) regPed.pedidosPlanos = [];
          const novoStatusPed = status === 'rejeitado' ? 'recusado' : 'aguardando_pagamento';
          for (const p of pedidosRel) {
            if (normalizarStatusPedidoPlano(p.status) === 'ativo') {
              if (supabaseAtivo()) {
                await atualizarPedidoPlanoSupabase(p.id, {
                  status: novoStatusPed,
                  pago: false,
                  ativado_em: null,
                  vencimento_em: null,
                  atualizado_em: agoraIso,
                });
              }
              const lp = regPed.pedidosPlanos.find((x) => x.id === p.id);
              if (lp) {
                lp.status = novoStatusPed;
                lp.pago = false;
                lp.ativadoEm = undefined;
                lp.vencimentoEm = undefined;
                lp.atualizadoEm = agoraIso;
              }
              const todasCom = await listarTodasComissoesSincronizadas();
              for (const com of todasCom.filter((c) => c.pedidoPlanoId === p.id)) {
                if (supabaseAtivo()) await excluirComissaoRepresentanteSupabase(com.id);
                const locaisCom = obterComissoesLocal();
                const idx = locaisCom.findIndex((l) => l.id === com.id);
                if (idx >= 0) locaisCom.splice(idx, 1);
              }
            }
          }
          saveDb(dbCache);
        }

        return res.json(await montarResumoAdm());
      }

      if (tipo === 'monetizador') {
        const lista = obterListaMonetizadores();
        const mon = lista.find((m) => m.id === id);
        if (supabaseAtivo()) {
          const resSupa = await atualizarUsuarioSupabaseResultado(id, {
            status_aprovacao: status,
          });
          if (!resSupa.ok) {
            return res
              .status(400)
              .json({ erro: resSupa.erro || 'Erro ao atualizar monetizador no Supabase.' });
          }
          if (resSupa.linhas === 0) {
            const existeSupa = await buscarUsuarioPorIdSupabase(id);
            if (existeSupa) {
              return res.status(400).json({
                erro: 'Não foi possível atualizar o monetizador no Supabase. Verifique as permissões da tabela usuarios.',
              });
            }
            if (!mon) {
              return res.status(404).json({ erro: 'Monetizador não encontrado no Supabase.' });
            }
          }
        } else if (!mon) {
          return res.status(404).json({ erro: 'Monetizador não encontrado.' });
        }

        if (mon) {
          mon.statusAprovacao = status;
          if (status === 'aprovado') {
            addTempoReal(`Monetizador aprovado: ${mon.nome}`);
          }
          saveDb(dbCache);
        }
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'servico') {
        const resultado = await atualizarStatusServicoAdm(id, { statusValido: status });
        if (!resultado.ok) {
          return res.status(resultado.statusCode).json({ erro: resultado.erro });
        }
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'representante') {
        const { codigo, login, motivoRecusa } = req.body ?? {};
        const resultado = await atualizarStatusRepresentanteAdm(id, status, {
          codigo: typeof codigo === 'string' ? codigo : undefined,
          login: typeof login === 'string' ? login : undefined,
          motivoRecusa: typeof motivoRecusa === 'string' ? motivoRecusa : undefined,
        });
        if (!resultado.ok) {
          return res.status(resultado.statusCode).json({ erro: resultado.erro });
        }
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'especialista') {
        const esp = await buscarEspecialistaPorId(id);
        if (!esp) {
          return res.status(404).json({ erro: 'Especialista não encontrado.' });
        }
        const atualizado: EspecialistaSupabaseRecord = {
          ...esp,
          statusAprovacao: status,
          pagamentoConfirmado: status === 'aprovado',
          aprovadoEm: status === 'aprovado' ? new Date().toISOString() : undefined,
          recusadoEm: status === 'rejeitado' ? new Date().toISOString() : undefined,
        };
        const salvo = await persistirEspecialista(atualizado);
        if (!salvo.ok) {
          return res.status(500).json({ erro: salvo.erro || 'Falha ao atualizar especialista.' });
        }
        return res.json(await montarResumoAdm());
      }

      return res.status(400).json({ erro: 'Tipo de cadastro inválido.' });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar status no servidor.',
      });
    }
  });

  app.delete('/api/adm/cadastros/:tipo/:id', exigirAdmin, async (req, res) => {
    try {
      const tipo = String(req.params.tipo || '').trim();
      const id = String(req.params.id || '').trim();
      const codigo =
        typeof req.query.codigo === 'string'
          ? req.query.codigo
          : typeof req.body?.codigo === 'string'
            ? req.body.codigo
            : '';
      const login =
        typeof req.query.login === 'string'
          ? req.query.login
          : typeof req.body?.login === 'string'
            ? req.body.login
            : '';

      if (tipo === 'representante') {
        if (supabaseAtivo()) {
          const resDel = await excluirRepresentanteSupabase({ id, codigo, login });
          if (!resDel.ok) {
            return res.status(400).json({ erro: resDel.erro || 'Erro ao excluir representante.' });
          }
        }
        const reg = dbCache as unknown as {
          representantes?: RepresentantePerfil[];
          sessoesRepresentantes?: SessaoPersistenteRepresentante[];
        };
        if (Array.isArray(reg.representantes)) {
          const codUpper = codigo.trim().toUpperCase();
          const loginLower = login.trim().toLowerCase();
          reg.representantes = reg.representantes.filter((r) => {
            if (r.id === id) return false;
            if (codUpper && r.codigo.toUpperCase() === codUpper) return false;
            if (loginLower && (r.login || '').toLowerCase() === loginLower) return false;
            return true;
          });
        }
        if (Array.isArray(reg.sessoesRepresentantes)) {
          const codUpper = codigo.trim().toUpperCase();
          reg.sessoesRepresentantes = reg.sessoesRepresentantes.filter(
            (s) => s.repId !== id && (!codUpper || s.codigo.toUpperCase() !== codUpper)
          );
        }
        delete obterMapaCodigosIndicacaoCache()[`rep:${id}`];
        saveDb(dbCache);
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'comercio') {
        const repsVinculadosCom = await listarTodosRepresentantesSincronizados().catch(() => []);
        const comAlvo = dbCache.comercios.find((c) => c.id === id);
        const temOutroPapelCom = repsVinculadosCom.some(
          (r) =>
            (r.usuarioId && r.usuarioId === id) ||
            (comAlvo &&
              saoMesmaPessoaCriterios(
                { ids: [comAlvo.id], login: comAlvo.loginCriado, whatsapp: comAlvo.whatsapp },
                { ids: [r.usuarioId, r.id], login: r.login, email: r.email, whatsapp: r.whatsapp }
              ))
        );
        if (supabaseAtivo() && !temOutroPapelCom) {
          const resDel = await excluirUsuarioSupabase(id);
          if (!resDel.ok) {
            return res.status(400).json({ erro: resDel.erro || 'Erro ao excluir comércio.' });
          }
        }
        const reg = dbCache as unknown as {
          comerciosAuth?: Array<{ id: string }>;
          comerciosUsuarios?: ComercioAuthArmazenado[];
          pedidosPlanos?: PedidoPlano[];
          sessoesUsuarios?: SessaoPersistenteUsuario[];
          servicos?: ServicoAutonomo[];
        };
        dbCache.comercios = dbCache.comercios.filter((c) => c.id !== id);
        dbCache.publicacoes = dbCache.publicacoes.filter(
          (p) => p.usuarioId !== id && p.comercioId !== id
        );
        if (Array.isArray(reg.comerciosAuth)) {
          reg.comerciosAuth = reg.comerciosAuth.filter((u) => u.id !== id);
        }
        if (Array.isArray(reg.comerciosUsuarios)) {
          reg.comerciosUsuarios = reg.comerciosUsuarios.filter((u) => u.id !== id);
        }
        if (Array.isArray(reg.pedidosPlanos)) {
          reg.pedidosPlanos = reg.pedidosPlanos.filter(
            (p) => p.id !== id && p.comercioId !== id && p.usuarioId !== id
          );
        }
        if (!temOutroPapelCom) {
          if (Array.isArray(reg.sessoesUsuarios)) {
            reg.sessoesUsuarios = reg.sessoesUsuarios.filter((s) => s.usuarioId !== id);
          }
          if (Array.isArray(reg.servicos)) {
            reg.servicos = reg.servicos.filter((s) => s.usuarioId !== id);
          }
        }
        invalidarCacheReconciliacaoPontos();
        saveDb(dbCache);
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'monetizador') {
        const lista = obterListaMonetizadores();
        const monAlvo = lista.find((m) => m.id === id);
        const [repsVinculadosMon, srvsVinculadosMon] = await Promise.all([
          listarTodosRepresentantesSincronizados().catch(() => []),
          supabaseAtivo()
            ? listarServicosSupabase().catch(() => null).then((r) => r || [])
            : Promise.resolve([]),
        ]);
        const userSupaMon = supabaseAtivo()
          ? await buscarUsuarioPorIdSupabase(id).catch(() => null)
          : null;
        const identidadeMon = {
          ids: [id],
          login: monAlvo?.login || userSupaMon?.login || login || undefined,
          email: monAlvo?.email || userSupaMon?.email || undefined,
          whatsapp: monAlvo?.whatsapp || userSupaMon?.whatsapp || undefined,
        };
        const temRepVinculado = repsVinculadosMon.some((r) =>
          saoMesmaPessoaCriterios(identidadeMon, {
            ids: [r.usuarioId, r.id],
            login: r.login,
            email: r.email,
            whatsapp: r.whatsapp,
          })
        );
        const temSrvVinculado =
          obterListaServicosLocal().some((s) => s.usuarioId === id) ||
          srvsVinculadosMon.some((s) => s.usuario_id === id);

        if (temRepVinculado || temSrvVinculado) {
          // Mantém a conta da pessoa intacta para os outros papéis e oculta apenas o papel Monetizador
          obterMapaPapeisMonetizador()[id] = {
            solicitado: false,
            criadoEm: monAlvo?.criadoEm || userSupaMon?.data_cadastro || new Date().toISOString(),
          };
          saveDb(dbCache);
          return res.json(await montarResumoAdm());
        }

        if (supabaseAtivo()) {
          const resDel = await excluirUsuarioSupabase(id);
          if (!resDel.ok) {
            return res.status(400).json({ erro: resDel.erro || 'Erro ao excluir monetizador.' });
          }
        }
        const reg = dbCache as unknown as {
          monetizadores?: MonetizadorArmazenado[];
          pedidosPlanos?: PedidoPlano[];
          sessoesUsuarios?: SessaoPersistenteUsuario[];
          servicos?: ServicoAutonomo[];
        };
        reg.monetizadores = lista.filter((m) => m.id !== id);
        dbCache.publicacoes = dbCache.publicacoes.filter((p) => p.usuarioId !== id);
        if (Array.isArray(reg.pedidosPlanos)) {
          reg.pedidosPlanos = reg.pedidosPlanos.filter(
            (p) => p.id !== id && p.comercioId !== id && p.usuarioId !== id
          );
        }
        if (Array.isArray(reg.sessoesUsuarios)) {
          reg.sessoesUsuarios = reg.sessoesUsuarios.filter((s) => s.usuarioId !== id);
        }
        delete obterMapaPapeisMonetizador()[id];
        delete obterMapaCodigosIndicacaoCache()[`usr:${id}`];
        invalidarCacheReconciliacaoPontos();
        saveDb(dbCache);
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'servico') {
        const reg = dbCache as unknown as { servicos?: ServicoAutonomo[] };
        if (Array.isArray(reg.servicos)) {
          reg.servicos = reg.servicos.filter((s) => s.id !== id);
          saveDb(dbCache);
        }
        if (supabaseAtivo()) {
          await excluirServicoSupabase(id);
        }
        delete obterMapaCodigosIndicacaoCache()[`srv:${id}`];
        return res.json(await montarResumoAdm());
      }

      if (tipo === 'especialista') {
        const listaEsp = obterListaEspecialistasDbCache();
        const regEsp = dbCache as unknown as { especialistas?: EspecialistaSupabaseRecord[] };
        regEsp.especialistas = listaEsp.filter((e) => e.id !== id);
        delete obterMapaCodigosIndicacaoCache()[`esp:${id}`];
        saveDb(dbCache);
        if (supabaseAtivo()) {
          const resDel = await excluirEspecialistaSupabase(id);
          if (!resDel.ok) {
            return res.status(400).json({ erro: resDel.erro || 'Erro ao excluir especialista.' });
          }
        }
        return res.json(await montarResumoAdm());
      }

      return res.status(400).json({ erro: 'Tipo de cadastro inválido para exclusão.' });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao excluir cadastro.',
      });
    }
  });

  app.post('/api/adm/monetizadores/:id/pagamento', exigirAdmin, async (req, res) => {
    const { id } = req.params;
    const { tipo, valor, observacao } = req.body ?? {};
    const valorNum = Number(valor);
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      return res.status(400).json({ erro: 'Informe um valor válido maior que zero.' });
    }
    const lista = obterListaMonetizadores();
    let mon = lista.find((m) => m.id === id);
    const hoje = dataHojeIndaiatuba();
    if (!mon) {
      const rowSupa = await buscarUsuarioPorIdSupabase(id);
      if (rowSupa && rowSupa.tipo === 'Monetizador') {
        mon = converterRowParaMonetizador(rowSupa, hoje);
        lista.unshift(mon);
      }
    }
    if (!mon) {
      return res.status(404).json({ erro: 'Monetizador não encontrado.' });
    }

    const modo = tipo === 'bonus' ? 'bonus' : 'pagamento';
    if (modo === 'pagamento') {
      const pendenteAtual = Number(mon.saldoPendente || 0);
      if (pendenteAtual >= valorNum) {
        mon.saldoPendente = Number((pendenteAtual - valorNum).toFixed(2));
      } else if ((mon.saldo || 0) >= valorNum) {
        mon.saldo = Number(((mon.saldo || 0) - valorNum).toFixed(2));
      } else {
        return res.status(400).json({ erro: 'O valor do pagamento excede o saldo atual.' });
      }
      adicionarMovimentoExtrato(mon, {
        origem: 'Views',
        descricao:
          typeof observacao === 'string' && observacao.trim()
            ? `Pagamento Pix ADM: ${observacao.trim()}`
            : 'Pagamento via Pix confirmado pelo ADM',
        valor: -valorNum,
        status: 'liberado',
      });
    } else {
      mon.saldo = Number(((mon.saldo || 0) + valorNum).toFixed(2));
      adicionarMovimentoExtrato(mon, {
        origem: 'Views',
        descricao:
          typeof observacao === 'string' && observacao.trim()
            ? observacao.trim()
            : 'Bônus creditado pelo ADM',
        valor: valorNum,
        status: 'liberado',
      });
    }

    const pagamentos = obterListaPagamentos();
    const registro: PagamentoMonetizador = {
      id: `pag-${Date.now()}`,
      monetizadorId: mon.id,
      monetizadorNome: mon.nome,
      tipo: modo,
      valor: Number(valorNum.toFixed(2)),
      observacao: typeof observacao === 'string' ? observacao.trim().slice(0, 120) : undefined,
      status: 'pago',
      criadoEm: new Date().toISOString(),
    };
    pagamentos.unshift(registro);
    saveDb(dbCache);
    await atualizarUsuarioSupabase(mon.id, { saldo: mon.saldo });
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/pedidos-planos/:id/status', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const { status } = req.body ?? {};
      if (
        status !== 'aguardando_pagamento' &&
        status !== 'ativo' &&
        status !== 'recusado' &&
        status !== 'pendente' &&
        status !== 'pago' &&
        status !== 'cancelado'
      ) {
        return res.status(400).json({ erro: 'Status de pedido inválido.' });
      }
      const statusNorm = normalizarStatusPedidoPlano(status);
      const todos = await listarTodosPedidosPlanosSincronizados();
      const pedido = todos.find((p) => p.id === id);
      if (!pedido) {
        return res.status(404).json({ erro: 'Pedido não encontrado.' });
      }

      const agoraIso = new Date().toISOString();
      const planoNormPed = identificarPlanoTipo(pedido.plano);
      const vencimentoIso =
        statusNorm === 'ativo'
          ? calcularVencimentoPlanoIso(agoraIso, planoNormPed)
          : null;
      const statusBanco =
        status === 'cancelado' ? 'cancelado' : statusNorm;
      const pagoBanco = statusNorm === 'ativo';
      if (supabaseAtivo()) {
        const camposUpdate: Partial<PedidoPlanoSupabaseRow> = {
          status: statusBanco,
          pago: pagoBanco,
          atualizado_em: agoraIso,
          ...(statusNorm === 'ativo'
            ? { ativado_em: agoraIso, vencimento_em: vencimentoIso }
            : {}),
        };
        const resSupa = await atualizarPedidoPlanoSupabase(id, camposUpdate);
        if (!resSupa.ok) {
          return res.status(400).json({
            erro: resSupa.erro || 'Erro ao atualizar pedido de plano no Supabase.',
          });
        }
        if ((resSupa.linhas ?? 0) === 0) {
          const linhaCompleta: PedidoPlanoSupabaseRow = {
            id: pedido.id,
            comercio_id: pedido.comercioId || null,
            usuario_id: pedido.usuarioId || null,
            nome_comercio: pedido.nomeComercio,
            whatsapp: pedido.whatsapp,
            plano: pedido.plano,
            plano_tipo: pedido.planoTipo || planoNormPed,
            valor: pedido.valor,
            forma_pagamento: pedido.formaPagamento,
            representante_codigo: pedido.representanteCodigo || null,
            status: statusBanco,
            pago: pagoBanco,
            catalogo: pedido.catalogo || [],
            criado_em: pedido.criadoEm,
            ativado_em: statusNorm === 'ativo' ? agoraIso : pedido.ativadoEm || null,
            vencimento_em: statusNorm === 'ativo' ? vencimentoIso : pedido.vencimentoEm || null,
            atualizado_em: agoraIso,
          };
          const reSave = await salvarPedidoPlanoSupabase(linhaCompleta);
          if (!reSave.ok) {
            return res.status(400).json({
              erro: reSave.erro || 'Não foi possível salvar atualização do pedido no Supabase.',
            });
          }
        }
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) {
        reg.pedidosPlanos = [];
      }
      let pedidoLocal = reg.pedidosPlanos.find((p) => p.id === id);
      if (!pedidoLocal) {
        pedidoLocal = { ...pedido };
        reg.pedidosPlanos.unshift(pedidoLocal);
      }
      pedidoLocal.status = statusNorm;
      pedidoLocal.pago = pagoBanco;
      pedidoLocal.atualizadoEm = agoraIso;
      if (statusNorm === 'ativo') {
        pedidoLocal.ativadoEm = agoraIso;
        pedidoLocal.vencimentoEm = vencimentoIso || undefined;
      } else {
        pedidoLocal.vencimentoEm = undefined;
      }
      saveDb(dbCache);

      if (statusNorm === 'ativo') {
        const planoNorm = identificarPlanoTipo(pedidoLocal.plano);
        let repCodigo = pedidoLocal.representanteCodigo;
        let comId = pedidoLocal.comercioId || pedidoLocal.usuarioId;
        let indicadoPorCodigo: string | undefined;
        const digitos = normalizarDigitsWhatsapp(pedidoLocal.whatsapp);
        const comLocal = dbCache.comercios.find(
          (c) =>
            (comId && c.id === comId) ||
            (digitos.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digitos)
        );
        if (comLocal) {
          comId = comId || comLocal.id;
          repCodigo = repCodigo || comLocal.representanteCodigo || undefined;
          pedidoLocal.comercioId = pedidoLocal.comercioId || comLocal.id;
          comLocal.statusAprovacao = 'aprovado';
          comLocal.planoDestaque = escolherMaiorPlano(comLocal.planoDestaque, planoNorm);
        }
        if (supabaseAtivo()) {
          const usuariosSupa = await listarUsuariosSupabase();
          const encontrado = (usuariosSupa || []).find(
            (u) =>
              (comId && u.id === comId) ||
              (digitos.length >= 8 && normalizarDigitsWhatsapp(u.whatsapp) === digitos)
          );
          if (encontrado) {
            comId = comId || encontrado.id;
            repCodigo = repCodigo || encontrado.representante_codigo || undefined;
            indicadoPorCodigo = encontrado.indicado_por || undefined;
            if (!pedidoLocal.comercioId && (encontrado.tipo === 'Comercio' || encontrado.tipo === 'Colunista')) {
              pedidoLocal.comercioId = encontrado.id;
            }
            if (!pedidoLocal.usuarioId) {
              pedidoLocal.usuarioId = encontrado.id;
            }
            if (
              (encontrado.tipo === 'Comercio' || encontrado.tipo === 'Colunista') &&
              encontrado.status_aprovacao !== 'aprovado'
            ) {
              await atualizarUsuarioSupabaseResultado(encontrado.id, {
                status_aprovacao: 'aprovado',
              });
            }
            await atualizarPedidoPlanoSupabase(id, {
              comercio_id: pedidoLocal.comercioId || null,
              usuario_id: pedidoLocal.usuarioId || null,
            });
          }
        }
        saveDb(dbCache);
        addTempoReal(
          `${planoNorm === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'} ativado para ${pedidoLocal.nomeComercio}!`
        );

        let comissaoRepGerada = false;
        const repCodigoNorm = String(repCodigo || '').trim().toUpperCase();
        if (repCodigoNorm && repCodigoNorm.startsWith('REP-')) {
          const todasComExist = await listarTodasComissoesSincronizadas();
          if (todasComExist.some((c) => c.pedidoPlanoId === pedidoLocal.id)) {
            comissaoRepGerada = true;
          } else {
            const comissaoRep = await gerarComissaoParaVendaPlano({
              representanteCodigo: repCodigoNorm,
              comercioId: comId || pedidoLocal.id,
              comercioNome: pedidoLocal.nomeComercio,
              pedidoPlanoId: pedidoLocal.id,
              plano: planoNorm,
            });
            comissaoRepGerada = Boolean(comissaoRep);
          }
        }
        // Regra: Bônus Comércio só vale se NÃO houver representante aprovado na venda
        if (!comissaoRepGerada && indicadoPorCodigo) {
          await gerarBonusComercioPorIndicacao({
            indicadorCodigo: indicadoPorCodigo,
            comercioId: comId || pedidoLocal.id,
            comercioNome: pedidoLocal.nomeComercio,
            pedidoPlanoId: pedidoLocal.id,
            plano: planoNorm,
          });
        }
      } else {
        // Pedido pendente, cancelado ou recusado não gera comissão
        const todasCom = await listarTodasComissoesSincronizadas();
        const comissoesDoPedido = todasCom.filter((c) => c.pedidoPlanoId === id);
        for (const com of comissoesDoPedido) {
          if (supabaseAtivo()) {
            await excluirComissaoRepresentanteSupabase(com.id);
          }
          const locais = obterComissoesLocal();
          const idx = locais.findIndex((l) => l.id === com.id);
          if (idx >= 0) locais.splice(idx, 1);
        }
        saveDb(dbCache);
      }

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar pedido de plano.',
      });
    }
  });

  app.delete('/api/adm/pedidos-planos/:id', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) {
        return res.status(400).json({ erro: 'ID do pedido inválido.' });
      }
      const todos = await listarTodosPedidosPlanosSincronizados();
      const pedido = todos.find((p) => p.id === id);
      if (!pedido) {
        return res.status(404).json({ erro: 'Pedido não encontrado.' });
      }
      if (normalizarStatusPedidoPlano(pedido.status) === 'ativo') {
        return res.status(400).json({
          erro: 'Pedido Ativo não pode ser excluído diretamente. Use Cancelar plano.',
        });
      }

      if (supabaseAtivo()) {
        const resDel = await excluirPedidoPlanoSupabase(id);
        if (!resDel.ok) {
          return res.status(502).json({
            erro: resDel.erro || 'Não foi possível excluir o pedido no Supabase.',
          });
        }
      }

      // Remover eventuais comissões associadas ao pedido excluído
      const todasCom = await listarTodasComissoesSincronizadas();
      const comissoesDoPedido = todasCom.filter((c) => c.pedidoPlanoId === id);
      for (const com of comissoesDoPedido) {
        if (supabaseAtivo()) {
          await excluirComissaoRepresentanteSupabase(com.id);
        }
        const locais = obterComissoesLocal();
        const idx = locais.findIndex((l) => l.id === com.id);
        if (idx >= 0) locais.splice(idx, 1);
      }

      // Remove exclusivamente este pedido; não toca em comércio, login, outros pedidos, vídeos, catálogos ou anúncios
      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (Array.isArray(reg.pedidosPlanos)) {
        reg.pedidosPlanos = reg.pedidosPlanos.filter((p) => p.id !== id);
      }
      saveDb(dbCache);

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao excluir pedido de plano.',
      });
    }
  });

  app.post('/api/adm/pedidos-planos/cancelar-plano', exigirAdmin, async (req, res) => {
    try {
      const { pedidoId, comercioId } = req.body ?? {};
      const pedIdLimpo = typeof pedidoId === 'string' ? pedidoId.trim() : '';
      const comIdLimpo = typeof comercioId === 'string' ? comercioId.trim() : '';
      if (!pedIdLimpo && !comIdLimpo) {
        return res.status(400).json({ erro: 'Informe o pedido ou o comércio para cancelar o plano.' });
      }

      const agoraIso = new Date().toISOString();
      const todos = await listarTodosPedidosPlanosSincronizados();
      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(reg.pedidosPlanos)) {
        reg.pedidosPlanos = [];
      }

      const pedidosParaCancelar = todos.filter((p) => {
        if (pedIdLimpo && p.id === pedIdLimpo) return true;
        if (
          !pedIdLimpo &&
          comIdLimpo &&
          normalizarStatusPedidoPlano(p.status) === 'ativo' &&
          (p.comercioId === comIdLimpo || p.usuarioId === comIdLimpo)
        ) {
          return true;
        }
        return false;
      });

      const idsCancelados = new Set<string>();
      const targetComIds = new Set<string>();
      if (comIdLimpo) targetComIds.add(comIdLimpo);

      for (const ped of pedidosParaCancelar) {
        idsCancelados.add(ped.id);
        if (ped.comercioId) targetComIds.add(ped.comercioId);
        if (ped.usuarioId) targetComIds.add(ped.usuarioId);

        if (supabaseAtivo()) {
          const patch: Partial<PedidoPlanoSupabaseRow> = {
            status: 'cancelado',
            pago: false,
            atualizado_em: agoraIso,
          };
          let resUp = await atualizarPedidoPlanoSupabase(ped.id, patch);
          if (!resUp.ok && resUp.erro?.toLowerCase().includes('pago')) {
            const { pago: _omit, ...semPago } = patch;
            resUp = await atualizarPedidoPlanoSupabase(ped.id, semPago);
          }
          if (!resUp.ok) {
            return res.status(502).json({
              erro: resUp.erro || 'Não foi possível cancelar o pedido de plano no Supabase.',
            });
          }
        }

        const local = reg.pedidosPlanos.find((p) => p.id === ped.id);
        if (local) {
          local.status = 'cancelado' as PedidoPlano['status'];
          local.atualizadoEm = agoraIso;
        } else {
          reg.pedidosPlanos.unshift({
            ...ped,
            status: 'cancelado' as PedidoPlano['status'],
            atualizadoEm: agoraIso,
          });
        }
      }

      // Volta o comércio para sem plano apenas se não restar outro pedido ativo dele (sem apagar publicações, login ou arquivos)
      for (const cid of targetComIds) {
        const aindaTemOutroAtivo = todos.some(
          (p) =>
            !idsCancelados.has(p.id) &&
            normalizarStatusPedidoPlano(p.status) === 'ativo' &&
            (p.comercioId === cid || p.usuarioId === cid)
        );
        if (aindaTemOutroAtivo) continue;

        const comLocal = dbCache.comercios.find((c) => c.id === cid);
        if (comLocal) {
          delete comLocal.planoDestaque;
        }
      }

      saveDb(dbCache);
      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao cancelar plano ativo.',
      });
    }
  });

  app.post('/api/adm/comercios/criar-acesso', exigirAdmin, async (req, res) => {
    try {
      const {
        pedidoPlanoId,
        comercioId,
        nomeComercio,
        whatsapp,
        login,
        senhaTemporaria,
        planoTipo,
      } = req.body ?? {};

      const loginLimpo = String(login || '')
        .trim()
        .toLowerCase();
      if (!/^[a-z0-9._-]{3,50}$/.test(loginLimpo)) {
        return res.status(400).json({
          erro: 'Login inválido. Use de 3 a 50 caracteres (letras sem acento, números, ponto, traço ou sublinhado).',
        });
      }

      const senhaStr = String(senhaTemporaria || '').trim();
      if (senhaStr.length < 6 || senhaStr.length > 120) {
        return res.status(400).json({
          erro: 'A senha temporária deve ter pelo menos 6 caracteres.',
        });
      }

      const pedidoIdLimpo = String(pedidoPlanoId || '').trim();
      const comIdLimpo = String(comercioId || '').trim();
      const nomeLimpo = String(nomeComercio || '').trim().slice(0, 120);
      const whatsLimpo = String(whatsapp || '').trim().slice(0, 40);
      const planoNorm: 'ouro' | 'rubi' | undefined =
        planoTipo === 'rubi' ? 'rubi' : planoTipo === 'ouro' ? 'ouro' : undefined;

      const todosPedidos = await listarTodosPedidosPlanosSincronizados();
      const pedidoAlvo = pedidoIdLimpo
        ? todosPedidos.find((p) => p.id === pedidoIdLimpo) || null
        : null;

      const nomeFinal = nomeLimpo || pedidoAlvo?.nomeComercio || '';
      const whatsFinal = whatsLimpo || pedidoAlvo?.whatsapp || '';
      const digitosWhats = normalizarDigitsWhatsapp(whatsFinal);
      const nomeLower = nomeFinal.trim().toLowerCase();

      if (!nomeFinal && !comIdLimpo && !pedidoAlvo) {
        return res.status(400).json({
          erro: 'Não foi possível identificar o comércio para criar o acesso.',
        });
      }

      const usuariosSupa = supabaseAtivo() ? await listarUsuariosSupabase() : null;
      const listaUsuarios = Array.isArray(usuariosSupa) ? usuariosSupa : [];

      const ehContaComercio = (u: UsuarioSupabaseRow) =>
        u.tipo === 'Comercio' || u.tipo === 'Colunista';

      const usuarioRefPorId =
        (comIdLimpo ? listaUsuarios.find((u) => u.id === comIdLimpo) : undefined) ||
        (pedidoAlvo?.comercioId
          ? listaUsuarios.find((u) => u.id === pedidoAlvo.comercioId)
          : undefined) ||
        (pedidoAlvo?.usuarioId
          ? listaUsuarios.find((u) => u.id === pedidoAlvo.usuarioId)
          : undefined) ||
        null;

      const monetizadorVinculado =
        (usuarioRefPorId && usuarioRefPorId.tipo === 'Monetizador' ? usuarioRefPorId : null) ||
        (pedidoAlvo?.usuarioId
          ? listaUsuarios.find(
              (u) => u.id === pedidoAlvo.usuarioId && u.tipo === 'Monetizador'
            ) || null
          : null) ||
        (digitosWhats.length >= 8
          ? listaUsuarios.find(
              (u) =>
                u.tipo === 'Monetizador' &&
                normalizarDigitsWhatsapp(u.whatsapp) === digitosWhats
            ) || null
          : null);

      const usuarioComercioPorId =
        (comIdLimpo ? listaUsuarios.find((u) => u.id === comIdLimpo && ehContaComercio(u)) : undefined) ||
        (pedidoAlvo?.comercioId
          ? listaUsuarios.find((u) => u.id === pedidoAlvo.comercioId && ehContaComercio(u))
          : undefined) ||
        (pedidoAlvo?.usuarioId
          ? listaUsuarios.find((u) => u.id === pedidoAlvo.usuarioId && ehContaComercio(u))
          : undefined);

      const usuarioComercioPorWhats =
        digitosWhats.length >= 8
          ? listaUsuarios.find(
              (u) => ehContaComercio(u) && normalizarDigitsWhatsapp(u.whatsapp) === digitosWhats
            )
          : undefined;

      const usuarioComercioPorNome = nomeLower
        ? listaUsuarios.find(
            (u) => ehContaComercio(u) && (u.nome || '').trim().toLowerCase() === nomeLower
          )
        : undefined;

      const usuarioComercioPorLogin = listaUsuarios.find(
        (u) => ehContaComercio(u) && u.login && u.login.trim().toLowerCase() === loginLimpo
      );

      const usuarioAlvo =
        usuarioComercioPorId ||
        usuarioComercioPorWhats ||
        usuarioComercioPorNome ||
        usuarioComercioPorLogin ||
        null;

      const comLocal =
        dbCache.comercios.find(
          (c) =>
            (usuarioAlvo && c.id === usuarioAlvo.id) ||
            (comIdLimpo && c.id === comIdLimpo) ||
            (pedidoAlvo?.comercioId && c.id === pedidoAlvo.comercioId) ||
            (digitosWhats.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digitosWhats) ||
            (nomeLower && c.nome.trim().toLowerCase() === nomeLower)
        ) || null;

      const comLocalNaoMonetizador =
        comLocal &&
        !(monetizadorVinculado && comLocal.id === monetizadorVinculado.id) &&
        !listaUsuarios.some((u) => u.id === comLocal.id && u.tipo === 'Monetizador')
          ? comLocal
          : null;

      const listaComAuth = obterListaComerciosAuth();
      const authLocalExistente =
        (usuarioAlvo ? listaComAuth.find((a) => a.id === usuarioAlvo.id) : undefined) ||
        (comLocalNaoMonetizador
          ? listaComAuth.find((a) => a.id === comLocalNaoMonetizador.id)
          : undefined) ||
        (comIdLimpo &&
        !(monetizadorVinculado && comIdLimpo === monetizadorVinculado.id)
          ? listaComAuth.find((a) => a.id === comIdLimpo)
          : undefined) ||
        null;

      const idEhDeMonetizador = (id?: string) =>
        Boolean(
          id &&
            ((monetizadorVinculado && id === monetizadorVinculado.id) ||
              listaUsuarios.some((u) => u.id === id && u.tipo === 'Monetizador'))
        );

      const targetId =
        usuarioAlvo?.id ||
        authLocalExistente?.id ||
        comLocalNaoMonetizador?.id ||
        (comIdLimpo && !comIdLimpo.startsWith('pedido-') && !idEhDeMonetizador(comIdLimpo)
          ? comIdLimpo
          : '') ||
        `com-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

      const loginEmUsoSupa = listaUsuarios.find(
        (u) =>
          u.id !== targetId &&
          ((u.login && u.login.trim().toLowerCase() === loginLimpo) ||
            (u.email && u.email.trim().toLowerCase() === loginLimpo))
      );
      if (loginEmUsoSupa) {
        return res.status(409).json({
          erro: `O login "${loginLimpo}" já está em uso por outra conta (${loginEmUsoSupa.nome}). Escolha outro login.`,
        });
      }

      const loginEmUsoLocal =
        listaComAuth.find(
          (u) =>
            u.id !== targetId &&
            ((u.login && u.login.trim().toLowerCase() === loginLimpo) ||
              u.email.trim().toLowerCase() === loginLimpo)
        ) ||
        obterListaMonetizadores().find(
          (m) =>
            m.id !== targetId &&
            ((m.login && m.login.trim().toLowerCase() === loginLimpo) ||
              m.email.trim().toLowerCase() === loginLimpo)
        );
      if (loginEmUsoLocal) {
        return res.status(409).json({
          erro: `O login "${loginLimpo}" já está em uso por outra conta. Escolha outro login.`,
        });
      }

      const senhaHash = hashSenha(senhaStr);
      const emailPadrao = `${loginLimpo}@comercio.portalindaiatuba.local`;
      const agoraIso = new Date().toISOString();

      const whatsComercioFinal =
        whatsFinal || comLocal?.whatsapp || monetizadorVinculado?.whatsapp || '';

      if (supabaseAtivo()) {
        if (usuarioAlvo) {
          const patch: Partial<UsuarioSupabaseRow> = {
            login: loginLimpo,
            senha: senhaHash,
            status_aprovacao: 'aprovado',
          };
          if (!usuarioAlvo.email || !usuarioAlvo.email.trim()) {
            patch.email = emailPadrao;
          }
          const resUp = await atualizarUsuarioSupabaseResultado(usuarioAlvo.id, patch);
          if (!resUp.ok || (resUp.linhas ?? 0) === 0) {
            return res.status(502).json({
              erro: resUp.erro || 'Não foi possível atualizar o login do comércio no Supabase.',
            });
          }
        } else {
          let emailParaSalvar = emailPadrao;
          if (listaUsuarios.some((u) => (u.email || '').trim().toLowerCase() === emailParaSalvar)) {
            emailParaSalvar = `${loginLimpo}-${Date.now().toString(36)}@comercio.portalindaiatuba.local`;
          }

          const codAdmComExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
            usuarioId: monetizadorVinculado?.id || targetId,
            login: loginLimpo,
            email: emailParaSalvar,
            whatsapp: whatsComercioFinal,
          });
          const usadosAdmCom = codAdmComExistente
            ? new Set<string>()
            : await coletarCodigosIndicacaoUsadosAsync();
          const codigoIndicacao =
            codAdmComExistente ||
            gerarCodigoIndicacaoUnico(nomeFinal || loginLimpo, usadosAdmCom, 'C');
          obterMapaCodigosIndicacaoCache()[`usr:${targetId}`] = codigoIndicacao;

          const novaLinha: UsuarioSupabaseRow = {
            id: targetId,
            nome: nomeFinal || comLocal?.nome || loginLimpo,
            login: loginLimpo,
            whatsapp: whatsComercioFinal,
            email: emailParaSalvar,
            senha: senhaHash,
            codigo_indicacao: codigoIndicacao,
            indicado_por: monetizadorVinculado?.indicado_por || null,
            representante_codigo:
              pedidoAlvo?.representanteCodigo ||
              comLocal?.representanteCodigo ||
              monetizadorVinculado?.representante_codigo ||
              null,
            saldo: 0,
            tipo: 'Comercio',
            cidade: 'Indaiatuba',
            categoria: comLocal?.categoria || 'Lojas',
            endereco: comLocal?.endereco || 'Indaiatuba - SP',
            bairro: comLocal?.bairro || 'Centro',
            descricao: comLocal?.descricao || '',
            foto: comLocal?.foto || null,
            lat: typeof comLocal?.lat === 'number' ? comLocal.lat : -23.0905,
            lng: typeof comLocal?.lng === 'number' ? comLocal.lng : -47.213,
            status_aprovacao: 'aprovado',
            data_cadastro: comLocal?.criadoEm || pedidoAlvo?.criadoEm || agoraIso,
          };

          let resSave = await salvarUsuarioSupabase(novaLinha);
          if (
            !resSave.ok &&
            resSave.erro &&
            resSave.erro.toLowerCase().includes('whatsapp')
          ) {
            resSave = await salvarUsuarioSupabase({ ...novaLinha, whatsapp: '' });
          }
          if (!resSave.ok) {
            return res.status(502).json({
              erro: resSave.erro || 'Não foi possível criar o acesso do comércio no Supabase.',
            });
          }
        }
      }

      const comRegistroExistente =
        dbCache.comercios.find((c) => c.id === targetId) || null;
      const planoElevado = escolherMaiorPlano(
        comRegistroExistente?.planoDestaque || comLocal?.planoDestaque,
        planoNorm ||
          (pedidoAlvo && ehTextoPlanoRubi(pedidoAlvo.planoTipo || pedidoAlvo.plano)
            ? 'rubi'
            : pedidoAlvo
              ? 'ouro'
              : undefined)
      );
      let comRegistroFinal: Comercio;
      if (!comRegistroExistente) {
        comRegistroFinal = {
          ...(comLocal ? { ...comLocal } : {}),
          id: targetId,
          nome: nomeFinal || comLocal?.nome || loginLimpo,
          whatsapp: whatsComercioFinal,
          categoria: comLocal?.categoria || 'Loja de Roupas',
          endereco: comLocal?.endereco || 'Indaiatuba - SP',
          bairro: comLocal?.bairro || 'Centro',
          descricao: comLocal?.descricao || '',
          foto: comLocal?.foto || '',
          lat: typeof comLocal?.lat === 'number' ? comLocal.lat : -23.0905,
          lng: typeof comLocal?.lng === 'number' ? comLocal.lng : -47.213,
          ...(planoElevado ? { planoDestaque: planoElevado } : {}),
          statusAprovacao: 'aprovado',
          criadoEm: comLocal?.criadoEm || pedidoAlvo?.criadoEm || agoraIso,
        };
        dbCache.comercios.unshift(comRegistroFinal);
      } else {
        comRegistroExistente.statusAprovacao = 'aprovado';
        if (planoElevado) {
          comRegistroExistente.planoDestaque = planoElevado;
        }
        comRegistroFinal = comRegistroExistente;
      }

      if (authLocalExistente) {
        authLocalExistente.id = targetId;
        authLocalExistente.login = loginLimpo;
        authLocalExistente.senhaHash = senhaHash;
        if (!authLocalExistente.email) {
          authLocalExistente.email = usuarioAlvo?.email || emailPadrao;
        }
      } else {
        const codAdmLocalExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
          usuarioId: targetId,
          login: loginLimpo,
          email: usuarioAlvo?.email || emailPadrao,
          whatsapp: whatsComercioFinal,
        });
        const usadosLocalAdm = codAdmLocalExistente
          ? new Set<string>()
          : await coletarCodigosIndicacaoUsadosAsync();
        const codLocalResolvido =
          codAdmLocalExistente ||
          (usuarioAlvo?.codigo_indicacao && ehCodigoIndValido(usuarioAlvo.codigo_indicacao)
            ? resolverCodigoIndicacaoCanonico(usuarioAlvo.codigo_indicacao)
            : undefined) ||
          obterMapaCodigosIndicacaoCache()[`usr:${targetId}`] ||
          gerarCodigoIndicacaoUnico(nomeFinal || loginLimpo, usadosLocalAdm, 'C');
        obterMapaCodigosIndicacaoCache()[`usr:${targetId}`] = codLocalResolvido;
        comRegistroFinal.codigoIndicacao = codLocalResolvido;
        listaComAuth.unshift({
          id: targetId,
          tipo: usuarioAlvo?.tipo === 'Colunista' ? 'Colunista' : 'Comercio',
          login: loginLimpo,
          email: usuarioAlvo?.email || emailPadrao,
          senhaHash,
          foto: usuarioAlvo?.foto || comRegistroFinal.foto || undefined,
          codigoIndicacao: codLocalResolvido,
          saldo: Number(usuarioAlvo?.saldo || 0),
          saldoPendente: 0,
          pontosMes: Number(usuarioAlvo?.pontos_mes || 0),
          missoesConcluidasHoje: [],
          dataMissoes: dataHojeIndaiatuba(),
          extrato: [],
        });
      }

      const regPedidos = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (!Array.isArray(regPedidos.pedidosPlanos)) {
        regPedidos.pedidosPlanos = [];
      }
      const idsPedidosParaVincular = new Set<string>();
      for (const ped of todosPedidos) {
        const batePedidoId = Boolean(pedidoAlvo && ped.id === pedidoAlvo.id);
        const bateComercioId = Boolean(ped.comercioId === targetId || ped.usuarioId === targetId);
        const bateMonId = Boolean(
          monetizadorVinculado &&
            (ped.usuarioId === monetizadorVinculado.id ||
              ped.comercioId === monetizadorVinculado.id) &&
            (batePedidoId ||
              (digitosWhats.length >= 8 && normalizarDigitsWhatsapp(ped.whatsapp) === digitosWhats) ||
              (nomeLower && ped.nomeComercio.trim().toLowerCase() === nomeLower))
        );
        const bateWhats =
          digitosWhats.length >= 8 && normalizarDigitsWhatsapp(ped.whatsapp) === digitosWhats;
        const bateNome = Boolean(nomeLower && ped.nomeComercio.trim().toLowerCase() === nomeLower);
        if (batePedidoId || bateComercioId || bateMonId || bateWhats || bateNome) {
          idsPedidosParaVincular.add(ped.id);
          const usuarioIdPreservado =
            (ped.usuarioId && idEhDeMonetizador(ped.usuarioId) ? ped.usuarioId : '') ||
            (monetizadorVinculado ? monetizadorVinculado.id : '') ||
            ped.usuarioId ||
            targetId;

          const pedLocal = regPedidos.pedidosPlanos.find((p) => p.id === ped.id);
          if (pedLocal) {
            pedLocal.comercioId = targetId;
            pedLocal.usuarioId = usuarioIdPreservado;
            pedLocal.atualizadoEm = agoraIso;
          }
          if (supabaseAtivo()) {
            await atualizarPedidoPlanoSupabase(ped.id, {
              comercio_id: targetId,
              usuario_id: usuarioIdPreservado,
              atualizado_em: agoraIso,
            });
          }
        }
      }

      saveDb(dbCache);

      return res.json({
        ok: true,
        login: loginLimpo,
        comercioId: targetId,
        monetizadorPreservado: Boolean(monetizadorVinculado),
        pedidosVinculados: idsPedidosParaVincular.size,
        resumo: await montarResumoAdm(),
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao criar acesso do comércio.',
      });
    }
  });

  app.post('/api/adm/planos-config', exigirAdmin, async (req, res) => {
    const { planos } = req.body ?? {};
    if (!Array.isArray(planos)) {
      return res.status(400).json({ erro: 'Lista de planos inválida.' });
    }
    const atualizados: PlanoConfigItem[] = PLANOS_CONFIG_PADRAO.map((padrao) => {
      const recebido = planos.find((p: Partial<PlanoConfigItem>) => p?.id === padrao.id);
      if (!recebido) return padrao;
      return {
        id: padrao.id,
        nome: String(recebido.nome || padrao.nome).trim().slice(0, 40),
        duracao: String(recebido.duracao || padrao.duracao).trim().slice(0, 80),
        parcelado: String(recebido.parcelado || padrao.parcelado).trim().slice(0, 40),
        valorPix: String(recebido.valorPix || padrao.valorPix).trim().slice(0, 40),
        ativo: Boolean(recebido.ativo),
      };
    });
    dbCache.planosConfig = atualizados;
    saveDb(dbCache);
    return res.json(await montarResumoAdm());
  });

  const removerVideoRubiAdm = async (alvo: {
    videoId?: string;
    publicacaoId?: string;
    pedidoPlanoId?: string;
    urlVideo?: string;
    comercioId?: string;
    comercioNome?: string;
    whatsapp?: string;
  }): Promise<{
    removidoPublicacao: boolean;
    pedidosLimpos: number;
    storageLimpo: boolean;
  }> => {
    const videoId = String(alvo.videoId || '').trim();
    const publicacaoId = String(alvo.publicacaoId || '').trim();
    const pedidoPlanoId = String(alvo.pedidoPlanoId || '').trim();
    const urlVideo = String(alvo.urlVideo || '').trim();
    const comercioId = String(alvo.comercioId || '').trim();
    const nomeLower = String(alvo.comercioNome || '').trim().toLowerCase();
    const digAlvo = normalizarDigitsWhatsapp(alvo.whatsapp || '');
    const agoraIso = new Date().toISOString();

    let storageLimpo = false;
    const urlsStorage = new Set<string>();
    if (urlVideo && ehUrlVideoPublicaPermanente(urlVideo)) {
      urlsStorage.add(urlVideo);
    }

    const todosPedidos = await listarTodosPedidosPlanosSincronizados();
    const pedidosAlvo = todosPedidos.filter((p) => {
      const vg = p.videoGerado;
      if (!vg) return false;
      if (pedidoPlanoId && p.id === pedidoPlanoId) {
        if (!videoId && !publicacaoId) return true;
        if (videoId && vg.id === videoId) return true;
        if (publicacaoId && vg.publicacaoId === publicacaoId) return true;
      }
      if (videoId && vg.id === videoId) return true;
      if (publicacaoId && vg.publicacaoId === publicacaoId) return true;
      return false;
    });

    const pubsParaExcluir = new Set<string>();
    if (publicacaoId) pubsParaExcluir.add(publicacaoId);
    if (videoId) pubsParaExcluir.add(videoId);

    let pedidosLimpos = 0;
    for (const ped of pedidosAlvo) {
      if (ped.videoGerado?.videoUrl && ehUrlVideoPublicaPermanente(ped.videoGerado.videoUrl)) {
        urlsStorage.add(ped.videoGerado.videoUrl);
      }
      // Nunca altera status, plano, pago ou catálogo do pedido — limpa apenas o vídeo
      if (supabaseAtivo()) {
        const patchLimpo: Record<string, unknown> = {
          video_gerado: null,
          atualizado_em: agoraIso,
        };
        if (ped.anuncioGerado && typeof ped.anuncioGerado === 'object') {
          const copiaAnuncio = { ...(ped.anuncioGerado as unknown as Record<string, unknown>) };
          if ('videoRubi' in copiaAnuncio) {
            delete copiaAnuncio.videoRubi;
            patchLimpo.anuncio_gerado = copiaAnuncio;
          }
        }
        const resPed = await atualizarPedidoPlanoSupabase(
          ped.id,
          patchLimpo as Partial<PedidoPlanoSupabaseRow>
        );
        if (!resPed.ok && resPed.erro?.toLowerCase().includes('video_gerado')) {
          if (ped.anuncioGerado && typeof ped.anuncioGerado === 'object') {
            const copiaAnuncio = { ...(ped.anuncioGerado as unknown as Record<string, unknown>) };
            delete copiaAnuncio.videoRubi;
            await atualizarPedidoPlanoSupabase(ped.id, {
              anuncio_gerado: copiaAnuncio,
              atualizado_em: agoraIso,
            });
          }
        }
      }
      pedidosLimpos += 1;
    }

    const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[]; videosAdm?: VideoRubiGerado[] };
    if (supabaseAtivo() && (!Array.isArray(reg.videosAdm) || reg.videosAdm.length === 0)) {
      const remotosAdm = await carregarVideosAdmSupabase();
      if (Array.isArray(remotosAdm) && remotosAdm.length > 0) {
        reg.videosAdm = remotosAdm;
      }
    }
    if (Array.isArray(reg.videosAdm)) {
      const antesAdm = reg.videosAdm.length;
      reg.videosAdm = reg.videosAdm.filter((v) => {
        if (videoId && v.id === videoId) return false;
        if (publicacaoId && (v.publicacaoId === publicacaoId || v.id === publicacaoId)) return false;
        return true;
      });
      if (reg.videosAdm.length !== antesAdm && supabaseAtivo()) {
        await salvarVideosAdmSupabase(reg.videosAdm).catch(() => undefined);
      }
    }
    if (Array.isArray(reg.pedidosPlanos)) {
      const idsLimpos = new Set(pedidosAlvo.map((p) => p.id));
      for (const p of reg.pedidosPlanos) {
        if (Array.isArray(p.rascunhosVideos) && videoId) {
          p.rascunhosVideos = p.rascunhosVideos.filter((rv) => rv.id !== videoId);
        }
        if (
          idsLimpos.has(p.id) ||
          (videoId && p.videoGerado?.id === videoId) ||
          (publicacaoId && p.videoGerado?.publicacaoId === publicacaoId)
        ) {
          p.videoGerado = undefined;
          p.atualizadoEm = agoraIso;
          if (p.anuncioGerado && typeof p.anuncioGerado === 'object') {
            delete (p.anuncioGerado as unknown as Record<string, unknown>).videoRubi;
          }
        }
      }
    }

    if (videoId) excluirVideoLocalPermanente(videoId);
    if (urlVideo) excluirVideoLocalPermanente(urlVideo);

    let removidoPublicacao = false;
    for (const pubId of pubsParaExcluir) {
      if (supabaseAtivo()) {
        const pubCompleta = await buscarPublicacaoPorIdSupabase(pubId).catch(() => null);
        if (pubCompleta?.videoUrl && ehUrlVideoPublicaPermanente(pubCompleta.videoUrl)) {
          urlsStorage.add(pubCompleta.videoUrl);
        }
        if (pubCompleta?.midiaUrl && ehUrlVideoPublicaPermanente(pubCompleta.midiaUrl)) {
          urlsStorage.add(pubCompleta.midiaUrl);
        }
        const resDel = await excluirPublicacaoSupabaseResultado(pubId).catch(() => ({ ok: false }));
        if (resDel.ok) removidoPublicacao = true;
      }
      const antes = dbCache.publicacoes.length;
      dbCache.publicacoes = dbCache.publicacoes.filter((pub) => pub.id !== pubId);
      if (dbCache.publicacoes.length < antes) removidoPublicacao = true;
      videosPersistidosCache.delete(`pub:${pubId}`);
    }

    for (const u of urlsStorage) {
      await excluirVideoRubiStorageSupabase(u).catch(() => undefined);
      excluirVideoLocalPermanente(u);
      storageLimpo = true;
    }

    for (const c of dbCache.comercios) {
      const matchVideo =
        (videoId && c.videoRubi?.id === videoId) ||
        (publicacaoId && c.videoRubi?.publicacaoId === publicacaoId) ||
        (comercioId && c.id === comercioId && !videoId && !publicacaoId);
      const matchComercio =
        matchVideo ||
        (comercioId && c.id === comercioId && (c.videoRubi?.id === videoId || c.videoRubi?.publicacaoId === publicacaoId)) ||
        (digAlvo.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digAlvo && (c.videoRubi?.id === videoId || c.videoRubi?.publicacaoId === publicacaoId)) ||
        (nomeLower && c.nome.trim().toLowerCase() === nomeLower && (c.videoRubi?.id === videoId || c.videoRubi?.publicacaoId === publicacaoId));
      if (matchComercio && c.videoRubi) {
        c.videoRubi = null;
        for (const k of videosPersistidosCache.keys()) {
          if (k.startsWith(`com:${c.id}:`)) videosPersistidosCache.delete(k);
        }
      }
    }

    invalidarCacheReconciliacaoPontos();
    saveDb(dbCache);
    return { removidoPublicacao, pedidosLimpos, storageLimpo };
  };

  app.post('/api/adm/gerar-video', exigirAdmin, async (req, res) => {
    try {
      if (!ffmpegPath) {
        return res.status(500).json({
          erro: 'Codificador de vídeo MP4 indisponível no servidor.',
        });
      }
      const body = req.body ?? {};
      const comercioNome =
        sanitizarTextoPortuguesComAcento(String(body.comercioNome || 'INDAIÁ NEWS')).trim().slice(0, 100) ||
        'INDAIÁ NEWS';
      const whatsapp = String(body.whatsapp || '').trim().slice(0, 30);
      const mostrarWhatsapp = Boolean(body.mostrarWhatsapp);
      const titulo = sanitizarTextoPortuguesComAcento(String(body.titulo || '')).trim().slice(0, 120);
      const preco = sanitizarTextoPortuguesComAcento(String(body.preco || '')).trim().slice(0, 50);
      const texto = sanitizarTextoPortuguesComAcento(String(body.texto || '')).trim().slice(0, 500);
      const logoFoto =
        typeof body.logoFoto === 'string' &&
        (body.logoFoto.startsWith('data:image/') || /^https?:\/\//i.test(body.logoFoto)) &&
        body.logoFoto.length < 4_500_000
          ? body.logoFoto
          : undefined;
      const trilhaSolicitada: TrilhaVideoRubi =
        body.trilhaAudio === 'animada' ||
        body.trilhaAudio === 'calma' ||
        body.trilhaAudio === 'loja_promocao' ||
        body.trilhaAudio === 'sem_audio'
          ? body.trilhaAudio
          : 'animada';
      const tipoVideo: TipoVideoPortal =
        body.tipoVideo === 'promocao' ||
        body.tipoVideo === 'institucional' ||
        body.tipoVideo === 'produto'
          ? body.tipoVideo
          : 'animado';
      const voz: VozVideoPortal =
        body.voz === 'Aoede' ||
        body.voz === 'Puck' ||
        body.voz === 'Charon' ||
        body.voz === 'sem_voz' ||
        body.voz === 'Kore'
          ? body.voz
          : body.lerTextoComVoz === false
            ? 'sem_voz'
            : 'Kore';
      const querVoz = voz !== 'sem_voz' && body.lerTextoComVoz !== false;
      const modoFila = Boolean(body.modoFila);

      if (!texto && !titulo) {
        return res.status(400).json({
          erro: 'Preencha o título ou o texto do vídeo para gerar o vídeo.',
        });
      }

      const jobId = `job-adm-vid-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      const job: JobVideoRubiEstado = {
        jobId,
        status: 'na_fila',
        etapa: 'Aguardando vez na fila...',
        payload: {
          comercioNome,
          whatsapp,
          mostrarWhatsapp,
          titulo: titulo || comercioNome,
          preco,
          texto: texto || titulo,
          logoFoto,
          trilhaSolicitada,
          tipoVideo,
          voz,
          querVoz,
          origemAdm: true,
        },
        criadoEmMs: Date.now(),
        atualizadoEmMs: Date.now(),
      };

      jobsVideosRubi.set(jobId, job);
      filaVideosRubi.push(jobId);

      if (modoFila) {
        const estavaOcupado = processandoVideoRubi || Boolean(jobVideoRubiAtivoId);
        const { posicaoFila, totalFila } = obterPosicaoFilaVideoRubi(jobId);
        processarProximoFilaVideosRubi();
        const posAtual = estavaOcupado
          ? obterPosicaoFilaVideoRubi(jobId)
          : { posicaoFila: 0, totalFila: Math.max(1, totalFila) };
        return res.status(202).json({
          ok: true,
          jobId,
          status: estavaOcupado && posAtual.posicaoFila > 0 ? 'na_fila' : 'gerando',
          posicaoFila: estavaOcupado ? Math.max(1, posAtual.posicaoFila || posicaoFila) : 0,
          totalFila: posAtual.totalFila,
        });
      }

      const resultado = await new Promise<Record<string, unknown>>((resolve, reject) => {
        job.resolveSync = [{ resolve, reject }];
        processarProximoFilaVideosRubi();
      });

      return res.json(resultado);
    } catch (err) {
      const codigo =
        err && typeof err === 'object' && 'codigoStatus' in err
          ? Number((err as { codigoStatus?: number }).codigoStatus) || 500
          : 500;
      return res.status(codigo).json({
        erro:
          err instanceof Error
            ? err.message
            : 'Não foi possível gerar o vídeo MP4 no servidor.',
      });
    }
  });

  app.post('/api/adm/publicar-video', exigirAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      const videoIn = (body.videoGerado || body) as Partial<VideoRubiGerado>;
      const videoIdEfetivo = String(videoIn.id || body.videoId || `vid-adm-${Date.now()}`).trim();
      const pubIdRecebido = String(videoIn.publicacaoId || body.publicacaoId || '').trim();
      const reqComercioId = String(
        body.comercioId || (videoIn as { comercioId?: string }).comercioId || ''
      ).trim();

      let listaAdm = obterListaVideosAdm();
      if (listaAdm.length === 0 && supabaseAtivo()) {
        const remotos = await carregarVideosAdmSupabase();
        if (Array.isArray(remotos) && remotos.length > 0) {
          listaAdm = remotos;
          (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = remotos;
        }
      }

      const vidAdmExistente = listaAdm.find(
        (v) =>
          v.id === videoIdEfetivo ||
          (pubIdRecebido && (v.publicacaoId === pubIdRecebido || v.id === pubIdRecebido))
      );

      let pubExistente: Publicacao | null = null;
      if (supabaseAtivo()) {
        if (pubIdRecebido) {
          pubExistente = await buscarPublicacaoPorIdSupabase(pubIdRecebido);
        }
        if (!pubExistente && videoIdEfetivo) {
          pubExistente = await buscarPublicacaoPorIdSupabase(videoIdEfetivo);
        }
      }
      if (!pubExistente) {
        pubExistente =
          dbCache.publicacoes.find(
            (p) =>
              (pubIdRecebido && p.id === pubIdRecebido) ||
              p.id === videoIdEfetivo
          ) || null;
      }

      const comercioNome =
        sanitizarTextoPortuguesComAcento(
          String(
            videoIn.comercioNome ||
              body.comercioNome ||
              vidAdmExistente?.comercioNome ||
              pubExistente?.autorNome ||
              'INDAIÁ NEWS'
          )
        )
          .trim()
          .slice(0, 100) || 'INDAIÁ NEWS';
      const whatsapp = String(
        videoIn.whatsapp || body.whatsapp || vidAdmExistente?.whatsapp || pubExistente?.whatsapp || ''
      )
        .trim()
        .slice(0, 30);
      const titulo = sanitizarTextoPortuguesComAcento(
        String(
          videoIn.titulo ||
            vidAdmExistente?.titulo ||
            pubExistente?.titulo ||
            `${comercioNome}: Vídeo no Portal`
        )
      )
        .trim()
        .slice(0, 120);
      const preco = sanitizarTextoPortuguesComAcento(
        String(videoIn.preco || vidAdmExistente?.preco || pubExistente?.precoPromocao || '')
      )
        .trim()
        .slice(0, 50);
      const texto = sanitizarTextoPortuguesComAcento(
        String(videoIn.texto || vidAdmExistente?.texto || pubExistente?.texto || '')
      )
        .trim()
        .slice(0, 500);
      const videoUrl = String(
        (typeof videoIn.videoUrl === 'string' ? videoIn.videoUrl : '') ||
          vidAdmExistente?.videoUrl ||
          vidAdmExistente?.streamUrl ||
          pubExistente?.videoUrl ||
          pubExistente?.midiaUrl ||
          ''
      ).trim();
      const posterUrl =
        (typeof videoIn.posterUrl === 'string' ? videoIn.posterUrl : undefined) ||
        vidAdmExistente?.posterUrl;
      const logoFoto =
        typeof videoIn.logoFoto === 'string' && ehImagemValidaCard(videoIn.logoFoto)
          ? videoIn.logoFoto
          : vidAdmExistente?.logoFoto && ehImagemValidaCard(vidAdmExistente.logoFoto)
            ? vidAdmExistente.logoFoto
            : pubExistente?.autorFoto && ehImagemValidaCard(pubExistente.autorFoto)
              ? pubExistente.autorFoto
              : undefined;

      if (!videoUrl || videoUrl.toLowerCase().startsWith('blob:')) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo MP4 indisponível ou expirado. Gere o vídeo novamente antes de publicar.',
          codigo: 'VIDEO_URL_INVALIDA',
        });
      }

      let urlPublicaPermanente = ehUrlVideoPublicaPermanente(videoUrl) ? videoUrl : '';
      let bufferMp4: Buffer | null = null;
      let mimeMp4 = videoIn.mimeType?.includes('webm') ? 'video/webm' : 'video/mp4';

      if (videoUrl.startsWith('data:video/')) {
        const dec = decodificarDataUrlVideo(videoUrl);
        if (dec) {
          bufferMp4 = dec.buffer;
          mimeMp4 = dec.mimeType;
        }
      } else if (videoUrl.includes('/api/planos/video-rubi/')) {
        const matchToken = videoUrl.match(/\/api\/planos\/video-rubi\/([a-f0-9]{16,64})/i);
        const itemCache = matchToken ? videosRubiArquivoCache.get(matchToken[1]) : undefined;
        if (itemCache && fs.existsSync(itemCache.filePath)) {
          bufferMp4 = fs.readFileSync(itemCache.filePath);
          mimeMp4 = itemCache.mimeType;
        }
      } else if (/^\/api\/videos-portal\/([a-zA-Z0-9_-]+\.(?:mp4|webm))/i.test(urlPublicaPermanente)) {
        const mLocal = urlPublicaPermanente.match(/^\/api\/videos-portal\/([a-zA-Z0-9_-]+\.(?:mp4|webm))/i);
        const pLocal = mLocal ? path.join(VIDEOS_PORTAL_DIR, path.basename(mLocal[1])) : '';
        if (pLocal && fs.existsSync(pLocal)) {
          bufferMp4 = fs.readFileSync(pLocal);
        }
      }

      if (bufferMp4 && supabaseAtivo()) {
        const resUpload = await uploadVideoRubiStorageSupabase({
          comercioId: reqComercioId || 'adm-portal',
          videoId: videoIdEfetivo,
          buffer: bufferMp4,
          mimeType: mimeMp4,
        });
        if (resUpload.ok && ehUrlVideoPublicaPermanente(resUpload.publicUrl)) {
          urlPublicaPermanente = resUpload.publicUrl;
        }
      }

      if (!ehUrlVideoPublicaPermanente(urlPublicaPermanente) && bufferMp4) {
        urlPublicaPermanente = salvarVideoLocalPermanente(
          videoIdEfetivo,
          bufferMp4,
          mimeMp4.includes('webm') ? 'webm' : 'mp4'
        );
      }

      if (!ehUrlVideoPublicaPermanente(urlPublicaPermanente)) {
        return res.status(400).json({
          erro: 'Arquivo de vídeo MP4 não encontrado para publicar. Gere o vídeo novamente.',
          codigo: 'VIDEO_ARQUIVO_AUSENTE',
        });
      }

      const agoraIso = new Date().toISOString();
      const origemAdmVideo =
        Boolean(videoIn.origemAdm ?? vidAdmExistente?.origemAdm) ||
        (!videoIn.pedidoPlanoId && (!reqComercioId || reqComercioId === 'adm-portal'));
      const pubId = pubExistente?.id || pubIdRecebido || videoIdEfetivo;
      const textoCompleto = [
        texto || `${comercioNome} — ${titulo}`,
        whatsapp ? `WhatsApp: ${whatsapp}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const pubVideo: Publicacao = {
        id: pubId,
        tipo: 'video',
        usuarioId: origemAdmVideo ? undefined : pubExistente?.usuarioId,
        comercioId: origemAdmVideo ? 'adm-portal' : reqComercioId || pubExistente?.comercioId,
        autorNome: comercioNome,
        autorFoto: logoFoto || (ehImagemValidaCard(posterUrl) ? posterUrl : undefined),
        categoria: 'Comércios',
        bairro: 'Centro',
        whatsapp: whatsapp || undefined,
        endereco: 'Indaiatuba - SP',
        titulo,
        texto: textoCompleto,
        precoPromocao: preco || undefined,
        midiaTipo: 'video',
        midiaUrl: urlPublicaPermanente,
        videoUrl: urlPublicaPermanente,
        videoInvalido: false,
        statusVideo: STATUS_VIDEO_PUBLICADO,
        destaqueAdm: true,
        curtidas: pubExistente?.curtidas ?? 0,
        amei: pubExistente?.amei ?? 0,
        apoiar: pubExistente?.apoiar ?? 0,
        visualizacoes: pubExistente?.visualizacoes ?? 0,
        blocos100ViewsCreditados: pubExistente?.blocos100ViewsCreditados ?? 0,
        comentarios: pubExistente?.comentarios ?? [],
        criadoEm: agoraIso,
      };

      const metaVideoAdm: MetaVideoPublicacao = {
        videoId: videoIdEfetivo,
        status_video: STATUS_VIDEO_PUBLICADO,
        rascunho: false,
        destaque_adm: true,
        origemAdm: origemAdmVideo,
        pedidoPlanoId: videoIn.pedidoPlanoId || vidAdmExistente?.pedidoPlanoId,
        comercioId: origemAdmVideo ? 'adm-portal' : reqComercioId || undefined,
        comercioNome,
        whatsapp,
        preco,
        tipoVideo: videoIn.tipoVideo || vidAdmExistente?.tipoVideo,
        voz: videoIn.voz || vidAdmExistente?.voz,
        trilhaAudio: videoIn.trilhaAudio || vidAdmExistente?.trilhaAudio,
        comVoz: Boolean(videoIn.comVoz ?? vidAdmExistente?.comVoz),
        posterUrl,
        logoFoto,
        criadoEm: videoIn.criadoEm || vidAdmExistente?.criadoEm || agoraIso,
        publicadoEm: agoraIso,
      };

      if (supabaseAtivo()) {
        const resPub = await salvarPublicacaoSupabaseResultado(
          pubVideo,
          pubVideo.usuarioId || null,
          metaVideoAdm
        );
        if (!resPub.ok) {
          return res.status(502).json({
            erro: resPub.erro || 'Não foi possível salvar o vídeo publicado no Supabase.',
            codigo: resPub.codigo || 'SUPABASE_ERRO',
          });
        }
      }

      // Adiciona aos destaques do Portal (mais novo primeiro)
      const atuaisDestaques = await obterDestaquesAdmIdsAtual();
      const novosDestaques = Array.from(new Set([pubId, ...atuaisDestaques])).slice(0, 100);
      if (supabaseAtivo()) {
        await salvarDestaquesAdmSupabase(novosDestaques);
      }
      cacheDestaquesAdmIds = novosDestaques;
      (dbCache as PortalData & { destaquesAdmIds?: string[] }).destaquesAdmIds = novosDestaques;

      const videoAtualizado: VideoRubiGerado = {
        ...(vidAdmExistente || {}),
        ...(videoIn as VideoRubiGerado),
        id: videoIdEfetivo,
        comercioNome,
        whatsapp,
        titulo,
        preco,
        texto,
        logoFoto,
        posterUrl,
        videoUrl: urlPublicaPermanente,
        streamUrl: urlPublicaPermanente,
        downloadUrl: `${urlPublicaPermanente}${urlPublicaPermanente.includes('?') ? '&' : '?'}download=1`,
        mimeType: mimeMp4,
        extensao: mimeMp4.includes('webm') ? 'webm' : 'mp4',
        duracaoSegundos: Number(videoIn.duracaoSegundos || vidAdmExistente?.duracaoSegundos || 10),
        largura: Number(videoIn.largura || vidAdmExistente?.largura || 540),
        altura: Number(videoIn.altura || vidAdmExistente?.altura || 960),
        origemAdm: origemAdmVideo,
        imagemConfirmada: true,
        temAudioConfirmado: (videoIn.temAudioConfirmado ?? vidAdmExistente?.temAudioConfirmado) !== false,
        publicacaoId: pubId,
        publicadoEm: agoraIso,
        videoInvalido: false,
        rascunho: false,
        statusVideo: STATUS_VIDEO_PUBLICADO,
        criadoEm: videoIn.criadoEm || vidAdmExistente?.criadoEm || agoraIso,
      };

      // Atualiza lista do ADM mantendo todos os vídeos anteriores
      if (origemAdmVideo || vidAdmExistente) {
        const proxAdm = [
          videoAtualizado,
          ...listaAdm.filter((v) => v.id !== videoIdEfetivo && v.publicacaoId !== pubId),
        ].slice(0, 200);
        (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = proxAdm;
        if (supabaseAtivo()) {
          await salvarVideosAdmSupabase(proxAdm).catch(() => undefined);
        }
      }

      // Se for vídeo de comércio vinculado a plano (NÃO vídeo ADM), atualiza o pedido e o comércio
      if (!origemAdmVideo && (videoIn.pedidoPlanoId || reqComercioId)) {
        const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
        if (Array.isArray(reg.pedidosPlanos)) {
          const ped = reg.pedidosPlanos.find(
            (p) =>
              (videoIn.pedidoPlanoId && p.id === videoIn.pedidoPlanoId) ||
              (p.videoGerado && p.videoGerado.id === videoIdEfetivo) ||
              (Array.isArray(p.rascunhosVideos) && p.rascunhosVideos.some((rv) => rv.id === videoIdEfetivo))
          );
          if (ped) {
            ped.videoGerado = videoAtualizado;
            const rascAtual = Array.isArray(ped.rascunhosVideos) ? ped.rascunhosVideos : [];
            ped.rascunhosVideos = [
              videoAtualizado,
              ...rascAtual.filter((rv) => rv.id !== videoIdEfetivo),
            ].slice(0, 60);
            ped.atualizadoEm = agoraIso;
            if (supabaseAtivo()) {
              await atualizarPedidoPlanoSupabase(ped.id, {
                video_gerado: videoAtualizado as unknown as Record<string, unknown>,
                atualizado_em: agoraIso,
              }).catch(() => undefined);
            }
          }
        }
        const com = (dbCache.comercios || []).find(
          (c) =>
            (reqComercioId && c.id === reqComercioId) ||
            (videoIdEfetivo && c.videoRubi?.id === videoIdEfetivo)
        );
        if (com) {
          com.videoRubi = videoAtualizado;
        }
      }

      dbCache.publicacoes = [
        pubVideo,
        ...dbCache.publicacoes.filter((p) => p.id !== pubId),
      ];
      invalidarCacheReconciliacaoPontos();
      addTempoReal(`${comercioNome} publicou um vídeo nos Destaques`);
      addTempoRealIA('Comércios', titulo, texto.slice(0, 140));
      saveDb(dbCache);

      return res.status(201).json({
        ok: true,
        status: STATUS_VIDEO_PUBLICADO,
        mensagem: 'Vídeo publicado com sucesso',
        publicacao: sanitizarPublicacaoParaPortal(pubVideo),
        videoGerado: videoAtualizado,
        tempoReal: dbCache.tempoReal,
        tempoRealIA: dbCache.tempoRealIA,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao publicar vídeo no Portal.',
        codigo: 'ERRO_INTERNO',
      });
    }
  });

  app.post('/api/adm/despublicar-video', exigirAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      const videoId = String(body.videoId || body.id || '').trim();
      const publicacaoId = String(body.publicacaoId || '').trim();
      const pedidoPlanoId = String(body.pedidoPlanoId || '').trim();
      const comercioId = String(body.comercioId || '').trim();

      if (!videoId && !publicacaoId && !pedidoPlanoId) {
        return res.status(400).json({
          erro: 'Informe o ID do vídeo para despublicar.',
          codigo: 'ID_AUSENTE',
        });
      }

      let listaAdm = obterListaVideosAdm();
      if (listaAdm.length === 0 && supabaseAtivo()) {
        const remotos = await carregarVideosAdmSupabase();
        if (Array.isArray(remotos) && remotos.length > 0) {
          listaAdm = remotos;
          (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = remotos;
        }
      }

      const vidAdm = listaAdm.find(
        (v) =>
          (videoId && v.id === videoId) ||
          (publicacaoId && (v.publicacaoId === publicacaoId || v.id === publicacaoId))
      );
      const pubIdEfetivo = publicacaoId || vidAdm?.publicacaoId || videoId;
      const agoraIso = new Date().toISOString();

      // Mantém o vídeo no Supabase e apenas muda status_video para 'rascunho'
      if (pubIdEfetivo && supabaseAtivo()) {
        const resUnpub = await atualizarStatusVideoPublicacaoSupabase({
          id: pubIdEfetivo,
          statusVideo: STATUS_VIDEO_RASCUNHO,
          destaqueAdm: false,
          metaPatch: {
            status_video: STATUS_VIDEO_RASCUNHO,
            rascunho: true,
            destaque_adm: false,
            despublicadoEm: agoraIso,
          },
        });
        if (!resUnpub.ok && resUnpub.codigo !== 'NAO_ENCONTRADO') {
          return res.status(502).json({
            erro: resUnpub.erro || 'Não foi possível despublicar o vídeo no Supabase.',
            codigo: resUnpub.codigo || 'SUPABASE_ERRO',
          });
        }
      }

      // Remove apenas de destaquesAdmIds
      const idsRemoverDestaque = new Set([pubIdEfetivo, videoId].filter(Boolean));
      const atuaisDestaques = await obterDestaquesAdmIdsAtual();
      const proxDestaques = atuaisDestaques.filter((id) => !idsRemoverDestaque.has(id));
      if (supabaseAtivo()) {
        await salvarDestaquesAdmSupabase(proxDestaques);
      }
      cacheDestaquesAdmIds = proxDestaques;
      (dbCache as PortalData & { destaquesAdmIds?: string[] }).destaquesAdmIds = proxDestaques;

      // Atualiza status em dbCache.publicacoes sem remover o vídeo
      dbCache.publicacoes = dbCache.publicacoes.map((p) =>
        idsRemoverDestaque.has(p.id)
          ? { ...p, statusVideo: STATUS_VIDEO_RASCUNHO, destaqueAdm: false }
          : p
      );

      // Atualiza nos vídeos do ADM (volta para rascunho preservando publicacaoId)
      let videoAtualizado: VideoRubiGerado | null = null;
      if (vidAdm) {
        videoAtualizado = {
          ...vidAdm,
          rascunho: true,
          statusVideo: STATUS_VIDEO_RASCUNHO,
          publicacaoId: pubIdEfetivo || vidAdm.publicacaoId,
          publicadoEm: undefined,
        };
        const proxAdm = listaAdm.map((v) => (v.id === vidAdm.id ? videoAtualizado! : v));
        (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = proxAdm;
        if (supabaseAtivo()) {
          await salvarVideosAdmSupabase(proxAdm).catch(() => undefined);
        }
      }

      // Se vinculado a um comércio / pedido de plano, volta para rascunho e remove do destaque do perfil
      if (pedidoPlanoId || comercioId || videoId) {
        const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
        if (Array.isArray(reg.pedidosPlanos)) {
          const ped = reg.pedidosPlanos.find(
            (p) =>
              (pedidoPlanoId && p.id === pedidoPlanoId) ||
              (p.videoGerado && p.videoGerado.id === videoId) ||
              (Array.isArray(p.rascunhosVideos) && p.rascunhosVideos.some((rv) => rv.id === videoId))
          );
          if (ped) {
            if (ped.videoGerado && (!videoId || ped.videoGerado.id === videoId || ped.videoGerado.publicacaoId === pubIdEfetivo)) {
              ped.videoGerado = {
                ...ped.videoGerado,
                rascunho: true,
                statusVideo: STATUS_VIDEO_RASCUNHO,
                publicacaoId: pubIdEfetivo || ped.videoGerado.publicacaoId,
                publicadoEm: undefined,
              };
              if (!videoAtualizado) videoAtualizado = ped.videoGerado;
              if (supabaseAtivo()) {
                await atualizarPedidoPlanoSupabase(ped.id, {
                  video_gerado: ped.videoGerado as unknown as Record<string, unknown>,
                  atualizado_em: agoraIso,
                }).catch(() => undefined);
              }
            }
            if (Array.isArray(ped.rascunhosVideos)) {
              ped.rascunhosVideos = ped.rascunhosVideos.map((rv) =>
                rv.id === videoId || (pubIdEfetivo && rv.publicacaoId === pubIdEfetivo)
                  ? {
                      ...rv,
                      rascunho: true,
                      statusVideo: STATUS_VIDEO_RASCUNHO,
                      publicacaoId: pubIdEfetivo || rv.publicacaoId,
                      publicadoEm: undefined,
                    }
                  : rv
              );
            }
          }
        }
        if (comercioId && comercioId !== 'adm-portal') {
          const com = (dbCache.comercios || []).find(
            (c) =>
              c.id === comercioId &&
              c.videoRubi &&
              (!videoId || c.videoRubi.id === videoId || c.videoRubi.publicacaoId === pubIdEfetivo)
          );
          if (com && com.videoRubi) {
            com.videoRubi = null;
          }
        }
      }

      saveDb(dbCache);

      return res.json({
        ok: true,
        videoId,
        publicacaoId: pubIdEfetivo || undefined,
        status: STATUS_VIDEO_RASCUNHO,
        mensagem: 'Vídeo despublicado e retornado para Rascunho.',
        videoGerado: videoAtualizado,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao despublicar vídeo.',
        codigo: 'ERRO_INTERNO',
      });
    }
  });

  app.post('/api/planos/despublicar-video-rubi', async (req, res) => {
    try {
      const sessao = extrairSessaoUsuario(req);
      const body = req.body ?? {};
      const videoId = String(body.videoId || body.id || '').trim();
      const publicacaoId = String(body.publicacaoId || '').trim();
      const pedidoPlanoId = String(body.pedidoPlanoId || '').trim();
      const comercioId = String(body.comercioId || '').trim();

      const { pedidoAlvo, comercioIdPublico } = await localizarOuCriarPedidoRubiComercio({
        sessaoUsuarioId: sessao?.usuarioId,
        comercioIdBody: comercioId,
        pedidoPlanoIdBody: pedidoPlanoId,
        comercioNome: String(body.comercioNome || ''),
        whatsapp: String(body.whatsapp || ''),
      });

      const pubIdEfetivo = publicacaoId || pedidoAlvo.videoGerado?.publicacaoId || videoId;
      const agoraIso = new Date().toISOString();

      if (pubIdEfetivo && supabaseAtivo()) {
        const resUnpub = await atualizarStatusVideoPublicacaoSupabase({
          id: pubIdEfetivo,
          statusVideo: STATUS_VIDEO_RASCUNHO,
          destaqueAdm: false,
          metaPatch: {
            status_video: STATUS_VIDEO_RASCUNHO,
            rascunho: true,
            destaque_adm: false,
            despublicadoEm: agoraIso,
          },
        });
        if (!resUnpub.ok && resUnpub.codigo !== 'NAO_ENCONTRADO') {
          return res.status(502).json({
            erro: resUnpub.erro || 'Não foi possível despublicar o vídeo no Supabase.',
            codigo: resUnpub.codigo || 'SUPABASE_ERRO',
          });
        }
      }

      if (pubIdEfetivo) {
        const atuaisDestaques = await obterDestaquesAdmIdsAtual();
        const proxDestaques = atuaisDestaques.filter((id) => id !== pubIdEfetivo && id !== videoId);
        if (supabaseAtivo()) {
          await salvarDestaquesAdmSupabase(proxDestaques);
        }
        cacheDestaquesAdmIds = proxDestaques;
        (dbCache as PortalData & { destaquesAdmIds?: string[] }).destaquesAdmIds = proxDestaques;
        dbCache.publicacoes = dbCache.publicacoes.map((p) =>
          p.id === pubIdEfetivo || (videoId && p.id === videoId)
            ? { ...p, statusVideo: STATUS_VIDEO_RASCUNHO, destaqueAdm: false }
            : p
        );
      }

      if (pedidoAlvo.videoGerado && (!videoId || pedidoAlvo.videoGerado.id === videoId || pedidoAlvo.videoGerado.publicacaoId === pubIdEfetivo)) {
        pedidoAlvo.videoGerado = {
          ...pedidoAlvo.videoGerado,
          rascunho: true,
          statusVideo: STATUS_VIDEO_RASCUNHO,
          publicacaoId: pubIdEfetivo || pedidoAlvo.videoGerado.publicacaoId,
          publicadoEm: undefined,
        };
        if (supabaseAtivo()) {
          await atualizarPedidoPlanoSupabase(pedidoAlvo.id, {
            video_gerado: pedidoAlvo.videoGerado as unknown as Record<string, unknown>,
            atualizado_em: agoraIso,
          });
        }
      }

      const reg = dbCache as unknown as { pedidosPlanos?: PedidoPlano[] };
      if (Array.isArray(reg.pedidosPlanos)) {
        const localPed = reg.pedidosPlanos.find((p) => p.id === pedidoAlvo.id);
        if (localPed) {
          if (pedidoAlvo.videoGerado) localPed.videoGerado = pedidoAlvo.videoGerado;
          if (Array.isArray(localPed.rascunhosVideos)) {
            localPed.rascunhosVideos = localPed.rascunhosVideos.map((rv) =>
              rv.id === videoId || (pubIdEfetivo && rv.publicacaoId === pubIdEfetivo)
                ? {
                    ...rv,
                    rascunho: true,
                    statusVideo: STATUS_VIDEO_RASCUNHO,
                    publicacaoId: pubIdEfetivo || rv.publicacaoId,
                    publicadoEm: undefined,
                  }
                : rv
            );
          }
        }
      }

      const com = (dbCache.comercios || []).find(
        (c) =>
          c.id === comercioIdPublico &&
          c.videoRubi &&
          (!videoId || c.videoRubi.id === videoId || c.videoRubi.publicacaoId === pubIdEfetivo)
      );
      if (com) {
        com.videoRubi = null;
      }

      saveDb(dbCache);

      return res.json({
        ok: true,
        videoId,
        publicacaoId: pubIdEfetivo || undefined,
        status: STATUS_VIDEO_RASCUNHO,
        mensagem: 'Vídeo despublicado e retornado para Rascunho.',
        pedidoPlanoId: pedidoAlvo.id,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao despublicar vídeo.',
        codigo: 'ERRO_INTERNO',
      });
    }
  });

  app.get('/api/adm/videos-rubi', exigirAdmin, async (_req, res) => {
    try {
      const [todosPedidos, pubsMetaSupa, vidsRemotosAdm] = await Promise.all([
        listarTodosPedidosPlanosSincronizados(),
        supabaseAtivo()
          ? listarVideosPublicacoesSupabase()
          : Promise.resolve(
              (dbCache.publicacoes || [])
                .filter((p) => p.tipo === 'video' || p.midiaTipo === 'video')
                .map((p) => ({ publicacao: p, metaVideo: undefined as MetaVideoPublicacao | undefined }))
            ),
        supabaseAtivo() ? carregarVideosAdmSupabase() : Promise.resolve(null),
      ]);

      const pubsMetaLista = Array.isArray(pubsMetaSupa)
        ? pubsMetaSupa
        : (dbCache.publicacoes || [])
            .filter((p) => p.tipo === 'video' || p.midiaTipo === 'video')
            .map((p) => ({ publicacao: p, metaVideo: undefined as MetaVideoPublicacao | undefined }));

      const pubsPorId = new Map<string, Publicacao>();
      const metaPorPubId = new Map<string, MetaVideoPublicacao | undefined>();
      for (const item of pubsMetaLista) {
        pubsPorId.set(item.publicacao.id, item.publicacao);
        metaPorPubId.set(item.publicacao.id, item.metaVideo || undefined);
      }

      if (Array.isArray(vidsRemotosAdm) && vidsRemotosAdm.length > 0) {
        const atuaisMem = obterListaVideosAdm();
        const porIdAdm = new Map<string, VideoRubiGerado>();
        for (const v of atuaisMem) {
          if (v?.id) porIdAdm.set(v.id, v);
        }
        for (const v of vidsRemotosAdm) {
          if (v?.id && !porIdAdm.has(v.id)) porIdAdm.set(v.id, v);
        }
        (dbCache as unknown as { videosAdm?: VideoRubiGerado[] }).videosAdm = Array.from(
          porIdAdm.values()
        );
      }

      interface ItemVideoAdm {
        id: string;
        videoId?: string;
        publicacaoId?: string;
        pedidoPlanoId?: string;
        comercioId: string;
        comercioNome: string;
        whatsapp: string;
        titulo: string;
        texto?: string;
        logoFoto?: string;
        posterUrl?: string;
        tipoVideo?: TipoVideoPortal;
        voz?: VozVideoPortal;
        origemAdm?: boolean;
        trilhaAudio?: TrilhaVideoRubi;
        comVoz: boolean;
        dataIso: string;
        statusVideo: StatusVideoPortal;
        publicado: boolean;
        urlVideo: string;
        downloadUrl?: string;
        temLinkPermanente: boolean;
        statusLink: 'permanente' | 'legado_base64' | 'invalido';
        invalido: boolean;
        motivoInvalido?: string;
      }

      const itens: ItemVideoAdm[] = [];
      const pubsIncluidas = new Set<string>();
      const videosVistos = new Set<string>();

      const avaliarUrl = (
        urlRaw?: string | null,
        flagInvalido?: boolean,
        semAudioEsperado?: boolean
      ): {
        urlVideo: string;
        temLinkPermanente: boolean;
        statusLink: 'permanente' | 'legado_base64' | 'invalido';
        invalido: boolean;
        motivoInvalido?: string;
      } => {
        const limpo = String(urlRaw || '').trim();
        if (flagInvalido) {
          return {
            urlVideo: '',
            temLinkPermanente: false,
            statusLink: 'invalido',
            invalido: true,
            motivoInvalido: 'Endereço antigo ou temporário expirado',
          };
        }
        if (semAudioEsperado) {
          return {
            urlVideo: ehUrlVideoPublicaPermanente(limpo) ? limpo : '',
            temLinkPermanente: ehUrlVideoPublicaPermanente(limpo),
            statusLink: ehUrlVideoPublicaPermanente(limpo) ? 'permanente' : 'invalido',
            invalido: true,
            motivoInvalido: 'Vídeo sem áudio confirmado',
          };
        }
        if (!limpo) {
          return {
            urlVideo: '',
            temLinkPermanente: false,
            statusLink: 'invalido',
            invalido: true,
            motivoInvalido: 'Sem arquivo de vídeo vinculado',
          };
        }
        const mLocal = limpo.match(/^\/api\/videos-portal\/([a-zA-Z0-9_-]+\.(?:mp4|webm))/i);
        if (mLocal) {
          const existeDisco = fs.existsSync(path.join(VIDEOS_PORTAL_DIR, path.basename(mLocal[1])));
          if (!existeDisco) {
            return {
              urlVideo: '',
              temLinkPermanente: false,
              statusLink: 'invalido',
              invalido: true,
              motivoInvalido: 'Arquivo local de vídeo não encontrado',
            };
          }
          return {
            urlVideo: limpo,
            temLinkPermanente: true,
            statusLink: 'permanente',
            invalido: false,
          };
        }
        if (ehUrlVideoPublicaPermanente(limpo)) {
          return {
            urlVideo: limpo,
            temLinkPermanente: true,
            statusLink: 'permanente',
            invalido: false,
          };
        }
        if (ehUrlVideoTemporaria(limpo)) {
          return {
            urlVideo: '',
            temLinkPermanente: false,
            statusLink: 'invalido',
            invalido: true,
            motivoInvalido: 'Endereço temporário (morre ao fechar o navegador)',
          };
        }
        return {
          urlVideo: limpo.startsWith('data:video/') ? '' : limpo,
          temLinkPermanente: false,
          statusLink: 'legado_base64',
          invalido: true,
          motivoInvalido: 'Sem link permanente (formato antigo)',
        };
      };

      // 1. Vídeos criados diretamente pelo ADM (config/cache) cruzados com publicacoes
      for (const vidAdm of obterListaVideosAdm()) {
        if (!vidAdm || !vidAdm.id || videosVistos.has(vidAdm.id)) continue;
        videosVistos.add(vidAdm.id);
        const pubMatch =
          (vidAdm.publicacaoId ? pubsPorId.get(vidAdm.publicacaoId) : undefined) ||
          pubsPorId.get(vidAdm.id);
        if (pubMatch) pubsIncluidas.add(pubMatch.id);
        const metaMatch = pubMatch ? metaPorPubId.get(pubMatch.id) : undefined;
        const statusVideo = pubMatch
          ? normalizarStatusVideoPortal(
              pubMatch.statusVideo ?? metaMatch?.status_video ?? vidAdm.statusVideo,
              Boolean(vidAdm.rascunho && !pubMatch.statusVideo)
            )
          : STATUS_VIDEO_RASCUNHO;
        const urlCandidata = pubMatch?.videoUrl || vidAdm.videoUrl || vidAdm.streamUrl || '';
        const semAudio = vidAdm.temAudioConfirmado === false && vidAdm.trilhaAudio !== 'sem_audio';
        const aval = avaliarUrl(
          urlCandidata,
          Boolean(vidAdm.videoInvalido || pubMatch?.videoInvalido),
          semAudio
        );
        itens.push({
          id: vidAdm.id,
          videoId: vidAdm.id,
          publicacaoId: pubMatch?.id || vidAdm.publicacaoId,
          comercioId: 'adm-portal',
          comercioNome: sanitizarTextoPortuguesComAcento(vidAdm.comercioNome || 'INDAIÁ NEWS'),
          whatsapp: vidAdm.whatsapp || '',
          titulo: sanitizarTextoPortuguesComAcento(vidAdm.titulo || pubMatch?.titulo || 'Vídeo Portal INDAIÁ NEWS'),
          texto: sanitizarTextoPortuguesComAcento(vidAdm.texto || ''),
          logoFoto: vidAdm.logoFoto,
          posterUrl: vidAdm.posterUrl,
          tipoVideo: vidAdm.tipoVideo,
          voz: vidAdm.voz,
          origemAdm: true,
          trilhaAudio: vidAdm.trilhaAudio,
          comVoz: Boolean(vidAdm.comVoz),
          dataIso: pubMatch?.criadoEm || vidAdm.publicadoEm || vidAdm.criadoEm,
          statusVideo,
          publicado: statusVideo === STATUS_VIDEO_PUBLICADO,
          urlVideo: aval.urlVideo,
          downloadUrl: aval.urlVideo ? `${aval.urlVideo}${aval.urlVideo.includes('?') ? '&' : '?'}download=1` : undefined,
          temLinkPermanente: aval.temLinkPermanente,
          statusLink: aval.statusLink,
          invalido: aval.invalido,
          motivoInvalido: aval.motivoInvalido,
        });
      }

      // 2. Vídeos vinculados a pedidos Plano Rubi
      for (const ped of todosPedidos) {
        const listaPeds = [
          ...(ped.videoGerado ? [ped.videoGerado] : []),
          ...(Array.isArray(ped.rascunhosVideos) ? ped.rascunhosVideos : []),
        ];
        for (const vid of listaPeds) {
          if (!vid) continue;
          const chaveUnicaVid = vid.id || `ped-${ped.id}`;
          if (videosVistos.has(chaveUnicaVid)) continue;
          videosVistos.add(chaveUnicaVid);

          let pubMatch =
            (vid.publicacaoId ? pubsPorId.get(vid.publicacaoId) : undefined) ||
            (vid.id ? pubsPorId.get(vid.id) : undefined);
          if (!pubMatch && vid.videoUrl) {
            pubMatch = pubsMetaLista.find(
              ({ publicacao: p }) =>
                !pubsIncluidas.has(p.id) &&
                (p.videoUrl === vid.videoUrl || p.midiaUrl === vid.videoUrl)
            )?.publicacao;
          }
          if (pubMatch) pubsIncluidas.add(pubMatch.id);
          const metaMatch = pubMatch ? metaPorPubId.get(pubMatch.id) : undefined;
          const statusVideo = pubMatch
            ? normalizarStatusVideoPortal(
                pubMatch.statusVideo ?? metaMatch?.status_video ?? vid.statusVideo,
                Boolean(vid.rascunho && !pubMatch.statusVideo)
              )
            : STATUS_VIDEO_RASCUNHO;

          const urlCandidata =
            pubMatch?.videoUrl || vid.videoUrl || vid.streamUrl || '';
          const semAudio = vid.temAudioConfirmado === false && vid.trilhaAudio !== 'sem_audio';
          const aval = avaliarUrl(
            urlCandidata,
            Boolean(vid.videoInvalido || pubMatch?.videoInvalido),
            semAudio
          );
          const urlPlay =
            aval.urlVideo ||
            (pubMatch?.id && aval.statusLink === 'legado_base64'
              ? `/api/planos/video-publicacao/${encodeURIComponent(pubMatch.id)}`
              : '');

          itens.push({
            id: vid.id || pubMatch?.id || `ped-${ped.id}`,
            videoId: vid.id,
            publicacaoId: pubMatch?.id || vid.publicacaoId,
            pedidoPlanoId: ped.id,
            comercioId: ped.comercioId || ped.usuarioId || ped.id,
            comercioNome: sanitizarTextoPortuguesComAcento(vid.comercioNome || ped.nomeComercio || 'Comércio'),
            whatsapp: vid.whatsapp || ped.whatsapp || '',
            titulo: sanitizarTextoPortuguesComAcento(vid.titulo || pubMatch?.titulo || 'Vídeo Rubi'),
            texto: sanitizarTextoPortuguesComAcento(vid.texto || ''),
            logoFoto: vid.logoFoto,
            posterUrl: vid.posterUrl,
            tipoVideo: vid.tipoVideo,
            voz: vid.voz,
            origemAdm: Boolean(vid.origemAdm),
            trilhaAudio: vid.trilhaAudio,
            comVoz: Boolean(vid.comVoz),
            dataIso: pubMatch?.criadoEm || vid.publicadoEm || vid.criadoEm || ped.atualizadoEm || ped.criadoEm,
            statusVideo,
            publicado: statusVideo === STATUS_VIDEO_PUBLICADO,
            urlVideo: urlPlay,
            downloadUrl: urlPlay ? `${urlPlay}${urlPlay.includes('?') ? '&' : '?'}download=1` : undefined,
            temLinkPermanente: aval.temLinkPermanente,
            statusLink: aval.statusLink,
            invalido: aval.invalido,
            motivoInvalido: aval.motivoInvalido,
          });
        }
      }

      // 3. Todos os demais vídeos salvos diretamente em public.publicacoes (rascunhos e publicados)
      for (const { publicacao: pub, metaVideo } of pubsMetaLista) {
        if (pubsIncluidas.has(pub.id)) continue;
        const vidIdMeta = String(metaVideo?.videoId || pub.id).trim();
        if (videosVistos.has(vidIdMeta)) continue;
        videosVistos.add(vidIdMeta);
        const urlRaw = pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '');
        const aval = avaliarUrl(urlRaw, Boolean(pub.videoInvalido));
        const statusVideo = normalizarStatusVideoPortal(
          pub.statusVideo ?? metaVideo?.status_video,
          Boolean(metaVideo?.rascunho)
        );
        const origemAdmItem =
          typeof metaVideo?.origemAdm === 'boolean'
            ? metaVideo.origemAdm
            : pub.comercioId === 'adm-portal' || pub.usuarioId === 'adm-portal' || Boolean(pub.destaqueAdm);
        itens.push({
          id: vidIdMeta || pub.id,
          videoId: vidIdMeta,
          publicacaoId: pub.id,
          pedidoPlanoId: metaVideo?.pedidoPlanoId,
          comercioId: origemAdmItem ? 'adm-portal' : pub.comercioId || pub.usuarioId || pub.id,
          comercioNome: sanitizarTextoPortuguesComAcento(metaVideo?.comercioNome || pub.autorNome || 'Comércio'),
          whatsapp: metaVideo?.whatsapp || pub.whatsapp || '',
          titulo: sanitizarTextoPortuguesComAcento(pub.titulo || 'Vídeo Portal'),
          texto: sanitizarTextoPortuguesComAcento(pub.texto || ''),
          logoFoto: metaVideo?.logoFoto || pub.autorFoto,
          posterUrl: metaVideo?.posterUrl,
          tipoVideo: metaVideo?.tipoVideo,
          voz: metaVideo?.voz,
          origemAdm: origemAdmItem,
          trilhaAudio: metaVideo?.trilhaAudio,
          comVoz: Boolean(metaVideo?.comVoz),
          dataIso: metaVideo?.publicadoEm || pub.criadoEm || metaVideo?.criadoEm || new Date().toISOString(),
          statusVideo,
          publicado: statusVideo === STATUS_VIDEO_PUBLICADO,
          urlVideo: aval.urlVideo,
          downloadUrl: aval.urlVideo ? `${aval.urlVideo}${aval.urlVideo.includes('?') ? '&' : '?'}download=1` : undefined,
          temLinkPermanente: aval.temLinkPermanente,
          statusLink: aval.statusLink,
          invalido: aval.invalido,
          motivoInvalido: aval.motivoInvalido,
        });
      }

      itens.sort((a, b) => (Date.parse(b.dataIso) || 0) - (Date.parse(a.dataIso) || 0));

      const mesAtualKey = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
      }).format(new Date());

      const ehDoMesAtual = (iso: string): boolean => {
        const dt = new Date(iso);
        if (Number.isNaN(dt.getTime())) return false;
        const chave = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Sao_Paulo',
          year: 'numeric',
          month: '2-digit',
        }).format(dt);
        return chave === mesAtualKey;
      };

      const usoPorComercio = new Map<
        string,
        {
          comercioId: string;
          comercioNome: string;
          whatsapp: string;
          idsNoMes: Set<string>;
          idsTotal: Set<string>;
        }
      >();

      const chaveUnicaComercio = (whatsapp: string, comercioId: string, comercioNome: string) => {
        const dig = normalizarDigitsWhatsapp(whatsapp);
        return dig.length >= 8
          ? `w:${dig}`
          : comercioId
            ? `id:${comercioId}`
            : `n:${comercioNome.trim().toLowerCase()}`;
      };

      const obterOuCriarUso = (comercioId: string, comercioNome: string, whatsapp: string) => {
        const chave = chaveUnicaComercio(whatsapp, comercioId, comercioNome);
        let atual = usoPorComercio.get(chave);
        if (!atual) {
          atual = {
            comercioId,
            comercioNome,
            whatsapp,
            idsNoMes: new Set<string>(),
            idsTotal: new Set<string>(),
          };
          usoPorComercio.set(chave, atual);
        }
        return atual;
      };

      for (const it of itens) {
        const atual = obterOuCriarUso(it.comercioId, it.comercioNome, it.whatsapp);
        const idUnico = it.videoId || it.publicacaoId || it.id;
        atual.idsTotal.add(idUnico);
        if (ehDoMesAtual(it.dataIso)) {
          atual.idsNoMes.add(idUnico);
        }
      }

      for (const ped of todosPedidos) {
        const hist = ped.videoGerado?.historicoVideosMes;
        if (!Array.isArray(hist) || hist.length === 0) continue;
        const atual = obterOuCriarUso(
          ped.comercioId || ped.usuarioId || ped.id,
          ped.videoGerado?.comercioNome || ped.nomeComercio || 'Comércio',
          ped.videoGerado?.whatsapp || ped.whatsapp || ''
        );
        for (const h of hist) {
          if (!h?.id || !h?.criadoEm) continue;
          atual.idsTotal.add(h.id);
          if (ehDoMesAtual(h.criadoEm)) {
            atual.idsNoMes.add(h.id);
          }
        }
      }

      const usoPorComercioMes = Array.from(usoPorComercio.values())
        .map((u) => ({
          comercioId: u.comercioId,
          comercioNome: u.comercioNome,
          whatsapp: u.whatsapp,
          videosNoMes: u.idsNoMes.size,
          totalVideos: u.idsTotal.size,
        }))
        .sort((a, b) => b.videosNoMes - a.videosNoMes || b.totalVideos - a.totalVideos);

      const totalMesAtual = usoPorComercioMes.reduce((acc, u) => acc + u.videosNoMes, 0);

      const totalInvalidos = itens.filter(
        (v) => v.invalido || !v.temLinkPermanente
      ).length;
      const totalPublicados = itens.filter(
        (v) => v.publicado && !v.invalido && v.temLinkPermanente
      ).length;
      const totalNaoPublicados = itens.filter(
        (v) => !v.publicado && !v.invalido && v.temLinkPermanente
      ).length;

      return res.json({
        videos: itens,
        resumo: {
          mesReferencia: mesAtualKey,
          limiteMensal: LIMITE_VIDEOS_RUBI_MES,
          totalVideos: itens.length,
          totalPublicados,
          totalNaoPublicados,
          totalInvalidos,
          totalMesAtual,
          usoPorComercioMes,
        },
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao listar Vídeos Rubi.',
      });
    }
  });

  app.delete('/api/adm/videos-rubi', exigirAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      if (!body.videoId && !body.publicacaoId && !body.pedidoPlanoId) {
        return res.status(400).json({ erro: 'Informe qual vídeo deve ser excluído.' });
      }
      const resultado = await removerVideoRubiAdm({
        videoId: body.videoId,
        publicacaoId: body.publicacaoId,
        pedidoPlanoId: body.pedidoPlanoId,
        urlVideo: body.urlVideo,
        comercioId: body.comercioId,
        comercioNome: body.comercioNome,
        whatsapp: body.whatsapp,
      });
      return res.json({ ok: true, ...resultado });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao excluir Vídeo Rubi.',
      });
    }
  });

  app.post('/api/adm/videos-rubi/excluir-lote', exigirAdmin, async (req, res) => {
    try {
      const itens = Array.isArray(req.body?.itens) ? req.body.itens : [];
      if (itens.length === 0) {
        return res.status(400).json({ erro: 'Nenhum vídeo selecionado para exclusão.' });
      }
      let excluidos = 0;
      for (const it of itens.slice(0, 100)) {
        if (!it || (!it.videoId && !it.publicacaoId && !it.pedidoPlanoId)) continue;
        await removerVideoRubiAdm({
          videoId: it.videoId,
          publicacaoId: it.publicacaoId,
          pedidoPlanoId: it.pedidoPlanoId,
          urlVideo: it.urlVideo,
          comercioId: it.comercioId,
          comercioNome: it.comercioNome,
          whatsapp: it.whatsapp,
        });
        excluidos += 1;
      }
      return res.json({ ok: true, excluidos });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao limpar vídeos em lote.',
      });
    }
  });

  app.post('/api/adm/cupons/:id/status', exigirAdmin, async (req, res) => {
    await sincronizarCuponsEAchadosComSupabase();
    const id = String(req.params.id || '').trim();
    const { statusAprovacao } = req.body ?? {};
    const statusValido: 'aprovado' | 'pausado' | 'pendente' =
      statusAprovacao === 'pausado'
        ? 'pausado'
        : statusAprovacao === 'pendente'
          ? 'pendente'
          : 'aprovado';
    const lista = Array.isArray(dbCache.cupons) ? dbCache.cupons : [];
    const alvo = lista.find((c) => c.id === id);
    if (!alvo) {
      return res.status(404).json({ erro: 'Cupom não encontrado.' });
    }
    const atualizado: CupomEmpresa = {
      ...alvo,
      statusAprovacao: statusValido,
      pausado: statusValido === 'pausado',
    };
    const salvo = await salvarCupomSupabase(atualizado);
    if (!salvo.ok) {
      return res.status(502).json({
        erro: salvo.erro || 'Não foi possível atualizar o cupom no Supabase.',
      });
    }
    dbCache.cupons = lista.map((c) => (c.id === id ? atualizado : c));
    return res.json(await montarResumoAdm());
  });

  app.delete('/api/adm/cupons/:id', exigirAdmin, async (req, res) => {
    await sincronizarCuponsEAchadosComSupabase();
    const id = String(req.params.id || '').trim();
    const lista = Array.isArray(dbCache.cupons) ? dbCache.cupons : [];
    if (!lista.some((c) => c.id === id)) {
      return res.status(404).json({ erro: 'Cupom não encontrado.' });
    }
    const del = await excluirCupomSupabase(id);
    if (!del.ok) {
      return res.status(502).json({
        erro: del.erro || 'Não foi possível excluir o cupom no Supabase.',
      });
    }
    dbCache.cupons = lista.filter((c) => c.id !== id);
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/achados/:id/status', exigirAdmin, async (req, res) => {
    await sincronizarCuponsEAchadosComSupabase();
    const id = String(req.params.id || '').trim();
    const { statusAprovacao } = req.body ?? {};
    const statusValido: 'aprovado' | 'pausado' | 'pendente' =
      statusAprovacao === 'pausado'
        ? 'pausado'
        : statusAprovacao === 'pendente'
          ? 'pendente'
          : 'aprovado';
    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const lista = Array.isArray(reg.achados) ? reg.achados : [];
    const alvo = lista.find((a) => a.id === id);
    if (!alvo) {
      return res.status(404).json({ erro: 'Achado não encontrado.' });
    }
    const atualizado: AchadoIndaiatuba = {
      ...alvo,
      statusAprovacao: statusValido,
    };
    const salvo = await salvarAchadoSupabase(atualizado);
    if (!salvo.ok) {
      return res.status(502).json({
        erro: salvo.erro || 'Não foi possível atualizar o achado no Supabase.',
      });
    }
    reg.achados = lista.map((a) => (a.id === id ? atualizado : a));
    return res.json(await montarResumoAdm());
  });

  app.delete('/api/adm/achados/:id', exigirAdmin, async (req, res) => {
    await sincronizarCuponsEAchadosComSupabase();
    const id = String(req.params.id || '').trim();
    const reg = dbCache as PortalData & { achados?: AchadoIndaiatuba[] };
    const lista = Array.isArray(reg.achados) ? reg.achados : [];
    if (!lista.some((a) => a.id === id)) {
      return res.status(404).json({ erro: 'Achado não encontrado.' });
    }
    const del = await excluirAchadoSupabase(id);
    if (!del.ok) {
      return res.status(502).json({
        erro: del.erro || 'Não foi possível excluir o achado no Supabase.',
      });
    }
    reg.achados = lista.filter((a) => a.id !== id);
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/cupom-do-dia', exigirAdmin, async (req, res) => {
    const { comercioId, titulo, precoAntigo, precoNovo } = req.body ?? {};
    if (!comercioId || typeof comercioId !== 'string') {
      return res.status(400).json({ erro: 'Selecione um comércio para o Cupom do Dia.' });
    }
    const cfg: CupomDoDiaConfig = {
      comercioId: comercioId.trim().slice(0, 60),
      titulo: typeof titulo === 'string' && titulo.trim() ? titulo.trim().slice(0, 120) : undefined,
      precoAntigo:
        typeof precoAntigo === 'string' && precoAntigo.trim()
          ? precoAntigo.trim().slice(0, 40)
          : undefined,
      precoNovo:
        typeof precoNovo === 'string' && precoNovo.trim()
          ? precoNovo.trim().slice(0, 40)
          : undefined,
    };
    dbCache.cupomConfig = cfg;
    saveDb(dbCache);
    const comercioAlvo = dbCache.comercios.find((c) => c.id === cfg.comercioId);
    await salvarCupomConfigSupabase(
      cfg,
      comercioAlvo?.nome || 'Comércio de Indaiatuba',
      dataHojeIndaiatuba()
    );
    return res.json(await montarResumoAdm());
  });

  app.delete('/api/adm/cupom-do-dia', exigirAdmin, async (_req, res) => {
    dbCache.cupomConfig = undefined;
    saveDb(dbCache);
    await removerCupomConfigSupabase();
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/sorteio-relampago', exigirAdmin, async (req, res) => {
    const { premio, horario, sortearAgora } = req.body ?? {};
    const hoje = dataHojeIndaiatuba();
    garantirDiaAtualSorteio();
    const existente =
      (supabaseAtivo() ? await buscarSorteioConfigHojeSupabase(hoje) : null) ||
      (dbCache.sorteioRelampago?.data === hoje ? dbCache.sorteioRelampago : null);

    const premioFinal =
      typeof premio === 'string' && premio.trim()
        ? premio.trim().slice(0, 140)
        : existente?.premio || '';
    if (!premioFinal) {
      return res.status(400).json({ erro: 'Informe o prêmio real do Sorteio Relâmpago.' });
    }
    const atual: SorteioRelampagoEstado = existente || {
      data: hoje,
      premio: premioFinal,
      horario: '21h00',
      participantesIds: [],
      totalParticipantes: 0,
    };
    atual.premio = premioFinal;
    if (typeof horario === 'string' && horario.trim()) {
      atual.horario = horario.trim().slice(0, 30);
    }
    if (sortearAgora) {
      if (atual.participantesIds.length > 0) {
        const indice = Math.floor(Math.random() * atual.participantesIds.length);
        atual.ganhadorCodigo = atual.participantesIds[indice];
        atual.sorteadoEm = horaAtualIndaiatuba();
      } else {
        atual.ganhadorCodigo = 'Nenhum participante inscrito hoje';
        atual.sorteadoEm = horaAtualIndaiatuba();
      }
    }

    dbCache.sorteioRelampago = atual;
    saveDb(dbCache);
    await salvarSorteioConfigSupabase(atual);
    return res.json(await montarResumoAdm());
  });

  app.delete('/api/adm/sorteio-relampago', exigirAdmin, async (_req, res) => {
    const hoje = dataHojeIndaiatuba();
    dbCache.sorteioRelampago = undefined;
    saveDb(dbCache);
    await removerSorteioConfigSupabase(hoje);
    return res.json(await montarResumoAdm());
  });

  app.get('/api/adm/servicos', exigirAdmin, async (_req, res) => {
    const todos = await listarTodosServicosSincronizados();
    return res.json({ servicos: todos });
  });

  app.post('/api/adm/servicos/:id/status', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const { statusAprovacao, planoDestaque } = req.body ?? {};
      const statusValido =
        statusAprovacao === 'aprovado' ||
        statusAprovacao === 'rejeitado' ||
        statusAprovacao === 'pendente'
          ? statusAprovacao
          : undefined;
      const planoValido =
        planoDestaque === 'basico' ||
        planoDestaque === 'ouro' ||
        planoDestaque === 'rubi'
          ? planoDestaque
          : undefined;

      if (!statusValido && !planoValido) {
        return res.status(400).json({ erro: 'Informe um status ou plano válido.' });
      }

      const resultado = await atualizarStatusServicoAdm(id, { statusValido, planoValido });
      if (!resultado.ok) {
        return res.status(resultado.statusCode).json({ erro: resultado.erro });
      }
      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar serviço.',
      });
    }
  });

  app.post('/api/adm/servicos/:id/midia', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) {
        return res.status(400).json({ erro: 'ID do serviço inválido.' });
      }
      const {
        fotoProfissional,
        fotos,
        foto,
        videoUrl,
        videoDuracaoSeg,
        removerVideo,
      } = req.body ?? {};
      const lista = obterListaServicosLocal();
      const local = lista.find((s) => s.id === id);
      const remoto = supabaseAtivo() ? await buscarServicoPorIdSupabase(id) : null;

      if (!remoto && !local) {
        return res.status(404).json({ erro: 'Serviço não encontrado.' });
      }

      const fotoProfAnterior =
        urlFotoSegura(remoto?.foto_profissional) || local?.fotoProfissional || undefined;
      const novaFotoProfissional =
        fotoProfissional === undefined
          ? fotoProfAnterior
          : fotoProfissional === null || fotoProfissional === ''
            ? undefined
            : urlFotoSegura(fotoProfissional);

      const videoAnterior = remoto?.video_url || local?.videoUrl || undefined;
      const fotosNorm = normalizarFotosServico(fotos, foto);
      const fotoCapa = fotosNorm[0] || undefined;

      let novoVideoUrl: string | undefined = videoAnterior;
      let novaDuracao: number | undefined =
        normalizarDuracaoVideoServico(
          remoto?.video_duracao_seg ?? local?.videoDuracaoSeg
        );

      if (removerVideo === true || videoUrl === null || videoUrl === '') {
        novoVideoUrl = undefined;
        novaDuracao = undefined;
      } else if (typeof videoUrl === 'string' && videoUrl.trim()) {
        const videoLimpo = videoUrl.trim();
        if (videoLimpo === videoAnterior) {
          novoVideoUrl = videoAnterior;
          const durInformada = normalizarDuracaoVideoServico(videoDuracaoSeg);
          if (durInformada && durInformada <= 60) novaDuracao = durInformada;
        } else {
          const proc = await processarVideoServico(videoLimpo, videoDuracaoSeg, id);
          if (!proc.ok) {
            return res.status(400).json({ erro: proc.erro });
          }
          novoVideoUrl = proc.videoUrl;
          novaDuracao = proc.videoDuracaoSeg;
        }
      }

      if (supabaseAtivo()) {
        const resSupa = await atualizarServicoSupabase(id, {
          foto_profissional: novaFotoProfissional || null,
          foto: fotoCapa || null,
          fotos: fotosNorm.length > 0 ? fotosNorm : [],
          video_url: novoVideoUrl || null,
          video_duracao_seg: novoVideoUrl && novaDuracao ? novaDuracao : null,
        });
        if (!resSupa.ok) {
          return res.status(502).json({
            erro: resSupa.erro || 'Não foi possível atualizar fotos e vídeo no Supabase.',
          });
        }
      }

      if (videoAnterior && videoAnterior !== novoVideoUrl) {
        void excluirVideoRubiStorageSupabase(videoAnterior);
      }

      if (local) {
        local.fotoProfissional = novaFotoProfissional;
        local.foto = fotoCapa;
        local.fotos = fotosNorm.length > 0 ? fotosNorm : undefined;
        local.videoUrl = novoVideoUrl;
        local.videoDuracaoSeg = novoVideoUrl ? novaDuracao : undefined;
        saveDb(dbCache);
      } else if (remoto) {
        const atualizado = converterRowParaServico({
          ...remoto,
          foto_profissional: novaFotoProfissional || null,
          foto: fotoCapa || null,
          fotos: fotosNorm.length > 0 ? fotosNorm : null,
          video_url: novoVideoUrl || null,
          video_duracao_seg: novoVideoUrl && novaDuracao ? novaDuracao : null,
        });
        lista.unshift(atualizado);
        saveDb(dbCache);
      }

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao salvar fotos e vídeo do serviço.',
      });
    }
  });

  app.post('/api/adm/servicos/:id/redefinir-senha', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const novaSenha = typeof req.body?.novaSenha === 'string' ? req.body.novaSenha : '';
      if (!id) {
        return res.status(400).json({ erro: 'ID do serviço inválido.' });
      }
      if (novaSenha.length < 6) {
        return res.status(400).json({ erro: 'A nova senha deve ter pelo menos 6 caracteres.' });
      }

      const lista = obterListaServicosLocal();
      const local = lista.find((s) => s.id === id);
      const remoto = supabaseAtivo() ? await buscarServicoPorIdSupabase(id) : null;
      if (!remoto && !local) {
        return res.status(404).json({ erro: 'Serviço não encontrado.' });
      }

      const novoHash = hashSenha(novaSenha);
      if (supabaseAtivo()) {
        const upRes = await atualizarServicoSupabase(id, { senha_hash: novoHash });
        if (!upRes.ok) {
          return res.status(502).json({
            erro: upRes.erro || 'Não foi possível redefinir a senha no Supabase.',
          });
        }
      }
      obterMapaSenhasProfissionaisLocal()[id] = novoHash;
      if (local) local.temSenha = true;
      revogarTodasSessoesProfissional(id);
      saveDb(dbCache);

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao redefinir senha.',
      });
    }
  });

  app.delete('/api/adm/servicos/:id', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const reg = dbCache as unknown as { servicos?: ServicoAutonomo[] };
    const alvoLocal = Array.isArray(reg.servicos)
      ? reg.servicos.find((s) => s.id === id)
      : undefined;
    if (alvoLocal?.videoUrl) {
      void excluirVideoRubiStorageSupabase(alvoLocal.videoUrl);
    }
    if (Array.isArray(reg.servicos)) {
      reg.servicos = reg.servicos.filter((s) => s.id !== id);
    }
    delete obterMapaSenhasProfissionaisLocal()[id];
    revogarTodasSessoesProfissional(id);
    saveDb(dbCache);
    if (supabaseAtivo()) {
      const remoto = await buscarServicoPorIdSupabase(id);
      if (remoto?.video_url) {
        void excluirVideoRubiStorageSupabase(remoto.video_url);
      }
      await excluirServicoSupabase(id);
    }
    return res.json(await montarResumoAdm());
  });

  // =========================================================================
  // ÁREA DE REPRESENTANTES (100% isolada de indicação de usuário / pontos)
  // =========================================================================
  const obterRepresentantesLocal = (): RepresentantePerfil[] => {
    const reg = dbCache as unknown as { representantes?: RepresentantePerfil[] };
    if (!Array.isArray(reg.representantes)) reg.representantes = [];
    return reg.representantes;
  };

  const obterComissoesLocal = (): ComissaoRepresentante[] => {
    const reg = dbCache as unknown as { comissoesRepresentantes?: ComissaoRepresentante[] };
    if (!Array.isArray(reg.comissoesRepresentantes)) reg.comissoesRepresentantes = [];
    return reg.comissoesRepresentantes;
  };

  const parseNumeroSeguro = (valor: unknown): number => {
    if (typeof valor === 'number') {
      return Number.isFinite(valor) ? valor : 0;
    }
    if (typeof valor === 'string') {
      const limpo = valor.replace(/[^\d,.-]/g, '').trim();
      if (!limpo) return 0;
      const normalizado =
        limpo.includes(',') && limpo.includes('.')
          ? limpo.replace(/\./g, '').replace(',', '.')
          : limpo.replace(',', '.');
      const num = Number(normalizado);
      return Number.isFinite(num) ? num : 0;
    }
    return 0;
  };

  const ehComercioTesteFicticio = (nome?: string | null): boolean => {
    const nomeL = String(nome || '').trim().toLowerCase();
    if (!nomeL) return false;
    return (
      nomeL.includes('padaria teste rep') ||
      nomeL.includes('comercio invalido') ||
      nomeL.includes('comércio inválido') ||
      nomeL.includes('loja de teste') ||
      nomeL.includes('teste rep verificacao') ||
      nomeL.includes('teste rep verificação')
    );
  };

  const dataIsoSegura = (valor: unknown): string => {
    if (typeof valor === 'string' && valor.trim()) {
      const t = Date.parse(valor);
      if (Number.isFinite(t)) return new Date(t).toISOString();
    }
    return new Date().toISOString();
  };

  const converterRowParaRepresentante = (row: RepresentanteSupabaseRow): RepresentantePerfil => {
    const stAprov = String(row.status_aprovacao || '').trim().toLowerCase();
    const stSimples = String(row.status || '').trim().toLowerCase();
    let statusNorm: 'pendente' | 'aprovado' | 'rejeitado' = 'pendente';
    if (stAprov === 'aprovado' || stSimples === 'aprovado' || row.aprovado === true) {
      statusNorm = 'aprovado';
    } else if (
      stAprov === 'rejeitado' ||
      stAprov === 'recusado' ||
      stSimples === 'rejeitado' ||
      stSimples === 'recusado'
    ) {
      statusNorm = 'rejeitado';
    }

    return {
      id: String(row.id || ''),
      usuarioId: String(row.usuario_id || ''),
      nome: String(row.nome || ''),
      whatsapp: String(row.whatsapp || ''),
      regiao: String(row.regiao || row.bairro_cidade || ''),
      chavePix: row.chave_pix ? String(row.chave_pix) : undefined,
      login: row.login ? String(row.login) : undefined,
      email: row.email ? String(row.email) : undefined,
      foto: row.foto ? String(row.foto) : undefined,
      codigo: String(row.codigo || '').trim().toUpperCase(),
      statusAprovacao: statusNorm,
      criadoEm: dataIsoSegura(row.criado_em),
      aprovadoEm: row.aprovado_em ? String(row.aprovado_em) : undefined,
      recusadoEm: row.recusado_em ? String(row.recusado_em) : undefined,
      motivoRecusa: row.motivo_recusa ? String(row.motivo_recusa) : undefined,
      ativo: typeof row.ativo === 'boolean' ? row.ativo : statusNorm === 'aprovado',
      aprovado: typeof row.aprovado === 'boolean' ? row.aprovado : statusNorm === 'aprovado',
      indicadoPor: row.indicado_por ? String(row.indicado_por).trim().toUpperCase() : undefined,
      representanteCodigo: row.representante_codigo
        ? String(row.representante_codigo).trim().toUpperCase()
        : undefined,
      codigoIndicacao:
        (row.codigo_indicacao && ehCodigoIndValido(row.codigo_indicacao)
          ? String(row.codigo_indicacao).trim().toUpperCase()
          : undefined) ||
        (row.id ? obterMapaCodigosIndicacaoCache()[`rep:${row.id}`] : undefined) ||
        (row.usuario_id ? obterMapaCodigosIndicacaoCache()[`usr:${row.usuario_id}`] : undefined),
    };
  };

  const converterRowParaComissao = (
    row: ComissaoRepresentanteSupabaseRow
  ): ComissaoRepresentante => {
    const planoStr = String(row.plano || '').trim().toLowerCase();
    const planoNorm: 'ouro' | 'rubi' = planoStr.includes('rubi') ? 'rubi' : 'ouro';
    const tipoStr = String(row.tipo_venda || '').trim().toLowerCase();
    const tipoNorm: 'primeira_venda' | 'renovacao' =
      tipoStr.includes('renov') || tipoStr === '10' ? 'renovacao' : 'primeira_venda';
    const statusStr = String(row.status || '').trim().toLowerCase();
    const statusNorm: 'a_receber' | 'paga' =
      statusStr === 'paga' || statusStr === 'pago' ? 'paga' : 'a_receber';

    return {
      id: String(row.id || ''),
      representanteId: String(row.representante_id || ''),
      representanteCodigo: String(row.representante_codigo || '').trim().toUpperCase(),
      comercioId: String(row.comercio_id || ''),
      comercioNome: String(row.comercio_nome || ''),
      pedidoPlanoId: row.pedido_plano_id ? String(row.pedido_plano_id) : undefined,
      plano: planoNorm,
      tipoVenda: tipoNorm,
      valorPlano: parseNumeroSeguro(row.valor_plano),
      percentual: parseNumeroSeguro(row.percentual),
      valorComissao: parseNumeroSeguro(row.valor_comissao),
      status: statusNorm,
      criadoEm: dataIsoSegura(row.criado_em),
      pagaEm: row.paga_em ? String(row.paga_em) : undefined,
    };
  };

  let ultimaMigracaoRepMs = 0;
  let migracaoRepPromessa: Promise<void> | null = null;

  const gerarCodigoRepUnico = (nome: string, usados: Set<string>, preferido?: string): string => {
    const prefLimpo = (preferido || '').trim().toUpperCase();
    if (prefLimpo && prefLimpo.startsWith('REP-') && !usados.has(prefLimpo)) {
      usados.add(prefLimpo);
      return prefLimpo;
    }
    const prefixo = nome
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'R');
    for (let i = 0; i < 40; i++) {
      const cand = `REP-${prefixo}${Math.floor(100 + Math.random() * 900)}`;
      if (!usados.has(cand)) {
        usados.add(cand);
        return cand;
      }
    }
    const fallback = `REP-${prefixo}${String(Date.now()).slice(-4)}`;
    usados.add(fallback);
    return fallback;
  };

  const garantirMigracaoRepresentantesSupabase = async (forcar = false): Promise<void> => {
    if (!supabaseAtivo()) return;
    if (!forcar && Date.now() - ultimaMigracaoRepMs < 15000) return;
    if (migracaoRepPromessa) {
      await migracaoRepPromessa;
      return;
    }

    migracaoRepPromessa = (async () => {
      try {
        const [rowsReps, rowsUsuarios, rowsPedidos] = await Promise.all([
          listarRepresentantesSupabase(),
          listarUsuariosSupabase(),
          listarPedidosPlanosSupabase(),
        ]);
        if (!Array.isArray(rowsReps) || !Array.isArray(rowsUsuarios)) return;

        const idsUsuariosExist = new Set<string>();
        const loginsExist = new Set<string>();
        const emailsExist = new Set<string>();
        const whatsExist = new Set<string>();
        const codigosExist = new Set<string>();

        for (const r of rowsReps) {
          if (r.usuario_id) idsUsuariosExist.add(String(r.usuario_id));
          if (r.login) loginsExist.add(String(r.login).trim().toLowerCase());
          if (r.email) emailsExist.add(String(r.email).trim().toLowerCase());
          const d = normalizarDigitsWhatsapp(String(r.whatsapp || ''));
          if (d.length >= 8) whatsExist.add(d);
          if (r.codigo) codigosExist.add(String(r.codigo).trim().toUpperCase());
        }

        // Códigos REP-XXX referenciados por comércios/pedidos que ainda não possuem dono em representantes
        const codigosOrfaos = new Set<string>();
        for (const u of rowsUsuarios) {
          const rc = String(u.representante_codigo || '').trim().toUpperCase();
          if (rc.startsWith('REP-') && !codigosExist.has(rc)) codigosOrfaos.add(rc);
        }
        if (Array.isArray(rowsPedidos)) {
          for (const p of rowsPedidos) {
            const rc = String(p.representante_codigo || '').trim().toUpperCase();
            if (rc.startsWith('REP-') && !codigosExist.has(rc)) codigosOrfaos.add(rc);
          }
        }

        const locaisReps = obterRepresentantesLocal() as Array<
          RepresentantePerfil & { senhaHash?: string }
        >;

        // 1) Migra eventuais registros legados que estavam só no cache local (se houver)
        for (const loc of locaisReps) {
          const lLogin = (loc.login || '').trim().toLowerCase();
          const lEmail = (loc.email || '').trim().toLowerCase();
          const lUid = (loc.usuarioId || '').trim();
          const lCod = (loc.codigo || '').trim().toUpperCase();
          const lWhats = normalizarDigitsWhatsapp(loc.whatsapp);
          if (
            (lUid && idsUsuariosExist.has(lUid)) ||
            (lLogin && loginsExist.has(lLogin)) ||
            (lEmail && emailsExist.has(lEmail)) ||
            (lCod && codigosExist.has(lCod)) ||
            (lWhats.length >= 8 && whatsExist.has(lWhats))
          ) {
            continue;
          }
          const usrRel = rowsUsuarios.find(
            (u) =>
              (lUid && u.id === lUid) ||
              (lLogin && String(u.login || '').trim().toLowerCase() === lLogin) ||
              (lEmail && String(u.email || '').trim().toLowerCase() === lEmail)
          );
          const senhaParaRep = loc.senhaHash || usrRel?.senha || null;
          if (!lLogin && !lEmail && !senhaParaRep) continue;

          const codigoFinal = gerarCodigoRepUnico(loc.nome || 'Representante', codigosExist, lCod);
          const statusNorm = loc.statusAprovacao || 'pendente';
          const resIns = await salvarRepresentanteSupabase({
            id: ehUuidValido(loc.id) ? loc.id : crypto.randomUUID(),
            usuario_id: usrRel && ehUuidValido(usrRel.id) ? usrRel.id : ehUuidValido(lUid) ? lUid : null,
            nome: loc.nome,
            whatsapp: loc.whatsapp,
            regiao: loc.regiao || 'Indaiatuba',
            bairro_cidade: loc.regiao || 'Indaiatuba',
            chave_pix: loc.chavePix || null,
            login: lLogin || usrRel?.login || null,
            email: lEmail || usrRel?.email || null,
            senha: senhaParaRep,
            codigo: codigoFinal,
            status: statusNorm === 'rejeitado' ? 'recusado' : statusNorm,
            status_aprovacao: statusNorm,
            ativo: statusNorm === 'aprovado',
            aprovado: statusNorm === 'aprovado',
            criado_em: loc.criadoEm || new Date().toISOString(),
            aprovado_em: statusNorm === 'aprovado' ? (loc.aprovadoEm || new Date().toISOString()) : null,
            recusado_em: statusNorm === 'rejeitado' ? (loc.recusadoEm || new Date().toISOString()) : null,
            motivo_recusa: loc.motivoRecusa || null,
          });
          if (resIns.ok && resIns.row) {
            if (resIns.row.usuario_id) idsUsuariosExist.add(String(resIns.row.usuario_id));
            if (resIns.row.login) loginsExist.add(String(resIns.row.login).toLowerCase());
            if (resIns.row.email) emailsExist.add(String(resIns.row.email).toLowerCase());
            if (lWhats.length >= 8) whatsExist.add(lWhats);
            codigosOrfaos.delete(codigoFinal);
          }
        }

        // 2) Migração dos usuários já aprovados (e legados REPUSR-/REP-) em `usuarios` sem registro em `representantes`
        for (const u of rowsUsuarios) {
          const uLogin = String(u.login || '').trim().toLowerCase();
          const uEmail = String(u.email || '').trim().toLowerCase();
          const uWhats = normalizarDigitsWhatsapp(u.whatsapp);
          if (
            idsUsuariosExist.has(u.id) ||
            (uLogin && loginsExist.has(uLogin)) ||
            (uEmail && emailsExist.has(uEmail))
          ) {
            continue;
          }

          const codInd = String(u.codigo_indicacao || '').trim().toUpperCase();
          const tipoLower = String(u.tipo || '').trim().toLowerCase();
          const nomeLower = String(u.nome || '').trim().toLowerCase();
          const ehCandidatoExplicito =
            tipoLower === 'representante' ||
            codInd.startsWith('REPUSR-') ||
            codInd.startsWith('REP-') ||
            codInd.startsWith('IND-REP');
          const ehLegadoAprovadoRep =
            tipoLower === 'monetizador' &&
            u.status_aprovacao === 'aprovado' &&
            (nomeLower.includes('representante') ||
              /(^|[^a-z])rep($|[^a-z])|testerep|representante/i.test(uLogin));

          if (!ehCandidatoExplicito && !ehLegadoAprovadoRep) {
            continue;
          }
          if (uWhats.length >= 8 && whatsExist.has(uWhats)) {
            continue;
          }

          const prefixoNome = String(u.nome || 'REP')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^A-Za-z]/g, '')
            .slice(0, 3)
            .toUpperCase()
            .padEnd(3, 'R');
          const codigoOrfaoMatch = Array.from(codigosOrfaos).find((c) =>
            c.startsWith(`REP-${prefixoNome}`)
          );
          const codigoPreferido = codInd.startsWith('REP-')
            ? codInd
            : codigoOrfaoMatch ||
              (codInd.startsWith('REPUSR-') && codInd.length >= 13
                ? `REP-${codInd.slice(7, 13)}`
                : undefined);

          const codigoFinal = gerarCodigoRepUnico(
            u.nome || 'Representante',
            codigosExist,
            codigoPreferido
          );
          const st =
            u.status_aprovacao === 'aprovado'
              ? 'aprovado'
              : u.status_aprovacao === 'rejeitado'
                ? 'rejeitado'
                : 'pendente';

          const resMigr = await salvarRepresentanteSupabase({
            id: crypto.randomUUID(),
            usuario_id: ehUuidValido(u.id) ? u.id : null,
            nome: u.nome,
            whatsapp: u.whatsapp,
            regiao: u.cidade || 'Indaiatuba',
            bairro_cidade: u.cidade || 'Indaiatuba',
            chave_pix: null,
            login: uLogin || null,
            email: uEmail || null,
            senha: u.senha || null,
            codigo: codigoFinal,
            status: st === 'rejeitado' ? 'recusado' : st,
            status_aprovacao: st,
            ativo: st === 'aprovado',
            aprovado: st === 'aprovado',
            criado_em: u.data_cadastro || new Date().toISOString(),
            aprovado_em: st === 'aprovado' ? u.data_cadastro || new Date().toISOString() : null,
            recusado_em: st === 'rejeitado' ? new Date().toISOString() : null,
            motivo_recusa: null,
          });
          if (resMigr.ok) {
            idsUsuariosExist.add(u.id);
            if (uLogin) loginsExist.add(uLogin);
            if (uEmail) emailsExist.add(uEmail);
            if (uWhats.length >= 8) whatsExist.add(uWhats);
            codigosOrfaos.delete(codigoFinal);
            console.log(`[representantes] Migrado usuário legado ${uLogin || u.nome} -> ${codigoFinal} (${st})`);
          }
        }
        ultimaMigracaoRepMs = Date.now();
      } catch (err) {
        console.warn('[representantes] Erro na migração automática:', err);
      } finally {
        migracaoRepPromessa = null;
      }
    })();

    await migracaoRepPromessa;
  };

  const listarTodosRepresentantesSincronizados = async (): Promise<RepresentantePerfil[]> => {
    const locais = obterRepresentantesLocal();
    if (!supabaseAtivo()) {
      return locais;
    }
    await garantirMigracaoRepresentantesSupabase();
    const rows = await listarRepresentantesSupabase();
    if (!rows) {
      return [];
    }
    const locaisMap = new Map(locais.map((l) => [l.id, l]));
    const monList = obterListaMonetizadores();
    const mapaCodigos = obterMapaCodigosIndicacaoCache();
    const remotos = rows.map((row) => {
      const conv = converterRowParaRepresentante(row);
      const loc = locaisMap.get(conv.id) || locais.find((l) => l.codigo && l.codigo === conv.codigo);
      const monMatch = conv.usuarioId ? monList.find((m) => m.id === conv.usuarioId) : undefined;
      return {
        ...conv,
        indicadoPor: conv.indicadoPor || loc?.indicadoPor || monMatch?.indicadoPor,
        representanteCodigo:
          conv.representanteCodigo || loc?.representanteCodigo || monMatch?.representanteCodigo,
        codigoIndicacao:
          conv.codigoIndicacao ||
          loc?.codigoIndicacao ||
          (monMatch?.codigoIndicacao && ehCodigoIndValido(monMatch.codigoIndicacao)
            ? monMatch.codigoIndicacao
            : undefined) ||
          mapaCodigos[`rep:${conv.id}`] ||
          (conv.usuarioId ? mapaCodigos[`usr:${conv.usuarioId}`] : undefined),
      };
    });
    (dbCache as unknown as { representantes?: RepresentantePerfil[] }).representantes = remotos;
    return remotos;
  };

  const listarTodasComissoesSincronizadas = async (): Promise<ComissaoRepresentante[]> => {
    const locais = obterComissoesLocal().filter((c) => !ehComercioTesteFicticio(c.comercioNome));
    if (!supabaseAtivo()) return locais;
    const rows = await listarComissoesRepresentantesSupabase();
    if (!rows) return locais;
    const remotos = rows
      .map(converterRowParaComissao)
      .filter((c) => !ehComercioTesteFicticio(c.comercioNome));
    const idsRemotos = new Set(remotos.map((c) => c.id));
    const combinados = [...remotos, ...locais.filter((l) => !idsRemotos.has(l.id))];
    (dbCache as unknown as { comissoesRepresentantes?: ComissaoRepresentante[] }).comissoesRepresentantes =
      combinados;
    return combinados;
  };

  const listarComerciosPorCodigoRep = async (
    codigo: string
  ): Promise<Array<{ id: string; nome: string; categoria: string; bairro: string; statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado'; criadoEm: string }>> => {
    const limpo = String(codigo || '').trim().toUpperCase();
    if (!limpo) return [];
    const locais = dbCache.comercios
      .filter(
        (c) =>
          String(c.representanteCodigo || '').trim().toUpperCase() === limpo &&
          !ehComercioTesteFicticio(c.nome)
      )
      .map((c) => ({
        id: c.id,
        nome: String(c.nome || ''),
        categoria: String(c.categoria || 'Comércio'),
        bairro: String(c.bairro || 'Indaiatuba'),
        statusAprovacao: c.statusAprovacao || 'pendente',
        criadoEm: dataIsoSegura(c.criadoEm),
      }));
    if (!supabaseAtivo()) return locais;
    const rows = await listarComerciosPorRepresentanteCodigoSupabase(limpo);
    if (!rows) return locais;
    const remotos = rows
      .filter((u) => !ehComercioTesteFicticio(u.nome))
      .map((u) => ({
        id: String(u.id || ''),
        nome: String(u.nome || ''),
        categoria: String(u.categoria || 'Comércio'),
        bairro: String(u.bairro || 'Indaiatuba'),
        statusAprovacao: (u.status_aprovacao || 'pendente') as 'pendente' | 'aprovado' | 'rejeitado',
        criadoEm: dataIsoSegura(u.data_cadastro),
      }));
    const idsRemotos = new Set(remotos.map((r) => r.id));
    return [...remotos, ...locais.filter((l) => !idsRemotos.has(l.id))];
  };

  const gerarComissaoParaVendaPlano = async (params: {
    representanteCodigo: string;
    comercioId: string;
    comercioNome: string;
    pedidoPlanoId?: string;
    plano: 'ouro' | 'rubi';
    tipoVendaForcado?: 'primeira_venda' | 'renovacao';
    criadoEmOverride?: string;
  }): Promise<ComissaoRepresentante | null> => {
    const codigoLimpo = String(params.representanteCodigo || '').trim().toUpperCase();
    if (!codigoLimpo || !codigoLimpo.startsWith('REP-') || ehComercioTesteFicticio(params.comercioNome)) {
      return null;
    }
    const todosReps = await listarTodosRepresentantesSincronizados();
    const rep = todosReps.find(
      (r) => r.codigo.toUpperCase() === codigoLimpo && r.statusAprovacao === 'aprovado'
    );
    if (!rep) return null;

    const todasComissoes = await listarTodasComissoesSincronizadas();
    if (
      params.pedidoPlanoId &&
      todasComissoes.some((c) => c.pedidoPlanoId === params.pedidoPlanoId)
    ) {
      return null;
    }

    const jaTeveVendaNesteComercio = todasComissoes.some(
      (c) =>
        (c.representanteId === rep.id || c.representanteCodigo.toUpperCase() === rep.codigo.toUpperCase()) &&
        c.comercioId === params.comercioId
    );
    const tipoVenda: 'primeira_venda' | 'renovacao' =
      params.tipoVendaForcado || (jaTeveVendaNesteComercio ? 'renovacao' : 'primeira_venda');

    const tabela = VALORES_COMISSAO_REPRESENTANTE[params.plano];
    const valorPlano = tabela.valorPlano;
    const percentual =
      tipoVenda === 'primeira_venda' ? tabela.percentualPrimeira : tabela.percentualRenovacao;
    const valorComissao =
      tipoVenda === 'primeira_venda' ? tabela.comissaoPrimeira : tabela.comissaoRenovacao;

    const nova: ComissaoRepresentante = {
      id: `crep-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      representanteId: rep.id,
      representanteCodigo: rep.codigo,
      comercioId: params.comercioId,
      comercioNome: params.comercioNome,
      pedidoPlanoId: params.pedidoPlanoId,
      plano: params.plano,
      tipoVenda,
      valorPlano,
      percentual,
      valorComissao,
      status: 'a_receber',
      criadoEm: params.criadoEmOverride ? dataIsoSegura(params.criadoEmOverride) : new Date().toISOString(),
    };

    const listaLocal = obterComissoesLocal();
    listaLocal.unshift(nova);
    saveDb(dbCache);

    if (supabaseAtivo()) {
      await salvarComissaoRepresentanteSupabase({
        id: nova.id,
        representante_id: nova.representanteId,
        representante_codigo: nova.representanteCodigo,
        comercio_id: nova.comercioId,
        comercio_nome: nova.comercioNome,
        pedido_plano_id: nova.pedidoPlanoId || null,
        plano: nova.plano,
        tipo_venda: nova.tipoVenda,
        valor_plano: nova.valorPlano,
        percentual: nova.percentual,
        valor_comissao: nova.valorComissao,
        status: nova.status,
        criado_em: nova.criadoEm,
        paga_em: null,
      });
    }

    return nova;
  };

  let ultimaReconciliacaoComissoesMs = 0;
  let reconciliacaoComissoesPromessa: Promise<void> | null = null;

  const garantirComissoesRetroativasRepresentantes = async (forcar = false): Promise<void> => {
    if (!forcar && Date.now() - ultimaReconciliacaoComissoesMs < 15000) return;
    if (reconciliacaoComissoesPromessa) {
      await reconciliacaoComissoesPromessa;
      return;
    }

    reconciliacaoComissoesPromessa = (async () => {
      try {
        const [reps, comissoesExistentes, pedidos, usuariosSupa] = await Promise.all([
          listarTodosRepresentantesSincronizados(),
          listarTodasComissoesSincronizadas(),
          listarTodosPedidosPlanosSincronizados(),
          supabaseAtivo() ? listarUsuariosSupabase() : Promise.resolve(null),
        ]);

        const repAprovadosPorCodigo = new Map<string, RepresentantePerfil>();
        for (const r of reps) {
          const cod = String(r.codigo || '').trim().toUpperCase();
          if (cod && r.statusAprovacao === 'aprovado') {
            repAprovadosPorCodigo.set(cod, r);
          }
        }
        if (repAprovadosPorCodigo.size === 0) {
          ultimaReconciliacaoComissoesMs = Date.now();
          return;
        }

        const comerciosPool: Array<{
          id: string;
          nome: string;
          whatsapp?: string;
          representanteCodigo?: string;
          planoDestaque?: string;
          statusAprovacao?: string;
          criadoEm?: string;
        }> = [];
        const idsVistos = new Set<string>();
        if (Array.isArray(usuariosSupa)) {
          for (const u of usuariosSupa) {
            if (u.tipo !== 'Comercio' && u.tipo !== 'Colunista') continue;
            idsVistos.add(u.id);
            comerciosPool.push({
              id: u.id,
              nome: String(u.nome || ''),
              whatsapp: u.whatsapp || undefined,
              representanteCodigo: u.representante_codigo || undefined,
              planoDestaque: converterRowParaComercio(u).planoDestaque,
              statusAprovacao: u.status_aprovacao || 'aprovado',
              criadoEm: u.data_cadastro || undefined,
            });
          }
        }
        for (const c of dbCache.comercios) {
          if (idsVistos.has(c.id)) continue;
          idsVistos.add(c.id);
          comerciosPool.push({
            id: c.id,
            nome: c.nome,
            whatsapp: c.whatsapp,
            representanteCodigo: c.representanteCodigo,
            planoDestaque: c.planoDestaque,
            statusAprovacao: c.statusAprovacao,
            criadoEm: c.criadoEm,
          });
        }

        const trabalhando = [...comissoesExistentes];
        const normNome = (n?: string | null) => String(n || '').trim().toLowerCase();

        // 1) Pedidos de planos confirmados/ativos com representante_codigo (do pedido ou do comércio vinculado)
        const pedidosOrdenados = [...pedidos]
          .filter((p) => normalizarStatusPedidoPlano(p.status) === 'ativo')
          .sort((a, b) => (Date.parse(a.criadoEm) || 0) - (Date.parse(b.criadoEm) || 0));

        for (const ped of pedidosOrdenados) {
          if (ehComercioTesteFicticio(ped.nomeComercio)) continue;
          const digPed = normalizarDigitsWhatsapp(ped.whatsapp);
          const nomePedL = normNome(ped.nomeComercio);
          const comMatch = comerciosPool.find(
            (c) =>
              (ped.comercioId && c.id === ped.comercioId) ||
              (ped.usuarioId && c.id === ped.usuarioId) ||
              (digPed.length >= 8 && normalizarDigitsWhatsapp(c.whatsapp) === digPed) ||
              (nomePedL && normNome(c.nome) === nomePedL)
          );
          const repCod = String(ped.representanteCodigo || comMatch?.representanteCodigo || '')
            .trim()
            .toUpperCase();
          if (!repCod || !repCod.startsWith('REP-')) continue;
          const rep = repAprovadosPorCodigo.get(repCod);
          if (!rep) continue;

          const comId = String(ped.comercioId || ped.usuarioId || comMatch?.id || ped.id);
          const planoNorm = identificarPlanoTipo(ped.planoTipo || ped.plano);

          const jaTemPorPedido = trabalhando.some((c) => c.pedidoPlanoId === ped.id);
          const jaTemLegadoMesmoComPlano = trabalhando.some(
            (c) =>
              !c.pedidoPlanoId &&
              (c.representanteId === rep.id || c.representanteCodigo.toUpperCase() === rep.codigo.toUpperCase()) &&
              (c.comercioId === comId || (nomePedL && normNome(c.comercioNome) === nomePedL)) &&
              c.plano === planoNorm
          );
          if (jaTemPorPedido || jaTemLegadoMesmoComPlano) continue;

          const nova = await gerarComissaoParaVendaPlano({
            representanteCodigo: rep.codigo,
            comercioId: comId,
            comercioNome: ped.nomeComercio || comMatch?.nome || 'Comércio',
            pedidoPlanoId: ped.id,
            plano: planoNorm,
            criadoEmOverride: ped.ativadoEm || ped.criadoEm,
          });
          if (nova) {
            trabalhando.push(nova);
            console.log(
              `[representantes] Acerto automático comissão gerada: ${nova.comercioNome} (${nova.plano}) -> ${rep.codigo} R$${nova.valorComissao}`
            );
          }
        }

        // 2) Comércios aprovados com planoDestaque Ouro/Rubi confirmado (sem pedido pendente/recusado) e representante_codigo
        for (const com of comerciosPool) {
          if (ehComercioTesteFicticio(com.nome)) continue;
          if (com.statusAprovacao !== 'aprovado') continue;
          const planoL = String(com.planoDestaque || '').trim().toLowerCase();
          if (planoL !== 'ouro' && planoL !== 'rubi') continue;
          const nomeComL = normNome(com.nome);
          const possuiPedidoNaoConfirmado = pedidos.some(
            (p) =>
              ((p.comercioId && p.comercioId === com.id) ||
                (p.usuarioId && p.usuarioId === com.id) ||
                (nomeComL && normNome(p.nomeComercio) === nomeComL)) &&
              normalizarStatusPedidoPlano(p.status) !== 'ativo'
          );
          if (possuiPedidoNaoConfirmado) continue;
          const repCod = String(com.representanteCodigo || '').trim().toUpperCase();
          if (!repCod || !repCod.startsWith('REP-')) continue;
          const rep = repAprovadosPorCodigo.get(repCod);
          if (!rep) continue;

          const jaTem = trabalhando.some(
            (c) =>
              (c.representanteId === rep.id || c.representanteCodigo.toUpperCase() === rep.codigo.toUpperCase()) &&
              (c.comercioId === com.id || (nomeComL && normNome(c.comercioNome) === nomeComL)) &&
              c.plano === planoL
          );
          if (jaTem) continue;

          const nova = await gerarComissaoParaVendaPlano({
            representanteCodigo: rep.codigo,
            comercioId: com.id,
            comercioNome: com.nome || 'Comércio',
            plano: planoL as 'ouro' | 'rubi',
            criadoEmOverride: com.criadoEm,
          });
          if (nova) {
            trabalhando.push(nova);
            console.log(
              `[representantes] Acerto automático comércio ativo: ${nova.comercioNome} (${nova.plano}) -> ${rep.codigo} R$${nova.valorComissao}`
            );
          }
        }

        ultimaReconciliacaoComissoesMs = Date.now();
      } catch (err) {
        console.warn('[representantes] Erro ao reconciliar comissões retroativas:', err);
      } finally {
        reconciliacaoComissoesPromessa = null;
      }
    })();

    await reconciliacaoComissoesPromessa;
  };

  const listarRepresentantesAdm = async () => {
    await garantirComissoesRetroativasRepresentantes();
    const [reps, comissoes] = await Promise.all([
      listarTodosRepresentantesSincronizados(),
      listarTodasComissoesSincronizadas(),
    ]);
    const resultado = await Promise.all(
      reps.map(async (rep) => {
        const codigoRep = String(rep.codigo || '').trim().toUpperCase();
        const minhasComissoes = comissoes.filter(
          (c) =>
            (rep.id && c.representanteId === rep.id) ||
            (codigoRep && c.representanteCodigo.toUpperCase() === codigoRep)
        );
        const comerciosReais = await listarComerciosPorCodigoRep(codigoRep);
        const aReceber = minhasComissoes
          .filter((c) => c.status === 'a_receber')
          .reduce((acc, c) => acc + parseNumeroSeguro(c.valorComissao), 0);
        const jaPaga = minhasComissoes
          .filter((c) => c.status === 'paga')
          .reduce((acc, c) => acc + parseNumeroSeguro(c.valorComissao), 0);
        return {
          ...rep,
          linkCompartilhamento:
            rep.statusAprovacao === 'aprovado' && codigoRep
              ? montarLinkRepresentantePublico(codigoRep)
              : undefined,
          totalComercios: comerciosReais.length,
          totalVendas: minhasComissoes.length,
          comissaoAReceber: Number(aReceber.toFixed(2)),
          comissaoJaPaga: Number(jaPaga.toFixed(2)),
          comercios: comerciosReais,
        };
      })
    );
    return resultado.sort((a, b) => {
      const pa = a.statusAprovacao === 'pendente' ? 0 : a.statusAprovacao === 'aprovado' ? 1 : 2;
      const pb = b.statusAprovacao === 'pendente' ? 0 : b.statusAprovacao === 'aprovado' ? 1 : 2;
      if (pa !== pb) return pa - pb;
      return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
    });
  };

  const montarResumoPainelRepresentante = async (rep: RepresentantePerfil) => {
    await garantirCodigosIndicacaoExistentes();
    const mapaCodigosPainel = obterMapaCodigosIndicacaoCache();
    const monVinculado = rep.usuarioId
      ? obterListaMonetizadores().find((m) => m.id === rep.usuarioId)
      : undefined;
    const repComCodigo: RepresentantePerfil = {
      ...rep,
      codigoIndicacao:
        (rep.codigoIndicacao && ehCodigoIndValido(rep.codigoIndicacao)
          ? rep.codigoIndicacao
          : undefined) ||
        (monVinculado?.codigoIndicacao && ehCodigoIndValido(monVinculado.codigoIndicacao)
          ? monVinculado.codigoIndicacao
          : undefined) ||
        mapaCodigosPainel[`rep:${rep.id}`] ||
        (rep.usuarioId ? mapaCodigosPainel[`usr:${rep.usuarioId}`] : undefined),
    };
    // Pendente ou recusado não vê link de venda nem comissão
    if (repComCodigo.statusAprovacao !== 'aprovado') {
      return {
        representante: repComCodigo,
        linkCompartilhamento: undefined,
        comerciosCadastrados: [],
        comissoes: [],
        comissaoAReceber: 0,
        comissaoJaPaga: 0,
        totalVendasConfirmadas: 0,
      };
    }

    await garantirComissoesRetroativasRepresentantes();
    const codigoRep = String(repComCodigo.codigo || '').trim().toUpperCase();
    const supaComissoesRows = supabaseAtivo()
      ? await listarComissoesPorRepresentanteSupabase(repComCodigo.id, codigoRep)
      : null;
    const locaisComissoes = obterComissoesLocal().filter(
      (c) =>
        !ehComercioTesteFicticio(c.comercioNome) &&
        (c.representanteId === repComCodigo.id || c.representanteCodigo.toUpperCase() === codigoRep)
    );
    const comissoes = supaComissoesRows
      ? [
          ...supaComissoesRows
            .map(converterRowParaComissao)
            .filter((c) => !ehComercioTesteFicticio(c.comercioNome)),
          ...locaisComissoes.filter(
            (l) => !supaComissoesRows.some((r) => String(r.id) === l.id)
          ),
        ]
      : locaisComissoes;

    const comerciosBase = await listarComerciosPorCodigoRep(codigoRep);
    const comerciosCadastrados: ComercioRepresentanteResumo[] = comerciosBase.map((c) => {
      const vendasDoCom = comissoes.filter((v) => v.comercioId === c.id);
      const ultima = vendasDoCom[0];
      return {
        ...c,
        pagouOuroRubi: vendasDoCom.length > 0,
        ultimoPlanoPago: ultima?.plano,
      };
    });

    const comissaoAReceber = Number(
      comissoes
        .filter((c) => c.status === 'a_receber')
        .reduce((acc, c) => acc + parseNumeroSeguro(c.valorComissao), 0)
        .toFixed(2)
    );
    const comissaoJaPaga = Number(
      comissoes
        .filter((c) => c.status === 'paga')
        .reduce((acc, c) => acc + parseNumeroSeguro(c.valorComissao), 0)
        .toFixed(2)
    );

    const repComFoto = { ...repComCodigo };
    if (!repComFoto.foto) {
      const localMatch = obterRepresentantesLocal().find(
        (r) =>
          (repComFoto.id && r.id === repComFoto.id) ||
          (codigoRep && r.codigo.toUpperCase() === codigoRep)
      );
      if (localMatch?.foto) {
        repComFoto.foto = localMatch.foto;
      } else if (supabaseAtivo() && ehUuidValido(repComFoto.usuarioId)) {
        const usr = await buscarUsuarioPorIdSupabase(repComFoto.usuarioId);
        if (usr?.foto) repComFoto.foto = usr.foto;
      }
    }

    return {
      representante: repComFoto,
      linkCompartilhamento: montarLinkRepresentantePublico(codigoRep),
      comerciosCadastrados,
      comissoes,
      comissaoAReceber,
      comissaoJaPaga,
      totalVendasConfirmadas: comissoes.length,
    };
  };

  app.get('/api/representantes/consultar/:codigo', async (req, res) => {
    try {
      const rawCod = String(req.params.codigo || '').trim().toUpperCase();
      const codigoLimpo = rawCod.replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
      if (!codigoLimpo || !codigoLimpo.startsWith('REP-')) {
        return res.status(404).json({
          existe: false,
          aprovado: false,
          erro: 'Código não encontrado',
        });
      }

      let repPerfil: RepresentantePerfil | null = null;
      if (supabaseAtivo()) {
        const row = await buscarRepresentanteFlexivelSupabase({ codigo: codigoLimpo });
        if (row) {
          repPerfil = converterRowParaRepresentante(row);
        } else {
          const resLista = await listarRepresentantesSupabaseResultado();
          if (Array.isArray(resLista.rows)) {
            const achado = resLista.rows.find(
              (r) => String(r.codigo || '').trim().toUpperCase() === codigoLimpo
            );
            if (achado) repPerfil = converterRowParaRepresentante(achado);
          }
        }
      }
      if (!repPerfil) {
        const local = obterRepresentantesLocal().find(
          (r) => r.codigo.toUpperCase() === codigoLimpo
        );
        if (local) repPerfil = local;
      }

      if (!repPerfil) {
        return res.status(404).json({
          existe: false,
          aprovado: false,
          erro: 'Código não encontrado',
        });
      }

      const estaAprovado = repPerfil.statusAprovacao === 'aprovado';
      return res.json({
        existe: true,
        aprovado: estaAprovado,
        codigo: repPerfil.codigo,
        nome: repPerfil.nome,
        status: repPerfil.statusAprovacao,
        erro: estaAprovado ? undefined : 'Representante com cadastro pendente de aprovação do ADM.',
      });
    } catch (err) {
      return res.status(500).json({
        existe: false,
        aprovado: false,
        erro: err instanceof Error ? err.message : 'Erro ao consultar representante.',
      });
    }
  });

  app.get('/api/representantes/meu', async (req, res) => {
    const headerRep = typeof req.headers['x-representante-token'] === 'string'
      ? req.headers['x-representante-token'].trim()
      : '';
    const sessaoRep = extrairSessaoRepresentante(req);
    if (headerRep && !sessaoRep) {
      return res.status(401).json({ erro: 'Sessão de representante encerrada ou inválida.' });
    }
    if (sessaoRep) {
      const supaRepRow = supabaseAtivo()
        ? await buscarRepresentanteFlexivelSupabase({
            id: sessaoRep.repId,
            codigo: sessaoRep.codigo,
            usuarioId: sessaoRep.usuarioId,
          })
        : null;
      const localRep =
        obterRepresentantesLocal().find(
          (r) =>
            r.id === sessaoRep.repId ||
            r.codigo.toUpperCase() === sessaoRep.codigo.toUpperCase()
        ) || null;
      const rep = supaRepRow ? converterRowParaRepresentante(supaRepRow) : localRep;
      if (!rep) {
        return res.status(401).json({ erro: 'Sessão de representante encerrada ou inválida.' });
      }
      return res.json(await montarResumoPainelRepresentante(rep));
    }

    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para acessar seu Painel do Representante.' });
    }
    const rowUsuario = supabaseAtivo()
      ? await buscarUsuarioPorIdSupabase(sessao.usuarioId)
      : null;
    const localMon = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
    const loginUsuario = rowUsuario?.login || localMon?.login || undefined;
    const emailUsuario = rowUsuario?.email || localMon?.email || undefined;

    const localRep =
      obterRepresentantesLocal().find(
        (r) =>
          r.usuarioId === sessao.usuarioId ||
          (loginUsuario && (r.login || '').toLowerCase() === loginUsuario.toLowerCase()) ||
          (emailUsuario && (r.email || '').toLowerCase() === emailUsuario.toLowerCase())
      ) || null;
    const supaRepRow = supabaseAtivo()
      ? await buscarRepresentantePorUsuarioSupabase(sessao.usuarioId, loginUsuario, emailUsuario)
      : null;
    const rep = supaRepRow ? converterRowParaRepresentante(supaRepRow) : localRep;

    if (!rep) {
      return res.json({
        representante: null,
        comerciosCadastrados: [],
        comissoes: [],
        comissaoAReceber: 0,
        comissaoJaPaga: 0,
        totalVendasConfirmadas: 0,
      });
    }

    return res.json(await montarResumoPainelRepresentante(rep));
  });

  const atualizarPerfilRepresentanteHandler: express.RequestHandler = async (req, res) => {
    try {
      const headerRep =
        typeof req.headers['x-representante-token'] === 'string'
          ? req.headers['x-representante-token'].trim()
          : '';
      const sessaoRep = extrairSessaoRepresentante(req);
      if (headerRep && !sessaoRep) {
        return res.status(401).json({ erro: 'Sessão de representante encerrada ou inválida.' });
      }
      const sessaoUsr = !sessaoRep ? extrairSessaoUsuario(req) : null;
      if (!sessaoRep && !sessaoUsr?.usuarioId) {
        return res.status(401).json({ erro: 'Faça login para editar seu perfil de representante.' });
      }

      const { nome, whatsapp, email, regiao, chavePix, foto, novaSenha } = req.body ?? {};
      const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 100) : '';
      const whatsappLimpo = typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : '';
      const emailLimpo = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 120) : '';
      const regiaoLimpa = typeof regiao === 'string' ? regiao.trim().slice(0, 120) : '';
      const pixLimpo = typeof chavePix === 'string' ? chavePix.trim().slice(0, 120) : '';
      const senhaStr = typeof novaSenha === 'string' ? novaSenha : '';

      if (!nomeLimpo || whatsappLimpo.replace(/\D/g, '').length < 8 || !regiaoLimpa) {
        return res.status(400).json({
          erro: 'Informe nome completo, WhatsApp com DDD e região de atuação.',
        });
      }
      if (emailLimpo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
        return res.status(400).json({ erro: 'Informe um e-mail válido.' });
      }
      if (senhaStr && (senhaStr.length < 4 || senhaStr.length > 128)) {
        return res.status(400).json({ erro: 'A nova senha deve ter entre 4 e 128 caracteres.' });
      }
      const validacaoFoto = validarUrlFotoPerfil(foto);
      if (!validacaoFoto.valida) {
        return res.status(400).json({
          erro: 'Formato de foto inválido. Use PNG, JPG, WEBP ou GIF.',
        });
      }

      let repAtual: RepresentantePerfil | null = null;
      let rowSupa: RepresentanteSupabaseRow | null = null;
      if (sessaoRep) {
        rowSupa = supabaseAtivo()
          ? await buscarRepresentanteFlexivelSupabase({
              id: sessaoRep.repId,
              codigo: sessaoRep.codigo,
              usuarioId: sessaoRep.usuarioId,
            })
          : null;
        const localRep =
          obterRepresentantesLocal().find(
            (r) =>
              r.id === sessaoRep.repId ||
              r.codigo.toUpperCase() === sessaoRep.codigo.toUpperCase()
          ) || null;
        repAtual = rowSupa ? converterRowParaRepresentante(rowSupa) : localRep;
      } else if (sessaoUsr?.usuarioId) {
        const rowUsuario = supabaseAtivo()
          ? await buscarUsuarioPorIdSupabase(sessaoUsr.usuarioId)
          : null;
        const localMon = obterListaMonetizadores().find((m) => m.id === sessaoUsr.usuarioId);
        const loginU = rowUsuario?.login || localMon?.login || undefined;
        const emailU = rowUsuario?.email || localMon?.email || undefined;
        rowSupa = supabaseAtivo()
          ? await buscarRepresentantePorUsuarioSupabase(sessaoUsr.usuarioId, loginU, emailU)
          : null;
        const localRep =
          obterRepresentantesLocal().find(
            (r) =>
              r.usuarioId === sessaoUsr.usuarioId ||
              (loginU && (r.login || '').toLowerCase() === loginU.toLowerCase()) ||
              (emailU && (r.email || '').toLowerCase() === emailU.toLowerCase())
          ) || null;
        repAtual = rowSupa ? converterRowParaRepresentante(rowSupa) : localRep;
      }

      if (!repAtual) {
        return res.status(404).json({ erro: 'Cadastro de representante não encontrado.' });
      }

      const senhaHashNova = senhaStr ? hashSenha(senhaStr) : undefined;
      const camposRep: Partial<RepresentanteSupabaseRow> = {
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        regiao: regiaoLimpa,
        bairro_cidade: regiaoLimpa,
        chave_pix: pixLimpo || null,
        ...(emailLimpo ? { email: emailLimpo } : {}),
        ...(validacaoFoto.valor !== undefined ? { foto: validacaoFoto.valor || null } : {}),
        ...(senhaHashNova ? { senha: senhaHashNova } : {}),
      };

      if (supabaseAtivo()) {
        const resRep = await atualizarRepresentanteSupabase(
          {
            id: repAtual.id,
            codigo: repAtual.codigo,
            login: repAtual.login,
            usuarioId: repAtual.usuarioId,
          },
          camposRep
        );
        if (!resRep.ok) {
          return res.status(502).json({
            erro: resRep.erro || 'Não foi possível atualizar os dados do representante.',
          });
        }
        if (resRep.row) {
          rowSupa = resRep.row;
        }
        const usuarioVinculadoId =
          repAtual.usuarioId || (rowSupa?.usuario_id ? String(rowSupa.usuario_id) : '');
        if (ehUuidValido(usuarioVinculadoId)) {
          await atualizarUsuarioSupabaseResultado(usuarioVinculadoId, {
            nome: nomeLimpo,
            whatsapp: whatsappLimpo,
            cidade: regiaoLimpa,
            ...(emailLimpo ? { email: emailLimpo } : {}),
            ...(validacaoFoto.valor !== undefined ? { foto: validacaoFoto.valor || null } : {}),
            ...(senhaHashNova ? { senha: senhaHashNova } : {}),
          });
        }
      }

      const locais = obterRepresentantesLocal();
      const idxLocal = locais.findIndex(
        (r) => r.id === repAtual!.id || r.codigo.toUpperCase() === repAtual!.codigo.toUpperCase()
      );
      const fotoFinalRep =
        validacaoFoto.valor !== undefined
          ? validacaoFoto.valor || undefined
          : repAtual.foto;
      const repAtualizado: RepresentantePerfil = {
        ...(rowSupa ? converterRowParaRepresentante(rowSupa) : repAtual),
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        regiao: regiaoLimpa,
        chavePix: pixLimpo || undefined,
        email: emailLimpo || repAtual.email,
        foto: fotoFinalRep,
      };
      if (idxLocal >= 0) {
        locais[idxLocal] = repAtualizado;
      } else {
        locais.unshift(repAtualizado);
      }

      if (repAtualizado.usuarioId) {
        const mon = obterListaMonetizadores().find((m) => m.id === repAtualizado.usuarioId);
        if (mon) {
          mon.nome = nomeLimpo;
          mon.whatsapp = whatsappLimpo;
          mon.cidade = regiaoLimpa;
          if (emailLimpo) mon.email = emailLimpo;
          if (validacaoFoto.valor !== undefined) mon.foto = validacaoFoto.valor || undefined;
          if (senhaHashNova) mon.senhaHash = senhaHashNova;
        }
      }
      saveDb(dbCache);

      const resumo = await montarResumoPainelRepresentante(repAtualizado);
      return res.json({
        representante: resumo.representante || repAtualizado,
        resumo,
        mensagem: 'Perfil atualizado com sucesso',
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar perfil do representante.',
      });
    }
  };

  app.put('/api/representantes/meu', atualizarPerfilRepresentanteHandler);
  app.post('/api/representantes/perfil', atualizarPerfilRepresentanteHandler);

  app.post('/api/representantes/login', async (req, res) => {
    try {
      if (!supabaseAtivo()) {
        return res.status(502).json({
          erro: 'Supabase não configurado no servidor (SUPABASE_SERVICE_ROLE_KEY ausente).',
        });
      }

      const { loginOuEmail, login, senha } = req.body ?? {};
      const identBruto =
        typeof loginOuEmail === 'string' ? loginOuEmail : typeof login === 'string' ? login : '';
      const ident = identBruto.trim().toLowerCase();
      const senhaStr = typeof senha === 'string' ? senha : '';

      if (ident.length < 3 || !senhaStr) {
        return res.status(400).json({ erro: 'Informe seu login ou e-mail e a senha.' });
      }

      const buscarNaTabelaRepresentantes = async (): Promise<{
        row: RepresentanteSupabaseRow | null;
        erroConsulta?: string;
      }> => {
        let achado = await buscarRepresentanteFlexivelSupabase({ login: ident, email: ident });
        if (achado) return { row: achado };
        const usrBusca = await buscarUsuarioPorLoginOuEmailSupabase(ident);
        const usrIdFallback = usrBusca.row?.id || '';
        const resLista = await listarRepresentantesSupabaseResultado();
        if (!Array.isArray(resLista.rows)) {
          return { row: null, erroConsulta: resLista.erro };
        }
        achado =
          resLista.rows.find((r) => {
            const l = String(r.login || '').trim().toLowerCase();
            const e = String(r.email || '').trim().toLowerCase();
            const cod = String(r.codigo || '').trim().toLowerCase();
            const uid = String(r.usuario_id || '').trim();
            return (
              (l && l === ident) ||
              (e && e === ident) ||
              (cod && cod === ident) ||
              (usrIdFallback && uid && uid === usrIdFallback)
            );
          }) || null;
        return { row: achado };
      };

      let buscaRep = await buscarNaTabelaRepresentantes();
      if (!buscaRep.row && !buscaRep.erroConsulta) {
        await garantirMigracaoRepresentantesSupabase(true);
        buscaRep = await buscarNaTabelaRepresentantes();
      }

      if (buscaRep.erroConsulta) {
        return res.status(502).json({ erro: buscaRep.erroConsulta });
      }

      const repRowSupa = buscaRep.row;
      if (!repRowSupa) {
        return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
      }

      let senhaConfere = false;
      const senhaRep = repRowSupa.senha ? String(repRowSupa.senha) : '';
      if (senhaRep) {
        senhaConfere = senhaRep.includes(':')
          ? verificarSenha(senhaStr, senhaRep)
          : senhaRep === senhaStr;
      }
      if (!senhaConfere) {
        // Fallback para usuário vinculado (ex: Monetizador vinculado com o mesmo login/senha)
        const usrIdVinculado = String(repRowSupa.usuario_id || '');
        const usrVinculado =
          (ehUuidValido(usrIdVinculado) ? await buscarUsuarioPorIdSupabase(usrIdVinculado) : null) ||
          (await buscarUsuarioPorLoginOuEmailSupabase(ident)).row;
        if (usrVinculado?.senha && usrVinculado.tipo === 'Monetizador') {
          senhaConfere = usrVinculado.senha.includes(':')
            ? verificarSenha(senhaStr, usrVinculado.senha)
            : usrVinculado.senha === senhaStr;
        }
      }

      if (!senhaConfere) {
        return res.status(401).json({ erro: 'Login, e-mail ou senha incorretos.' });
      }

      const repPerfil = converterRowParaRepresentante(repRowSupa);
      const tokenRepresentante = criarTokenRepresentante(
        repPerfil.id,
        repPerfil.codigo,
        repPerfil.usuarioId
      );
      const resumo = await montarResumoPainelRepresentante(repPerfil);

      return res.json({
        tokenRepresentante,
        representante: repPerfil,
        resumo,
      });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao entrar no Painel do Representante.',
      });
    }
  });

  app.post('/api/representantes/logout', (req, res) => {
    revogarTokenRepresentante(req);
    return res.json({ ok: true });
  });

  app.post('/api/representantes/solicitar', async (req, res) => {
    if (!supabaseAtivo()) {
      return res.status(502).json({
        erro: 'Supabase não configurado no servidor (SUPABASE_SERVICE_ROLE_KEY ausente). Não foi possível gravar na tabela representantes.',
      });
    }

    const {
      nome,
      whatsapp,
      regiao,
      chavePix,
      loginOuEmail,
      senha,
      codigoIndicador,
      indicadoPor,
      representanteCodigo,
    } = req.body ?? {};
    const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 100) : '';
    const whatsappLimpo = typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : '';
    const whatsDigits = normalizarDigitsWhatsapp(whatsappLimpo);
    const regiaoLimpa = typeof regiao === 'string' ? regiao.trim().slice(0, 120) : '';
    const pixLimpo = typeof chavePix === 'string' ? chavePix.trim().slice(0, 120) : '';

    if (nomeLimpo.length < 2) {
      return res.status(400).json({ erro: 'Informe seu nome completo.' });
    }
    if (whatsDigits.length < 8) {
      return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
    }
    if (regiaoLimpa.length < 3) {
      return res.status(400).json({ erro: 'Informe o bairro ou cidade que vai divulgar.' });
    }

    const loginInformadoStr = typeof loginOuEmail === 'string' ? loginOuEmail.trim() : '';
    const senhaStr = typeof senha === 'string' ? senha : '';
    const parsedLogin = normalizarLoginEEmailCadastroPlano(loginInformadoStr);
    if (!parsedLogin) {
      return res.status(400).json({
        erro: 'Informe um login válido (mínimo 3 letras/números sem espaço) ou um e-mail válido.',
      });
    }
    if (senhaStr.length < 4) {
      return res.status(400).json({
        erro: 'Informe uma senha com pelo menos 4 caracteres para criar seu acesso.',
      });
    }

    const codigosRes = await validarCodigosIndicacaoERep({
      codigoIndicadorRaw: codigoIndicador ?? indicadoPor,
      representanteCodigoRaw: representanteCodigo,
    });
    if (!codigosRes.ok) {
      return res.status(400).json({ erro: codigosRes.erro, campo: codigosRes.campo });
    }
    const indicadoPorFinal = codigosRes.codigoIndicador;
    const repCodigoFinal = codigosRes.representanteCodigo;

    await garantirMigracaoRepresentantesSupabase();
    const resListaSupa = await listarRepresentantesSupabaseResultado();
    if (!resListaSupa.rows) {
      return res.status(502).json({
        erro:
          resListaSupa.erro ||
          'Não foi possível consultar a tabela representantes no Supabase.',
      });
    }
    const rowsSupa = resListaSupa.rows;

    const loginNovoLower = parsedLogin.login.toLowerCase();
    const emailNovoLower = parsedLogin.email.toLowerCase();
    const ultimos10Novo = whatsDigits.slice(-10);

    const dupLoginRep = rowsSupa.find(
      (r) =>
        (r.login && String(r.login).trim().toLowerCase() === loginNovoLower) ||
        (r.email && String(r.email).trim().toLowerCase() === emailNovoLower)
    );
    if (dupLoginRep) {
      return res.status(409).json({
        erro: 'Você já é Representante. Entre na aba Já sou Representante.',
      });
    }

    const dupWhatsRep = rowsSupa.find((r) => {
      const d = normalizarDigitsWhatsapp(String(r.whatsapp || ''));
      if (d.length < 8) return false;
      if (d === whatsDigits) return true;
      return d.length >= 10 && whatsDigits.length >= 10 && d.slice(-10) === ultimos10Novo;
    });
    if (dupWhatsRep) {
      return res.status(409).json({
        erro: 'Você já é Representante. Entre na aba Já sou Representante.',
      });
    }

    // Procura se já existe conta (Monetizador pode vincular Representante; Comércio permanece separado!)
    const bateContaExistente = (u: {
      login?: string | null;
      email?: string | null;
      whatsapp?: string | null;
    }) => {
      const uLogin = String(u.login || '').trim().toLowerCase();
      const uEmail = String(u.email || '').trim().toLowerCase();
      const uWhats = normalizarDigitsWhatsapp(u.whatsapp);
      return (
        (uLogin && uLogin === loginNovoLower) ||
        (uEmail && uEmail === emailNovoLower) ||
        (uEmail && uEmail === loginNovoLower) ||
        (uLogin && uLogin === emailNovoLower) ||
        (whatsDigits.length >= 8 &&
          uWhats.length >= 8 &&
          (uWhats === whatsDigits ||
            (uWhats.length >= 10 && whatsDigits.length >= 10 && uWhats.slice(-10) === ultimos10Novo)))
      );
    };

    const usuariosSupaAll = await listarUsuariosSupabase();
    const candidatosMon = new Map<
      string,
      {
        id: string;
        tipo: string;
        nome: string;
        login?: string;
        email: string;
        whatsapp: string;
        senhaHash: string;
        codigoIndicacao?: string;
        indicadoPor?: string;
        representanteCodigo?: string;
        criadoEm: string;
      }
    >();

    for (const cAuth of obterListaComerciosAuth()) {
      const com = dbCache.comercios.find((c) => c.id === cAuth.id);
      if (bateContaExistente({ login: cAuth.login, email: cAuth.email, whatsapp: com?.whatsapp })) {
        return res.status(409).json({
          erro: 'Este login, e-mail ou WhatsApp já pertence a uma conta de Comércio. Comércio permanece separado.',
        });
      }
    }

    if (Array.isArray(usuariosSupaAll)) {
      for (const u of usuariosSupaAll) {
        if (!bateContaExistente(u)) continue;
        if (u.tipo !== 'Monetizador') {
          return res.status(409).json({
            erro: 'Este login, e-mail ou WhatsApp já pertence a uma conta de Comércio. Comércio permanece separado.',
          });
        }
        candidatosMon.set(u.id, {
          id: u.id,
          tipo: u.tipo,
          nome: u.nome,
          login: u.login || undefined,
          email: u.email,
          whatsapp: u.whatsapp,
          senhaHash: u.senha,
          codigoIndicacao: u.codigo_indicacao || undefined,
          indicadoPor: u.indicado_por || undefined,
          representanteCodigo: u.representante_codigo || undefined,
          criadoEm: u.data_cadastro || new Date().toISOString(),
        });
      }
    }

    for (const m of obterListaMonetizadores()) {
      if (!bateContaExistente(m)) continue;
      if (!candidatosMon.has(m.id)) {
        candidatosMon.set(m.id, {
          id: m.id,
          tipo: 'Monetizador',
          nome: m.nome,
          login: m.login,
          email: m.email,
          whatsapp: m.whatsapp,
          senhaHash: m.senhaHash,
          codigoIndicacao: m.codigoIndicacao,
          indicadoPor: m.indicadoPor,
          representanteCodigo: m.representanteCodigo,
          criadoEm: m.criadoEm,
        });
      }
    }

    if (candidatosMon.size > 1) {
      return res.status(409).json({
        erro: 'Os dados informados (login, e-mail ou WhatsApp) pertencem a contas diferentes. Verifique seus dados.',
      });
    }

    const hoje = dataHojeIndaiatuba();
    const agoraIso = new Date().toISOString();
    const repUuid = crypto.randomUUID();
    const codigosUsados = new Set(
      rowsSupa.map((r) => String(r.codigo || '').trim().toUpperCase()).filter(Boolean)
    );
    const codigo = gerarCodigoRepUnico(nomeLimpo, codigosUsados);

    if (candidatosMon.size === 1) {
      const monExistente = Array.from(candidatosMon.values())[0];

      // Impede duplicação caso já exista linha em representantes para esse usuario_id
      const dupPorUsuario = rowsSupa.find(
        (r) => r.usuario_id && String(r.usuario_id) === monExistente.id
      );
      if (dupPorUsuario) {
        return res.status(409).json({
          erro: 'Você já é Representante. Entre na aba Já sou Representante.',
        });
      }

      // Garante titularidade da conta de Monetizador antes de vincular o novo papel gratuito
      const senhaConfereMon =
        Boolean(monExistente.senhaHash) &&
        (monExistente.senhaHash.includes(':')
          ? verificarSenha(senhaStr, monExistente.senhaHash)
          : monExistente.senhaHash === senhaStr);
      if (!senhaConfereMon) {
        return res.status(401).json({
          erro: 'Este login já está cadastrado como Monetizador. Informe a mesma senha da sua conta de Monetizador para vincular o papel de Representante.',
        });
      }

      const codRepVincExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
        usuarioId: monExistente.id,
        login: monExistente.login || parsedLogin.login,
        email: monExistente.email || parsedLogin.email,
        whatsapp: monExistente.whatsapp || whatsappLimpo,
      });
      const usadosRepVinc = codRepVincExistente
        ? new Set<string>()
        : await coletarCodigosIndicacaoUsadosAsync();
      const codigoIndicacaoReaproveitado =
        codRepVincExistente ||
        (ehCodigoIndValido(monExistente.codigoIndicacao)
          ? resolverCodigoIndicacaoCanonico(monExistente.codigoIndicacao)
          : gerarCodigoIndicacaoUnico(monExistente.nome || nomeLimpo, usadosRepVinc, 'M'));

      if (!ehCodigoIndValido(monExistente.codigoIndicacao)) {
        await atualizarUsuarioSupabaseResultado(monExistente.id, {
          codigo_indicacao: codigoIndicacaoReaproveitado,
        }).catch(() => {});
        const mLoc = obterListaMonetizadores().find((m) => m.id === monExistente.id);
        if (mLoc) mLoc.codigoIndicacao = codigoIndicacaoReaproveitado;
      }

      const resRepVinc = await salvarRepresentanteSupabase({
        id: repUuid,
        usuario_id: ehUuidValido(monExistente.id) ? monExistente.id : null,
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        regiao: regiaoLimpa,
        bairro_cidade: regiaoLimpa,
        chave_pix: pixLimpo || null,
        login: monExistente.login || parsedLogin.login,
        email: monExistente.email || parsedLogin.email,
        senha: monExistente.senhaHash,
        codigo,
        codigo_indicacao: codigoIndicacaoReaproveitado,
        status: 'pendente',
        status_aprovacao: 'pendente',
        ativo: false,
        aprovado: false,
        criado_em: agoraIso,
        aprovado_em: null,
        recusado_em: null,
        motivo_recusa: null,
        indicado_por: indicadoPorFinal || monExistente.indicadoPor || null,
        representante_codigo: repCodigoFinal || monExistente.representanteCodigo || null,
      });

      if (!resRepVinc.ok || !resRepVinc.row) {
        return res.status(502).json({
          erro:
            resRepVinc.erro ||
            'Não foi possível gravar seu cadastro na tabela representantes do Supabase.',
        });
      }

      obterMapaPapeisMonetizador()[monExistente.id] = {
        solicitado: true,
        criadoEm: monExistente.criadoEm,
      };
      obterMapaCodigosIndicacaoCache()[`usr:${monExistente.id}`] = codigoIndicacaoReaproveitado;
      obterMapaCodigosIndicacaoCache()[`rep:${repUuid}`] = codigoIndicacaoReaproveitado;

      const repBaseVinc = converterRowParaRepresentante(resRepVinc.row);
      const repPublicoVinc: RepresentantePerfil = {
        ...repBaseVinc,
        codigoIndicacao: repBaseVinc.codigoIndicacao || codigoIndicacaoReaproveitado,
        indicadoPor: repBaseVinc.indicadoPor || indicadoPorFinal || monExistente.indicadoPor,
        representanteCodigo:
          repBaseVinc.representanteCodigo || repCodigoFinal || monExistente.representanteCodigo,
      };
      obterRepresentantesLocal().unshift(repPublicoVinc);
      addTempoReal(`${nomeLimpo} solicitou também o papel de Representante no Portal`);
      saveDb(dbCache);

      const tokenRepresentanteVinc = criarTokenRepresentante(
        repPublicoVinc.id,
        repPublicoVinc.codigo,
        repPublicoVinc.usuarioId
      );
      const resumoVinc = await montarResumoPainelRepresentante(repPublicoVinc);

      return res.status(201).json({
        representante: repPublicoVinc,
        tokenRepresentante: tokenRepresentanteVinc,
        resumo: resumoVinc,
        vinculadoPapel: true,
        mensagem:
          'Papel de Representante vinculado à sua conta de Monetizador! Seu cadastro como Representante ficou pendente para aprovação do ADM.',
      });
    }

    const dupErroUsuario = await verificarLoginOuEmailDuplicadoComercio(parsedLogin);
    if (dupErroUsuario) {
      return res.status(409).json({
        erro: 'Este login, e-mail ou WhatsApp já pertence a uma conta de Comércio. Comércio permanece separado.',
      });
    }

    const codRepNovoExistente = await buscarCodigoIndicacaoExistenteDaPessoa({
      login: parsedLogin.login,
      email: parsedLogin.email,
      whatsapp: whatsappLimpo,
    });
    const usadosRep = codRepNovoExistente
      ? new Set<string>()
      : await coletarCodigosIndicacaoUsadosAsync();
    const codigoIndicacao =
      codRepNovoExistente || gerarCodigoIndicacaoUnico(nomeLimpo, usadosRep, 'R');
    const senhaHash = hashSenha(senhaStr);
    const userUuid = crypto.randomUUID();
    obterMapaCodigosIndicacaoCache()[`usr:${userUuid}`] = codigoIndicacao;
    obterMapaCodigosIndicacaoCache()[`rep:${repUuid}`] = codigoIndicacao;

    const novoUsuario: MonetizadorArmazenado = {
      id: userUuid,
      tipo: 'Monetizador',
      nome: nomeLimpo,
      login: parsedLogin.login,
      whatsapp: whatsappLimpo,
      email: parsedLogin.email,
      cidade: regiaoLimpa.slice(0, 80) || 'Indaiatuba',
      codigoIndicacao,
      indicadoPor: indicadoPorFinal,
      representanteCodigo: repCodigoFinal,
      indicacaoBonificada: false,
      saldo: 0,
      saldoPendente: 0,
      pontosMes: 0,
      indicadosCount: 0,
      missoesConcluidasHoje: [],
      dataMissoes: hoje,
      extrato: [],
      statusAprovacao: 'pendente',
      criadoEm: agoraIso,
      senhaHash,
    };

    const resSupaUsuario = await salvarUsuarioSupabase({
      id: novoUsuario.id,
      nome: novoUsuario.nome,
      login: novoUsuario.login,
      whatsapp: novoUsuario.whatsapp,
      email: novoUsuario.email,
      senha: novoUsuario.senhaHash,
      codigo_indicacao: novoUsuario.codigoIndicacao,
      indicado_por: indicadoPorFinal || null,
      representante_codigo: repCodigoFinal || null,
      saldo: 0,
      tipo: 'Monetizador',
      cidade: novoUsuario.cidade,
      foto: null,
      status_aprovacao: 'pendente',
      indicados_count: 0,
      indicacao_bonificada: false,
      missoes_concluidas_hoje: [],
      data_missoes: hoje,
      data_cadastro: agoraIso,
    });

    if (!resSupaUsuario.ok) {
      return res.status(502).json({
        erro: resSupaUsuario.erro || 'Não foi possível criar seu acesso no Supabase.',
      });
    }

    const usuarioIdFinal = resSupaUsuario.row?.id || novoUsuario.id;
    novoUsuario.id = usuarioIdFinal;
    obterMapaCodigosIndicacaoCache()[`usr:${usuarioIdFinal}`] = codigoIndicacao;

    const resRep = await salvarRepresentanteSupabase({
      id: repUuid,
      usuario_id: ehUuidValido(usuarioIdFinal) ? usuarioIdFinal : null,
      nome: nomeLimpo,
      whatsapp: whatsappLimpo,
      regiao: regiaoLimpa,
      bairro_cidade: regiaoLimpa,
      chave_pix: pixLimpo || null,
      login: parsedLogin.login,
      email: parsedLogin.email,
      senha: senhaHash,
      codigo,
      codigo_indicacao: codigoIndicacao,
      status: 'pendente',
      status_aprovacao: 'pendente',
      ativo: false,
      aprovado: false,
      criado_em: agoraIso,
      aprovado_em: null,
      recusado_em: null,
      motivo_recusa: null,
      indicado_por: indicadoPorFinal || null,
      representante_codigo: repCodigoFinal || null,
    });

    if (!resRep.ok || !resRep.row) {
      // Desfaz usuário recém-criado para não deixar login órfão sem registro em representantes
      await excluirUsuarioSupabase(usuarioIdFinal).catch(() => {});
      return res.status(502).json({
        erro: resRep.erro || 'Não foi possível gravar seu cadastro na tabela representantes do Supabase.',
      });
    }

    const listaMon = obterListaMonetizadores();
    listaMon.unshift(novoUsuario);
    const repBase = converterRowParaRepresentante(resRep.row);
    const repPublico: RepresentantePerfil = {
      ...repBase,
      codigoIndicacao: repBase.codigoIndicacao || codigoIndicacao,
      indicadoPor: repBase.indicadoPor || indicadoPorFinal,
      representanteCodigo: repBase.representanteCodigo || repCodigoFinal,
    };
    const locais = obterRepresentantesLocal();
    locais.unshift(repPublico);
    saveDb(dbCache);

    const tokenRepresentante = criarTokenRepresentante(
      repPublico.id,
      repPublico.codigo,
      repPublico.usuarioId
    );
    const resumo = await montarResumoPainelRepresentante(repPublico);

    return res.status(201).json({
      representante: repPublico,
      tokenRepresentante,
      resumo,
    });
  });

  app.get('/api/adm/representantes', exigirAdmin, async (_req, res) => {
    return res.json({
      representantes: await listarRepresentantesAdm(),
      comissoesRepresentantes: await listarTodasComissoesSincronizadas(),
    });
  });

  app.post('/api/adm/representantes/:id/status', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const { statusAprovacao, status, codigo, login, motivoRecusa } = req.body ?? {};
      const statusRaw = statusAprovacao ?? status;
      const statusNorm = statusRaw === 'recusado' ? 'rejeitado' : statusRaw;
      if (
        statusNorm !== 'aprovado' &&
        statusNorm !== 'rejeitado' &&
        statusNorm !== 'pendente'
      ) {
        return res.status(400).json({ erro: 'Status inválido.' });
      }

      const resultado = await atualizarStatusRepresentanteAdm(id, statusNorm, {
        codigo: typeof codigo === 'string' ? codigo : undefined,
        login: typeof login === 'string' ? login : undefined,
        motivoRecusa: typeof motivoRecusa === 'string' ? motivoRecusa : undefined,
      });
      if (!resultado.ok) {
        return res.status(resultado.statusCode).json({ erro: resultado.erro });
      }
      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao atualizar representante.',
      });
    }
  });

  app.get('/api/adm/especialistas', exigirAdmin, async (_req, res) => {
    try {
      const especialistas = (await listarTodosEspecialistas()).map(sanitizarEspecialista);
      return res.json({ especialistas });
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao listar especialistas.',
      });
    }
  });

  app.post('/api/adm/especialistas/:id/aprovar', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const esp = await buscarEspecialistaPorId(id);
      if (!esp) {
        return res.status(404).json({ erro: 'Especialista não encontrado.' });
      }
      const atualizado: EspecialistaSupabaseRecord = {
        ...esp,
        statusAprovacao: 'aprovado',
        pagamentoConfirmado: true,
        aprovadoEm: new Date().toISOString(),
        recusadoEm: undefined,
      };
      const salvo = await persistirEspecialista(atualizado);
      if (!salvo.ok) {
        return res.status(500).json({ erro: salvo.erro || 'Falha ao aprovar pagamento.' });
      }
      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao aprovar especialista.',
      });
    }
  });

  app.post('/api/adm/especialistas/:id/recusar', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const esp = await buscarEspecialistaPorId(id);
      if (!esp) {
        return res.status(404).json({ erro: 'Especialista não encontrado.' });
      }
      const atualizado: EspecialistaSupabaseRecord = {
        ...esp,
        statusAprovacao: 'rejeitado',
        pagamentoConfirmado: false,
        recusadoEm: new Date().toISOString(),
      };
      const salvo = await persistirEspecialista(atualizado);
      if (!salvo.ok) {
        return res.status(500).json({ erro: salvo.erro || 'Falha ao recusar especialista.' });
      }
      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao recusar especialista.',
      });
    }
  });

  app.post('/api/adm/comissoes-representantes/:id/pagar', exigirAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) {
        return res.status(400).json({ erro: 'ID da comissão inválido.' });
      }
      const todas = await listarTodasComissoesSincronizadas();
      const com = todas.find((c) => c.id === id);
      if (!com) {
        return res.status(404).json({ erro: 'Comissão não encontrada.' });
      }

      const pagaEm = new Date().toISOString();
      if (supabaseAtivo()) {
        const resUp = await atualizarStatusComissaoSupabase(id, 'paga', pagaEm);
        if (!resUp.ok) {
          return res.status(502).json({ erro: resUp.erro || 'Erro ao atualizar comissão no Supabase.' });
        }
      }

      const reg = dbCache as unknown as { comissoesRepresentantes?: ComissaoRepresentante[] };
      if (!Array.isArray(reg.comissoesRepresentantes)) {
        reg.comissoesRepresentantes = [...todas];
      }
      const encontradaLocal = reg.comissoesRepresentantes.find((c) => c.id === id);
      if (encontradaLocal) {
        encontradaLocal.status = 'paga';
        encontradaLocal.pagaEm = pagaEm;
      }
      saveDb(dbCache);

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao marcar comissão como paga.',
      });
    }
  });

  app.post('/api/adm/representantes/:id/pagar-tudo', exigirAdmin, async (req, res) => {
    try {
      const idRep = String(req.params.id || '').trim();
      if (!idRep) {
        return res.status(400).json({ erro: 'ID do representante inválido.' });
      }
      const todosReps = await listarTodosRepresentantesSincronizados();
      const rep = todosReps.find(
        (r: RepresentantePerfil) =>
          r.id === idRep || r.codigo.toUpperCase() === idRep.toUpperCase()
      );
      if (!rep) {
        return res.status(404).json({ erro: 'Representante não encontrado.' });
      }

      const repCodUp = String(rep.codigo || '').trim().toUpperCase();
      const todasCom = await listarTodasComissoesSincronizadas();
      const pendentes = todasCom.filter(
        (c) =>
          (c.representanteId === rep.id || c.representanteCodigo.toUpperCase() === repCodUp) &&
          c.status === 'a_receber'
      );

      if (pendentes.length === 0) {
        return res.status(400).json({ erro: 'Não há comissões pendentes para este representante.' });
      }

      const pagaEm = new Date().toISOString();
      for (const com of pendentes) {
        if (supabaseAtivo()) {
          const resUp = await atualizarStatusComissaoSupabase(com.id, 'paga', pagaEm);
          if (!resUp.ok) {
            return res.status(502).json({
              erro: resUp.erro || 'Erro ao marcar comissão como paga no Supabase.',
            });
          }
        }
      }

      const reg = dbCache as unknown as { comissoesRepresentantes?: ComissaoRepresentante[] };
      if (!Array.isArray(reg.comissoesRepresentantes)) {
        reg.comissoesRepresentantes = [...todasCom];
      }
      for (const com of reg.comissoesRepresentantes) {
        if (
          (com.representanteId === rep.id || com.representanteCodigo.toUpperCase() === repCodUp) &&
          com.status === 'a_receber'
        ) {
          com.status = 'paga';
          com.pagaEm = pagaEm;
        }
      }
      saveDb(dbCache);

      return res.json(await montarResumoAdm());
    } catch (err) {
      return res.status(500).json({
        erro: err instanceof Error ? err.message : 'Erro ao pagar comissões do representante.',
      });
    }
  });

  app.post('/api/adm/comissoes/:id/pagar', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const pagaEm = new Date().toISOString();
    const local = obterComissoesLocal().find((c) => c.id === id);
    if (local) {
      local.status = 'paga';
      local.pagaEm = pagaEm;
      saveDb(dbCache);
    }
    if (supabaseAtivo()) {
      await atualizarComissaoRepresentanteSupabase(id, {
        status: 'paga',
        paga_em: pagaEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/zerar-cadastros', exigirAdmin, async (req, res) => {
    try {
      const confirmacao = String(req.body?.confirmacao || '').trim();
      if (confirmacao !== 'ZERAR') {
        return res.status(400).json({
          erro: 'Confirmação inválida. Digite exatamente ZERAR para apagar os cadastros.',
        });
      }

      const reg = dbCache as unknown as {
        monetizadores?: MonetizadorArmazenado[];
        comerciosUsuarios?: ComercioAuthArmazenado[];
        comerciosAuth?: Array<{ id: string }>;
        pedidosPlanos?: PedidoPlano[];
        pagamentosMonetizadores?: PagamentoMonetizador[];
        saquesPix?: PedidoSaquePix[];
        servicos?: ServicoAutonomo[];
        representantes?: RepresentantePerfil[];
        comissoesRepresentantes?: ComissaoRepresentante[];
        criadoresLocais?: CriadorLocalPerfil[];
        pedidosCriadores?: PedidoCriadorLocal[];
        enviosTarefas?: EnvioTarefaUsuario[];
        bonusComercio?: BonusComercioRegistro[];
        comentariosBloqueados?: ComentarioBloqueadoLocal[];
        visualizadoresPorPub?: Record<string, string[]>;
        autoresVisitantesPorPub?: Record<string, string>;
        controleBloqueioComentarios?: Record<string, RegistroBloqueioComentario>;
        sessoesUsuarios?: SessaoPersistenteUsuario[];
        sessoesRepresentantes?: SessaoPersistenteRepresentante[];
        fundoMonetizacao?: FundoMonetizacaoArmazenado;
        ultimoResetCadastrosEm?: number;
      };

      const contagemLocalAntes = {
        comercios: Array.isArray(dbCache.comercios) ? dbCache.comercios.length : 0,
        monetizadores: Array.isArray(reg.monetizadores) ? reg.monetizadores.length : 0,
        colunistas: Array.isArray(reg.comerciosUsuarios)
          ? reg.comerciosUsuarios.filter((c) => c.tipo === 'Colunista').length
          : 0,
        outrosUsuarios: 0,
        representantes: Array.isArray(reg.representantes) ? reg.representantes.length : 0,
        pedidosPlanos: Array.isArray(reg.pedidosPlanos) ? reg.pedidosPlanos.length : 0,
        comissoesRepresentantes: Array.isArray(reg.comissoesRepresentantes)
          ? reg.comissoesRepresentantes.length
          : 0,
        publicacoes: Array.isArray(dbCache.publicacoes) ? dbCache.publicacoes.length : 0,
        indicacoes: 0,
        cuponsResgates: Array.isArray(dbCache.cupomResgates) ? dbCache.cupomResgates.length : 0,
        sorteiosParticipacoes: Array.isArray(dbCache.sorteioRelampago?.participantesIds)
          ? dbCache.sorteioRelampago!.participantesIds.length
          : 0,
      };

      let apagados = { ...contagemLocalAntes };
      let tabelasVerificadas: string[] = [];
      let tabelasIgnoradasInexistentes: string[] = [];

      if (supabaseAtivo()) {
        const resSupa = await zerarTodosCadastrosSupabase();
        tabelasVerificadas = resSupa.tabelasVerificadas;
        tabelasIgnoradasInexistentes = resSupa.tabelasIgnoradasInexistentes;

        if (!resSupa.ok) {
          return res.status(502).json({
            ok: false,
            erro: resSupa.erro || 'Não foi possível zerar todas as tabelas no Supabase.',
            falhas: resSupa.falhas,
            sobraram: resSupa.sobraram,
            apagados: resSupa.apagados,
            tabelasVerificadas,
            tabelasIgnoradasInexistentes,
          });
        }
        apagados = {
          comercios: Math.max(resSupa.apagados.comercios, contagemLocalAntes.comercios),
          monetizadores: Math.max(resSupa.apagados.monetizadores, contagemLocalAntes.monetizadores),
          colunistas: Math.max(resSupa.apagados.colunistas, contagemLocalAntes.colunistas),
          outrosUsuarios: Math.max(resSupa.apagados.outrosUsuarios, 0),
          representantes: Math.max(
            resSupa.apagados.representantes,
            contagemLocalAntes.representantes
          ),
          pedidosPlanos: Math.max(resSupa.apagados.pedidosPlanos, contagemLocalAntes.pedidosPlanos),
          comissoesRepresentantes: Math.max(
            resSupa.apagados.comissoesRepresentantes,
            contagemLocalAntes.comissoesRepresentantes
          ),
          publicacoes: Math.max(resSupa.apagados.publicacoes, contagemLocalAntes.publicacoes),
          indicacoes: Math.max(resSupa.apagados.indicacoes, 0),
          cuponsResgates: Math.max(resSupa.apagados.cuponsResgates, contagemLocalAntes.cuponsResgates),
          sorteiosParticipacoes: Math.max(
            resSupa.apagados.sorteiosParticipacoes,
            contagemLocalAntes.sorteiosParticipacoes
          ),
        };
      }

      // Limpar todo o estado de cadastros/sessões/comissões em memória/arquivo local, preservando planosConfig e configurações do Portal
      dbCache.comercios = [];
      dbCache.publicacoes = [];
      dbCache.tempoReal = [];
      dbCache.tempoRealIA = [];
      dbCache.cupomResgates = [];
      if (dbCache.sorteioRelampago) {
        dbCache.sorteioRelampago = {
          ...dbCache.sorteioRelampago,
          participantesIds: [],
          totalParticipantes: 0,
          ganhadorCodigo: undefined,
          sorteadoEm: undefined,
        };
      }

      reg.monetizadores = [];
      reg.comerciosUsuarios = [];
      reg.comerciosAuth = [];
      reg.pedidosPlanos = [];
      reg.pagamentosMonetizadores = [];
      reg.saquesPix = [];
      reg.servicos = [];
      reg.representantes = [];
      reg.comissoesRepresentantes = [];
      reg.criadoresLocais = [];
      reg.pedidosCriadores = [];
      reg.enviosTarefas = [];
      reg.bonusComercio = [];
      reg.comentariosBloqueados = [];
      (reg as unknown as { historicoBannersMes?: unknown[] }).historicoBannersMes = [];
      reg.visualizadoresPorPub = {};
      reg.autoresVisitantesPorPub = {};
      reg.controleBloqueioComentarios = {};
      reg.sessoesUsuarios = [];
      reg.sessoesRepresentantes = [];
      reg.ultimoResetCadastrosEm = Date.now();
      if (reg.fundoMonetizacao) {
        reg.fundoMonetizacao = {
          ...reg.fundoMonetizacao,
          receitaPlanosMes: 0,
          ultimoFechamentoEm: undefined,
          ultimoValorDistribuido: 0,
          ultimoTotalPontos: 0,
          atualizadoEm: new Date().toISOString(),
        };
      }

      ultimaMigracaoRepMs = 0;
      ultimaReconciliacaoComissoesMs = 0;
      invalidarCacheReconciliacaoPontos();
      saveDb(dbCache);
      limparCookieSessao(req, res);

      const resumoAtualizado = await montarResumoAdm();

      // Conferência final obrigatória para nunca dizer que zerou se alguém ainda apareceu nas listas
      const sobraramResumo: SobrouRegistroZerarSupabase[] = [];
      for (const c of resumoAtualizado.comercios || []) {
        sobraramResumo.push({
          tabela: 'comercios',
          id: String(c.id || ''),
          nome: String(c.nome || 'Comércio'),
          detalhe: c.whatsapp || undefined,
          motivo: 'Ainda aparece na lista de comércios após a limpeza.',
        });
      }
      for (const m of resumoAtualizado.monetizadores || []) {
        sobraramResumo.push({
          tabela: 'monetizadores',
          id: String(m.id || ''),
          nome: String(m.nome || 'Monetizador'),
          detalhe: [m.email, m.whatsapp].filter(Boolean).join(' · ') || undefined,
          motivo: 'Ainda aparece na lista de monetizadores após a limpeza.',
        });
      }
      for (const r of resumoAtualizado.representantes || []) {
        sobraramResumo.push({
          tabela: 'representantes',
          id: String(r.id || ''),
          nome: String(r.nome || 'Representante'),
          detalhe: r.codigo || r.email || undefined,
          motivo: 'Ainda aparece na lista de representantes após a limpeza.',
        });
      }
      for (const p of resumoAtualizado.pedidosPlanos || []) {
        sobraramResumo.push({
          tabela: 'pedidos_planos',
          id: String(p.id || ''),
          nome: String(p.nomeComercio || 'Pedido'),
          detalhe: p.plano || undefined,
          motivo: 'Ainda aparece na lista de pedidos após a limpeza.',
        });
      }
      for (const cm of resumoAtualizado.comissoesRepresentantes || []) {
        sobraramResumo.push({
          tabela: 'comissoes',
          id: String(cm.id || ''),
          nome: String(cm.comercioNome || 'Comissão'),
          detalhe: cm.representanteCodigo || undefined,
          motivo: 'Ainda aparece na lista de comissões após a limpeza.',
        });
      }

      if (sobraramResumo.length > 0) {
        return res.status(502).json({
          ok: false,
          erro: `Conferência pós-limpeza detectou ${sobraramResumo.length} registro(s) que ainda permaneceram.`,
          falhas: [],
          sobraram: sobraramResumo,
          apagados,
          resumo: resumoAtualizado,
          tabelasVerificadas,
          tabelasIgnoradasInexistentes,
        });
      }

      return res.json({
        ok: true,
        mensagem:
          'Todos os cadastros, pedidos, comissões, pontos, saldos e publicações foram zerados e conferidos. Configurações do Portal e conta ADM preservadas.',
        apagados,
        conferencia: {
          pendentes: 0,
          aprovadosNaoAdm: 0,
          representantes: 0,
          pedidosPlanos: 0,
          comissoes: 0,
        },
        tabelasVerificadas,
        tabelasIgnoradasInexistentes,
        resumo: resumoAtualizado,
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        erro:
          err instanceof Error
            ? `Erro inesperado ao zerar cadastros: ${err.message}`
            : 'Erro inesperado ao zerar cadastros.',
        falhas: [
          {
            tabela: 'servidor',
            erro: err instanceof Error ? err.message : 'Erro desconhecido',
          },
        ],
        sobraram: [],
      });
    }
  });

  // =========================================================================
  // 10. TRÊS NOVAS FORMAS DE RENDA:
  //     (1) Criador Local  (2) Tarefas para Ganhar Pontos  (3) Bônus Comércio
  // =========================================================================
  const validarLinkExternoSeguro = (raw: unknown): string | null => {
    if (typeof raw !== 'string') return null;
    const limpo = raw.trim();
    if (!limpo) return null;
    if (limpo.length > 500) return null;
    if (/^https?:\/\/[^\s]+$/i.test(limpo)) return limpo;
    return null;
  };

  const obterCriadoresLocal = (): CriadorLocalPerfil[] => {
    const reg = dbCache as unknown as { criadoresLocais?: CriadorLocalPerfil[] };
    if (!Array.isArray(reg.criadoresLocais)) reg.criadoresLocais = [];
    return reg.criadoresLocais;
  };
  const obterPedidosCriadoresLocal = (): PedidoCriadorLocal[] => {
    const reg = dbCache as unknown as { pedidosCriadores?: PedidoCriadorLocal[] };
    if (!Array.isArray(reg.pedidosCriadores)) reg.pedidosCriadores = [];
    return reg.pedidosCriadores;
  };
  const obterTarefasLocal = (): TarefaDivulgacao[] => {
    const reg = dbCache as unknown as { tarefasDivulgacao?: TarefaDivulgacao[] };
    if (!Array.isArray(reg.tarefasDivulgacao)) reg.tarefasDivulgacao = [];
    return reg.tarefasDivulgacao;
  };
  const obterEnviosTarefasLocal = (): EnvioTarefaUsuario[] => {
    const reg = dbCache as unknown as { enviosTarefas?: EnvioTarefaUsuario[] };
    if (!Array.isArray(reg.enviosTarefas)) reg.enviosTarefas = [];
    return reg.enviosTarefas;
  };
  const obterBonusComercioLocal = (): BonusComercioRegistro[] => {
    const reg = dbCache as unknown as { bonusComercio?: BonusComercioRegistro[] };
    if (!Array.isArray(reg.bonusComercio)) reg.bonusComercio = [];
    return reg.bonusComercio;
  };

  const convCriadorRow = (r: CriadorLocalSupabaseRow): CriadorLocalPerfil => ({
    id: String(r.id),
    usuarioId: String(r.usuario_id),
    nome: String(r.nome || ''),
    whatsapp: String(r.whatsapp || ''),
    bairro: String(r.bairro || ''),
    habilidades: (Array.isArray(r.habilidades) ? r.habilidades : []) as HabilidadeCriador[],
    portfolioUrl: r.portfolio_url || undefined,
    portfolioFoto: r.portfolio_foto || undefined,
    chavePix: r.chave_pix || undefined,
    statusAprovacao:
      r.status_aprovacao === 'aprovado' || r.status_aprovacao === 'rejeitado'
        ? r.status_aprovacao
        : 'pendente',
    criadoEm: String(r.criado_em || new Date().toISOString()),
    aprovadoEm: r.aprovado_em || undefined,
  });

  const convPedidoCriadorRow = (r: PedidoCriadorSupabaseRow): PedidoCriadorLocal => ({
    id: String(r.id),
    comercioId: String(r.comercio_id),
    comercioUsuarioId: r.comercio_usuario_id || undefined,
    comercioNome: String(r.comercio_nome || ''),
    planoComercio: r.plano_comercio === 'rubi' ? 'rubi' : 'ouro',
    tipoPedido:
      r.tipo_pedido === 'video_curto' || r.tipo_pedido === 'banner'
        ? r.tipo_pedido
        : 'fotos_produtos',
    descricao: String(r.descricao || ''),
    criadorId: r.criador_id || undefined,
    criadorNome: r.criador_nome || undefined,
    valorTarefa: typeof r.valor_tarefa === 'number' ? r.valor_tarefa : r.valor_tarefa ? Number(r.valor_tarefa) : undefined,
    linkEntrega: r.link_entrega || undefined,
    status: r.status || 'pendente_adm',
    motivoRejeicao: r.motivo_rejeicao || undefined,
    saqueStatus: r.saque_status || 'nao_solicitado',
    saqueChavePix: r.saque_chave_pix || undefined,
    saquePagoEm: r.saque_pago_em || undefined,
    criadoEm: String(r.criado_em || new Date().toISOString()),
    atualizadoEm: r.atualizado_em || undefined,
  });

  const convTarefaRow = (r: TarefaDivulgacaoSupabaseRow): TarefaDivulgacao => ({
    id: String(r.id),
    titulo: String(r.titulo || ''),
    descricao: String(r.descricao || ''),
    pontos: Math.max(1, Math.floor(Number(r.pontos || 0))),
    prazo: String(r.prazo || ''),
    ativa: Boolean(r.ativa),
    criadoEm: String(r.criado_em || new Date().toISOString()),
  });

  const convEnvioRow = (r: EnvioTarefaSupabaseRow): EnvioTarefaUsuario => ({
    id: String(r.id),
    tarefaId: String(r.tarefa_id),
    tarefaTitulo: String(r.tarefa_titulo || ''),
    pontos: Math.max(1, Math.floor(Number(r.pontos || 0))),
    usuarioId: String(r.usuario_id),
    usuarioNome: String(r.usuario_nome || ''),
    provaUrl: r.prova_url || undefined,
    provaTexto: r.prova_texto || undefined,
    provaFoto: r.prova_foto || undefined,
    status: r.status || 'aceita',
    motivoRecusa: r.motivo_recusa || undefined,
    criadoEm: String(r.criado_em || new Date().toISOString()),
    enviadoEm: r.enviado_em || undefined,
    analisadoEm: r.analisado_em || undefined,
  });

  const convBonusRow = (r: BonusComercioSupabaseRow): BonusComercioRegistro => ({
    id: String(r.id),
    indicadorId: String(r.indicador_id),
    indicadorNome: String(r.indicador_nome || ''),
    indicadorCodigo: String(r.indicador_codigo || '').toUpperCase(),
    comercioId: String(r.comercio_id),
    comercioNome: String(r.comercio_nome || ''),
    pedidoPlanoId: r.pedido_plano_id || undefined,
    plano: r.plano === 'rubi' ? 'rubi' : 'ouro',
    valorBonus: Number(r.valor_bonus || 0),
    status: r.status === 'pago' ? 'pago' : 'a_pagar',
    criadoEm: String(r.criado_em || new Date().toISOString()),
    pagoEm: r.pago_em || undefined,
  });

  const sincronizarLista = <T extends { id: string }>(locais: T[], remotos: T[]): T[] => {
    const idsRemotos = new Set(remotos.map((x) => x.id));
    return [...remotos, ...locais.filter((l) => !idsRemotos.has(l.id))];
  };

  const listarTodosCriadoresSincronizados = async (): Promise<CriadorLocalPerfil[]> => {
    const locais = obterCriadoresLocal();
    if (!supabaseAtivo()) return locais;
    const rows = await listarCriadoresSupabase();
    if (!rows) return locais;
    const combinados = sincronizarLista(locais, rows.map(convCriadorRow));
    (dbCache as unknown as { criadoresLocais?: CriadorLocalPerfil[] }).criadoresLocais = combinados;
    return combinados;
  };

  const listarTodosPedidosCriadoresSincronizados = async (): Promise<PedidoCriadorLocal[]> => {
    const locais = obterPedidosCriadoresLocal();
    if (!supabaseAtivo()) return locais;
    const rows = await listarPedidosCriadoresSupabase();
    if (!rows) return locais;
    const combinados = sincronizarLista(locais, rows.map(convPedidoCriadorRow));
    (dbCache as unknown as { pedidosCriadores?: PedidoCriadorLocal[] }).pedidosCriadores = combinados;
    return combinados;
  };

  const listarTodasTarefasSincronizadas = async (): Promise<TarefaDivulgacao[]> => {
    const locais = obterTarefasLocal();
    if (!supabaseAtivo()) return locais;
    const rows = await listarTarefasDivulgacaoSupabase();
    if (!rows) return locais;
    const combinados = sincronizarLista(locais, rows.map(convTarefaRow));
    (dbCache as unknown as { tarefasDivulgacao?: TarefaDivulgacao[] }).tarefasDivulgacao = combinados;
    return combinados;
  };

  const listarTodosEnviosTarefasSincronizados = async (): Promise<EnvioTarefaUsuario[]> => {
    const locais = obterEnviosTarefasLocal();
    if (!supabaseAtivo()) return locais;
    const rows = await listarEnviosTarefasSupabase();
    if (!rows) return locais;
    const combinados = sincronizarLista(locais, rows.map(convEnvioRow));
    (dbCache as unknown as { enviosTarefas?: EnvioTarefaUsuario[] }).enviosTarefas = combinados;
    return combinados;
  };

  const listarTodosBonusComercioSincronizados = async (): Promise<BonusComercioRegistro[]> => {
    const locais = obterBonusComercioLocal();
    if (!supabaseAtivo()) return locais;
    const rows = await listarBonusComercioSupabase();
    if (!rows) return locais;
    const combinados = sincronizarLista(locais, rows.map(convBonusRow));
    (dbCache as unknown as { bonusComercio?: BonusComercioRegistro[] }).bonusComercio = combinados;
    return combinados;
  };

  const localizarComercioOuroRubiDoUsuario = (usuarioId: string, whatsapp?: string) => {
    const pedidos = obterListaPedidosPlanos().filter((p) => p.status === 'pago');
    const digitos = normalizarDigitsWhatsapp(whatsapp || '');
    const pedidoPago = pedidos.find((p) => {
      const ehOuroRubi = p.plano.toLowerCase().includes('rubi') || p.plano.toLowerCase().includes('ouro');
      if (!ehOuroRubi) return false;
      if (p.comercioId && p.comercioId === usuarioId) return true;
      if (digitos.length >= 8 && normalizarDigitsWhatsapp(p.whatsapp) === digitos) return true;
      return false;
    });
    if (!pedidoPago) return null;
    const plano: 'ouro' | 'rubi' = pedidoPago.plano.toLowerCase().includes('rubi') ? 'rubi' : 'ouro';
    return {
      id: pedidoPago.comercioId || usuarioId,
      nome: pedidoPago.nomeComercio,
      plano,
    };
  };

  const buscarContaExtratoUsuario = async (usuarioId: string) => {
    const localMon = obterListaMonetizadores().find((m) => m.id === usuarioId);
    if (localMon) return { tipo: 'mon' as const, local: localMon, nome: localMon.nome };
    const localAuth = obterListaComerciosAuth().find((c) => c.id === usuarioId);
    if (localAuth) {
      const comLocal = dbCache.comercios.find((c) => c.id === usuarioId);
      return { tipo: 'auth' as const, local: localAuth, nome: comLocal?.nome || 'Usuário' };
    }
    if (supabaseAtivo()) {
      const supa = await buscarUsuarioPorIdSupabase(usuarioId);
      if (supa) {
        return {
          tipo: 'supa' as const,
          supa,
          nome: supa.nome,
        };
      }
    }
    return null;
  };

  const creditarExtratoPontosUsuario = async (params: {
    usuarioId: string;
    chaveUnica: string;
    origem: OrigemExtrato;
    descricao: string;
    pontos: number;
  }) => {
    const pontosLimpos = Math.max(1, Math.floor(params.pontos));
    const alvo = await buscarContaExtratoUsuario(params.usuarioId);
    if (!alvo) return;
    if (alvo.tipo === 'mon' || alvo.tipo === 'auth') {
      const conta = alvo.local as {
        extrato?: MovimentoSaldo[];
        pontosMes?: number;
        pontosHoje?: number;
      };
      const jaTinha =
        Array.isArray(conta.extrato) &&
        conta.extrato.some((m) => identificarChaveMovimento(m) === params.chaveUnica);
      if (jaTinha) return;
      adicionarMovimentoExtrato(conta, {
        chaveUnica: params.chaveUnica,
        origem: params.origem,
        descricao: params.descricao,
        valor: 0,
        pontos: pontosLimpos,
        unidade: 'pontos',
        status: 'liberado',
      });
      conta.pontosMes = Math.max(0, Math.floor(Number(conta.pontosMes || 0))) + pontosLimpos;
      conta.pontosHoje = Math.max(0, Math.floor(Number(conta.pontosHoje || 0))) + pontosLimpos;
      saveDb(dbCache);
      if (supabaseAtivo()) {
        await atualizarUsuarioSupabase(params.usuarioId, {
          pontos_mes: conta.pontosMes,
        });
      }
    } else if (alvo.tipo === 'supa' && supabaseAtivo()) {
      await atualizarUsuarioSupabase(params.usuarioId, {
        pontos_mes: Math.max(0, Math.floor(Number(alvo.supa.pontos_mes || 0))) + pontosLimpos,
      });
    }
  };

  const gerarBonusComercioPorIndicacao = async (params: {
    indicadorCodigo: string;
    comercioId: string;
    comercioNome: string;
    pedidoPlanoId?: string;
    plano: 'ouro' | 'rubi';
  }): Promise<BonusComercioRegistro | null> => {
    const codigoLimpo = resolverCodigoIndicacaoCanonico(params.indicadorCodigo);
    if (!codigoLimpo) return null;

    // Encontra o usuário dono do código de indicação
    let indicadorId = '';
    let indicadorNome = '';
    const monLocal = obterListaMonetizadores().find(
      (m) => resolverCodigoIndicacaoCanonico(m.codigoIndicacao) === codigoLimpo
    );
    if (monLocal) {
      indicadorId = monLocal.id;
      indicadorNome = monLocal.nome;
    } else if (supabaseAtivo()) {
      const usuariosSupa = await listarUsuariosSupabase();
      const dono = (usuariosSupa || []).find(
        (u) => resolverCodigoIndicacaoCanonico(u.codigo_indicacao) === codigoLimpo
      );
      if (dono) {
        indicadorId = dono.id;
        indicadorNome = dono.nome;
      }
    }
    if (!indicadorId) return null;

    // Regra: se quem indicou for Representante aprovado, NÃO acumula com Bônus Comércio
    const reps = await listarTodosRepresentantesSincronizados();
    const ehRepAprovado = reps.some(
      (r) => r.usuarioId === indicadorId && r.statusAprovacao === 'aprovado'
    );
    if (ehRepAprovado) return null;

    // Evita duplicidade para o mesmo pedido ou comércio+plano
    const todosBonus = await listarTodosBonusComercioSincronizados();
    if (
      params.pedidoPlanoId &&
      todosBonus.some((b) => b.pedidoPlanoId === params.pedidoPlanoId)
    ) {
      return null;
    }
    if (
      todosBonus.some(
        (b) => b.indicadorId === indicadorId && b.comercioId === params.comercioId && b.plano === params.plano && b.pedidoPlanoId === params.pedidoPlanoId
      )
    ) {
      return null;
    }

    const valorBonus = BONUS_COMERCIO_VALORES[params.plano];
    const novo: BonusComercioRegistro = {
      id: `bcom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      indicadorId,
      indicadorNome,
      indicadorCodigo: codigoLimpo,
      comercioId: params.comercioId,
      comercioNome: params.comercioNome,
      pedidoPlanoId: params.pedidoPlanoId,
      plano: params.plano,
      valorBonus,
      status: 'a_pagar',
      criadoEm: new Date().toISOString(),
    };

    const lista = obterBonusComercioLocal();
    lista.unshift(novo);

    // Registra imediatamente no Extrato do indicador com origem "Bônus Comércio"
    const chaveUnica = `bonus-comercio:${params.pedidoPlanoId || `${params.comercioId}:${params.plano}:${Date.now()}`}`;
    const alvo = await buscarContaExtratoUsuario(indicadorId);
    if (alvo && (alvo.tipo === 'mon' || alvo.tipo === 'auth')) {
      const conta = alvo.local as { extrato?: MovimentoSaldo[]; saldoPendente?: number };
      adicionarMovimentoExtrato(conta, {
        chaveUnica,
        origem: 'Bônus Comércio',
        descricao: `Indicação de comércio: ${params.comercioNome} · Plano ${params.plano.toUpperCase()}`,
        valor: valorBonus,
        unidade: 'BRL',
        status: 'pendente',
      });
      conta.saldoPendente = Number(((conta.saldoPendente || 0) + valorBonus).toFixed(2));
    }
    saveDb(dbCache);

    if (supabaseAtivo()) {
      await salvarBonusComercioSupabase({
        id: novo.id,
        indicador_id: novo.indicadorId,
        indicador_nome: novo.indicadorNome,
        indicador_codigo: novo.indicadorCodigo,
        comercio_id: novo.comercioId,
        comercio_nome: novo.comercioNome,
        pedido_plano_id: novo.pedidoPlanoId || null,
        plano: novo.plano,
        valor_bonus: novo.valorBonus,
        status: novo.status,
        criado_em: novo.criadoEm,
        pago_em: null,
      });
    }

    return novo;
  };

  // --- Rotas públicas/logadas: Criador Local ---
  app.get('/api/criadores/meu', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para acessar Criador Local.' });
    }
    const [criadores, pedidos] = await Promise.all([
      listarTodosCriadoresSincronizados(),
      listarTodosPedidosCriadoresSincronizados(),
    ]);
    const criador = criadores.find((c) => c.usuarioId === sessao.usuarioId) || null;
    const pedidosAtribuidos = criador
      ? pedidos.filter((p) => p.criadorId === criador.id)
      : [];
    const meusPedidosComercio = pedidos.filter(
      (p) => p.comercioUsuarioId === sessao.usuarioId
    );
    const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
    const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
    const comercioElegivel = localizarComercioOuroRubiDoUsuario(
      sessao.usuarioId,
      comLocal?.whatsapp || monLocal?.whatsapp
    );

    const ganhosEmAberto = Number(
      pedidosAtribuidos
        .filter((p) => p.status === 'atribuido' || p.status === 'entregue')
        .reduce((acc, p) => acc + Number(p.valorTarefa || 0), 0)
        .toFixed(2)
    );
    const ganhosLiberados = Number(
      pedidosAtribuidos
        .filter((p) => p.status === 'aprovado' && p.saqueStatus !== 'pago')
        .reduce((acc, p) => acc + Number(p.valorTarefa || 0), 0)
        .toFixed(2)
    );
    const ganhosPagos = Number(
      pedidosAtribuidos
        .filter((p) => p.status === 'aprovado' && p.saqueStatus === 'pago')
        .reduce((acc, p) => acc + Number(p.valorTarefa || 0), 0)
        .toFixed(2)
    );

    return res.json({
      criador,
      pedidosAtribuidos,
      meusPedidosComercio,
      comercioElegivel,
      ganhosEmAberto,
      ganhosLiberados,
      ganhosPagos,
    });
  });

  app.post('/api/criadores/solicitar', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para se cadastrar como Criador Local.' });
    }
    const { nome, whatsapp, bairro, habilidades, portfolioUrl, portfolioFoto, chavePix } =
      req.body ?? {};
    const nomeLimpo = typeof nome === 'string' ? nome.trim().slice(0, 100) : '';
    const whatsappLimpo = typeof whatsapp === 'string' ? whatsapp.trim().slice(0, 30) : '';
    const bairroLimpo = typeof bairro === 'string' ? bairro.trim().slice(0, 100) : '';
    const pixLimpo = typeof chavePix === 'string' ? chavePix.trim().slice(0, 120) : '';
    const validas = new Set(['foto', 'video', 'banner', 'redes_sociais']);
    const habs: HabilidadeCriador[] = Array.isArray(habilidades)
      ? habilidades.filter((h): h is HabilidadeCriador => typeof h === 'string' && validas.has(h))
      : [];
    const linkPort = validarLinkExternoSeguro(portfolioUrl);
    const fotoCheck = validarUrlFotoPerfil(portfolioFoto);

    if (nomeLimpo.length < 2) {
      return res.status(400).json({ erro: 'Informe seu nome completo.' });
    }
    if (normalizarDigitsWhatsapp(whatsappLimpo).length < 8) {
      return res.status(400).json({ erro: 'Informe um WhatsApp válido com DDD.' });
    }
    if (bairroLimpo.length < 2) {
      return res.status(400).json({ erro: 'Informe seu bairro em Indaiatuba.' });
    }
    if (habs.length === 0) {
      return res.status(400).json({ erro: 'Marque pelo menos uma habilidade (foto, vídeo, banner ou redes sociais).' });
    }
    if (!linkPort && (!fotoCheck.valida || !fotoCheck.valor)) {
      return res.status(400).json({ erro: 'Envie um link (https://...) ou foto de exemplo do seu trabalho.' });
    }
    if (!fotoCheck.valida) {
      return res.status(400).json({ erro: 'Foto de exemplo inválida.' });
    }

    const todos = await listarTodosCriadoresSincronizados();
    if (todos.some((c) => c.usuarioId === sessao.usuarioId)) {
      return res.status(409).json({ erro: 'Você já enviou seu cadastro de Criador Local.' });
    }

    const novo: CriadorLocalPerfil = {
      id: `cri-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      usuarioId: sessao.usuarioId,
      nome: nomeLimpo,
      whatsapp: whatsappLimpo,
      bairro: bairroLimpo,
      habilidades: habs,
      portfolioUrl: linkPort || undefined,
      portfolioFoto: fotoCheck.valor || undefined,
      chavePix: pixLimpo || undefined,
      statusAprovacao: 'pendente',
      criadoEm: new Date().toISOString(),
    };
    obterCriadoresLocal().unshift(novo);
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await salvarCriadorSupabase({
        id: novo.id,
        usuario_id: novo.usuarioId,
        nome: novo.nome,
        whatsapp: novo.whatsapp,
        bairro: novo.bairro,
        habilidades: novo.habilidades,
        portfolio_url: novo.portfolioUrl || null,
        portfolio_foto: novo.portfolioFoto || null,
        chave_pix: novo.chavePix || null,
        status_aprovacao: 'pendente',
        criado_em: novo.criadoEm,
        aprovado_em: null,
      });
    }
    return res.status(201).json({ criador: novo });
  });

  app.post('/api/criadores/pedidos', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login na conta do seu comércio.' });
    }
    const monLocal = obterListaMonetizadores().find((m) => m.id === sessao.usuarioId);
    const comLocal = dbCache.comercios.find((c) => c.id === sessao.usuarioId);
    const elegivel = localizarComercioOuroRubiDoUsuario(
      sessao.usuarioId,
      comLocal?.whatsapp || monLocal?.whatsapp
    );
    if (!elegivel) {
      return res.status(403).json({
        erro: 'Este recurso é exclusivo para comércios com plano Ouro ou Rubi pago e confirmado no ADM.',
      });
    }
    const { tipoPedido, descricao } = req.body ?? {};
    const tipoValido: TipoPedidoCriador | null =
      tipoPedido === 'fotos_produtos' || tipoPedido === 'video_curto' || tipoPedido === 'banner'
        ? tipoPedido
        : null;
    const descLimpa = typeof descricao === 'string' ? descricao.trim().slice(0, 500) : '';
    if (!tipoValido) {
      return res.status(400).json({ erro: 'Escolha o tipo de material (fotos, vídeo curto ou banner).' });
    }
    if (descLimpa.length < 5) {
      return res.status(400).json({ erro: 'Descreva brevemente o material que você precisa.' });
    }

    const novo: PedidoCriadorLocal = {
      id: `pcri-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      comercioId: elegivel.id,
      comercioUsuarioId: sessao.usuarioId,
      comercioNome: elegivel.nome,
      planoComercio: elegivel.plano,
      tipoPedido: tipoValido,
      descricao: descLimpa,
      status: 'pendente_adm',
      saqueStatus: 'nao_solicitado',
      criadoEm: new Date().toISOString(),
    };
    obterPedidosCriadoresLocal().unshift(novo);
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await salvarPedidoCriadorSupabase({
        id: novo.id,
        comercio_id: novo.comercioId,
        comercio_usuario_id: novo.comercioUsuarioId || null,
        comercio_nome: novo.comercioNome,
        plano_comercio: novo.planoComercio,
        tipo_pedido: novo.tipoPedido,
        descricao: novo.descricao,
        status: 'pendente_adm',
        saque_status: 'nao_solicitado',
        criado_em: novo.criadoEm,
      });
    }
    return res.status(201).json({ pedido: novo });
  });

  app.post('/api/criadores/pedidos/:id/entregar', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para entregar o material.' });
    }
    const id = String(req.params.id || '').trim();
    const link = validarLinkExternoSeguro(req.body?.linkEntrega);
    if (!link) {
      return res.status(400).json({ erro: 'Informe um link válido (começando com https://) com o material entregue.' });
    }
    const criadores = await listarTodosCriadoresSincronizados();
    const meuCriador = criadores.find((c) => c.usuarioId === sessao.usuarioId);
    if (!meuCriador || meuCriador.statusAprovacao !== 'aprovado') {
      return res.status(403).json({ erro: 'Apenas criadores aprovados podem enviar entregas.' });
    }
    const pedidos = await listarTodosPedidosCriadoresSincronizados();
    const pedido = pedidos.find((p) => p.id === id);
    if (!pedido || pedido.criadorId !== meuCriador.id) {
      return res.status(404).json({ erro: 'Tarefa não encontrada para sua conta.' });
    }
    if (pedido.status !== 'atribuido' && pedido.status !== 'rejeitado') {
      return res.status(409).json({ erro: 'Esta tarefa não está aguardando entrega.' });
    }
    pedido.linkEntrega = link;
    pedido.status = 'entregue';
    pedido.atualizadoEm = new Date().toISOString();
    pedido.motivoRejeicao = undefined;
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarPedidoCriadorSupabase(id, {
        link_entrega: link,
        status: 'entregue',
        motivo_rejeicao: null,
        atualizado_em: pedido.atualizadoEm,
      });
    }
    return res.json({ pedido });
  });

  app.post('/api/criadores/saque-pix', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para solicitar saque via Pix.' });
    }
    const chavePix = typeof req.body?.chavePix === 'string' ? req.body.chavePix.trim().slice(0, 120) : '';
    if (chavePix.length < 5) {
      return res.status(400).json({ erro: 'Informe uma chave Pix válida.' });
    }
    const criadores = await listarTodosCriadoresSincronizados();
    const meuCriador = criadores.find((c) => c.usuarioId === sessao.usuarioId);
    if (!meuCriador) {
      return res.status(404).json({ erro: 'Cadastro de Criador Local não encontrado.' });
    }
    const pedidos = await listarTodosPedidosCriadoresSincronizados();
    const elegiveis = pedidos.filter(
      (p) =>
        p.criadorId === meuCriador.id &&
        p.status === 'aprovado' &&
        (p.saqueStatus === 'nao_solicitado' || !p.saqueStatus)
    );
    if (elegiveis.length === 0) {
      return res.status(400).json({ erro: 'Não há valores liberados para saque no momento.' });
    }
    meuCriador.chavePix = chavePix;
    const agora = new Date().toISOString();
    for (const p of elegiveis) {
      p.saqueStatus = 'solicitado';
      p.saqueChavePix = chavePix;
      p.atualizadoEm = agora;
      if (supabaseAtivo()) {
        await atualizarPedidoCriadorSupabase(p.id, {
          saque_status: 'solicitado',
          saque_chave_pix: chavePix,
          atualizado_em: agora,
        });
      }
    }
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarCriadorSupabase(meuCriador.id, { chave_pix: chavePix });
    }
    return res.json({
      ok: true,
      quantidade: elegiveis.length,
      valorSolicitado: Number(
        elegiveis.reduce((acc, p) => acc + Number(p.valorTarefa || 0), 0).toFixed(2)
      ),
    });
  });

  // --- Rotas logadas: Tarefas para Ganhar Pontos ---
  app.get('/api/tarefas', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para ver as Tarefas para Ganhar Pontos.' });
    }
    const [tarefas, envios] = await Promise.all([
      listarTodasTarefasSincronizadas(),
      listarTodosEnviosTarefasSincronizados(),
    ]);
    return res.json({
      tarefas: tarefas.filter((t) => t.ativa),
      meusEnvios: envios.filter((e) => e.usuarioId === sessao.usuarioId),
    });
  });

  app.post('/api/tarefas/:id/aceitar', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para aceitar uma tarefa.' });
    }
    const tarefaId = String(req.params.id || '').trim();
    const [tarefas, envios] = await Promise.all([
      listarTodasTarefasSincronizadas(),
      listarTodosEnviosTarefasSincronizados(),
    ]);
    const tarefa = tarefas.find((t) => t.id === tarefaId && t.ativa);
    if (!tarefa) {
      return res.status(404).json({ erro: 'Tarefa não encontrada ou encerrada.' });
    }
    // Regra: cada tarefa só pode ser feita 1 vez por usuário
    if (envios.some((e) => e.tarefaId === tarefaId && e.usuarioId === sessao.usuarioId)) {
      return res.status(409).json({ erro: 'Você já aceitou ou realizou esta tarefa.' });
    }
    const alvo = await buscarContaExtratoUsuario(sessao.usuarioId);
    const novo: EnvioTarefaUsuario = {
      id: `envt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tarefaId: tarefa.id,
      tarefaTitulo: tarefa.titulo,
      pontos: tarefa.pontos,
      usuarioId: sessao.usuarioId,
      usuarioNome: alvo?.nome || 'Usuário',
      status: 'aceita',
      criadoEm: new Date().toISOString(),
    };
    obterEnviosTarefasLocal().unshift(novo);
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await salvarEnvioTarefaSupabase({
        id: novo.id,
        tarefa_id: novo.tarefaId,
        tarefa_titulo: novo.tarefaTitulo,
        pontos: novo.pontos,
        usuario_id: novo.usuarioId,
        usuario_nome: novo.usuarioNome,
        status: 'aceita',
        criado_em: novo.criadoEm,
      });
    }
    return res.status(201).json({ envio: novo });
  });

  app.post('/api/tarefas/:id/enviar-prova', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para enviar a prova da tarefa.' });
    }
    const tarefaId = String(req.params.id || '').trim();
    const { provaUrl, provaTexto, provaFoto } = req.body ?? {};
    const urlLimpa = validarLinkExternoSeguro(provaUrl);
    const textoLimpo = typeof provaTexto === 'string' ? provaTexto.trim().slice(0, 400) : '';
    const fotoCheck = validarUrlFotoPerfil(provaFoto);
    if (!urlLimpa && (!fotoCheck.valida || !fotoCheck.valor)) {
      return res.status(400).json({ erro: 'Envie um print (foto) ou um link válido (https://...) como prova.' });
    }
    if (!fotoCheck.valida) {
      return res.status(400).json({ erro: 'Imagem da prova inválida.' });
    }
    const envios = await listarTodosEnviosTarefasSincronizados();
    const envio = envios.find((e) => e.tarefaId === tarefaId && e.usuarioId === sessao.usuarioId);
    if (!envio) {
      return res.status(404).json({ erro: 'Aceite a tarefa antes de enviar a prova.' });
    }
    if (envio.status !== 'aceita') {
      return res.status(409).json({
        erro: 'Cada tarefa só pode ser enviada uma vez por usuário.',
      });
    }
    envio.provaUrl = urlLimpa || undefined;
    envio.provaTexto = textoLimpo || undefined;
    envio.provaFoto = fotoCheck.valor || undefined;
    envio.status = 'enviada';
    envio.enviadoEm = new Date().toISOString();
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarEnvioTarefaSupabase(envio.id, {
        prova_url: envio.provaUrl || null,
        prova_texto: envio.provaTexto || null,
        prova_foto: envio.provaFoto || null,
        status: 'enviada',
        enviado_em: envio.enviadoEm,
      });
    }
    return res.json({ envio });
  });

  // --- Rota logada: Bônus Comércio do próprio usuário ---
  app.get('/api/bonus-comercio/meu', async (req, res) => {
    const sessao = extrairSessaoUsuario(req);
    if (!sessao?.usuarioId) {
      return res.status(401).json({ erro: 'Faça login para consultar seus bônus.' });
    }
    const todos = await listarTodosBonusComercioSincronizados();
    return res.json({
      bonus: todos.filter((b) => b.indicadorId === sessao.usuarioId),
    });
  });

  // --- Rotas ADM: Criadores Locais, Tarefas e Bônus Comércio ---
  app.post('/api/adm/criadores/:id/status', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const { statusAprovacao } = req.body ?? {};
    if (statusAprovacao !== 'aprovado' && statusAprovacao !== 'rejeitado' && statusAprovacao !== 'pendente') {
      return res.status(400).json({ erro: 'Status inválido.' });
    }
    const criadores = await listarTodosCriadoresSincronizados();
    const alvo = criadores.find((c) => c.id === id);
    if (!alvo) return res.status(404).json({ erro: 'Criador não encontrado.' });
    alvo.statusAprovacao = statusAprovacao;
    if (statusAprovacao === 'aprovado') alvo.aprovadoEm = new Date().toISOString();
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarCriadorSupabase(id, {
        status_aprovacao: statusAprovacao,
        ...(alvo.aprovadoEm ? { aprovado_em: alvo.aprovadoEm } : {}),
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/criadores/pedidos/:id/atribuir', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const { criadorId, valorTarefa } = req.body ?? {};
    const valorNum = Number(Number(valorTarefa).toFixed(2));
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      return res.status(400).json({ erro: 'Defina um valor válido maior que zero para a tarefa.' });
    }
    const [criadores, pedidos] = await Promise.all([
      listarTodosCriadoresSincronizados(),
      listarTodosPedidosCriadoresSincronizados(),
    ]);
    const criador = criadores.find((c) => c.id === String(criadorId) && c.statusAprovacao === 'aprovado');
    if (!criador) {
      return res.status(404).json({ erro: 'Escolha um criador aprovado.' });
    }
    const pedido = pedidos.find((p) => p.id === id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
    pedido.criadorId = criador.id;
    pedido.criadorNome = criador.nome;
    pedido.valorTarefa = valorNum;
    pedido.status = 'atribuido';
    pedido.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarPedidoCriadorSupabase(id, {
        criador_id: criador.id,
        criador_nome: criador.nome,
        valor_tarefa: valorNum,
        status: 'atribuido',
        atualizado_em: pedido.atualizadoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/criadores/pedidos/:id/avaliar', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const { decisao, motivoRejeicao } = req.body ?? {};
    if (decisao !== 'aprovado' && decisao !== 'rejeitado') {
      return res.status(400).json({ erro: 'Decisão inválida.' });
    }
    const pedidos = await listarTodosPedidosCriadoresSincronizados();
    const pedido = pedidos.find((p) => p.id === id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
    if (decisao === 'rejeitado') {
      const motivo = typeof motivoRejeicao === 'string' ? motivoRejeicao.trim().slice(0, 240) : '';
      if (!motivo) return res.status(400).json({ erro: 'Informe o motivo para o criador ajustar a entrega.' });
      pedido.status = 'rejeitado';
      pedido.motivoRejeicao = motivo;
    } else {
      pedido.status = 'aprovado';
      pedido.motivoRejeicao = undefined;
    }
    pedido.atualizadoEm = new Date().toISOString();
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarPedidoCriadorSupabase(id, {
        status: pedido.status,
        motivo_rejeicao: pedido.motivoRejeicao || null,
        atualizado_em: pedido.atualizadoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/criadores/pedidos/:id/pagar-pix', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const pedidos = await listarTodosPedidosCriadoresSincronizados();
    const pedido = pedidos.find((p) => p.id === id);
    if (!pedido || pedido.status !== 'aprovado') {
      return res.status(404).json({ erro: 'Pedido aprovado não encontrado.' });
    }
    pedido.saqueStatus = 'pago';
    pedido.saquePagoEm = new Date().toISOString();
    pedido.atualizadoEm = pedido.saquePagoEm;
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarPedidoCriadorSupabase(id, {
        saque_status: 'pago',
        saque_pago_em: pedido.saquePagoEm,
        atualizado_em: pedido.atualizadoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/tarefas', exigirAdmin, async (req, res) => {
    const { titulo, descricao, pontos, prazo } = req.body ?? {};
    const tituloLimpo = typeof titulo === 'string' ? titulo.trim().slice(0, 100) : '';
    const descLimpa = typeof descricao === 'string' ? descricao.trim().slice(0, 500) : '';
    const prazoLimpo = typeof prazo === 'string' ? prazo.trim().slice(0, 60) : '';
    const pts = Math.floor(Number(pontos));
    if (tituloLimpo.length < 3 || descLimpa.length < 5 || !prazoLimpo) {
      return res.status(400).json({ erro: 'Preencha título, explicação e prazo da tarefa.' });
    }
    if (!Number.isFinite(pts) || pts < 1 || pts > 10000) {
      return res.status(400).json({ erro: 'Informe uma quantidade de pontos válida.' });
    }
    const nova: TarefaDivulgacao = {
      id: `tar-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      titulo: tituloLimpo,
      descricao: descLimpa,
      pontos: pts,
      prazo: prazoLimpo,
      ativa: true,
      criadoEm: new Date().toISOString(),
    };
    obterTarefasLocal().unshift(nova);
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await salvarTarefaDivulgacaoSupabase({
        id: nova.id,
        titulo: nova.titulo,
        descricao: nova.descricao,
        pontos: nova.pontos,
        prazo: nova.prazo,
        ativa: true,
        criado_em: nova.criadoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/tarefas/:id/status', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const ativa = Boolean(req.body?.ativa);
    const tarefas = await listarTodasTarefasSincronizadas();
    const t = tarefas.find((x) => x.id === id);
    if (!t) return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    t.ativa = ativa;
    saveDb(dbCache);
    if (supabaseAtivo()) await atualizarTarefaDivulgacaoSupabase(id, { ativa });
    return res.json(await montarResumoAdm());
  });

  app.delete('/api/adm/tarefas/:id', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const reg = dbCache as unknown as { tarefasDivulgacao?: TarefaDivulgacao[] };
    reg.tarefasDivulgacao = obterTarefasLocal().filter((t) => t.id !== id);
    saveDb(dbCache);
    if (supabaseAtivo()) await excluirTarefaDivulgacaoSupabase(id);
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/tarefas/envios/:id/avaliar', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const { decisao, motivoRecusa } = req.body ?? {};
    if (decisao !== 'aprovada' && decisao !== 'recusada') {
      return res.status(400).json({ erro: 'Decisão inválida.' });
    }
    const envios = await listarTodosEnviosTarefasSincronizados();
    const envio = envios.find((e) => e.id === id);
    if (!envio) return res.status(404).json({ erro: 'Envio não encontrado.' });
    if (envio.status === 'aprovada') {
      return res.status(409).json({ erro: 'Esta prova já foi aprovada anteriormente.' });
    }
    if (decisao === 'recusada') {
      const motivo = typeof motivoRecusa === 'string' ? motivoRecusa.trim().slice(0, 240) : '';
      if (!motivo) {
        return res.status(400).json({ erro: 'Informe o motivo da recusa.' });
      }
      envio.status = 'recusada';
      envio.motivoRecusa = motivo;
      envio.analisadoEm = new Date().toISOString();
    } else {
      envio.status = 'aprovada';
      envio.motivoRecusa = undefined;
      envio.analisadoEm = new Date().toISOString();
      await creditarExtratoPontosUsuario({
        usuarioId: envio.usuarioId,
        chaveUnica: `tarefa:${envio.id}`,
        origem: 'Tarefa',
        descricao: `Tarefa concluída: ${envio.tarefaTitulo}`,
        pontos: envio.pontos,
      });
    }
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarEnvioTarefaSupabase(id, {
        status: envio.status,
        motivo_recusa: envio.motivoRecusa || null,
        analisado_em: envio.analisadoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/bonus-comercio/registrar-pagamento', exigirAdmin, async (req, res) => {
    const { indicadorCodigo, comercioNome, plano, comercioId } = req.body ?? {};
    const cod = typeof indicadorCodigo === 'string' ? indicadorCodigo.trim().toUpperCase() : '';
    const nomeCom = typeof comercioNome === 'string' ? comercioNome.trim().slice(0, 120) : '';
    const planoValido = plano === 'rubi' ? 'rubi' : plano === 'ouro' ? 'ouro' : null;
    if (!cod || !nomeCom || !planoValido) {
      return res.status(400).json({ erro: 'Informe código de indicação, nome do comércio e plano Ouro ou Rubi.' });
    }
    const criado = await gerarBonusComercioPorIndicacao({
      indicadorCodigo: cod,
      comercioId: typeof comercioId === 'string' && comercioId.trim() ? comercioId.trim() : `com-${Date.now()}`,
      comercioNome: nomeCom,
      plano: planoValido,
    });
    if (!criado) {
      return res.status(400).json({
        erro: 'Não foi possível gerar o bônus: verifique se o código existe e se quem indicou NÃO é Representante aprovado (não acumula).',
      });
    }
    return res.json(await montarResumoAdm());
  });

  app.post('/api/adm/bonus-comercio/:id/pagar-pix', exigirAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const lista = await listarTodosBonusComercioSincronizados();
    const bonus = lista.find((b) => b.id === id);
    if (!bonus) return res.status(404).json({ erro: 'Bônus não encontrado.' });
    bonus.status = 'pago';
    bonus.pagoEm = new Date().toISOString();
    const alvo = await buscarContaExtratoUsuario(bonus.indicadorId);
    if (alvo && (alvo.tipo === 'mon' || alvo.tipo === 'auth')) {
      const conta = alvo.local as { extrato?: MovimentoSaldo[]; saldoPendente?: number };
      if (Array.isArray(conta.extrato)) {
        const mov = conta.extrato.find(
          (m) =>
            m.origem === 'Bônus Comércio' &&
            m.descricao.includes(bonus.comercioNome) &&
            m.status === 'pendente'
        );
        if (mov) mov.status = 'liberado';
      }
      conta.saldoPendente = Math.max(
        0,
        Number(((conta.saldoPendente || 0) - bonus.valorBonus).toFixed(2))
      );
    }
    saveDb(dbCache);
    if (supabaseAtivo()) {
      await atualizarBonusComercioSupabase(id, {
        status: 'pago',
        pago_em: bonus.pagoEm,
      });
    }
    return res.json(await montarResumoAdm());
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`INDAIÁ NEWS — Portal de Indaiatuba ativo na porta ${port}`);
    void reconciliarPlanosComerciosAprovados().catch(() => {});
    void garantirCodigosIndicacaoExistentes(true).catch(() => {});
    if (supabaseAtivo()) {
      void garantirBucketVideosRubiSupabase().then((res) => {
        console.log('[storage] videos-rubi:', res.ok ? 'OK' : res.erro);
      });
      void garantirMigracaoRepresentantesSupabase(true).catch(() => {});
      void corrigirMarcaIndaiaNeuwsSupabase()
        .then((r) => {
          if (r.publicacoesAtualizadas || r.pedidosAtualizados || r.usuariosAtualizados) {
            console.log('[marca] INDAIÁ NEWS -> INDAIÁ NEWS corrigido:', r);
          }
        })
        .catch(() => {});
    }
  });
}

startServer();
