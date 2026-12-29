import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Flag,
  Gift,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  PenSquare,
  Search,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Upload,
  Video,
  Wrench,
  X,
} from 'lucide-react';
import { CampoFotoFullBleed } from './AjustadorFotoModal';
import { ehFotoEmpresaValida } from './EmpresaFotoOuIniciais';
import type { AlvoDenunciaSocial } from './ModalDenunciaSocial';
import {
  CATEGORIAS_PRODUTO_MORADOR,
  TIPOS_POST_FEED,
  ehComercioPagoConfirmado,
  ehContaPortalOuAdm,
  formatarWhatsappLink,
  type CategoriaProdutoMorador,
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
  onAbrirPerfilPessoa: (identificador: string) => void;
  onVerEmpresa: (comercio: Comercio) => void;
  onAlternarCurtida: (publicacaoId: string) => void;
  onEnviarComentario: (
    publicacaoId: string,
    texto: string
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number }>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onPublicacaoCriada: (payload: {
    publicacao?: Publicacao;
    monetizador?: MonetizadorPerfil;
    contaSaldo?: ContaUsuarioSaldo;
  }) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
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

export const AvatarFullBleedAutor: React.FC<{
  nome: string;
  foto?: string;
  tamanho?: 'sm' | 'md';
}> = ({ nome, foto, tamanho = 'md' }) => {
  const [erroFoto, setErroFoto] = useState(false);
  const valida = ehFotoEmpresaValida(foto) && !erroFoto;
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
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number }>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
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
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onExcluirMinhaPublicacao,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const vistaRef = useRef(false);
  const [comentariosAbertos, setComentariosAbertos] = useState(false);
  const [textoComentario, setTextoComentario] = useState('');
  const [enviandoCom, setEnviandoCom] = useState(false);
  const [erroCom, setErroCom] = useState('');
  const [avisoAcao, setAvisoAcao] = useState('');
  const [avisoAuthLogin, setAvisoAuthLogin] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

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
    contaAtivaId && (pub.usuarioId === contaAtivaId || pub.comercioId === contaAtivaId)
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
      if (res.ganhouMissaoHoje && res.pontosMissao) {
        setAvisoAcao(`Comentário publicado! +${res.pontosMissao} pts hoje no Monetizador.`);
        window.setTimeout(() => setAvisoAcao(''), 4000);
      }
    } catch (err) {
      setErroCom(err instanceof Error ? err.message : 'Não foi possível enviar o comentário.');
    } finally {
      setEnviandoCom(false);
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

  const handleExcluir = async () => {
    if (!onExcluirMinhaPublicacao) return;
    setExcluindo(true);
    try {
      await onExcluirMinhaPublicacao(pub.id);
    } finally {
      setExcluindo(false);
    }
  };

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
              {bairroExibido} · {formatarTempoAtras(pub.criadoEm)} · {rotuloTipoPost(pub)}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {ehMeuPost && onExcluirMinhaPublicacao && (
            <button
              type="button"
              disabled={excluindo}
              onClick={() => void handleExcluir()}
              title="Excluir minha publicação"
              className="min-h-[38px] px-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Excluir</span>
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
            <span>Denunciar</span>
          </button>
        </div>
      </div>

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
                `Olá ${pub.autorNome}, vi sua publicação "${pub.titulo || pub.texto.slice(0, 40)}" no INDAIÁ NEWS!`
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
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {pub.comentarios.map((com) => (
                  <div
                    key={com.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        disabled={!com.usuarioId}
                        onClick={() => com.usuarioId && onAbrirPerfilPessoa(com.usuarioId)}
                        className="shrink-0 cursor-pointer disabled:cursor-default"
                      >
                        <AvatarFullBleedAutor nome={com.autor} foto={com.autorFoto} tamanho="sm" />
                      </button>
                      <div className="min-w-0">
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
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-800 break-words mt-0.5">
                          {com.texto}
                        </p>
                      </div>
                    </div>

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
                      <span>Denunciar</span>
                    </button>
                  </div>
                ))}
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

export const SecaoFeedCidade: React.FC<SecaoFeedCidadeProps> = ({
  publicacoes,
  comercios,
  curtidasUsuarioIds,
  usuarioLogado,
  tokenUsuario,
  contaAtiva,
  onIrCadastroMonetizador,
  onAbrirPerfilPessoa,
  onVerEmpresa,
  onAlternarCurtida,
  onEnviarComentario,
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onPublicacaoCriada,
  onExcluirMinhaPublicacao,
}) => {
  const [composerAberto, setComposerAberto] = useState(false);
  const [tipoPost, setTipoPost] = useState<TipoPostFeed>('foto_video');
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [bairro, setBairro] = useState('');
  const [whatsapp, setWhatsapp] = useState(contaAtiva?.whatsapp || '');
  const [preco, setPreco] = useState('');
  const [categoriaProduto, setCategoriaProduto] = useState<CategoriaProdutoMorador>('Outros');
  const [foto, setFoto] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [enviandoPost, setEnviandoPost] = useState(false);
  const [erroPost, setErroPost] = useState('');
  const [sucessoPost, setSucessoPost] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | TipoPostFeed>('todos');
  const [avisoVisitantePostar, setAvisoVisitantePostar] = useState(false);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const comerciosPatrocinados = useMemo(() => {
    const ativos = comercios.filter(
      (c) => ehComercioPagoConfirmado(c) && !ehContaPortalOuAdm({ id: c.id, nome: c.nome })
    );
    const rubi = ativos.filter((c) => c.planoDestaque === 'rubi');
    const ouro = ativos.filter((c) => c.planoDestaque === 'ouro');
    return [...rubi, ...ouro];
  }, [comercios]);

  const publicacoesFeedOrdenadas = useMemo(() => {
    const lista = [...publicacoes].sort(
      (a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0)
    );
    if (filtroTipo === 'todos') return lista;
    return lista.filter((p) => p.tipoPostFeed === filtroTipo);
  }, [publicacoes, filtroTipo]);

  const aoSelecionarVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (!arq.type.startsWith('video/')) {
      setErroPost('Selecione um arquivo de vídeo válido (MP4 ou WebM).');
      return;
    }
    if (arq.size > 18 * 1024 * 1024) {
      setErroPost('O vídeo deve ter no máximo 18 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVideoUrl(reader.result);
        setFoto('');
        setErroPost('');
      }
    };
    reader.readAsDataURL(arq);
  };

  const abrirComposer = () => {
    if (!usuarioLogado) {
      setAvisoVisitantePostar(true);
      return;
    }
    setAvisoVisitantePostar(false);
    setComposerAberto(true);
    setSucessoPost('');
    setErroPost('');
  };

  const publicarNoFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado || !tokenUsuario) {
      onIrCadastroMonetizador();
      return;
    }

    setEnviandoPost(true);
    setErroPost('');
    setSucessoPost('');

    try {
      if (tipoPost === 'vender_produto') {
        const resp = await fetch('/api/vender', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            Authorization: `Bearer ${tokenUsuario}`,
          },
          body: JSON.stringify({
            titulo: titulo.trim() || texto.trim().slice(0, 60),
            descricao: texto.trim(),
            preco: preco.trim(),
            categoria: categoriaProduto,
            bairro: bairro.trim() || contaAtiva?.cidade || 'Indaiatuba',
            whatsapp: whatsapp.trim() || contaAtiva?.whatsapp || '',
            foto,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          erro?: string;
          mensagem?: string;
        };
        if (!resp.ok) {
          throw new Error(data.erro || 'Não foi possível enviar o produto.');
        }
        setSucessoPost(
          data.mensagem ||
            'Produto enviado! Ele aparece no Vender e no Feed por 15 dias grátis após aprovação do ADM.'
        );
        setTitulo('');
        setTexto('');
        setPreco('');
        setFoto('');
        setComposerAberto(false);
        return;
      }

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
          tipoPostFeed: tipoPost,
          titulo: titulo.trim() || undefined,
          texto: texto.trim(),
          bairro: bairro.trim() || contaAtiva?.cidade || 'Indaiatuba',
          whatsapp: whatsapp.trim() || undefined,
          precoPromocao: preco.trim() || undefined,
          midiaTipo: videoUrl ? 'video' : foto ? 'foto' : 'nenhum',
          midiaUrl: foto || undefined,
          videoUrl: videoUrl || undefined,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        publicacao?: Publicacao;
        pontosCreditados?: number;
        monetizador?: MonetizadorPerfil;
        contaSaldo?: ContaUsuarioSaldo;
      };
      if (!resp.ok || !data.publicacao) {
        throw new Error(data.erro || 'Não foi possível publicar no Feed.');
      }

      onPublicacaoCriada({
        publicacao: data.publicacao,
        monetizador: data.monetizador,
        contaSaldo: data.contaSaldo,
      });
      setSucessoPost(
        data.pontosCreditados
          ? `Publicado no Feed da Cidade! Você ganhou +${data.pontosCreditados} pontos.`
          : 'Publicado no Feed da Cidade com sucesso!'
      );
      setTitulo('');
      setTexto('');
      setPreco('');
      setFoto('');
      setVideoUrl('');
      setComposerAberto(false);
    } catch (err) {
      setErroPost(err instanceof Error ? err.message : 'Erro ao publicar.');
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
      case 'vender_produto':
        return <ShoppingBag className="w-4 h-4 shrink-0" />;
      case 'servico':
        return <Wrench className="w-4 h-4 shrink-0" />;
      case 'achado_perdido':
        return <Search className="w-4 h-4 shrink-0" />;
      case 'doacao':
        return <Gift className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <div className="space-y-4 pb-6 max-w-2xl mx-auto">
      {/* Cabeçalho do Feed da Cidade */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              Feed de Indaiatuba
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Publicações dos moradores e comércios da cidade · ganhe pontos postando e interagindo
            </p>
          </div>
          {contaAtiva?.codigoIndicacao && (
            <span className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5 shrink-0">
              {contaAtiva.codigoIndicacao}
            </span>
          )}
        </div>

        {/* Botão grande O que você quer postar hoje? */}
        <button
          type="button"
          onClick={abrirComposer}
          className="w-full min-h-[52px] px-4 rounded-2xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm sm:text-base font-black flex items-center justify-between gap-3 cursor-pointer shadow-sm transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <PenSquare className="w-5 h-5 text-[#FACC15] shrink-0" />
            <span>O que você quer postar hoje?</span>
          </span>
          <span className="text-xs font-extrabold text-[#FACC15] shrink-0">Postar agora</span>
        </button>

        {avisoVisitantePostar && !usuarioLogado && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs sm:text-sm font-bold text-amber-950">
              Você pode ver todo o Feed grátis. Para postar, curtir, comentar e ganhar pontos, faça o cadastro grátis de Monetizador.
            </p>
            <button
              type="button"
              onClick={onIrCadastroMonetizador}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B3D24] text-white text-xs sm:text-sm font-black shrink-0 cursor-pointer"
            >
              Cadastrar grátis
            </button>
          </div>
        )}

        {sucessoPost && (
          <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{sucessoPost}</span>
          </p>
        )}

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

      {/* Formulário expandido de publicação */}
      {composerAberto && (
        <form
          onSubmit={publicarNoFeed}
          className="bg-white border-2 border-emerald-700 rounded-2xl p-4 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Nova publicação no Feed
            </h2>
            <button
              type="button"
              onClick={() => setComposerAberto(false)}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TIPOS_POST_FEED.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTipoPost(item.id);
                  setErroPost('');
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 text-xs sm:text-sm font-black cursor-pointer transition-colors ${
                  tipoPost === item.id
                    ? 'bg-[#0B3D24] text-white border-[#0B3D24]'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {renderIconeTipo(item.id)}
                <span className="truncate">{item.rotulo}</span>
              </button>
            ))}
          </div>

          {tipoPost === 'vender_produto' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950">
              Anúncio de morador grátis por 15 dias! O ADM aprova antes de aparecer na aba Vender e no Feed.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                {tipoPost === 'vender_produto' ? 'Nome do produto *' : 'Título (opcional)'}
              </label>
              <input
                type="text"
                maxLength={120}
                required={tipoPost === 'vender_produto'}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder={
                  tipoPost === 'vender_produto'
                    ? 'Ex.: Bicicleta aro 29 pouco usada'
                    : 'Ex.: Novidade no Jardim Morada do Sol'
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Bairro em Indaiatuba *
              </label>
              <input
                type="text"
                maxLength={80}
                required
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex.: Centro, Cidade Nova, Morada do Sol"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>
          </div>

          {tipoPost === 'vender_produto' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  Categoria *
                </label>
                <select
                  value={categoriaProduto}
                  onChange={(e) => setCategoriaProduto(e.target.value as CategoriaProdutoMorador)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  {CATEGORIAS_PRODUTO_MORADOR.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  Preço *
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  placeholder="Ex.: R$ 450,00"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(19) 99999-9999"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>
          )}

          {(tipoPost === 'servico' || tipoPost === 'achado_perdido' || tipoPost === 'doacao') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  WhatsApp para contato (opcional)
                </label>
                <input
                  type="tel"
                  maxLength={30}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(19) 99999-9999"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              {tipoPost === 'servico' && (
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                    Valor ou orçamento (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    placeholder="Ex.: A partir de R$ 80"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
              Descrição da publicação *
            </label>
            <textarea
              rows={3}
              required
              maxLength={1200}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva com respeito para os moradores de Indaiatuba..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>

          {/* Foto full-bleed (com AjustadorFotoModal) ou Vídeo */}
          {tipoPost !== 'texto' && (
            <div className="space-y-3">
              {!videoUrl && (
                <CampoFotoFullBleed
                  label={
                    tipoPost === 'vender_produto'
                      ? 'Foto do produto (obrigatória) *'
                      : 'Foto da publicação (preenche todo o card)'
                  }
                  foto={foto}
                  onChange={(novaFoto) => {
                    setFoto(novaFoto);
                    if (novaFoto) setVideoUrl('');
                  }}
                  textoBotaoVazio="Escolher foto do aparelho"
                  onErro={(msg) => setErroPost(msg)}
                />
              )}

              {tipoPost === 'foto_video' && !foto && (
                <div className="space-y-2">
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/*"
                    onChange={aoSelecionarVideo}
                    className="sr-only"
                  />
                  {videoUrl ? (
                    <div className="space-y-2">
                      <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-black">
                        <video src={videoUrl} controls className="w-full h-full object-cover" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setVideoUrl('')}
                        className="min-h-[40px] px-3.5 rounded-xl bg-red-50 text-red-700 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Remover vídeo</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Video className="w-4 h-4 text-emerald-700" />
                      <Upload className="w-4 h-4" />
                      <span>Ou enviar um vídeo curto (até 18 MB)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {erroPost && (
            <p className="text-xs sm:text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{erroPost}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerAberto(false)}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviandoPost}
              className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {enviandoPost ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Validando e postando...</span>
                </>
              ) : (
                <span>
                  {tipoPost === 'vender_produto' ? 'Enviar produto grátis' : 'Publicar no Feed'}
                </span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Lista do Feed com Patrocinado Ouro/Rubi a cada 5 publicações */}
      {publicacoesFeedOrdenadas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-emerald-700 mx-auto" />
          <p className="text-base font-black text-slate-900">Nenhuma publicação ainda neste filtro</p>
          <p className="text-sm text-slate-600">
            Toque em &ldquo;O que você quer postar hoje?&rdquo; para movimentar Indaiatuba.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {publicacoesFeedOrdenadas.map((pub, idx) => {
            const deveMostrarPatrocinado =
              comerciosPatrocinados.length > 0 && (idx + 1) % 5 === 0;
            const patrocinado = deveMostrarPatrocinado
              ? comerciosPatrocinados[Math.floor(idx / 5) % comerciosPatrocinados.length]
              : null;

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
                  onCompartilharPublicacao={onCompartilharPublicacao}
                  onRegistrarVisualizacao={onRegistrarVisualizacao}
                  onAbrirDenuncia={onAbrirDenuncia}
                  onExcluirMinhaPublicacao={onExcluirMinhaPublicacao}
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
                            `Olá ${patrocinado.nome}, vi sua empresa no Feed do INDAIÁ NEWS!`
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
