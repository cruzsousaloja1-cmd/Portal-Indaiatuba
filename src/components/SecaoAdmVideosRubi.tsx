import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  EyeOff,
  Film,
  Loader2,
  Megaphone,
  Music,
  Play,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  normalizarStatusVideoPortal,
  type StatusVideoPortal,
  type TipoVideoPortal,
  type TrilhaVideoRubi,
  type VideoRubiGerado,
  type VozVideoPortal,
} from '../types';
import {
  rotuloTipoVideoPortal,
  rotuloTrilhaVideoRubi,
  rotuloVozVideoPortal,
} from '../utils/audioVideoRubi';
import {
  baixarVideoRubi,
  compartilharArquivoVideoRubi,
  despublicarVideoRubiServidorApi,
  publicarVideoRubiServidorApi,
} from '../utils/videoRubiHelper';

export interface VideoRubiAdmItem {
  id: string;
  videoId?: string;
  publicacaoId?: string;
  pedidoPlanoId?: string;
  comercioId: string;
  comercioNome: string;
  whatsapp: string;
  titulo: string;
  texto?: string;
  preco?: string;
  tipoVideo?: TipoVideoPortal;
  voz?: VozVideoPortal;
  trilhaAudio?: TrilhaVideoRubi;
  comVoz: boolean;
  posterUrl?: string;
  logoFoto?: string;
  origemAdm?: boolean;
  dataIso: string;
  statusVideo?: StatusVideoPortal;
  publicado: boolean;
  urlVideo: string;
  downloadUrl?: string;
  streamUrl?: string;
  extensao?: 'mp4' | 'webm';
  duracaoSegundos?: number;
  temLinkPermanente: boolean;
  statusLink: 'permanente' | 'legado_base64' | 'invalido';
  invalido: boolean;
  motivoInvalido?: string;
}

interface UsoComercioMes {
  comercioId: string;
  comercioNome: string;
  whatsapp: string;
  videosNoMes: number;
  totalVideos: number;
}

interface ResumoVideosAdm {
  mesReferencia: string;
  limiteMensal?: number;
  totalVideos: number;
  totalPublicados: number;
  totalNaoPublicados: number;
  totalInvalidos: number;
  totalMesAtual: number;
  usoPorComercioMes: UsoComercioMes[];
}

type FiltroVideoAdm = 'todos' | 'publicados' | 'nao_publicados' | 'invalidos';

interface SecaoAdmVideosRubiProps {
  tokenAdm: string;
  onTokenInvalido: () => void;
  onPortalAtualizado: () => void;
  onAbrirCriarVideo?: () => void;
}

function rotuloTrilha(trilha?: TrilhaVideoRubi): string {
  return trilha ? rotuloTrilhaVideoRubi(trilha) : 'Não informada';
}

function formatarDataHora(iso?: string): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatarMesReferencia(mesKey?: string): string {
  if (!mesKey || !/^\d{4}-\d{2}$/.test(mesKey)) return 'Mês atual';
  const [ano, mes] = mesKey.split('-');
  return `${mes}/${ano}`;
}

export const SecaoAdmVideosRubi: React.FC<SecaoAdmVideosRubiProps> = ({
  tokenAdm,
  onTokenInvalido,
  onPortalAtualizado,
  onAbrirCriarVideo,
}) => {
  const [videos, setVideos] = useState<VideoRubiAdmItem[]>([]);
  const [resumo, setResumo] = useState<ResumoVideosAdm | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [filtro, setFiltro] = useState<FiltroVideoAdm>('todos');

  const [videoTocando, setVideoTocando] = useState<VideoRubiAdmItem | null>(null);
  const [erroPreview, setErroPreview] = useState(false);

  const [videoConfirmar, setVideoConfirmar] = useState<VideoRubiAdmItem | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);
  const [baixandoId, setBaixandoId] = useState<string | null>(null);
  const [publicandoId, setPublicandoId] = useState<string | null>(null);
  const [despublicandoId, setDespublicandoId] = useState<string | null>(null);

  const [confirmandoLote, setConfirmandoLote] = useState(false);
  const [excluindoLote, setExcluindoLote] = useState(false);
  const [feedbackPorId, setFeedbackPorId] = useState<
    Record<string, { tipo: 'sucesso' | 'erro'; texto: string }>
  >({});

  const onTokenInvalidoRef = React.useRef(onTokenInvalido);
  onTokenInvalidoRef.current = onTokenInvalido;

  const converterParaVideoGerado = (vid: VideoRubiAdmItem): VideoRubiGerado => {
    const st = normalizarStatusVideoPortal(vid.statusVideo, !vid.publicado);
    return {
      id: vid.videoId || vid.id,
      comercioNome: vid.comercioNome,
      titulo: vid.titulo,
      preco: vid.preco || '',
      texto: vid.texto || vid.titulo,
      whatsapp: vid.whatsapp || '',
      tipoVideo: vid.tipoVideo,
      voz: vid.voz,
      trilhaAudio: vid.trilhaAudio || 'animada',
      comVoz: vid.comVoz,
      videoUrl: vid.streamUrl || vid.urlVideo,
      streamUrl: vid.streamUrl || vid.urlVideo,
      downloadUrl: vid.downloadUrl,
      posterUrl: vid.posterUrl,
      logoFoto: vid.logoFoto,
      duracaoSegundos: vid.duracaoSegundos || 10,
      mimeType: vid.extensao === 'webm' ? 'video/webm' : 'video/mp4',
      extensao: vid.extensao || 'mp4',
      criadoEm: vid.dataIso || new Date().toISOString(),
      pedidoPlanoId: vid.pedidoPlanoId,
      publicacaoId: vid.publicacaoId,
      origemAdm: vid.origemAdm,
      statusVideo: st,
      rascunho: st === 'rascunho',
    };
  };

  const registrarFeedbackCard = (id: string, tipo: 'sucesso' | 'erro', texto: string) => {
    setFeedbackPorId((prev) => ({ ...prev, [id]: { tipo, texto } }));
  };

  const acaoBaixarVideo = async (vid: VideoRubiAdmItem) => {
    setBaixandoId(vid.id);
    setErro('');
    setMensagem('');
    try {
      const res = await baixarVideoRubi(converterParaVideoGerado(vid), tokenAdm);
      const msgOk = `${res.mensagem}${res.nomeArquivo ? ` (${res.nomeArquivo})` : ''}`;
      setMensagem(msgOk);
      registrarFeedbackCard(vid.id, 'sucesso', msgOk);
    } catch (err) {
      const msgErr = err instanceof Error ? err.message : 'Não foi possível baixar o vídeo.';
      setErro(msgErr);
      registrarFeedbackCard(vid.id, 'erro', msgErr);
    } finally {
      setBaixandoId(null);
    }
  };

  const acaoCompartilharVideo = async (vid: VideoRubiAdmItem) => {
    setErro('');
    setMensagem('');
    try {
      const res = await compartilharArquivoVideoRubi(converterParaVideoGerado(vid), tokenAdm);
      if (!res.cancelado) {
        setMensagem(res.mensagem);
        registrarFeedbackCard(vid.id, 'sucesso', res.mensagem);
      }
    } catch (err) {
      const msgErr = err instanceof Error ? err.message : 'Não foi possível compartilhar o vídeo.';
      setErro(msgErr);
      registrarFeedbackCard(vid.id, 'erro', msgErr);
    }
  };

  const acaoPublicarVideoAdm = async (vid: VideoRubiAdmItem) => {
    setPublicandoId(vid.id);
    setErro('');
    setMensagem('');
    setFeedbackPorId((prev) => {
      const copia = { ...prev };
      delete copia[vid.id];
      return copia;
    });
    try {
      const res = await publicarVideoRubiServidorApi({
        videoGerado: converterParaVideoGerado(vid),
        comercioId: vid.comercioId,
        pedidoPlanoId: vid.pedidoPlanoId,
        modoAdm: true,
        tokenAdm,
      });
      const novaUrl =
        res.videoGerado?.streamUrl || res.videoGerado?.videoUrl || res.publicacao?.videoUrl || vid.urlVideo;
      const novaData = res.publicacao?.criadoEm || res.videoGerado?.publicadoEm || vid.dataIso;
      // Atualiza o status no estado local imediatamente sem precisar atualizar a página
      setVideos((anteriores) => {
        const atualizados = anteriores.map((v) =>
          v.id === vid.id || (vid.videoId && v.videoId === vid.videoId)
            ? {
                ...v,
                statusVideo: 'publicado' as const,
                publicado: true,
                publicacaoId: res.publicacao?.id || res.videoGerado?.publicacaoId || v.publicacaoId,
                dataIso: novaData,
                urlVideo: novaUrl || v.urlVideo,
                streamUrl: novaUrl || v.streamUrl,
              }
            : v
        );
        return atualizados;
      });
      const textoSucesso = res.mensagem || 'Vídeo publicado com sucesso';
      setMensagem(textoSucesso);
      registrarFeedbackCard(vid.id, 'sucesso', textoSucesso);
      onPortalAtualizado();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível publicar o vídeo.';
      if (/sessão|autorizad|401/i.test(msg)) onTokenInvalidoRef.current();
      setErro(msg);
      registrarFeedbackCard(vid.id, 'erro', msg);
    } finally {
      setPublicandoId(null);
    }
  };

  const acaoDespublicarVideoAdm = async (vid: VideoRubiAdmItem) => {
    setDespublicandoId(vid.id);
    setErro('');
    setMensagem('');
    setFeedbackPorId((prev) => {
      const copia = { ...prev };
      delete copia[vid.id];
      return copia;
    });
    try {
      const res = await despublicarVideoRubiServidorApi({
        videoId: vid.videoId || vid.id,
        publicacaoId: vid.publicacaoId,
        pedidoPlanoId: vid.pedidoPlanoId,
        comercioId: vid.comercioId,
        modoAdm: true,
        tokenAdm,
      });
      // Atualiza o status no estado local imediatamente, voltando para Rascunho
      setVideos((anteriores) =>
        anteriores.map((v) =>
          v.id === vid.id || (vid.videoId && v.videoId === vid.videoId)
            ? {
                ...v,
                statusVideo: 'rascunho' as const,
                publicado: false,
                publicacaoId: res.publicacaoId || v.publicacaoId,
              }
            : v
        )
      );
      const textoSucesso = `Vídeo "${vid.titulo}" despublicado e retornado para Rascunho.`;
      setMensagem(textoSucesso);
      registrarFeedbackCard(vid.id, 'sucesso', 'Vídeo retornado para Rascunho.');
      onPortalAtualizado();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível despublicar o vídeo.';
      if (/sessão|autorizad|401/i.test(msg)) onTokenInvalidoRef.current();
      setErro(msg);
      registrarFeedbackCard(vid.id, 'erro', msg);
    } finally {
      setDespublicandoId(null);
    }
  };

  const carregarVideos = useCallback(async () => {
    if (!tokenAdm) return;
    setCarregando(true);
    setErro('');
    try {
      const resp = await fetch('/api/adm/videos-rubi', {
        headers: { Authorization: `Bearer ${tokenAdm}` },
      });
      if (resp.status === 401) {
        onTokenInvalidoRef.current();
        return;
      }
      const dados = await resp.json();
      if (!resp.ok) {
        setErro(dados?.erro || 'Não foi possível carregar os Vídeos Rubi.');
        return;
      }
      const listaNorm: VideoRubiAdmItem[] = Array.isArray(dados?.videos)
        ? dados.videos.map((it: VideoRubiAdmItem) => {
            const st = normalizarStatusVideoPortal(it.statusVideo, !it.publicado);
            return {
              ...it,
              statusVideo: st,
              publicado: st === 'publicado',
            };
          })
        : [];
      setVideos(listaNorm);
      setResumo(dados?.resumo || null);
    } catch {
      setErro('Erro de conexão ao buscar Vídeos Rubi.');
    } finally {
      setCarregando(false);
    }
  }, [tokenAdm]);

  useEffect(() => {
    void carregarVideos();
  }, [carregarVideos]);

  const totalInvalidos = useMemo(
    () => videos.filter((v) => v.invalido || !v.temLinkPermanente).length,
    [videos]
  );
  const totalPublicados = useMemo(
    () => videos.filter((v) => v.publicado && !v.invalido && v.temLinkPermanente).length,
    [videos]
  );
  const totalNaoPublicados = useMemo(
    () => videos.filter((v) => !v.publicado && !v.invalido && v.temLinkPermanente).length,
    [videos]
  );

  const videosFiltrados = useMemo(() => {
    if (filtro === 'publicados') {
      return videos.filter((v) => v.publicado && !v.invalido && v.temLinkPermanente);
    }
    if (filtro === 'nao_publicados') {
      return videos.filter((v) => !v.publicado && !v.invalido && v.temLinkPermanente);
    }
    if (filtro === 'invalidos') {
      return videos.filter((v) => v.invalido || !v.temLinkPermanente);
    }
    return videos;
  }, [videos, filtro]);

  const invalidosLista = useMemo(
    () => videos.filter((v) => v.invalido || !v.temLinkPermanente),
    [videos]
  );

  const confirmarExcluirUm = async () => {
    if (!videoConfirmar || excluindoId) return;
    setExcluindoId(videoConfirmar.id);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/videos-rubi', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({
          videoId: videoConfirmar.videoId,
          publicacaoId: videoConfirmar.publicacaoId,
          pedidoPlanoId: videoConfirmar.pedidoPlanoId,
          urlVideo: videoConfirmar.urlVideo,
          comercioId: videoConfirmar.comercioId,
          comercioNome: videoConfirmar.comercioNome,
          whatsapp: videoConfirmar.whatsapp,
        }),
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const dados = await resp.json();
      if (!resp.ok) {
        setErro(dados?.erro || 'Erro ao excluir o vídeo.');
        return;
      }
      const nomeRemovido = `${videoConfirmar.comercioNome} — "${videoConfirmar.titulo}"`;
      setVideoConfirmar(null);
      if (videoTocando?.id === videoConfirmar.id) {
        setVideoTocando(null);
      }
      setMensagem(
        `Vídeo excluído: ${nomeRemovido}. O Plano Rubi do comércio permanece ativo.`
      );
      await carregarVideos();
      onPortalAtualizado();
    } catch {
      setErro('Erro de conexão ao excluir o vídeo.');
    } finally {
      setExcluindoId(null);
    }
  };

  const confirmarLimparInvalidos = async () => {
    if (invalidosLista.length === 0 || excluindoLote) return;
    setExcluindoLote(true);
    setErro('');
    setMensagem('');
    try {
      const resp = await fetch('/api/adm/videos-rubi/excluir-lote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenAdm}`,
        },
        body: JSON.stringify({
          itens: invalidosLista.map((v) => ({
            videoId: v.videoId,
            publicacaoId: v.publicacaoId,
            pedidoPlanoId: v.pedidoPlanoId,
            urlVideo: v.urlVideo,
            comercioId: v.comercioId,
            comercioNome: v.comercioNome,
            whatsapp: v.whatsapp,
          })),
        }),
      });
      if (resp.status === 401) {
        onTokenInvalido();
        return;
      }
      const dados = await resp.json();
      if (!resp.ok) {
        setErro(dados?.erro || 'Erro ao limpar vídeos inválidos.');
        return;
      }
      setConfirmandoLote(false);
      setVideoTocando(null);
      setMensagem(
        `${dados?.excluidos || invalidosLista.length} vídeo(s) antigo(s)/inválido(s) removido(s) sem afetar o Plano Rubi de nenhum comércio.`
      );
      await carregarVideos();
      onPortalAtualizado();
    } catch {
      setErro('Erro de conexão ao limpar vídeos inválidos.');
    } finally {
      setExcluindoLote(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Cabeçalho e atualização */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-lg sm:text-xl font-black text-slate-950 flex items-center gap-2">
            <Film className="w-5 h-5 text-rose-700 shrink-0" />
            <span>Meus Vídeos</span>
          </h3>
          <p className="text-sm text-slate-600">
            Assista, baixe, compartilhe, publique ou exclua vídeos criados pelo ADM e pelo Plano Rubi. Vídeos antigos mudos, pretos ou com logo errada podem ser excluídos aqui sem afetar os planos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onAbrirCriarVideo && (
            <button
              type="button"
              onClick={onAbrirCriarVideo}
              className="min-h-[42px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Vídeo</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void carregarVideos()}
            disabled={carregando}
            className="min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
            <span>Atualizar lista</span>
          </button>
        </div>
      </div>

      {mensagem && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{mensagem}</span>
        </div>
      )}

      {erro && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold flex items-center gap-2"
        >
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {/* KPIs clicáveis para filtrar direto */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setFiltro('todos')}
          className={`text-left rounded-2xl p-4 space-y-1 cursor-pointer transition-all ${
            filtro === 'todos'
              ? 'bg-slate-900 text-white shadow-md ring-2 ring-slate-900 ring-offset-2'
              : 'bg-white border border-slate-200 hover:border-slate-300'
          }`}
        >
          <p
            className={`text-xs font-bold uppercase ${
              filtro === 'todos' ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Total de vídeos
          </p>
          <p
            className={`text-2xl font-black tabular-nums ${
              filtro === 'todos' ? 'text-white' : 'text-slate-950'
            }`}
          >
            {videos.length}
          </p>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
          <p className="text-xs font-bold text-slate-600 uppercase">
            Gerados em {formatarMesReferencia(resumo?.mesReferencia)}
          </p>
          <p className="text-2xl font-black text-rose-700 tabular-nums">
            {resumo?.totalMesAtual ?? 0}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltro('publicados')}
          className={`text-left rounded-2xl p-4 space-y-1 cursor-pointer transition-all ${
            filtro === 'publicados'
              ? 'bg-emerald-800 text-white shadow-md ring-2 ring-emerald-700 ring-offset-2'
              : 'bg-white border border-slate-200 hover:border-emerald-300'
          }`}
        >
          <p
            className={`text-xs font-bold uppercase ${
              filtro === 'publicados' ? 'text-emerald-200' : 'text-slate-600'
            }`}
          >
            Publicados no Portal
          </p>
          <p
            className={`text-2xl font-black tabular-nums ${
              filtro === 'publicados' ? 'text-white' : 'text-emerald-700'
            }`}
          >
            {totalPublicados}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFiltro('invalidos')}
          className={`text-left rounded-2xl p-4 space-y-1 cursor-pointer transition-all ${
            filtro === 'invalidos'
              ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-600 ring-offset-2'
              : 'bg-white border border-amber-300 bg-amber-50/40 hover:bg-amber-50'
          }`}
        >
          <p
            className={`text-xs font-bold uppercase ${
              filtro === 'invalidos' ? 'text-amber-100' : 'text-amber-900'
            }`}
          >
            Inválidos / sem link fixo
          </p>
          <p
            className={`text-2xl font-black tabular-nums ${
              filtro === 'invalidos' ? 'text-white' : 'text-amber-800'
            }`}
          >
            {totalInvalidos}
          </p>
        </button>
      </div>

      {/* Uso mensal por comércio */}
      {resumo && resumo.usoPorComercioMes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <h4 className="text-base font-black text-slate-950">
            Uso do Plano Rubi por comércio ({formatarMesReferencia(resumo.mesReferencia)})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {resumo.usoPorComercioMes.map((uso) => (
              <div
                key={`${uso.comercioId}-${uso.comercioNome}`}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-950 truncate">
                    {uso.comercioNome}
                  </p>
                  {uso.whatsapp && (
                    <p className="text-xs text-slate-600 tabular-nums">{uso.whatsapp}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-black tabular-nums ${
                      uso.videosNoMes >= (resumo.limiteMensal || 30)
                        ? 'text-red-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {uso.videosNoMes} de {resumo.limiteMensal || 30} no mês
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {uso.totalVideos} no total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filtros e limpeza em lote */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'todos', rotulo: `Todos (${videos.length})` },
              {
                id: 'publicados',
                rotulo: `Publicados (${totalPublicados})`,
              },
              {
                id: 'nao_publicados',
                rotulo: `Não publicados (${totalNaoPublicados})`,
              },
              {
                id: 'invalidos',
                rotulo: `Inválidos/sem link permanente (${totalInvalidos})`,
              },
            ] as Array<{ id: FiltroVideoAdm; rotulo: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFiltro(item.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                filtro === item.id
                  ? item.id === 'invalidos'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              {item.rotulo}
            </button>
          ))}
        </div>

        {filtro === 'invalidos' && invalidosLista.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmandoLote(true)}
            className="min-h-[40px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Trash2 className="w-4 h-4" />
            <span>Limpar todos os inválidos ({invalidosLista.length})</span>
          </button>
        )}
      </div>

      {/* Lista de vídeos */}
      {carregando && videos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-700 font-semibold">
          Carregando Vídeos Rubi...
        </div>
      ) : videosFiltrados.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-2">
          <p className="text-base text-slate-800 font-bold">
            {filtro === 'publicados'
              ? 'Nenhum vídeo publicado com link permanente encontrado.'
              : filtro === 'nao_publicados'
              ? 'Nenhum vídeo salvo/não publicado encontrado.'
              : filtro === 'invalidos'
              ? 'Nenhum vídeo antigo ou inválido encontrado! Todos os vídeos possuem link permanente.'
              : 'Nenhum vídeo cadastrado no Portal ainda.'}
          </p>
          {filtro !== 'todos' && videos.length > 0 && (
            <button
              type="button"
              onClick={() => setFiltro('todos')}
              className="text-sm text-rose-700 hover:text-rose-800 hover:underline font-extrabold cursor-pointer"
            >
              Exibir todos os vídeos ({videos.length})
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {videosFiltrados.map((vid) => {
            const feedbackCard = feedbackPorId[vid.id];
            return (
              <div
                key={vid.id}
                className={`bg-white border rounded-2xl p-4 space-y-3 ${
                  vid.invalido || !vid.temLinkPermanente
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    {vid.posterUrl && (
                      <img
                        src={vid.posterUrl}
                        alt={vid.comercioNome}
                        className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shrink-0"
                      />
                    )}
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-slate-950">{vid.comercioNome}</span>
                        {vid.origemAdm && (
                          <span className="px-2 py-0.5 rounded-md text-xs font-black bg-rose-100 text-rose-900">
                            Vídeo Portal (ADM)
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                            vid.publicado
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {vid.publicado ? 'Publicado no Portal' : 'Rascunho'}
                        </span>
                        {vid.temLinkPermanente ? (
                          <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-sky-100 text-sky-900">
                            Link permanente
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-200 text-amber-950 inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>
                              {vid.statusLink === 'legado_base64'
                                ? 'Antigo (sem Storage)'
                                : 'Inválido'}
                            </span>
                          </span>
                        )}
                      </div>

                      <p className="text-base font-bold text-slate-900 break-words">{vid.titulo}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-600">
                        <span>Data: {formatarDataHora(vid.dataIso)}</span>
                        <span>{rotuloTipoVideoPortal(vid.tipoVideo)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Music className="w-3.5 h-3.5 text-slate-500" />
                          <span>Música: {rotuloTrilha(vid.trilhaAudio)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{rotuloVozVideoPortal(vid.voz)}</span>
                        </span>
                        {vid.whatsapp && <span className="tabular-nums">WhatsApp: {vid.whatsapp}</span>}
                      </div>

                      {vid.motivoInvalido && (
                        <p className="text-xs font-bold text-amber-800">{vid.motivoInvalido}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setErroPreview(false);
                        setVideoTocando(vid);
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Assistir</span>
                    </button>
                    <button
                      type="button"
                      disabled={baixandoId === vid.id || !vid.urlVideo}
                      onClick={() => void acaoBaixarVideo(vid)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {baixandoId === vid.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>Baixar</span>
                    </button>
                    <button
                      type="button"
                      disabled={!vid.urlVideo}
                      onClick={() => void acaoCompartilharVideo(vid)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Compartilhar</span>
                    </button>
                    {!vid.publicado && !vid.invalido && vid.urlVideo && (
                      <button
                        type="button"
                        disabled={publicandoId === vid.id}
                        onClick={() => void acaoPublicarVideoAdm(vid)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {publicandoId === vid.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Megaphone className="w-4 h-4" />
                        )}
                        <span>{publicandoId === vid.id ? 'Publicando...' : 'Publicar'}</span>
                      </button>
                    )}
                    {vid.publicado && (
                      <button
                        type="button"
                        disabled={despublicandoId === vid.id}
                        onClick={() => void acaoDespublicarVideoAdm(vid)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {despublicandoId === vid.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                        <span>{despublicandoId === vid.id ? 'Despublicando...' : 'Despublicar'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setVideoConfirmar(vid)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>

                {feedbackCard && (
                  <div
                    role={feedbackCard.tipo === 'erro' ? 'alert' : 'status'}
                    className={`p-3 rounded-xl border text-xs sm:text-sm font-bold flex items-start gap-2 ${
                      feedbackCard.tipo === 'erro'
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    }`}
                  >
                    {feedbackCard.tipo === 'erro' ? (
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    )}
                    <span className="break-words">{feedbackCard.texto}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de prévia do vídeo */}
      {videoTocando && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVideoTocando(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-black uppercase text-rose-700">
                  {videoTocando.comercioNome}
                </p>
                <h4 className="text-base font-extrabold text-slate-950 break-words">
                  {videoTocando.titulo}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setVideoTocando(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Fechar prévia"
              >
                <X className="w-5 h-5 text-slate-800" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex items-center justify-center">
              {!videoTocando.urlVideo || erroPreview ? (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-5 text-center space-y-1.5 w-full">
                  <AlertTriangle className="w-7 h-7 text-amber-600 mx-auto" />
                  <p className="text-sm font-extrabold text-slate-900">
                    Não foi possível tocar este vídeo
                  </p>
                  <p className="text-xs text-slate-700">
                    {videoTocando.motivoInvalido ||
                      'O arquivo não está mais disponível ou possui endereço temporário inválido. Você pode excluí-lo com segurança.'}
                  </p>
                </div>
              ) : (
                <video
                  key={videoTocando.id}
                  src={videoTocando.urlVideo}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  onError={() => setErroPreview(true)}
                  className="max-h-[65vh] w-auto object-contain bg-black rounded-xl"
                />
              )}
            </div>
            <div className="p-4 flex items-center justify-between gap-2 bg-slate-50">
              <button
                type="button"
                onClick={() => setVideoTocando(null)}
                className="min-h-[42px] px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-bold cursor-pointer"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  const alvo = videoTocando;
                  setVideoTocando(null);
                  setVideoConfirmar(alvo);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Excluir este vídeo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação individual */}
      {videoConfirmar && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => (!excluindoId ? setVideoConfirmar(null) : undefined)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-950">Confirmar exclusão</h4>
                <p className="text-sm text-slate-700">
                  Deseja apagar permanentemente este vídeo do painel do comércio, da página principal, de Empresas e do armazenamento?
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <p className="text-xs font-bold uppercase text-slate-500">Comércio</p>
              <p className="text-sm font-black text-slate-950">{videoConfirmar.comercioNome}</p>
              <p className="text-xs font-bold uppercase text-slate-500 pt-1.5">Título do vídeo</p>
              <p className="text-sm font-bold text-slate-900 break-words">{videoConfirmar.titulo}</p>
            </div>

            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              O Plano Rubi e o Catálogo do cliente continuarão ativos normalmente.
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(excluindoId)}
                onClick={() => setVideoConfirmar(null)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(excluindoId)}
                onClick={() => void confirmarExcluirUm()}
                className="min-h-[44px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>{excluindoId ? 'Excluindo...' : 'Sim, excluir vídeo'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação em lote */}
      {confirmandoLote && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => (!excluindoLote ? setConfirmandoLote(false) : undefined)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-lg font-black text-slate-950">
              Limpar {invalidosLista.length} vídeo(s) inválido(s)?
            </h4>
            <p className="text-sm text-slate-700">
              Todos os vídeos sem link permanente do Supabase Storage ou com endereço temporário expirado serão apagados do painel do comércio, do feed, de Empresas e do armazenamento.
            </p>
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              Os planos Rubi e os vídeos com link permanente não serão afetados.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={excluindoLote}
                onClick={() => setConfirmandoLote(false)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindoLote}
                onClick={() => void confirmarLimparInvalidos()}
                className="min-h-[44px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>{excluindoLote ? 'Limpando...' : 'Sim, limpar todos'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
