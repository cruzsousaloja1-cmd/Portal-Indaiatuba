import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Compass,
  Eye,
  Flag,
  Gift,
  Heart,
  ImagePlus,
  Loader2,
  MapPin,
  MessageCircle,
  MoreVertical,
  Pencil,
  PenSquare,
  Plus,
  Send,
  Share2,
  Store,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import {
  AjustadorFotoModal,
  CampoFotoFullBleed,
  lerArquivoImagemDataUrl,
} from './AjustadorFotoModal';
import { ehFotoEmpresaValida } from './EmpresaFotoOuIniciais';
import type { AlvoDenunciaSocial } from './ModalDenunciaSocial';
import {
  TIPOS_POST_FEED,
  ehComercioPagoConfirmado,
  ehContaPortalOuAdm,
  ehPublicacaoSistemaOuLixoCliente,
  formatarWhatsappLink,
  type Comercio,
  type ContaUsuarioSaldo,
  type MonetizadorPerfil,
  type Publicacao,
  type TipoPostFeed,
} from '../types';

export interface SecaoFeedCidadeProps {
  publicacoes: Publicacao[];
  comercios: Comercio[];
  curtidasUsuarioIds: string[];
  usuarioLogado: boolean;
  tokenUsuario?: string;
  contaAtiva: MonetizadorPerfil | ContaUsuarioSaldo | null;
  onIrCadastroMonetizador: () => void;
  onAbrirMinhaConta?: () => void;
  onAbrirAnunciarCarrossel?: () => void;
  onAbrirPerfilPessoa: (identificador: string) => void;
  onVerEmpresa: (comercio: Comercio) => void;
  onAlternarCurtida: (publicacaoId: string) => void;
  onEnviarComentario: (
    publicacaoId: string,
    texto: string
  ) => Promise<{
    ganhouMissaoHoje?: boolean;
    pontosMissao?: number;
    pontosComentarioPost?: number;
  }>;
  onEditarComentario?: (
    publicacaoId: string,
    comentarioId: string,
    texto: string
  ) => Promise<void>;
  onExcluirComentario?: (publicacaoId: string, comentarioId: string) => Promise<void>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onPublicacaoCriada: (payload: {
    publicacao?: Publicacao;
    monetizador?: MonetizadorPerfil;
    contaSaldo?: ContaUsuarioSaldo;
  }) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
  ehAdm?: boolean;
  onEditarMinhaPublicacao?: (
    pub: Publicacao,
    editado: {
      titulo: string;
      texto: string;
      midiaTipo: 'foto' | 'video' | 'nenhum';
      midiaUrl: string;
      videoUrl?: string;
    }
  ) => Promise<void>;
  onExcluirAdmPublicacao?: (publicacaoId: string) => Promise<void>;
  abrirComposerNonce?: number;
}

export function formatarTempoAtras(iso?: string): string {
  if (!iso) return 'agora';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return 'agora';
  const diffSeg = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSeg < 60) return 'agora';
  const min = Math.floor(diffSeg / 60);
  if (min < 60) return `${min} min atrás`;
  const horas = Math.floor(min / 60);
  if (horas < 24) return `${horas} h atrás`;
  const dias = Math.floor(horas / 24);
  if (dias < 30) return `${dias} d atrás`;
  try {
    return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return 'recente';
  }
}

export function formatarTempoRestante24h(iso?: string): string {
  const DURACAO_24H_MS = 24 * 60 * 60 * 1000;
  if (!iso) return 'Restam 24h';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return 'Restam 24h';
  const restanteMs = Math.max(0, DURACAO_24H_MS - (Date.now() - ms));
  if (restanteMs <= 0) return 'Expirando agora';
  const totalMin = Math.ceil(restanteMs / 60000);
  const horas = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (horas <= 0) return `Restam ${totalMin}min`;
  if (mins === 0) return `Restam ${horas}h`;
  return `Restam ${horas}h ${mins}min`;
}

function rotuloTipoPost(pub: Publicacao): string {
  if (pub.tipoPostFeed) {
    const achado = TIPOS_POST_FEED.find((t) => t.id === pub.tipoPostFeed);
    if (achado) return achado.rotulo;
  }
  if (pub.tipo === 'voz_do_povo') return 'Voz do Povo';
  if (pub.tipo === 'video') return 'Vídeo';
  if (pub.tipo === 'colunista') return 'Coluna';
  if (pub.tipo === 'comercio' || pub.tipo === 'anuncio') return 'Comércio Local';
  return 'Feed da Cidade';
}

function iniciaisNome(nome: string): string {
  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length === 0) return 'IN';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

function ehUrlLogoPortalFeed(url?: string): boolean {
  const u = (url || '').trim().toLowerCase();
  if (!u) return false;
  return (
    u.includes('logo-indaia') ||
    u.includes('og-inda-news') ||
    u.includes('/icon.svg') ||
    u.includes('pwa-192x192') ||
    u.includes('pwa-512x512')
  );
}

export const AvatarFullBleedAutor: React.FC<{
  nome: string;
  foto?: string;
  tamanho?: 'sm' | 'md';
}> = ({ nome, foto, tamanho = 'md' }) => {
  const [erroFoto, setErroFoto] = useState(false);
  const valida = ehFotoEmpresaValida(foto) && !ehUrlLogoPortalFeed(foto) && !erroFoto;
  const classeTam = tamanho === 'sm' ? 'w-9 h-9 rounded-lg' : 'w-12 h-12 rounded-xl';

  return (
    <div
      className={`${classeTam} overflow-hidden shrink-0 bg-[#0B3D24] text-white flex items-center justify-center font-black text-xs select-none border border-slate-200`}
    >
      {valida ? (
        <img
          src={foto}
          alt={nome}
          onError={() => setErroFoto(true)}
          className="w-full h-full object-cover object-center block"
        />
      ) : (
        <span>{iniciaisNome(nome)}</span>
      )}
    </div>
  );
};

interface FeedPostCardProps {
  pub: Publicacao;
  curtidaPorMim: boolean;
  usuarioLogado: boolean;
  contaAtivaId?: string;
  codigoIndUsuario?: string;
  onIrCadastroMonetizador: () => void;
  onAbrirPerfilPessoa: (identificador: string) => void;
  onAlternarCurtida: (publicacaoId: string) => void;
  onEnviarComentario: (
    publicacaoId: string,
    texto: string
  ) => Promise<{
    ganhouMissaoHoje?: boolean;
    pontosMissao?: number;
    pontosComentarioPost?: number;
  }>;
  onEditarComentario?: (
    publicacaoId: string,
    comentarioId: string,
    texto: string
  ) => Promise<void>;
  onExcluirComentario?: (publicacaoId: string, comentarioId: string) => Promise<void>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
  ehAdm?: boolean;
  onEditarMinhaPublicacao?: (
    pub: Publicacao,
    editado: {
      titulo: string;
      texto: string;
      midiaTipo: 'foto' | 'video' | 'nenhum';
      midiaUrl: string;
      videoUrl?: string;
    }
  ) => Promise<void>;
  onExcluirAdmPublicacao?: (publicacaoId: string) => Promise<void>;
  euSigoAutor?: boolean;
  alterandoSeguirAutor?: boolean;
  onAlternarSeguirAutor?: (identificadorAutor: string) => void;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({
  pub,
  curtidaPorMim,
  usuarioLogado,
  contaAtivaId,
  codigoIndUsuario,
  onIrCadastroMonetizador,
  onAbrirPerfilPessoa,
  onAlternarCurtida,
  onEnviarComentario,
  onEditarComentario,
  onExcluirComentario,
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onExcluirMinhaPublicacao,
  ehAdm = false,
  onEditarMinhaPublicacao,
  onExcluirAdmPublicacao,
  euSigoAutor = false,
  alterandoSeguirAutor = false,
  onAlternarSeguirAutor,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const vistaRef = useRef(false);
  const editVideoRef = useRef<HTMLInputElement | null>(null);
  const [comentariosAbertos, setComentariosAbertos] = useState(false);
  const [textoComentario, setTextoComentario] = useState('');
  const [enviandoCom, setEnviandoCom] = useState(false);
  const [erroCom, setErroCom] = useState('');
  const [menuComAbertoId, setMenuComAbertoId] = useState<string | null>(null);
  const [comEditandoId, setComEditandoId] = useState<string | null>(null);
  const [comEditTexto, setComEditTexto] = useState('');
  const [salvandoComEdit, setSalvandoComEdit] = useState(false);
  const [comExcluirConfirmId, setComExcluirConfirmId] = useState<string | null>(null);
  const [excluindoComId, setExcluindoComId] = useState<string | null>(null);
  const [avisoAcao, setAvisoAcao] = useState('');
  const [erroAcao, setErroAcao] = useState('');
  const [avisoAuthLogin, setAvisoAuthLogin] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [menuPontinhosAberto, setMenuPontinhosAberto] = useState(false);
  const [confirmarExclusaoAberto, setConfirmarExclusaoAberto] = useState(false);
  const [editorAberto, setEditorAberto] = useState(false);
  const [editTitulo, setEditTitulo] = useState(pub.titulo || '');
  const [editTexto, setEditTexto] = useState(pub.texto || '');
  const [editFoto, setEditFoto] = useState(pub.midiaTipo === 'foto' ? pub.midiaUrl || '' : '');
  const [editVideoUrl, setEditVideoUrl] = useState(
    pub.midiaTipo === 'video' ? pub.videoUrl || pub.midiaUrl || '' : ''
  );
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');

  useEffect(() => {
    const el = cardRef.current;
    if (!el || vistaRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !vistaRef.current) {
          vistaRef.current = true;
          onRegistrarVisualizacao(pub.id);
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [pub.id, onRegistrarVisualizacao]);

  const identificadorAutor = pub.usuarioId || pub.comercioId || pub.autorNome;
  const ehMeuPost = Boolean(
    usuarioLogado &&
      contaAtivaId &&
      (pub.usuarioId === contaAtivaId || pub.comercioId === contaAtivaId)
  );
  const temVideo =
    pub.midiaTipo === 'video' && Boolean(pub.videoUrl || pub.midiaUrl) && !pub.videoInvalido;
  const urlFoto = !temVideo && ehFotoEmpresaValida(pub.midiaUrl) ? pub.midiaUrl : '';
  const bairroExibido = pub.autorBairro || pub.bairro || 'Indaiatuba';

  const handleCurtir = () => {
    if (!usuarioLogado) {
      setAvisoAuthLogin(true);
      return;
    }
    setAvisoAuthLogin(false);
    onAlternarCurtida(pub.id);
  };

  const handleAbrirComentar = () => {
    setComentariosAbertos((v) => !v);
    if (!usuarioLogado) {
      setAvisoAuthLogin(true);
    }
  };

  const handleEnviarComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado) {
      setAvisoAuthLogin(true);
      return;
    }
    const limpo = textoComentario.trim();
    if (!limpo) return;
    setEnviandoCom(true);
    setErroCom('');
    try {
      const res = await onEnviarComentario(pub.id, limpo);
      setTextoComentario('');
      const partesMsg: string[] = ['Comentário publicado!'];
      if (res.pontosComentarioPost && res.pontosComentarioPost > 0) {
        partesMsg.push(`+${res.pontosComentarioPost} pts nesta postagem.`);
      } else if (res.ganhouMissaoHoje && res.pontosMissao) {
        partesMsg.push(`+${res.pontosMissao} pts hoje.`);
      }
      setAvisoAcao(partesMsg.join(' '));
      window.setTimeout(() => setAvisoAcao(''), 4000);
    } catch (err) {
      setErroCom(err instanceof Error ? err.message : 'Não foi possível enviar o comentário.');
    } finally {
      setEnviandoCom(false);
    }
  };

  const handleSalvarEdicaoComentario = async (e: React.FormEvent, comentarioId: string) => {
    e.preventDefault();
    if (!onEditarComentario) return;
    const limpo = comEditTexto.trim();
    if (!limpo) {
      setErroCom('O comentário não pode ficar vazio.');
      return;
    }
    setSalvandoComEdit(true);
    setErroCom('');
    try {
      await onEditarComentario(pub.id, comentarioId, limpo);
      setComEditandoId(null);
      setComEditTexto('');
      setAvisoAcao('Comentário atualizado!');
      window.setTimeout(() => setAvisoAcao(''), 3500);
    } catch (err) {
      setErroCom(
        err instanceof Error ? err.message : 'Não foi possível editar o comentário.'
      );
    } finally {
      setSalvandoComEdit(false);
    }
  };

  const handleConfirmarExcluirComentario = async (comentarioId: string) => {
    if (!onExcluirComentario) return;
    setExcluindoComId(comentarioId);
    setErroCom('');
    try {
      await onExcluirComentario(pub.id, comentarioId);
      setComExcluirConfirmId(null);
      setAvisoAcao('Comentário excluído.');
      window.setTimeout(() => setAvisoAcao(''), 3000);
    } catch (err) {
      setComExcluirConfirmId(null);
      setErroCom(
        err instanceof Error ? err.message : 'Não foi possível excluir o comentário.'
      );
    } finally {
      setExcluindoComId(null);
    }
  };

  const handleCompartilhar = async () => {
    try {
      const res = await onCompartilharPublicacao(pub);
      if (res.pontosCreditados && res.pontosCreditados > 0) {
        setAvisoAcao(
          `Compartilhado com seu código ${codigoIndUsuario || ''}! +${res.pontosCreditados} pts.`
        );
      } else {
        setAvisoAcao(
          codigoIndUsuario
            ? `Link copiado com seu código ${codigoIndUsuario}!`
            : 'Publicação compartilhada!'
        );
      }
      window.setTimeout(() => setAvisoAcao(''), 4000);
    } catch {
      // ignora
    }
  };

  const handleExcluirConfirmado = async () => {
    setExcluindo(true);
    setErroAcao('');
    try {
      if (ehMeuPost && onExcluirMinhaPublicacao) {
        await onExcluirMinhaPublicacao(pub.id);
      } else if (ehAdm && onExcluirAdmPublicacao) {
        await onExcluirAdmPublicacao(pub.id);
      } else {
        throw new Error('Você não tem permissão para excluir esta publicação.');
      }
      setConfirmarExclusaoAberto(false);
    } catch (err) {
      setConfirmarExclusaoAberto(false);
      setErroAcao(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível excluir a publicação agora. Tente novamente.'
      );
    } finally {
      setExcluindo(false);
    }
  };

  const abrirEditorInline = () => {
    setMenuPontinhosAberto(false);
    setEditTitulo(pub.titulo || '');
    setEditTexto(pub.texto || '');
    setEditFoto(pub.midiaTipo === 'foto' ? pub.midiaUrl || '' : '');
    setEditVideoUrl(pub.midiaTipo === 'video' ? pub.videoUrl || pub.midiaUrl || '' : '');
    setErroEdicao('');
    setEditorAberto(true);
  };

  const aoSelecionarVideoEdicao = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    if (!arq.type.startsWith('video/')) {
      setErroEdicao('Envie um arquivo de vídeo válido (MP4 ou WebM).');
      return;
    }
    if (arq.size > 18 * 1024 * 1024) {
      setErroEdicao('O vídeo deve ter no máximo 18 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditVideoUrl(reader.result);
        setEditFoto('');
        setErroEdicao('');
      }
    };
    reader.onerror = () => setErroEdicao('Não foi possível ler o vídeo.');
    reader.readAsDataURL(arq);
    e.target.value = '';
  };

  const salvarEdicaoInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onEditarMinhaPublicacao) return;
    const textoLimpo = editTexto.trim();
    if (!textoLimpo) {
      setErroEdicao('A descrição não pode ficar vazia.');
      return;
    }
    setSalvandoEdicao(true);
    setErroEdicao('');
    try {
      const midiaTipo: 'foto' | 'video' | 'nenhum' = editVideoUrl
        ? 'video'
        : editFoto
          ? 'foto'
          : 'nenhum';
      await onEditarMinhaPublicacao(pub, {
        titulo: editTitulo.trim(),
        texto: textoLimpo,
        midiaTipo,
        midiaUrl: midiaTipo === 'video' ? editVideoUrl : editFoto,
        ...(midiaTipo === 'video' ? { videoUrl: editVideoUrl } : {}),
      });
      setEditorAberto(false);
      setAvisoAcao('Publicação atualizada! O prazo de 24h foi mantido.');
      window.setTimeout(() => setAvisoAcao(''), 4000);
    } catch (err) {
      setErroEdicao(err instanceof Error ? err.message : 'Não foi possível salvar a edição.');
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const dentroDas24h = (() => {
    const ms = Date.parse(pub.criadoEm || '');
    if (!Number.isFinite(ms)) return true;
    return Date.now() - ms <= 24 * 60 * 60 * 1000;
  })();

  const podeEditar = Boolean(ehMeuPost && dentroDas24h && onEditarMinhaPublicacao);
  const podeExcluir = Boolean(
    (ehMeuPost && onExcluirMinhaPublicacao) || (ehAdm && onExcluirAdmPublicacao)
  );
  const mostrarTresPontinhos = podeEditar || podeExcluir;

  return (
    <article
      ref={cardRef}
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Cabeçalho do autor (clicável -> Perfil da Pessoa) */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onAbrirPerfilPessoa(identificadorAutor)}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
        >
          <AvatarFullBleedAutor nome={pub.autorNome} foto={pub.autorFoto} />
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-black text-slate-950 truncate group-hover:text-emerald-800 group-hover:underline">
              {pub.autorNome}
            </p>
            <p className="text-xs font-semibold text-slate-600 truncate">
              {bairroExibido} · {formatarTempoRestante24h(pub.criadoEm)} · {rotuloTipoPost(pub)}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {!ehMeuPost && onAlternarSeguirAutor && identificadorAutor && (
            <button
              type="button"
              disabled={alterandoSeguirAutor}
              onClick={() => {
                if (!usuarioLogado) {
                  setAvisoAuthLogin(true);
                  return;
                }
                onAlternarSeguirAutor(identificadorAutor);
              }}
              className={`min-h-[38px] px-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1 cursor-pointer transition-colors ${
                euSigoAutor
                  ? 'bg-emerald-50 border border-emerald-600 text-emerald-900'
                  : 'bg-[#0B3D24] hover:bg-[#092F1C] text-white'
              }`}
            >
              {euSigoAutor ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Seguindo</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  <span>Seguir</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onAbrirDenuncia({
                tipoAlvo: 'publicacao',
                alvoId: pub.id,
                tituloPreview: `${pub.autorNome}: ${pub.titulo || pub.texto}`,
              })
            }
            title="Denunciar publicação"
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Denunciar</span>
          </button>

          {/* Três pontinhos: SOMENTE para o dono logado na própria conta ou ADM */}
          {mostrarTresPontinhos && (
            <div className="relative">
              <button
                type="button"
                aria-label="Opções da publicação"
                aria-expanded={menuPontinhosAberto}
                onClick={() => setMenuPontinhosAberto((v) => !v)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {menuPontinhosAberto && (
                <>
                  <button
                    type="button"
                    aria-label="Fechar opções"
                    onClick={() => setMenuPontinhosAberto(false)}
                    className="fixed inset-0 z-30 cursor-default"
                  />
                  <div className="absolute right-0 mt-1.5 z-40 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1 overflow-hidden">
                    {podeEditar && (
                      <button
                        type="button"
                        onClick={abrirEditorInline}
                        className="w-full min-h-[42px] px-3.5 text-left text-sm font-bold text-slate-900 hover:bg-emerald-50 hover:text-emerald-900 flex items-center gap-2 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Editar</span>
                      </button>
                    )}
                    {podeExcluir && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuPontinhosAberto(false);
                          setConfirmarExclusaoAberto(true);
                        }}
                        className="w-full min-h-[42px] px-3.5 text-left text-sm font-bold text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmação de exclusão */}
      {confirmarExclusaoAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar exclusão da publicação"
          className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-950">Excluir publicação?</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Esta ação apaga a publicação, foto e vídeo do sistema permanentemente.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={excluindo}
                onClick={() => setConfirmarExclusaoAberto(false)}
                className="min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={() => void handleExcluirConfirmado()}
                className="min-h-[44px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {excluindo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>{excluindo ? 'Excluindo...' : 'Excluir'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de edição inline (mantém criadoEm / prazo de 24h) */}
      {editorAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar publicação"
          className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <form
            onSubmit={salvarEdicaoInline}
            className="w-full max-w-lg rounded-2xl bg-white border-2 border-[#0B3D24] p-4 sm:p-5 shadow-2xl space-y-3.5 my-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-slate-950">Editar publicação</h3>
                <p className="text-xs font-semibold text-emerald-800">
                  {formatarTempoRestante24h(pub.criadoEm)} · o horário de saída não muda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorAberto(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Título (opcional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={editTitulo}
                onChange={(e) => setEditTitulo(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Texto *
              </label>
              <textarea
                rows={3}
                required
                maxLength={1200}
                value={editTexto}
                onChange={(e) => setEditTexto(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-950"
              />
            </div>

            {!editVideoUrl && (
              <CampoFotoFullBleed
                label="Foto da publicação (opcional)"
                foto={editFoto}
                onChange={(nova) => {
                  setEditFoto(nova);
                  if (nova) setEditVideoUrl('');
                }}
                aspecto={16 / 10}
                textoBotaoVazio="Adicionar ou trocar foto"
                onErro={setErroEdicao}
              />
            )}

            <div className="space-y-2">
              <input
                ref={editVideoRef}
                type="file"
                accept="video/mp4,video/webm,video/*"
                onChange={aoSelecionarVideoEdicao}
                className="sr-only"
              />
              {editVideoUrl ? (
                <div className="space-y-2">
                  <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900">
                    <video src={editVideoUrl} controls className="w-full h-full object-cover" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditVideoUrl('')}
                    className="min-h-[38px] px-3 rounded-xl bg-red-50 text-red-700 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remover vídeo</span>
                  </button>
                </div>
              ) : (
                !editFoto && (
                  <button
                    type="button"
                    onClick={() => editVideoRef.current?.click()}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-emerald-700" />
                    <span>Trocar por vídeo (até 18 MB)</span>
                  </button>
                )
              )}
            </div>

            {erroEdicao && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{erroEdicao}</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={salvandoEdicao}
                onClick={() => setEditorAberto(false)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvandoEdicao}
                className="min-h-[44px] px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {salvandoEdicao ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15]" />
                )}
                <span>{salvandoEdicao ? 'Salvando...' : 'Salvar edição'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mídia full-bleed preenchendo 100% da largura sem sobras */}
      {temVideo ? (
        <div className="w-full bg-black aspect-[16/10] overflow-hidden">
          <video
            src={pub.videoUrl || pub.midiaUrl}
            poster={ehFotoEmpresaValida(pub.midiaUrl) ? pub.midiaUrl : undefined}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-cover block"
          />
        </div>
      ) : urlFoto ? (
        <div className="w-full bg-slate-900 aspect-[16/10] overflow-hidden">
          <img
            src={urlFoto}
            alt={pub.titulo || `Foto de ${pub.autorNome}`}
            loading="lazy"
            className="w-full h-full object-cover object-center block"
          />
        </div>
      ) : null}

      {/* Conteúdo textual */}
      <div className="px-4 py-3 space-y-2">
        {(pub.titulo || pub.precoPromocao) && (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            {pub.titulo && (
              <h3 className="text-base sm:text-lg font-black text-slate-950 leading-snug">
                {pub.titulo}
              </h3>
            )}
            {pub.precoPromocao && (
              <span className="text-base font-black text-emerald-700 tabular-nums shrink-0">
                {pub.precoPromocao}
              </span>
            )}
          </div>
        )}

        <p className="text-sm sm:text-base text-slate-800 whitespace-pre-line break-words leading-relaxed">
          {pub.texto}
        </p>

        {pub.whatsapp && (
          <div className="pt-1">
            <a
              href={formatarWhatsappLink(
                pub.whatsapp,
                `Olá ${pub.autorNome}, vi sua publicação "${pub.titulo || pub.texto.slice(0, 40)}" no INDAIÁ VIEWS!`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Chamar no WhatsApp</span>
            </a>
          </div>
        )}

        {/* Métricas e ações sociais */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCurtir}
              className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                curtidaPorMim
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              <Heart className={`w-4 h-4 shrink-0 ${curtidaPorMim ? 'fill-red-600 text-red-600' : ''}`} />
              <span className="tabular-nums">{pub.curtidas || 0}</span>
            </button>

            <button
              type="button"
              onClick={handleAbrirComentar}
              className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">{pub.comentarios?.length || 0}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCompartilhar()}
              className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline">Compartilhar</span>
              {(pub.compartilhamentos || 0) > 0 && (
                <span className="tabular-nums">({pub.compartilhamentos})</span>
              )}
            </button>
          </div>

          <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1 tabular-nums">
            <Eye className="w-4 h-4 shrink-0" />
            <span>{pub.visualizacoes || 0}</span>
          </span>
        </div>

        {avisoAcao && (
          <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{avisoAcao}</span>
          </p>
        )}

        {erroAcao && (
          <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{erroAcao}</span>
          </p>
        )}

        {avisoAuthLogin && !usuarioLogado && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-bold text-amber-950">
              Para curtir, comentar ou postar no Feed e ganhar pontos, faça seu cadastro grátis de Monetizador.
            </p>
            <button
              type="button"
              onClick={onIrCadastroMonetizador}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black shrink-0 cursor-pointer"
            >
              Cadastrar grátis
            </button>
          </div>
        )}

        {/* Lista de comentários e formulário */}
        {comentariosAbertos && (
          <div className="pt-2 space-y-2.5 border-t border-slate-100">
            {Array.isArray(pub.comentarios) && pub.comentarios.length > 0 ? (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {pub.comentarios.map((com) => {
                  const ehMeuComentario = Boolean(
                    usuarioLogado && contaAtivaId && com.usuarioId && com.usuarioId === contaAtivaId
                  );
                  const podeEditarCom = Boolean(ehMeuComentario && onEditarComentario);
                  const podeExcluirCom = Boolean(
                    (ehMeuComentario || ehMeuPost || ehAdm) && onExcluirComentario
                  );
                  const mostrarMenuCom = podeEditarCom || podeExcluirCom;
                  const estaEditando = comEditandoId === com.id;
                  const estaConfirmandoExclusao = comExcluirConfirmId === com.id;

                  return (
                    <div
                      key={com.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <button
                            type="button"
                            disabled={!com.usuarioId}
                            onClick={() => com.usuarioId && onAbrirPerfilPessoa(com.usuarioId)}
                            className="shrink-0 cursor-pointer disabled:cursor-default"
                          >
                            <AvatarFullBleedAutor nome={com.autor} foto={com.autorFoto} tamanho="sm" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <button
                                type="button"
                                disabled={!com.usuarioId}
                                onClick={() => com.usuarioId && onAbrirPerfilPessoa(com.usuarioId)}
                                className="text-xs font-black text-slate-900 hover:underline cursor-pointer disabled:cursor-default"
                              >
                                {com.autor}
                              </button>
                              <span className="text-[11px] font-medium text-slate-500">
                                {formatarTempoAtras(com.criadoEm)}
                                {com.editadoEm ? ' · editado' : ''}
                              </span>
                              {ehAdm && com.pendenteRevisaoAdm && (
                                <span className="text-[10px] font-black text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-md">
                                  Revisar ADM
                                </span>
                              )}
                            </div>

                            {estaEditando ? (
                              <form
                                onSubmit={(e) => void handleSalvarEdicaoComentario(e, com.id)}
                                className="mt-1.5 space-y-1.5"
                              >
                                <input
                                  type="text"
                                  maxLength={400}
                                  value={comEditTexto}
                                  onChange={(e) => setComEditTexto(e.target.value)}
                                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-emerald-600 text-xs sm:text-sm text-slate-950 focus:outline-none"
                                  autoFocus
                                />
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="submit"
                                    disabled={salvandoComEdit || !comEditTexto.trim()}
                                    className="min-h-[32px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                                  >
                                    {salvandoComEdit ? 'Salvando...' : 'Salvar'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={salvandoComEdit}
                                    onClick={() => {
                                      setComEditandoId(null);
                                      setComEditTexto('');
                                      setErroCom('');
                                    }}
                                    className="min-h-[32px] px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <p className="text-xs sm:text-sm text-slate-800 break-words mt-0.5">
                                {com.texto}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {!ehMeuComentario && (
                            <button
                              type="button"
                              onClick={() =>
                                onAbrirDenuncia({
                                  tipoAlvo: 'comentario',
                                  alvoId: pub.id,
                                  comentarioId: com.id,
                                  tituloPreview: `Comentário de ${com.autor}: ${com.texto}`,
                                })
                              }
                              title="Denunciar comentário"
                              className="text-[11px] font-bold text-slate-500 hover:text-red-700 inline-flex items-center gap-1 shrink-0 cursor-pointer px-1.5 py-1 rounded-lg hover:bg-red-50"
                            >
                              <Flag className="w-3 h-3" />
                              <span className="hidden sm:inline">Denunciar</span>
                            </button>
                          )}

                          {mostrarMenuCom && (
                            <div className="relative">
                              <button
                                type="button"
                                aria-label="Opções do comentário"
                                aria-expanded={menuComAbertoId === com.id}
                                onClick={() =>
                                  setMenuComAbertoId((prev) => (prev === com.id ? null : com.id))
                                }
                                className="w-8 h-8 rounded-lg hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {menuComAbertoId === com.id && (
                                <>
                                  <button
                                    type="button"
                                    aria-label="Fechar opções do comentário"
                                    onClick={() => setMenuComAbertoId(null)}
                                    className="fixed inset-0 z-30 cursor-default"
                                  />
                                  <div className="absolute right-0 mt-1 z-40 w-36 rounded-xl bg-white border border-slate-200 shadow-lg py-1 overflow-hidden">
                                    {podeEditarCom && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMenuComAbertoId(null);
                                          setComEditandoId(com.id);
                                          setComEditTexto(com.texto);
                                          setErroCom('');
                                        }}
                                        className="w-full min-h-[38px] px-3 text-left text-xs font-bold text-slate-900 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                                      >
                                        <Pencil className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                        <span>Editar</span>
                                      </button>
                                    )}
                                    {podeExcluirCom && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMenuComAbertoId(null);
                                          setComExcluirConfirmId(com.id);
                                        }}
                                        className="w-full min-h-[38px] px-3 text-left text-xs font-bold text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                        <span>Excluir</span>
                                      </button>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {estaConfirmandoExclusao && (
                        <div className="p-2 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-red-900">
                            Excluir este comentário?
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={excluindoComId === com.id}
                              onClick={() => setComExcluirConfirmId(null)}
                              className="min-h-[30px] px-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              Não
                            </button>
                            <button
                              type="button"
                              disabled={excluindoComId === com.id}
                              onClick={() => void handleConfirmarExcluirComentario(com.id)}
                              className="min-h-[30px] px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black cursor-pointer disabled:opacity-60"
                            >
                              {excluindoComId === com.id ? 'Excluindo...' : 'Excluir'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs font-medium text-slate-500">
                Seja o primeiro morador a comentar.
              </p>
            )}

            {usuarioLogado ? (
              <form onSubmit={handleEnviarComentario} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={400}
                  value={textoComentario}
                  onChange={(e) => setTextoComentario(e.target.value)}
                  placeholder="Escreva um comentário respeitoso..."
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                />
                <button
                  type="submit"
                  disabled={enviandoCom || !textoComentario.trim()}
                  className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {enviandoCom ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={onIrCadastroMonetizador}
                className="w-full min-h-[42px] rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs sm:text-sm font-black cursor-pointer"
              >
                Cadastre-se grátis de Monetizador para comentar
              </button>
            )}

            {erroCom && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{erroCom}</span>
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

const OPCOES_ENQUETE_DO_DIA = [
  { id: 'parque', rotulo: 'Parque Ecológico e áreas verdes' },
  { id: 'gastronomia', rotulo: 'Gastronomia, cafés e lanches' },
  { id: 'comercio', rotulo: 'Comércio do Centro e bairros' },
  { id: 'lazer', rotulo: 'Eventos, esportes e cultura' },
] as const;

function chaveHojeEnquete(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const SecaoFeedCidade: React.FC<SecaoFeedCidadeProps> = ({
  publicacoes,
  comercios,
  curtidasUsuarioIds,
  usuarioLogado,
  tokenUsuario,
  contaAtiva,
  onIrCadastroMonetizador,
  onAbrirMinhaConta,
  onAbrirPerfilPessoa,
  onVerEmpresa,
  onAlternarCurtida,
  onEnviarComentario,
  onEditarComentario,
  onExcluirComentario,
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onPublicacaoCriada,
  onExcluirMinhaPublicacao,
  ehAdm = false,
  onEditarMinhaPublicacao,
  onExcluirAdmPublicacao,
  abrirComposerNonce = 0,
}) => {
  const bairroContaInicial =
    contaAtiva && 'bairro' in contaAtiva && typeof contaAtiva.bairro === 'string'
      ? contaAtiva.bairro
      : '';
  const [opcoesComposerAbertas, setOpcoesComposerAbertas] = useState(false);
  const [tipoPost, setTipoPost] = useState<TipoPostFeed>('texto');
  const [tipoSelecionadoManual, setTipoSelecionadoManual] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [bairro, setBairro] = useState(bairroContaInicial);
  const [whatsapp, setWhatsapp] = useState(contaAtiva?.whatsapp || '');
  const [foto, setFoto] = useState('');
  const [fotoParaAjustar, setFotoParaAjustar] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [enviandoPost, setEnviandoPost] = useState(false);
  const [erroPost, setErroPost] = useState('');
  const [sucessoPost, setSucessoPost] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | TipoPostFeed>('todos');
  const [storyAberto, setStoryAberto] = useState<Publicacao | null>(null);
  const [seguindoMapa, setSeguindoMapa] = useState<Record<string, boolean>>({});
  const [seguindoCarregando, setSeguindoCarregando] = useState<Record<string, boolean>>({});
  const [votoEnquete, setVotoEnquete] = useState<string>(() => {
    try {
      const raw = localStorage.getItem('indaia_views_enquete_v1');
      if (!raw) return '';
      const parsed = JSON.parse(raw) as { dia?: string; opcao?: string };
      return parsed.dia === chaveHojeEnquete() && typeof parsed.opcao === 'string'
        ? parsed.opcao
        : '';
    } catch {
      return '';
    }
  });
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const fotoInputRef = useRef<HTMLInputElement | null>(null);
  const textoComposerRef = useRef<HTMLTextAreaElement | null>(null);
  const composerBoxRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (abrirComposerNonce > 0 && usuarioLogado) {
      setSucessoPost('');
      setErroPost('');
      composerBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => textoComposerRef.current?.focus(), 200);
    }
  }, [abrirComposerNonce, usuarioLogado]);

  const comerciosPatrocinados = useMemo(() => {
    const ativos = comercios.filter(
      (c) => ehComercioPagoConfirmado(c) && !ehContaPortalOuAdm({ id: c.id, nome: c.nome })
    );
    const rubi = ativos.filter((c) => c.planoDestaque === 'rubi');
    const ouro = ativos.filter((c) => c.planoDestaque === 'ouro');
    return [...rubi, ...ouro];
  }, [comercios]);

  const publicacoesFeedOrdenadas = useMemo(() => {
    const LIMITE_24H_MS = 24 * 60 * 60 * 1000;
    const agora = Date.now();
    const lista = [...publicacoes]
      .filter((p) => {
        if (ehPublicacaoSistemaOuLixoCliente(p)) return false;
        const tipoFeed = String(p.tipoPostFeed || '');
        if (tipoFeed === 'vender_produto' || tipoFeed === 'servico') return false;
        if (String(p.tipo || '') === 'vagas_publicas_cache') return false;
        const criadoMs = Date.parse(p.criadoEm || '');
        if (Number.isFinite(criadoMs) && agora - criadoMs > LIMITE_24H_MS) return false;
        return true;
      })
      .sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0));
    if (filtroTipo === 'todos') return lista;
    return lista.filter((p) => p.tipoPostFeed === filtroTipo);
  }, [publicacoes, filtroTipo]);

  const aoSelecionarFotoComposer = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (!arq.type.startsWith('image/')) {
      setErroPost('Selecione uma imagem válida (JPG, PNG ou WebP).');
      return;
    }
    try {
      const dataUrl = await lerArquivoImagemDataUrl(arq);
      setErroPost('');
      setFotoParaAjustar(dataUrl);
    } catch (err) {
      setErroPost(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível ler a foto selecionada. Tente outra imagem.'
      );
    }
  };

  const aoSelecionarVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (!arq.type.startsWith('video/')) {
      setErroPost('Selecione um arquivo de vídeo válido (MP4 ou WebM).');
      return;
    }
    if (arq.size > 18 * 1024 * 1024) {
      setErroPost('O vídeo está muito grande. Envie um vídeo de até 18 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVideoUrl(reader.result);
        setFoto('');
        if (!tipoSelecionadoManual) setTipoPost('foto_video');
        setErroPost('');
      }
    };
    reader.onerror = () => {
      setErroPost('Não foi possível ler o vídeo selecionado. Tente outro arquivo.');
    };
    reader.readAsDataURL(arq);
  };

  const focarComposer = () => {
    if (!usuarioLogado) {
      onIrCadastroMonetizador();
      return;
    }
    setSucessoPost('');
    setErroPost('');
    composerBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => textoComposerRef.current?.focus(), 180);
  };

  const publicarNoFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado || !tokenUsuario) {
      onIrCadastroMonetizador();
      return;
    }

    const textoLimpo = texto.trim();
    const temMidia = Boolean(foto || videoUrl);
    if (!textoLimpo && !temMidia) {
      setErroPost('Escreva uma legenda ou adicione uma foto ou vídeo antes de publicar.');
      textoComposerRef.current?.focus();
      return;
    }

    const tipoFinal: TipoPostFeed = tipoSelecionadoManual
      ? tipoPost
      : temMidia
        ? 'foto_video'
        : 'texto';

    setEnviandoPost(true);
    setErroPost('');
    setSucessoPost('');

    try {
      const resp = await fetch('/api/publicacoes', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          tipo: 'feed_social',
          modoPublicacao: 'publicacao',
          tipoPostFeed: tipoFinal,
          titulo: titulo.trim() || undefined,
          texto: textoLimpo || (videoUrl ? 'Vídeo compartilhado no Feed' : 'Foto compartilhada no Feed'),
          bairro: bairro.trim() || bairroContaInicial || contaAtiva?.cidade || 'Indaiatuba',
          whatsapp: whatsapp.trim() || undefined,
          midiaTipo: videoUrl ? 'video' : foto ? 'foto' : 'nenhum',
          midiaUrl: foto || undefined,
          videoUrl: videoUrl || undefined,
        }),
      });
      const data = (await resp.json().catch(() => null)) as {
        erro?: string;
        publicacao?: Publicacao;
        pontosCreditados?: number;
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
      } | null;

      if (!resp.ok) {
        throw new Error(
          data?.erro ||
            (resp.status === 401
              ? 'Sua sessão expirou. Entre novamente na sua conta para publicar.'
              : resp.status === 413
                ? 'A foto ou o vídeo ficou grande demais. Tente um arquivo menor.'
                : 'Não foi possível publicar no Feed agora. Tente novamente.')
        );
      }
      if (!data?.publicacao) {
        throw new Error('O servidor não confirmou a publicação. Tente novamente.');
      }

      onPublicacaoCriada({
        publicacao: data.publicacao,
        monetizador: data.monetizador,
        contaSaldo: data.contaSaldo,
      });
      setSucessoPost(
        data.pontosCreditados
          ? `Publicado no Feed por 24 horas! Você ganhou +${data.pontosCreditados} pontos.`
          : 'Publicado no Feed com sucesso! Fica no ar por 24 horas.'
      );
      setTitulo('');
      setTexto('');
      setFoto('');
      setVideoUrl('');
      setTipoPost('texto');
      setTipoSelecionadoManual(false);
      setOpcoesComposerAbertas(false);
      window.setTimeout(() => setSucessoPost(''), 6000);
    } catch (err) {
      if (err instanceof TypeError) {
        setErroPost('Sem conexão com o servidor. Confira sua internet e tente novamente.');
      } else {
        setErroPost(
          err instanceof Error && err.message
            ? err.message
            : 'Não foi possível publicar no Feed. Tente novamente.'
        );
      }
    } finally {
      setEnviandoPost(false);
    }
  };

  const renderIconeTipo = (id: TipoPostFeed) => {
    switch (id) {
      case 'foto_video':
        return <Camera className="w-4 h-4 shrink-0" />;
      case 'texto':
        return <PenSquare className="w-4 h-4 shrink-0" />;
      case 'achado_perdido':
        return <Compass className="w-4 h-4 shrink-0" />;
      case 'doacao':
        return <Gift className="w-4 h-4 shrink-0" />;
    }
  };

  const storiesFeed24h = useMemo(() => {
    const vistos = new Set<string>();
    const lista: Publicacao[] = [];
    for (const pub of publicacoesFeedOrdenadas) {
      const chave = pub.usuarioId || pub.comercioId || pub.autorNome;
      if (!chave || vistos.has(chave)) continue;
      vistos.add(chave);
      lista.push(pub);
      if (lista.length >= 16) break;
    }
    return lista;
  }, [publicacoesFeedOrdenadas]);

  const alternarSeguirAutor = async (identificadorAutor: string) => {
    if (!usuarioLogado || !tokenUsuario) {
      onIrCadastroMonetizador();
      return;
    }
    if (seguindoCarregando[identificadorAutor]) return;
    setSeguindoCarregando((prev) => ({ ...prev, [identificadorAutor]: true }));
    try {
      const resp = await fetch(`/api/perfil-social/${encodeURIComponent(identificadorAutor)}/seguir`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = (await resp.json().catch(() => ({}))) as { euSigo?: boolean };
      if (resp.ok && typeof data.euSigo === 'boolean') {
        setSeguindoMapa((prev) => ({ ...prev, [identificadorAutor]: Boolean(data.euSigo) }));
      }
    } catch {
      // ignora erro temporário
    } finally {
      setSeguindoCarregando((prev) => ({ ...prev, [identificadorAutor]: false }));
    }
  };

  const registrarVotoEnquete = (opcaoId: string) => {
    if (!usuarioLogado) {
      onIrCadastroMonetizador();
      return;
    }
    setVotoEnquete(opcaoId);
    try {
      localStorage.setItem(
        'indaia_views_enquete_v1',
        JSON.stringify({ dia: chaveHojeEnquete(), opcao: opcaoId })
      );
    } catch {
      // ignora
    }
  };

  return (
    <div className="space-y-4 pb-6 max-w-2xl mx-auto">
      {/* Cabeçalho INDAIÁ VIEWS com frase em destaque e SOMENTE 3 botões grandes */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3.5">
        <div className="bg-[#0B3D24] border-2 border-[#FACC15] rounded-2xl px-4 py-3 text-center shadow-xs">
          <h1 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-[#FACC15] leading-tight">
            INDAIÁ VIEWS, SUA REDE SOCIAL 24HS
          </h1>
          <p className="text-xs sm:text-sm font-bold text-white/95 mt-0.5">
            Publicações dos moradores de Indaiatuba · ficam no ar por 24h e geram pontos
          </p>
        </div>

        {/* Somente 2 botões grandes no topo do Feed: Cadastro/Minha conta e Perfil */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              if (!usuarioLogado || !contaAtiva) {
                onIrCadastroMonetizador();
              } else if (onAbrirMinhaConta) {
                onAbrirMinhaConta();
              } else {
                onAbrirPerfilPessoa(contaAtiva.id);
              }
            }}
            className="min-h-[58px] px-3 py-2.5 rounded-2xl bg-[#123366] hover:bg-[#0B234A] text-white flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            {usuarioLogado ? (
              <UserCheck className="w-5 h-5 text-[#FACC15] shrink-0" />
            ) : (
              <UserPlus className="w-5 h-5 text-[#FACC15] shrink-0" />
            )}
            <span className="text-sm sm:text-base font-black leading-tight text-center">
              {usuarioLogado ? 'Minha conta' : 'Cadastro'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!usuarioLogado || !contaAtiva) {
                onIrCadastroMonetizador();
              } else {
                onAbrirPerfilPessoa(contaAtiva.id);
              }
            }}
            className="min-h-[58px] px-3 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <User className="w-5 h-5 text-[#FACC15] shrink-0" />
            <span className="text-sm sm:text-base font-black leading-tight text-center">
              Perfil
            </span>
          </button>
        </div>

        {/* Caixa direta: No que você está pensando? (sem botão Postar duplicado) */}
        <form
          ref={composerBoxRef}
          onSubmit={publicarNoFeed}
          className="rounded-2xl border-2 border-emerald-700/35 bg-slate-50 p-3 sm:p-3.5 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AvatarFullBleedAutor
              nome={contaAtiva?.nome || 'Você'}
              foto={contaAtiva?.foto}
              tamanho="sm"
            />
            {usuarioLogado ? (
              <textarea
                ref={textoComposerRef}
                rows={2}
                maxLength={1200}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  if (erroPost) setErroPost('');
                }}
                placeholder="No que você está pensando?"
                className="flex-1 min-h-[52px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-emerald-700 focus:outline-none text-sm sm:text-base text-slate-950 placeholder:text-slate-500 resize-none"
              />
            ) : (
              <button
                type="button"
                onClick={onIrCadastroMonetizador}
                className="flex-1 min-h-[52px] px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-300 text-left text-sm sm:text-base font-semibold text-slate-500 cursor-pointer transition-colors"
              >
                No que você está pensando? Cadastre-se grátis para publicar...
              </button>
            )}
          </div>

          {/* Prévia da foto ou vídeo selecionado */}
          {usuarioLogado && foto && (
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <img
                src={foto}
                alt="Prévia da foto"
                className="w-full h-full object-cover object-center block"
              />
              <button
                type="button"
                onClick={() => setFoto('')}
                aria-label="Remover foto"
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {usuarioLogado && videoUrl && (
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <video
                src={videoUrl}
                controls
                playsInline
                className="w-full h-full object-cover object-center block"
              />
              <button
                type="button"
                onClick={() => setVideoUrl('')}
                aria-label="Remover vídeo"
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Opções extras recolhíveis (categoria, título, bairro, WhatsApp) */}
          {usuarioLogado && opcoesComposerAbertas && (
            <div className="space-y-2.5 pt-1 border-t border-slate-200">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {TIPOS_POST_FEED.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTipoPost(item.id);
                      setTipoSelecionadoManual(true);
                      setErroPost('');
                    }}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      tipoPost === item.id
                        ? 'bg-[#0B3D24] text-white border-[#0B3D24]'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    {renderIconeTipo(item.id)}
                    <span className="truncate">{item.rotulo}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Título (opcional)"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-950"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  placeholder="Bairro em Indaiatuba"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-950"
                />
              </div>
              {(tipoPost === 'achado_perdido' || tipoPost === 'doacao') && (
                <input
                  type="tel"
                  maxLength={30}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="WhatsApp para contato (opcional)"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-950"
                />
              )}
            </div>
          )}

          {/* Inputs ocultos de foto e vídeo */}
          <input
            ref={fotoInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void aoSelecionarFotoComposer(e)}
            className="sr-only"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/*"
            onChange={aoSelecionarVideo}
            className="sr-only"
          />

          {/* Barra de ações: Foto, Vídeo, Mais opções e Publicar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() =>
                  usuarioLogado ? fotoInputRef.current?.click() : onIrCadastroMonetizador()
                }
                className="min-h-[42px] px-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Foto</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  usuarioLogado ? videoInputRef.current?.click() : onIrCadastroMonetizador()
                }
                className="min-h-[42px] px-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Video className="w-4 h-4 text-rose-700 shrink-0" />
                <span>Vídeo</span>
              </button>
              {usuarioLogado && (
                <button
                  type="button"
                  onClick={() => setOpcoesComposerAbertas((v) => !v)}
                  className="min-h-[42px] px-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {opcoesComposerAbertas ? 'Menos' : 'Opções'}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={enviandoPost}
              className="min-h-[42px] px-4 sm:px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-[#FACC15] text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
            >
              {enviandoPost ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>Publicando...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 shrink-0" />
                  <span>Publicar</span>
                </>
              )}
            </button>
          </div>

          {erroPost && (
            <p
              role="alert"
              className="text-xs sm:text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{erroPost}</span>
            </p>
          )}
        </form>

        {sucessoPost && (
          <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{sucessoPost}</span>
          </p>
        )}

        {/* Stories 24h dentro do Feed */}
        <div className="pt-1">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-600 mb-2">
            Stories 24h
          </p>
          <div className="flex items-start gap-3 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={focarComposer}
              className="flex flex-col items-center gap-1 shrink-0 w-[68px] cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#0B3D24] border-2 border-[#FACC15] text-[#FACC15] flex items-center justify-center shadow-xs">
                <Plus className="w-6 h-6 stroke-[3]" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 truncate w-full text-center">
                Seu story
              </span>
            </button>
            {storiesFeed24h.map((st) => (
              <button
                key={`story-${st.id}`}
                type="button"
                onClick={() => setStoryAberto(st)}
                className="flex flex-col items-center gap-1 shrink-0 w-[68px] cursor-pointer"
              >
                <div className="p-0.5 rounded-2xl bg-gradient-to-tr from-[#0B3D24] via-emerald-500 to-[#FACC15]">
                  <AvatarFullBleedAutor nome={st.autorNome} foto={st.autorFoto} />
                </div>
                <span className="text-[11px] font-bold text-slate-800 truncate w-full text-center">
                  {st.autorNome.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Enquete do dia dentro do Feed */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black uppercase tracking-wider text-[#0B3D24]">
              Enquete do dia · Indaiatuba
            </p>
            {votoEnquete && usuarioLogado && (
              <span className="text-[11px] font-bold text-emerald-700">Voto registrado</span>
            )}
          </div>
          <p className="text-sm sm:text-base font-black text-slate-950 leading-snug">
            O que você mais curte aproveitar em Indaiatuba hoje?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {OPCOES_ENQUETE_DO_DIA.map((op) => {
              const escolhida = votoEnquete === op.id && usuarioLogado;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => registrarVotoEnquete(op.id)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    escolhida
                      ? 'bg-[#0B3D24] border-[#0B3D24] text-white'
                      : 'bg-white hover:bg-emerald-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <span>{op.rotulo}</span>
                  {escolhida && <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtro rápido por tipo de publicação */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFiltroTipo('todos')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer border ${
              filtroTipo === 'todos'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Tudo
          </button>
          {TIPOS_POST_FEED.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFiltroTipo(item.id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer border ${
                filtroTipo === item.id
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {renderIconeTipo(item.id)}
              <span>{item.rotulo}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Visualizador de Story 24h */}
      {storyAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Story de ${storyAberto.autorNome}`}
          className="fixed inset-0 z-[99] bg-black/95 flex flex-col justify-between p-4"
        >
          <div className="flex items-center justify-between gap-3 max-w-lg w-full mx-auto">
            <button
              type="button"
              onClick={() => {
                const alvo = storyAberto.usuarioId || storyAberto.comercioId || storyAberto.autorNome;
                setStoryAberto(null);
                onAbrirPerfilPessoa(alvo);
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <AvatarFullBleedAutor nome={storyAberto.autorNome} foto={storyAberto.autorFoto} tamanho="sm" />
              <div className="min-w-0 text-white">
                <p className="text-sm font-black truncate">{storyAberto.autorNome}</p>
                <p className="text-[11px] font-semibold text-white/80 truncate">
                  {storyAberto.autorBairro || storyAberto.bairro || 'Indaiatuba'} · {formatarTempoRestante24h(storyAberto.criadoEm)}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setStoryAberto(null)}
              aria-label="Fechar story"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center py-4 max-w-lg w-full mx-auto min-h-0">
            {storyAberto.midiaTipo === 'video' && (storyAberto.videoUrl || storyAberto.midiaUrl) ? (
              <video
                src={storyAberto.videoUrl || storyAberto.midiaUrl}
                controls
                autoPlay
                playsInline
                className="max-h-full w-full rounded-2xl object-cover object-center bg-slate-900"
              />
            ) : ehFotoEmpresaValida(storyAberto.midiaUrl) ? (
              <img
                src={storyAberto.midiaUrl}
                alt={storyAberto.titulo || storyAberto.autorNome}
                className="max-h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="w-full rounded-2xl bg-[#0B3D24] border border-[#FACC15]/50 p-6 text-center text-white space-y-2">
                {storyAberto.titulo && <p className="text-lg font-black">{storyAberto.titulo}</p>}
                <p className="text-base font-medium leading-relaxed whitespace-pre-line">{storyAberto.texto}</p>
              </div>
            )}
          </div>

          <div className="max-w-lg w-full mx-auto space-y-2">
            {storyAberto.texto && ehFotoEmpresaValida(storyAberto.midiaUrl) && (
              <p className="text-sm text-white/95 font-medium line-clamp-3 text-center">
                {storyAberto.texto}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                const alvo = storyAberto.usuarioId || storyAberto.comercioId || storyAberto.autorNome;
                setStoryAberto(null);
                onAbrirPerfilPessoa(alvo);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#FACC15] text-[#0B3D24] text-sm font-black cursor-pointer"
            >
              Ver perfil de {storyAberto.autorNome.split(' ')[0]}
            </button>
          </div>
        </div>
      )}

      {/* Modal de ajuste de foto ao enviar pelo composer */}
      {fotoParaAjustar && (
        <AjustadorFotoModal
          imagemUrl={fotoParaAjustar}
          aspecto={16 / 10}
          titulo="Ajustar foto da publicação"
          onCancelar={() => setFotoParaAjustar(null)}
          onConfirmar={(dataUrl) => {
            setFoto(dataUrl);
            setVideoUrl('');
            setFotoParaAjustar(null);
            if (!tipoSelecionadoManual) setTipoPost('foto_video');
            setErroPost('');
          }}
        />
      )}

      {/* Card fixado de boas-vindas do INDAIÁ VIEWS */}
      <article className="bg-white border-2 border-[#0B3D24] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#0B3D24] text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#FACC15] text-[#0B3D24] font-black text-sm flex items-center justify-center shrink-0">
              IV
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-black truncate">INDAIÁ VIEWS</p>
              <p className="text-xs font-semibold text-white/85 truncate">
                Indaiatuba · Publicação fixada
              </p>
            </div>
          </div>
          <span className="text-xs font-black uppercase tracking-wide text-[#FACC15] shrink-0">
            Fixada
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-950 leading-snug">
            Bem-vindo ao INDAIÁ VIEWS de Indaiatuba
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            Compartilhe momentos da nossa cidade com Foto ou Vídeo, Texto, Achado e Perdido ou Doação. Todas as publicações ficam no ar por 24 horas e geram pontos para quem tem cadastro grátis na rede.
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            Para vender produtos ou divulgar comércios e serviços, utilize o carrossel em movimento no topo e os segmentos do portal.
          </p>
        </div>
      </article>

      {/* Lista do Feed com Patrocinado Ouro/Rubi a cada 5 publicações */}
      {publicacoesFeedOrdenadas.length === 0 ? null : (
        <div className="space-y-4">
          {publicacoesFeedOrdenadas.map((pub, idx) => {
            const deveMostrarPatrocinado =
              comerciosPatrocinados.length > 0 && (idx + 1) % 5 === 0;
            const patrocinado = deveMostrarPatrocinado
              ? comerciosPatrocinados[Math.floor(idx / 5) % comerciosPatrocinados.length]
              : null;
            const autorKey = pub.usuarioId || pub.comercioId || pub.autorNome;

            return (
              <React.Fragment key={pub.id}>
                <FeedPostCard
                  pub={pub}
                  curtidaPorMim={curtidasUsuarioIds.includes(pub.id)}
                  usuarioLogado={usuarioLogado}
                  contaAtivaId={contaAtiva?.id}
                  codigoIndUsuario={contaAtiva?.codigoIndicacao}
                  onIrCadastroMonetizador={onIrCadastroMonetizador}
                  onAbrirPerfilPessoa={onAbrirPerfilPessoa}
                  onAlternarCurtida={onAlternarCurtida}
                  onEnviarComentario={onEnviarComentario}
                  onEditarComentario={onEditarComentario}
                  onExcluirComentario={onExcluirComentario}
                  onCompartilharPublicacao={onCompartilharPublicacao}
                  onRegistrarVisualizacao={onRegistrarVisualizacao}
                  onAbrirDenuncia={onAbrirDenuncia}
                  onExcluirMinhaPublicacao={onExcluirMinhaPublicacao}
                  ehAdm={ehAdm}
                  onEditarMinhaPublicacao={onEditarMinhaPublicacao}
                  onExcluirAdmPublicacao={onExcluirAdmPublicacao}
                  euSigoAutor={Boolean(seguindoMapa[autorKey])}
                  alterandoSeguirAutor={Boolean(seguindoCarregando[autorKey])}
                  onAlternarSeguirAutor={(id) => void alternarSeguirAutor(id)}
                />

                {patrocinado && (
                  <article className="bg-white border-2 border-amber-400 rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-950">
                        Patrocinado · {patrocinado.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                      </span>
                      <span className="text-xs font-bold text-amber-900 truncate">
                        {patrocinado.categoria} · {patrocinado.bairro}
                      </span>
                    </div>

                    {ehFotoEmpresaValida(patrocinado.foto) && (
                      <div className="w-full aspect-[16/10] bg-slate-900 overflow-hidden">
                        <img
                          src={patrocinado.foto}
                          alt={patrocinado.nome}
                          loading="lazy"
                          className="w-full h-full object-cover object-center block"
                        />
                      </div>
                    )}

                    <div className="p-4 space-y-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => onAbrirPerfilPessoa(patrocinado.id)}
                          className="text-lg font-black text-slate-950 hover:text-emerald-800 hover:underline text-left cursor-pointer"
                        >
                          {patrocinado.nome}
                        </button>
                        <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{patrocinado.bairro} · Indaiatuba</span>
                        </p>
                      </div>

                      {patrocinado.descricao && (
                        <p className="text-sm text-slate-800 line-clamp-2">{patrocinado.descricao}</p>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onVerEmpresa(patrocinado)}
                          className="min-h-[44px] px-3 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Store className="w-4 h-4 shrink-0" />
                          <span>Ver empresa</span>
                        </button>
                        <a
                          href={formatarWhatsappLink(
                            patrocinado.whatsapp,
                            `Olá ${patrocinado.nome}, vi sua empresa no Feed do INDAIÁ VIEWS!`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};
