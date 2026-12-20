import type { CatalogoItem, TrilhaVideoRubi, VideoRubiGerado } from '../types';
import {
  buscarVozRubiBuffer,
  gerarTrilhaWavRubi,
  montarAudioParaVideoRubi,
  prepararAudioContextRubi,
  retomarAudioContextRubi,
} from './audioVideoRubi';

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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export async function lerImagemComprimidaRubi(
  arquivo: File,
  maxDim = 720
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
      img.onerror = () => resolve(bruto);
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
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = bruto;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function contemAscii(bytes: Uint8Array, alvo: string): boolean {
  if (bytes.length < alvo.length) return false;
  const codigos = Array.from(alvo, (ch) => ch.charCodeAt(0));
  const limite = bytes.length - codigos.length;
  for (let i = 0; i <= limite; i += 1) {
    if (bytes[i] !== codigos[0]) continue;
    let ok = true;
    for (let j = 1; j < codigos.length; j += 1) {
      if (bytes[i + j] !== codigos[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

export function contemAssinaturaTrilhaAudio(
  bytes: Uint8Array,
  mime = ''
): { reconhecido: boolean; temAudio: boolean; formato: 'webm' | 'mp4' | 'desconhecido' } {
  const ehEbml =
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3;
  const ehMp4Ftyp = bytes.length >= 8 && contemAscii(bytes.subarray(0, 32), 'ftyp');

  const mimeLower = mime.toLowerCase();
  if (ehEbml || mimeLower.includes('webm')) {
    const temAudioWebm =
      contemAscii(bytes, 'A_OPUS') ||
      contemAscii(bytes, 'A_VORBIS') ||
      contemAscii(bytes, 'A_AAC') ||
      contemAscii(bytes, 'A_PCM');
    return { reconhecido: true, temAudio: temAudioWebm, formato: 'webm' };
  }
  if (ehMp4Ftyp || mimeLower.includes('mp4')) {
    const temAudioMp4 = contemAscii(bytes, 'soun') || contemAscii(bytes, 'mp4a');
    return { reconhecido: true, temAudio: temAudioMp4, formato: 'mp4' };
  }
  return { reconhecido: false, temAudio: false, formato: 'desconhecido' };
}

export function dataUrlParaBlob(dataUrl: string, fallbackMime = 'video/mp4'): Blob {
  const bruto = (dataUrl || '').trim();
  const partes = bruto.split(',');
  if (partes.length < 2) {
    throw new Error('Dados do vídeo inválidos para leitura.');
  }
  const matchMime = partes[0].match(/:(.*?);/);
  const mime = matchMime ? matchMime[1] : fallbackMime;
  const binStr = atob(partes[1]);
  const len = binStr.length;
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    u8[i] = binStr.charCodeAt(i);
  }
  return new Blob([u8], { type: mime });
}

export async function verificarArquivoVideoTemAudio(
  blob: Blob
): Promise<{ temAudio: boolean; motivo?: string }> {
  if (!blob || blob.size < 8_000) {
    return {
      temAudio: false,
      motivo: 'Arquivo de vídeo incompleto ou pequeno demais para conter áudio e imagem.',
    };
  }

  let bytes: Uint8Array;
  try {
    const buf = await blob.arrayBuffer();
    bytes = new Uint8Array(buf);
  } catch {
    return {
      temAudio: false,
      motivo: 'Não foi possível ler os bytes do arquivo de vídeo para conferir o áudio.',
    };
  }

  const assinatura = contemAssinaturaTrilhaAudio(bytes, blob.type);
  if (assinatura.reconhecido && !assinatura.temAudio) {
    return {
      temAudio: false,
      motivo:
        assinatura.formato === 'mp4'
          ? 'O arquivo MP4 foi gerado sem faixa de áudio (mp4a/soun).'
          : 'O arquivo WebM foi gerado sem faixa de áudio (Opus/Vorbis).',
    };
  }

  if (typeof document !== 'undefined' && typeof URL !== 'undefined') {
    const objUrl = URL.createObjectURL(blob);
    const videoEl = document.createElement('video');
    videoEl.preload = 'auto';
    videoEl.muted = true;
    videoEl.playsInline = true;

    try {
      const resultadoDom = await new Promise<{ temAudio: boolean; motivo?: string }>((resolve) => {
        let finalizado = false;
        const concluir = (res: { temAudio: boolean; motivo?: string }) => {
          if (finalizado) return;
          finalizado = true;
          window.clearTimeout(timer);
          resolve(res);
        };

        const timer = window.setTimeout(() => {
          concluir(
            assinatura.temAudio
              ? { temAudio: true }
              : { temAudio: false, motivo: 'Tempo esgotado ao validar a trilha de áudio no vídeo.' }
          );
        }, 1600);

        videoEl.onerror = () => {
          concluir(
            assinatura.temAudio
              ? { temAudio: true }
              : { temAudio: false, motivo: 'Não foi possível abrir a prévia para validar o áudio.' }
          );
        };

        videoEl.onloadeddata = () => {
          const vidAny = videoEl as unknown as {
            mozHasAudio?: boolean;
            audioTracks?: { length: number };
          };
          if (typeof vidAny.mozHasAudio === 'boolean' && vidAny.mozHasAudio === false) {
            concluir({ temAudio: false, motivo: 'O navegador informou que o vídeo está sem áudio.' });
            return;
          }
          if (vidAny.audioTracks && typeof vidAny.audioTracks.length === 'number') {
            if (vidAny.audioTracks.length === 0) {
              concluir({ temAudio: false, motivo: 'Nenhuma trilha de áudio encontrada no arquivo.' });
              return;
            }
            concluir({ temAudio: true });
            return;
          }
          concluir({ temAudio: assinatura.temAudio });
        };

        videoEl.src = objUrl;
        try {
          videoEl.load();
        } catch {
          // ignora
        }
      });
      return resultadoDom;
    } finally {
      videoEl.removeAttribute('src');
      URL.revokeObjectURL(objUrl);
    }
  }

  return {
    temAudio: assinatura.temAudio,
    motivo: assinatura.temAudio ? undefined : 'Trilha de áudio não identificada no vídeo.',
  };
}

export async function verificarArquivoVideoCompleto(
  blob: Blob,
  opcoes: {
    precisaAudio: boolean;
    duracaoMinima?: number;
    larguraEsperada?: number;
    alturaEsperada?: number;
  }
): Promise<{
  valido: boolean;
  motivo?: string;
  largura?: number;
  altura?: number;
  duracao?: number;
}> {
  if (!blob || blob.size < 15_000) {
    return {
      valido: false,
      motivo: 'O arquivo de vídeo gerado está vazio ou pequeno demais.',
    };
  }

  if (opcoes.precisaAudio) {
    const checkAudio = await verificarArquivoVideoTemAudio(blob);
    if (!checkAudio.temAudio) {
      return {
        valido: false,
        motivo: checkAudio.motivo || 'O arquivo final está sem trilha de áudio.',
      };
    }
  }

  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return { valido: true };
  }

  const objUrl = URL.createObjectURL(blob);
  const videoEl = document.createElement('video');
  videoEl.preload = 'auto';
  videoEl.muted = true;
  videoEl.playsInline = true;

  try {
    return await new Promise((resolve) => {
      let finalizado = false;
      const concluir = (res: {
        valido: boolean;
        motivo?: string;
        largura?: number;
        altura?: number;
        duracao?: number;
      }) => {
        if (finalizado) return;
        finalizado = true;
        window.clearTimeout(timer);
        resolve(res);
      };

      const timer = window.setTimeout(() => {
        concluir({
          valido: false,
          motivo: 'Tempo esgotado ao conferir duração e imagem do vídeo MP4.',
        });
      }, 4500);

      videoEl.onerror = () => {
        concluir({
          valido: false,
          motivo: 'O navegador não conseguiu decodificar o arquivo MP4 gerado.',
        });
      };

      const validarDimensoesEDuracao = (): boolean => {
        const w = videoEl.videoWidth || 0;
        const h = videoEl.videoHeight || 0;
        const durFinita = Number.isFinite(videoEl.duration);
        const dur = durFinita ? videoEl.duration : 0;
        const espW = opcoes.larguraEsperada || 540;
        const espH = opcoes.alturaEsperada || 960;

        if (w <= 0 || h <= 0 || h <= w) {
          concluir({
            valido: false,
            motivo: `Formato inválido (${w}x${h}): o vídeo precisa ser vertical ${espW}x${espH}.`,
          });
          return false;
        }
        if (
          opcoes.larguraEsperada &&
          opcoes.alturaEsperada &&
          (w !== opcoes.larguraEsperada || h !== opcoes.alturaEsperada)
        ) {
          concluir({
            valido: false,
            motivo: `Resolução incorreta (${w}x${h}). Esperado ${espW}x${espH} vertical.`,
          });
          return false;
        }
        if (opcoes.duracaoMinima && durFinita && dur < opcoes.duracaoMinima) {
          concluir({
            valido: false,
            motivo: `Duração do vídeo (${dur.toFixed(1)}s) abaixo de 10 segundos.`,
          });
          return false;
        }
        return true;
      };

      videoEl.onloadeddata = () => {
        if (!validarDimensoesEDuracao()) return;
        try {
          const durAlvo = Number.isFinite(videoEl.duration) ? videoEl.duration : 10;
          videoEl.currentTime = Math.min(1.5, Math.max(0.2, durAlvo * 0.15));
        } catch {
          concluir({
            valido: true,
            largura: videoEl.videoWidth,
            altura: videoEl.videoHeight,
            duracao: Number.isFinite(videoEl.duration) ? videoEl.duration : 10,
          });
        }
      };

      videoEl.onseeked = () => {
        if (!validarDimensoesEDuracao()) return;
        try {
          const checkCanvas = document.createElement('canvas');
          checkCanvas.width = 72;
          checkCanvas.height = 128;
          const checkCtx = checkCanvas.getContext('2d');
          if (checkCtx) {
            checkCtx.drawImage(videoEl, 0, 0, 72, 128);
            const imgData = checkCtx.getImageData(0, 0, 72, 128).data;
            let somaAlpha = 0;
            let somaLuma = 0;
            let amostras = 0;
            for (let i = 0; i < imgData.length; i += 16) {
              somaAlpha += imgData[i + 3];
              somaLuma += imgData[i] * 0.299 + imgData[i + 1] * 0.587 + imgData[i + 2] * 0.114;
              amostras += 1;
            }
            if (somaAlpha > 0 && amostras > 0 && somaLuma / amostras < 8) {
              concluir({
                valido: false,
                motivo: 'A imagem do vídeo gerado ficou preta na prévia. Tente gerar novamente.',
              });
              return;
            }
          }
        } catch {
          // alguns WebViews bloqueiam getImageData pós-seek; dimensões e FFmpeg blackdetect já garantem
        }
        concluir({
          valido: true,
          largura: videoEl.videoWidth,
          altura: videoEl.videoHeight,
          duracao: Number.isFinite(videoEl.duration) ? videoEl.duration : 10,
        });
      };

      videoEl.src = objUrl;
      try {
        videoEl.load();
      } catch {
        // ignora
      }
    });
  } finally {
    videoEl.removeAttribute('src');
    URL.revokeObjectURL(objUrl);
  }
}

function escolherCandidatosMimeRecorder(
  temAudio: boolean
): Array<{ mime: string; extensao: 'mp4' | 'webm' }> {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return [{ mime: '', extensao: 'webm' }];
  }
  const candidatos: Array<{ mime: string; extensao: 'mp4' | 'webm' }> = temAudio
    ? [
        { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extensao: 'mp4' },
        { mime: 'video/mp4;codecs=avc1,mp4a.40.2', extensao: 'mp4' },
        { mime: 'video/mp4', extensao: 'mp4' },
        { mime: 'video/webm;codecs=vp8,opus', extensao: 'webm' },
        { mime: 'video/webm;codecs=vp9,opus', extensao: 'webm' },
        { mime: 'video/webm', extensao: 'webm' },
      ]
    : [
        { mime: 'video/mp4;codecs=avc1.42E01E', extensao: 'mp4' },
        { mime: 'video/mp4;codecs=avc1', extensao: 'mp4' },
        { mime: 'video/mp4', extensao: 'mp4' },
        { mime: 'video/webm;codecs=vp8', extensao: 'webm' },
        { mime: 'video/webm;codecs=vp9', extensao: 'webm' },
        { mime: 'video/webm', extensao: 'webm' },
      ];
  const suportados = candidatos.filter((c) => MediaRecorder.isTypeSupported(c.mime));
  return suportados.length > 0 ? suportados : [{ mime: '', extensao: 'webm' }];
}

export async function gerarVideoVerticalRubi(params: {
  comercioNome: string;
  logoFoto?: string;
  titulo: string;
  preco: string;
  texto: string;
  whatsapp: string;
  trilhaAudio?: TrilhaVideoRubi;
  lerTextoComVoz?: boolean;
  tokenUsuario?: string;
  onProgresso?: (pct: number) => void;
  onEtapa?: (etapa: string) => void;
}): Promise<VideoRubiGerado> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Geração de vídeo disponível apenas no navegador.');
  }

  let trilhaEfetiva: TrilhaVideoRubi = params.trilhaAudio || 'animada';
  const querVoz = Boolean(params.lerTextoComVoz);
  let querAudio = trilhaEfetiva !== 'sem_audio' || querVoz;

  const LARGURA_VIDEO = 540;
  const ALTURA_VIDEO = 960;
  const FPS_SAIDA = 24;
  const canvas = document.createElement('canvas');
  canvas.width = LARGURA_VIDEO;
  canvas.height = ALTURA_VIDEO;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível inicializar a tela gráfica (Canvas 2D) para gerar o vídeo.');
  }

  const comercioNome = params.comercioNome.trim() || 'Seu Comércio';
  const titulo = params.titulo.trim() || 'Oferta Especial em Indaiatuba';
  const preco = params.preco.trim() || 'Condição Especial';
  const texto = params.texto.trim() || `Aproveite hoje em ${comercioNome}!`;
  const whatsapp = params.whatsapp.trim() || 'WhatsApp do Comércio';

  params.onEtapa?.('Preparando áudio...');
  params.onProgresso?.(3);

  const audioCtxInicial = querAudio ? prepararAudioContextRubi() : null;
  if (audioCtxInicial) {
    await retomarAudioContextRubi(audioCtxInicial);
  }
  const imgLogo = await carregarImagemSegura(params.logoFoto);

  let vozBuffer: AudioBuffer | null = null;
  let avisoVoz: string | undefined;
  if (querVoz) {
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    const decodeCtx: BaseAudioContext | null =
      audioCtxInicial || (OfflineCtx ? new OfflineCtx(1, 44100, 44100) : null);
    if (decodeCtx) {
      try {
        vozBuffer = await buscarVozRubiBuffer({
          ctx: decodeCtx,
          titulo,
          comercioNome,
          tokenUsuario: params.tokenUsuario,
        });
      } catch (errVoz) {
        vozBuffer = null;
        const motivoVoz =
          errVoz instanceof Error && errVoz.message
            ? errVoz.message
            : 'Falha ao gerar a narração em voz em português.';
        if (trilhaEfetiva === 'sem_audio') {
          trilhaEfetiva = 'animada';
          querAudio = true;
          avisoVoz = `${motivoVoz} O vídeo foi entregue com a trilha musical Animada para não ficar mudo.`;
        } else {
          avisoVoz = `${motivoVoz} O vídeo foi gerado com a trilha instrumental e os efeitos sonoros.`;
        }
      }
    }
  }

  params.onEtapa?.(querAudio ? 'Gravando áudio...' : 'Preparando animação...');
  params.onProgresso?.(8);

  let wavBackupBlob: Blob | null = null;
  if (querAudio) {
    wavBackupBlob = await gerarTrilhaWavRubi({
      trilha: trilhaEfetiva,
      vozBuffer,
      duracaoSegundos: 10,
    }).catch(() => null);
    if (!wavBackupBlob && !audioCtxInicial) {
      throw new Error('Não foi possível gerar a trilha sonora do vídeo. Tente novamente.');
    }
  }
  params.onProgresso?.(12);

  const W = 540;
  const H = 960;
  const DURACAO_MS = 10_000;

  const desenharLogoCircular = (
    cx: number,
    cy: number,
    raio: number,
    alpha: number,
    escala: number
  ) => {
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(cx, cy);
    ctx.scale(escala, escala);

    ctx.beginPath();
    ctx.arc(0, 0, raio + 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, raio, 0, Math.PI * 2);
    ctx.clip();

    if (imgLogo) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-raio, -raio, raio * 2, raio * 2);
      const ratio = Math.max((raio * 2) / imgLogo.width, (raio * 2) / imgLogo.height);
      const dw = imgLogo.width * ratio;
      const dh = imgLogo.height * ratio;
      ctx.drawImage(imgLogo, -dw / 2, -dh / 2, dw, dh);
    } else {
      const gradLogo = ctx.createLinearGradient(-raio, -raio, raio, raio);
      gradLogo.addColorStop(0, '#9f1239');
      gradLogo.addColorStop(1, '#e11d48');
      ctx.fillStyle = gradLogo;
      ctx.fillRect(-raio, -raio, raio * 2, raio * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.slice(0, 2).toUpperCase(), 0, 4);
    }
    ctx.restore();
  };

  const desenharFrame = (elapsedMs: number) => {
    const t = clamp01(elapsedMs / DURACAO_MS);

    // Fundo animado Rubi + Ouro
    const shift = Math.sin(t * Math.PI * 2) * 35;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (elapsedMs < 2500) {
      bg.addColorStop(0, '#4c0519');
      bg.addColorStop(0.55, '#9f1239');
      bg.addColorStop(1, '#d97706');
    } else if (elapsedMs < 5500) {
      bg.addColorStop(0, '#3b0764');
      bg.addColorStop(0.5, '#be123c');
      bg.addColorStop(1, '#f59e0b');
    } else if (elapsedMs < 8000) {
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(0.5, '#9f1239');
      bg.addColorStop(1, '#eab308');
    } else {
      bg.addColorStop(0, '#064e3b');
      bg.addColorStop(0.5, '#047857');
      bg.addColorStop(1, '#be123c');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Orbes decorativos sutis
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(460, 140 + shift, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(70, 820 - shift, 150, 0, Math.PI * 2);
    ctx.fill();

    // Selo topo PLANO RUBI
    desenharRetanguloArredondado(ctx, 44, 48, 290, 42, 21);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 17px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PLANO RUBI · INDAIATUBA', 66, 69);

    // CENA 1 (0 - 2.5s): Logo aparece + Nome do comércio
    if (elapsedMs < 2500) {
      const p1 = easeOutBack(elapsedMs / 900);
      const alpha1 = easeOutCubic(elapsedMs / 500);
      desenharLogoCircular(W / 2, 290, 106, alpha1, 0.72 + 0.28 * p1);

      ctx.save();
      ctx.globalAlpha = easeOutCubic((elapsedMs - 350) / 600);
      const slideY = (1 - easeOutCubic((elapsedMs - 350) / 600)) * 36;
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 44px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const lNome = quebrarLinhas(ctx, comercioNome.toUpperCase(), 450, 2);
      lNome.forEach((l, i) => ctx.fillText(l, W / 2, 446 + slideY + i * 52));

      desenharRetanguloArredondado(ctx, 84, 588 + slideY, W - 168, 58, 18);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 22px system-ui, -apple-system, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('PROMOÇÃO EXCLUSIVA', W / 2, 617 + slideY);
      ctx.restore();
    }

    // CENA 2 (2.5s - 5.5s): Título entra animado + texto da oferta
    if (elapsedMs >= 2500 && elapsedMs < 5500) {
      const localMs = elapsedMs - 2500;
      desenharLogoCircular(98, 160, 44, 1, 1);

      ctx.fillStyle = '#fde68a';
      ctx.font = '900 24px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), 160, 160);

      const animTit = easeOutCubic(localMs / 650);
      const offsetX = (1 - animTit) * 120;
      ctx.save();
      ctx.globalAlpha = animTit;
      desenharRetanguloArredondado(ctx, 36 + offsetX, 246, W - 72, 430, 30);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 18px system-ui, -apple-system, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText('OFERTA EM DESTAQUE', 64 + offsetX, 278);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 40px system-ui, -apple-system, sans-serif';
      const lTit = quebrarLinhas(ctx, titulo, W - 128, 3);
      lTit.forEach((l, i) => ctx.fillText(l, 64 + offsetX, 322 + i * 48));

      const animTxt = easeOutCubic((localMs - 450) / 650);
      ctx.globalAlpha = animTxt;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      const baseTxtY = 336 + lTit.length * 48 + 16;
      const lTxt = quebrarLinhas(ctx, texto, W - 128, 4);
      lTxt.forEach((l, i) => ctx.fillText(l, 64 + offsetX, baseTxtY + i * 34));
      ctx.restore();
    }

    // CENA 3 (5.5s - 8.0s): Preço em destaque
    if (elapsedMs >= 5500 && elapsedMs < 8000) {
      const localMs = elapsedMs - 5500;
      desenharLogoCircular(98, 160, 44, 1, 1);
      ctx.fillStyle = '#fde68a';
      ctx.font = '900 24px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), 160, 160);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 28px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const lTit = quebrarLinhas(ctx, titulo, W - 80, 2);
      lTit.forEach((l, i) => ctx.fillText(l, W / 2, 246 + i * 36));

      const pop = easeOutBack(localMs / 650);
      const pulso = 1 + Math.sin((localMs / 1000) * Math.PI * 3) * 0.035;
      ctx.save();
      ctx.translate(W / 2, 515);
      ctx.scale(pop * pulso, pop * pulso);

      desenharRetanguloArredondado(ctx, -225, -135, 450, 270, 34);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#fbbf24';
      ctx.stroke();

      desenharRetanguloArredondado(ctx, -135, -110, 270, 40, 20);
      ctx.fillStyle = '#be123c';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PREÇO ESPECIAL HOJE', 0, -90);

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 54px system-ui, -apple-system, sans-serif';
      const lPreco = quebrarLinhas(ctx, preco, 400, 2);
      if (lPreco.length <= 1) {
        ctx.fillText(lPreco[0] || preco, 0, 12);
      } else {
        ctx.font = '900 42px system-ui, -apple-system, sans-serif';
        ctx.fillText(lPreco[0], 0, -14);
        ctx.fillText(lPreco[1], 0, 38);
      }

      ctx.fillStyle = '#047857';
      ctx.font = '800 20px system-ui, -apple-system, sans-serif';
      ctx.fillText('Garanta antes que acabe!', 0, 96);
      ctx.restore();
    }

    // CENA 4 (8.0s - 10.0s): Final com Chame no WhatsApp e número
    if (elapsedMs >= 8000) {
      const localMs = elapsedMs - 8000;
      const animFinal = easeOutBack(localMs / 550);

      desenharLogoCircular(W / 2, 225, 80, 1, 1);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), W / 2, 330);

      ctx.fillStyle = '#fde68a';
      ctx.font = '800 26px system-ui, -apple-system, sans-serif';
      ctx.fillText(preco.slice(0, 26), W / 2, 384);

      ctx.save();
      ctx.translate(W / 2, 565);
      ctx.scale(0.85 + 0.15 * animFinal, 0.85 + 0.15 * animFinal);
      desenharRetanguloArredondado(ctx, -230, -110, 460, 220, 30);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#dcfce7';
      ctx.font = '800 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ATENDIMENTO RÁPIDO', 0, -64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px system-ui, -apple-system, sans-serif';
      ctx.fillText('Chame no WhatsApp', 0, -12);

      desenharRetanguloArredondado(ctx, -195, 28, 390, 56, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = '#065f46';
      ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(whatsapp.slice(0, 24), 0, 56);
      ctx.restore();
    }

    // Rodapé fixo + barra de progresso 10s
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Portal Comercial de Indaiatuba', W / 2, 875);

    desenharRetanguloArredondado(ctx, 44, 906, W - 88, 10, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();

    desenharRetanguloArredondado(ctx, 44, 906, Math.max(10, (W - 88) * t), 10, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
  };

  const blobParaDataUrl = (blob: Blob, prefixoEsperado: 'video/' | 'audio/'): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Erro ao ler os bytes gerados pelo navegador.'));
      reader.onload = () => {
        const res = String(reader.result || '');
        if (!res.startsWith(`data:${prefixoEsperado}`)) {
          reject(new Error('Formato de arquivo inválido retornado pelo navegador.'));
          return;
        }
        resolve(res);
      };
      reader.readAsDataURL(blob);
    });

  const verificarQuadroNaoPreto = () => {
    const px = ctx.getImageData(0, 0, LARGURA_VIDEO, ALTURA_VIDEO).data;
    let somaLuma = 0;
    let contagem = 0;
    for (let i = 0; i < px.length; i += 400) {
      somaLuma += px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
      contagem += 1;
    }
    if (contagem === 0 || somaLuma / contagem < 12) {
      throw new Error('O quadro desenhado do vídeo ficou preto. Tente gerar novamente.');
    }
  };

  // Gera poster colorido garantido a partir do quadro t=1.2s
  desenharFrame(1200);
  verificarQuadroNaoPreto();
  const posterUrl = canvas.toDataURL('image/jpeg', 0.8);

  type ResultadoGravacaoBruta = {
    blob: Blob;
    mimeType: string;
    extensao: 'mp4' | 'webm';
    picoAudioLive: number;
    gravadoSomenteCanvas: boolean;
  };

  const gravarComMediaRecorder = async (
    candidato: { mime: string; extensao: 'mp4' | 'webm' },
    ctxReutilizado: AudioContext | null
  ): Promise<ResultadoGravacaoBruta> => {
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      throw new Error('MediaRecorder indisponível');
    }

    // Anexa temporariamente com opacidade mínima para o compositor do Android atualizar cada quadro
    canvas.style.position = 'fixed';
    canvas.style.left = '-9999px';
    canvas.style.top = '0';
    canvas.style.width = '2px';
    canvas.style.height = '2px';
    canvas.style.opacity = '0.01';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '-1';
    document.body.appendChild(canvas);

    const audioCtx = querAudio ? ctxReutilizado || prepararAudioContextRubi() : null;
    if (audioCtx) {
      await retomarAudioContextRubi(audioCtx);
    }

    const controleAudio =
      querAudio && audioCtx
        ? montarAudioParaVideoRubi({
            ctx: audioCtx,
            trilha: trilhaEfetiva,
            vozBuffer,
            duracaoSegundos: 10,
          })
        : null;

    const videoStream = canvas.captureStream(FPS_SAIDA);
    const tracksAudio = controleAudio ? controleAudio.audioStream.getAudioTracks() : [];
    let gravadoSomenteCanvas = !querAudio;
    let controleAtivo = controleAudio;
    let stream = new MediaStream([...videoStream.getVideoTracks(), ...tracksAudio]);
    let candidatoAtivo = candidato;

    if (querAudio && tracksAudio.length === 0) {
      controleAudio?.encerrar();
      controleAtivo = null;
      if (!wavBackupBlob) {
        videoStream.getTracks().forEach((tr) => tr.stop());
        canvas.remove();
        throw new Error('Navegador sem pista de áudio ao vivo.');
      }
      gravadoSomenteCanvas = true;
      stream = new MediaStream([...videoStream.getVideoTracks()]);
      candidatoAtivo = escolherCandidatosMimeRecorder(false)[0] || candidato;
    }

    let recorderAtivo: MediaRecorder;
    try {
      recorderAtivo = candidatoAtivo.mime
        ? new MediaRecorder(stream, {
            mimeType: candidatoAtivo.mime,
            videoBitsPerSecond: 600_000,
            ...(controleAtivo && !gravadoSomenteCanvas ? { audioBitsPerSecond: 96_000 } : {}),
          })
        : new MediaRecorder(stream, {
            videoBitsPerSecond: 600_000,
            ...(controleAtivo && !gravadoSomenteCanvas ? { audioBitsPerSecond: 96_000 } : {}),
          });
    } catch (err) {
      if (querAudio && !gravadoSomenteCanvas && wavBackupBlob) {
        controleAtivo?.encerrar();
        controleAtivo = null;
        gravadoSomenteCanvas = true;
        stream = new MediaStream([...videoStream.getVideoTracks()]);
        const candSemAudio = escolherCandidatosMimeRecorder(false)[0] || {
          mime: '',
          extensao: 'webm' as const,
        };
        candidatoAtivo = candSemAudio;
        try {
          recorderAtivo = candSemAudio.mime
            ? new MediaRecorder(stream, {
                mimeType: candSemAudio.mime,
                videoBitsPerSecond: 600_000,
              })
            : new MediaRecorder(stream, { videoBitsPerSecond: 600_000 });
        } catch (errFallback) {
          stream.getTracks().forEach((tr) => tr.stop());
          canvas.remove();
          throw errFallback instanceof Error ? errFallback : new Error('Erro no gravador');
        }
      } else {
        controleAtivo?.encerrar();
        stream.getTracks().forEach((tr) => tr.stop());
        canvas.remove();
        throw err instanceof Error ? err : new Error('Erro no gravador');
      }
    }

    return new Promise<ResultadoGravacaoBruta>((resolve, reject) => {
      const chunks: BlobPart[] = [];
      let encerrado = false;
      let intervalo = 0;
      let stopFlushTimer = 0;
      let hardTimeout = 0;
      let picoAudioLive = 0;

      const limpar = () => {
        if (intervalo) window.clearInterval(intervalo);
        if (stopFlushTimer) window.clearTimeout(stopFlushTimer);
        if (hardTimeout) window.clearTimeout(hardTimeout);
        controleAtivo?.encerrar();
        stream.getTracks().forEach((tr) => tr.stop());
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      };

      const falhar = (mensagem: string) => {
        if (encerrado) return;
        encerrado = true;
        limpar();
        try {
          if (recorderAtivo.state !== 'inactive') recorderAtivo.stop();
        } catch {
          // ignora
        }
        reject(new Error(mensagem));
      };

      recorderAtivo.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorderAtivo.onerror = () => falhar('Falha no gravador do navegador.');
      recorderAtivo.onstop = () => {
        if (encerrado) return;
        encerrado = true;
        if (controleAtivo) {
          picoAudioLive = Math.max(picoAudioLive, controleAtivo.obterPicoAudio());
        }
        limpar();
        const tipoFinal = recorderAtivo.mimeType || candidatoAtivo.mime || 'video/webm';
        const blob = new Blob(chunks, { type: tipoFinal });
        if (chunks.length === 0 || blob.size < 8_000) {
          reject(new Error('Gravação incompleta no navegador.'));
          return;
        }
        const extReal: 'mp4' | 'webm' =
          tipoFinal.includes('mp4') || candidatoAtivo.extensao === 'mp4' ? 'mp4' : 'webm';
        resolve({
          blob,
          mimeType: tipoFinal,
          extensao: extReal,
          picoAudioLive,
          gravadoSomenteCanvas,
        });
      };

      hardTimeout = window.setTimeout(() => {
        falhar('Tempo limite na gravação ao vivo.');
      }, 22_000);

      try {
        desenharFrame(0);
        if (controleAtivo && !gravadoSomenteCanvas) {
          controleAtivo.iniciar();
        }
        recorderAtivo.start(250);
      } catch (err) {
        falhar(err instanceof Error ? err.message : 'Erro ao iniciar gravação.');
        return;
      }

      params.onEtapa?.(
        querAudio && !gravadoSomenteCanvas
          ? 'Animando e gravando áudio...'
          : 'Animando vídeo 540x960...'
      );

      const inicio = performance.now();
      intervalo = window.setInterval(() => {
        if (encerrado) return;
        const decorrido = performance.now() - inicio;
        desenharFrame(Math.min(DURACAO_MS, decorrido));
        if (controleAtivo && !gravadoSomenteCanvas) {
          picoAudioLive = Math.max(picoAudioLive, controleAtivo.obterPicoAudio());
        }
        params.onProgresso?.(Math.min(72, 14 + Math.round((decorrido / DURACAO_MS) * 58)));
        if (decorrido >= DURACAO_MS) {
          window.clearInterval(intervalo);
          intervalo = 0;
          stopFlushTimer = window.setTimeout(() => {
            try {
              if (recorderAtivo.state !== 'inactive') recorderAtivo.stop();
            } catch {
              falhar('Erro ao finalizar gravação.');
            }
          }, 90);
        }
      }, Math.round(1000 / FPS_SAIDA));
    });
  };

  let gravadoBruto: ResultadoGravacaoBruta | null = null;
  let verifImagemBruta: { valido: boolean; duracao?: number } = { valido: false };

  const candidatos = escolherCandidatosMimeRecorder(querAudio);
  if (typeof MediaRecorder !== 'undefined' && typeof canvas.captureStream === 'function') {
    for (let i = 0; i < Math.min(2, candidatos.length); i += 1) {
      try {
        const gravado = await gravarComMediaRecorder(
          candidatos[i],
          i === 0 ? audioCtxInicial : null
        );
        // Confere se imagem não está preta e se está em 540x960 vertical
        const checkImg = await verificarArquivoVideoCompleto(gravado.blob, {
          precisaAudio: false,
          duracaoMinima: 8.5,
          larguraEsperada: LARGURA_VIDEO,
          alturaEsperada: ALTURA_VIDEO,
        });
        if (!checkImg.valido) {
          continue;
        }
        gravadoBruto = gravado;
        verifImagemBruta = checkImg;
        break;
      } catch {
        // segue para próximo codec ou fallback de quadros leves
      }
    }
  }

  // Requisito 2: Se o navegador já gravou direto em MP4 com imagem visível e áudio real, usa direto sem converter
  if (
    gravadoBruto &&
    gravadoBruto.extensao === 'mp4' &&
    !gravadoBruto.gravadoSomenteCanvas &&
    (!querAudio || gravadoBruto.picoAudioLive > 0.004)
  ) {
    const checkDireto = await verificarArquivoVideoCompleto(gravadoBruto.blob, {
      precisaAudio: querAudio,
      duracaoMinima: 8.5,
      larguraEsperada: LARGURA_VIDEO,
      alturaEsperada: ALTURA_VIDEO,
    });
    if (checkDireto.valido) {
      params.onEtapa?.('Finalizando arquivo MP4...');
      params.onProgresso?.(94);
      const mp4DataUrl = await blobParaDataUrl(gravadoBruto.blob, 'video/');
      if (audioCtxInicial && audioCtxInicial.state !== 'closed') {
        void audioCtxInicial.close().catch(() => undefined);
      }
      params.onProgresso?.(100);
      return {
        id: `vid-rubi-${Date.now()}`,
        comercioNome,
        whatsapp,
        titulo,
        preco,
        texto,
        logoFoto: params.logoFoto || undefined,
        posterUrl: posterUrl || undefined,
        videoUrl: mp4DataUrl,
        mimeType: 'video/mp4',
        extensao: 'mp4',
        duracaoSegundos: Math.round(checkDireto.duracao || 10),
        largura: LARGURA_VIDEO,
        altura: ALTURA_VIDEO,
        trilhaAudio: trilhaEfetiva,
        comVoz: Boolean(vozBuffer),
        imagemConfirmada: true,
        temAudioConfirmado: querAudio,
        ...(avisoVoz ? { avisoVoz } : {}),
        criadoEm: new Date().toISOString(),
      };
    }
  }

  // Prepara envio leve para conversão MP4 (WebM gravado OU 120 quadros leves 540x960 caso MediaRecorder tenha falhado)
  let videoBrutoDataUrl: string | undefined;
  let framesBase64: string[] | undefined;
  const FRAMERATE_QUADROS = 12;

  if (gravadoBruto && verifImagemBruta.valido) {
    params.onEtapa?.('Preparando conversão para MP4...');
    params.onProgresso?.(76);
    videoBrutoDataUrl = await blobParaDataUrl(gravadoBruto.blob, 'video/');
  } else {
    params.onEtapa?.('Animando vídeo 540x960...');
    params.onProgresso?.(45);
    const TOTAL_FRAMES = 120;
    const listaFrames: string[] = [];
    for (let i = 0; i < TOTAL_FRAMES; i += 1) {
      desenharFrame((i / TOTAL_FRAMES) * DURACAO_MS);
      if (i === 15 || i === 55 || i === 100) {
        verificarQuadroNaoPreto();
      }
      const frameUrl = canvas.toDataURL('image/jpeg', 0.72);
      listaFrames.push(frameUrl.slice(frameUrl.indexOf(',') + 1));
      if (i % 15 === 14) {
        params.onProgresso?.(45 + Math.round(((i + 1) / TOTAL_FRAMES) * 30));
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
    }
    framesBase64 = listaFrames;
  }

  params.onEtapa?.(querAudio ? 'Gravando áudio e finalizando arquivo...' : 'Finalizando arquivo MP4...');
  params.onProgresso?.(82);

  // Só precisa enviar WAV se gravamos sem áudio no browser, em frames leves, ou para garantir áudio limpo na conversão MP4
  const precisaWav =
    querAudio &&
    (Boolean(framesBase64) ||
      !gravadoBruto ||
      gravadoBruto.gravadoSomenteCanvas ||
      gravadoBruto.picoAudioLive <= 0.004 ||
      Boolean(wavBackupBlob));
  const audioWavDataUrl =
    precisaWav && wavBackupBlob ? await blobParaDataUrl(wavBackupBlob, 'audio/') : undefined;

  const controllerMux = new AbortController();
  const timerMux = window.setTimeout(() => controllerMux.abort(), 90_000);
  try {
    const headersMux: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (params.tokenUsuario) {
      headersMux.Authorization = `Bearer ${params.tokenUsuario}`;
    }

    const respMux = await fetch('/api/planos/finalizar-video-rubi', {
      method: 'POST',
      credentials: 'include',
      headers: headersMux,
      signal: controllerMux.signal,
      body: JSON.stringify({
        comercioNome,
        ...(framesBase64
          ? { framesBase64, framerate: FRAMERATE_QUADROS }
          : { videoDataUrl: videoBrutoDataUrl }),
        audioWavDataUrl,
        precisaAudio: querAudio,
        duracaoSegundos: 10,
        largura: LARGURA_VIDEO,
        altura: ALTURA_VIDEO,
        framerateSaida: FPS_SAIDA,
      }),
    });
    const payloadMux = (await respMux.json().catch(() => ({}))) as {
      ok?: boolean;
      erro?: string;
      videoUrl?: string;
      mimeType?: string;
      extensao?: 'mp4' | 'webm';
      largura?: number;
      altura?: number;
      duracaoSegundos?: number;
      imagemConfirmada?: boolean;
      temAudioConfirmado?: boolean;
      downloadUrl?: string;
      streamUrl?: string;
      nomeArquivoDownload?: string;
    };

    if (!respMux.ok || !payloadMux.videoUrl || !payloadMux.imagemConfirmada) {
      throw new Error(
        payloadMux.erro ||
          'Não foi possível converter o vídeo para MP4 vertical 540x960 com áudio.'
      );
    }

    params.onEtapa?.('Conferindo imagem, duração e som...');
    params.onProgresso?.(95);
    const blobMp4 = dataUrlParaBlob(payloadMux.videoUrl, payloadMux.mimeType || 'video/mp4');
    const verifCompleta = await verificarArquivoVideoCompleto(blobMp4, {
      precisaAudio: querAudio,
      duracaoMinima: 8.5,
      larguraEsperada: LARGURA_VIDEO,
      alturaEsperada: ALTURA_VIDEO,
    });

    if (!verifCompleta.valido || (querAudio && !payloadMux.temAudioConfirmado)) {
      throw new Error(
        verifCompleta.motivo ||
          'O arquivo MP4 gerado não passou na conferência de imagem, duração ou áudio.'
      );
    }

    params.onProgresso?.(100);
    return {
      id: `vid-rubi-${Date.now()}`,
      comercioNome,
      whatsapp,
      titulo,
      preco,
      texto,
      logoFoto: params.logoFoto || undefined,
      posterUrl: posterUrl || undefined,
      videoUrl: payloadMux.videoUrl,
      mimeType: 'video/mp4',
      extensao: 'mp4',
      duracaoSegundos: Math.round(payloadMux.duracaoSegundos || verifCompleta.duracao || 10),
      largura: LARGURA_VIDEO,
      altura: ALTURA_VIDEO,
      trilhaAudio: trilhaEfetiva,
      comVoz: Boolean(vozBuffer),
      imagemConfirmada: true,
      temAudioConfirmado: querAudio,
      ...(payloadMux.downloadUrl ? { downloadUrl: payloadMux.downloadUrl } : {}),
      ...(payloadMux.streamUrl ? { streamUrl: payloadMux.streamUrl } : {}),
      ...(payloadMux.nomeArquivoDownload
        ? { nomeArquivoDownload: payloadMux.nomeArquivoDownload }
        : {}),
      ...(avisoVoz ? { avisoVoz } : {}),
      criadoEm: new Date().toISOString(),
    };
  } catch (errMux) {
    // Requisito 5: Se ainda assim não conseguir MP4, entregar o vídeo gravado com som e avisar na tela
    if (gravadoBruto && verifImagemBruta.valido && videoBrutoDataUrl) {
      let audioGravadoOk = !querAudio;
      if (querAudio && !gravadoBruto.gravadoSomenteCanvas && gravadoBruto.picoAudioLive > 0.004) {
        const verifAudioGravado = await verificarArquivoVideoTemAudio(gravadoBruto.blob);
        audioGravadoOk = verifAudioGravado.temAudio;
      }
      if (audioGravadoOk) {
        params.onProgresso?.(100);
        return {
          id: `vid-rubi-${Date.now()}`,
          comercioNome,
          whatsapp,
          titulo,
          preco,
          texto,
          logoFoto: params.logoFoto || undefined,
          posterUrl: posterUrl || undefined,
          videoUrl: videoBrutoDataUrl,
          mimeType: gravadoBruto.mimeType || 'video/webm',
          extensao: gravadoBruto.extensao,
          duracaoSegundos: Math.round(verifImagemBruta.duracao || 10),
          largura: LARGURA_VIDEO,
          altura: ALTURA_VIDEO,
          trilhaAudio: trilhaEfetiva,
          comVoz: Boolean(vozBuffer),
          imagemConfirmada: true,
          temAudioConfirmado: querAudio,
          ...(avisoVoz ? { avisoVoz } : {}),
          avisoFormato: `Não foi possível finalizar a conversão para MP4 neste momento, mas seu vídeo com imagem e som foi gerado em ${gravadoBruto.extensao.toUpperCase()} e já está pronto para prévia e download.`,
          criadoEm: new Date().toISOString(),
        };
      }
    }

    throw new Error(
      errMux instanceof Error && errMux.name === 'AbortError'
        ? 'Tempo limite de 90 segundos excedido ao finalizar o vídeo. Tente novamente com conexão mais estável.'
        : errMux instanceof Error
        ? errMux.message
        : 'Não foi possível gerar o vídeo vertical com som.'
    );
  } finally {
    window.clearTimeout(timerMux);
    if (audioCtxInicial && audioCtxInicial.state !== 'closed') {
      void audioCtxInicial.close().catch(() => undefined);
    }
  }
}

export function montarNomeArquivoVideoRubi(video: {
  comercioNome?: string;
  extensao?: 'mp4' | 'webm';
  mimeType?: string;
  nomeArquivoDownload?: string;
}): string {
  const ext =
    video.extensao || (video.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
  const slug = (video.comercioNome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${slug || 'comercio'}-video-rubi.${ext}`;
}

export function videoDataUrlParaFile(video: VideoRubiGerado): File | null {
  try {
    const ext =
      video.extensao || (video.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
    const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
    const blob = dataUrlParaBlob(video.videoUrl, mimeLimpo);
    const blobLimpo = new Blob([blob], { type: mimeLimpo });
    const nomeArquivo = montarNomeArquivoVideoRubi(video);
    return new File([blobLimpo], nomeArquivo, {
      type: mimeLimpo,
    });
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
      nomeArquivo,
      downloadUrl: video.downloadUrl,
      streamUrl: video.streamUrl,
    };
  }
  if (!video.videoUrl?.startsWith('data:video/')) {
    return {
      nomeArquivo,
      downloadUrl: video.videoUrl || undefined,
      streamUrl: video.videoUrl || undefined,
    };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15_000);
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
        signal: controller.signal,
        headers,
        body: JSON.stringify({
          videoUrl: video.videoUrl,
          comercioNome: video.comercioNome,
          extensao: video.extensao || 'mp4',
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        nomeArquivo?: string;
        downloadUrl?: string;
        streamUrl?: string;
      };
      if (resp.ok && payload.downloadUrl) {
        return {
          nomeArquivo: payload.nomeArquivo || nomeArquivo,
          downloadUrl: payload.downloadUrl,
          streamUrl: payload.streamUrl || payload.downloadUrl,
        };
      }
    } finally {
      window.clearTimeout(timer);
    }
  } catch {
    // segue com fallback Blob local
  }
  return { nomeArquivo };
}

export interface ResultadoDownloadVideoRubi {
  ok: boolean;
  nomeArquivo: string;
  metodo: 'http' | 'blob' | 'share' | 'nova_aba';
  downloadUrl?: string;
  streamUrl?: string;
  mensagem: string;
}

export async function baixarVideoRubi(
  video: VideoRubiGerado,
  tokenUsuario?: string
): Promise<ResultadoDownloadVideoRubi> {
  if (!video?.videoUrl) {
    throw new Error('Nenhum vídeo disponível para baixar.');
  }
  const nomeArquivo = montarNomeArquivoVideoRubi(video);

  const tentarDispararDownloadLink = (href: string): boolean => {
    if (!href || typeof document === 'undefined') return false;
    const link = document.createElement('a');
    if (!('download' in link) && !href.includes('download=1')) {
      return false;
    }
    link.href = href;
    link.download = nomeArquivo;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  };

  // Se o link HTTP já está pronto, dispara sincronamente no mesmo tick do toque do usuário
  if (video.downloadUrl && tentarDispararDownloadLink(video.downloadUrl)) {
    return {
      ok: true,
      nomeArquivo,
      metodo: 'http',
      downloadUrl: video.downloadUrl,
      streamUrl: video.streamUrl || video.downloadUrl,
      mensagem: 'Vídeo baixado, abra na galeria',
    };
  }

  const links = await prepararLinksDownloadVideoRubi(video, tokenUsuario);
  const urlHttpDownload = links.downloadUrl;
  const urlHttpStream = links.streamUrl;

  let blobUrlTemporaria = '';
  const obterBlobUrl = (): string => {
    if (blobUrlTemporaria) return blobUrlTemporaria;
    if (video.videoUrl.startsWith('data:') && typeof URL !== 'undefined') {
      const ext =
        video.extensao || (video.mimeType?.toLowerCase().includes('webm') ? 'webm' : 'mp4');
      const mimeLimpo = ext === 'webm' ? 'video/webm' : 'video/mp4';
      const blob = dataUrlParaBlob(video.videoUrl, mimeLimpo);
      blobUrlTemporaria = URL.createObjectURL(blob);
      window.setTimeout(() => {
        if (blobUrlTemporaria) URL.revokeObjectURL(blobUrlTemporaria);
      }, 25_000);
      return blobUrlTemporaria;
    }
    return video.videoUrl;
  };

  // 1) Prioriza URL HTTP real (/api/planos/video-rubi/...?download=1) para Android DownloadManager salvar em Downloads
  if (urlHttpDownload) {
    try {
      if (tentarDispararDownloadLink(urlHttpDownload)) {
        return {
          ok: true,
          nomeArquivo,
          metodo: 'http',
          downloadUrl: urlHttpDownload,
          streamUrl: urlHttpStream,
          mensagem: 'Vídeo baixado, abra na galeria',
        };
      }
    } catch {
      // tenta fallbacks abaixo
    }
  }

  // 2) Fallback Blob local
  try {
    const hrefBlob = obterBlobUrl();
    if (tentarDispararDownloadLink(hrefBlob)) {
      return {
        ok: true,
        nomeArquivo,
        metodo: 'blob',
        downloadUrl: urlHttpDownload,
        streamUrl: urlHttpStream || hrefBlob,
        mensagem: 'Vídeo baixado, abra na galeria',
      };
    }
  } catch {
    // tenta share ou nova aba
  }

  // 3) Fallback Compartilhar arquivo do celular (anexado)
  const arquivo = videoDataUrlParaFile(video);
  if (
    arquivo &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    (!navigator.canShare || navigator.canShare({ files: [arquivo] }))
  ) {
    try {
      await navigator.share({
        title: video.titulo || 'Vídeo Rubi',
        files: [arquivo],
      });
      return {
        ok: true,
        nomeArquivo,
        metodo: 'share',
        downloadUrl: urlHttpDownload,
        streamUrl: urlHttpStream,
        mensagem: 'Vídeo baixado, abra na galeria',
      };
    } catch {
      // segue para nova aba
    }
  }

  // 4) Fallback abrir em nova aba para salvar manualmente no player
  const urlAbrir = urlHttpStream || obterBlobUrl();
  if (urlAbrir && typeof document !== 'undefined') {
    const aba = document.createElement('a');
    aba.href = urlAbrir;
    aba.target = '_blank';
    aba.rel = 'noopener noreferrer';
    aba.style.display = 'none';
    document.body.appendChild(aba);
    aba.click();
    document.body.removeChild(aba);
    return {
      ok: true,
      nomeArquivo,
      metodo: 'nova_aba',
      downloadUrl: urlHttpDownload,
      streamUrl: urlAbrir,
      mensagem: 'Vídeo aberto em nova aba para salvar na pasta Downloads.',
    };
  }

  throw new Error(
    'O navegador bloqueou o download direto do vídeo. Use "Abrir vídeo em nova aba" para salvar na galeria.'
  );
}

export interface ResultadoShareVideoRubi {
  enviadoComArquivo: boolean;
  cancelado?: boolean;
  nomeArquivo: string;
  streamUrl?: string;
  downloadUrl?: string;
  mensagem: string;
}

export async function compartilharArquivoVideoRubi(
  video: VideoRubiGerado,
  tokenUsuario?: string
): Promise<ResultadoShareVideoRubi> {
  const nomeArquivo = montarNomeArquivoVideoRubi(video);
  const msg = [
    `🎬 *${video.comercioNome}*`,
    `🔥 *${video.titulo}*`,
    video.preco ? `💰 *${video.preco}*` : '',
    video.texto || '',
    video.whatsapp ? `📲 Chame no WhatsApp: ${video.whatsapp}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const arquivo = videoDataUrlParaFile(video);
  if (arquivo && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const podeArquivo =
      typeof navigator.canShare !== 'function' || navigator.canShare({ files: [arquivo] });
    if (podeArquivo) {
      try {
        await navigator.share({
          title: video.titulo || video.comercioNome,
          text: msg,
          files: [arquivo],
        });
        return {
          enviadoComArquivo: true,
          nomeArquivo,
          mensagem: 'Arquivo de vídeo compartilhado com sucesso!',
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
        // Alguns aparelhos Android rejeitam texto + arquivo juntos; tenta enviar somente o arquivo
        try {
          await navigator.share({
            files: [arquivo],
          });
          return {
            enviadoComArquivo: true,
            nomeArquivo,
            mensagem: 'Arquivo de vídeo compartilhado com sucesso!',
          };
        } catch (err2) {
          if (err2 instanceof DOMException && err2.name === 'AbortError') {
            return {
              enviadoComArquivo: false,
              cancelado: true,
              nomeArquivo,
              mensagem: 'Compartilhamento cancelado.',
            };
          }
        }
      }
    }
  }

  // Sem suporte a navigator.share({ files }) neste navegador/janela: baixa o arquivo para o usuário anexar no WhatsApp
  const resDownload = await baixarVideoRubi(video, tokenUsuario);
  return {
    enviadoComArquivo: false,
    nomeArquivo: resDownload.nomeArquivo,
    streamUrl: resDownload.streamUrl,
    downloadUrl: resDownload.downloadUrl,
    mensagem: `Este navegador não permite anexar o vídeo direto no WhatsApp por aqui. Baixamos o arquivo (${resDownload.nomeArquivo}) — anexe-o no WhatsApp ou toque em "Abrir em nova aba" para compartilhar.`,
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
  ctx.fillText('Portal Comercial de Indaiatuba · Catálogo Digital Plano Rubi', W / 2, H - 55);

  return canvas.toDataURL('image/jpeg', 0.9);
}
