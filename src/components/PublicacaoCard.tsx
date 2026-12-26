import React, { useEffect, useRef, useState } from 'react';
import {
  Coins,
  Eye,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Music,
  Pencil,
  Phone,
  Send,
  Share2,
  Store,
  ThumbsUp,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  calcularPontosPublicacao,
  corrigirMarcaIndaiaNews,
  formatarWhatsappLink,
  montarLinkIndicacaoPublico,
  montarMensagemIndicacao,
  type Publicacao,
} from '../types';
import { AvatarUsuario } from './AvatarUsuario';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import { TextoComLinks, truncarTextoSemCortarLink } from './TextoComLinks';
import { VideoReelPlayer } from './VideoReelPlayer';

interface PublicacaoCardProps {
  publicacao: Publicacao;
  curtidaPorMim: boolean;
  amadaPorMim: boolean;
  apoiadaPorMim?: boolean;
  onCurtir: (id: string) => void;
  onAmei: (id: string) => void;
  onApoiar?: (id: string) => void;
  onComentar: (
    id: string,
    texto: string
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number } | void>;
  onVisualizar: (id: string) => void;
  mostrarBotaoApoiar?: boolean;
  codigoIndicacaoUsuario?: string;
  usuarioLogadoId?: string;
  usuarioLogadoNome?: string;
  usuarioLogadoFoto?: string;
  onSolicitarLogin?: () => void;
  onEditar?: (publicacao: Publicacao) => void;
  onExcluir?: (id: string) => Promise<void>;
}

function tempoRelativoPt(iso: string): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} min`;
  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `${diffHoras} h`;
  const diffDias = Math.floor(diffHoras / 24);
  return diffDias === 1 ? '1 d' : `${diffDias} d`;
}

export const PublicacaoCard: React.FC<PublicacaoCardProps> = ({
  publicacao,
  curtidaPorMim,
  amadaPorMim,
  apoiadaPorMim = false,
  onCurtir,
  onAmei,
  onApoiar,
  onComentar,
  onVisualizar,
  mostrarBotaoApoiar = false,
  codigoIndicacaoUsuario,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
  onEditar,
  onExcluir,
}) => {
  const [comentariosAbertos, setComentariosAbertos] = useState(false);
  const [textoComentario, setTextoComentario] = useState('');
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [erroComentario, setErroComentario] = useState('');
  const [avisoComentario, setAvisoComentario] = useState('');
  const [compartilhadoAviso, setCompartilhadoAviso] = useState(false);
  const [erroImagem, setErroImagem] = useState(false);
  const [erroAvatar, setErroAvatar] = useState(false);
  const [textoExpandido, setTextoExpandido] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');

  const cardRef = useRef<HTMLElement | null>(null);
  const inputComentarioRef = useRef<HTMLInputElement | null>(null);
  const visualizouRef = useRef(false);

  useEffect(() => {
    setErroAvatar(false);
  }, [publicacao.autorFoto]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('portal:comentarios-abertos', {
        detail: { id: publicacao.id, aberto: comentariosAbertos },
      })
    );
    return () => {
      if (comentariosAbertos) {
        window.dispatchEvent(
          new CustomEvent('portal:comentarios-abertos', {
            detail: { id: publicacao.id, aberto: false },
          })
        );
      }
    };
  }, [comentariosAbertos, publicacao.id]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || visualizouRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !visualizouRef.current) {
          visualizouRef.current = true;
          onVisualizar(publicacao.id);
          observer.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [publicacao.id, onVisualizar]);

  if (oculta) return null;

  const temAutorCadastrado = Boolean(publicacao.usuarioId || publicacao.comercioId);
  const pontosAtuais = temAutorCadastrado
    ? calcularPontosPublicacao(publicacao.visualizacoes)
    : 0;
  const restoVisualizacoes = publicacao.visualizacoes % 100;
  const faltamVisualizacoes = restoVisualizacoes === 0 ? 100 : 100 - restoVisualizacoes;

  const localTexto = publicacao.bairro
    ? `${publicacao.bairro}, Indaiatuba`
    : 'Indaiatuba, SP';

  const autorNomeLimpo = corrigirMarcaIndaiaNews(publicacao.autorNome);
  const textoCompleto = corrigirMarcaIndaiaNews(
    publicacao.titulo
      ? `${publicacao.titulo} — ${publicacao.texto}`
      : publicacao.texto
  );
  const resultadoTruncamento = textoExpandido
    ? { textoExibido: textoCompleto, truncado: false }
    : textoCompleto.length > 115
      ? truncarTextoSemCortarLink(textoCompleto, 112)
      : { textoExibido: textoCompleto, truncado: false };
  const precisaTruncar = resultadoTruncamento.truncado;
  const textoExibido = resultadoTruncamento.textoExibido;

  const compartilhar = async () => {
    const linkPublico = montarLinkIndicacaoPublico(codigoIndicacaoUsuario);
    const texto = codigoIndicacaoUsuario
      ? montarMensagemIndicacao(codigoIndicacaoUsuario)
      : `${autorNomeLimpo}: ${corrigirMarcaIndaiaNews(publicacao.titulo || publicacao.texto)} - ${linkPublico}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `INDAIÁ NEWS — Portal de Indaiatuba · ${autorNomeLimpo}`,
          text: texto,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(texto);
      }
      setCompartilhadoAviso(true);
      window.setTimeout(() => setCompartilhadoAviso(false), 2200);
    } catch {
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(texto);
        }
      } catch {
        // ignora
      }
      setCompartilhadoAviso(true);
      window.setTimeout(() => setCompartilhadoAviso(false), 2200);
    }
  };

  const enviarComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    const textoLimpo = textoComentario.trim();
    if (!textoLimpo || enviandoComentario) return;

    setErroComentario('');
    setAvisoComentario('');
    setEnviandoComentario(true);
    try {
      const resultado = await onComentar(publicacao.id, textoLimpo);
      setTextoComentario('');
      // Solta o foco do campo para fechar o teclado no celular e destravar a rolagem imediatamente
      inputComentarioRef.current?.blur();
      if (resultado?.ganhouMissaoHoje) {
        setAvisoComentario(
          `Comentário publicado! Missão 2 concluída hoje (+${resultado.pontosMissao || 10} pontos).`
        );
      } else {
        setAvisoComentario('Comentário publicado!');
      }
      window.setTimeout(() => {
        setAvisoComentario('');
      }, 4000);
    } catch (err) {
      setErroComentario(
        err instanceof Error
          ? err.message
          : 'Não foi possível publicar o comentário. Tente novamente.'
      );
    } finally {
      setEnviandoComentario(false);
    }
  };

  return (
    <article
      ref={cardRef}
      className="w-full bg-white border-b-[6px] border-slate-200 rounded-none shadow-none"
    >
      {/* Linha 1 e 2: Cabeçalho exato estilo Facebook */}
      <div className="px-3 pt-3 pb-2 flex items-start justify-between gap-2 relative">
        <div className="flex items-start gap-3 min-w-0">
          {/* Foto de perfil redonda com borda azul/vermelha */}
          <div className="p-[2px] rounded-full bg-gradient-to-tr from-blue-600 via-rose-500 to-amber-500 shrink-0">
            <div className="relative w-11 h-11 rounded-full bg-[#0B3D24] border-2 border-white text-amber-400 font-bold text-base flex items-center justify-center overflow-hidden">
              {publicacao.autorFoto && !erroAvatar ? (
                <>
                  <img
                    src={publicacao.autorFoto}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-35 pointer-events-none"
                  />
                  <div className="relative z-10 w-full h-full p-[14%] flex items-center justify-center">
                    <img
                      src={publicacao.autorFoto}
                      alt={autorNomeLimpo}
                      referrerPolicy="no-referrer"
                      onError={() => setErroAvatar(true)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </>
              ) : (
                autorNomeLimpo.charAt(0).toUpperCase()
              )}
            </div>
          </div>

          <div className="min-w-0">
            {/* Linha 1: nome em negrito + "está em" + local em negrito */}
            <p className="text-base sm:text-[17px] leading-snug text-slate-950 break-words">
              <strong className="font-extrabold">{autorNomeLimpo}</strong>{' '}
              <span className="text-slate-700 font-normal">está em</span>{' '}
              <strong className="font-extrabold">{localTexto}</strong>
            </p>

            {/* Linha 2: "4 h · ♫ Categoria · ícone de público" em cinza de alto contraste */}
            <div className="flex flex-wrap items-center gap-1.5 text-[13.5px] sm:text-sm font-medium text-slate-600 mt-0.5">
              <span>{tempoRelativoPt(publicacao.criadoEm)}</span>
              <span aria-hidden="true">·</span>
              <Music className="w-3.5 h-3.5 text-slate-600 inline shrink-0" />
              <span className="break-words">
                {publicacao.profissao ||
                  publicacao.subtipoVoz ||
                  publicacao.categoria ||
                  (publicacao.comercioId || publicacao.whatsapp
                    ? 'Comércio de Indaiatuba'
                    : 'Publicação')}
              </span>
              <span aria-hidden="true">·</span>
              <Globe className="w-4 h-4 text-slate-600 inline shrink-0" aria-label="Público" />
            </div>
          </div>
        </div>

        {/* Direita: os 3 pontinhos ... e o X de fechar */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMenuAberto((m) => !m)}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
            aria-label="Mais opções"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setOculta(true)}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
            aria-label="Ocultar publicação"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {menuAberto && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuAberto(false)}
            />
            <div className="absolute right-3 top-12 z-20 w-60 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 text-sm font-bold text-slate-900">
              {Boolean(
                usuarioLogadoId &&
                  (publicacao.usuarioId === usuarioLogadoId ||
                    publicacao.comercioId === usuarioLogadoId)
              ) && (
                <>
                  {onEditar && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAberto(false);
                        onEditar(publicacao);
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-emerald-50 text-emerald-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 shrink-0" />
                      <span>Editar publicação</span>
                    </button>
                  )}
                  {onExcluir && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAberto(false);
                        setErroExclusao('');
                        setConfirmandoExclusao(true);
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-red-50 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Excluir publicação</span>
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  compartilhar();
                  setMenuAberto(false);
                }}
                className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>Copiar link da publicação</span>
              </button>
            </div>
          </>
        )}

        {confirmandoExclusao && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar exclusão"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => {
              if (!excluindo) setConfirmandoExclusao(false);
            }}
          >
            <div
              className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1.5 text-center">
                <h3 className="text-xl font-black text-slate-950">
                  Excluir esta publicação?
                </h3>
                <p className="text-sm font-medium text-slate-600">
                  Ela será removida do Portal e não poderá ser recuperada.
                </p>
              </div>

              {erroExclusao && (
                <p className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-sm font-bold text-red-700 text-center">
                  {erroExclusao}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={() => setConfirmandoExclusao(false)}
                  className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-base font-extrabold cursor-pointer disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={excluindo}
                  onClick={async () => {
                    if (!onExcluir) return;
                    setExcluindo(true);
                    setErroExclusao('');
                    try {
                      await onExcluir(publicacao.id);
                      setConfirmandoExclusao(false);
                    } catch (err) {
                      setErroExclusao(
                        err instanceof Error
                          ? err.message
                          : 'Não foi possível excluir a publicação.'
                      );
                    } finally {
                      setExcluindo(false);
                    }
                  }}
                  className="min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-base font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {excluindo ? 'Excluindo...' : 'Excluir'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Linha 3: texto da publicação "... mais" em cinza */}
      <div className="px-3.5 pb-3 space-y-1.5">
        <p className="text-base sm:text-[17px] text-slate-950 leading-relaxed whitespace-pre-line break-words">
          <TextoComLinks texto={textoExibido} />
          {precisaTruncar && (
            <>
              {' ... '}
              <button
                type="button"
                onClick={() => setTextoExpandido(true)}
                className="text-slate-700 font-bold hover:underline cursor-pointer"
              >
                mais
              </button>
            </>
          )}
        </p>

        {(publicacao.precoPromocao || publicacao.endereco || publicacao.whatsapp) && (
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-sm sm:text-[15px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {publicacao.precoPromocao && (
                <span className="text-emerald-900 font-extrabold tabular-nums">
                  {publicacao.precoPromocao}
                </span>
              )}
              {publicacao.endereco && (
                <span className="text-slate-700 font-medium break-words">{publicacao.endereco}</span>
              )}
            </div>

            {publicacao.whatsapp && (
              <a
                href={formatarWhatsappLink(
                  publicacao.whatsapp,
                  `Olá! Vi sua publicação no INDAIÁ NEWS — Portal de Indaiatuba.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-800 font-extrabold hover:underline whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Foto / Vídeo da publicação em tela cheia, de borda a borda, sem corte lateral, sem borda arredondada */}
      {publicacao.midiaTipo === 'foto' && publicacao.midiaUrl && !erroImagem && (
        <div className="relative w-full bg-[#0B3D24] overflow-hidden rounded-none">
          <img
            src={publicacao.midiaUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-40 pointer-events-none"
          />
          <img
            src={publicacao.midiaUrl}
            alt={corrigirMarcaIndaiaNews(publicacao.titulo || autorNomeLimpo)}
            referrerPolicy="no-referrer"
            onError={() => setErroImagem(true)}
            className="relative z-10 w-full max-h-[600px] object-contain mx-auto block rounded-none"
          />
        </div>
      )}
      {publicacao.midiaTipo === 'foto' && erroImagem && (
        <div className="w-full h-56 overflow-hidden rounded-none">
          <EmpresaFotoOuIniciais
            foto=""
            nome={autorNomeLimpo}
            modo="card"
            mostrarNomeAbaixo
          />
        </div>
      )}
      {(Boolean(publicacao.videoUrl) || publicacao.midiaTipo === 'video' || Boolean(publicacao.videoInvalido)) && (
        <VideoReelPlayer
          titulo={publicacao.titulo}
          autorNome={publicacao.autorNome}
          videoInvalido={publicacao.videoInvalido}
          midiaUrl={
            publicacao.videoUrl ||
            (publicacao.midiaTipo === 'video' ? publicacao.midiaUrl : undefined)
          }
          roteiro={publicacao.videoRoteiro}
        />
      )}

      {/* Pontuação por alcance da Publicação: 20 pontos a cada 100 visualizações válidas (somente usuários cadastrados) */}
      <div className="relative overflow-hidden px-3.5 py-2.5 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-y-2 border-amber-400 flex flex-wrap items-center justify-between gap-2 text-sm sm:text-[15px]">
        {pontosAtuais > 0 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <Coins className="w-4 h-4 text-amber-600/80 absolute left-[18%] top-0 animate-moeda-caindo" />
            <Coins
              className="w-4 h-4 text-yellow-700/75 absolute left-[52%] top-0 animate-moeda-caindo"
              style={{ animationDelay: '0.7s' }}
            />
            <Coins
              className="w-4 h-4 text-amber-700/80 absolute right-[15%] top-0 animate-moeda-caindo"
              style={{ animationDelay: '1.3s' }}
            />
          </div>
        )}
        <div className="relative flex items-center gap-2 text-slate-950 font-extrabold">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <span>Pontos por alcance:</span>
          <span className="text-xl sm:text-2xl font-black text-emerald-800 tabular-nums drop-shadow-xs">
            {pontosAtuais.toLocaleString('pt-BR')} pts
          </span>
        </div>
        <span className="relative text-slate-900 font-bold tabular-nums">
          {temAutorCadastrado
            ? `Faltam ${faltamVisualizacoes} visualizações para +20 pontos`
            : 'Cadastre-se para pontuar com visualizações'}
        </span>
      </div>

      {/* Barra de Ações: Curtir (joinha vazio que fica verde), Amei, Comentar, Compartilhar e Visualizações na direita */}
      <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-t border-slate-100">
        <div className="flex items-center flex-wrap gap-1">
          <button
            type="button"
            onClick={() => onCurtir(publicacao.id)}
            className={`min-h-[46px] px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold transition-colors cursor-pointer ${
              curtidaPorMim ? 'text-emerald-700' : 'text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ThumbsUp
              className={`w-[18px] h-[18px] transition-colors ${
                curtidaPorMim ? 'text-emerald-600 fill-emerald-600' : 'text-slate-700'
              }`}
            />
            <span>Curtir</span>
            <span className="tabular-nums text-sm">({publicacao.curtidas})</span>
          </button>

          <button
            type="button"
            onClick={() => onAmei(publicacao.id)}
            className={`min-h-[46px] px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold transition-colors cursor-pointer ${
              amadaPorMim ? 'text-rose-700' : 'text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Heart
              className={`w-[18px] h-[18px] transition-colors ${
                amadaPorMim ? 'text-rose-600 fill-rose-600' : 'text-slate-700'
              }`}
            />
            <span>Amei</span>
            <span className="tabular-nums text-sm">({publicacao.amei})</span>
          </button>

          <button
            type="button"
            onClick={() => setComentariosAbertos((a) => !a)}
            className="min-h-[46px] px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-[18px] h-[18px] text-slate-700" />
            <span>Comentar</span>
            <span className="tabular-nums text-sm">({publicacao.comentarios.length})</span>
          </button>

          <button
            type="button"
            onClick={compartilhar}
            className="min-h-[46px] px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Share2 className="w-[18px] h-[18px] text-slate-700" />
            <span>{compartilhadoAviso ? 'Copiado!' : 'Compartilhar'}</span>
          </button>

          {mostrarBotaoApoiar && onApoiar && (
            <button
              type="button"
              onClick={() => onApoiar(publicacao.id)}
              className={`min-h-[44px] px-3.5 rounded-lg inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-extrabold transition-colors cursor-pointer ${
                apoiadaPorMim
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-amber-100 text-amber-950 hover:bg-amber-200'
              }`}
            >
              <span>Apoiar</span>
              <span className="tabular-nums">({publicacao.apoiar})</span>
            </button>
          )}
        </div>

        <div
          className="px-2 py-1.5 inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-slate-700 shrink-0 tabular-nums"
          title="Total de visualizações"
        >
          <Eye className="w-[18px] h-[18px] text-slate-600" />
          <span>{publicacao.visualizacoes.toLocaleString('pt-BR')}</span>
        </div>
      </div>

      {/* Área de Comentários */}
      {comentariosAbertos && (
        <div className="px-3.5 py-3.5 bg-slate-50 border-t border-slate-200 space-y-3">
          {publicacao.comentarios.length === 0 ? (
            <p className="text-sm font-medium text-slate-700">
              Nenhum comentário ainda. Seja o primeiro a comentar!
            </p>
          ) : (
            <div className="space-y-2.5">
              {publicacao.comentarios.map((c) => {
                const ehVisitante =
                  c.tipoAutor === 'visitante' || (!c.usuarioId && c.autor === 'Visitante');
                return (
                  <div
                    key={c.id}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 flex items-start gap-2.5"
                  >
                    {ehVisitante ? (
                      <div
                        aria-label="Visitante"
                        className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 text-slate-600 flex items-center justify-center shrink-0 mt-0.5"
                      >
                        <User className="w-5 h-5" />
                      </div>
                    ) : (
                      <AvatarUsuario
                        nome={c.autor}
                        foto={c.autorFoto}
                        tamanho="sm"
                        className="w-9 h-9 text-sm mt-0.5"
                      />
                    )}
                    <div className="flex-1 min-w-0 flex items-start justify-between gap-2.5">
                      <p className="text-sm sm:text-base text-slate-900 leading-snug whitespace-pre-line break-words flex-1 min-w-0">
                        <TextoComLinks texto={corrigirMarcaIndaiaNews(c.texto)} />
                      </p>
                      <span className="text-xs sm:text-sm font-medium text-slate-500 shrink-0 pt-0.5 tabular-nums">
                        {tempoRelativoPt(c.criadoEm)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <form onSubmit={enviarComentario} className="space-y-2">
            <div className="flex items-center gap-2">
              {usuarioLogadoId ? (
                <AvatarUsuario
                  nome={usuarioLogadoNome || 'Usuário'}
                  foto={usuarioLogadoFoto}
                  tamanho="sm"
                  className="w-9 h-9 text-sm shrink-0"
                />
              ) : (
                <div
                  aria-label="Visitante"
                  className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 text-slate-600 flex items-center justify-center shrink-0"
                >
                  <User className="w-5 h-5" />
                </div>
              )}
              <input
                ref={inputComentarioRef}
                data-campo-comentario="true"
                type="text"
                value={textoComentario}
                onChange={(e) => {
                  setTextoComentario(e.target.value);
                  if (erroComentario) setErroComentario('');
                }}
                placeholder="Escreva um comentário..."
                disabled={enviandoComentario}
                maxLength={400}
                className="flex-1 min-w-0 min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-950 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-700 disabled:opacity-70"
              />
              <button
                type="submit"
                disabled={enviandoComentario || !textoComentario.trim()}
                className="min-h-[46px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm sm:text-base font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{enviandoComentario ? 'Verificando...' : 'Enviar'}</span>
              </button>
            </div>
            {erroComentario && (
              <p
                role="alert"
                className="text-xs sm:text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
              >
                {erroComentario}
              </p>
            )}
            {avisoComentario && (
              <p
                role="status"
                className="text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2"
              >
                {avisoComentario}
              </p>
            )}
          </form>
        </div>
      )}
    </article>
  );
};
