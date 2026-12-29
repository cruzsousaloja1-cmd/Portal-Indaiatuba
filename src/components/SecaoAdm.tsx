import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Crown,
  Eye,
  Film,
  Flag,
  Gift,
  Handshake,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Tag,
  Ticket,
  Trash2,
  Trophy,
  Undo2,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  CATEGORIAS_COMERCIO,
  formatarMoedaBRL,
  type AchadoIndaiatuba,
  type AnuncioProdutoMorador,
  type BonusComercioRegistro,
  type ComentarioBloqueadoAdm,
  type Comercio,
  type ComissaoRepresentante,
  type CriadorLocalPerfil,
  type CupomDoDiaConfig,
  type CupomDoDiaDestaque,
  type CupomEmpresa,
  type CupomResgate,
  type DenunciaSocial,
  type EnvioTarefaUsuario,
  type EspecialistaPerfil,
  type EstatisticasVisitas,
  type FundoMonetizacaoConfig,
  type MonetizadorPerfil,
  type PagamentoMonetizador,
  type PedidoCriadorLocal,
  type PedidoPlano,
  type PlanoConfigItem,
  type RepresentantePerfil,
  type ServicoAutonomo,
  type SorteioRelampagoEstado,
  type TarefaDivulgacao,
  type TopEmpresaSemanaItem,
} from '../types';
import {
  AbaAdmBonusComercio,
  AbaAdmCriadores,
  AbaAdmTarefas,
} from './SecaoAdmRendaExtra';
import { SecaoAdmDinho } from './SecaoAdmDinho';
import { SecaoAdmDestaques } from './SecaoAdmDestaques';
import { IndaNewsLogo } from './IndaNewsLogo';
import { SecaoAdmEmpregos } from './SecaoAdmEmpregos';
import { SecaoAdmNoticias, SecaoAdmCapaInicio } from './SecaoAdmNoticias';
import { CriadorVideoPortal } from './CriadorVideoPortal';
import { SecaoAdmVideosRubi } from './SecaoAdmVideosRubi';
import { SecaoAdmPagamentosPlanos } from './SecaoAdmPagamentosPlanos';
import { BarraVoltar } from './SecoesInternas';
import {
  AvatarProfissional,
  EditorFotoProfissional,
  EditorMidiaServico,
  normalizarFotosServicoCliente,
} from './ServicoMidiaEditor';

interface RateioPontoAdmItem {
  id: string;
  nome: string;
  tipo: 'Monetizador' | 'Comercio' | 'Colunista';
  pontosMes: number;
  percentual: number;
  valorEstimado: number;
  saldo: number;
}

interface RepresentanteAdmItem extends RepresentantePerfil {
  linkCompartilhamento?: string;
  totalComercios: number;
  totalVendas: number;
  comissaoAReceber: number;
  comissaoJaPaga: number;
  comercios: Array<{
    id: string;
    nome: string;
    categoria: string;
    bairro: string;
    statusAprovacao: 'pendente' | 'aprovado' | 'rejeitado';
    criadoEm: string;
  }>;
}

interface ResumoAdm {
  visitas: EstatisticasVisitas;
  comercios: Comercio[];
  monetizadores: MonetizadorPerfil[];
  pedidosPlanos: PedidoPlano[];
  pagamentos: PagamentoMonetizador[];
  planosConfig: PlanoConfigItem[];
  cupomConfig: CupomDoDiaConfig | null;
  cupomDoDia?: CupomDoDiaDestaque | null;
  cupons?: CupomEmpresa[];
  achados?: AchadoIndaiatuba[];
  topEmpresasSemana?: TopEmpresaSemanaItem[];
  semanaAtualInicio?: string;
  cupomResgates: CupomResgate[];
  sorteioRelampago: SorteioRelampagoEstado | null;
  fundoMonetizacao?: FundoMonetizacaoConfig;
  rateioPontos?: RateioPontoAdmItem[];
  comentariosBloqueados?: ComentarioBloqueadoAdm[];
  servicos?: ServicoAutonomo[];
  especialistas?: EspecialistaPerfil[];
  representantes?: RepresentanteAdmItem[];
  comissoesRepresentantes?: ComissaoRepresentante[];
  criadoresLocais?: CriadorLocalPerfil[];
  pedidosCriadores?: PedidoCriadorLocal[];
  tarefasDivulgacao?: TarefaDivulgacao[];
  enviosTarefas?: EnvioTarefaUsuario[];
  bonusComercio?: BonusComercioRegistro[];
  produtosVender?: AnuncioProdutoMorador[];
  denunciasSociais?: DenunciaSocial[];
}

type AbaAdm =
  | 'visitas'
  | 'noticias'
  | 'capa_inicio'
  | 'destaques'
  | 'aprovar'
  | 'vender'
  | 'denuncias'
  | 'servicos'
  | 'especialistas'
  | 'representantes'
  | 'criadores'
  | 'tarefas'
  | 'bonus_comercio'
  | 'usuarios'
  | 'pagamentos'
  | 'pagamentos_planos'
  | 'indicacoes'
  | 'planos'
  | 'criar_video'
  | 'meus_videos'
  | 'cupom_sorteio'
  | 'comentarios_bloqueados'
  | 'dinho'
  | 'empregos'
  | 'zerar_cadastros';

interface SecaoAdmProps {
  tokenAdm: string;
  onTokenChange: (novoToken: string) => void;
  onVoltar: () => void;
  onSairAdm?: () => void;
  onPortalAtualizado: () => void;
  onCadastrosZerados?: () => void;
  abaInicial?: { aba: AbaAdm; nonce: number };
}

function rotuloStatusAprovacao(status?: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'rejeitado') return 'Recusado';
  if (status === 'pendente') return 'Pendente';
  return 'Aprovado';
}

function classesCardStatusAdm(status?: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-50 border-2 border-emerald-600';
  if (status === 'rejeitado') return 'bg-red-50 border-2 border-red-600';
  return 'bg-amber-50 border-2 border-amber-500';
}

function classesSeloStatusAdm(status?: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-700 text-white';
  if (status === 'rejeitado') return 'bg-red-600 text-white';
  return 'bg-amber-400 text-amber-950';
}

function formatarDataStatusAdm(iso?: string): string {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleDateString('pt-BR');
}

function formatarOrigemCadastroAdm(
  indicadoPor?: string,
  representanteCodigo?: string
): { texto: string; tipo: 'misto' | 'indicacao' | 'representante' | 'direto' } {
  const ind = String(indicadoPor || '').trim().toUpperCase();
  const rep = String(representanteCodigo || '').trim().toUpperCase();
  if (ind && rep) {
    return {
      texto: `Indicado por: ${ind} · Representante: ${rep}`,
      tipo: 'misto',
    };
  }
  if (ind) {
    return { texto: `Indicado por: ${ind}`, tipo: 'indicacao' };
  }
  if (rep) {
    return { texto: `Representante: ${rep}`, tipo: 'representante' };
  }
  return { texto: 'Entrou direto, sem código', tipo: 'direto' };
}

function classeBadgeOrigemAdm(
  tipo: 'misto' | 'indicacao' | 'representante' | 'direto'
): string {
  if (tipo === 'representante' || tipo === 'misto') {
    return 'bg-amber-50 border border-amber-300 text-amber-950';
  }
  if (tipo === 'indicacao') {
    return 'bg-emerald-50 border border-emerald-300 text-emerald-950';
  }
  return 'bg-slate-100 border border-slate-300 text-slate-700';
}

interface ItemPlanoEAcessoAdm {
  chave: string;
  origem: 'pedido' | 'comercio';
  pedidoId?: string;
  comercioId?: string;
  nomeComercio: string;
  planoNome: string;
  planoTipo: 'ouro' | 'rubi';
  detalhePagamento: string;
  whatsapp: string;
  criadoEm: string;
  ativadoEm?: string;
  vencimentoEm?: string;
  status: 'ativo' | 'pendente' | 'cancelado';
  temLogin: boolean;
  loginCriado?: string;
  codigoIndicacao?: string;
  indicadoPor?: string;
  representanteCodigo?: string;
}

function sugerirLoginComercio(nome: string): string {
  const base = (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return base.length >= 3 ? base : `${base || 'comercio'}123`;
}

function gerarSenhaTemporaria(tamanho = 10): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(tamanho);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < tamanho; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

function ehTextoRubi(valor?: string | null): boolean {
  return String(valor || '').toLowerCase().includes('rubi');
}

function normalizarDigits(valor?: string | null): string {
  return String(valor || '').replace(/\D/g, '');
}

type FiltroUsuariosTabela =
  | 'todos'
  | 'monetizador'
  | 'comercio'
  | 'representante'
  | 'especialista'
  | 'pendentes'
  | 'aprovados'
  | 'recusados';

type TipoPessoaUnificada = 'Comércio' | 'Monetizador' | 'Representante' | 'Especialista';

function ehMonetizadorSombraDeRepresentante(
  m: MonetizadorPerfil,
  rep?: RepresentanteAdmItem
): boolean {
  if (typeof m.ehSombraRepresentante === 'boolean') {
    return m.ehSombraRepresentante;
  }
  if (!rep) return false;
  const cod = (m.codigoIndicacao || '').toUpperCase();
  const marcadoRep = cod.startsWith('REPUSR-') || cod.startsWith('IND-REP');
  if (marcadoRep) return true;
  if ((m.statusAprovacao || 'aprovado') !== (rep.statusAprovacao || 'pendente')) {
    return false;
  }
  const semAtividadeMonetizador =
    (m.saldo || 0) <= 0 &&
    (m.saldoPendente || 0) <= 0 &&
    (m.pontosMes || 0) <= 0 &&
    (m.indicadosCount || 0) <= 0 &&
    !(m.missoesConcluidasHoje && m.missoesConcluidasHoje.length > 0) &&
    !m.indicadoPor &&
    !m.indicacaoBonificada;
  const tMon = Date.parse(m.criadoEm) || 0;
  const tRep = Date.parse(rep.criadoEm) || 0;
  const criadosJuntos = tMon > 0 && tRep > 0 && Math.abs(tMon - tRep) <= 5 * 60 * 1000;
  return semAtividadeMonetizador && criadosJuntos;
}

function encontrarRepresentanteDoMonetizador(
  m: MonetizadorPerfil,
  reps: RepresentanteAdmItem[]
): RepresentanteAdmItem | undefined {
  const loginM = (m.login || '').trim().toLowerCase();
  const emailM = (m.email || '').trim().toLowerCase();
  const whatsM = normalizarDigits(m.whatsapp);
  const nomeM = (m.nome || '').trim().toLowerCase();
  return reps.find(
    (r) =>
      (r.usuarioId && r.usuarioId === m.id) ||
      (loginM && r.login && r.login.trim().toLowerCase() === loginM) ||
      (emailM && r.email && r.email.trim().toLowerCase() === emailM) ||
      (loginM && r.email && r.email.trim().toLowerCase() === loginM) ||
      (whatsM.length >= 8 &&
        normalizarDigits(r.whatsapp) === whatsM &&
        nomeM.length >= 2 &&
        (r.nome || '').trim().toLowerCase() === nomeM)
  );
}

function numeroSeguroAdm(valor: unknown): number {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;
  if (typeof valor === 'string') {
    const limpo = valor.replace(/[^\d,.-]/g, '').trim();
    if (!limpo) return 0;
    const norm =
      limpo.includes(',') && limpo.includes('.')
        ? limpo.replace(/\./g, '').replace(',', '.')
        : limpo.replace(',', '.');
    const n = Number(norm);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function dataSeguraBrAdm(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('pt-BR');
}

function ehComercioTesteFicticioAdm(nome?: string | null): boolean {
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
}

interface TabErrorBoundaryAdmProps {
  tituloErro: string;
  onTentarDeNovo: () => void;
  onVoltar: () => void;
  children: React.ReactNode;
}

interface TabErrorBoundaryAdmState {
  temErro: boolean;
}

class TabErrorBoundaryAdm extends React.Component<
  TabErrorBoundaryAdmProps,
  TabErrorBoundaryAdmState
> {
  constructor(props: TabErrorBoundaryAdmProps) {
    super(props);
    this.state = { temErro: false };
  }

  static getDerivedStateFromError(): TabErrorBoundaryAdmState {
    return { temErro: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[SecaoAdm] Erro capturado na aba ADM:', error);
  }

  render() {
    if (this.state.temErro) {
      return (
        <div className="bg-white border-2 border-red-200 rounded-2xl p-6 text-center space-y-3 shadow-sm">
          <p className="text-base font-black text-red-900">{this.props.tituloErro}</p>
          <p className="text-sm font-medium text-slate-600">
            Não foi possível exibir esta seção com os dados atuais. Você pode tentar novamente ou voltar.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                this.setState({ temErro: false });
                this.props.onTentarDeNovo();
              }}
              className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black cursor-pointer"
            >
              Tentar de novo
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ temErro: false });
                this.props.onVoltar();
              }}
              className="min-h-[42px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer"
            >
              Voltar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const SecaoAdm: React.FC<SecaoAdmProps> = ({
  tokenAdm,
  onTokenChange,
  onVoltar,
  onSairAdm,
  onPortalAtualizado,
  onCadastrosZerados,
  abaInicial,
}) => {
  const [codigo, setCodigo] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erroLogin, setErroLogin] = useState('');

  const [abaAtiva, setAbaAtiva] = useState<AbaAdm>(abaInicial?.aba || 'visitas');
  const handleTokenAdmInvalido = useCallback(() => {
    onTokenChange('');
  }, [onTokenChange]);
  useEffect(() => {
    if (abaInicial?.aba && abaInicial.nonce > 0) {
      setAbaAtiva(abaInicial.aba);
    }
  }, [abaInicial]);
  const [resumo, setResumo] = useState<ResumoAdm | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [mensagemAcao, setMensagemAcao] = useState('');
  const [erroAcao, setErroAcao] = useState('');
  const [buscaUsuario, setBuscaUsuario] = useState('');
  const [filtroUsuariosTabela, setFiltroUsuariosTabela] = useState<FiltroUsuariosTabela>('todos');
  const [filtroAprovacao, setFiltroAprovacao] = useState<'pendentes' | 'todos'>('pendentes');
  const [processandoStatusKey, setProcessandoStatusKey] = useState<string | null>(null);
  const [datasAprovacaoLocal, setDatasAprovacaoLocal] = useState<Record<string, string>>({});
  const [confirmacaoExcluirCadastro, setConfirmacaoExcluirCadastro] = useState<{
    tipo: 'representante' | 'comercio' | 'monetizador' | 'servico' | 'especialista';
    rotuloPapel?: string;
    totalPapeisPessoa?: number;
    id: string;
    nome: string;
    codigo?: string;
    login?: string;
  } | null>(null);
  const [excluindoCadastro, setExcluindoCadastro] = useState(false);
  const [processandoPedidoId, setProcessandoPedidoId] = useState<string | null>(null);
  const [mensagemPedidoPlano, setMensagemPedidoPlano] = useState('');
  const [erroPedidoPlano, setErroPedidoPlano] = useState('');
  const [confirmacaoPedidoPlano, setConfirmacaoPedidoPlano] = useState<{
    tipo: 'excluir' | 'cancelar_ativo';
    item: ItemPlanoEAcessoAdm;
  } | null>(null);

  const [modalAcessoAlvo, setModalAcessoAlvo] = useState<ItemPlanoEAcessoAdm | null>(null);
  const [acessoLogin, setAcessoLogin] = useState('');
  const [acessoSenha, setAcessoSenha] = useState('');
  const [salvandoAcesso, setSalvandoAcesso] = useState(false);
  const [erroModalAcesso, setErroModalAcesso] = useState('');
  const [credenciaisSalvas, setCredenciaisSalvas] = useState<{
    login: string;
    senha: string;
    nomeComercio: string;
    planoNome: string;
  } | null>(null);
  const [copiadoCredenciais, setCopiadoCredenciais] = useState(false);

  const [pagamentoAlvoId, setPagamentoAlvoId] = useState<string>('');
  const [pagamentoValor, setPagamentoValor] = useState<string>('');
  const [pagamentoObs, setPagamentoObs] = useState<string>('');
  const [pagamentoModo, setPagamentoModo] = useState<'pagamento' | 'bonus'>('pagamento');

  const [planosEdit, setPlanosEdit] = useState<PlanoConfigItem[]>([]);
  const [servicoEditandoMidia, setServicoEditandoMidia] = useState<ServicoAutonomo | null>(null);
  const [editMidiaFotoProfissional, setEditMidiaFotoProfissional] = useState<string>('');
  const [editMidiaFotos, setEditMidiaFotos] = useState<string[]>([]);
  const [editMidiaVideoUrl, setEditMidiaVideoUrl] = useState<string>('');
  const [editMidiaVideoDuracao, setEditMidiaVideoDuracao] = useState<number | undefined>(undefined);
  const [editMidiaRemoverVideo, setEditMidiaRemoverVideo] = useState<boolean>(false);
  const [salvandoMidiaServico, setSalvandoMidiaServico] = useState<boolean>(false);
  const [erroMidiaServico, setErroMidiaServico] = useState<string>('');
  const [servicoRedefinirSenha, setServicoRedefinirSenha] = useState<ServicoAutonomo | null>(null);
  const [novaSenhaServico, setNovaSenhaServico] = useState<string>('');
  const [salvandoSenhaServico, setSalvandoSenhaServico] = useState<boolean>(false);
  const [erroSenhaServico, setErroSenhaServico] = useState<string>('');

  const salvarRedefinirSenhaServico = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servicoRedefinirSenha || !tokenAdm) return;
    setErroSenhaServico('');
    if (novaSenhaServico.length < 6) {
      setErroSenhaServico('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setSalvandoSenhaServico(true);
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(
        `/api/adm/servicos/${encodeURIComponent(servicoRedefinirSenha.id)}/redefinir-senha`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenAdm}`,
          },
          body: JSON.stringify({ novaSenha: novaSenhaServico }),
        }
      );
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
      };
      if (!resp.ok) {
        setErroSenhaServico(payload.erro || 'Não foi possível redefinir a senha.');
        return;
      }
      setResumo(payload);
      setMensagemAcao(
        `Senha de acesso de ${servicoRedefinirSenha.nome} redefinida com sucesso.`
      );
      setServicoRedefinirSenha(null);
      setNovaSenhaServico('');
    } catch {
      setErroSenhaServico('Falha de conexão ao redefinir a senha.');
    } finally {
      setSalvandoSenhaServico(false);
    }
  };

  const abrirEditorMidiaServico = (srv: ServicoAutonomo) => {
    setServicoEditandoMidia(srv);
    setEditMidiaFotoProfissional(srv.fotoProfissional || '');
    setEditMidiaFotos(normalizarFotosServicoCliente(srv));
    setEditMidiaVideoUrl(srv.videoUrl || '');
    setEditMidiaVideoDuracao(srv.videoDuracaoSeg);
    setEditMidiaRemoverVideo(false);
    setErroMidiaServico('');
  };

  const salvarMidiaServicoAdm = async () => {
    if (!servicoEditandoMidia || !tokenAdm) return;
    setSalvandoMidiaServico(true);
    setErroMidiaServico('');
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(
        `/api/adm/servicos/${encodeURIComponent(servicoEditandoMidia.id)}/midia`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenAdm}`,
          },
          body: JSON.stringify({
            fotoProfissional: editMidiaFotoProfissional,
            fotos: editMidiaFotos,
            foto: editMidiaFotos[0] || '',
            videoUrl: editMidiaRemoverVideo ? '' : editMidiaVideoUrl,
            videoDuracaoSeg: editMidiaRemoverVideo ? null : editMidiaVideoDuracao ?? null,
            removerVideo: editMidiaRemoverVideo,
          }),
        }
      );
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
      };
      if (!resp.ok) {
        setErroMidiaServico(
          payload.erro || 'Não foi possível salvar fotos e vídeo deste serviço.'
        );
        return;
      }
      setResumo(payload);
      setMensagemAcao(
        `Fotos e vídeo de ${servicoEditandoMidia.nome} atualizados na hora.`
      );
      setServicoEditandoMidia(null);
      onPortalAtualizado();
    } catch {
      setErroMidiaServico('Falha de conexão ao salvar fotos e vídeo. Tente novamente.');
    } finally {
      setSalvandoMidiaServico(false);
    }
  };
  const [sorteioPremio, setSorteioPremio] = useState('');
  const [sorteioHorario, setSorteioHorario] = useState('');
  const [receitaFundoMes, setReceitaFundoMes] = useState<string>('');
  const [percentualFundoMes, setPercentualFundoMes] = useState<string>('30');
  const [confirmandoFechamentoMes, setConfirmandoFechamentoMes] = useState(false);
  const [repDetalheId, setRepDetalheId] = useState<string | null>(null);
  const [copiadoPixId, setCopiadoPixId] = useState<string | null>(null);
  const [pixCopiaErroId, setPixCopiaErroId] = useState<string | null>(null);
  const [confirmacaoPagamentoComissao, setConfirmacaoPagamentoComissao] = useState<
    | {
        modo: 'uma';
        comissaoId: string;
        comercioNome: string;
        valor: number;
      }
    | {
        modo: 'tudo';
        repId: string;
        repNome: string;
        valorTotal: number;
        quantidade: number;
      }
    | null
  >(null);
  const [processandoComissaoAdm, setProcessandoComissaoAdm] = useState(false);

  const [modalZerarAberto, setModalZerarAberto] = useState(false);
  const [textoConfirmacaoZerar, setTextoConfirmacaoZerar] = useState('');
  const [zerandoCadastros, setZerandoCadastros] = useState(false);
  const [erroZerarCadastros, setErroZerarCadastros] = useState('');
  const [falhasZerarCadastros, setFalhasZerarCadastros] = useState<
    Array<{ tabela: string; erro: string }>
  >([]);
  const [sobraramZerarCadastros, setSobraramZerarCadastros] = useState<
    Array<{ tabela: string; id: string; nome: string; detalhe?: string; motivo: string }>
  >([]);
  const [resultadoZerarCadastros, setResultadoZerarCadastros] = useState<{
    mensagem: string;
    apagados: Record<string, number>;
    realizadoEm: string;
  } | null>(null);

  const sincronizarCamposConfig = useCallback((dados: ResumoAdm) => {
    setPlanosEdit(dados.planosConfig || []);
    setSorteioPremio(dados.sorteioRelampago?.premio || '');
    setSorteioHorario(dados.sorteioRelampago?.horario || '21h00');
    setReceitaFundoMes(
      dados.fundoMonetizacao && dados.fundoMonetizacao.receitaPlanosMes > 0
        ? String(dados.fundoMonetizacao.receitaPlanosMes)
        : ''
    );
    setPercentualFundoMes(
      String(
        dados.fundoMonetizacao && typeof dados.fundoMonetizacao.percentualFundo === 'number'
          ? dados.fundoMonetizacao.percentualFundo
          : 30
      )
    );
  }, []);

  const carregarResumo = useCallback(
    async (tokenAtual: string) => {
      if (!tokenAtual) return;
      setCarregando(true);
      setErroAcao('');
      try {
        const resp = await fetch('/api/adm/resumo', {
          headers: { Authorization: `Bearer ${tokenAtual}` },
        });
        if (resp.status === 401) {
          onTokenChange('');
          return;
        }
        if (!resp.ok) {
          throw new Error('Não foi possível carregar os dados do painel.');
        }
        const payload = (await resp.json()) as ResumoAdm;
        setResumo(payload);
        sincronizarCamposConfig(payload);
      } catch (err) {
        setErroAcao(err instanceof Error ? err.message : 'Erro ao carregar Painel ADM.');
      } finally {
        setCarregando(false);
      }
    },
    [onTokenChange, sincronizarCamposConfig]
  );

  useEffect(() => {
    if (tokenAdm) {
      carregarResumo(tokenAdm);
    }
  }, [tokenAdm, carregarResumo]);

  const enviarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) {
      setErroLogin('Código incorreto');
      return;
    }
    setEntrando(true);
    setErroLogin('');
    try {
      const resp = await fetch('/api/adm/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: codigo.trim() }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { token?: string; erro?: string };
      if (!resp.ok || !payload.token) {
        setErroLogin('Código incorreto');
        return;
      }
      setCodigo('');
      onTokenChange(payload.token);
    } catch {
      setErroLogin('Código incorreto');
    } finally {
      setEntrando(false);
    }
  };

  const executarPostAdm = async (
    url: string,
    corpo: Record<string, unknown>,
    sucessoMsg: string,
    atualizarPortal = false
  ) => {
    if (!tokenAdm) return;
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify(corpo),
      });
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
        resumo?: ResumoAdm;
        estornoRealizado?: boolean;
        estornoErro?: string;
      };
      if (!resp.ok) {
        setErroAcao(payload.erro || 'Não foi possível concluir a operação.');
        return;
      }
      const proxResumo = payload.resumo && !Array.isArray(payload.comercios) ? payload.resumo : payload;
      setResumo(proxResumo);
      sincronizarCamposConfig(proxResumo);
      if (payload.estornoRealizado) {
        setMensagemAcao(`${sucessoMsg} Estorno na Asaas realizado com sucesso.`);
      } else if (payload.estornoErro) {
        setMensagemAcao(sucessoMsg);
        setErroAcao(`Aviso do estorno Asaas: ${payload.estornoErro}`);
      } else {
        setMensagemAcao(sucessoMsg);
      }
      if (atualizarPortal) {
        onPortalAtualizado();
      }
    } catch {
      setErroAcao('Falha de conexão ao salvar alteração.');
    }
  };

  const executarDeleteAdm = async (
    url: string,
    sucessoMsg: string,
    atualizarPortal = false
  ) => {
    if (!tokenAdm) return;
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${tokenAdm}`,
        },
      });
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
        resumo?: ResumoAdm;
      };
      if (!resp.ok) {
        setErroAcao(payload.erro || 'Não foi possível concluir a exclusão.');
        return;
      }
      const proxResumo = payload.resumo && !Array.isArray(payload.comercios) ? payload.resumo : payload;
      setResumo(proxResumo);
      sincronizarCamposConfig(proxResumo);
      setMensagemAcao(sucessoMsg);
      if (atualizarPortal) {
        onPortalAtualizado();
      }
    } catch {
      setErroAcao('Falha de conexão ao excluir item.');
    }
  };

  const atualizarStatusEspecialista = async (
    id: string,
    acao: 'aprovar' | 'recusar'
  ) => {
    if (!tokenAdm) return;
    const chave = `especialista-${id}`;
    setProcessandoStatusKey(chave);
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(
        `/api/adm/especialistas/${encodeURIComponent(id)}/${acao}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenAdm}`,
          },
        }
      );
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & { erro?: string };
      if (!resp.ok) {
        setErroAcao(payload.erro || 'Não foi possível atualizar o status do especialista.');
        return;
      }
      setResumo(payload);
      setMensagemAcao(
        acao === 'aprovar'
          ? 'Pagamento aprovado! Perfil de especialista liberado no portal.'
          : 'Cadastro de especialista marcado como recusado.'
      );
      onPortalAtualizado();
    } catch {
      setErroAcao('Falha de conexão ao atualizar especialista.');
    } finally {
      setProcessandoStatusKey(null);
    }
  };

  const executarAtualizacaoStatus = async (params: {
    chave: string;
    url: string;
    corpo: Record<string, unknown>;
    statusNovo: 'aprovado' | 'rejeitado' | 'pendente';
  }) => {
    if (!tokenAdm || processandoStatusKey) return;
    setProcessandoStatusKey(params.chave);
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(params.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify(params.corpo),
      });
      if (resp.status === 401) {
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & { erro?: string };
      if (!resp.ok) {
        setErroAcao(payload.erro || 'Não foi possível atualizar o status no Supabase.');
        return;
      }
      if (params.statusNovo === 'aprovado') {
        setDatasAprovacaoLocal((prev) => ({
          ...prev,
          [params.chave]: new Date().toISOString(),
        }));
      } else {
        setDatasAprovacaoLocal((prev) => {
          if (!(params.chave in prev)) return prev;
          const copia = { ...prev };
          delete copia[params.chave];
          return copia;
        });
      }
      if (payload && typeof payload === 'object') {
        setResumo((prev) => {
          const base = payload;
          if (params.chave.startsWith('servico-') && Array.isArray(base.servicos)) {
            const srvId = params.chave.slice('servico-'.length);
            return {
              ...base,
              servicos: base.servicos.map((s) =>
                s.id === srvId ? { ...s, statusAprovacao: params.statusNovo } : s
              ),
            };
          }
          return base || prev;
        });
      }
      sincronizarCamposConfig(payload);
      setMensagemAcao(
        params.statusNovo === 'aprovado'
          ? 'Cadastro aprovado'
          : params.statusNovo === 'rejeitado'
            ? 'Cadastro recusado'
            : 'Aprovação desfeita (status Pendente)'
      );
      onPortalAtualizado();
    } catch {
      setErroAcao('Falha de conexão ao atualizar status no Supabase.');
    } finally {
      setProcessandoStatusKey(null);
    }
  };

  const executarExclusaoCadastro = async () => {
    if (!tokenAdm || !confirmacaoExcluirCadastro || excluindoCadastro) return;
    const alvo = confirmacaoExcluirCadastro;
    setExcluindoCadastro(true);
    setMensagemAcao('');
    setErroAcao('');
    try {
      const params = new URLSearchParams();
      if (alvo.codigo) params.set('codigo', alvo.codigo);
      if (alvo.login) params.set('login', alvo.login);
      const qs = params.toString();
      const url = `/api/adm/cadastros/${alvo.tipo}/${encodeURIComponent(alvo.id)}${qs ? `?${qs}` : ''}`;
      const resp = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${tokenAdm}`,
        },
      });
      if (resp.status === 401) {
        onTokenChange('');
        setConfirmacaoExcluirCadastro(null);
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & { erro?: string };
      if (!resp.ok) {
        setErroAcao(payload.erro || 'Não foi possível excluir o cadastro no Supabase.');
        setConfirmacaoExcluirCadastro(null);
        return;
      }
      setResumo(payload);
      sincronizarCamposConfig(payload);
      setConfirmacaoExcluirCadastro(null);
      setMensagemAcao(
        alvo.rotuloPapel && (alvo.totalPapeisPessoa || 1) > 1
          ? `Papel ${alvo.rotuloPapel} de ${alvo.nome} excluído. Os demais papéis foram mantidos.`
          : `Cadastro de ${alvo.nome} excluído.`
      );
      onPortalAtualizado();
    } catch {
      setErroAcao('Falha de conexão ao excluir o cadastro no Supabase.');
      setConfirmacaoExcluirCadastro(null);
    } finally {
      setExcluindoCadastro(false);
    }
  };

  const atualizarStatusPedidoPlano = async (
    pedidoId: string,
    novoStatus: 'ativo' | 'cancelado'
  ) => {
    if (!tokenAdm || processandoPedidoId) return;
    setProcessandoPedidoId(pedidoId);
    setMensagemPedidoPlano('');
    setErroPedidoPlano('');
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(`/api/adm/pedidos-planos/${pedidoId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({ status: novoStatus }),
      });
      if (resp.status === 401) {
        setErroLogin('Sessão ADM expirada. Digite o código ADM novamente.');
        onTokenChange('');
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & { erro?: string };
      if (!resp.ok) {
        const msgErro =
          payload.erro || 'Não foi possível atualizar o pedido de plano no Supabase.';
        setErroPedidoPlano(msgErro);
        setErroAcao(msgErro);
        return;
      }
      setResumo(payload);
      sincronizarCamposConfig(payload);
      const msgOk =
        novoStatus === 'ativo'
          ? 'Pagamento confirmado e plano ativado'
          : 'Pedido cancelado';
      setMensagemPedidoPlano(msgOk);
      setMensagemAcao(msgOk);
      onPortalAtualizado();
    } catch {
      const msgFalha = 'Falha de conexão ao atualizar o pedido no Supabase.';
      setErroPedidoPlano(msgFalha);
      setErroAcao(msgFalha);
    } finally {
      setProcessandoPedidoId(null);
    }
  };

  const excluirPedidoPendente = async (item: ItemPlanoEAcessoAdm) => {
    if (!tokenAdm || !item.pedidoId || processandoPedidoId) return;
    setProcessandoPedidoId(item.pedidoId);
    setMensagemPedidoPlano('');
    setErroPedidoPlano('');
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch(
        `/api/adm/pedidos-planos/${encodeURIComponent(item.pedidoId)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${tokenAdm}`,
          },
        }
      );
      if (resp.status === 401) {
        setErroLogin('Sessão ADM expirada. Digite o código ADM novamente.');
        onTokenChange('');
        setConfirmacaoPedidoPlano(null);
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
      };
      if (!resp.ok) {
        const msgErro =
          payload.erro || 'Não foi possível excluir o pedido pendente no Supabase.';
        setErroPedidoPlano(msgErro);
        setErroAcao(msgErro);
        setConfirmacaoPedidoPlano(null);
        return;
      }
      setResumo(payload);
      sincronizarCamposConfig(payload);
      setConfirmacaoPedidoPlano(null);
      const msgOk = `Pedido pendente de ${item.nomeComercio} excluído do Supabase.`;
      setMensagemPedidoPlano(msgOk);
      setMensagemAcao(msgOk);
      onPortalAtualizado();
    } catch {
      const msgFalha = 'Falha de conexão ao excluir o pedido no Supabase.';
      setErroPedidoPlano(msgFalha);
      setErroAcao(msgFalha);
      setConfirmacaoPedidoPlano(null);
    } finally {
      setProcessandoPedidoId(null);
    }
  };

  const cancelarPlanoAtivo = async (item: ItemPlanoEAcessoAdm) => {
    if (!tokenAdm || processandoPedidoId) return;
    const chaveProc = item.pedidoId || item.comercioId || item.chave;
    setProcessandoPedidoId(chaveProc);
    setMensagemPedidoPlano('');
    setErroPedidoPlano('');
    setMensagemAcao('');
    setErroAcao('');
    try {
      const resp = await fetch('/api/adm/pedidos-planos/cancelar-plano', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({
          pedidoId: item.pedidoId,
          comercioId: item.comercioId,
        }),
      });
      if (resp.status === 401) {
        setErroLogin('Sessão ADM expirada. Digite o código ADM novamente.');
        onTokenChange('');
        setConfirmacaoPedidoPlano(null);
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
        erro?: string;
      };
      if (!resp.ok) {
        const msgErro =
          payload.erro || 'Não foi possível cancelar o plano ativo no Supabase.';
        setErroPedidoPlano(msgErro);
        setErroAcao(msgErro);
        setConfirmacaoPedidoPlano(null);
        return;
      }
      setResumo(payload);
      sincronizarCamposConfig(payload);
      setConfirmacaoPedidoPlano(null);
      const msgOk = `Plano de ${item.nomeComercio} cancelado. Comércio voltou para sem plano, sem apagar publicações.`;
      setMensagemPedidoPlano(msgOk);
      setMensagemAcao(msgOk);
      onPortalAtualizado();
    } catch {
      const msgFalha = 'Falha de conexão ao cancelar o plano no Supabase.';
      setErroPedidoPlano(msgFalha);
      setErroAcao(msgFalha);
      setConfirmacaoPedidoPlano(null);
    } finally {
      setProcessandoPedidoId(null);
    }
  };

  const executarZerarCadastros = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenAdm || zerandoCadastros) return;
    const digitado = textoConfirmacaoZerar.trim();
    if (digitado !== 'ZERAR') {
      setErroZerarCadastros('Digite exatamente ZERAR (em letras maiúsculas) para confirmar.');
      return;
    }

    setZerandoCadastros(true);
    setErroZerarCadastros('');
    setFalhasZerarCadastros([]);
    setSobraramZerarCadastros([]);
    setResultadoZerarCadastros(null);
    setMensagemAcao('');
    setErroAcao('');

    try {
      const resp = await fetch('/api/adm/zerar-cadastros', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({ confirmacao: digitado }),
      });

      if (resp.status === 401) {
        setModalZerarAberto(false);
        setTextoConfirmacaoZerar('');
        setErroLogin('Sessão ADM expirada. Digite o código ADM novamente.');
        onTokenChange('');
        return;
      }

      const payload = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        mensagem?: string;
        apagados?: Record<string, number>;
        resumo?: ResumoAdm;
        erro?: string;
        falhas?: Array<{ tabela?: string; erro?: string }>;
        sobraram?: Array<{
          tabela?: string;
          id?: string;
          nome?: string;
          detalhe?: string;
          motivo?: string;
        }>;
      };

      if (payload.resumo) {
        setResumo(payload.resumo);
        sincronizarCamposConfig(payload.resumo);
      }

      if (!resp.ok || !payload.ok) {
        const falhasLimpa = Array.isArray(payload.falhas)
          ? payload.falhas.map((f) => ({
              tabela: String(f?.tabela || 'tabela'),
              erro: String(f?.erro || 'Erro desconhecido'),
            }))
          : [];
        const sobraramLimpa = Array.isArray(payload.sobraram)
          ? payload.sobraram.map((s) => ({
              tabela: String(s?.tabela || 'tabela'),
              id: String(s?.id || ''),
              nome: String(s?.nome || 'Registro'),
              detalhe: s?.detalhe ? String(s.detalhe) : undefined,
              motivo: String(s?.motivo || 'Ainda permanece cadastrado após tentativa de limpeza.'),
            }))
          : [];
        const msgErro =
          payload.erro || 'Não foi possível zerar os cadastros no Supabase. Nada foi confirmado.';
        setErroZerarCadastros(msgErro);
        setFalhasZerarCadastros(falhasLimpa);
        setSobraramZerarCadastros(sobraramLimpa);
        setErroAcao(msgErro);
        setModalZerarAberto(false);
        setTextoConfirmacaoZerar('');
        return;
      }

      if (!payload.resumo) {
        void carregarResumo(tokenAdm);
      }

      setDatasAprovacaoLocal({});
      setRepDetalheId(null);
      setFiltroUsuariosTabela('todos');
      setBuscaUsuario('');
      setConfirmacaoExcluirCadastro(null);
      setConfirmacaoPagamentoComissao(null);
      setConfirmacaoPedidoPlano(null);

      try {
        localStorage.removeItem('portal_indaiatuba_rep_token_v1');
        localStorage.removeItem('portal_indaiatuba_monetizador_v1');
        localStorage.removeItem('portal_indaiatuba_dados_v1');
        localStorage.removeItem('portal_indaiatuba_cupom_hoje_v1');
        localStorage.removeItem('portal_indaiatuba_sorteio_hoje_v1');
      } catch {
        // ignora erro de armazenamento local
      }

      onCadastrosZerados?.();
      onPortalAtualizado();

      const msgSucesso =
        payload.mensagem ||
        'Todos os cadastros, pedidos, comissões, pontos e publicações foram zerados e conferidos.';
      setResultadoZerarCadastros({
        mensagem: msgSucesso,
        apagados: payload.apagados && typeof payload.apagados === 'object' ? payload.apagados : {},
        realizadoEm: new Date().toLocaleString('pt-BR'),
      });
      setMensagemAcao(msgSucesso);
      setModalZerarAberto(false);
      setTextoConfirmacaoZerar('');
    } catch (err) {
      const msgConexao =
        err instanceof Error
          ? `Falha de conexão ao zerar cadastros: ${err.message}`
          : 'Falha de conexão ao zerar cadastros no Supabase.';
      setErroZerarCadastros(msgConexao);
      setFalhasZerarCadastros([{ tabela: 'conexao', erro: msgConexao }]);
      setSobraramZerarCadastros([]);
      setErroAcao(msgConexao);
      setModalZerarAberto(false);
      setTextoConfirmacaoZerar('');
    } finally {
      setZerandoCadastros(false);
    }
  };

  const abrirModalAcesso = (item: ItemPlanoEAcessoAdm) => {
    setModalAcessoAlvo(item);
    setAcessoLogin(
      item.temLogin && item.loginCriado && !item.loginCriado.includes('@')
        ? item.loginCriado
        : sugerirLoginComercio(item.nomeComercio)
    );
    setAcessoSenha(gerarSenhaTemporaria());
    setErroModalAcesso('');
    setCredenciaisSalvas(null);
    setCopiadoCredenciais(false);
  };

  const fecharModalAcesso = () => {
    setModalAcessoAlvo(null);
    setErroModalAcesso('');
    setCredenciaisSalvas(null);
    setCopiadoCredenciais(false);
  };

  const salvarAcessoComercio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenAdm || !modalAcessoAlvo || salvandoAcesso) return;
    setSalvandoAcesso(true);
    setErroModalAcesso('');
    setMensagemPedidoPlano('');
    setErroPedidoPlano('');
    try {
      const resp = await fetch('/api/adm/comercios/criar-acesso', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({
          pedidoPlanoId: modalAcessoAlvo.pedidoId || undefined,
          comercioId: modalAcessoAlvo.comercioId || undefined,
          nomeComercio: modalAcessoAlvo.nomeComercio,
          whatsapp: modalAcessoAlvo.whatsapp,
          planoTipo: modalAcessoAlvo.planoTipo,
          login: acessoLogin.trim().toLowerCase(),
          senhaTemporaria: acessoSenha.trim(),
        }),
      });
      if (resp.status === 401) {
        setErroLogin('Sessão ADM expirada. Digite o código ADM novamente.');
        onTokenChange('');
        fecharModalAcesso();
        return;
      }
      const payload = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        login?: string;
        erro?: string;
        resumo?: ResumoAdm;
      };
      if (!resp.ok || !payload.ok) {
        setErroModalAcesso(
          payload.erro || 'Não foi possível salvar o acesso do comércio no Supabase.'
        );
        return;
      }
      if (payload.resumo) {
        setResumo(payload.resumo);
        sincronizarCamposConfig(payload.resumo);
      }
      const loginFinal = payload.login || acessoLogin.trim().toLowerCase();
      setCredenciaisSalvas({
        login: loginFinal,
        senha: acessoSenha.trim(),
        nomeComercio: modalAcessoAlvo.nomeComercio,
        planoNome: modalAcessoAlvo.planoNome,
      });
      setMensagemPedidoPlano(
        `Acesso salvo para ${modalAcessoAlvo.nomeComercio} (login: ${loginFinal}).`
      );
      onPortalAtualizado();
    } catch {
      setErroModalAcesso('Falha de conexão ao salvar o acesso no Supabase.');
    } finally {
      setSalvandoAcesso(false);
    }
  };

  const copiarCredenciais = async () => {
    if (!credenciaisSalvas) return;
    const texto = `Acesso ${credenciaisSalvas.nomeComercio} (${credenciaisSalvas.planoNome})\nLogin: ${credenciaisSalvas.login}\nSenha: ${credenciaisSalvas.senha}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoCredenciais(true);
      setTimeout(() => setCopiadoCredenciais(false), 2500);
    } catch {
      setErroModalAcesso('Não foi possível copiar automaticamente. Selecione e copie manualmente.');
    }
  };

  const itensPlanosEAcessos = useMemo<ItemPlanoEAcessoAdm[]>(() => {
    if (!resumo) return [];
    const itens: ItemPlanoEAcessoAdm[] = [];
    const comercios = Array.isArray(resumo.comercios) ? resumo.comercios : [];
    const pedidos = Array.isArray(resumo.pedidosPlanos) ? resumo.pedidosPlanos : [];

    for (const ped of pedidos) {
      const ehRubi = ehTextoRubi(ped.planoTipo) || ehTextoRubi(ped.plano);
      const planoTipo: 'ouro' | 'rubi' = ehRubi ? 'rubi' : 'ouro';
      const statusNorm: 'ativo' | 'pendente' | 'cancelado' =
        ped.status === 'ativo' || ped.status === 'pago'
          ? 'ativo'
          : ped.status === 'recusado' || ped.status === 'cancelado'
            ? 'cancelado'
            : 'pendente';

      const dig = normalizarDigits(ped.whatsapp);
      const nomeL = (ped.nomeComercio || '').trim().toLowerCase();
      const comMatch = comercios.find(
        (c) =>
          (ped.comercioId && c.id === ped.comercioId) ||
          (ped.usuarioId && c.id === ped.usuarioId) ||
          (dig.length >= 8 && normalizarDigits(c.whatsapp) === dig) ||
          (nomeL && c.nome.trim().toLowerCase() === nomeL)
      );

      itens.push({
        chave: `pedido-${ped.id}`,
        origem: 'pedido',
        pedidoId: ped.id,
        comercioId: ped.comercioId || ped.usuarioId || comMatch?.id,
        nomeComercio: ped.nomeComercio,
        planoNome: ped.plano || (planoTipo === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'),
        planoTipo,
        detalhePagamento: `${ped.formaPagamento === 'pix' ? 'Pix' : 'Cartão'} · ${ped.valor}`,
        whatsapp: ped.whatsapp || comMatch?.whatsapp || '-',
        criadoEm: ped.criadoEm,
        ativadoEm: ped.ativadoEm,
        vencimentoEm: ped.vencimentoEm,
        status: statusNorm,
        temLogin: Boolean(ped.temLogin || comMatch?.temLogin),
        loginCriado: ped.loginCriado || comMatch?.loginCriado,
        codigoIndicacao: comMatch?.codigoIndicacao || undefined,
        indicadoPor: ped.indicadoPor || comMatch?.indicadoPor || undefined,
        representanteCodigo: ped.representanteCodigo || comMatch?.representanteCodigo || undefined,
      });
    }

    for (const com of comercios) {
      if (com.planoDestaque !== 'rubi' && com.planoDestaque !== 'ouro') continue;
      const dig = normalizarDigits(com.whatsapp);
      const nomeL = (com.nome || '').trim().toLowerCase();
      const jaTemPedidoMesmoPlano = itens.some(
        (it) =>
          it.planoTipo === com.planoDestaque &&
          ((it.comercioId && it.comercioId === com.id) ||
            (dig.length >= 8 && normalizarDigits(it.whatsapp) === dig) ||
            (nomeL && it.nomeComercio.trim().toLowerCase() === nomeL))
      );
      if (jaTemPedidoMesmoPlano) continue;

      const dtVencFallback = (() => {
        const dt = new Date(com.criadoEm || Date.now());
        if (Number.isNaN(dt.getTime())) return undefined;
        dt.setMonth(dt.getMonth() + (com.planoDestaque === 'rubi' ? 12 : 6));
        return dt.toISOString();
      })();

      itens.push({
        chave: `comercio-${com.id}-${com.planoDestaque}`,
        origem: 'comercio',
        comercioId: com.id,
        nomeComercio: com.nome,
        planoNome: com.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro',
        planoTipo: com.planoDestaque,
        detalhePagamento: 'Plano ativo na tabela de empresas',
        whatsapp: com.whatsapp || '-',
        criadoEm: com.criadoEm,
        ativadoEm: com.criadoEm,
        vencimentoEm: dtVencFallback,
        status: 'ativo',
        temLogin: Boolean(com.temLogin),
        loginCriado: com.loginCriado,
        codigoIndicacao: com.codigoIndicacao || undefined,
        indicadoPor: com.indicadoPor || undefined,
        representanteCodigo: com.representanteCodigo || undefined,
      });
    }

    return itens.sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
  }, [resumo]);

  const saldoTotalMonetizadores = useMemo(
    () => (resumo?.monetizadores || []).reduce((acc, m) => acc + (m.saldo || 0), 0),
    [resumo?.monetizadores]
  );

  const indicacoesLista = useMemo(() => {
    if (!resumo) return [];
    const mapaPorCodigo = new Map<string, { id: string; nome: string; rotuloTipo: string }>();
    const registrar = (codigo?: string, item?: { id: string; nome: string; rotuloTipo: string }) => {
      const limpo = String(codigo || '').trim().toUpperCase();
      if (limpo && item && !mapaPorCodigo.has(limpo)) {
        mapaPorCodigo.set(limpo, item);
      }
    };
    for (const m of resumo.monetizadores || []) {
      registrar(m.codigoIndicacao, { id: m.id, nome: m.nome, rotuloTipo: 'Monetizador' });
    }
    for (const c of resumo.comercios || []) {
      registrar(c.codigoIndicacao, { id: c.id, nome: c.nome, rotuloTipo: 'Comércio' });
    }
    for (const s of resumo.servicos || []) {
      registrar(s.codigoIndicacao, { id: s.id, nome: s.nome, rotuloTipo: 'Serviço' });
    }
    for (const r of resumo.representantes || []) {
      registrar(r.codigoIndicacao, { id: r.id, nome: r.nome, rotuloTipo: 'Representante' });
      registrar(r.codigo, { id: r.id, nome: r.nome, rotuloTipo: 'Representante' });
    }

    const reps = resumo.representantes || [];
    const indicados = [
      ...(resumo.monetizadores || [])
        .filter((m) => Boolean(m.indicadoPor) && !ehMonetizadorSombraDeRepresentante(m, encontrarRepresentanteDoMonetizador(m, reps)))
        .map((m) => ({
          id: `ind-mon-${m.id}`,
          nome: m.nome,
          whatsapp: m.whatsapp || '-',
          rotuloTipo: 'Monetizador',
          codigoIndicacao: m.codigoIndicacao,
          indicadoPor: String(m.indicadoPor || '').trim().toUpperCase(),
          indicacaoBonificada: Boolean(m.indicacaoBonificada),
          ehMonetizador: true,
        })),
      ...(resumo.comercios || [])
        .filter((c) => Boolean(c.indicadoPor))
        .map((c) => ({
          id: `ind-com-${c.id}`,
          nome: c.nome,
          whatsapp: c.whatsapp || '-',
          rotuloTipo: 'Comércio',
          codigoIndicacao: c.codigoIndicacao,
          indicadoPor: String(c.indicadoPor || '').trim().toUpperCase(),
          indicacaoBonificada: false,
          ehMonetizador: false,
        })),
      ...(resumo.servicos || [])
        .filter((s) => Boolean(s.indicadoPor))
        .map((s) => ({
          id: `ind-srv-${s.id}`,
          nome: s.nome,
          whatsapp: s.whatsapp || '-',
          rotuloTipo: 'Serviço',
          codigoIndicacao: s.codigoIndicacao,
          indicadoPor: String(s.indicadoPor || '').trim().toUpperCase(),
          indicacaoBonificada: false,
          ehMonetizador: false,
        })),
      ...reps
        .filter((r) => Boolean(r.indicadoPor))
        .map((r) => ({
          id: `ind-rep-${r.id}`,
          nome: r.nome,
          whatsapp: r.whatsapp || '-',
          rotuloTipo: 'Representante',
          codigoIndicacao: r.codigoIndicacao,
          indicadoPor: String(r.indicadoPor || '').trim().toUpperCase(),
          indicacaoBonificada: false,
          ehMonetizador: false,
        })),
    ];

    return indicados.map((indicado) => ({
      indicado,
      padrinho: indicado.indicadoPor ? mapaPorCodigo.get(indicado.indicadoPor) : undefined,
    }));
  }, [resumo]);

  const usuariosUnificados = useMemo(() => {
    if (!resumo) return [];
    const reps = resumo.representantes || [];
    const comercios = resumo.comercios || [];
    const monetizadores = resumo.monetizadores || [];

    type PessoaAcc = {
      chave: string;
      ids: string[];
      tipos: TipoPessoaUnificada[];
      statuses: Array<'pendente' | 'aprovado' | 'rejeitado'>;
      nome: string;
      whatsapp: string;
      email?: string;
      login?: string;
      codigoRep?: string;
      codigoIndicacao?: string;
      indicadoPor?: string;
      representanteCodigo?: string;
      detalhesContato: string[];
      cidade: string;
      comercioId?: string;
      comercioCategoria?: string;
      aprovadoEm?: string;
      saldo: number | null;
      criadoEm: string;
    };

    const pessoas: PessoaAcc[] = [];

    const buscarPessoa = (crit: {
      id?: string;
      usuarioId?: string;
      login?: string;
      email?: string;
      whatsapp?: string;
    }) => {
      const ids = [crit.id, crit.usuarioId].filter((v): v is string => Boolean(v));
      const loginL = (crit.login || '').trim().toLowerCase();
      const emailL = (crit.email || '').trim().toLowerCase();
      const whatsD = normalizarDigits(crit.whatsapp);

      return pessoas.find((p) => {
        if (ids.some((id) => p.ids.includes(id))) return true;
        if (loginL && p.login && p.login.toLowerCase() === loginL) return true;
        if (emailL && p.email && p.email.toLowerCase() === emailL) return true;
        if (loginL && p.email && p.email.toLowerCase() === loginL) return true;
        if (emailL && p.login && p.login.toLowerCase() === emailL) return true;
        if (
          whatsD.length >= 10 &&
          normalizarDigits(p.whatsapp) === whatsD &&
          (!loginL || !p.login || p.login.toLowerCase() === loginL)
        ) {
          return true;
        }
        return false;
      });
    };

    for (const c of comercios) {
      const st = c.statusAprovacao || 'aprovado';
      const existente = buscarPessoa({ id: c.id, login: c.loginCriado, whatsapp: c.whatsapp });
      if (existente) {
        if (!existente.ids.includes(c.id)) existente.ids.push(c.id);
        if (!existente.tipos.includes('Comércio')) existente.tipos.push('Comércio');
        existente.statuses.push(st);
        if (!existente.comercioId) existente.comercioId = c.id;
        if (!existente.comercioCategoria && c.categoria) existente.comercioCategoria = c.categoria;
        if (!existente.codigoIndicacao && c.codigoIndicacao) existente.codigoIndicacao = c.codigoIndicacao;
        if (!existente.indicadoPor && c.indicadoPor) existente.indicadoPor = c.indicadoPor;
        if (!existente.representanteCodigo && c.representanteCodigo) {
          existente.representanteCodigo = c.representanteCodigo;
        }
        if (c.categoria && !existente.detalhesContato.includes(c.categoria)) {
          existente.detalhesContato.push(c.categoria);
        }
      } else {
        pessoas.push({
          chave: `usr-com-${c.id}`,
          ids: [c.id],
          tipos: ['Comércio'],
          statuses: [st],
          nome: c.nome,
          whatsapp: c.whatsapp || '',
          login: c.loginCriado?.trim() || undefined,
          comercioId: c.id,
          comercioCategoria: c.categoria,
          codigoIndicacao: c.codigoIndicacao,
          indicadoPor: c.indicadoPor,
          representanteCodigo: c.representanteCodigo,
          detalhesContato: [c.whatsapp, c.categoria].filter(Boolean) as string[],
          cidade: c.bairro || 'Indaiatuba',
          saldo: null,
          criadoEm: c.criadoEm,
        });
      }
    }

    for (const r of reps) {
      const st = r.statusAprovacao || 'pendente';
      const existente = buscarPessoa({
        id: r.id,
        usuarioId: r.usuarioId,
        login: r.login,
        email: r.email,
        whatsapp: r.whatsapp,
      });
      if (existente) {
        for (const idCand of [r.id, r.usuarioId]) {
          if (idCand && !existente.ids.includes(idCand)) existente.ids.push(idCand);
        }
        if (!existente.tipos.includes('Representante')) existente.tipos.push('Representante');
        existente.statuses.push(st);
        if (!existente.codigoIndicacao && r.codigoIndicacao) existente.codigoIndicacao = r.codigoIndicacao;
        if (!existente.indicadoPor && r.indicadoPor) existente.indicadoPor = r.indicadoPor;
        if (!existente.representanteCodigo && r.representanteCodigo) {
          existente.representanteCodigo = r.representanteCodigo;
        }
        if (r.codigo && st === 'aprovado') {
          existente.codigoRep = r.codigo;
          if (!existente.detalhesContato.includes(r.codigo)) {
            existente.detalhesContato.push(r.codigo);
          }
        }
        if (r.aprovadoEm) existente.aprovadoEm = r.aprovadoEm;
        if (!existente.email && r.email) existente.email = r.email;
        if (!existente.login && r.login) existente.login = r.login;
      } else {
        pessoas.push({
          chave: `usr-rep-${r.id}`,
          ids: [r.id, r.usuarioId].filter(Boolean) as string[],
          tipos: ['Representante'],
          statuses: [st],
          nome: r.nome,
          whatsapp: r.whatsapp || '',
          email: r.email?.trim() || undefined,
          login: r.login?.trim() || undefined,
          codigoRep: st === 'aprovado' ? r.codigo : undefined,
          codigoIndicacao: r.codigoIndicacao,
          indicadoPor: r.indicadoPor,
          representanteCodigo: r.representanteCodigo,
          detalhesContato: [r.whatsapp, st === 'aprovado' ? r.codigo : '', r.email || r.login].filter(Boolean) as string[],
          cidade: r.regiao || 'Indaiatuba',
          aprovadoEm: r.aprovadoEm,
          saldo: null,
          criadoEm: r.criadoEm,
        });
      }
    }

    for (const m of monetizadores) {
      const st = m.statusAprovacao || 'aprovado';
      const repMatch = encontrarRepresentanteDoMonetizador(m, reps);
      const ehSombraRep = ehMonetizadorSombraDeRepresentante(m, repMatch);
      const existente = buscarPessoa({
        id: m.id,
        login: m.login,
        email: m.email,
        whatsapp: m.whatsapp,
      });

      if (ehSombraRep) {
        if (existente) {
          if (!existente.ids.includes(m.id)) existente.ids.push(m.id);
          if (!existente.codigoIndicacao && m.codigoIndicacao) existente.codigoIndicacao = m.codigoIndicacao;
          if (!existente.indicadoPor && m.indicadoPor) existente.indicadoPor = m.indicadoPor;
          if (!existente.representanteCodigo && m.representanteCodigo) {
            existente.representanteCodigo = m.representanteCodigo;
          }
          if (!existente.email && m.email) {
            existente.email = m.email;
            if (!existente.detalhesContato.includes(m.email)) {
              existente.detalhesContato.push(m.email);
            }
          }
          if (!existente.login && m.login) existente.login = m.login;
        }
        continue;
      }

      if (existente) {
        if (!existente.ids.includes(m.id)) existente.ids.push(m.id);
        if (!existente.tipos.includes('Monetizador')) existente.tipos.push('Monetizador');
        existente.statuses.push(st);
        existente.saldo = m.saldo;
        if (!existente.codigoIndicacao && m.codigoIndicacao) existente.codigoIndicacao = m.codigoIndicacao;
        if (!existente.indicadoPor && m.indicadoPor) existente.indicadoPor = m.indicadoPor;
        if (!existente.representanteCodigo && m.representanteCodigo) {
          existente.representanteCodigo = m.representanteCodigo;
        }
        if (!existente.email && m.email) {
          existente.email = m.email;
          if (!existente.detalhesContato.includes(m.email)) {
            existente.detalhesContato.push(m.email);
          }
        }
        if (!existente.login && m.login) existente.login = m.login;
      } else {
        pessoas.push({
          chave: `usr-mon-${m.id}`,
          ids: [m.id],
          tipos: ['Monetizador'],
          statuses: [st],
          nome: m.nome,
          whatsapp: m.whatsapp || '',
          email: m.email?.trim() || undefined,
          login: m.login?.trim() || undefined,
          codigoIndicacao: m.codigoIndicacao,
          indicadoPor: m.indicadoPor,
          representanteCodigo: m.representanteCodigo,
          detalhesContato: [m.whatsapp, m.email].filter(Boolean) as string[],
          cidade: m.cidade || 'Indaiatuba',
          saldo: m.saldo,
          criadoEm: m.criadoEm,
        });
      }
    }

    for (const esp of resumo.especialistas || []) {
      const st = esp.statusAprovacao || 'pendente';
      const existente = buscarPessoa({
        id: esp.id,
        email: esp.email,
        whatsapp: esp.whatsapp,
      });
      if (existente) {
        if (!existente.ids.includes(esp.id)) existente.ids.push(esp.id);
        if (!existente.tipos.includes('Especialista')) existente.tipos.push('Especialista');
        existente.statuses.push(st);
        if (!existente.codigoIndicacao && esp.codigoIndicacao) existente.codigoIndicacao = esp.codigoIndicacao;
        if (!existente.indicadoPor && esp.indicadoPor) existente.indicadoPor = esp.indicadoPor;
        if (!existente.representanteCodigo && esp.representanteCodigo) {
          existente.representanteCodigo = esp.representanteCodigo;
        }
        if (esp.area && !existente.detalhesContato.includes(esp.area)) {
          existente.detalhesContato.push(esp.area);
        }
      } else {
        pessoas.push({
          chave: `usr-esp-${esp.id}`,
          ids: [esp.id],
          tipos: ['Especialista'],
          statuses: [st],
          nome: esp.nome,
          whatsapp: esp.whatsapp || '',
          email: esp.email?.trim() || undefined,
          codigoIndicacao: esp.codigoIndicacao,
          indicadoPor: esp.indicadoPor,
          representanteCodigo: esp.representanteCodigo,
          detalhesContato: [esp.whatsapp, esp.area, esp.email].filter(Boolean) as string[],
          cidade: 'Indaiatuba',
          aprovadoEm: esp.aprovadoEm,
          saldo: null,
          criadoEm: esp.criadoEm,
        });
      }
    }

    const ordemTipos: Record<TipoPessoaUnificada, number> = {
      Comércio: 0,
      Monetizador: 1,
      Representante: 2,
      Especialista: 3,
    };

    return pessoas
      .map((p) => {
        const tiposOrdenados = [...p.tipos].sort((a, b) => ordemTipos[a] - ordemTipos[b]);
        const statusFinal: 'pendente' | 'aprovado' | 'rejeitado' = p.statuses.includes('pendente')
          ? 'pendente'
          : p.statuses.includes('aprovado')
            ? 'aprovado'
            : 'rejeitado';
        const origem = formatarOrigemCadastroAdm(p.indicadoPor, p.representanteCodigo);
        return {
          id: p.chave,
          tipos: tiposOrdenados,
          tipoLabel: tiposOrdenados.join(' + '),
          nome: p.nome,
          contato: p.detalhesContato.join(' · ') || '—',
          cidade: p.cidade || 'Indaiatuba',
          status: statusFinal,
          comercioId: p.comercioId,
          comercioCategoria: p.comercioCategoria,
          aprovadoEm: p.aprovadoEm,
          saldo: p.saldo,
          criadoEm: p.criadoEm,
          codigoIndicacao: p.codigoIndicacao,
          codigoRep: p.codigoRep,
          origemTexto: origem.texto,
          origemTipo: origem.tipo,
        };
      })
      .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
  }, [resumo]);

  const usuariosContadores = useMemo(() => {
    return {
      todos: usuariosUnificados.length,
      monetizador: usuariosUnificados.filter((u) => u.tipos.includes('Monetizador')).length,
      comercio: usuariosUnificados.filter((u) => u.tipos.includes('Comércio')).length,
      representante: usuariosUnificados.filter((u) => u.tipos.includes('Representante')).length,
      especialista: usuariosUnificados.filter((u) => u.tipos.includes('Especialista')).length,
      pendentes: usuariosUnificados.filter((u) => u.status === 'pendente').length,
      aprovados: usuariosUnificados.filter((u) => u.status === 'aprovado').length,
      recusados: usuariosUnificados.filter((u) => u.status === 'rejeitado').length,
    };
  }, [usuariosUnificados]);

  const usuariosFiltrados = useMemo(() => {
    const termo = buscaUsuario.trim().toLowerCase();
    return usuariosUnificados.filter((u) => {
      if (filtroUsuariosTabela === 'monetizador' && !u.tipos.includes('Monetizador')) return false;
      if (filtroUsuariosTabela === 'comercio' && !u.tipos.includes('Comércio')) return false;
      if (filtroUsuariosTabela === 'representante' && !u.tipos.includes('Representante'))
        return false;
      if (filtroUsuariosTabela === 'especialista' && !u.tipos.includes('Especialista'))
        return false;
      if (filtroUsuariosTabela === 'pendentes' && u.status !== 'pendente') return false;
      if (filtroUsuariosTabela === 'aprovados' && u.status !== 'aprovado') return false;
      if (filtroUsuariosTabela === 'recusados' && u.status !== 'rejeitado') return false;

      if (!termo) return true;
      return (
        u.nome.toLowerCase().includes(termo) ||
        u.contato.toLowerCase().includes(termo) ||
        u.cidade.toLowerCase().includes(termo) ||
        u.tipoLabel.toLowerCase().includes(termo) ||
        (u.codigoIndicacao || '').toLowerCase().includes(termo) ||
        (u.codigoRep || '').toLowerCase().includes(termo) ||
        u.origemTexto.toLowerCase().includes(termo)
      );
    });
  }, [usuariosUnificados, filtroUsuariosTabela, buscaUsuario]);

  const itensAprovacaoTodos = useMemo(() => {
    if (!resumo) return [];
    const reps = resumo.representantes || [];
    const itens = [
      ...(resumo.monetizadores || [])
        .filter((m) => !ehMonetizadorSombraDeRepresentante(m, encontrarRepresentanteDoMonetizador(m, reps)))
        .map((m) => ({
          tipo: 'monetizador' as const,
          rotuloTipo: 'Monetizador',
          id: m.id,
          usuarioId: m.id,
          nome: m.nome,
          whatsapp: m.whatsapp || '',
          email: m.email || '',
          detalhe: `${m.whatsapp} · ${m.email} · ${m.cidade}`,
          status: m.statusAprovacao || 'aprovado',
          codigo: undefined as string | undefined,
          codigoIndicacao: m.codigoIndicacao,
          login: m.login || m.email,
          indicadoPor: m.indicadoPor,
          representanteCodigo: m.representanteCodigo,
          aprovadoEm: undefined as string | undefined,
          recusadoEm: undefined as string | undefined,
          criadoEm: m.criadoEm,
        })),
      ...(resumo.comercios || []).map((c) => ({
        tipo: 'comercio' as const,
        rotuloTipo: 'Comércio',
        id: c.id,
        usuarioId: c.id,
        nome: c.nome,
        whatsapp: c.whatsapp || '',
        email: '',
        detalhe: `${c.categoria} · ${c.whatsapp} · ${c.bairro}`,
        categoria: c.categoria,
        status: c.statusAprovacao || 'aprovado',
        codigo: undefined as string | undefined,
        codigoIndicacao: c.codigoIndicacao,
        login: c.loginCriado,
        indicadoPor: c.indicadoPor,
        representanteCodigo: c.representanteCodigo,
        aprovadoEm: undefined as string | undefined,
        recusadoEm: undefined as string | undefined,
        criadoEm: c.criadoEm,
      })),
      ...(resumo.servicos || []).map((s) => ({
        tipo: 'servico' as const,
        rotuloTipo: 'Serviço',
        id: s.id,
        usuarioId: s.usuarioId,
        nome: s.nome,
        whatsapp: s.whatsapp || '',
        email: '',
        detalhe: `${s.profissao} · ${s.whatsapp} · ${s.bairros}`,
        status: s.statusAprovacao || 'pendente',
        codigo: undefined as string | undefined,
        codigoIndicacao: s.codigoIndicacao,
        login: undefined as string | undefined,
        indicadoPor: s.indicadoPor,
        representanteCodigo: s.representanteCodigo,
        aprovadoEm: undefined as string | undefined,
        recusadoEm: undefined as string | undefined,
        criadoEm: s.criadoEm,
      })),
      ...(resumo.especialistas || []).map((e) => ({
        tipo: 'especialista' as const,
        rotuloTipo: 'Especialista',
        id: e.id,
        usuarioId: undefined as string | undefined,
        nome: e.nome,
        whatsapp: e.whatsapp || '',
        email: e.email || '',
        detalhe: `${e.area} · ${e.whatsapp}${e.email ? ` · ${e.email}` : ''}`,
        status: e.statusAprovacao || 'pendente',
        codigo: undefined as string | undefined,
        codigoIndicacao: e.codigoIndicacao,
        login: e.email || undefined,
        indicadoPor: e.indicadoPor,
        representanteCodigo: e.representanteCodigo,
        aprovadoEm: e.aprovadoEm,
        recusadoEm: e.recusadoEm,
        criadoEm: e.criadoEm,
      })),
      ...reps.map((r) => ({
        tipo: 'representante' as const,
        rotuloTipo: 'Representante',
        id: r.id,
        usuarioId: r.usuarioId,
        nome: r.nome,
        whatsapp: r.whatsapp || '',
        email: r.email || '',
        detalhe: `${r.statusAprovacao === 'aprovado' ? `Código ${r.codigo} · ` : ''}${r.whatsapp} · ${r.regiao}`,
        status: r.statusAprovacao || 'pendente',
        codigo: r.codigo,
        codigoIndicacao: r.codigoIndicacao,
        login: r.login || r.email,
        indicadoPor: r.indicadoPor,
        representanteCodigo: r.representanteCodigo,
        aprovadoEm: r.aprovadoEm,
        recusadoEm: r.recusadoEm,
        criadoEm: r.criadoEm,
      })),
    ];

    const ordemStatus: Record<'pendente' | 'aprovado' | 'rejeitado', number> = {
      pendente: 0,
      aprovado: 1,
      rejeitado: 2,
    };

    return itens.sort((a, b) => {
      const sa = ordemStatus[a.status];
      const sb = ordemStatus[b.status];
      if (sa !== sb) return sa - sb;
      return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
    });
  }, [resumo]);

  const pessoasAprovacaoTodas = useMemo(() => {
    type PapelItem = (typeof itensAprovacaoTodos)[number];
    type PessoaCard = {
      chave: string;
      ids: string[];
      nome: string;
      login?: string;
      email?: string;
      whatsapp: string;
      codigoIndicacao?: string;
      codigoIndicacaoTs: number;
      codigoRepAprovado?: string;
      indicadoPor?: string;
      representanteCodigo?: string;
      papeis: PapelItem[];
      criadoEm: string;
    };

    const ordemPapel: Record<PapelItem['tipo'], number> = {
      monetizador: 0,
      representante: 1,
      servico: 2,
      especialista: 3,
      comercio: 4,
    };

    const grupos: PessoaCard[] = [];

    const conflitoCredencial = (
      a: { login?: string; email?: string },
      b: { login?: string; email?: string }
    ) => {
      const la = (a.login || '').trim().toLowerCase();
      const lb = (b.login || '').trim().toLowerCase();
      const ea = (a.email || '').trim().toLowerCase();
      const eb = (b.email || '').trim().toLowerCase();
      if (la && lb && la !== lb) return true;
      if (ea && eb && ea !== eb) return true;
      return false;
    };

    for (const item of itensAprovacaoTodos) {
      const idsItem = [item.id, item.usuarioId].filter((v): v is string => Boolean(v));
      const loginL = (item.login || '').trim().toLowerCase();
      const emailL = (item.email || '').trim().toLowerCase();
      const whatsD = normalizarDigits(item.whatsapp);

      const alvo = grupos.find((g) => {
        if (idsItem.some((id) => g.ids.includes(id))) return true;
        if (loginL && g.login && g.login.toLowerCase() === loginL) return true;
        if (emailL && g.email && g.email.toLowerCase() === emailL) return true;
        if (loginL && g.email && g.email.toLowerCase() === loginL) return true;
        if (emailL && g.login && g.login.toLowerCase() === emailL) return true;
        if (
          whatsD.length >= 10 &&
          normalizarDigits(g.whatsapp).slice(-10) === whatsD.slice(-10) &&
          !conflitoCredencial(g, item)
        ) {
          return true;
        }
        return false;
      });

      const tsItem = Date.parse(item.criadoEm) || Number.MAX_SAFE_INTEGER;
      if (alvo) {
        for (const idC of idsItem) {
          if (!alvo.ids.includes(idC)) alvo.ids.push(idC);
        }
        alvo.papeis.push(item);
        if (!alvo.login && item.login) alvo.login = item.login;
        if (!alvo.email && item.email) alvo.email = item.email;
        if (!alvo.whatsapp && item.whatsapp) alvo.whatsapp = item.whatsapp;
        if (
          item.codigoIndicacao &&
          (!alvo.codigoIndicacao || tsItem < alvo.codigoIndicacaoTs)
        ) {
          alvo.codigoIndicacao = item.codigoIndicacao;
          alvo.codigoIndicacaoTs = tsItem;
        }
        if (item.tipo === 'representante' && item.status === 'aprovado' && item.codigo) {
          alvo.codigoRepAprovado = item.codigo;
        }
        if (!alvo.indicadoPor && item.indicadoPor) alvo.indicadoPor = item.indicadoPor;
        if (!alvo.representanteCodigo && item.representanteCodigo) {
          alvo.representanteCodigo = item.representanteCodigo;
        }
        if (tsItem > (Date.parse(alvo.criadoEm) || 0)) {
          alvo.criadoEm = item.criadoEm;
        }
      } else {
        grupos.push({
          chave: `pessoa-${item.tipo}-${item.id}`,
          ids: idsItem,
          nome: item.nome,
          login: item.login,
          email: item.email,
          whatsapp: item.whatsapp,
          codigoIndicacao: item.codigoIndicacao,
          codigoIndicacaoTs: item.codigoIndicacao ? tsItem : Number.MAX_SAFE_INTEGER,
          codigoRepAprovado:
            item.tipo === 'representante' && item.status === 'aprovado' ? item.codigo : undefined,
          indicadoPor: item.indicadoPor,
          representanteCodigo: item.representanteCodigo,
          papeis: [item],
          criadoEm: item.criadoEm,
        });
      }
    }

    return grupos
      .map((g) => ({
        ...g,
        papeis: [...g.papeis].sort((a, b) => ordemPapel[a.tipo] - ordemPapel[b.tipo]),
        temPendente: g.papeis.some((p) => p.status === 'pendente'),
        statusResumo: g.papeis.some((p) => p.status === 'pendente')
          ? ('pendente' as const)
          : g.papeis.some((p) => p.status === 'aprovado')
            ? ('aprovado' as const)
            : ('rejeitado' as const),
      }))
      .sort((a, b) => {
        if (a.temPendente !== b.temPendente) return a.temPendente ? -1 : 1;
        return (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0);
      });
  }, [itensAprovacaoTodos]);

  const pendentesCount = useMemo(
    () => itensAprovacaoTodos.filter((item) => item.status === 'pendente').length,
    [itensAprovacaoTodos]
  );

  if (!tokenAdm) {
    return (
      <div className="space-y-6 pb-24">
        <BarraVoltar
          titulo="Área ADM"
          subtitulo="Acesso restrito da administração"
          onVoltar={onVoltar}
        />

        <div className="max-w-md mx-auto px-4 pt-4">
          <form
            onSubmit={enviarLogin}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="bg-[#0B3D24] px-5 py-4 border-b border-yellow-400/35 flex items-center justify-between gap-3">
              <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
              <span className="text-[11px] font-black text-[#FACC15] uppercase tracking-wider">ADM</span>
            </div>
            <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-950">Entrar no Painel ADM</h2>
                <p className="text-sm text-slate-600">Informe o Código ADM para continuar</p>
              </div>
            </div>

            <div>
              <label
                htmlFor="codigo-adm-input"
                className="block text-sm font-bold text-slate-800 mb-1.5"
              >
                Código ADM
              </label>
              <input
                id="codigo-adm-input"
                type="password"
                autoComplete="off"
                value={codigo}
                onChange={(e) => {
                  setCodigo(e.target.value);
                  if (erroLogin) setErroLogin('');
                }}
                placeholder="Digite o Código ADM"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            {erroLogin && (
              <p className="text-sm font-bold text-red-700" role="alert">
                {erroLogin}
              </p>
            )}

            <button
              type="submit"
              disabled={entrando}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-base font-bold cursor-pointer disabled:opacity-60"
            >
              {entrando ? 'Verificando...' : 'Entrar'}
            </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const abas: Array<{ id: AbaAdm; rotulo: string }> = [
    { id: 'visitas', rotulo: 'Visitas e Resumo' },
    { id: 'noticias', rotulo: 'Notícias' },
    { id: 'empregos', rotulo: 'Empregos' },
    { id: 'dinho', rotulo: 'Dinho' },
    { id: 'capa_inicio', rotulo: 'Capa do Início' },
    { id: 'destaques', rotulo: 'Destaques' },
    { id: 'aprovar', rotulo: `Aprovar Cadastros${pendentesCount > 0 ? ` (${pendentesCount})` : ''}` },
    {
      id: 'servicos',
      rotulo: `Serviços${
        (resumo?.servicos || []).filter((s) => s.statusAprovacao === 'pendente').length > 0
          ? ` (${(resumo?.servicos || []).filter((s) => s.statusAprovacao === 'pendente').length})`
          : ''
      }`,
    },
    {
      id: 'especialistas',
      rotulo: `Especialistas${
        (resumo?.especialistas || []).filter((e) => e.statusAprovacao === 'pendente').length > 0
          ? ` (${(resumo?.especialistas || []).filter((e) => e.statusAprovacao === 'pendente').length})`
          : ''
      }`,
    },
    {
      id: 'representantes',
      rotulo: `Representantes${
        (resumo?.representantes || []).filter((r) => r.statusAprovacao === 'pendente').length > 0
          ? ` (${(resumo?.representantes || []).filter((r) => r.statusAprovacao === 'pendente').length})`
          : ''
      }`,
    },
    {
      id: 'criadores',
      rotulo: `Criadores${
        (resumo?.criadoresLocais || []).filter((c) => c.statusAprovacao === 'pendente').length +
          (resumo?.pedidosCriadores || []).filter(
            (p) => p.status === 'pendente_adm' || p.status === 'entregue' || p.saqueStatus === 'solicitado'
          ).length >
        0
          ? ` (${
              (resumo?.criadoresLocais || []).filter((c) => c.statusAprovacao === 'pendente').length +
              (resumo?.pedidosCriadores || []).filter(
                (p) =>
                  p.status === 'pendente_adm' ||
                  p.status === 'entregue' ||
                  p.saqueStatus === 'solicitado'
              ).length
            })`
          : ''
      }`,
    },
    {
      id: 'tarefas',
      rotulo: `Tarefas${
        (resumo?.enviosTarefas || []).filter((e) => e.status === 'enviada').length > 0
          ? ` (${(resumo?.enviosTarefas || []).filter((e) => e.status === 'enviada').length})`
          : ''
      }`,
    },
    {
      id: 'bonus_comercio',
      rotulo: `Bônus Comércio${
        (resumo?.bonusComercio || []).filter((b) => b.status === 'a_pagar').length > 0
          ? ` (${(resumo?.bonusComercio || []).filter((b) => b.status === 'a_pagar').length})`
          : ''
      }`,
    },
    { id: 'usuarios', rotulo: 'Todos os Usuários' },
    { id: 'pagamentos', rotulo: 'Saldo e Pagamentos' },
    {
      id: 'pagamentos_planos',
      rotulo: `Pagamentos${
        (resumo?.pedidosPlanos || []).filter(
          (p) => p.status === 'aguardando_pagamento' || p.status === 'pendente'
        ).length > 0
          ? ` (${
              (resumo?.pedidosPlanos || []).filter(
                (p) => p.status === 'aguardando_pagamento' || p.status === 'pendente'
              ).length
            })`
          : ''
      }`,
    },
    { id: 'indicacoes', rotulo: 'Indicações' },
    {
      id: 'planos',
      rotulo: `Planos Ouro e Rubi${
        (resumo?.pedidosPlanos || []).filter(
          (p) => p.status === 'aguardando_pagamento' || p.status === 'pendente'
        ).length > 0
          ? ` (${
              (resumo?.pedidosPlanos || []).filter(
                (p) => p.status === 'aguardando_pagamento' || p.status === 'pendente'
              ).length
            })`
          : ''
      }`,
    },
    { id: 'criar_video', rotulo: 'Criar Vídeo' },
    { id: 'meus_videos', rotulo: 'Meus Vídeos' },
    {
      id: 'cupom_sorteio',
      rotulo: `Cupons, Achados e Top 5${
        (resumo?.cupons || []).filter((c) => c.statusAprovacao === 'pendente').length +
          (resumo?.achados || []).filter((a) => a.statusAprovacao === 'pendente').length >
        0
          ? ` (${
              (resumo?.cupons || []).filter((c) => c.statusAprovacao === 'pendente').length +
              (resumo?.achados || []).filter((a) => a.statusAprovacao === 'pendente').length
            })`
          : ''
      }`,
    },
    {
      id: 'comentarios_bloqueados',
      rotulo: `Bloqueados${
        (resumo?.comentariosBloqueados?.length || 0) > 0
          ? ` (${resumo?.comentariosBloqueados?.length})`
          : ''
      }`,
    },
    {
      id: 'vender',
      rotulo: `Carrossel Moradores${
        (resumo?.produtosVender || []).filter(
          (p) => p.statusAprovacao === 'pendente' && p.pago && !p.estornado
        ).length > 0
          ? ` (${
              (resumo?.produtosVender || []).filter(
                (p) => p.statusAprovacao === 'pendente' && p.pago && !p.estornado
              ).length
            })`
          : ''
      }`,
    },
    {
      id: 'denuncias',
      rotulo: `Denúncias${
        (resumo?.denunciasSociais || []).filter((d) => d.status === 'pendente').length > 0
          ? ` (${(resumo?.denunciasSociais || []).filter((d) => d.status === 'pendente').length})`
          : ''
      }`,
    },
    {
      id: 'zerar_cadastros',
      rotulo: 'Ferramenta Zerar Cadastros',
    },
  ];

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo="Painel ADM"
        subtitulo="Administração do INDAIÁ VIEWS — Portal de Indaiatuba"
        onVoltar={onVoltar}
        acaoDireita={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => carregarResumo(tokenAdm)}
              disabled={carregando}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
            <button
              type="button"
              onClick={() => (onSairAdm ? onSairAdm() : onTokenChange(''))}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        }
      />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 space-y-5">
        {mensagemAcao && (
          <div
            role="status"
            className="sticky top-2 z-20 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm sm:text-base font-bold flex items-center gap-2 shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{mensagemAcao}</span>
          </div>
        )}

        {erroAcao && (
          <div
            role="alert"
            className="sticky top-2 z-20 p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm sm:text-base font-bold shadow-sm"
          >
            {erroAcao}
          </div>
        )}

        {/* Navegação do Painel ADM */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-slate-200">
          {abas.map((aba) => (
            <button
              key={aba.id}
              type="button"
              onClick={() => {
                setAbaAtiva(aba.id);
                setMensagemAcao('');
                setErroAcao('');
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                aba.id === 'zerar_cadastros'
                  ? abaAtiva === aba.id
                    ? 'bg-red-700 text-white'
                    : 'bg-red-50 hover:bg-red-100 text-red-800 border border-red-200'
                  : abaAtiva === aba.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              {aba.rotulo}
            </button>
          ))}
        </div>

        {!resumo ? (
          erroAcao ? (
            <div className="bg-white border-2 border-red-200 rounded-2xl p-6 text-center space-y-3 shadow-sm">
              <p className="text-base font-black text-red-900">
                {abaAtiva === 'representantes'
                  ? 'Erro ao carregar representantes'
                  : abaAtiva === 'zerar_cadastros'
                    ? 'Erro ao carregar Ferramenta Zerar Cadastros'
                    : 'Erro ao carregar Painel ADM'}
              </p>
              <p className="text-sm font-medium text-slate-600">{erroAcao}</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void carregarResumo(tokenAdm)}
                  className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black cursor-pointer"
                >
                  Tentar de novo
                </button>
                <button
                  type="button"
                  onClick={onVoltar}
                  className="min-h-[42px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer"
                >
                  Voltar
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-base font-semibold text-slate-700 bg-white border border-slate-200 rounded-2xl">
              Carregando informações do Painel ADM...
            </div>
          )
        ) : (
          <TabErrorBoundaryAdm
            key={abaAtiva}
            tituloErro={
              abaAtiva === 'representantes'
                ? 'Erro ao carregar representantes'
                : abaAtiva === 'zerar_cadastros'
                  ? 'Erro ao carregar Ferramenta Zerar Cadastros'
                  : abaAtiva === 'noticias'
                    ? 'Erro ao carregar Notícias'
                    : abaAtiva === 'capa_inicio'
                      ? 'Erro ao carregar Capa do Início'
                      : abaAtiva === 'destaques'
                        ? 'Erro ao carregar Destaques'
                        : abaAtiva === 'pagamentos_planos'
                          ? 'Erro ao carregar Pagamentos'
                          : 'Erro ao carregar esta seção do ADM'
            }
            onTentarDeNovo={() => void carregarResumo(tokenAdm)}
            onVoltar={() => setAbaAtiva('visitas')}
          >
            {/* PAGAMENTOS DE PLANOS (ASAAS) */}
            {abaAtiva === 'pagamentos_planos' && (
              <SecaoAdmPagamentosPlanos
                tokenAdm={tokenAdm}
                onTokenInvalido={handleTokenAdmInvalido}
                onPagamentoConfirmado={() => {
                  void carregarResumo(tokenAdm);
                  onPortalAtualizado();
                }}
              />
            )}

            {/* 1. VISITAS E RESUMO */}
            {abaAtiva === 'visitas' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                      <Eye className="w-4 h-4 text-emerald-700" />
                      <span>Total de visitas</span>
                    </div>
                    <p className="text-3xl font-black text-slate-950 tabular-nums">
                      {resumo.visitas.totalVisitas.toLocaleString('pt-BR')}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                      <Users className="w-4 h-4 text-emerald-700" />
                      <span>Visitas hoje</span>
                    </div>
                    <p className="text-3xl font-black text-slate-950 tabular-nums">
                      {resumo.visitas.visitasHoje.toLocaleString('pt-BR')}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                      <Users className="w-4 h-4 text-amber-600" />
                      <span>Online agora</span>
                    </div>
                    <p className="text-3xl font-black text-emerald-700 tabular-nums">
                      {resumo.visitas.onlineAgora.toLocaleString('pt-BR')}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                      <Wallet className="w-4 h-4 text-amber-600" />
                      <span>Saldo total em carteiras</span>
                    </div>
                    <p className="text-3xl font-black text-slate-950 tabular-nums">
                      {formatarMoedaBRL(saldoTotalMonetizadores)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="text-sm font-bold text-slate-600">Total de cadastros</p>
                    <p className="text-xl font-black text-slate-950 tabular-nums">
                      {resumo.monetizadores.length} Monetizadores · {resumo.comercios.length} Comércios
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="text-sm font-bold text-slate-600">Pedidos de Planos</p>
                    <p className="text-xl font-black text-slate-950 tabular-nums">
                      {resumo.pedidosPlanos.length} solicitações registradas
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="text-sm font-bold text-slate-600">Cupons e Achados</p>
                    <p className="text-xl font-black text-slate-950 tabular-nums">
                      {(resumo.cupons || []).length} cupons · {(resumo.achados || []).length} achados
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. APROVAR CADASTROS */}
            {abaAtiva === 'aprovar' && (() => {
              const pessoasAprovacao = pessoasAprovacaoTodas.filter((pessoa) =>
                filtroAprovacao === 'pendentes' ? pessoa.temPendente : true
              );

              return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-black text-slate-950">Aprovação de Cadastros</h2>
                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setFiltroAprovacao('todos')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                        filtroAprovacao === 'todos' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-700'
                      }`}
                    >
                      Todos ({pessoasAprovacaoTodas.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFiltroAprovacao('pendentes')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                        filtroAprovacao === 'pendentes' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-700'
                      }`}
                    >
                      Pendentes ({pendentesCount})
                    </button>
                  </div>
                </div>

                {pessoasAprovacao.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-600">
                    {filtroAprovacao === 'pendentes'
                      ? 'Nenhum cadastro pendente no momento.'
                      : 'Nenhum cadastro encontrado.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pessoasAprovacao.map((pessoa) => {
                      const cardClasses = classesCardStatusAdm(pessoa.statusResumo);
                      const origemInfo = formatarOrigemCadastroAdm(
                        pessoa.indicadoPor,
                        pessoa.representanteCodigo
                      );

                      return (
                        <div
                          key={pessoa.chave}
                          className={`p-4 rounded-2xl space-y-3 transition-colors ${cardClasses}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                              <p className="text-base font-extrabold text-slate-950">{pessoa.nome}</p>
                              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-800">
                                {pessoa.codigoIndicacao && (
                                  <span className="px-2.5 py-0.5 rounded-md bg-white/90 border border-slate-200">
                                    Código dele:{' '}
                                    <span className="font-mono font-black text-[#123366]">
                                      {pessoa.codigoIndicacao}
                                    </span>
                                  </span>
                                )}
                                {pessoa.codigoRepAprovado && (
                                  <span className="px-2.5 py-0.5 rounded-md bg-[#123366] text-white font-mono font-black">
                                    REP: {pessoa.codigoRepAprovado}
                                  </span>
                                )}
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${classeBadgeOrigemAdm(
                                    origemInfo.tipo
                                  )}`}
                                >
                                  {origemInfo.texto}
                                </span>
                              </div>
                              {(pessoa.whatsapp || pessoa.email || pessoa.login) && (
                                <p className="text-xs font-semibold text-slate-700">
                                  {[pessoa.whatsapp, pessoa.email || pessoa.login]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            {pessoa.papeis.map((item) => {
                              const chaveItem = `${item.tipo}-${item.id}`;
                              const salvando = processandoStatusKey === chaveItem;
                              const corpoExtra =
                                item.tipo === 'representante'
                                  ? { codigo: item.codigo, login: item.login }
                                  : {};
                              const dataAprovacao = formatarDataStatusAdm(
                                item.aprovadoEm || datasAprovacaoLocal[chaveItem] || item.criadoEm
                              );
                              const dataRecusa = formatarDataStatusAdm(item.recusadoEm);
                              const badgeClasses = classesSeloStatusAdm(item.status);

                              return (
                                <div
                                  key={chaveItem}
                                  className="p-3 rounded-xl bg-white/90 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                                >
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700">
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-900 font-extrabold">
                                        {item.rotuloTipo}
                                      </span>
                                      <span
                                        className={`px-2.5 py-0.5 rounded-md text-xs font-black ${badgeClasses}`}
                                      >
                                        {item.status === 'aprovado'
                                          ? dataAprovacao
                                            ? `${item.rotuloTipo} Aprovado · ${dataAprovacao}`
                                            : `${item.rotuloTipo} Aprovado`
                                          : item.status === 'rejeitado'
                                            ? dataRecusa
                                              ? `${item.rotuloTipo} Recusado · ${dataRecusa}`
                                              : `${item.rotuloTipo} Recusado`
                                            : `${item.rotuloTipo} Pendente`}
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-700">{item.detalhe}</p>
                                    {item.tipo === 'comercio' && (
                                      <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <label className="text-xs font-extrabold text-slate-700">
                                          Categoria do comércio:
                                        </label>
                                        <select
                                          value={item.categoria || CATEGORIAS_COMERCIO[0]}
                                          disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                          onChange={(e) => {
                                            const novaCategoria = e.target.value;
                                            if (!novaCategoria || novaCategoria === item.categoria) return;
                                            void executarPostAdm(
                                              `/api/adm/comercios/${encodeURIComponent(item.id)}/categoria`,
                                              { categoria: novaCategoria },
                                              `Categoria de ${pessoa.nome} alterada para ${novaCategoria}.`,
                                              true
                                            );
                                          }}
                                          className="min-h-[34px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900"
                                        >
                                          {item.categoria &&
                                            !CATEGORIAS_COMERCIO.includes(
                                              item.categoria as (typeof CATEGORIAS_COMERCIO)[number]
                                            ) && (
                                              <option value={item.categoria}>{item.categoria}</option>
                                            )}
                                          {CATEGORIAS_COMERCIO.map((cat) => (
                                            <option key={cat} value={cat}>
                                              {cat}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {item.status === 'pendente' && (
                                      <>
                                        <button
                                          type="button"
                                          disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                          onClick={() =>
                                            void executarAtualizacaoStatus({
                                              chave: chaveItem,
                                              url: `/api/adm/cadastros/${item.tipo}/${encodeURIComponent(item.id)}/status`,
                                              corpo: { status: 'aprovado', ...corpoExtra },
                                              statusNovo: 'aprovado',
                                            })
                                          }
                                          className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Check className="w-4 h-4" />
                                          <span>{salvando ? 'Salvando...' : 'Aprovar'}</span>
                                        </button>
                                        <button
                                          type="button"
                                          disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                          onClick={() =>
                                            void executarAtualizacaoStatus({
                                              chave: chaveItem,
                                              url: `/api/adm/cadastros/${item.tipo}/${encodeURIComponent(item.id)}/status`,
                                              corpo: { status: 'rejeitado', ...corpoExtra },
                                              statusNovo: 'rejeitado',
                                            })
                                          }
                                          className="min-h-[40px] px-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <XCircle className="w-4 h-4" />
                                          <span>{salvando ? 'Salvando...' : 'Recusar'}</span>
                                        </button>
                                      </>
                                    )}

                                    {item.status === 'aprovado' && (
                                      <button
                                        type="button"
                                        disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                        onClick={() =>
                                          void executarAtualizacaoStatus({
                                            chave: chaveItem,
                                            url: `/api/adm/cadastros/${item.tipo}/${encodeURIComponent(item.id)}/status`,
                                            corpo: { status: 'pendente', ...corpoExtra },
                                            statusNovo: 'pendente',
                                          })
                                        }
                                        className="min-h-[40px] px-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <Undo2 className="w-4 h-4" />
                                        <span>{salvando ? 'Salvando...' : 'Desfazer'}</span>
                                      </button>
                                    )}

                                    {item.status === 'rejeitado' && (
                                      <button
                                        type="button"
                                        disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                        onClick={() =>
                                          void executarAtualizacaoStatus({
                                            chave: chaveItem,
                                            url: `/api/adm/cadastros/${item.tipo}/${encodeURIComponent(item.id)}/status`,
                                            corpo: { status: 'aprovado', ...corpoExtra },
                                            statusNovo: 'aprovado',
                                          })
                                        }
                                        className="min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <RotateCcw className="w-4 h-4" />
                                        <span>{salvando ? 'Salvando...' : 'Reativar'}</span>
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                      onClick={() =>
                                        setConfirmacaoExcluirCadastro({
                                          tipo: item.tipo,
                                          rotuloPapel: item.rotuloTipo,
                                          totalPapeisPessoa: pessoa.papeis.length,
                                          id: item.id,
                                          nome: pessoa.nome,
                                          codigo: item.codigo,
                                          login: item.login,
                                        })
                                      }
                                      className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-red-100 border border-red-300 text-red-700 disabled:opacity-60 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      <span>Excluir {item.rotuloTipo}</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              );
            })()}

            {/* 3. TODOS OS USUÁRIOS */}
            {abaAtiva === 'usuarios' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-black text-slate-950">
                    Todos os Usuários ({usuariosFiltrados.length})
                  </h2>
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={buscaUsuario}
                      onChange={(e) => setBuscaUsuario(e.target.value)}
                      placeholder="Buscar por nome, WhatsApp ou cidade..."
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-950"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'todos', rotulo: `Todos (${usuariosContadores.todos})` },
                      { id: 'monetizador', rotulo: `Monetizador (${usuariosContadores.monetizador})` },
                      { id: 'comercio', rotulo: `Comércio (${usuariosContadores.comercio})` },
                      {
                        id: 'representante',
                        rotulo: `Representante (${usuariosContadores.representante})`,
                      },
                      {
                        id: 'especialista',
                        rotulo: `Especialista (${usuariosContadores.especialista})`,
                      },
                      { id: 'pendentes', rotulo: `Pendentes (${usuariosContadores.pendentes})` },
                      { id: 'aprovados', rotulo: `Aprovados (${usuariosContadores.aprovados})` },
                      { id: 'recusados', rotulo: `Recusados (${usuariosContadores.recusados})` },
                    ] as Array<{ id: FiltroUsuariosTabela; rotulo: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFiltroUsuariosTabela(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                        filtroUsuariosTabela === f.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {f.rotulo}
                    </button>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-700">
                        <th className="py-3 px-4">Nome</th>
                        <th className="py-3 px-4">Tipo</th>
                        <th className="py-3 px-4">Contato</th>
                        <th className="py-3 px-4">Cidade / Bairro</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Saldo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {usuariosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 px-4 text-center text-sm font-semibold text-slate-600">
                            Nenhum usuário encontrado para esse filtro.
                          </td>
                        </tr>
                      ) : (
                        usuariosFiltrados.map((u) => {
                          const badgeStatus =
                            u.status === 'aprovado'
                              ? 'bg-emerald-600 text-white'
                              : u.status === 'rejeitado'
                                ? 'bg-red-600 text-white'
                                : 'bg-amber-400 text-slate-950';
                          return (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4">
                                <p className="font-bold text-slate-950">{u.nome}</p>
                                {u.codigoIndicacao && (
                                  <p className="text-xs font-bold text-slate-700 mt-0.5">
                                    Código dele:{' '}
                                    <span className="font-mono font-black text-[#123366]">
                                      {u.codigoIndicacao}
                                    </span>
                                  </p>
                                )}
                                {u.codigoRep && (
                                  <p className="text-xs font-bold text-slate-700 mt-0.5">
                                    REP:{' '}
                                    <span className="font-mono font-black text-[#123366]">
                                      {u.codigoRep}
                                    </span>
                                  </p>
                                )}
                                <span
                                  className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${classeBadgeOrigemAdm(
                                    u.origemTipo
                                  )}`}
                                >
                                  {u.origemTexto}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-800">
                                <div>{u.tipoLabel}</div>
                                {u.comercioId && (
                                  <div className="mt-1.5">
                                    <select
                                      aria-label={`Trocar categoria de ${u.nome}`}
                                      value={u.comercioCategoria || CATEGORIAS_COMERCIO[0]}
                                      onChange={(e) => {
                                        const novaCategoria = e.target.value;
                                        if (!novaCategoria || novaCategoria === u.comercioCategoria) return;
                                        void executarPostAdm(
                                          `/api/adm/comercios/${encodeURIComponent(u.comercioId!)}/categoria`,
                                          { categoria: novaCategoria },
                                          `Categoria de ${u.nome} alterada para ${novaCategoria}.`,
                                          true
                                        );
                                      }}
                                      className="max-w-[200px] min-h-[32px] px-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900"
                                    >
                                      {u.comercioCategoria &&
                                        !CATEGORIAS_COMERCIO.includes(
                                          u.comercioCategoria as (typeof CATEGORIAS_COMERCIO)[number]
                                        ) && (
                                          <option value={u.comercioCategoria}>
                                            {u.comercioCategoria}
                                          </option>
                                        )}
                                      {CATEGORIAS_COMERCIO.map((cat) => (
                                        <option key={cat} value={cat}>
                                          {cat}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 text-slate-700">{u.contato}</td>
                              <td className="py-3 px-4 text-slate-700">{u.cidade}</td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-black whitespace-nowrap ${badgeStatus}`}
                                >
                                  {rotuloStatusAprovacao(u.status)}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-extrabold tabular-nums text-emerald-700">
                                {u.saldo !== null ? formatarMoedaBRL(u.saldo) : '—'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. SALDO E PAGAMENTOS + FUNDO DE MONETIZAÇÃO DO MÊS */}
            {abaAtiva === 'pagamentos' && (() => {
              const receitaDigitada = Math.max(
                0,
                Number((receitaFundoMes || '0').replace(',', '.')) || 0
              );
              const pctRaw = Number((percentualFundoMes || '30').replace(',', '.'));
              const percentualDigitado =
                Number.isFinite(pctRaw) && pctRaw >= 1 && pctRaw <= 100
                  ? Number(pctRaw.toFixed(2))
                  : 30;
              const fundoPreview = Number(
                (receitaDigitada * (percentualDigitado / 100)).toFixed(2)
              );
              const totalPontosMes =
                resumo.fundoMonetizacao?.totalPontosMes ??
                (resumo.rateioPontos || []).reduce((acc, u) => acc + u.pontosMes, 0);
              const valorMilPtsPreview =
                totalPontosMes > 0 && fundoPreview > 0
                  ? Number(((fundoPreview / totalPontosMes) * 1000).toFixed(2))
                  : 0;
              const listaRateio = resumo.rateioPontos || [];

              return (
              <div className="space-y-5">
                <div className="bg-gradient-to-br from-amber-50 via-white to-emerald-50 border-2 border-amber-400 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-black text-slate-950">
                        Fundo de Monetização do Mês (Planos Ouro/Rubi)
                      </h2>
                      <p className="text-sm font-semibold text-slate-700">
                        Informe quanto entrou dos planos Ouro/Rubi e a porcentagem do bolo. O sistema calcula {percentualDigitado}% e divide proporcionalmente pelos pontos de todos os usuários no mês.
                      </p>
                    </div>
                    {resumo.fundoMonetizacao?.mesReferencia && (
                      <span className="px-3 py-1 rounded-xl bg-amber-200 text-slate-950 text-xs font-black">
                        Mês: {resumo.fundoMonetizacao.mesReferencia}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">
                        Receita Planos Ouro/Rubi (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={receitaFundoMes}
                        onChange={(e) => {
                          setReceitaFundoMes(e.target.value);
                          setConfirmandoFechamentoMes(false);
                        }}
                        placeholder="Ex: 1000.00"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-base font-bold text-slate-950 tabular-nums"
                      />
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">
                        Porcentagem do bolo (%)
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        max="100"
                        value={percentualFundoMes}
                        onChange={(e) => {
                          setPercentualFundoMes(e.target.value);
                          setConfirmandoFechamentoMes(false);
                        }}
                        placeholder="30"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-base font-bold text-slate-950 tabular-nums"
                      />
                    </div>

                    <div className="bg-white border border-emerald-300 rounded-xl p-3.5">
                      <p className="text-xs font-extrabold text-emerald-800">
                        Bolo do mês ({percentualDigitado}%)
                      </p>
                      <p className="text-2xl font-black text-emerald-700 tabular-nums mt-1">
                        {formatarMoedaBRL(fundoPreview)}
                      </p>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        1.000 pts ≈ {formatarMoedaBRL(valorMilPtsPreview)}
                      </p>
                    </div>

                    <div className="bg-white border border-amber-300 rounded-xl p-3.5">
                      <p className="text-xs font-extrabold text-amber-900">
                        Total de pontos no mês
                      </p>
                      <p className="text-2xl font-black text-amber-800 tabular-nums mt-1">
                        {totalPontosMes.toLocaleString('pt-BR')} pts
                      </p>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        Somente usuários cadastrados pontuam
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        executarPostAdm(
                          '/api/adm/fundo-monetizacao',
                          {
                            receitaPlanosMes: receitaDigitada,
                            percentualFundo: percentualDigitado,
                          },
                          'Fundo de Monetização do Mês atualizado! Estimativa já visível nas carteiras.',
                          true
                        )
                      }
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold cursor-pointer"
                    >
                      Salvar Fundo do Mês
                    </button>

                    {!confirmandoFechamentoMes ? (
                      <button
                        type="button"
                        disabled={fundoPreview <= 0 || totalPontosMes <= 0}
                        onClick={() => setConfirmandoFechamentoMes(true)}
                        className="min-h-[46px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black cursor-pointer disabled:opacity-50"
                      >
                        Fechar Mês e Creditar Saldos ({percentualDigitado}%)
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 bg-emerald-100 border border-emerald-400 rounded-xl px-3 py-1.5">
                        <span className="text-xs sm:text-sm font-black text-emerald-950">
                          Confirmar rateio de {formatarMoedaBRL(fundoPreview)} e zerar pontos do mês?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmandoFechamentoMes(false);
                            void executarPostAdm(
                              '/api/adm/fechar-mes-monetizacao',
                              {
                                receitaPlanosMes: receitaDigitada,
                                percentualFundo: percentualDigitado,
                              },
                              'Fechamento mensal concluído e saldos creditados proporcionalmente!',
                              true
                            );
                          }}
                          className="min-h-[36px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black cursor-pointer"
                        >
                          Sim, Creditar Agora
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmandoFechamentoMes(false)}
                          className="min-h-[36px] px-3 rounded-lg bg-white text-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>

                  {resumo.fundoMonetizacao?.ultimoFechamentoEm && (
                    <p className="text-xs font-bold text-emerald-900">
                      Último fechamento: {formatarMoedaBRL(resumo.fundoMonetizacao.ultimoValorDistribuido || 0)} distribuídos para{' '}
                      {(resumo.fundoMonetizacao.ultimoTotalPontos || 0).toLocaleString('pt-BR')} pontos.
                    </p>
                  )}

                  {listaRateio.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 font-extrabold text-slate-700">
                            <th className="py-2.5 px-3">Usuário cadastrado</th>
                            <th className="py-2.5 px-3">Pontos</th>
                            <th className="py-2.5 px-3">% Rateio</th>
                            <th className="py-2.5 px-3 text-right">Valor proporcional ({percentualDigitado}%)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {listaRateio.map((item) => {
                            const pct =
                              totalPontosMes > 0
                                ? Number(((item.pontosMes / totalPontosMes) * 100).toFixed(2))
                                : 0;
                            const valProp =
                              totalPontosMes > 0 && fundoPreview > 0
                                ? Number(((fundoPreview / totalPontosMes) * item.pontosMes).toFixed(2))
                                : 0;
                            return (
                              <tr key={item.id}>
                                <td className="py-2.5 px-3 font-bold text-slate-950">
                                  {item.nome}{' '}
                                  <span className="text-xs font-semibold text-slate-500">
                                    ({item.tipo === 'Comercio' ? 'Comércio' : item.tipo})
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 font-black text-amber-800 tabular-nums">
                                  {item.pontosMes.toLocaleString('pt-BR')} pts
                                </td>
                                <td className="py-2.5 px-3 font-bold text-slate-700 tabular-nums">
                                  {pct.toFixed(2).replace('.', ',')}%
                                </td>
                                <td className="py-2.5 px-3 text-right font-black text-emerald-700 tabular-nums">
                                  {formatarMoedaBRL(valProp)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-black text-slate-950">
                        Saldo e Pagamentos dos Monetizadores
                      </h2>
                      <p className="text-sm text-slate-600">
                        Saldo total acumulado:{' '}
                        <strong className="text-emerald-700 tabular-nums">
                          {formatarMoedaBRL(saldoTotalMonetizadores)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  {resumo.monetizadores.length === 0 ? (
                    <p className="text-sm text-slate-600">
                      Nenhum Monetizador cadastrado até o momento.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select
                        value={pagamentoAlvoId || resumo.monetizadores[0]?.id || ''}
                        onChange={(e) => setPagamentoAlvoId(e.target.value)}
                        className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-950"
                      >
                        {resumo.monetizadores.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nome} — Saldo: {formatarMoedaBRL(m.saldo)}
                          </option>
                        ))}
                      </select>

                      <select
                        value={pagamentoModo}
                        onChange={(e) =>
                          setPagamentoModo(e.target.value === 'bonus' ? 'bonus' : 'pagamento')
                        }
                        className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-950"
                      >
                        <option value="pagamento">Registrar Pagamento Pix (desconta do saldo)</option>
                        <option value="bonus">Creditar Bônus (soma ao saldo)</option>
                      </select>

                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={pagamentoValor}
                        onChange={(e) => setPagamentoValor(e.target.value)}
                        placeholder="Valor em R$ (ex: 20.00)"
                        className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950"
                      />

                      <input
                        type="text"
                        value={pagamentoObs}
                        onChange={(e) => setPagamentoObs(e.target.value)}
                        placeholder="Observação (ex: Pix enviado)"
                        className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          const alvo = pagamentoAlvoId || resumo.monetizadores[0]?.id;
                          if (!alvo) return;
                          executarPostAdm(
                            `/api/adm/monetizadores/${alvo}/pagamento`,
                            {
                              tipo: pagamentoModo,
                              valor: Number(pagamentoValor),
                              observacao: pagamentoObs,
                            },
                            pagamentoModo === 'pagamento'
                              ? 'Pagamento registrado com sucesso.'
                              : 'Bônus creditado com sucesso.'
                          );
                          setPagamentoValor('');
                          setPagamentoObs('');
                        }}
                        className="md:col-span-2 min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Coins className="w-5 h-5" />
                        <span>Confirmar Lançamento</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="text-lg font-black text-slate-950">
                    Histórico de Pagamentos e Bônus ({resumo.pagamentos.length})
                  </h3>
                  {resumo.pagamentos.length === 0 ? (
                    <p className="text-sm text-slate-600">Nenhum pagamento registrado ainda.</p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {resumo.pagamentos.map((pag) => (
                        <div
                          key={pag.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                        >
                          <div>
                            <p className="font-bold text-slate-950">
                              {pag.monetizadorNome} ·{' '}
                              {pag.tipo === 'bonus' ? 'Bônus creditado' : 'Pagamento Pix'}
                            </p>
                            {pag.observacao && (
                              <p className="text-slate-600">{pag.observacao}</p>
                            )}
                          </div>
                          <span className="font-black text-emerald-700 tabular-nums">
                            {formatarMoedaBRL(pag.valor)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              );
            })()}

            {/* 5. INDICAÇÕES */}
            {abaAtiva === 'indicacoes' && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-emerald-700" />
                    <h2 className="text-xl font-black text-slate-950">
                      Rede de Indicações ({indicacoesLista.length})
                    </h2>
                  </div>

                  {indicacoesLista.length === 0 ? (
                    <p className="text-sm text-slate-600">
                      Ainda não há cadastros com código de indicação vinculado.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {indicacoesLista.map(({ indicado, padrinho }) => (
                        <div
                          key={indicado.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                        >
                          <div>
                            <p className="font-extrabold text-slate-950">
                              Indicado: {indicado.nome} ({indicado.rotuloTipo} · {indicado.whatsapp})
                            </p>
                            {indicado.codigoIndicacao && (
                              <p className="text-xs font-bold text-slate-700">
                                Código dele:{' '}
                                <span className="font-mono font-black text-[#123366]">
                                  {indicado.codigoIndicacao}
                                </span>
                              </p>
                            )}
                            <p className="text-slate-700">
                              Indicado por:{' '}
                              <strong>{padrinho ? padrinho.nome : indicado.indicadoPor}</strong> ·
                              Código: {indicado.indicadoPor}
                            </p>
                          </div>
                          <span
                            className={`font-extrabold tabular-nums ${
                              indicado.indicacaoBonificada ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {indicado.ehMonetizador
                              ? indicado.indicacaoBonificada
                                ? '200 pontos creditados'
                                : 'Aguardando 1ª publicação'
                              : 'Cadastro indicado'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="text-lg font-black text-slate-950">
                    Códigos e Totais por Monetizador
                  </h3>
                  {resumo.monetizadores.length === 0 ? (
                    <p className="text-sm text-slate-600">Nenhum monetizador cadastrado.</p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {resumo.monetizadores.map((m) => (
                        <div
                          key={m.id}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                        >
                          <div>
                            <p className="font-bold text-slate-950">{m.nome}</p>
                            <p className="text-slate-600">Código: {m.codigoIndicacao}</p>
                          </div>
                          <span className="font-extrabold text-slate-900 tabular-nums">
                            {m.indicadosCount} indicados válidos
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 6. GERENCIAR PLANOS OURO E RUBI */}
            {abaAtiva === 'planos' && (
              <div className="space-y-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-600" />
                    <h2 className="text-xl font-black text-slate-950">
                      Configurar Planos Ouro e Rubi
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {planosEdit.map((plano, idx) => (
                      <div
                        key={plano.id}
                        className="border border-slate-200 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-black text-slate-950">{plano.nome}</h3>
                          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={plano.ativo}
                              onChange={(e) => {
                                const copia = [...planosEdit];
                                copia[idx] = { ...plano, ativo: e.target.checked };
                                setPlanosEdit(copia);
                              }}
                              className="w-4 h-4"
                            />
                            <span>Plano Ativo</span>
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Duração / Chamada
                          </label>
                          <input
                            type="text"
                            value={plano.duracao}
                            onChange={(e) => {
                              const copia = [...planosEdit];
                              copia[idx] = { ...plano, duracao: e.target.value };
                              setPlanosEdit(copia);
                            }}
                            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Valor Parcelado
                            </label>
                            <input
                              type="text"
                              value={plano.parcelado}
                              onChange={(e) => {
                                const copia = [...planosEdit];
                                copia[idx] = { ...plano, parcelado: e.target.value };
                                setPlanosEdit(copia);
                              }}
                              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Valor no Pix
                            </label>
                            <input
                              type="text"
                              value={plano.valorPix}
                              onChange={(e) => {
                                const copia = [...planosEdit];
                                copia[idx] = { ...plano, valorPix: e.target.value };
                                setPlanosEdit(copia);
                              }}
                              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      executarPostAdm(
                        '/api/adm/planos-config',
                        { planos: planosEdit },
                        'Planos Ouro e Rubi atualizados com sucesso.',
                        true
                      )
                    }
                    className="min-h-[48px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-base font-bold cursor-pointer"
                  >
                    Salvar Configurações dos Planos
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="text-lg font-black text-slate-950 flex flex-wrap items-center justify-between gap-2">
                    <span>Pedidos Recebidos e Acessos ({itensPlanosEAcessos.length})</span>
                    <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                      Painel Ativo
                    </span>
                  </h3>

                  {mensagemPedidoPlano && (
                    <div
                      role="status"
                      className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm sm:text-base font-bold flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>{mensagemPedidoPlano}</span>
                    </div>
                  )}

                  {erroPedidoPlano && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm sm:text-base font-bold"
                    >
                      {erroPedidoPlano}
                    </div>
                  )}

                  {itensPlanosEAcessos.length === 0 ? (
                    <p className="text-sm text-slate-600">
                      Nenhum pedido ou comércio com Plano Ouro ou Rubi encontrado ainda.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {itensPlanosEAcessos.map((item) => {
                        const ehAtivo = item.status === 'ativo';
                        const ehCancelado = item.status === 'cancelado';
                        const ehRubi = item.planoTipo === 'rubi';
                        const emProcessamento = Boolean(
                          item.pedidoId && processandoPedidoId === item.pedidoId
                        );
                        const repMatch = item.representanteCodigo
                          ? (resumo?.representantes || []).find(
                              (r) => r.codigo.toUpperCase() === item.representanteCodigo!.toUpperCase()
                            )
                          : null;
                        const dataFormatada = item.criadoEm
                          ? new Date(item.criadoEm).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '-';
                        return (
                          <div
                            key={item.chave}
                            className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                          >
                            <div className="space-y-1.5 text-sm">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-extrabold text-slate-950 text-base">
                                  {item.nomeComercio}
                                </p>
                                <span
                                  className={
                                    ehRubi
                                      ? 'px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-xs font-black'
                                      : 'px-2.5 py-0.5 rounded-md bg-amber-500 text-slate-950 text-xs font-black'
                                  }
                                >
                                  {item.planoNome}
                                </span>
                              </div>
                              <p className="text-slate-700">
                                {item.detalhePagamento} · WhatsApp: {item.whatsapp}
                              </p>
                              <p className="text-xs text-slate-500 font-medium">
                                {item.origem === 'pedido' ? 'Data do pedido:' : 'Cadastro/ativação:'}{' '}
                                {dataFormatada}
                              </p>
                              <p className="text-xs font-bold text-slate-700">
                                {ehAtivo ? (
                                  <span className="text-emerald-800">
                                    Início:{' '}
                                    {formatarDataStatusAdm(item.ativadoEm || item.criadoEm) || dataFormatada}
                                    {' · '}
                                    Vencimento:{' '}
                                    {formatarDataStatusAdm(item.vencimentoEm) ||
                                      (item.planoTipo === 'rubi' ? '12 meses' : '6 meses')}
                                  </span>
                                ) : (
                                  <span>
                                    Vencimento previsto:{' '}
                                    {formatarDataStatusAdm(item.vencimentoEm) ||
                                      (item.planoTipo === 'rubi' ? '12 meses após ativação' : '6 meses após ativação')}
                                  </span>
                                )}
                              </p>
                              <p className="font-bold text-slate-800">
                                Status do pagamento:{' '}
                                <span
                                  className={
                                    ehAtivo
                                      ? 'text-emerald-700'
                                      : ehCancelado
                                        ? 'text-red-700'
                                        : 'text-amber-700'
                                  }
                                >
                                  {ehAtivo
                                    ? 'Pago · Ativo'
                                    : ehCancelado
                                      ? 'Cancelado'
                                      : 'Pendente (aguardando pagamento / confirmação)'}
                                </span>
                              </p>

                              {item.codigoIndicacao && (
                                <p className="text-xs font-extrabold text-slate-800">
                                  Código dele:{' '}
                                  <span className="font-mono font-black text-[#123366]">
                                    {item.codigoIndicacao}
                                  </span>
                                </p>
                              )}

                              {(() => {
                                const origemInfo = formatarOrigemCadastroAdm(
                                  item.indicadoPor,
                                  item.representanteCodigo
                                );
                                return (
                                  <p
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black ${classeBadgeOrigemAdm(
                                      origemInfo.tipo
                                    )}`}
                                  >
                                    {item.representanteCodigo && (
                                      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                    )}
                                    <span>
                                      {origemInfo.texto}
                                      {repMatch?.nome ? ` (${repMatch.nome})` : ''}
                                    </span>
                                  </p>
                                );
                              })()}

                              <div className="pt-1 flex flex-wrap items-center gap-2">
                                {item.temLogin ? (
                                  <>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-black">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                      <span>
                                        Login criado
                                        {item.loginCriado ? `: ${item.loginCriado}` : ''}
                                      </span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => abrirModalAcesso(item)}
                                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-black cursor-pointer"
                                    >
                                      <KeyRound className="w-4 h-4 shrink-0" />
                                      <span>Redefinir senha</span>
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => abrirModalAcesso(item)}
                                    className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-black cursor-pointer"
                                  >
                                    <KeyRound className="w-4 h-4 shrink-0" />
                                    <span>Criar acesso do Comércio</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {item.origem === 'pedido' && item.pedidoId && !ehAtivo && !ehCancelado && (
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={Boolean(processandoPedidoId)}
                                  onClick={() =>
                                    atualizarStatusPedidoPlano(item.pedidoId!, 'ativo')
                                  }
                                  className="min-h-[42px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                                >
                                  {emProcessamento ? 'Confirmando...' : 'Confirmar Pago'}
                                </button>
                                <button
                                  type="button"
                                  disabled={Boolean(processandoPedidoId)}
                                  onClick={() =>
                                    atualizarStatusPedidoPlano(item.pedidoId!, 'cancelado')
                                  }
                                  className="min-h-[42px] px-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
                                >
                                  {emProcessamento ? 'Cancelando...' : 'Cancelar'}
                                </button>
                                <button
                                  type="button"
                                  disabled={Boolean(processandoPedidoId)}
                                  onClick={() =>
                                    setConfirmacaoPedidoPlano({ tipo: 'excluir', item })
                                  }
                                  className="min-h-[42px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                                >
                                  <Trash2 className="w-4 h-4 shrink-0" />
                                  <span>Excluir pedido</span>
                                </button>
                              </div>
                            )}

                            {ehAtivo && (
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={Boolean(processandoPedidoId)}
                                  onClick={() =>
                                    setConfirmacaoPedidoPlano({ tipo: 'cancelar_ativo', item })
                                  }
                                  className="min-h-[42px] px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 text-sm font-bold cursor-pointer disabled:opacity-60"
                                >
                                  Cancelar plano
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 7. GERENCIAR CUPOM DO DIA, ACHADOS, TOP 5 E SORTEIOS */}
            {abaAtiva === 'cupom_sorteio' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* CUPONS DE EMPRESAS + CUPOM DO DIA */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Ticket className="w-5 h-5 text-rose-600" />
                        <h2 className="text-xl font-black text-slate-950">
                          Cupons e Cupom do Dia
                        </h2>
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        {(resumo.cupons || []).length} total
                      </span>
                    </div>

                    {resumo.cupomDoDia ? (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                        <p className="text-xs font-black uppercase text-rose-800">
                          Cupom do Dia em destaque hoje (gira à meia-noite)
                        </p>
                        <p className="text-base font-black text-slate-950">
                          {resumo.cupomDoDia.desconto} · {resumo.cupomDoDia.comercioNome}
                        </p>
                        <p className="text-xs font-bold text-slate-700">
                          Código: <span className="font-mono">{resumo.cupomDoDia.codigo}</span> · Plano{' '}
                          {resumo.cupomDoDia.planoComercio === 'rubi' ? 'Rubi (Prioridade)' : 'Ouro'}
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600">
                        Nenhum cupom aprovado ativo hoje para o Cupom do Dia.
                      </div>
                    )}

                    {(resumo.cupons || []).length === 0 ? (
                      <p className="text-sm text-slate-600">
                        Nenhum cupom enviado pelas empresas pagantes ainda.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                        {(resumo.cupons || []).map((cp) => {
                          const st = cp.pausado ? 'pausado' : cp.statusAprovacao || 'aprovado';
                          return (
                            <div
                              key={cp.id}
                              className={`p-3 rounded-xl border space-y-2 ${
                                st === 'pendente'
                                  ? 'bg-amber-50 border-amber-300'
                                  : st === 'pausado'
                                    ? 'bg-slate-100 border-slate-300'
                                    : 'bg-emerald-50/60 border-emerald-200'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-black text-slate-950 truncate">
                                    {cp.comercioNome} ·{' '}
                                    <span className="text-rose-700">{cp.desconto}</span>
                                  </p>
                                  <p className="text-xs font-bold text-slate-700 truncate">
                                    {cp.titulo} · Código: <span className="font-mono">{cp.codigo}</span> · Até{' '}
                                    {cp.validade}
                                  </p>
                                  <p className="text-[11px] font-extrabold text-slate-600 mt-0.5">
                                    Plano {cp.planoComercio === 'rubi' ? 'Rubi' : 'Ouro'} · Status:{' '}
                                    {st === 'pendente'
                                      ? 'Pendente'
                                      : st === 'pausado'
                                        ? 'Pausado'
                                        : 'Aprovado'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {st !== 'aprovado' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void executarPostAdm(
                                        `/api/adm/cupons/${encodeURIComponent(cp.id)}/status`,
                                        { statusAprovacao: 'aprovado' },
                                        'Cupom aprovado no Portal!',
                                        true
                                      )
                                    }
                                    className="min-h-[36px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{st === 'pausado' ? 'Reativar' : 'Aprovar'}</span>
                                  </button>
                                )}
                                {st === 'aprovado' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void executarPostAdm(
                                        `/api/adm/cupons/${encodeURIComponent(cp.id)}/status`,
                                        { statusAprovacao: 'pausado' },
                                        'Cupom pausado!',
                                        true
                                      )
                                    }
                                    className="min-h-[36px] px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5" />
                                    <span>Pausar</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch(
                                      `/api/adm/cupons/${encodeURIComponent(cp.id)}`,
                                      {
                                        method: 'DELETE',
                                        headers: { Authorization: `Bearer ${tokenAdm}` },
                                      }
                                    );
                                    if (res.ok) {
                                      const data = (await res.json()) as ResumoAdm;
                                      setResumo(data);
                                      setMensagemAcao('Cupom excluído.');
                                      onPortalAtualizado();
                                    }
                                  }}
                                  className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Excluir</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* ACHADOS DE INDAIATUBA */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Tag className="w-5 h-5 text-orange-600" />
                        <h2 className="text-xl font-black text-slate-950">
                          Achados de Indaiatuba
                        </h2>
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        {(resumo.achados || []).length} total
                      </span>
                    </div>

                    {(resumo.achados || []).length === 0 ? (
                      <p className="text-sm text-slate-600">
                        Nenhum achado enviado pelas empresas pagantes ainda.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                        {(resumo.achados || []).map((ach) => {
                          const st = ach.statusAprovacao;
                          return (
                            <div
                              key={ach.id}
                              className={`p-3 rounded-xl border space-y-2 ${
                                st === 'pendente'
                                  ? 'bg-amber-50 border-amber-300'
                                  : st === 'pausado'
                                    ? 'bg-slate-100 border-slate-300'
                                    : 'bg-emerald-50/60 border-emerald-200'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <img
                                  src={ach.foto}
                                  alt={ach.titulo}
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-lg object-contain bg-[#0B3D24] p-0.5 border border-slate-200 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-black text-slate-950 truncate">
                                    {ach.titulo}
                                  </p>
                                  <p className="text-xs font-bold text-slate-700 truncate">
                                    {ach.comercioNome} ·{' '}
                                    <span className="text-rose-700">{ach.descontoPercentual}% OFF</span>
                                  </p>
                                  <p className="text-xs font-bold text-slate-700 tabular-nums">
                                    <span className="line-through text-slate-500 mr-1.5">
                                      {formatarMoedaBRL(ach.precoAntigo)}
                                    </span>
                                    <span className="text-emerald-800">
                                      {formatarMoedaBRL(ach.precoNovo)}
                                    </span>
                                    {' · Até '}
                                    {ach.validade}
                                  </p>
                                  <p className="text-[11px] font-extrabold text-slate-600 mt-0.5">
                                    Status:{' '}
                                    {st === 'pendente'
                                      ? 'Pendente'
                                      : st === 'pausado'
                                        ? 'Pausado'
                                        : 'Aprovado'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {st !== 'aprovado' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void executarPostAdm(
                                        `/api/adm/achados/${encodeURIComponent(ach.id)}/status`,
                                        { statusAprovacao: 'aprovado' },
                                        'Achado aprovado no Portal!',
                                        true
                                      )
                                    }
                                    className="min-h-[36px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{st === 'pausado' ? 'Reativar' : 'Aprovar'}</span>
                                  </button>
                                )}
                                {st === 'aprovado' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void executarPostAdm(
                                        `/api/adm/achados/${encodeURIComponent(ach.id)}/status`,
                                        { statusAprovacao: 'pausado' },
                                        'Achado pausado!',
                                        true
                                      )
                                    }
                                    className="min-h-[36px] px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5" />
                                    <span>Pausar</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch(
                                      `/api/adm/achados/${encodeURIComponent(ach.id)}`,
                                      {
                                        method: 'DELETE',
                                        headers: { Authorization: `Bearer ${tokenAdm}` },
                                      }
                                    );
                                    if (res.ok) {
                                      const data = (await res.json()) as ResumoAdm;
                                      setResumo(data);
                                      setMensagemAcao('Achado excluído.');
                                      onPortalAtualizado();
                                    }
                                  }}
                                  className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Excluir</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* TOP EMPRESAS DA SEMANA (SOMENTE LEITURA ADM) */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-600" />
                      <h2 className="text-xl font-black text-slate-950">
                        Top Empresas da Semana (Views reais)
                      </h2>
                    </div>
                    {resumo.semanaAtualInicio && (
                      <span className="text-xs font-bold text-slate-600">
                        Semana iniciada em {resumo.semanaAtualInicio} (zera toda segunda)
                      </span>
                    )}
                  </div>

                  {(resumo.topEmpresasSemana || []).length === 0 ? (
                    <p className="text-sm text-slate-600">
                      Nenhuma empresa pagante registrou visualizações nesta semana até o momento.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      {(resumo.topEmpresasSemana || []).map((item) => (
                        <div
                          key={item.comercioId}
                          className={`p-3 rounded-xl border space-y-1 ${
                            item.posicao === 1
                              ? 'bg-amber-50 border-amber-400'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <p className="text-xs font-black text-slate-700">
                            {item.posicao}º lugar · {item.plano === 'rubi' ? 'Rubi' : 'Ouro'}
                          </p>
                          <p className="text-sm font-black text-slate-950 truncate">{item.nome}</p>
                          <p className="text-xs font-bold text-emerald-800 tabular-nums">
                            {item.totalViews} views ({item.viewsPagina} página + {item.viewsAnuncios} anúncios)
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SORTEIO RELÂMPAGO */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-emerald-700" />
                    <h2 className="text-xl font-black text-slate-950">
                      Gerenciar Sorteio Relâmpago
                    </h2>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Prêmio de Hoje
                    </label>
                    <input
                      type="text"
                      value={sorteioPremio}
                      onChange={(e) => setSorteioPremio(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Horário do Sorteio
                    </label>
                    <input
                      type="text"
                      value={sorteioHorario}
                      onChange={(e) => setSorteioHorario(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        executarPostAdm(
                          '/api/adm/sorteio-relampago',
                          { premio: sorteioPremio, horario: sorteioHorario },
                          'Dados do Sorteio Relâmpago salvos!',
                          true
                        )
                      }
                      className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold cursor-pointer"
                    >
                      Salvar Prêmio e Horário
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        executarPostAdm(
                          '/api/adm/sorteio-relampago',
                          {
                            premio: sorteioPremio,
                            horario: sorteioHorario,
                            sortearAgora: true,
                          },
                          'Sorteio realizado!',
                          true
                        )
                      }
                      className="min-h-[48px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Sortear Ganhador Agora</span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-2 text-sm">
                    <p className="font-bold text-slate-800 tabular-nums">
                      Participantes inscritos hoje: {resumo.sorteioRelampago?.totalParticipantes || 0}
                    </p>
                    {resumo.sorteioRelampago?.ganhadorCodigo && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold">
                        Resultado do sorteio ({resumo.sorteioRelampago.sorteadoEm || 'Hoje'}):{' '}
                        <span className="font-mono">{resumo.sorteioRelampago.ganhadorCodigo}</span>
                      </div>
                    )}
                    {resumo.sorteioRelampago && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch('/api/adm/sorteio-relampago', {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${tokenAdm}` },
                          });
                          if (res.ok) {
                            const data = (await res.json()) as ResumoAdm;
                            setResumo(data);
                            setMensagemAcao('Sorteio Relâmpago desativado e ocultado da página inicial.');
                            await onPortalAtualizado();
                          }
                        }}
                        className="w-full min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
                      >
                        Desativar Sorteio Relâmpago
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {abaAtiva === 'comentarios_bloqueados' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="w-6 h-6 text-red-600 shrink-0" />
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-950">
                        Comentários Bloqueados pela IA
                      </h2>
                      <p className="text-sm text-slate-600">
                        Registro salvo no Supabase com texto, data e tipo do autor (Visitante ou
                        Cadastrado)
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5 tabular-nums">
                    {resumo.comentariosBloqueados?.length || 0} registro(s)
                  </span>
                </div>

                {!resumo.comentariosBloqueados || resumo.comentariosBloqueados.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm sm:text-base font-semibold text-slate-600">
                    Nenhum comentário foi bloqueado até agora.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {resumo.comentariosBloqueados.map((item) => {
                      const dataFmt = (() => {
                        try {
                          return new Intl.DateTimeFormat('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(item.criadoEm));
                        } catch {
                          return item.criadoEm;
                        }
                      })();

                      return (
                        <div
                          key={item.id}
                          className="p-4 rounded-xl bg-red-50/50 border border-red-200 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                                  item.tipoAutor === 'cadastrado'
                                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                    : 'bg-slate-200 text-slate-800 border border-slate-300'
                                }`}
                              >
                                {item.tipoAutor === 'cadastrado' ? 'Cadastrado' : 'Visitante'}
                              </span>
                              {item.tipoAutor === 'cadastrado' && item.autorNome && (
                                <span className="text-sm font-bold text-slate-900">
                                  {item.autorNome}
                                </span>
                              )}
                              {item.categoria && (
                                <span className="px-2 py-0.5 rounded-lg bg-red-100 text-red-900 text-xs font-bold">
                                  {item.categoria}
                                </span>
                              )}
                            </div>
                            <span className="text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
                              {dataFmt}
                            </span>
                          </div>

                          <p className="text-sm sm:text-base text-slate-950 font-semibold whitespace-pre-line break-words bg-white border border-red-100 rounded-lg px-3 py-2">
                            {item.texto}
                          </p>

                          {item.motivo && (
                            <p className="text-xs sm:text-sm font-medium text-red-800">
                              Motivo: {item.motivo}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {abaAtiva === 'vender' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-6 h-6 text-emerald-700 shrink-0" />
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-950">
                        Produtos de Moradores no Carrossel
                      </h2>
                      <p className="text-sm text-slate-600">
                        Anúncios pagos por moradores (3, 7 ou 15 dias) para girar no carrossel do topo. Aprove após o pagamento ou recuse com estorno do Pix.
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 tabular-nums">
                    {resumo.produtosVender?.length || 0} anúncio(s)
                  </span>
                </div>

                {!resumo.produtosVender || resumo.produtosVender.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm sm:text-base font-semibold text-slate-600">
                    Nenhum produto enviado por moradores até agora.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {resumo.produtosVender.map((prod) => {
                      const estaPago = Boolean(prod.pago) && !prod.estornado;
                      const diasPlano = prod.duracaoDias || 3;
                      const valorFormatado = numeroSeguroAdm(prod.valorNumerico || 9.9)
                        .toFixed(2)
                        .replace('.', ',');
                      return (
                        <div
                          key={prod.id}
                          className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/70 flex flex-col justify-between"
                        >
                          <div>
                            <div className="w-full aspect-[16/10] bg-slate-900 overflow-hidden">
                              <img
                                src={prod.foto}
                                alt={prod.titulo}
                                className="w-full h-full object-cover object-center block"
                              />
                            </div>
                            <div className="p-4 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                                      prod.vendido
                                        ? 'bg-slate-200 text-slate-800'
                                        : prod.statusAprovacao === 'aprovado'
                                        ? 'bg-emerald-100 text-emerald-900'
                                        : prod.statusAprovacao === 'rejeitado'
                                        ? 'bg-red-100 text-red-900'
                                        : 'bg-amber-100 text-amber-950'
                                    }`}
                                  >
                                    {prod.vendido
                                      ? 'Vendido'
                                      : prod.statusAprovacao === 'aprovado'
                                      ? 'Aprovado no Carrossel'
                                      : prod.statusAprovacao === 'rejeitado'
                                      ? 'Recusado'
                                      : 'Pendente'}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                                      prod.estornado
                                        ? 'bg-rose-100 text-rose-900'
                                        : estaPago
                                        ? 'bg-blue-100 text-blue-900'
                                        : 'bg-slate-200 text-slate-700'
                                    }`}
                                  >
                                    {prod.estornado
                                      ? 'Estornado'
                                      : estaPago
                                      ? `Pago (${prod.formaPagamento === 'cartao' ? 'Cartão' : 'Pix'})`
                                      : 'Aguardando pagamento'}
                                  </span>
                                </div>
                                <span className="text-xs font-bold text-slate-600">
                                  {prod.categoria} · {prod.bairro}
                                </span>
                              </div>
                              <h3 className="text-base font-black text-slate-950">{prod.titulo}</h3>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-base font-black text-emerald-700">{prod.preco}</p>
                                <span className="text-xs font-extrabold text-slate-700">
                                  {diasPlano} dias · R$ {valorFormatado}
                                </span>
                              </div>
                              {prod.descricao && (
                                <p className="text-xs text-slate-700 line-clamp-2">{prod.descricao}</p>
                              )}
                              <p className="text-xs font-semibold text-slate-600">
                                Morador: {prod.autorNome} · WhatsApp: {prod.whatsapp}
                              </p>
                              {prod.expiraEm && estaPago && prod.statusAprovacao === 'aprovado' && (
                                <p className="text-[11px] font-bold text-slate-500">
                                  Expira em: {dataSeguraBrAdm(prod.expiraEm)}
                                </p>
                              )}
                              {!estaPago && !prod.estornado && (
                                <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                                  Não aparece no Portal enquanto o pagamento não for confirmado.
                                </p>
                              )}
                              {prod.estornoErro && (
                                <p className="text-[11px] font-bold text-red-800 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1">
                                  Erro no estorno: {prod.estornoErro}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="px-4 pb-4 flex flex-wrap items-center gap-2">
                            {prod.statusAprovacao !== 'aprovado' && !prod.vendido && (
                              <button
                                type="button"
                                disabled={!estaPago}
                                onClick={() =>
                                  void executarPostAdm(
                                    `/api/adm/vender/${encodeURIComponent(prod.id)}/status`,
                                    { status: 'aprovado' },
                                    `Produto "${prod.titulo}" aprovado no carrossel do topo!`,
                                    true
                                  )
                                }
                                className="flex-1 min-h-[40px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-600 text-white text-xs font-black cursor-pointer disabled:cursor-not-allowed"
                              >
                                {estaPago ? 'Aprovar no Carrossel' : 'Aguardando pagamento'}
                              </button>
                            )}
                            {prod.statusAprovacao !== 'rejeitado' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void executarPostAdm(
                                    `/api/adm/vender/${encodeURIComponent(prod.id)}/status`,
                                    { status: 'rejeitado' },
                                    estaPago
                                      ? `Produto "${prod.titulo}" recusado e estorno solicitado.`
                                      : `Produto "${prod.titulo}" recusado.`,
                                    true
                                  )
                                }
                                className="min-h-[40px] px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black cursor-pointer"
                              >
                                {estaPago ? 'Recusar + Estornar Pix' : 'Recusar'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                void executarDeleteAdm(
                                  `/api/adm/vender/${encodeURIComponent(prod.id)}`,
                                  `Produto "${prod.titulo}" excluído.`,
                                  true
                                )
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Excluir</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {abaAtiva === 'denuncias' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Flag className="w-6 h-6 text-red-600 shrink-0" />
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-950">
                        Denúncias da Rede Social
                      </h2>
                      <p className="text-sm text-slate-600">
                        Veja denúncias de publicações, comentários e anúncios Vender. Exclua o conteúdo com 1 toque.
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5 tabular-nums">
                    {resumo.denunciasSociais?.length || 0} denúncia(s)
                  </span>
                </div>

                {!resumo.denunciasSociais || resumo.denunciasSociais.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm sm:text-base font-semibold text-slate-600">
                    Nenhuma denúncia recebida até agora.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {resumo.denunciasSociais.map((den) => (
                      <div
                        key={den.id}
                        className={`p-4 rounded-xl border space-y-2.5 ${
                          den.status === 'pendente'
                            ? 'bg-red-50/70 border-red-300'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                                den.status === 'pendente'
                                  ? 'bg-red-600 text-white'
                                  : den.status === 'removida'
                                  ? 'bg-slate-800 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {den.status === 'pendente'
                                ? 'Pendente'
                                : den.status === 'removida'
                                ? 'Conteúdo excluído'
                                : 'Ignorada'}
                            </span>
                            <span className="text-xs font-black uppercase text-slate-700">
                              {den.tipoAlvo === 'publicacao'
                                ? 'Publicação'
                                : den.tipoAlvo === 'comentario'
                                ? 'Comentário'
                                : 'Produto Vender'}
                            </span>
                            {den.autorAlvoNome && (
                              <span className="text-xs font-bold text-slate-900">
                                Autor: {den.autorAlvoNome}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            {formatarDataStatusAdm(den.criadoEm)}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-red-900">Motivo: {den.motivo}</p>

                        <p className="text-sm text-slate-900 bg-white border border-slate-200 rounded-lg px-3 py-2 break-words">
                          {den.trechoConteudo}
                        </p>

                        {den.status === 'pendente' && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                void executarDeleteAdm(
                                  `/api/adm/denuncias/${encodeURIComponent(den.id)}/remover-conteudo`,
                                  'Conteúdo denunciado excluído com sucesso.',
                                  true
                                )
                              }
                              className="min-h-[40px] px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Excluir conteúdo</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void executarPostAdm(
                                  `/api/adm/denuncias/${encodeURIComponent(den.id)}/ignorar`,
                                  {},
                                  'Denúncia marcada como resolvida/ignorada.'
                                )
                              }
                              className="min-h-[40px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              Ignorar
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {abaAtiva === 'servicos' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Wrench className="w-6 h-6 text-[#123366] shrink-0" />
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-950">
                        Serviços de Profissionais Autônomos
                      </h2>
                      <p className="text-sm text-slate-600">
                        Aprove, recuse, exclua, defina destaque Ouro/Rubi e veja os contatos no WhatsApp (visível só para ADM e dono)
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-[#123366] bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 tabular-nums">
                    {resumo.servicos?.length || 0} cadastrado(s)
                  </span>
                </div>

                {!resumo.servicos || resumo.servicos.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm sm:text-base font-semibold text-slate-600">
                    Nenhum serviço cadastrado ainda.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {resumo.servicos.map((srv) => {
                      const statusSrv: 'pendente' | 'aprovado' | 'rejeitado' =
                        srv.statusAprovacao === 'aprovado' || srv.statusAprovacao === 'rejeitado'
                          ? srv.statusAprovacao
                          : 'pendente';
                      const chaveSrv = `servico-${srv.id}`;
                      const salvandoSrv = processandoStatusKey === chaveSrv;
                      const bordaDivisoria =
                        statusSrv === 'aprovado'
                          ? 'border-emerald-200'
                          : statusSrv === 'rejeitado'
                            ? 'border-red-200'
                            : 'border-amber-200';

                      return (
                      <div
                        key={srv.id}
                        className={`p-4 rounded-2xl space-y-3 transition-colors ${classesCardStatusAdm(statusSrv)}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            {srv.foto ? (
                              <img
                                src={srv.foto}
                                alt={srv.nome}
                                referrerPolicy="no-referrer"
                                className="w-16 h-16 rounded-xl object-contain bg-[#0B3D24] p-0.5 border border-slate-300 shrink-0"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-xl bg-[#123366] text-amber-300 flex items-center justify-center shrink-0">
                                <Wrench className="w-7 h-7" />
                              </div>
                            )}
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <AvatarProfissional
                                  key={`${srv.id}-${srv.fotoProfissional || 'sem-foto'}`}
                                  nome={srv.nome}
                                  foto={srv.fotoProfissional}
                                  tamanho="sm"
                                  className="ring-1 ring-slate-200"
                                />
                                <p className="text-base font-black text-slate-950">{srv.nome}</p>
                                <span className="text-xs font-extrabold text-[#123366]">
                                  {srv.profissao === 'Outro' ? 'Outros' : srv.profissao}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-xs font-black ${classesSeloStatusAdm(statusSrv)}`}
                                >
                                  {rotuloStatusAprovacao(statusSrv)}
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-slate-700">
                                Bairros: {srv.bairros} · WhatsApp: {srv.whatsapp}
                                {srv.precoAPartir ? ` · A partir de ${srv.precoAPartir}` : ''}
                              </p>
                              <p className="text-sm text-slate-800">{srv.descricao}</p>
                              {srv.codigoIndicacao && (
                                <p className="text-xs font-extrabold text-slate-800">
                                  Código dele:{' '}
                                  <span className="font-mono font-black text-[#123366]">
                                    {srv.codigoIndicacao}
                                  </span>
                                </p>
                              )}
                              {(() => {
                                const origemInfo = formatarOrigemCadastroAdm(
                                  srv.indicadoPor,
                                  srv.representanteCodigo
                                );
                                return (
                                  <p
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${classeBadgeOrigemAdm(
                                      origemInfo.tipo
                                    )}`}
                                  >
                                    {origemInfo.texto}
                                  </p>
                                );
                              })()}
                              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-slate-700">
                                <span className="inline-flex items-center gap-1">
                                  <Camera className="w-3.5 h-3.5 text-[#123366]" />
                                  <span>
                                    {normalizarFotosServicoCliente(srv).length} de 4 fotos
                                  </span>
                                </span>
                                {srv.videoUrl && (
                                  <span className="inline-flex items-center gap-1 text-emerald-800">
                                    <Film className="w-3.5 h-3.5" />
                                    <span>
                                      Vídeo
                                      {srv.videoDuracaoSeg ? ` (${srv.videoDuracaoSeg}s)` : ''}
                                    </span>
                                  </span>
                                )}
                                {srv.pausado && (
                                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-white text-[11px] font-black">
                                    Pausado
                                  </span>
                                )}
                                <span className="text-slate-600">
                                  · {srv.temSenha ? 'Com senha' : 'Sem senha (1º acesso)'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div className="px-3 py-1.5 rounded-xl bg-[#123366] text-white text-xs sm:text-sm font-black tabular-nums">
                              {Number(srv.contatosWhatsapp || 0)}{' '}
                              {Number(srv.contatosWhatsapp || 0) === 1
                                ? 'contato WhatsApp'
                                : 'contatos WhatsApp'}
                            </div>
                            <div className="px-2.5 py-1 rounded-lg bg-white/90 border border-slate-300 text-slate-800 text-[11px] font-black tabular-nums inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5 text-[#123366]" />
                              <span>
                                {Number(srv.visualizacoes || 0)}{' '}
                                {Number(srv.visualizacoes || 0) === 1
                                  ? 'visualização'
                                  : 'visualizações'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className={`flex flex-wrap items-center gap-2 pt-2 border-t ${bordaDivisoria}`}>
                          <select
                            aria-label={`Plano de destaque de ${srv.nome}`}
                            value={srv.planoDestaque || 'basico'}
                            onChange={(e) =>
                              void executarPostAdm(
                                `/api/adm/servicos/${encodeURIComponent(srv.id)}/status`,
                                {
                                  statusAprovacao: statusSrv,
                                  planoDestaque: e.target.value,
                                },
                                `Plano de destaque de ${srv.nome} atualizado.`,
                                true
                              )
                            }
                            className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900"
                          >
                            <option value="basico">Plano Básico (Grátis)</option>
                            <option value="ouro">Destaque Ouro</option>
                            <option value="rubi">Destaque Rubi</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => abrirEditorMidiaServico(srv)}
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Camera className="w-4 h-4 shrink-0" />
                            <span>Editar fotos e vídeo</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setServicoRedefinirSenha(srv);
                              setNovaSenhaServico('');
                              setErroSenhaServico('');
                            }}
                            className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4 shrink-0" />
                            <span>Redefinir senha</span>
                          </button>

                          {statusSrv === 'aprovado' ? (
                            <button
                              type="button"
                              disabled
                              className="min-h-[40px] px-3.5 rounded-xl bg-emerald-700/70 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-not-allowed"
                            >
                              <Check className="w-4 h-4" />
                              <span>Aprovado</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={Boolean(processandoStatusKey)}
                              onClick={() =>
                                void executarAtualizacaoStatus({
                                  chave: chaveSrv,
                                  url: `/api/adm/servicos/${encodeURIComponent(srv.id)}/status`,
                                  corpo: { statusAprovacao: 'aprovado', planoDestaque: srv.planoDestaque },
                                  statusNovo: 'aprovado',
                                })
                              }
                              className="min-h-[40px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>
                                {salvandoSrv ? 'Salvando...' : 'Aprovar'}
                              </span>
                            </button>
                          )}

                          {statusSrv !== 'rejeitado' && (
                            <button
                              type="button"
                              disabled={Boolean(processandoStatusKey)}
                              onClick={() =>
                                void executarAtualizacaoStatus({
                                  chave: chaveSrv,
                                  url: `/api/adm/servicos/${encodeURIComponent(srv.id)}/status`,
                                  corpo: { statusAprovacao: 'rejeitado', planoDestaque: srv.planoDestaque },
                                  statusNovo: 'rejeitado',
                                })
                              }
                              className="min-h-[40px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>
                                {salvandoSrv ? 'Salvando...' : 'Recusar'}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={async () => {
                              if (!tokenAdm) return;
                              setMensagemAcao('');
                              setErroAcao('');
                              try {
                                const resp = await fetch(
                                  `/api/adm/servicos/${encodeURIComponent(srv.id)}`,
                                  {
                                    method: 'DELETE',
                                    headers: { Authorization: `Bearer ${tokenAdm}` },
                                  }
                                );
                                if (resp.status === 401) {
                                  onTokenChange('');
                                  return;
                                }
                                const payload = (await resp.json().catch(() => ({}))) as ResumoAdm & {
                                  erro?: string;
                                };
                                if (!resp.ok) {
                                  setErroAcao(payload.erro || 'Não foi possível excluir.');
                                  return;
                                }
                                setResumo(payload);
                                setMensagemAcao(`Serviço de ${srv.nome} excluído.`);
                                onPortalAtualizado();
                              } catch {
                                setErroAcao('Falha de conexão ao excluir serviço.');
                              }
                            }}
                            className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-red-100 border border-red-300 text-red-700 text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ABA: ESPECIALISTAS */}
            {abaAtiva === 'especialistas' && (() => {
              const listaEsp = Array.isArray(resumo?.especialistas) ? resumo.especialistas : [];
              const pendentesEsp = listaEsp.filter((e) => e.statusAprovacao === 'pendente').length;
              const aprovadosEsp = listaEsp.filter((e) => e.statusAprovacao === 'aprovado').length;
              const recusadosEsp = listaEsp.filter((e) => e.statusAprovacao === 'rejeitado').length;

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-slate-600">Total</p>
                      <p className="text-2xl font-black text-slate-950 tabular-nums">
                        {listaEsp.length}
                      </p>
                    </div>
                    <div className="bg-amber-50 border border-amber-400 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-amber-900">Pendente</p>
                      <p className="text-2xl font-black text-amber-700 tabular-nums">
                        {pendentesEsp}
                      </p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-400 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-emerald-900">Aprovado</p>
                      <p className="text-2xl font-black text-emerald-700 tabular-nums">
                        {aprovadosEsp}
                      </p>
                    </div>
                    <div className="bg-red-50 border border-red-300 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-red-900">Recusado</p>
                      <p className="text-2xl font-black text-red-700 tabular-nums">
                        {recusadosEsp}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-700" />
                        <h2 className="text-lg font-black text-slate-950">Especialistas</h2>
                      </div>
                      <span className="text-xs font-bold text-purple-800 bg-purple-50 border border-purple-200 px-3 py-1 rounded-lg">
                        Plano Especialista · R$ 179,40 Pix ou 6x R$ 29,90
                      </span>
                    </div>

                    {listaEsp.length === 0 ? (
                      <p className="text-sm font-semibold text-slate-600 py-6 text-center">
                        Nenhum especialista cadastrado ainda.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {listaEsp.map((esp) => {
                          const salvandoEsp = processandoStatusKey === `especialista-${esp.id}`;
                          return (
                            <div
                              key={esp.id}
                              className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${classesCardStatusAdm(
                                esp.statusAprovacao
                              )}`}
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                {esp.foto ? (
                                  <img
                                    src={esp.foto}
                                    alt={esp.nome}
                                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                                  />
                                ) : (
                                  <div className="w-14 h-14 rounded-full bg-purple-700 text-white font-black text-lg flex items-center justify-center shrink-0">
                                    {(esp.nome || 'E').slice(0, 1).toUpperCase()}
                                  </div>
                                )}
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-base font-black text-slate-950">
                                      {esp.nome}
                                    </p>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${classesSeloStatusAdm(
                                        esp.statusAprovacao
                                      )}`}
                                    >
                                      {rotuloStatusAprovacao(esp.statusAprovacao)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-sm font-bold text-slate-700">
                                    Área: {esp.area} · WhatsApp: {esp.whatsapp}
                                  </p>
                                  {esp.email && (
                                    <p className="text-xs font-semibold text-slate-700 truncate">
                                      E-mail de login: {esp.email}
                                    </p>
                                  )}
                                  {esp.descricao && (
                                    <p className="text-xs text-slate-700 line-clamp-2">
                                      {esp.descricao}
                                    </p>
                                  )}
                                  {(() => {
                                    const origemInfo = formatarOrigemCadastroAdm(
                                      esp.indicadoPor,
                                      esp.representanteCodigo
                                    );
                                    return (
                                      <p
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${classeBadgeOrigemAdm(
                                          origemInfo.tipo
                                        )}`}
                                      >
                                        {origemInfo.texto}
                                      </p>
                                    );
                                  })()}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={salvandoEsp || esp.statusAprovacao === 'aprovado'}
                                  onClick={() => void atualizarStatusEspecialista(esp.id, 'aprovar')}
                                  className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Check className="w-4 h-4" />
                                  <span>Aprovar Pagamento</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={salvandoEsp || esp.statusAprovacao === 'rejeitado'}
                                  onClick={() => void atualizarStatusEspecialista(esp.id, 'recusar')}
                                  className="min-h-[42px] px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span>Recusar</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* ABA: REPRESENTANTES */}
            {abaAtiva === 'representantes' && (() => {
              const reps = Array.isArray(resumo?.representantes) ? resumo.representantes : [];
              const comissoesBrutas = Array.isArray(resumo?.comissoesRepresentantes)
                ? resumo.comissoesRepresentantes
                : [];
              const comissoes = comissoesBrutas.filter(
                (c) => c && !ehComercioTesteFicticioAdm(c.comercioNome)
              );

              const totalAReceber = comissoes
                .filter((c) => c.status === 'a_receber')
                .reduce((acc, c) => acc + numeroSeguroAdm(c.valorComissao), 0);

              const agora = new Date();
              const mesAtual = agora.getMonth();
              const anoAtual = agora.getFullYear();
              const totalPagoMes = comissoes
                .filter((c) => {
                  if (c.status !== 'paga') return false;
                  const refIso = c.pagaEm || c.criadoEm;
                  if (!refIso) return false;
                  const dataPaga = new Date(refIso);
                  if (Number.isNaN(dataPaga.getTime())) return false;
                  return dataPaga.getMonth() === mesAtual && dataPaga.getFullYear() === anoAtual;
                })
                .reduce((acc, c) => acc + numeroSeguroAdm(c.valorComissao), 0);

              const repPorIdOuCod = (c: ComissaoRepresentante) => {
                const codCom = String(c.representanteCodigo || '').trim().toUpperCase();
                return reps.find(
                  (r) =>
                    (r.id && c.representanteId && r.id === c.representanteId) ||
                    (codCom && String(r.codigo || '').trim().toUpperCase() === codCom)
                );
              };

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-slate-600">Total a pagar a representantes</p>
                      <p className="text-2xl font-black text-amber-700 tabular-nums">
                        {formatarMoedaBRL(totalAReceber)}
                      </p>
                    </div>
                    <div className="bg-white border border-emerald-300 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-emerald-900">Total já pago no mês</p>
                      <p className="text-2xl font-black text-emerald-700 tabular-nums">
                        {formatarMoedaBRL(totalPagoMes)}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-slate-600">Representantes aprovados</p>
                      <p className="text-2xl font-black text-slate-950 tabular-nums">
                        {reps.filter((r) => r?.statusAprovacao === 'aprovado').length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-sm">
                      <p className="text-xs font-bold text-slate-600">Aguardando aprovação</p>
                      <p className="text-2xl font-black text-amber-700 tabular-nums">
                        {reps.filter((r) => r?.statusAprovacao === 'pendente').length}
                      </p>
                    </div>
                  </div>

                  {/* Lista de representantes */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Handshake className="w-5 h-5 text-[#123366]" />
                        <h2 className="text-lg font-black text-slate-950">
                          Representantes Cadastrados e Comissões
                        </h2>
                      </div>
                      <span className="text-xs font-bold text-[#123366] bg-slate-100 border border-slate-200 px-3 py-1 rounded-lg">
                        40% na 1ª venda e 40% na renovação (Ouro R$ 119,76 · Rubi R$ 239,52 após pagamento confirmado)
                      </span>
                    </div>

                    {reps.length === 0 ? (
                      <p className="text-sm font-semibold text-slate-600 py-4 text-center">
                        Nenhum representante cadastrado ainda.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {reps.map((rep, idxRep) => {
                          const repIdSeguro = String(rep?.id || `rep-${idxRep}`);
                          const repCodigoSeguro = String(rep?.codigo || '').trim().toUpperCase();
                          const repNomeSeguro = String(rep?.nome || 'Representante sem nome');
                          const chaveRep = `representante-${repIdSeguro}`;
                          const salvandoRep = processandoStatusKey === chaveRep;
                          const dataAprovRep = formatarDataStatusAdm(
                            rep?.aprovadoEm || datasAprovacaoLocal[chaveRep] || rep?.criadoEm
                          );
                          const dataRecusaRep = formatarDataStatusAdm(rep?.recusadoEm);
                          const cardRepClasses =
                            rep?.statusAprovacao === 'aprovado'
                              ? 'bg-emerald-50/80 border-2 border-emerald-400'
                              : rep?.statusAprovacao === 'rejeitado'
                                ? 'bg-red-50/80 border-2 border-red-300'
                                : 'bg-amber-50/80 border-2 border-amber-300';
                          const badgeRepClasses =
                            rep?.statusAprovacao === 'aprovado'
                              ? 'bg-emerald-600 text-white'
                              : rep?.statusAprovacao === 'rejeitado'
                                ? 'bg-red-600 text-white'
                                : 'bg-amber-500 text-slate-950';

                          const comsRep = comissoes.filter((c) => {
                            const codC = String(c.representanteCodigo || '').trim().toUpperCase();
                            return (
                              (repIdSeguro && c.representanteId === repIdSeguro) ||
                              (repCodigoSeguro && codC === repCodigoSeguro)
                            );
                          });
                          const aReceber = comsRep
                            .filter((c) => c.status === 'a_receber')
                            .reduce((acc, c) => acc + numeroSeguroAdm(c.valorComissao), 0);
                          const jaPago = comsRep
                            .filter((c) => c.status === 'paga')
                            .reduce((acc, c) => acc + numeroSeguroAdm(c.valorComissao), 0);
                          const comerciosReaisRep = (Array.isArray(rep?.comercios) ? rep.comercios : []).filter(
                            (c) => c && !ehComercioTesteFicticioAdm(c.nome)
                          );
                          const clientesIndicados = comerciosReaisRep.length;
                          const vendasConfirmadas = comsRep.length;

                          const whatsDigits = String(rep?.whatsapp || '').replace(/\D/g, '');
                          const urlWhats = whatsDigits
                            ? `https://wa.me/55${whatsDigits}?text=${encodeURIComponent(`Olá ${repNomeSeguro}, referente ao seu cadastro de Representante (${repCodigoSeguro || 'INDAIÁ VIEWS'}) no INDAIÁ VIEWS:`)}`
                            : '';
                          const abertoDetalhe = repDetalheId === repIdSeguro;

                          return (
                            <div
                              key={repIdSeguro}
                              className={`p-4 rounded-2xl space-y-3 transition-colors ${cardRepClasses}`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-base font-black text-slate-950">
                                      {repNomeSeguro}
                                    </h3>
                                    {repCodigoSeguro && rep?.statusAprovacao === 'aprovado' && (
                                      <span className="px-2.5 py-0.5 rounded-lg bg-[#123366] text-white text-xs font-black font-mono">
                                        {repCodigoSeguro}
                                      </span>
                                    )}
                                    <span
                                      className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${badgeRepClasses}`}
                                    >
                                      {rep?.statusAprovacao === 'aprovado'
                                        ? dataAprovRep
                                          ? `Aprovado · ${dataAprovRep}`
                                          : 'Aprovado'
                                        : rep?.statusAprovacao === 'rejeitado'
                                          ? dataRecusaRep
                                            ? `Recusado · ${dataRecusaRep}`
                                            : 'Recusado'
                                          : 'Pendente'}
                                    </span>
                                  </div>

                                  <div className="text-xs font-semibold text-slate-700 flex flex-wrap items-center gap-3">
                                    <span>WhatsApp: <strong className="text-slate-950">{rep?.whatsapp || '-'}</strong></span>
                                    <span>Região: <strong className="text-slate-950">{rep?.regiao || 'Indaiatuba'}</strong></span>
                                  </div>
                                  {rep?.codigoIndicacao && (
                                    <p className="text-xs font-extrabold text-slate-800">
                                      Código dele:{' '}
                                      <span className="font-mono font-black text-[#123366]">
                                        {rep.codigoIndicacao}
                                      </span>
                                    </p>
                                  )}
                                  {(() => {
                                    const origemInfo = formatarOrigemCadastroAdm(
                                      rep?.indicadoPor,
                                      rep?.representanteCodigo
                                    );
                                    return (
                                      <p
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${classeBadgeOrigemAdm(
                                          origemInfo.tipo
                                        )}`}
                                      >
                                        {origemInfo.texto}
                                      </p>
                                    );
                                  })()}

                                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                    <span className="text-xs font-bold text-slate-800 bg-white/80 px-2.5 py-1 rounded-lg border border-slate-200">
                                      Chave Pix:{' '}
                                      <strong className="font-mono text-slate-950 select-all">
                                        {rep?.chavePix || 'Não informada'}
                                      </strong>
                                    </span>
                                    {rep?.chavePix && (
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          try {
                                            await navigator.clipboard.writeText(String(rep.chavePix));
                                            setCopiadoPixId(repIdSeguro);
                                            setPixCopiaErroId(null);
                                            setTimeout(() => setCopiadoPixId(null), 2500);
                                          } catch {
                                            setPixCopiaErroId(repIdSeguro);
                                            setTimeout(() => setPixCopiaErroId(null), 3500);
                                          }
                                        }}
                                        className="min-h-[32px] px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Copy className="w-3 h-3" />
                                        <span>
                                          {copiadoPixId === repIdSeguro
                                            ? 'Pix copiado!'
                                            : pixCopiaErroId === repIdSeguro
                                              ? 'Selecione a chave ao lado'
                                              : 'Copiar Pix'}
                                        </span>
                                      </button>
                                    )}
                                    {urlWhats && (
                                      <a
                                        href={urlWhats}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="min-h-[32px] px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer no-underline"
                                      >
                                        <MessageCircle className="w-3.5 h-3.5" />
                                        <span>WhatsApp</span>
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center shrink-0">
                                  <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                                    <p className="text-[11px] font-bold text-slate-500">Clientes</p>
                                    <p className="text-sm font-black text-slate-950 tabular-nums">
                                      {clientesIndicados}
                                    </p>
                                  </div>
                                  <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                                    <p className="text-[11px] font-bold text-slate-500">Vendas</p>
                                    <p className="text-sm font-black text-slate-950 tabular-nums">
                                      {vendasConfirmadas}
                                    </p>
                                  </div>
                                  <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 shadow-xs">
                                    <p className="text-[11px] font-bold text-amber-900">A receber</p>
                                    <p className="text-sm font-black text-amber-800 tabular-nums">
                                      {formatarMoedaBRL(aReceber)}
                                    </p>
                                  </div>
                                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 shadow-xs">
                                    <p className="text-[11px] font-bold text-emerald-900">Já pago</p>
                                    <p className="text-sm font-black text-emerald-800 tabular-nums">
                                      {formatarMoedaBRL(jaPago)}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                                <div className="flex flex-wrap items-center gap-2">
                                  {rep?.statusAprovacao === 'pendente' && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                        onClick={() =>
                                          void executarAtualizacaoStatus({
                                            chave: chaveRep,
                                            url: `/api/adm/representantes/${encodeURIComponent(repIdSeguro)}/status`,
                                            corpo: {
                                              statusAprovacao: 'aprovado',
                                              codigo: repCodigoSeguro,
                                              login: rep?.login || rep?.email,
                                            },
                                            statusNovo: 'aprovado',
                                          })
                                        }
                                        className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>{salvandoRep ? 'Salvando...' : 'Aprovar'}</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                        onClick={() =>
                                          void executarAtualizacaoStatus({
                                            chave: chaveRep,
                                            url: `/api/adm/representantes/${encodeURIComponent(repIdSeguro)}/status`,
                                            corpo: {
                                              statusAprovacao: 'rejeitado',
                                              codigo: repCodigoSeguro,
                                              login: rep?.login || rep?.email,
                                            },
                                            statusNovo: 'rejeitado',
                                          })
                                        }
                                        className="min-h-[38px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <XCircle className="w-3.5 h-3.5" />
                                        <span>{salvandoRep ? 'Salvando...' : 'Recusar'}</span>
                                      </button>
                                    </>
                                  )}

                                  {rep?.statusAprovacao === 'aprovado' && (
                                    <button
                                      type="button"
                                      disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                      onClick={() =>
                                        void executarAtualizacaoStatus({
                                          chave: chaveRep,
                                          url: `/api/adm/representantes/${encodeURIComponent(repIdSeguro)}/status`,
                                          corpo: {
                                            statusAprovacao: 'pendente',
                                            codigo: repCodigoSeguro,
                                            login: rep?.login || rep?.email,
                                          },
                                          statusNovo: 'pendente',
                                        })
                                      }
                                      className="min-h-[38px] px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Undo2 className="w-3.5 h-3.5" />
                                      <span>{salvandoRep ? 'Salvando...' : 'Desfazer'}</span>
                                    </button>
                                  )}

                                  {rep?.statusAprovacao === 'rejeitado' && (
                                    <button
                                      type="button"
                                      disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                      onClick={() =>
                                        void executarAtualizacaoStatus({
                                          chave: chaveRep,
                                          url: `/api/adm/representantes/${encodeURIComponent(repIdSeguro)}/status`,
                                          corpo: {
                                            statusAprovacao: 'aprovado',
                                            codigo: repCodigoSeguro,
                                            login: rep?.login || rep?.email,
                                          },
                                          statusNovo: 'aprovado',
                                        })
                                      }
                                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>{salvandoRep ? 'Salvando...' : 'Reativar'}</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    disabled={Boolean(processandoStatusKey) || excluindoCadastro}
                                    onClick={() =>
                                      setConfirmacaoExcluirCadastro({
                                        tipo: 'representante',
                                        id: repIdSeguro,
                                        nome: repNomeSeguro,
                                        codigo: repCodigoSeguro,
                                        login: rep?.login || rep?.email,
                                      })
                                    }
                                    className="min-h-[38px] px-3.5 rounded-xl bg-white hover:bg-red-100 border border-red-300 text-red-700 disabled:opacity-60 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Excluir</span>
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setRepDetalheId(abertoDetalhe ? null : repIdSeguro)
                                  }
                                  className="min-h-[38px] px-4 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>
                                    {abertoDetalhe
                                      ? 'Ocultar vendas'
                                      : `Ver vendas e comissões (${comsRep.length})`}
                                  </span>
                                </button>
                              </div>

                              {/* Painel de detalhes do representante tocado */}
                              {abertoDetalhe && (
                                <div className="mt-4 pt-4 border-t border-slate-200 bg-white rounded-xl p-4 space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="text-sm font-black text-slate-950">
                                      Vendas e comissões de {repNomeSeguro}
                                      {repCodigoSeguro ? ` (${repCodigoSeguro})` : ''}
                                    </h4>
                                    {aReceber > 0 && (
                                      <button
                                        type="button"
                                        disabled={processandoComissaoAdm}
                                        onClick={() =>
                                          setConfirmacaoPagamentoComissao({
                                            modo: 'tudo',
                                            repId: repIdSeguro,
                                            repNome: repNomeSeguro,
                                            valorTotal: aReceber,
                                            quantidade: comsRep.filter((c) => c.status === 'a_receber').length,
                                          })
                                        }
                                        className="min-h-[36px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Pagar tudo ({formatarMoedaBRL(aReceber)})</span>
                                      </button>
                                    )}
                                  </div>

                                  {comerciosReaisRep.length > 0 && (
                                    <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                                      <span className="font-bold text-slate-800">Comércios vinculados ({comerciosReaisRep.length}):</span>{' '}
                                      {comerciosReaisRep.map((c) => c.nome || 'Comércio').join(', ')}
                                    </div>
                                  )}

                                  {comsRep.length === 0 ? (
                                    <p className="text-xs text-slate-500 py-3 text-center font-medium">
                                      Nenhuma venda registrada por este representante ainda.
                                    </p>
                                  ) : (
                                    <div className="space-y-2">
                                      {comsRep.map((com, idxCom) => {
                                        const ehPago = com.status === 'paga';
                                        const dataVenda = dataSeguraBrAdm(com.criadoEm);
                                        const dataPago = ehPago && com.pagaEm ? dataSeguraBrAdm(com.pagaEm) : '';
                                        const planoLabel = String(com.plano || 'ouro').toUpperCase();
                                        const tipoLabel =
                                          com.tipoVenda === 'renovacao'
                                            ? 'Renovação (40%)'
                                            : '1ª venda (40%)';
                                        const valorPlanoNum = numeroSeguroAdm(com.valorPlano);
                                        const valorComissaoNum = numeroSeguroAdm(com.valorComissao);
                                        const comNome = String(com.comercioNome || 'Comércio');
                                        return (
                                          <div
                                            key={com.id || `com-${idxCom}`}
                                            className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                                              ehPago
                                                ? 'bg-emerald-50/60 border-emerald-200'
                                                : 'bg-amber-50/60 border-amber-300'
                                            }`}
                                          >
                                            <div className="space-y-0.5 min-w-0">
                                              <p className="text-xs font-black text-slate-950">
                                                Comércio: <span className="font-extrabold">{comNome}</span> · Plano {planoLabel}
                                              </p>
                                              <p className="text-[11px] font-semibold text-slate-600">
                                                Data: {dataVenda} · {tipoLabel}
                                                {valorPlanoNum > 0 ? ` · Plano: ${formatarMoedaBRL(valorPlanoNum)}` : ''} · Comissão:{' '}
                                                <strong className="text-slate-950">
                                                  {formatarMoedaBRL(valorComissaoNum)}
                                                </strong>
                                                {dataPago && dataPago !== '-' ? ` · Pago em ${dataPago}` : ''}
                                              </p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                              {ehPago ? (
                                                <span className="px-3 py-1 rounded-lg bg-emerald-200 text-emerald-950 text-xs font-black">
                                                  Pago
                                                </span>
                                              ) : (
                                                <>
                                                  <span className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950 text-xs font-black">
                                                    A pagar
                                                  </span>
                                                  <button
                                                    type="button"
                                                    disabled={processandoComissaoAdm}
                                                    onClick={() =>
                                                      setConfirmacaoPagamentoComissao({
                                                        modo: 'uma',
                                                        comissaoId: com.id,
                                                        comercioNome: comNome,
                                                        valor: valorComissaoNum,
                                                      })
                                                    }
                                                    className="min-h-[34px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black cursor-pointer"
                                                  >
                                                    Marcar como paga
                                                  </button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Histórico geral de comissões */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-black text-slate-950">
                        Histórico de comissões ({comissoes.length})
                      </h3>
                      <span className="text-xs font-semibold text-slate-600">
                        Comissões geradas automaticamente quando o ADM confirma o pagamento do plano
                      </span>
                    </div>

                    {comissoes.length === 0 ? (
                      <p className="text-sm font-medium text-slate-500 py-4 text-center">
                        Nenhuma comissão registrada até o momento.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {comissoes.map((com, idxCom) => {
                          const ehPago = com.status === 'paga';
                          const repDono = repPorIdOuCod(com);
                          const dataVenda = dataSeguraBrAdm(com.criadoEm);
                          const dataPago = ehPago && com.pagaEm ? dataSeguraBrAdm(com.pagaEm) : '';
                          const planoLabel = String(com.plano || 'ouro').toUpperCase();
                          const tipoLabel =
                            com.tipoVenda === 'renovacao' ? 'Renovação (40%)' : '1ª venda (40%)';
                          const valorComissaoNum = numeroSeguroAdm(com.valorComissao);
                          const comNome = String(com.comercioNome || 'Comércio');
                          const repLabel = repDono?.nome
                            ? `${repDono.nome} (${repDono.codigo || com.representanteCodigo || ''})`
                            : com.representanteCodigo || '-';

                          return (
                            <div
                              key={`hist-${com.id || idxCom}`}
                              className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                                ehPago
                                  ? 'bg-emerald-50/50 border-emerald-200'
                                  : 'bg-amber-50/60 border-amber-300'
                              }`}
                            >
                              <div className="space-y-0.5 min-w-0">
                                <p className="text-xs font-black text-slate-950">
                                  {comNome} · Plano {planoLabel} ·{' '}
                                  <span className="text-[#123366]">{repLabel}</span>
                                </p>
                                <p className="text-[11px] font-semibold text-slate-600">
                                  {tipoLabel} · Data: {dataVenda} · Comissão:{' '}
                                  <strong className="text-slate-950">
                                    {formatarMoedaBRL(valorComissaoNum)}
                                  </strong>
                                  {dataPago && dataPago !== '-' ? ` · Pago em ${dataPago}` : ''}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                {ehPago ? (
                                  <span className="px-3 py-1 rounded-lg bg-emerald-200 text-emerald-950 text-xs font-black">
                                    Pago
                                  </span>
                                ) : (
                                  <>
                                    <span className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950 text-xs font-black">
                                      A pagar
                                    </span>
                                    <button
                                      type="button"
                                      disabled={processandoComissaoAdm}
                                      onClick={() =>
                                        setConfirmacaoPagamentoComissao({
                                          modo: 'uma',
                                          comissaoId: com.id,
                                          comercioNome: comNome,
                                          valor: valorComissaoNum,
                                        })
                                      }
                                      className="min-h-[34px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black cursor-pointer"
                                    >
                                      Marcar como paga
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {abaAtiva === 'criadores' && (
              <AbaAdmCriadores
                criadores={resumo?.criadoresLocais || []}
                pedidos={resumo?.pedidosCriadores || []}
                executarPostAdm={executarPostAdm}
              />
            )}

            {abaAtiva === 'tarefas' && (
              <AbaAdmTarefas
                tarefas={resumo?.tarefasDivulgacao || []}
                envios={resumo?.enviosTarefas || []}
                tokenAdm={tokenAdm}
                onTokenChange={onTokenChange}
                onAtualizarResumo={(dados) => setResumo(dados as ResumoAdm)}
                executarPostAdm={executarPostAdm}
              />
            )}

            {abaAtiva === 'bonus_comercio' && (
              <AbaAdmBonusComercio
                bonus={resumo?.bonusComercio || []}
                executarPostAdm={executarPostAdm}
              />
            )}

            {abaAtiva === 'criar_video' && (
              <CriadorVideoPortal
                modo="adm"
                tokenAdm={tokenAdm}
                nomeInicial="INDAIÁ VIEWS"
                onTokenAdmInvalido={handleTokenAdmInvalido}
                onAbrirMeusVideos={() => setAbaAtiva('meus_videos')}
                onVideoGerado={() => {
                  onPortalAtualizado();
                }}
                onVideoPublicado={() => {
                  onPortalAtualizado();
                }}
                onVideoExcluido={() => {
                  onPortalAtualizado();
                }}
              />
            )}

            {abaAtiva === 'meus_videos' && (
              <SecaoAdmVideosRubi
                tokenAdm={tokenAdm}
                onTokenInvalido={handleTokenAdmInvalido}
                onPortalAtualizado={onPortalAtualizado}
                onAbrirCriarVideo={() => setAbaAtiva('criar_video')}
              />
            )}

            {abaAtiva === 'noticias' && (
              <SecaoAdmNoticias
                tokenAdm={tokenAdm}
                onAtualizarPortal={onPortalAtualizado}
              />
            )}

            {abaAtiva === 'capa_inicio' && (
              <SecaoAdmCapaInicio
                tokenAdm={tokenAdm}
                onAtualizarPortal={onPortalAtualizado}
              />
            )}

            {abaAtiva === 'destaques' && (
              <SecaoAdmDestaques
                tokenAdm={tokenAdm}
                onAtualizarPortal={onPortalAtualizado}
              />
            )}

            {abaAtiva === 'dinho' && (
              <SecaoAdmDinho
                tokenAdm={tokenAdm}
                onTokenInvalido={() => onTokenChange('')}
              />
            )}

            {abaAtiva === 'empregos' && (
              <SecaoAdmEmpregos
                tokenAdm={tokenAdm}
                onTokenInvalido={() => onTokenChange('')}
              />
            )}

            {abaAtiva === 'zerar_cadastros' && (() => {
              const listaRepresentantes = Array.isArray(resumo?.representantes)
                ? resumo.representantes
                : [];
              const listaPedidosPlanos = Array.isArray(resumo?.pedidosPlanos)
                ? resumo.pedidosPlanos
                : [];
              const listaComissoes = Array.isArray(resumo?.comissoesRepresentantes)
                ? resumo.comissoesRepresentantes
                : [];
              const totalComissoesAtual = listaComissoes.reduce(
                (acc, c) => acc + numeroSeguroAdm(c?.valorComissao),
                0
              );

              const itensResumoApagados = resultadoZerarCadastros
                ? [
                    {
                      rotulo: 'Comércios',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.comercios),
                    },
                    {
                      rotulo: 'Monetizadores',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.monetizadores),
                    },
                    {
                      rotulo: 'Colunistas',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.colunistas),
                    },
                    {
                      rotulo: 'Representantes',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.representantes),
                    },
                    {
                      rotulo: 'Outros usuários',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.outrosUsuarios),
                    },
                    {
                      rotulo: 'Pedidos Ouro e Rubi',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.pedidosPlanos),
                    },
                    {
                      rotulo: 'Comissões',
                      qtd: numeroSeguroAdm(
                        resultadoZerarCadastros.apagados?.comissoesRepresentantes
                      ),
                    },
                    {
                      rotulo: 'Publicações',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.publicacoes),
                    },
                    {
                      rotulo: 'Indicações',
                      qtd: numeroSeguroAdm(resultadoZerarCadastros.apagados?.indicacoes),
                    },
                    {
                      rotulo: 'Cupons e Sorteios',
                      qtd:
                        numeroSeguroAdm(resultadoZerarCadastros.apagados?.cuponsResgates) +
                        numeroSeguroAdm(resultadoZerarCadastros.apagados?.sorteiosParticipacoes),
                    },
                  ]
                : [];

              const totalAprovarTodosAtual = Array.isArray(itensAprovacaoTodos)
                ? itensAprovacaoTodos.length
                : 0;

              return (
                <section className="space-y-5">
                  <div className="bg-white border-2 border-red-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                        <ShieldAlert className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-lg sm:text-xl font-black text-slate-950">
                          Ferramenta Zerar Cadastros
                        </h2>
                        <p className="text-sm text-slate-700 font-medium">
                          Remove no Supabase e no cache do servidor todos os cadastros para
                          recomeçar do zero, liberando os mesmos e-mails, logins e WhatsApps.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2">
                        <p className="text-sm font-black text-red-950">
                          O que será apagado:
                        </p>
                        <ul className="text-xs sm:text-sm text-red-900 space-y-1 font-medium list-disc pl-4">
                          <li>Todos os usuários exceto ADM (Comércio, Monetizador e Colunista)</li>
                          <li>Todos os cadastros em Representantes</li>
                          <li>Pedidos de planos Ouro e Rubi e comissões registradas</li>
                          <li>Pontos, saldos, indicações, publicações, resgates de cupons e sorteios</li>
                          <li>Sessões ativas de Comércio, Monetizador e Representante</li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                        <p className="text-sm font-black text-emerald-950">
                          O que será preservado:
                        </p>
                        <ul className="text-xs sm:text-sm text-emerald-900 space-y-1 font-medium list-disc pl-4">
                          <li>Conta ADM e seu acesso atual ao Painel ADM</li>
                          <li>Configurações do Portal, categorias e estrutura</li>
                          <li>Planos Ouro e Rubi, preços configurados e Pix do Portal</li>
                          <li>Configurações de Cupom do Dia e Sorteio Relâmpago</li>
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-bold text-slate-600">Aprovar Cadastros (Todos)</p>
                        <p className="text-lg font-black text-slate-950">
                          {totalAprovarTodosAtual}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-bold text-slate-600">Pendentes</p>
                        <p className="text-lg font-black text-slate-950">{pendentesCount}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-bold text-slate-600">Representantes</p>
                        <p className="text-lg font-black text-slate-950">
                          {listaRepresentantes.length}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-bold text-slate-600">Pedidos Ouro/Rubi</p>
                        <p className="text-lg font-black text-slate-950">
                          {listaPedidosPlanos.length}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
                        <p className="text-xs font-bold text-slate-600">Comissões</p>
                        <p className="text-lg font-black text-slate-950">
                          {formatarMoedaBRL(totalComissoesAtual)}
                        </p>
                      </div>
                    </div>

                    {erroZerarCadastros && (
                      <div
                        role="alert"
                        className="p-4 rounded-xl bg-red-50 border-2 border-red-300 space-y-2.5"
                      >
                        <p className="text-sm font-black text-red-950">
                          Não foi possível concluir a limpeza total (nada foi confirmado como zerado):
                        </p>
                        <p className="text-sm font-bold text-red-900">{erroZerarCadastros}</p>
                        {falhasZerarCadastros.length > 0 && (
                          <ul className="space-y-1 pt-1">
                            {falhasZerarCadastros.map((f, idx) => (
                              <li
                                key={`${f.tabela}-${idx}`}
                                className="text-xs sm:text-sm font-mono bg-white border border-red-200 rounded-lg px-3 py-1.5 text-red-950"
                              >
                                <strong>Tabela {f.tabela}:</strong> {f.erro}
                              </li>
                            ))}
                          </ul>
                        )}
                        {sobraramZerarCadastros.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            <p className="text-xs font-black text-red-950 uppercase">
                              Registros que ainda sobraram e motivo:
                            </p>
                            <ul className="space-y-1">
                              {sobraramZerarCadastros.map((s, idx) => (
                                <li
                                  key={`${s.tabela}-${s.id}-${idx}`}
                                  className="text-xs sm:text-sm bg-white border border-red-200 rounded-lg px-3 py-2 text-red-950"
                                >
                                  <strong>[{s.tabela}] {s.nome}</strong>
                                  {s.detalhe ? ` (${s.detalhe})` : ''} — {s.motivo}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {resultadoZerarCadastros && (
                      <div
                        role="status"
                        className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-300 space-y-3"
                      >
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm sm:text-base font-black text-emerald-950">
                              {resultadoZerarCadastros.mensagem}
                            </p>
                            <p className="text-xs font-semibold text-emerald-800">
                              Concluído e conferido em {resultadoZerarCadastros.realizadoEm} ·
                              Sessões antigas de Comércio, Monetizador e Representante encerradas.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {itensResumoApagados.map((item) => (
                            <div
                              key={item.rotulo}
                              className="bg-white border border-emerald-200 rounded-xl p-2.5"
                            >
                              <p className="text-[11px] font-bold text-slate-600">{item.rotulo}</p>
                              <p className="text-base font-black text-emerald-900">
                                {item.qtd} apagado{item.qtd === 1 ? '' : 's'}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="text-xs sm:text-sm font-bold text-emerald-950 bg-white border border-emerald-200 rounded-xl px-3.5 py-2.5">
                          Conferência atual: Aprovar Cadastros Todos {totalAprovarTodosAtual} (só
                          ADM) · Pendentes {pendentesCount} · Representantes{' '}
                          {listaRepresentantes.length} · Pedidos {listaPedidosPlanos.length} ·
                          Comissões {formatarMoedaBRL(totalComissoesAtual)}
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-600 font-semibold">
                        Ao clicar, será exigida a digitação da palavra <strong>ZERAR</strong> antes
                        de executar.
                      </p>
                      <button
                        type="button"
                        disabled={zerandoCadastros}
                        onClick={() => {
                          setErroZerarCadastros('');
                          setFalhasZerarCadastros([]);
                          setSobraramZerarCadastros([]);
                          setTextoConfirmacaoZerar('');
                          setModalZerarAberto(true);
                        }}
                        className="min-h-[48px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm sm:text-base font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
                      >
                        <Trash2 className="w-5 h-5 shrink-0" />
                        <span>Zerar todos os cadastros</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}
          </TabErrorBoundaryAdm>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={() => (onSairAdm ? onSairAdm() : onTokenChange(''))}
            className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-800 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {modalAcessoAlvo && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-acesso-comercio"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="titulo-modal-acesso-comercio"
                  className="text-lg font-black text-slate-950"
                >
                  {modalAcessoAlvo.temLogin
                    ? 'Redefinir senha do Comércio'
                    : 'Criar acesso do Comércio'}
                </h3>
                <p className="text-sm text-slate-600 font-medium">
                  {modalAcessoAlvo.nomeComercio} · {modalAcessoAlvo.planoNome}
                </p>
              </div>
              <button
                type="button"
                onClick={fecharModalAcesso}
                aria-label="Fechar janela"
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {credenciaisSalvas ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-2">
                  <p className="text-sm font-black text-emerald-950 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>
                      {modalAcessoAlvo.temLogin ? 'Senha redefinida!' : 'Acesso criado!'}
                    </span>
                  </p>
                  <p className="text-xs text-emerald-900">
                    Copie e envie para o cliente entrar em Entrar como Comércio:
                  </p>
                  <div className="bg-white border border-emerald-200 rounded-xl p-3 space-y-1.5 text-sm">
                    <p className="text-slate-700">
                      <span className="font-bold text-slate-950">Login:</span>{' '}
                      <span className="font-mono font-bold select-all">
                        {credenciaisSalvas.login}
                      </span>
                    </p>
                    <p className="text-slate-700">
                      <span className="font-bold text-slate-950">Senha:</span>{' '}
                      <span className="font-mono font-bold select-all">
                        {credenciaisSalvas.senha}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copiarCredenciais}
                    className="flex-1 min-h-[46px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <span>
                      {copiadoCredenciais ? 'Copiado!' : 'Copiar login e senha'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={fecharModalAcesso}
                    className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={salvarAcessoComercio} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="campo-login-comercio-adm"
                    className="block text-sm font-bold text-slate-900"
                  >
                    Login do comércio
                  </label>
                  <input
                    id="campo-login-comercio-adm"
                    type="text"
                    required
                    value={acessoLogin}
                    onChange={(e) => setAcessoLogin(e.target.value)}
                    placeholder="ex.: race-indaiatuba"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-slate-950 text-base font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <p className="text-xs text-slate-500">
                    Use letras sem acento, números, ponto, traço ou sublinhado.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="campo-senha-comercio-adm"
                    className="block text-sm font-bold text-slate-900"
                  >
                    Senha temporária
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="campo-senha-comercio-adm"
                      type="text"
                      required
                      minLength={6}
                      value={acessoSenha}
                      onChange={(e) => setAcessoSenha(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="flex-1 min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-slate-950 text-base font-mono font-bold focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setAcessoSenha(gerarSenhaTemporaria())}
                      className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-950 text-sm font-black cursor-pointer shrink-0"
                    >
                      Gerar
                    </button>
                  </div>
                </div>

                {erroModalAcesso && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
                  >
                    {erroModalAcesso}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={salvandoAcesso}
                    className="flex-1 min-h-[46px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-black cursor-pointer disabled:opacity-60"
                  >
                    {salvandoAcesso ? 'Salvando...' : 'Salvar acesso'}
                  </button>
                  <button
                    type="button"
                    disabled={salvandoAcesso}
                    onClick={fecharModalAcesso}
                    className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {confirmacaoPedidoPlano && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            if (!processandoPedidoId) setConfirmacaoPedidoPlano(null);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-950">
                {confirmacaoPedidoPlano.tipo === 'excluir'
                  ? 'Tem certeza que deseja excluir este pedido?'
                  : 'Tem certeza que deseja cancelar este plano ativo?'}
              </h3>
              <p className="text-sm text-slate-700 font-medium">
                {confirmacaoPedidoPlano.tipo === 'excluir' ? (
                  <>
                    Isso remove apenas este pedido pendente de{' '}
                    <strong>{confirmacaoPedidoPlano.item.nomeComercio}</strong> (
                    {confirmacaoPedidoPlano.item.planoNome}) do Supabase. Não apaga comércio,
                    login, plano ativo, vídeos, catálogos nem anúncios.
                  </>
                ) : (
                  <>
                    O plano ativo de{' '}
                    <strong>{confirmacaoPedidoPlano.item.nomeComercio}</strong> (
                    {confirmacaoPedidoPlano.item.planoNome}) será cancelado. O comércio volta para
                    sem plano e bloqueia Criar, sem apagar publicações, vídeos, catálogos ou login.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={Boolean(processandoPedidoId)}
                onClick={() => {
                  if (confirmacaoPedidoPlano.tipo === 'excluir') {
                    void excluirPedidoPendente(confirmacaoPedidoPlano.item);
                  } else {
                    void cancelarPlanoAtivo(confirmacaoPedidoPlano.item);
                  }
                }}
                className={`flex-1 min-h-[46px] px-4 rounded-xl text-white text-sm font-black cursor-pointer disabled:opacity-60 ${
                  confirmacaoPedidoPlano.tipo === 'excluir'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {processandoPedidoId
                  ? 'Processando...'
                  : confirmacaoPedidoPlano.tipo === 'excluir'
                    ? 'Sim, excluir pedido'
                    : 'Sim, cancelar plano'}
              </button>
              <button
                type="button"
                disabled={Boolean(processandoPedidoId)}
                onClick={() => setConfirmacaoPedidoPlano(null)}
                className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmacaoExcluirCadastro && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            if (!excluindoCadastro) setConfirmacaoExcluirCadastro(null);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-950">
                Tem certeza que deseja excluir este cadastro?
              </h3>
              <p className="text-sm text-slate-700 font-medium">
                {confirmacaoExcluirCadastro.rotuloPapel &&
                (confirmacaoExcluirCadastro.totalPapeisPessoa || 1) > 1 ? (
                  <>
                    Somente o papel <strong>{confirmacaoExcluirCadastro.rotuloPapel}</strong> de{' '}
                    <strong>{confirmacaoExcluirCadastro.nome}</strong> será removido; os demais
                    papéis permanecem intactos.
                  </>
                ) : (
                  <>
                    O cadastro de <strong>{confirmacaoExcluirCadastro.nome}</strong>
                    {confirmacaoExcluirCadastro.codigo
                      ? ` (${confirmacaoExcluirCadastro.codigo})`
                      : ''}{' '}
                    será removido da lista de aprovações no Supabase.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={excluindoCadastro}
                onClick={() => void executarExclusaoCadastro()}
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black cursor-pointer disabled:opacity-60"
              >
                {excluindoCadastro ? 'Excluindo...' : 'Sim, excluir cadastro'}
              </button>
              <button
                type="button"
                disabled={excluindoCadastro}
                onClick={() => setConfirmacaoExcluirCadastro(null)}
                className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}
      {confirmacaoPagamentoComissao && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            if (!processandoComissaoAdm) setConfirmacaoPagamentoComissao(null);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-950">
                {confirmacaoPagamentoComissao.modo === 'tudo'
                  ? 'Confirmar pagamento de todas as comissões?'
                  : 'Marcar comissão como paga?'}
              </h3>
              <p className="text-sm text-slate-700 font-medium">
                {confirmacaoPagamentoComissao.modo === 'tudo' ? (
                  <>
                    Você confirma o pagamento de{' '}
                    <strong>{confirmacaoPagamentoComissao.quantidade}</strong>{' '}
                    comissão(ões) pendente(s) de{' '}
                    <strong>{confirmacaoPagamentoComissao.repNome}</strong> no total de{' '}
                    <strong>{formatarMoedaBRL(confirmacaoPagamentoComissao.valorTotal)}</strong>?
                  </>
                ) : (
                  <>
                    Confirmar pagamento da comissão de{' '}
                    <strong>{formatarMoedaBRL(confirmacaoPagamentoComissao.valor)}</strong>{' '}
                    referente a <strong>{confirmacaoPagamentoComissao.comercioNome}</strong>?
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={processandoComissaoAdm}
                onClick={async () => {
                  const alvo = confirmacaoPagamentoComissao;
                  setProcessandoComissaoAdm(true);
                  try {
                    if (alvo.modo === 'tudo') {
                      await executarPostAdm(
                        `/api/adm/representantes/${encodeURIComponent(alvo.repId)}/pagar-tudo`,
                        {},
                        `Todas as comissões de ${alvo.repNome} foram marcadas como pagas!`
                      );
                    } else {
                      await executarPostAdm(
                        `/api/adm/comissoes-representantes/${encodeURIComponent(alvo.comissaoId)}/pagar`,
                        {},
                        `Comissão de ${formatarMoedaBRL(alvo.valor)} marcada como paga!`
                      );
                    }
                  } finally {
                    setProcessandoComissaoAdm(false);
                    setConfirmacaoPagamentoComissao(null);
                  }
                }}
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer disabled:opacity-60"
              >
                {processandoComissaoAdm ? 'Salvando...' : 'Sim, confirmar pagamento'}
              </button>
              <button
                type="button"
                disabled={processandoComissaoAdm}
                onClick={() => setConfirmacaoPagamentoComissao(null)}
                className="min-h-[46px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
      {modalZerarAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-zerar-cadastros"
          onClick={() => {
            if (!zerandoCadastros) setModalZerarAberto(false);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border-2 border-red-200 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="titulo-modal-zerar-cadastros"
                    className="text-lg font-black text-slate-950"
                  >
                    Confirmar limpeza total
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium">
                    Esta ação apaga permanentemente todos os cadastros, pedidos, comissões, pontos
                    e publicações no Supabase.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={zerandoCadastros}
                onClick={() => setModalZerarAberto(false)}
                aria-label="Fechar janela"
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={executarZerarCadastros} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="campo-confirmacao-zerar-adm"
                  className="block text-sm font-bold text-slate-900"
                >
                  Digite <span className="font-mono font-black text-red-700">ZERAR</span> para
                  confirmar:
                </label>
                <input
                  id="campo-confirmacao-zerar-adm"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={textoConfirmacaoZerar}
                  onChange={(e) => {
                    setTextoConfirmacaoZerar(e.target.value);
                    if (erroZerarCadastros) setErroZerarCadastros('');
                  }}
                  placeholder="ZERAR"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border-2 border-slate-300 text-slate-950 text-base font-mono font-black tracking-wider focus:outline-none focus:border-red-600"
                />
              </div>

              {erroZerarCadastros && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
                >
                  {erroZerarCadastros}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  disabled={zerandoCadastros || textoConfirmacaoZerar.trim() !== 'ZERAR'}
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {zerandoCadastros ? 'Apagando no Supabase...' : 'Confirmar e zerar tudo'}
                </button>
                <button
                  type="button"
                  disabled={zerandoCadastros}
                  onClick={() => setModalZerarAberto(false)}
                  className="min-h-[48px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {servicoEditandoMidia && (
        <div
          className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`Editar fotos e vídeo de ${servicoEditandoMidia.nome}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !salvandoMidiaServico) {
              setServicoEditandoMidia(null);
            }
          }}
        >
          <div className="w-full max-w-2xl max-h-[92vh] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-lg font-black text-slate-950 truncate">
                  Editar fotos e vídeo — {servicoEditandoMidia.nome}
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  {servicoEditandoMidia.profissao === 'Outro'
                    ? 'Outros'
                    : servicoEditandoMidia.profissao}{' '}
                  · Atualize até 4 fotos (escolha a capa) e 1 vídeo de até 60 segundos sem recadastrar.
                </p>
              </div>
              <button
                type="button"
                disabled={salvandoMidiaServico}
                onClick={() => setServicoEditandoMidia(null)}
                aria-label="Fechar editor"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <EditorFotoProfissional
                foto={editMidiaFotoProfissional}
                onChange={setEditMidiaFotoProfissional}
                nome={servicoEditandoMidia.nome}
                desabilitado={salvandoMidiaServico}
              />

              <EditorMidiaServico
                fotos={editMidiaFotos}
                onFotosChange={setEditMidiaFotos}
                videoUrl={editMidiaRemoverVideo ? '' : editMidiaVideoUrl}
                videoDuracaoSeg={editMidiaRemoverVideo ? undefined : editMidiaVideoDuracao}
                onVideoChange={(url, dur) => {
                  if (!url) {
                    setEditMidiaVideoUrl('');
                    setEditMidiaVideoDuracao(undefined);
                    setEditMidiaRemoverVideo(true);
                  } else {
                    setEditMidiaVideoUrl(url);
                    setEditMidiaVideoDuracao(dur);
                    setEditMidiaRemoverVideo(false);
                  }
                }}
                desabilitado={salvandoMidiaServico}
                compacto
              />

              {erroMidiaServico && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
                >
                  {erroMidiaServico}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                disabled={salvandoMidiaServico}
                onClick={() => setServicoEditandoMidia(null)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={salvandoMidiaServico}
                onClick={() => void salvarMidiaServicoAdm()}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer disabled:opacity-60"
              >
                {salvandoMidiaServico ? 'Salvando fotos e vídeo...' : 'Salvar fotos e vídeo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {servicoRedefinirSenha && (
        <div
          className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`Redefinir senha de ${servicoRedefinirSenha.nome}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !salvandoSenhaServico) {
              setServicoRedefinirSenha(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-black text-slate-950 truncate">
                  Redefinir senha — {servicoRedefinirSenha.nome}
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Login do profissional: {servicoRedefinirSenha.whatsapp}
                </p>
              </div>
              <button
                type="button"
                disabled={salvandoSenhaServico}
                onClick={() => setServicoRedefinirSenha(null)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={salvarRedefinirSenhaServico} className="p-5 space-y-4">
              <div>
                <label
                  htmlFor="adm-nova-senha-srv"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Nova senha (mínimo 6 caracteres)
                </label>
                <input
                  id="adm-nova-senha-srv"
                  type="text"
                  required
                  minLength={6}
                  autoFocus
                  value={novaSenhaServico}
                  onChange={(e) => setNovaSenhaServico(e.target.value)}
                  placeholder="Ex: 123456"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
                <p className="text-[11px] text-slate-600 mt-1">
                  Ao salvar, eventuais sessões abertas desse profissional serão desconectadas para usar a nova senha.
                </p>
              </div>

              {erroSenhaServico && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
                >
                  {erroSenhaServico}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  disabled={salvandoSenhaServico}
                  onClick={() => setServicoRedefinirSenha(null)}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoSenhaServico}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer disabled:opacity-60"
                >
                  {salvandoSenhaServico ? 'Salvando...' : 'Salvar nova senha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
