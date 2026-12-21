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
} from 'lucide-react';
import type { Publicacao } from '../types';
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
}) => {
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);
  const [itensExtras, setItensExtras] = useState<ItemExtraConta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [pubParaExcluir, setPubParaExcluir] = useState<Publicacao | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');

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
    if (!pubParaExcluir) return;
    setExcluindo(true);
    setErroExclusao('');
    try {
      await onExcluir(pubParaExcluir.id);
      setPublicacoes((atual) => atual.filter((p) => p.id !== pubParaExcluir.id));
      setPubParaExcluir(null);
    } catch (err) {
      setErroExclusao(
        err instanceof Error ? err.message : 'Não foi possível excluir a publicação.'
      );
    } finally {
      setExcluindo(false);
    }
  };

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
                    alt={extra.titulo}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : extra.tipo === 'catalogo' ? (
                  <BookOpen className="w-7 h-7 text-slate-500" />
                ) : (
                  <Megaphone className="w-7 h-7 text-slate-500" />
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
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
                    {extra.titulo}
                  </h4>
                  {extra.descricao && (
                    <p className="text-sm text-slate-700 leading-snug line-clamp-2 break-words">
                      {extra.descricao}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    {formatarDataPt(extra.criadoEm)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {extra.tipo === 'catalogo' && onAbrirCatalogo && (
                    <button
                      type="button"
                      onClick={onAbrirCatalogo}
                      className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 shrink-0 text-amber-300" />
                      <span>Ver Catálogo</span>
                    </button>
                  )}
                  {extra.tipo === 'video' && onIrCriarRubi && (
                    <button
                      type="button"
                      onClick={() => onIrCriarRubi('video')}
                      className="min-h-[42px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Film className="w-4 h-4 shrink-0 text-amber-300" />
                      <span>Gerenciar Vídeo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {publicacoes.map((pub) => {
            const urlVideo = pub.videoUrl || (pub.midiaTipo === 'video' ? pub.midiaUrl : '');
            const urlFoto = pub.midiaTipo === 'foto' ? pub.midiaUrl : '';
            const logoReserva = pub.autorFoto || fotoFallback || '';
            const ehVideo = Boolean(urlVideo);
            return (
              <div
                key={pub.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-3.5"
              >
                <div className="w-full sm:w-28 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center relative">
                  {urlFoto ? (
                    <img
                      src={urlFoto}
                      alt={pub.titulo || 'Foto da publicação'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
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
                      alt={pub.autorNome || pub.titulo || 'Logo do comércio'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-7 h-7 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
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
                      <TextoComLinks
                        texto={
                          pub.titulo || truncarTextoSemCortarLink(pub.texto, 60).textoExibido
                        }
                      />
                    </h4>
                    {pub.titulo && pub.texto && (
                      <p className="text-sm text-slate-700 leading-snug line-clamp-2 whitespace-pre-line break-words">
                        <TextoComLinks texto={pub.texto} />
                      </p>
                    )}
                    <p className="text-xs sm:text-sm font-semibold text-slate-600">
                      {formatarDataPt(pub.criadoEm)}
                      {pub.categoria ? ` · ${pub.categoria}` : ''}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700 pt-0.5">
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

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onEditar(pub)}
                      className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 shrink-0" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErroExclusao('');
                        setPubParaExcluir(pub);
                      }}
                      className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pubParaExcluir && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar exclusão"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            if (!excluindo) setPubParaExcluir(null);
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
                Ela será removida do Supabase e do feed do Portal.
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
                onClick={() => setPubParaExcluir(null)}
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
    </section>
  );
};
