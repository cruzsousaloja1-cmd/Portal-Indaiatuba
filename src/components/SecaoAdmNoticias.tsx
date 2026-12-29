import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Newspaper,
  Pin,
  PinOff,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { CapaPadraoNoticia } from './CapaPadraoNoticia';
import {
  coletarUrlsFotoRepetidas,
  ehFotoPropriaNoticiaSeguro,
} from '../utils/noticiasRelevancia';
import type {
  CapaInicioConfig,
  NoticiaRealItem,
  NoticiasEstadoPublico,
  StatusFonteNoticia,
} from '../types';

interface SecaoAdmNoticiasProps {
  tokenAdm: string;
  onAtualizarPortal?: () => void;
}

interface RespostaAdmNoticias extends NoticiasEstadoPublico {
  fontesBloqueadas?: string[];
  totalExcluidas?: number;
}

export const SecaoAdmNoticias: React.FC<SecaoAdmNoticiasProps> = ({
  tokenAdm,
  onAtualizarPortal,
}) => {
  const [estado, setEstado] = useState<RespostaAdmNoticias | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [acaoId, setAcaoId] = useState<string>('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({});

  const headersAdm = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenAdm}`,
    }),
    [tokenAdm]
  );

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/adm/noticias', {
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & { erro?: string };
      if (!resp.ok) throw new Error(data.erro || 'Erro ao carregar notícias.');
      setEstado(data);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar notícias.');
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const atualizarAgora = async () => {
    setAtualizando(true);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/noticias/atualizar', {
        method: 'POST',
        headers: headersAdm(),
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & { erro?: string };
      if (!resp.ok) throw new Error(data.erro || 'Não foi possível atualizar agora.');
      setEstado(data);
      setMensagem(
        data.avisoIndisponibilidade
          ? `Busca concluída às ${data.atualizadoHora}. Atenção: ${data.avisoIndisponibilidade}`
          : `Notícias atualizadas às ${data.atualizadoHora}.`
      );
      onAtualizarPortal?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao buscar notícias.');
    } finally {
      setAtualizando(false);
    }
  };

  const excluirNoticia = async (item: NoticiaRealItem) => {
    setAcaoId(item.id);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch(`/api/adm/noticias/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
        headers: headersAdm(),
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & { erro?: string };
      if (!resp.ok) throw new Error(data.erro || 'Erro ao excluir notícia.');
      setEstado(data);
      setMensagem('Notícia excluída permanentemente. Ela não voltará na próxima busca.');
      onAtualizarPortal?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao excluir notícia.');
    } finally {
      setAcaoId('');
    }
  };

  const toggleFixar = async (item: NoticiaRealItem) => {
    setAcaoId(`pin-${item.id}`);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch(`/api/adm/noticias/${encodeURIComponent(item.id)}/fixar`, {
        method: 'POST',
        headers: headersAdm(),
        body: JSON.stringify({ fixadaUrgente: !item.fixadaUrgente }),
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & { erro?: string };
      if (!resp.ok) throw new Error(data.erro || 'Erro ao fixar notícia.');
      setEstado(data);
      setMensagem(
        !item.fixadaUrgente
          ? 'Notícia fixada como URGENTE no topo do Portal.'
          : 'Notícia desafixada.'
      );
      onAtualizarPortal?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao atualizar destaque.');
    } finally {
      setAcaoId('');
    }
  };

  const toggleBloquearFonte = async (fonteId: string, bloquear: boolean, nome: string) => {
    setAcaoId(`fonte-${fonteId}`);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/noticias/fontes/bloquear', {
        method: 'POST',
        headers: headersAdm(),
        body: JSON.stringify({ fonteId, bloqueada: bloquear }),
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & { erro?: string };
      if (!resp.ok) throw new Error(data.erro || 'Erro ao atualizar fonte.');
      setEstado(data);
      setMensagem(
        bloquear
          ? `Fonte "${nome}" bloqueada. Suas notícias deixam de aparecer.`
          : `Fonte "${nome}" liberada novamente.`
      );
      onAtualizarPortal?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao alterar bloqueio da fonte.');
    } finally {
      setAcaoId('');
    }
  };

  const testarFonte = async (fonte: StatusFonteNoticia) => {
    setAcaoId(`testar-${fonte.id}`);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/noticias/fontes/testar', {
        method: 'POST',
        headers: headersAdm(),
        body: JSON.stringify({ fonteId: fonte.id }),
      });
      const data = (await resp.json().catch(() => ({}))) as RespostaAdmNoticias & {
        ok?: boolean;
        erro?: string;
        duracaoMs?: number;
        amostraTitulo?: string;
        fonteStatus?: StatusFonteNoticia;
      };
      if (!resp.ok) {
        throw new Error(data.erro || 'Erro ao testar fonte.');
      }
      setEstado(data);
      if (data.ok) {
        const qtd = data.fonteStatus?.itensColetados ?? 0;
        const amostra = data.amostraTitulo ? ` Última: "${data.amostraTitulo}"` : '';
        setMensagem(
          `Fonte "${fonte.nome}" OK · ${qtd} item(ns) em ${data.duracaoMs ?? 0}ms.${amostra}`
        );
      } else {
        setErro(
          `Fonte "${fonte.nome}" falhou (${data.duracaoMs ?? 0}ms): ${data.erro || 'Erro desconhecido.'}`
        );
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao testar fonte.');
    } finally {
      setAcaoId('');
    }
  };

  const noticias = estado?.noticias || [];
  const fontes: StatusFonteNoticia[] = estado?.fontes || [];
  const fotosRepetidas = coletarUrlsFotoRepetidas(noticias);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-[#1A386B] shrink-0" />
            <h2 className="text-lg sm:text-xl font-black text-slate-950">
              Notícias Reais de Indaiatuba
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Publicação automática somente de fontes oficiais e jornais confiáveis fixos no código (sem aprovação prévia).
            {estado?.atualizadoHora ? ` Atualizado às ${estado.atualizadoHora}.` : ''}
          </p>
          {typeof estado?.totalExcluidas === 'number' && estado.totalExcluidas > 0 && (
            <p className="text-xs font-semibold text-slate-500">
              {estado.totalExcluidas} link(s) excluído(s) permanentemente (nunca voltam).
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={atualizarAgora}
          disabled={atualizando}
          className="min-h-[44px] px-4 rounded-xl bg-[#1A386B] hover:bg-[#12284F] disabled:opacity-60 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${atualizando ? 'animate-spin' : ''}`} />
          <span>{atualizando ? 'Buscando fontes...' : 'Atualizar agora'}</span>
        </button>
      </div>

      {mensagem && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{mensagem}</span>
        </div>
      )}

      {erro && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
          {erro}
        </div>
      )}

      {estado?.avisoIndisponibilidade && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{estado.avisoIndisponibilidade}</span>
        </div>
      )}

      {/* Fontes fixas confiáveis */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
          <h3 className="text-base font-black text-slate-950">Fontes confiáveis fixas</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {fontes.map((fonte) => (
            <div
              key={fonte.id}
              className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                fonte.bloqueada
                  ? 'bg-red-50/60 border-red-200'
                  : fonte.status === 'indisponivel'
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-black text-slate-950 truncate">{fonte.nome}</p>
                <p className="text-[11px] font-semibold text-slate-600 truncate">
                  {fonte.dominio} ·{' '}
                  {fonte.bloqueada
                    ? 'Bloqueada'
                    : fonte.status === 'indisponivel'
                      ? 'Com erro'
                      : `OK · ${fonte.itensColetados} item(ns)`}
                </p>
                {fonte.status === 'indisponivel' && !fonte.bloqueada && fonte.ultimoErro && (
                  <p className="text-[11px] font-bold text-amber-950 bg-amber-100/90 border border-amber-300 rounded-lg px-2 py-1 break-words">
                    Erro: {fonte.ultimoErro}
                  </p>
                )}
                <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                  Última vez OK:{' '}
                  <span className="font-bold text-slate-700">
                    {fonte.ultimaVezOkFormatada || 'Ainda não registrada'}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={acaoId === `testar-${fonte.id}`}
                  onClick={() => void testarFonte(fonte)}
                  className="min-h-[34px] px-3 rounded-lg bg-[#0B3D24] hover:bg-[#082D1A] disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${acaoId === `testar-${fonte.id}` ? 'animate-spin' : ''}`}
                  />
                  <span>{acaoId === `testar-${fonte.id}` ? 'Testando...' : 'Testar fonte'}</span>
                </button>
                <button
                  type="button"
                  disabled={acaoId === `fonte-${fonte.id}`}
                  onClick={() => toggleBloquearFonte(fonte.id, !fonte.bloqueada, fonte.nome)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-black cursor-pointer shrink-0 transition-colors ${
                    fonte.bloqueada
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      : 'bg-red-100 hover:bg-red-200 text-red-900'
                  }`}
                >
                  {fonte.bloqueada ? 'Liberar' : 'Bloquear'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lista de notícias publicadas */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <h3 className="text-base font-black text-slate-950">
          Publicadas ({noticias.length})
        </h3>

        {carregando ? (
          <p className="text-sm font-medium text-slate-600 py-6 text-center">
            Carregando notícias...
          </p>
        ) : noticias.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">
              Nenhuma notícia publicada ainda.
            </p>
            <p className="text-xs text-slate-500">
              Clique em &quot;Atualizar agora&quot; para buscar nas fontes oficiais.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {noticias.map((item) => (
              <article
                key={item.id}
                className={`py-3.5 flex flex-col sm:flex-row gap-3 ${
                  item.fixadaUrgente ? 'bg-red-50/50 -mx-3 px-3 rounded-xl' : ''
                }`}
              >
                <div className="w-full sm:w-28 h-32 sm:h-20 rounded-xl overflow-hidden bg-slate-900 shrink-0 flex items-center justify-center">
                  {ehFotoPropriaNoticiaSeguro(item.fotoUrl, undefined, fotosRepetidas) &&
                  !fotosComErro[item.id] ? (
                    <img
                      src={item.fotoUrl}
                      alt={item.titulo}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFotosComErro((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <CapaPadraoNoticia categoria={item.categoria} compacta />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.fixadaUrgente && (
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                        URGENTE
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-900 text-[10px] font-extrabold">
                      {item.categoria}
                    </span>
                    <span className="text-xs font-bold text-[#1A386B] truncate">
                      {item.fonteNome}
                    </span>
                    <span className="text-[11px] text-slate-500 inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {item.dataHoraFormatada || item.horaOriginal}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-black text-slate-950 leading-snug">
                    {item.titulo}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 line-clamp-2">
                    {item.resumo}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={item.linkOriginal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Ler na fonte</span>
                    </a>
                    <button
                      type="button"
                      disabled={acaoId === `pin-${item.id}`}
                      onClick={() => toggleFixar(item)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-black inline-flex items-center gap-1 cursor-pointer ${
                        item.fixadaUrgente
                          ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                          : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {item.fixadaUrgente ? (
                        <>
                          <PinOff className="w-3.5 h-3.5" />
                          <span>Desafixar</span>
                        </>
                      ) : (
                        <>
                          <Pin className="w-3.5 h-3.5" />
                          <span>Fixar urgente</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={acaoId === `fonte-${item.fonteId}`}
                      onClick={() => toggleBloquearFonte(item.fonteId, true, item.fonteNome)}
                      className="min-h-[36px] px-3 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Bloquear fonte</span>
                    </button>
                    <button
                      type="button"
                      disabled={acaoId === item.id}
                      onClick={() => excluirNoticia(item)}
                      className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface SecaoAdmCapaInicioProps {
  tokenAdm: string;
  onAtualizarPortal?: () => void;
}

export const SecaoAdmCapaInicio: React.FC<SecaoAdmCapaInicioProps> = ({
  tokenAdm,
  onAtualizarPortal,
}) => {
  const [tipo, setTipo] = useState<'foto' | 'video'>('foto');
  const [url, setUrl] = useState('/capa-indaiatuba.jpg');
  const [titulo, setTitulo] = useState('INDAIÁ VIEWS');
  const [subtitulo, setSubtitulo] = useState(
    'Notícias, comércio, serviços e empregos da nossa cidade.'
  );
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    fetch('/api/capa-inicio')
      .then((r) => r.json())
      .then((d: { capa?: CapaInicioConfig }) => {
        if (!ativo || !d?.capa) return;
        setTipo(d.capa.tipo === 'video' ? 'video' : 'foto');
        setUrl(d.capa.url || '/capa-indaiatuba.jpg');
        setTitulo(
          d.capa.titulo && d.capa.titulo !== 'Portal Comercial de Indaiatuba'
            ? d.capa.titulo
            : 'INDAIÁ VIEWS'
        );
        setSubtitulo(d.capa.subtitulo || 'Notícias, comércio, serviços e empregos da nossa cidade.');
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  const aoEscolherArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    setErro('');
    const ehVideo = arq.type.startsWith('video/');
    const ehImg = arq.type.startsWith('image/');
    if (!ehVideo && !ehImg) {
      setErro('Escolha um arquivo de foto (JPG/PNG/WebP) ou vídeo (MP4/WebM).');
      return;
    }
    if (ehVideo && arq.size > 15 * 1024 * 1024) {
      setErro('Vídeo muito grande (máximo 15 MB). Ou cole um link direto https://.');
      return;
    }
    if (ehImg && arq.size > 6 * 1024 * 1024) {
      setErro('Imagem muito grande (máximo 6 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTipo(ehVideo ? 'video' : 'foto');
        setUrl(reader.result);
      }
    };
    reader.readAsDataURL(arq);
    e.target.value = '';
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/capa-inicio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({ tipo, url, titulo, subtitulo }),
      });
      const data = (await resp.json().catch(() => ({}))) as { erro?: string; capa?: CapaInicioConfig };
      if (!resp.ok) throw new Error(data.erro || 'Erro ao salvar capa.');
      if (data.capa) {
        setTipo(data.capa.tipo);
        setUrl(data.capa.url);
      }
      setMensagem('Capa do Início salva com sucesso!');
      onAtualizarPortal?.();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar capa.');
    } finally {
      setSalvando(false);
    }
  };

  const restaurar = async () => {
    setSalvando(true);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/capa-inicio/restaurar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      const data = (await resp.json().catch(() => ({}))) as { capa?: CapaInicioConfig };
      if (data.capa) {
        setTipo(data.capa.tipo);
        setUrl(data.capa.url);
        setTitulo(data.capa.titulo);
        setSubtitulo(data.capa.subtitulo);
      }
      setMensagem('Capa padrão de Indaiatuba restaurada.');
      onAtualizarPortal?.();
    } catch {
      setErro('Erro ao restaurar capa padrão.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form
      onSubmit={salvar}
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs"
    >
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-950">Capa do Início</h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Troque a foto ou o vídeo de Indaiatuba e o título exibido no topo da página inicial.
        </p>
      </div>

      {mensagem && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{mensagem}</span>
        </div>
      )}
      {erro && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
          {erro}
        </div>
      )}

      {/* Prévia */}
      <div className="relative h-48 sm:h-60 rounded-2xl overflow-hidden bg-[#0B234A]">
        {tipo === 'video' ? (
          <video
            src={url}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={url}
            alt="Prévia da capa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#081A36]/90 via-[#0B234A]/40 to-transparent flex flex-col justify-end p-4 text-white">
          <p className="text-lg sm:text-2xl font-black leading-tight">{titulo}</p>
          <p className="text-xs sm:text-sm text-slate-200">{subtitulo}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTipo('foto')}
          className={`min-h-[42px] px-4 rounded-xl text-sm font-black inline-flex items-center gap-2 cursor-pointer ${
            tipo === 'foto'
              ? 'bg-[#1A386B] text-white'
              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Foto</span>
        </button>
        <button
          type="button"
          onClick={() => setTipo('video')}
          className={`min-h-[42px] px-4 rounded-xl text-sm font-black inline-flex items-center gap-2 cursor-pointer ${
            tipo === 'video'
              ? 'bg-[#1A386B] text-white'
              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
          }`}
        >
          <Film className="w-4 h-4" />
          <span>Vídeo</span>
        </button>
        <label className="min-h-[42px] px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-sm font-black inline-flex items-center gap-2 cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Enviar {tipo === 'video' ? 'vídeo' : 'foto'}</span>
          <input
            type="file"
            accept={tipo === 'video' ? 'video/mp4,video/webm' : 'image/*'}
            onChange={aoEscolherArquivo}
            className="sr-only"
          />
        </label>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            URL da {tipo === 'video' ? 'capa em vídeo (.mp4/.webm)' : 'foto de capa'}
          </label>
          <input
            type="text"
            value={url.startsWith('data:') ? `[Arquivo ${tipo} selecionado]` : url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://... ou /capa-indaiatuba.jpg"
            className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Título do topo</label>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={90}
            className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Subtítulo</label>
          <input
            type="text"
            value={subtitulo}
            onChange={(e) => setSubtitulo(e.target.value)}
            maxLength={180}
            className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="submit"
          disabled={salvando}
          className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{salvando ? 'Salvando...' : 'Salvar capa'}</span>
        </button>
        <button
          type="button"
          disabled={salvando}
          onClick={restaurar}
          className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restaurar padrão</span>
        </button>
      </div>
    </form>
  );
};
