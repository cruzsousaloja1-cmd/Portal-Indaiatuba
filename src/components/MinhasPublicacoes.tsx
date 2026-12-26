import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Camera,
  Eye,
  Film,
  Heart,
  Megaphone,
  MessageCircle,
  Pencil,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { corrigirMarcaIndaiaNews, type Publicacao } from '../types';
import { TextoComLinks, truncarTextoSemCortarLink } from './TextoComLinks';

interface ItemExtraConta {
  id: string;
  tipo: 'video' | 'catalogo' | 'anuncio';
  titulo: string;
  descricao?: string;
  fotoUrl?: string;
  videoUrl?: string;
  criadoEm: string;
  status: string;
  totalItensCatalogo?: number;
}

interface MinhasPublicacoesProps {
  usuarioId: string;
  tokenUsuario: string;
  chaveAtualizacao?: number;
  ehComercio?: boolean;
  fotoFallback?: string;
  onEditar: (pub: Publicacao) => void;
  onExcluir: (id: string) => Promise<void>;
  onIrPostar?: () => void;
  onAbrirCatalogo?: () => void;
  onIrCriarRubi?: (aba: 'video' | 'catalogo' | 'anuncio') => void;
  onPortalAtualizado?: () => void;
}

function formatarDataPt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export const MinhasPublicacoes: React.FC<MinhasPublicacoesProps> = ({
  usuarioId,
  tokenUsuario,
  chaveAtualizacao = 0,
  ehComercio = false,
  fotoFallback = '',
  onEditar,
  onExcluir,
  onIrPostar,
  onAbrirCatalogo,
  onIrCriarRubi,
  onPortalAtualizado,
}) => {
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);
  const [itensExtras, setItensExtras] = useState<ItemExtraConta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Modal de confirmação de exclusão (publicação ou item extra)
  const [pubParaExcluir, setPubParaExcluir] = useState<Publicacao | null>(null);
  const [extraParaExcluir, setExtraParaExcluir] = useState<ItemExtraConta | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');

  // Modal de edição rápida para itens extras (Vídeo Rubi / Anúncio / Catálogo)
  const [extraEditando, setExtraEditando] = useState<ItemExtraConta | null>(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editFotoUrl, setEditFotoUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [salvandoExtra, setSalvandoExtra] = useState(false);
  const [erroEditExtra, setErroEditExtra] = useState('');

  const carregar = useCallback(async () => {
    if (!usuarioId || !tokenUsuario) {
      setPublicacoes([]);
      setItensExtras([]);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/publicacoes/minhas', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        publicacoes?: Publicacao[];
        itensExtras?: ItemExtraConta[];
        erro?: string;
      };
      if (!resp.ok) {
        setErro(payload.erro || 'Não foi possível carregar suas publicações.');
        setPublicacoes([]);
        setItensExtras([]);
      } else {
        setPublicacoes(Array.isArray(payload.publicacoes) ? payload.publicacoes : []);
        setItensExtras(Array.isArray(payload.itensExtras) ? payload.itensExtras : []);
      }
    } catch {
      setErro('Erro de conexão ao buscar suas publicações.');
    } finally {
      setCarregando(false);
    }
  }, [usuarioId, tokenUsuario]);

  useEffect(() => {
    void carregar();
  }, [carregar, chaveAtualizacao]);

  const confirmarExclusao = async () => {
    if (!pubParaExcluir && !extraParaExcluir) return;
    setExcluindo(true);
    setErroExclusao('');
    try {
      if (pubParaExcluir) {
        await onExcluir(pubParaExcluir.id);
        setPublicacoes((atual) => atual.filter((p) => p.id !== pubParaExcluir.id));
        setPubParaExcluir(null);
      } else if (extraParaExcluir) {
        const resp = await fetch('/api/publicacoes/extra', {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenUsuario}`,
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({
            id: extraParaExcluir.id,
            tipo: extraParaExcluir.tipo,
            titulo: extraParaExcluir.titulo,
            videoUrl: extraParaExcluir.videoUrl,
          }),
        });
        const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
        if (!resp.ok) {
          throw new Error(payload.erro || 'Não foi possível excluir este item.');
        }
        setItensExtras((atual) => atual.filter((x) => x.id !== extraParaExcluir.id));
        setExtraParaExcluir(null);
        onPortalAtualizado?.();
      }
    } catch (err) {
      setErroExclusao(
        err instanceof Error ? err.message : 'Não foi possível excluir a publicação.'
      );
    } finally {
      setExcluindo(false);
    }
  };

  const abrirEdicaoExtra = (extra: ItemExtraConta) => {
    setErroEditExtra('');
    setExtraEditando(extra);
    setEditTitulo(corrigirMarcaIndaiaNews(extra.titulo || ''));
    setEditDescricao(corrigirMarcaIndaiaNews(extra.descricao || ''));
    setEditFotoUrl(extra.fotoUrl || '');
    setEditVideoUrl(extra.videoUrl || '');
  };

  const salvarEdicaoExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraEditando) return;
    setSalvandoExtra(true);
    setErroEditExtra('');
    try {
      const tituloFinal = corrigirMarcaIndaiaNews(editTitulo.trim());
      const descFinal = corrigirMarcaIndaiaNews(editDescricao.trim());
      const resp = await fetch('/api/publicacoes/extra', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          id: extraEditando.id,
          tipo: extraEditando.tipo,
          tituloAnterior: extraEditando.titulo,
          titulo: tituloFinal,
          descricao: descFinal,
          fotoUrl: editFotoUrl.trim(),
          videoUrl: editVideoUrl.trim(),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível salvar as alterações.');
      }
      setItensExtras((atual) =>
        atual.map((x) =>
          x.id === extraEditando.id
            ? {
                ...x,
                titulo: tituloFinal || x.titulo,
                descricao: descFinal,
                fotoUrl: editFotoUrl.trim() || undefined,
                videoUrl: editVideoUrl.trim() || undefined,
              }
            : x
        )
      );
      setExtraEditando(null);
      onPortalAtualizado?.();
    } catch (err) {
      setErroEditExtra(
        err instanceof Error ? err.message : 'Erro ao salvar as alterações.'
      );
    } finally {
      setSalvandoExtra(false);
    }
  };

  const modalExcluirAberto = Boolean(pubParaExcluir || extraParaExcluir);

  return (
    <section
      aria-label="Minhas Publicações"
      className="bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-black text-slate-950">Minhas Publicações</h3>
          <p className="text-sm font-semibold text-slate-600">
            {ehComercio
              ? `Anúncios, vídeos e catálogos salvos no Portal (${publicacoes.length + itensExtras.length})`
              : `Todas as postagens salvas na sua conta (${publicacoes.length + itensExtras.length})`}
          </p>
        </div>
        {onIrPostar && (
          <button
            type="button"
            onClick={onIrPostar}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
          >
            Nova Publicação
          </button>
        )}
      </div>

      {carregando ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm font-bold text-slate-600">
          Carregando suas publicações...
        </div>
      ) : erro ? (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
          {erro}
        </div>
      ) : publicacoes.length === 0 && itensExtras.length === 0 ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
          <p className="text-base font-bold text-slate-700">
            Você ainda não fez nenhuma publicação.
          </p>
          {onIrPostar && (
            <button
              type="button"
              onClick={onIrPostar}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black cursor-pointer"
            >
              Fazer minha primeira publicação
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {itensExtras.map((extra) => (
            <div
              key={extra.id}
              className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-3.5"
            >
              <div className="w-full sm:w-28 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center relative">
                {extra.tipo === 'video' && extra.videoUrl ? (
                  <>
                    <video
                      src={extra.videoUrl}
                      poster={extra.fotoUrl || fotoFallback || undefined}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover bg-black"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md bg-rose-700 text-white text-[11px] font-black inline-flex items-center gap-1">
                      <Film className="w-3 h-3" />
                      <span>Vídeo Rubi</span>
                    </span>
                  </>
                ) : extra.fotoUrl || fotoFallback ? (
                  <img
                    src={extra.fotoUrl || fotoFallback}
                    alt={corrigirMarcaIndaiaNews(extra.titulo)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain bg-[#0B3D24] p-1"
                  />
                ) : extra.tipo === 'catalogo' ? (
                  <BookOpen className="w-7 h-7 text-slate-500" />
                ) : (
                  <Megaphone className="w-7 h-7 text-slate-500" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-black uppercase ${
                      extra.tipo === 'video'
                        ? 'bg-rose-100 text-rose-800'
                        : extra.tipo === 'catalogo'
                        ? 'bg-slate-200 text-slate-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {extra.tipo === 'video'
                      ? 'Vídeo Rubi'
                      : extra.tipo === 'catalogo'
                      ? 'Catálogo'
                      : 'Anúncio'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-black bg-emerald-100 text-emerald-800">
                    {extra.status}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-black text-slate-950 leading-snug break-words">
                  {corrigirMarcaIndaiaNews(extra.titulo)}
                </h4>
                {extra.descricao && (
                  <p className="text-sm text-slate-700 leading-snug line-clamp-2 break-words">
                    {corrigirMarcaIndaiaNews(extra.descricao)}
                  </p>
                )}
                <p className="text-xs sm:text-sm font-semibold text-slate-600">
                  {formatarDataPt(extra.criadoEm)}
                </p>

                {/* Botões Editar e Excluir sempre visíveis logo abaixo da data */}
                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => abrirEdicaoExtra(extra)}
                    className="min-h-[44px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Pencil className="w-4 h-4 shrink-0" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErroExclusao('');
                      setPubParaExcluir(null);
                      setExtraParaExcluir(extra);
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Excluir</span>
                  </button>
                </div>

                {(extra.tipo === 'catalogo' && onAbrirCatalogo) ||
                (extra.tipo === 'video' && onIrCriarRubi) ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {extra.tipo === 'catalogo' && onAbrirCatalogo && (
                      <button
                        type="button"
                        onClick={onAbrirCatalogo}
                        className="min-h-[38px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                        <span>Ver Catálogo</span>
                      </button>
                    )}
                    {extra.tipo === 'video' && onIrCriarRubi && (
                      <button
                        type="button"
                        onClick={() => onIrCriarRubi('video')}
                        className="min-h-[38px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                        <span>Gerenciar Vídeo</span>
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          ))}

          {publicacoes.map((pub) => {
            const urlVideo = pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '');
            const urlFoto = pub.midiaTipo === 'foto' ? pub.midiaUrl : '';
            const logoReserva = pub.autorFoto || fotoFallback || '';
            const ehVideo = Boolean(urlVideo);
            const tituloExibido = corrigirMarcaIndaiaNews(
              pub.titulo || truncarTextoSemCortarLink(pub.texto, 60).textoExibido
            );
            const textoExibido = corrigirMarcaIndaiaNews(pub.texto || '');
            return (
              <div
                key={pub.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-3.5"
              >
                <div className="w-full sm:w-28 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center relative">
                  {urlFoto ? (
                    <img
                      src={urlFoto}
                      alt={tituloExibido || 'Foto da publicação'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-[#0B3D24] p-1"
                    />
                  ) : urlVideo ? (
                    <>
                      <video
                        src={urlVideo}
                        poster={logoReserva || undefined}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                      <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-bold inline-flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        <span>Vídeo</span>
                      </span>
                    </>
                  ) : logoReserva ? (
                    <img
                      src={logoReserva}
                      alt={pub.autorNome || tituloExibido || 'Logo do comércio'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-[#0B3D24] p-1"
                    />
                  ) : (
                    <Camera className="w-7 h-7 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-black uppercase ${
                        ehVideo
                          ? 'bg-rose-100 text-rose-800'
                          : pub.tipo === 'anuncio'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {ehVideo ? 'Vídeo' : pub.tipo === 'anuncio' ? 'Anúncio' : 'Publicação'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-black bg-emerald-100 text-emerald-800">
                      Publicado
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-slate-950 leading-snug break-words">
                    <TextoComLinks texto={tituloExibido} />
                  </h4>
                  {pub.titulo && textoExibido && (
                    <p className="text-sm text-slate-700 leading-snug line-clamp-2 whitespace-pre-line break-words">
                      <TextoComLinks texto={textoExibido} />
                    </p>
                  )}
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    {formatarDataPt(pub.criadoEm)}
                    {pub.categoria ? ` · ${pub.categoria}` : ''}
                  </p>

                  {/* Botões Editar e Excluir sempre visíveis logo abaixo da data */}
                  <div className="grid grid-cols-2 gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => onEditar(pub)}
                      className="min-h-[44px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Pencil className="w-4 h-4 shrink-0" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErroExclusao('');
                        setExtraParaExcluir(null);
                        setPubParaExcluir(pub);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Excluir</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700 pt-1">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      {pub.visualizacoes.toLocaleString('pt-BR')}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      {(pub.curtidas + pub.amei).toLocaleString('pt-BR')}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                      {pub.comentarios.length.toLocaleString('pt-BR')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalExcluirAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar exclusão"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            if (!excluindo) {
              setPubParaExcluir(null);
              setExtraParaExcluir(null);
            }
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
                Ela será removida da sua Conta, da página principal e da página da empresa na hora.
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
                onClick={() => {
                  setPubParaExcluir(null);
                  setExtraParaExcluir(null);
                }}
                className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-base font-extrabold cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={confirmarExclusao}
                className="min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-base font-extrabold cursor-pointer disabled:opacity-60"
              >
                {excluindo ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      {extraEditando && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar publicação"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            if (!salvandoExtra) setExtraEditando(null);
          }}
        >
          <form
            onSubmit={salvarEdicaoExtra}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-3.5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black text-slate-950">Editar publicação</h3>
              <button
                type="button"
                onClick={() => setExtraEditando(null)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 uppercase">
                Título
              </label>
              <input
                type="text"
                value={editTitulo}
                onChange={(e) => setEditTitulo(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 uppercase">
                Descrição
              </label>
              <textarea
                rows={4}
                value={editDescricao}
                onChange={(e) => setEditDescricao(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 uppercase">
                URL da foto (opcional)
              </label>
              <input
                type="text"
                value={editFotoUrl}
                onChange={(e) => setEditFotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {extraEditando.tipo === 'video' && (
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 uppercase">
                  URL do vídeo (opcional)
                </label>
                <input
                  type="text"
                  value={editVideoUrl}
                  onChange={(e) => setEditVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            )}

            {erroEditExtra && (
              <p className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
                {erroEditExtra}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={salvandoExtra}
                onClick={() => setExtraEditando(null)}
                className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-extrabold cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvandoExtra}
                className="min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-extrabold cursor-pointer disabled:opacity-60"
              >
                {salvandoExtra ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
