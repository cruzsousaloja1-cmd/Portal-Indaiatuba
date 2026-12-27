import type { TipoVideoPortal, TrilhaVideoRubi, VozVideoPortal } from '../types';

export const TIPOS_VIDEO_PORTAL: Array<{
  id: TipoVideoPortal;
  rotulo: string;
  descricao: string;
}> = [
  { id: 'animado', rotulo: 'Animado', descricao: 'Cores vibrantes e movimento' },
  { id: 'promocao', rotulo: 'Promoção', descricao: 'Destaque vermelho e oferta' },
  { id: 'institucional', rotulo: 'Institucional', descricao: 'Sóbrio e profissional' },
  { id: 'produto', rotulo: 'Produto', descricao: 'Foco na foto e detalhes' },
];

export const VOZES_VIDEO_PORTAL: Array<{
  id: VozVideoPortal;
  rotulo: string;
  descricao: string;
}> = [
  { id: 'Kore', rotulo: 'Feminina Clara', descricao: 'Locução firme e natural' },
  { id: 'Aoede', rotulo: 'Feminina Suave', descricao: 'Tom acolhedor e elegante' },
  { id: 'Puck', rotulo: 'Masculina Dinâmica', descricao: 'Ritmo animado para oferta' },
  { id: 'Charon', rotulo: 'Masculina Grave', descricao: 'Voz forte e institucional' },
  { id: 'sem_voz', rotulo: 'Sem voz', descricao: 'Apenas música de fundo' },
];

export function rotuloTipoVideoPortal(tipo?: TipoVideoPortal): string {
  const encontrado = TIPOS_VIDEO_PORTAL.find((t) => t.id === tipo);
  return encontrado ? encontrado.rotulo : 'Animado';
}

export function rotuloVozVideoPortal(voz?: VozVideoPortal): string {
  const encontrada = VOZES_VIDEO_PORTAL.find((v) => v.id === voz);
  return encontrada ? encontrada.rotulo : 'Feminina Clara';
}

export const TRILHAS_VIDEO_RUBI: Array<{
  id: TrilhaVideoRubi;
  rotulo: string;
  descricao: string;
}> = [
  {
    id: 'animada',
    rotulo: 'Animada',
    descricao: 'Batida pop leve e alegre (padrão)',
  },
  {
    id: 'calma',
    rotulo: 'Calma',
    descricao: 'Acordes suaves e elegantes',
  },
  {
    id: 'loja_promocao',
    rotulo: 'Loja/Promoção',
    descricao: 'Ritmo de oferta e chamada comercial',
  },
  {
    id: 'sem_audio',
    rotulo: 'Sem áudio',
    descricao: 'Somente imagem animada sem som',
  },
];

export function rotuloTrilhaVideoRubi(trilha?: TrilhaVideoRubi): string {
  const encontrada = TRILHAS_VIDEO_RUBI.find((t) => t.id === trilha);
  return encontrada ? encontrada.rotulo : 'Animada';
}

export function prepararAudioContextRubi(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // segue
      });
    }
    return ctx;
  } catch {
    return null;
  }
}

export async function buscarVozRubiBuffer(params: {
  ctx: BaseAudioContext;
  titulo: string;
  comercioNome: string;
  tokenUsuario?: string;
}): Promise<AudioBuffer> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 11_000);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (params.tokenUsuario) {
      headers.Authorization = `Bearer ${params.tokenUsuario}`;
    }
    const resp = await fetch('/api/planos/gerar-voz-rubi', {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
      headers,
      body: JSON.stringify({
        titulo: params.titulo,
        comercioNome: params.comercioNome,
      }),
    });
    const payload = (await resp.json().catch(() => ({}))) as {
      audioBase64?: string;
      mimeType?: string;
      erro?: string;
    };
    if (!resp.ok || !payload.audioBase64) {
      throw new Error(
        payload.erro || 'Não foi possível gerar a narração em voz em português.'
      );
    }

    const bin = atob(payload.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const audioBuf = await params.ctx.decodeAudioData(bytes.buffer.slice(0));
    return audioBuf;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Tempo limite ao gerar a voz em português. Tente novamente ou desmarque "Ler texto com voz".');
    }
    throw err instanceof Error
      ? err
      : new Error('Falha ao processar a voz em português para o vídeo.');
  } finally {
    window.clearTimeout(timeout);
  }
}

function criarBufferRuido(ctx: BaseAudioContext, duracaoS: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * duracaoS));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function tocarNota(
  ctx: BaseAudioContext,
  destino: AudioNode,
  opcoes: {
    freq: number;
    inicio: number;
    duracao: number;
    tipo?: OscillatorType;
    ganho: number;
    ataque?: number;
    freqFim?: number;
  }
) {
  const {
    freq,
    inicio,
    duracao,
    tipo = 'triangle',
    ganho,
    ataque = 0.015,
    freqFim,
  } = opcoes;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);
  if (freqFim && freqFim > 0) {
    osc.frequency.exponentialRampToValueAtTime(freqFim, inicio + duracao);
  }

  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.linearRampToValueAtTime(Math.max(0.001, ganho), inicio + ataque);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + Math.max(ataque + 0.02, duracao));

  osc.connect(env);
  env.connect(destino);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.03);
}

function tocarKick(ctx: BaseAudioContext, destino: AudioNode, inicio: number, ganho = 0.36) {
  tocarNota(ctx, destino, {
    freq: 125,
    freqFim: 42,
    inicio,
    duracao: 0.16,
    tipo: 'sine',
    ganho,
    ataque: 0.005,
  });
}

function tocarHiHat(
  ctx: BaseAudioContext,
  destino: AudioNode,
  ruidoBuf: AudioBuffer,
  inicio: number,
  ganho = 0.075,
  duracao = 0.045
) {
  const src = ctx.createBufferSource();
  src.buffer = ruidoBuf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'highpass';
  filtro.frequency.setValueAtTime(6200, inicio);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.linearRampToValueAtTime(ganho, inicio + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  src.connect(filtro);
  filtro.connect(env);
  env.connect(destino);
  src.start(inicio);
  src.stop(inicio + duracao + 0.02);
}

function tocarClapSuave(
  ctx: BaseAudioContext,
  destino: AudioNode,
  ruidoBuf: AudioBuffer,
  inicio: number,
  ganho = 0.11
) {
  const src = ctx.createBufferSource();
  src.buffer = ruidoBuf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(1650, inicio);
  filtro.Q.setValueAtTime(1.1, inicio);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.linearRampToValueAtTime(ganho, inicio + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.11);

  src.connect(filtro);
  filtro.connect(env);
  env.connect(destino);
  src.start(inicio);
  src.stop(inicio + 0.13);
}

function tocarWhoosh(
  ctx: BaseAudioContext,
  destino: AudioNode,
  ruidoBuf: AudioBuffer,
  inicio: number,
  duracao = 0.28,
  ganho = 0.14
) {
  const src = ctx.createBufferSource();
  src.buffer = ruidoBuf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(380, inicio);
  filtro.frequency.exponentialRampToValueAtTime(2400, inicio + duracao);
  filtro.Q.setValueAtTime(1.6, inicio);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.linearRampToValueAtTime(ganho, inicio + duracao * 0.45);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  src.connect(filtro);
  filtro.connect(env);
  env.connect(destino);
  src.start(inicio);
  src.stop(inicio + duracao + 0.03);
}

function agendarTrilhaAnimada(
  ctx: BaseAudioContext,
  destino: AudioNode,
  ruidoBuf: AudioBuffer,
  base: number,
  duracaoS: number
) {
  // Progressão alegre C - G - Am - F (120 BPM => 0.25s por colcheia)
  const acordes = [
    { baixo: 130.81, notas: [261.63, 329.63, 392.0], arp: [523.25, 659.25, 783.99, 659.25] },
    { baixo: 98.0, notas: [246.94, 293.66, 392.0], arp: [587.33, 783.99, 987.77, 783.99] },
    { baixo: 110.0, notas: [220.0, 261.63, 329.63], arp: [523.25, 659.25, 880.0, 659.25] },
    { baixo: 87.31, notas: [220.0, 261.63, 349.23], arp: [523.25, 698.46, 880.0, 783.99] },
  ];

  const step = 0.25;
  const totalSteps = Math.floor(duracaoS / step);
  for (let i = 0; i < totalSteps; i += 1) {
    const t = base + i * step;
    const bloco = Math.floor(i / 10) % acordes.length;
    const ac = acordes[bloco];

    // Batida (kick nos tempos pares, clap nos tempos 2 e 4)
    if (i % 2 === 0) {
      tocarKick(ctx, destino, t, 0.32);
    } else {
      tocarHiHat(ctx, destino, ruidoBuf, t, 0.065);
    }
    if (i % 4 === 2) {
      tocarClapSuave(ctx, destino, ruidoBuf, t, 0.09);
    }

    // Baixo pulsante
    if (i % 2 === 0 || i % 4 === 3) {
      tocarNota(ctx, destino, {
        freq: ac.baixo,
        inicio: t,
        duracao: 0.22,
        tipo: 'triangle',
        ganho: 0.22,
        ataque: 0.01,
      });
    }

    // Acorde staccato leve a cada compasso/meio-compasso
    if (i % 4 === 0 || i % 4 === 3) {
      ac.notas.forEach((f) => {
        tocarNota(ctx, destino, {
          freq: f,
          inicio: t,
          duracao: 0.21,
          tipo: 'triangle',
          ganho: 0.085,
          ataque: 0.012,
        });
      });
    }

    // Melodia marimba animada
    const notaArp = ac.arp[i % ac.arp.length];
    tocarNota(ctx, destino, {
      freq: notaArp,
      inicio: t,
      duracao: 0.22,
      tipo: 'sine',
      ganho: 0.14,
      ataque: 0.008,
    });
  }
}

function agendarTrilhaCalma(
  ctx: BaseAudioContext,
  destino: AudioNode,
  base: number,
  duracaoS: number
) {
  // Lounge suave 80 BPM: pads quentes Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  const acordes = [
    { baixo: 87.31, notas: [261.63, 329.63, 349.23, 440.0], bell: [523.25, 659.25, 880.0, 659.25] },
    { baixo: 82.41, notas: [246.94, 293.66, 329.63, 392.0], bell: [493.88, 587.33, 783.99, 587.33] },
    { baixo: 73.42, notas: [220.0, 261.63, 293.66, 349.23], bell: [440.0, 523.25, 698.46, 523.25] },
    { baixo: 65.41, notas: [196.0, 246.94, 261.63, 329.63], bell: [523.25, 659.25, 783.99, 1046.5] },
  ];

  const blocoDur = 2.5;
  acordes.forEach((ac, idx) => {
    const tBloco = base + idx * blocoDur;
    if (tBloco >= base + duracaoS) return;

    // Baixo quente contínuo
    tocarNota(ctx, destino, {
      freq: ac.baixo,
      inicio: tBloco,
      duracao: 2.35,
      tipo: 'sine',
      ganho: 0.2,
      ataque: 0.18,
    });

    // Pad suave
    ac.notas.forEach((f) => {
      tocarNota(ctx, destino, {
        freq: f,
        inicio: tBloco,
        duracao: 2.35,
        tipo: 'sine',
        ganho: 0.08,
        ataque: 0.28,
      });
    });

    // Dedilhado piano elétrico suave
    ac.bell.forEach((f, stepIdx) => {
      const tBell = tBloco + stepIdx * 0.58;
      if (tBell < base + duracaoS - 0.1) {
        tocarNota(ctx, destino, {
          freq: f,
          inicio: tBell,
          duracao: 0.85,
          tipo: 'sine',
          ganho: 0.12,
          ataque: 0.02,
        });
      }
    });
  });
}

function agendarTrilhaLojaPromocao(
  ctx: BaseAudioContext,
  destino: AudioNode,
  ruidoBuf: AudioBuffer,
  base: number,
  duracaoS: number
) {
  // Energia de oferta/varejo ~128 BPM: G - D - Em - C (0.234s por colcheia)
  const acordes = [
    { baixo: 98.0, notas: [392.0, 493.88, 587.33], lead: [783.99, 987.77, 1174.66, 987.77] },
    { baixo: 146.83, notas: [293.66, 369.99, 440.0], lead: [739.99, 880.0, 1174.66, 880.0] },
    { baixo: 164.81, notas: [329.63, 392.0, 493.88], lead: [783.99, 987.77, 1318.51, 987.77] },
    { baixo: 130.81, notas: [261.63, 329.63, 392.0], lead: [783.99, 1046.5, 1318.51, 1046.5] },
  ];

  const step = 0.235;
  const totalSteps = Math.floor(duracaoS / step);
  for (let i = 0; i < totalSteps; i += 1) {
    const t = base + i * step;
    const bloco = Math.floor(i / 10) % acordes.length;
    const ac = acordes[bloco];

    if (i % 2 === 0) {
      tocarKick(ctx, destino, t, 0.35);
    }
    tocarHiHat(ctx, destino, ruidoBuf, t, i % 2 === 1 ? 0.08 : 0.04, 0.04);
    if (i % 4 === 2) {
      tocarClapSuave(ctx, destino, ruidoBuf, t, 0.12);
    }

    // Baixo oitavado marcante
    tocarNota(ctx, destino, {
      freq: i % 2 === 0 ? ac.baixo : ac.baixo * 2,
      inicio: t,
      duracao: 0.19,
      tipo: 'sawtooth',
      ganho: 0.075,
      ataque: 0.006,
    });

    // Ataques de acorde estilo chamada de oferta
    if (i % 4 === 0 || i % 4 === 2 || i % 8 === 7) {
      ac.notas.forEach((f) => {
        tocarNota(ctx, destino, {
          freq: f,
          inicio: t,
          duracao: 0.18,
          tipo: 'triangle',
          ganho: 0.095,
          ataque: 0.008,
        });
      });
    }

    // Brilho melódico agudo
    tocarNota(ctx, destino, {
      freq: ac.lead[i % ac.lead.length],
      inicio: t,
      duracao: 0.19,
      tipo: 'triangle',
      ganho: 0.115,
      ataque: 0.006,
    });
  }
}

function agendarEfeitosSonorosRubi(
  ctx: BaseAudioContext,
  sfxDestino: AudioNode,
  ruidoBuf: AudioBuffer,
  base: number
) {
  // 1) Entrada da logo (0.05s): whoosh suave + acorde brilhante C6 -> G6
  tocarWhoosh(ctx, sfxDestino, ruidoBuf, base + 0.04, 0.28, 0.16);
  tocarNota(ctx, sfxDestino, {
    freq: 1046.5, // C6
    inicio: base + 0.14,
    duracao: 0.28,
    tipo: 'sine',
    ganho: 0.26,
    ataque: 0.01,
  });
  tocarNota(ctx, sfxDestino, {
    freq: 1567.98, // G6
    inicio: base + 0.25,
    duracao: 0.42,
    tipo: 'sine',
    ganho: 0.28,
    ataque: 0.01,
  });

  // 2) Preço em destaque (5.50s - Cena 3): pop + brilho de oferta (E6 + B6 + E7)
  tocarNota(ctx, sfxDestino, {
    freq: 360,
    freqFim: 920,
    inicio: base + 5.48,
    duracao: 0.11,
    tipo: 'sine',
    ganho: 0.25,
    ataque: 0.005,
  });
  tocarNota(ctx, sfxDestino, {
    freq: 1318.51, // E6
    inicio: base + 5.53,
    duracao: 0.35,
    tipo: 'sine',
    ganho: 0.28,
    ataque: 0.006,
  });
  tocarNota(ctx, sfxDestino, {
    freq: 1975.53, // B6
    inicio: base + 5.61,
    duracao: 0.42,
    tipo: 'sine',
    ganho: 0.24,
    ataque: 0.006,
  });
  tocarNota(ctx, sfxDestino, {
    freq: 2637.02, // E7
    inicio: base + 5.68,
    duracao: 0.48,
    tipo: 'sine',
    ganho: 0.18,
    ataque: 0.006,
  });

  // 3) Final com WhatsApp (8.00s - Cena 4): whoosh + toque duplo amigável (G5 -> C6)
  tocarWhoosh(ctx, sfxDestino, ruidoBuf, base + 7.95, 0.22, 0.14);
  tocarNota(ctx, sfxDestino, {
    freq: 783.99, // G5
    inicio: base + 8.03,
    duracao: 0.22,
    tipo: 'triangle',
    ganho: 0.28,
    ataque: 0.008,
  });
  tocarNota(ctx, sfxDestino, {
    freq: 1046.5, // C6
    inicio: base + 8.17,
    duracao: 0.45,
    tipo: 'sine',
    ganho: 0.32,
    ataque: 0.008,
  });
}

export async function retomarAudioContextRubi(ctx: AudioContext | null): Promise<boolean> {
  if (!ctx) return false;
  if (ctx.state === 'running') return true;
  try {
    await Promise.race([
      ctx.resume(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 600)),
    ]);
  } catch {
    // segue
  }
  return (ctx.state as AudioContextState) === 'running';
}

function agendarGrafoAudioRubi(params: {
  ctx: BaseAudioContext;
  destinoFinal: AudioNode;
  trilha: TrilhaVideoRubi;
  vozBuffer?: AudioBuffer | null;
  duracaoSegundos: number;
  base: number;
}): { vozSource: AudioBufferSourceNode | null } {
  const { ctx, destinoFinal, trilha, vozBuffer = null, duracaoSegundos, base } = params;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, base);
  compressor.knee.setValueAtTime(18, base);
  compressor.ratio.setValueAtTime(4, base);
  compressor.attack.setValueAtTime(0.005, base);
  compressor.release.setValueAtTime(0.18, base);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.95, base);

  compressor.connect(masterGain);
  masterGain.connect(destinoFinal);

  const musicGain = ctx.createGain();
  musicGain.connect(compressor);

  const sfxGain = ctx.createGain();
  sfxGain.gain.setValueAtTime(0.85, base);
  sfxGain.connect(compressor);

  const voiceGain = ctx.createGain();
  voiceGain.gain.setValueAtTime(1.18, base);
  voiceGain.connect(compressor);

  const ruidoBuf = criarBufferRuido(ctx, 0.35);
  const nivelBaseMusica = trilha === 'calma' ? 0.42 : 0.36;
  const nivelMusicaAbaixoVoz = 0.11;

  musicGain.gain.setValueAtTime(0.001, base);
  musicGain.gain.linearRampToValueAtTime(nivelBaseMusica, base + 0.18);

  let vozSource: AudioBufferSourceNode | null = null;
  if (vozBuffer) {
    const inicioVoz = base + 0.45;
    const maxJanelaVoz = duracaoSegundos - 0.85;
    const durOriginal = Math.max(0.5, vozBuffer.duration);
    const rate = durOriginal > maxJanelaVoz ? Math.min(1.22, durOriginal / maxJanelaVoz) : 1;
    const durEfetiva = durOriginal / rate;
    const fimVoz = Math.min(base + duracaoSegundos - 0.25, inicioVoz + durEfetiva);

    musicGain.gain.setValueAtTime(nivelBaseMusica, Math.max(base, inicioVoz - 0.12));
    musicGain.gain.linearRampToValueAtTime(nivelMusicaAbaixoVoz, inicioVoz + 0.08);
    if (fimVoz < base + duracaoSegundos - 1.6) {
      musicGain.gain.setValueAtTime(nivelMusicaAbaixoVoz, fimVoz);
      musicGain.gain.linearRampToValueAtTime(nivelBaseMusica * 0.85, fimVoz + 0.35);
    }

    vozSource = ctx.createBufferSource();
    vozSource.buffer = vozBuffer;
    vozSource.playbackRate.setValueAtTime(rate, inicioVoz);
    vozSource.connect(voiceGain);
    vozSource.start(inicioVoz);
    vozSource.stop(base + duracaoSegundos - 0.04);
  }

  // Fade-out suave no final dos 10 segundos (8.4s -> 9.95s)
  const fadeStart = base + Math.max(0, duracaoSegundos - 1.6);
  const fadeEnd = base + duracaoSegundos - 0.03;
  musicGain.gain.setValueAtTime(vozBuffer ? nivelMusicaAbaixoVoz : nivelBaseMusica, fadeStart);
  musicGain.gain.exponentialRampToValueAtTime(0.0001, fadeEnd);

  masterGain.gain.setValueAtTime(0.95, base + duracaoSegundos - 0.45);
  masterGain.gain.linearRampToValueAtTime(0.0001, fadeEnd);

  if (trilha === 'animada') {
    agendarTrilhaAnimada(ctx, musicGain, ruidoBuf, base, duracaoSegundos);
  } else if (trilha === 'calma') {
    agendarTrilhaCalma(ctx, musicGain, base, duracaoSegundos);
  } else if (trilha === 'loja_promocao') {
    agendarTrilhaLojaPromocao(ctx, musicGain, ruidoBuf, base, duracaoSegundos);
  }

  if (trilha !== 'sem_audio' || Boolean(vozBuffer)) {
    agendarEfeitosSonorosRubi(ctx, sfxGain, ruidoBuf, base);
  }

  return { vozSource };
}

function codificarAudioBufferParaWavBlob(buffer: AudioBuffer): Blob {
  const sampleRate = buffer.sampleRate;
  const canal = buffer.getChannelData(0);
  const numSamples = canal.length;
  const dataSize = numSamples * 2;
  const wavBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuf);

  const escreverStr = (offset: number, texto: string) => {
    for (let i = 0; i < texto.length; i += 1) {
      view.setUint8(offset + i, texto.charCodeAt(i));
    }
  };

  escreverStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  escreverStr(8, 'WAVE');
  escreverStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  escreverStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const amostra = Math.max(-1, Math.min(1, canal[i]));
    view.setInt16(offset, amostra < 0 ? amostra * 0x8000 : amostra * 0x7fff, true);
    offset += 2;
  }

  return new Blob([wavBuf], { type: 'audio/wav' });
}

export async function gerarTrilhaWavRubi(params: {
  trilha: TrilhaVideoRubi;
  vozBuffer?: AudioBuffer | null;
  duracaoSegundos?: number;
}): Promise<Blob | null> {
  if (typeof window === 'undefined') return null;
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) return null;

  const { trilha, vozBuffer = null, duracaoSegundos = 10 } = params;
  if (trilha === 'sem_audio' && !vozBuffer) return null;

  const sampleRate = 44100;
  const offlineCtx = new OfflineCtx(1, Math.round(sampleRate * duracaoSegundos), sampleRate);
  agendarGrafoAudioRubi({
    ctx: offlineCtx,
    destinoFinal: offlineCtx.destination,
    trilha,
    vozBuffer,
    duracaoSegundos,
    base: 0,
  });

  const rendered = await offlineCtx.startRendering();
  const data = rendered.getChannelData(0);
  let pico = 0;
  for (let i = 0; i < data.length; i += 16) {
    const abs = Math.abs(data[i]);
    if (abs > pico) pico = abs;
  }
  if (pico < 0.005) {
    return null;
  }
  return codificarAudioBufferParaWavBlob(rendered);
}

export function montarAudioParaVideoRubi(params: {
  ctx: AudioContext;
  trilha: TrilhaVideoRubi;
  vozBuffer?: AudioBuffer | null;
  duracaoSegundos?: number;
}): {
  audioStream: MediaStream;
  iniciar: () => void;
  obterPicoAudio: () => number;
  encerrar: () => void;
} {
  const { ctx, trilha, vozBuffer = null, duracaoSegundos = 10 } = params;
  const dest = ctx.createMediaStreamDestination();

  const mixNode = ctx.createGain();
  mixNode.gain.setValueAtTime(1, ctx.currentTime);
  mixNode.connect(dest);

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  mixNode.connect(analyser);
  const amostras = new Float32Array(analyser.fftSize);
  let picoMaximo = 0;

  // Portadora contínua imperceptível (-92 dB) garante quadros PCM desde t=0
  const carrierOsc = ctx.createOscillator();
  const carrierGain = ctx.createGain();
  carrierOsc.type = 'sine';
  carrierOsc.frequency.setValueAtTime(40, ctx.currentTime);
  carrierGain.gain.setValueAtTime(0.00008, ctx.currentTime);
  carrierOsc.connect(carrierGain);
  carrierGain.connect(dest);

  // Conexão silenciosa ao destination garante clock contínuo no navegador sem vazar som na caixa durante gravação
  const monitorSilencioso = ctx.createGain();
  monitorSilencioso.gain.setValueAtTime(0, ctx.currentTime);
  mixNode.connect(monitorSilencioso);
  monitorSilencioso.connect(ctx.destination);

  let vozSource: AudioBufferSourceNode | null = null;
  let iniciado = false;

  const iniciar = () => {
    if (iniciado) return;
    iniciado = true;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // segue
      });
    }
    try {
      carrierOsc.start(ctx.currentTime);
      carrierOsc.stop(ctx.currentTime + duracaoSegundos + 0.5);
    } catch {
      // ignora
    }
    const res = agendarGrafoAudioRubi({
      ctx,
      destinoFinal: mixNode,
      trilha,
      vozBuffer,
      duracaoSegundos,
      base: ctx.currentTime,
    });
    vozSource = res.vozSource;
  };

  const obterPicoAudio = (): number => {
    try {
      analyser.getFloatTimeDomainData(amostras);
      for (let i = 0; i < amostras.length; i += 1) {
        const abs = Math.abs(amostras[i]);
        if (abs > picoMaximo) picoMaximo = abs;
      }
    } catch {
      // ignora
    }
    return picoMaximo;
  };

  const encerrar = () => {
    try {
      vozSource?.stop();
    } catch {
      // ignora
    }
    try {
      dest.stream.getTracks().forEach((t) => t.stop());
    } catch {
      // ignora
    }
    try {
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {
          // ignora
        });
      }
    } catch {
      // ignora
    }
  };

  return {
    audioStream: dest.stream,
    iniciar,
    obterPicoAudio,
    encerrar,
  };
}
