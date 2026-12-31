import React, { useCallback, useEffect, useState } from 'react';
import { Film, RefreshCw, Sparkles, Star } from 'lucide-react';
import { corrigirMarcaIndaiaNews } from '../types';

interface ItemPubAdm {
  id: string;
  tipo: string;
  autorNome: string;
  titulo: string;
  texto: string;
  midiaTipo: 'foto' | 'video' | 'nenhum';
  midiaUrl?: string;
  videoUrl?: string;
  criadoEm: string;
  destaqueAdm: boolean;
  ehVideo?: boolean;
  statusVideo?: string;
  videoInvalido?: boolean;
  statusDestaque?: 'ativo' | 'rascunho' | 'invalido' | 'inativo';
  motivoStatus?: string;
}

interface ResumoDestaquesAdm {
  totalAtivos: number;
  videosAtivos: number;
  empresasAprovadasAtivas: number;
  anunciosMoradorAtivos: number;
  destaquesManuaisAtivos: number;
  avisoBanco?: string;
}

interface SecaoAdmDestaquesProps {
  tokenAdm: string;
  onAtualizarPortal?: () => void;
}

export const SecaoAdmDestaques: React.FC<SecaoAdmDestaquesProps> = ({
  tokenAdm,
  onAtualizarPortal,
}) => {
  const [publicacoes, setPublicacoes] = useState<ItemPubAdm[]>([]);
  const [resumo, setResumo] = useState<ResumoDestaquesAdm | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvandoId, setSalvandoId] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/adm/destaques', {
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        publicacoes?: ItemPubAdm[];
        resumo?: ResumoDestaquesAdm;
        erro?: string;
      };
      if (!resp.ok) {
        setErro(data.erro || 'Não foi possível carregar as publicações.');
      } else {
        setPublicacoes(Array.isArray(data.publicacoes) ? data.publicacoes : []);
        setResumo(data.resumo || null);
      }
    } catch {
      setErro('Erro de conexão ao buscar publicações.');
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const alternarDestaque = async (item: ItemPubAdm) => {
    setSalvandoId(item.id);
    setErro('');
    setAviso('');
    const novoValor = !item.destaqueAdm;
    try {
      const resp = await fetch(`/api/adm/destaques/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({ destaqueAdm: novoValor }),
      });
      const data = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        setErro(data.erro || 'Não foi possível atualizar destaque.');
      } else {
        setPublicacoes((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, destaqueAdm: novoValor } : p))
        );
        setAviso(
          novoValor
            ? 'Publicação marcada como Destaque no carrossel da página principal.'
            : 'Publicação removida dos Destaques manuais.'
        );
        void carregar();
        onAtualizarPortal?.();
      }
    } catch {
      setErro('Erro de conexão ao salvar destaque.');
    } finally {
      setSalvandoId('');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="text-lg font-black text-slate-950 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Destaques do Carrossel</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Vídeos publicados, empresas Ouro e Rubi aprovadas pelo ADM (mesmo sem pagamento, para teste) e anúncios pagos de morador entram nos Destaques da página principal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void carregar()}
          disabled={carregando}
          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {resumo && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase text-emerald-800">Destaques ativos</p>
            <p className="text-2xl font-black text-emerald-950 tabular-nums">{resumo.totalAtivos}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase text-slate-600">Vídeos ativos</p>
            <p className="text-2xl font-black text-slate-950 tabular-nums">{resumo.videosAtivos}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase text-amber-800">Empresas Ouro/Rubi</p>
            <p className="text-2xl font-black text-amber-950 tabular-nums">{resumo.empresasAprovadasAtivas}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase text-slate-600">Anúncios de morador</p>
            <p className="text-2xl font-black text-slate-950 tabular-nums">{resumo.anunciosMoradorAtivos}</p>
          </div>
        </div>
      )}

      {resumo?.avisoBanco && (
        <p className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm font-bold text-amber-900">
          {resumo.avisoBanco}
        </p>
      )}

      {erro && (
        <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
          {erro}
        </p>
      )}
      {aviso && (
        <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800">
          {aviso}
        </p>
      )}

      {carregando ? (
        <p className="p-6 text-center text-sm font-semibold text-slate-600">
          Carregando publicações...
        </p>
      ) : publicacoes.length === 0 ? (
        <p className="p-6 text-center text-sm font-semibold text-slate-600">
          Nenhuma publicação encontrada.
        </p>
      ) : (
        <div className="space-y-2.5">
          {publicacoes.map((pub) => {
            const thumb = pub.midiaTipo === 'foto' ? pub.midiaUrl : '';
            const ehVideo = Boolean(pub.ehVideo) || pub.midiaTipo === 'video' || Boolean(pub.videoUrl);
            const statusClass =
              pub.statusDestaque === 'ativo'
                ? 'text-emerald-700 bg-emerald-100'
                : pub.statusDestaque === 'invalido'
                  ? 'text-red-700 bg-red-100'
                  : pub.statusDestaque === 'rascunho'
                    ? 'text-amber-800 bg-amber-100'
                    : 'text-slate-600 bg-slate-200';
            return (
              <div
                key={pub.id}
                className="p-3 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-3"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={pub.titulo || pub.autorNome}
                      className="w-full h-full object-cover object-center block"
                    />
                  ) : ehVideo ? (
                    <Film className="w-6 h-6 text-rose-700" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-slate-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[11px] font-extrabold uppercase text-emerald-700 truncate">
                      {corrigirMarcaIndaiaNews(pub.autorNome)} · {ehVideo ? 'Vídeo' : pub.tipo}
                    </p>
                    {pub.motivoStatus && (
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${statusClass}`}>
                        {pub.motivoStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-black text-slate-950 truncate">
                    {corrigirMarcaIndaiaNews(pub.titulo || pub.texto || 'Publicação')}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={salvandoId === pub.id}
                  onClick={() => void alternarDestaque(pub)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors disabled:opacity-60 ${
                    pub.destaqueAdm
                      ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  <Star className={`w-4 h-4 ${pub.destaqueAdm ? 'fill-slate-950' : ''}`} />
                  <span>
                    {salvandoId === pub.id
                      ? 'Salvando...'
                      : pub.destaqueAdm
                        ? 'Em destaque'
                        : 'Destacar'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
