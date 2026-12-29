import type {
  AtualizacaoTempoRealIA,
  CatalogoItem,
  Comercio,
  EventoTempoReal,
  Publicacao,
  TipoVideoPortal,
  TrilhaVideoRubi,
  VideoRubiGerado,
  VozVideoPortal,
} from '../types';

async function fetchComTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Tempo limite excedido ao comunicar com o servidor. Tente novamente.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

function desenharRetanguloArredondado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const raio = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + raio, y);
  ctx.arcTo(x + w, y, x + w, y + h, raio);
  ctx.arcTo(x + w, y + h, x, y + h, raio);
  ctx.arcTo(x, y + h, x, y, raio);
  ctx.arcTo(x, y, x + w, y, raio);
  ctx.closePath();
}

function quebrarLinhas(
  ctx: CanvasRenderingContext2D,
  texto: string,
  larguraMax: number,
  maxLinhas: number
): string[] {
  const limpo = (texto || '').replace(/\s+/g, ' ').trim();
  if (!limpo) return [];
  const palavras = limpo.split(' ');
  const linhas: string[] = [];
  let atual = '';

  for (const palavra of palavras) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width <= larguraMax) {
      atual = teste;
    } else {
      if (atual) {
        linhas.push(atual);
        if (linhas.length >= maxLinhas) break;
      }
      atual = palavra;
    }
  }
  if (atual && linhas.length < maxLinhas) {
    linhas.push(atual);
  }
  if (linhas.length === maxLinhas && palavras.join(' ').length > linhas.join(' ').length) {
    const ult = linhas[maxLinhas - 1];
    linhas[maxLinhas - 1] = ult.length > 3 ? `${ult.slice(0, ult.length - 1)}…` : ult;
  }
  return linhas;
}

function carregarImagemSegura(src?: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const url = (src || '').trim();
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (!url.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

export async function lerImagemComprimidaRubi(
  arquivo: File,
  maxDim = 840
): Promise<string> {
  if (!arquivo.type.startsWith('image/')) {
    throw new Error('Selecione apenas arquivos de imagem (JPG, PNG ou WebP).');
  }
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    leitor.onload = () => {
      const bruto = String(leitor.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível processar a imagem enviada. Tente JPG ou PNG.'));
      img.onload = () => {
        const escala = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * escala));
        const h = Math.max(1, Math.round(img.height * escala));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(bruto);
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Usa PNG para preservar transparência de logos e garantir decodificação limpa no servidor
        const pngData = canvas.toDataURL('image/png');
        if (pngData.length <= 1_800_000) {
          resolve(pngData);
          return;
        }
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = bruto;
    };
    leitor.readAsDataURL(arquivo);
  });
}

export function dataUrlParaBlob(dataUrl: string, fallbackMime = 'video/mp4'): Blob {
  const bruto = (dataUrl || '').trim();
  const idx = bruto.indexOf(';base64,');
  if (!bruto.startsWith('data:') || idx < 0) {
    throw new Error('Dados do vídeo inválidos para leitura.');
  }
  const cabecalho = bruto.slice(5, idx);
  const mimeBase = cabecalho.split(';')[0].trim() || fallbackMime;
  const base64 = bruto.slice(idx + 8);
  const binStr = atob(base64);
  const len = binStr.length;
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    u8[i] = binStr.charCodeAt(i);
  }
  return new Blob([u8], { type: mimeBase });
}

export function montarNomeArquivoVideoRubi(video: {
  comercioNome?: string;
  nomeArquivoDownload?: string;
  extensao?: 'mp4' | 'webm';
}): string {
  if (video.nomeArquivoDownload && /\.(mp4|webm)$/i.test(video.nomeArquivoDownload)) {
    return video.nomeArquivoDownload;
  }
  const slug =
    (video.comercioNome || 'comercio')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'comercio';
  const ext = video.extensao === 'webm' ? 'webm' : 'mp4';
  return `${slug}-video-rubi.${ext}`;
}

export function videoDataUrlParaFile(video: VideoRubiGerado): File | null {
  try {
    if (!video.videoUrl || !video.videoUrl.startsWith('data:video/')) return null;
    const ext = video.extensao === 'webm' ? 'webm' : 'mp4';
    const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
    const blob = dataUrlParaBlob(video.videoUrl, mimeLimpo);
    const nomeArquivo = montarNomeArquivoVideoRubi(video);
    return new File([blob], nomeArquivo, { type: mimeLimpo });
  } catch {
    return null;
  }
}

export async function prepararLinksDownloadVideoRubi(
  video: VideoRubiGerado,
  tokenUsuario?: string
): Promise<{
  nomeArquivo: string;
  downloadUrl?: string;
  streamUrl?: string;
}> {
  const nomeArquivo = montarNomeArquivoVideoRubi(video);
  if (video.downloadUrl && video.streamUrl) {
    return {
      nomeArquivo: video.nomeArquivoDownload || nomeArquivo,
      downloadUrl: video.downloadUrl,
      streamUrl: video.streamUrl,
    };
  }
  if (!video.videoUrl || !video.videoUrl.startsWith('data:video/')) {
    return {
      nomeArquivo,
      downloadUrl: video.downloadUrl,
      streamUrl: video.streamUrl || video.videoUrl,
    };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (tokenUsuario) {
      headers.Authorization = `Bearer ${tokenUsuario}`;
    }
    const resp = await fetch('/api/planos/preparar-download-video-rubi', {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        videoUrl: video.videoUrl,
        comercioNome: video.comercioNome,
        extensao: video.extensao === 'webm' ? 'webm' : 'mp4',
      }),
    });
    if (!resp.ok) {
      return { nomeArquivo };
    }
    const payload = (await resp.json().catch(() => ({}))) as {
      downloadUrl?: string;
      streamUrl?: string;
      nomeArquivo?: string;
    };
    return {
      nomeArquivo: payload.nomeArquivo || nomeArquivo,
      downloadUrl: payload.downloadUrl,
      streamUrl: payload.streamUrl,
    };
  } catch {
    return { nomeArquivo };
  }
}

function dispararLinkDownload(url: string, nomeArquivo: string): boolean {
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo;
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1500);
    return true;
  } catch {
    return false;
  }
}

export interface ResultadoDownloadVideoRubi {
  nomeArquivo: string;
  metodo: 'http' | 'blob' | 'share' | 'nova_aba';
  mensagem: string;
  downloadUrl?: string;
  streamUrl?: string;
}

export async function baixarVideoRubi(
  video: VideoRubiGerado,
  tokenUsuario?: string
): Promise<ResultadoDownloadVideoRubi> {
  const nomeArquivo = montarNomeArquivoVideoRubi(video);

  // 1) Se já temos URL HTTP pronta do servidor, dispara sincronamente para manter gesto do usuário no Android
  if (video.downloadUrl) {
    const ok = dispararLinkDownload(video.downloadUrl, nomeArquivo);
    if (ok) {
      return {
        nomeArquivo,
        metodo: 'http',
        mensagem: 'Vídeo baixado, abra na galeria.',
        downloadUrl: video.downloadUrl,
        streamUrl: video.streamUrl,
      };
    }
  }

  // 2) Tenta preparar URL HTTP real com Content-Disposition: attachment
  const links = await prepararLinksDownloadVideoRubi(video, tokenUsuario);
  if (links.downloadUrl) {
    const ok = dispararLinkDownload(links.downloadUrl, links.nomeArquivo);
    if (ok) {
      return {
        nomeArquivo: links.nomeArquivo,
        metodo: 'http',
        mensagem: 'Vídeo baixado, abra na galeria.',
        downloadUrl: links.downloadUrl,
        streamUrl: links.streamUrl,
      };
    }
  }

  // 3) Fallback Blob URL local
  try {
    if (video.videoUrl?.startsWith('data:video/')) {
      const ext = video.extensao === 'webm' ? 'webm' : 'mp4';
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      const blob = dataUrlParaBlob(video.videoUrl, mimeLimpo);
      const blobUrl = URL.createObjectURL(blob);
      const ok = dispararLinkDownload(blobUrl, nomeArquivo);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 25_000);
      if (ok) {
        return {
          nomeArquivo,
          metodo: 'blob',
          mensagem: 'Vídeo baixado, abra na galeria.',
          downloadUrl: links.downloadUrl,
          streamUrl: links.streamUrl,
        };
      }
    }
  } catch {
    // segue para share / nova aba
  }

  // 4) Fallback Share sheet do celular com arquivo anexado
  const file = videoDataUrlParaFile(video);
  if (
    file &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    (!navigator.canShare || navigator.canShare({ files: [file] }))
  ) {
    try {
      await navigator.share({
        files: [file],
        title: nomeArquivo,
      });
      return {
        nomeArquivo,
        metodo: 'share',
        mensagem: 'Vídeo aberto no compartilhamento do celular. Salve na galeria ou envie no WhatsApp.',
        downloadUrl: links.downloadUrl,
        streamUrl: links.streamUrl,
      };
    } catch {
      // segue para nova aba
    }
  }

  // 5) Fallback: força download ou link público sem usar window.open
  const urlAba = links.downloadUrl || links.streamUrl || video.streamUrl || '';
  if (urlAba) {
    dispararLinkDownload(urlAba, links.nomeArquivo);
    return {
      nomeArquivo: links.nomeArquivo,
      metodo: 'http',
      mensagem: 'Vídeo baixado! Confira na pasta Downloads ou Galeria do seu aparelho.',
      downloadUrl: links.downloadUrl,
      streamUrl: links.streamUrl || urlAba,
    };
  }

  throw new Error('Não foi possível iniciar o download do vídeo neste navegador.');
}

export interface ResultadoShareVideoRubi {
  enviadoComArquivo: boolean;
  cancelado?: boolean;
  nomeArquivo: string;
  mensagem: string;
  streamUrl?: string;
  downloadUrl?: string;
}

export function resolverUrlPublicaVideo(url?: string): string {
  const bruto = (url || '').trim();
  if (!bruto || bruto.startsWith('data:')) return '';
  if (/^https?:\/\//i.test(bruto)) return bruto;
  if (bruto.startsWith('/') && typeof window !== 'undefined') {
    return `${window.location.origin}${bruto}`;
  }
  return '';
}

export async function compartilharArquivoVideoRubi(
  video: VideoRubiGerado,
  tokenUsuario?: string
): Promise<ResultadoShareVideoRubi> {
  const nomeArquivo = montarNomeArquivoVideoRubi(video);
  let file = videoDataUrlParaFile(video);

  if (!file && (video.streamUrl || video.downloadUrl)) {
    try {
      const resp = await fetchComTimeout(video.streamUrl || video.downloadUrl!, {}, 15_000);
      if (resp.ok) {
        const blob = await resp.blob();
        const ext = video.extensao === 'webm' ? 'webm' : 'mp4';
        file = new File([blob], nomeArquivo, {
          type: ext === 'webm' ? 'video/webm' : 'video/mp4',
        });
      }
    } catch {
      file = null;
    }
  }

  const linkPublico = resolverUrlPublicaVideo(video.streamUrl || video.videoUrl);
  const textoLegenda = `${video.comercioNome}: ${video.titulo}${
    video.preco ? ` (${video.preco})` : ''
  }${video.whatsapp ? `\nWhatsApp: ${video.whatsapp}` : ''}${
    linkPublico ? `\nAssista: ${linkPublico}` : ''
  }`;

  if (
    file &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    (!navigator.canShare || navigator.canShare({ files: [file] }))
  ) {
    try {
      await navigator.share({
        title: video.titulo,
        text: textoLegenda,
        files: [file],
      });
      return {
        enviadoComArquivo: true,
        nomeArquivo,
        streamUrl: video.streamUrl,
        downloadUrl: video.downloadUrl,
        mensagem: 'Arquivo de vídeo compartilhado no WhatsApp / aparelho!',
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          enviadoComArquivo: false,
          cancelado: true,
          nomeArquivo,
          mensagem: 'Compartilhamento cancelado.',
        };
      }
    }
  }

  // Fallback direto para WhatsApp quando o navegador não suporta anexar arquivo via navigator.share
  try {
    const resDownload = await baixarVideoRubi(video, tokenUsuario).catch(() => null);
    const linkFinal = resolverUrlPublicaVideo(
      resDownload?.streamUrl || video.streamUrl || video.videoUrl
    );
    const textoWa = `${video.comercioNome} — ${video.titulo}${
      video.texto ? `\n${video.texto.slice(0, 140)}` : ''
    }${video.whatsapp ? `\nWhatsApp: ${video.whatsapp}` : ''}${
      linkFinal ? `\nVeja o vídeo: ${linkFinal}` : ''
    }`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(textoWa)}`;
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1000);
    return {
      enviadoComArquivo: false,
      nomeArquivo: resDownload?.nomeArquivo || nomeArquivo,
      streamUrl: resDownload?.streamUrl || video.streamUrl,
      downloadUrl: resDownload?.downloadUrl || video.downloadUrl,
      mensagem:
        'WhatsApp aberto para compartilhar e arquivo baixado para você anexar se preferir.',
    };
  } catch {
    throw new Error('Não foi possível abrir o compartilhamento no WhatsApp.');
  }
}

export interface ResultadoGeracaoVideoRubiServidor {
  videoGerado: VideoRubiGerado;
  salvoNoSupabase: boolean;
  avisoSalvamento?: string;
  avisoVoz?: string;
  comercios?: Comercio[];
  comercioId?: string;
  pedidoId?: string;
  videosNoMes?: number;
  limiteMensal?: number;
  dataLiberacao?: string;
}

export async function gerarVideoRubiServidorApi(params: {
  comercioNome: string;
  logoFoto?: string;
  titulo: string;
  preco: string;
  texto: string;
  whatsapp: string;
  mostrarWhatsapp?: boolean;
  tipoVideo?: TipoVideoPortal;
  voz?: VozVideoPortal;
  trilhaAudio: TrilhaVideoRubi;
  lerTextoComVoz: boolean;
  comercioId?: string;
  pedidoPlanoId?: string;
  tokenUsuario?: string;
  modoAdm?: boolean;
  tokenAdm?: string;
  onEtapa?: (etapa: string) => void;
  onProgresso?: (pct: number) => void;
  onFilaStatus?: (info: { status: 'na_fila' | 'gerando'; posicaoFila: number; totalFila: number }) => void;
}): Promise<ResultadoGeracaoVideoRubiServidor> {
  const tokenBearer = params.modoAdm ? params.tokenAdm : params.tokenUsuario;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (tokenBearer) {
    headers.Authorization = `Bearer ${tokenBearer}`;
  }

  const finalizarComPayload = (payload: {
    salvoNoSupabase?: boolean;
    avisoSalvamento?: string;
    avisoVoz?: string;
    videoGerado?: VideoRubiGerado;
    comercios?: Comercio[];
    comercioId?: string;
    pedidoId?: string;
    videosNoMes?: number;
    limiteMensal?: number;
    dataLiberacao?: string;
  }): ResultadoGeracaoVideoRubiServidor => {
    if (!payload.videoGerado || !payload.videoGerado.videoUrl) {
      throw new Error('O servidor finalizou sem retornar o arquivo de vídeo válido.');
    }
    params.onFilaStatus?.({ status: 'gerando', posicaoFila: 0, totalFila: 0 });
    params.onEtapa?.('Vídeo MP4 pronto!');
    params.onProgresso?.(100);
    return {
      videoGerado: payload.videoGerado,
      salvoNoSupabase: Boolean(payload.salvoNoSupabase),
      avisoSalvamento: payload.avisoSalvamento,
      avisoVoz: payload.avisoVoz,
      comercios: payload.comercios,
      comercioId: payload.comercioId,
      pedidoId: payload.pedidoId,
      videosNoMes: payload.videosNoMes,
      limiteMensal: payload.limiteMensal,
      dataLiberacao: payload.dataLiberacao,
    };
  };

  try {
    params.onEtapa?.('Gerando seu vídeo, aguarde...');
    params.onProgresso?.(8);

    const endpoint = params.modoAdm
      ? '/api/adm/gerar-video'
      : '/api/planos/gerar-video-rubi';

    const resp = await fetchComTimeout(
      endpoint,
      {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          modoFila: true,
          comercioNome: params.comercioNome,
          logoFoto: params.logoFoto || undefined,
          titulo: params.titulo,
          preco: params.preco,
          texto: params.texto,
          whatsapp: params.whatsapp,
          mostrarWhatsapp: Boolean(params.mostrarWhatsapp),
          tipoVideo: params.tipoVideo || 'animado',
          voz: params.voz || (params.lerTextoComVoz ? 'Kore' : 'sem_voz'),
          trilhaAudio: params.trilhaAudio,
          lerTextoComVoz:
            params.voz === 'sem_voz' ? false : Boolean(params.lerTextoComVoz),
          comercioId: params.comercioId || undefined,
          pedidoPlanoId: params.pedidoPlanoId || undefined,
        }),
      },
      25_000
    );

    const payload = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      jobId?: string;
      status?: 'na_fila' | 'gerando' | 'concluido' | 'erro';
      posicaoFila?: number;
      totalFila?: number;
      erro?: string;
      salvoNoSupabase?: boolean;
      avisoSalvamento?: string;
      avisoVoz?: string;
      videoGerado?: VideoRubiGerado;
      comercios?: Comercio[];
      comercioId?: string;
      pedidoId?: string;
      videosNoMes?: number;
      limiteMensal?: number;
      dataLiberacao?: string;
    };

    if (!resp.ok) {
      throw new Error(
        payload.erro || `Não foi possível gerar o vídeo no servidor (HTTP ${resp.status}).`
      );
    }

    if (payload.videoGerado) {
      return finalizarComPayload(payload);
    }

    if (!payload.jobId) {
      throw new Error('O servidor não retornou o identificador do vídeo na fila.');
    }

    const inicioEspera = Date.now();
    const limiteEsperaMs = 118_000;
    let progressoGerando = 18;
    let falhasConsecutivasRede = 0;

    if (payload.status === 'na_fila' && (payload.posicaoFila || 0) > 0) {
      const pos = payload.posicaoFila || 1;
      params.onFilaStatus?.({
        status: 'na_fila',
        posicaoFila: pos,
        totalFila: payload.totalFila || pos,
      });
      params.onEtapa?.(`Você é o ${pos}º da fila, aguarde, seu vídeo começa sozinho.`);
      params.onProgresso?.(10);
    } else {
      params.onFilaStatus?.({
        status: 'gerando',
        posicaoFila: 0,
        totalFila: payload.totalFila || 1,
      });
      params.onEtapa?.('Gerando seu vídeo, aguarde...');
      params.onProgresso?.(18);
    }

    while (Date.now() - inicioEspera < limiteEsperaMs) {
      await new Promise((r) => window.setTimeout(r, 1500));

      let respStatus: Response;
      try {
        respStatus = await fetchComTimeout(
          `/api/planos/gerar-video-rubi/status/${encodeURIComponent(payload.jobId)}`,
          {
            credentials: 'include',
            cache: 'no-store',
            headers: tokenBearer
              ? { Authorization: `Bearer ${tokenBearer}` }
              : undefined,
          },
          12_000
        );
        falhasConsecutivasRede = 0;
      } catch (err) {
        falhasConsecutivasRede += 1;
        if (falhasConsecutivasRede >= 3) {
          throw err instanceof Error
            ? err
            : new Error('Conexão perdida ao acompanhar a geração do vídeo.');
        }
        continue;
      }

      const st = (await respStatus.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: 'na_fila' | 'gerando' | 'concluido' | 'erro';
        posicaoFila?: number;
        totalFila?: number;
        etapa?: string;
        erro?: string;
        resultado?: Parameters<typeof finalizarComPayload>[0];
      };

      if (!respStatus.ok) {
        throw new Error(
          st.erro || `Erro ao acompanhar a geração do vídeo (HTTP ${respStatus.status}).`
        );
      }

      if (st.status === 'na_fila') {
        const pos = Math.max(1, st.posicaoFila || 1);
        params.onFilaStatus?.({
          status: 'na_fila',
          posicaoFila: pos,
          totalFila: st.totalFila || pos,
        });
        params.onEtapa?.(`Você é o ${pos}º da fila, aguarde, seu vídeo começa sozinho.`);
        params.onProgresso?.(10);
        continue;
      }

      if (st.status === 'gerando') {
        progressoGerando = Math.min(93, progressoGerando + 7);
        params.onFilaStatus?.({
          status: 'gerando',
          posicaoFila: 0,
          totalFila: st.totalFila || 1,
        });
        params.onEtapa?.(st.etapa || 'Gerando seu vídeo, aguarde...');
        params.onProgresso?.(progressoGerando);
        continue;
      }

      if (st.status === 'concluido') {
        if (!st.resultado) {
          throw new Error('O servidor concluiu sem devolver o vídeo gerado.');
        }
        return finalizarComPayload(st.resultado);
      }

      if (st.status === 'erro') {
        throw new Error(
          st.erro || 'Não foi possível gerar o vídeo MP4 no servidor.'
        );
      }

      throw new Error('Resposta inesperada do servidor ao acompanhar a geração do vídeo.');
    }

    throw new Error(
      'A geração do vídeo demorou mais que o esperado. Tente novamente com um texto mais curto.'
    );
  } catch (err) {
    throw err instanceof Error
      ? err
      : new Error('Erro ao comunicar com o servidor para gerar o vídeo MP4.');
  }
}

export async function excluirVideoRubiServidorApi(params: {
  videoId?: string;
  publicacaoId?: string;
  pedidoPlanoId?: string;
  comercioId?: string;
  comercioNome?: string;
  whatsapp?: string;
  urlVideo?: string;
  tokenUsuario?: string;
  modoAdm?: boolean;
  tokenAdm?: string;
}): Promise<{
  ok: boolean;
  comercios?: Comercio[];
  publicacoesRemovidas?: string[];
}> {
  const tokenBearer = params.modoAdm ? params.tokenAdm : params.tokenUsuario;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (tokenBearer) {
    headers.Authorization = `Bearer ${tokenBearer}`;
  }
  const resp = await fetchComTimeout(
    params.modoAdm ? '/api/adm/videos-rubi' : '/api/planos/excluir-video-rubi',
    {
      method: params.modoAdm ? 'DELETE' : 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        videoId: params.videoId,
        publicacaoId: params.publicacaoId,
        pedidoPlanoId: params.pedidoPlanoId,
        comercioId: params.comercioId,
        comercioNome: params.comercioNome,
        whatsapp: params.whatsapp,
        urlVideo: params.urlVideo,
      }),
    },
    18_000
  );
  const payload = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    erro?: string;
    comercios?: Comercio[];
    publicacoesRemovidas?: string[];
  };
  if (!resp.ok) {
    throw new Error(payload.erro || 'Não foi possível excluir o vídeo.');
  }
  return {
    ok: true,
    comercios: payload.comercios,
    publicacoesRemovidas: payload.publicacoesRemovidas,
  };
}

export async function publicarVideoRubiServidorApi(params: {
  videoGerado: VideoRubiGerado;
  comercioId?: string;
  pedidoPlanoId?: string;
  tokenUsuario?: string;
  modoAdm?: boolean;
  tokenAdm?: string;
}): Promise<{
  publicacao: Publicacao;
  videoGerado: VideoRubiGerado;
  mensagem?: string;
  comercios?: Comercio[];
  tempoReal?: EventoTempoReal[];
  tempoRealIA?: AtualizacaoTempoRealIA[];
}> {
  const tokenBearer = params.modoAdm ? params.tokenAdm : params.tokenUsuario;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (tokenBearer) {
    headers.Authorization = `Bearer ${tokenBearer}`;
  }
  const resp = await fetchComTimeout(
    params.modoAdm ? '/api/adm/publicar-video' : '/api/planos/publicar-video-rubi',
    {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        videoGerado: params.videoGerado,
        comercioId: params.comercioId,
        pedidoPlanoId: params.pedidoPlanoId || params.videoGerado.pedidoPlanoId,
      }),
    },
    35_000
  );
  const payload = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    erro?: string;
    codigo?: string;
    mensagem?: string;
    publicacao?: Publicacao;
    videoGerado?: VideoRubiGerado;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  };
  if (!resp.ok || !payload.publicacao || !payload.videoGerado) {
    const baseErro = payload.erro || 'Não foi possível publicar o vídeo no Portal.';
    const comCodigo =
      payload.codigo && !baseErro.includes(payload.codigo)
        ? `[Código ${payload.codigo}] ${baseErro}`
        : baseErro;
    throw new Error(comCodigo);
  }
  return {
    publicacao: payload.publicacao,
    videoGerado: payload.videoGerado,
    mensagem: payload.mensagem,
    comercios: payload.comercios,
    tempoReal: payload.tempoReal,
    tempoRealIA: payload.tempoRealIA,
  };
}

export async function despublicarVideoRubiServidorApi(params: {
  videoId?: string;
  publicacaoId?: string;
  pedidoPlanoId?: string;
  comercioId?: string;
  tokenUsuario?: string;
  modoAdm?: boolean;
  tokenAdm?: string;
}): Promise<{
  ok: boolean;
  videoId?: string;
  publicacaoId?: string;
  status: string;
  mensagem?: string;
  videoGerado?: VideoRubiGerado;
}> {
  const tokenBearer = params.modoAdm ? params.tokenAdm : params.tokenUsuario;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (tokenBearer) {
    headers.Authorization = `Bearer ${tokenBearer}`;
  }
  const rota = params.modoAdm
    ? '/api/adm/despublicar-video'
    : '/api/planos/despublicar-video-rubi';
  const resp = await fetchComTimeout(
    rota,
    {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        videoId: params.videoId,
        publicacaoId: params.publicacaoId,
        pedidoPlanoId: params.pedidoPlanoId,
        comercioId: params.comercioId,
      }),
    },
    20_000
  );
  const payload = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    erro?: string;
    codigo?: string;
    mensagem?: string;
    videoId?: string;
    publicacaoId?: string;
    status?: string;
    videoGerado?: VideoRubiGerado;
  };
  if (!resp.ok || !payload.ok) {
    const baseErro = payload.erro || 'Não foi possível despublicar o vídeo.';
    const comCodigo =
      payload.codigo && !baseErro.includes(payload.codigo)
        ? `[Código ${payload.codigo}] ${baseErro}`
        : baseErro;
    throw new Error(comCodigo);
  }
  return {
    ok: true,
    videoId: payload.videoId || params.videoId,
    publicacaoId: payload.publicacaoId,
    status: payload.status || 'rascunho',
    mensagem: payload.mensagem,
    videoGerado: payload.videoGerado,
  };
}

export async function gerarImagemCatalogoRubi(params: {
  comercioNome: string;
  whatsapp?: string;
  categoria?: string;
  itens: CatalogoItem[];
}): Promise<string> {
  const itens = params.itens.slice(0, 20);
  const cols = 2;
  const rows = Math.max(1, Math.ceil(itens.length / cols));
  const cardH = 290;
  const headerH = 240;
  const footerH = 110;
  const W = 1080;
  const H = headerH + rows * (cardH + 22) + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível para gerar a imagem do catálogo.');

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, W, H);

  // Cabeçalho Rubi
  const grad = ctx.createLinearGradient(0, 0, W, headerH);
  grad.addColorStop(0, '#881337');
  grad.addColorStop(0.6, '#be123c');
  grad.addColorStop(1, '#d97706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, headerH);

  desenharRetanguloArredondado(ctx, 48, 36, 300, 42, 21);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('CATÁLOGO OFICIAL · PLANO RUBI', 68, 63);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(params.comercioNome.toUpperCase().slice(0, 28), 48, 138);

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${params.categoria || 'Indaiatuba'} · ${itens.length} ${
      itens.length === 1 ? 'produto' : 'produtos'
    }${params.whatsapp ? ` · WhatsApp: ${params.whatsapp}` : ''}`,
    48,
    186
  );

  // Carrega fotos dos itens
  const imagens = await Promise.all(itens.map((it) => carregarImagemSegura(it.foto)));

  const padX = 48;
  const gap = 24;
  const cardW = (W - padX * 2 - gap) / 2;

  itens.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = padX + col * (cardW + gap);
    const y = headerH + 24 + row * (cardH + 22);

    desenharRetanguloArredondado(ctx, x, y, cardW, cardH, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fecdd3';
    ctx.stroke();

    const img = imagens[idx];
    const imgBoxW = 138;
    const imgBoxH = 138;
    const imgX = x + 20;
    const imgY = y + 24;
    ctx.save();
    desenharRetanguloArredondado(ctx, imgX, imgY, imgBoxW, imgBoxH, 16);
    ctx.clip();
    if (img) {
      const ratio = Math.max(imgBoxW / img.width, imgBoxH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, imgX + (imgBoxW - dw) / 2, imgY + (imgBoxH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(imgX, imgY, imgBoxW, imgBoxH);
      ctx.fillStyle = '#be123c';
      ctx.font = '900 32px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.nome.slice(0, 2).toUpperCase(), imgX + imgBoxW / 2, imgY + imgBoxH / 2);
    }
    ctx.restore();

    const txtX = imgX + imgBoxW + 18;
    const txtW = cardW - imgBoxW - 56;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 24px system-ui, -apple-system, sans-serif';
    const lNome = quebrarLinhas(ctx, item.nome, txtW, 2);
    lNome.forEach((l, i) => ctx.fillText(l, txtX, imgY + i * 28));

    ctx.fillStyle = '#047857';
    ctx.font = '900 26px system-ui, -apple-system, sans-serif';
    ctx.fillText((item.preco || 'Consulte').slice(0, 20), txtX, imgY + lNome.length * 28 + 10);

    if (item.descricao) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 18px system-ui, -apple-system, sans-serif';
      const lDesc = quebrarLinhas(ctx, item.descricao, cardW - 40, 2);
      lDesc.forEach((l, i) => ctx.fillText(l, x + 20, y + 182 + i * 24));
    }

    desenharRetanguloArredondado(ctx, x + 20, y + cardH - 46, cardW - 40, 32, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Pedir no WhatsApp', x + cardW / 2, y + cardH - 30);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('INDAIÁ VIEWS · Catálogo Digital Plano Rubi', W / 2, H - 55);

  return canvas.toDataURL('image/jpeg', 0.9);
}
