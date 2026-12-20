import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile, spawn } from 'child_process';
import { promisify } from 'util';
import { createCanvas, GlobalFonts, loadImage, type Image, type SKRSContext2D } from '@napi-rs/canvas';
import type { TrilhaVideoRubi } from './src/types';

const execFileAsync = promisify(execFile);

const FONT_FAMILY = 'RubiSans';
let fontesRegistradas = false;

function registrarFontesServidor() {
  if (fontesRegistradas) return;
  fontesRegistradas = true;
  const caminhos = [
    { path: '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', alias: FONT_FAMILY },
  ];
  for (const item of caminhos) {
    try {
      if (fs.existsSync(item.path)) {
        GlobalFonts.registerFromPath(item.path, item.alias);
      }
    } catch {
      // ignora caso fonte já exista ou não possa ser carregada
    }
  }
}

export interface ParamsRenderVideoRubiServidor {
  ffmpegPath: string;
  comercioNome: string;
  logoFoto?: string;
  titulo: string;
  preco: string;
  texto: string;
  whatsapp: string;
  trilhaAudio: TrilhaVideoRubi;
  vozAudioBuffer?: Buffer | null;
  vozExtensao?: 'wav' | 'mp3' | 'ogg';
  duracaoSegundos?: number;
}

export interface ResultadoRenderVideoRubiServidor {
  mp4Buffer: Buffer;
  posterDataUrl: string;
  largura: number;
  altura: number;
  fps: number;
  duracaoSegundos: number;
  maxVolumeDb: number | null;
  temAudioConfirmado: boolean;
  imagemConfirmada: boolean;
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

function desenharRetanguloArredondado(
  ctx: SKRSContext2D,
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
  ctx: SKRSContext2D,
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

async function carregarLogoSegura(logoFoto?: string): Promise<Image | null> {
  const bruto = (logoFoto || '').trim();
  if (!bruto) return null;

  try {
    if (bruto.startsWith('data:image/')) {
      const idx = bruto.indexOf(';base64,');
      if (idx === -1) return null;
      const buf = Buffer.from(bruto.slice(idx + 8), 'base64');
      if (buf.length < 64 || buf.length > 2_500_000) return null;
      return await loadImage(buf);
    }
    if (/^https?:\/\//i.test(bruto)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const resp = await fetch(bruto, { signal: controller.signal });
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        if (arr.byteLength < 64 || arr.byteLength > 2_500_000) return null;
        return await loadImage(Buffer.from(arr));
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    return null;
  }
  return null;
}

// ---------- Síntese PCM 44.1kHz 16-bit de trilha instrumental própria + efeitos sonoros ----------

function criarMixPcm(duracaoSegundos: number, sampleRate = 44100): Float32Array {
  return new Float32Array(Math.round(duracaoSegundos * sampleRate));
}

function adicionarNota(
  mix: Float32Array,
  sampleRate: number,
  opcoes: {
    freq: number;
    inicio: number;
    duracao: number;
    tipo?: 'sine' | 'triangle' | 'sawtooth';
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
    ataque = 0.012,
    freqFim,
  } = opcoes;
  const startIdx = Math.max(0, Math.floor(inicio * sampleRate));
  const totalSamples = Math.max(1, Math.floor(duracao * sampleRate));
  const endIdx = Math.min(mix.length, startIdx + totalSamples);
  const atkSamples = Math.max(1, Math.floor(ataque * sampleRate));

  let fase = 0;
  for (let i = startIdx; i < endIdx; i += 1) {
    const local = i - startIdx;
    const tNorm = local / totalSamples;
    const fAtual =
      freqFim && freqFim > 0
        ? freq * Math.pow(freqFim / freq, tNorm)
        : freq;
    fase += (2 * Math.PI * fAtual) / sampleRate;

    let sample = 0;
    if (tipo === 'sine') {
      sample = Math.sin(fase);
    } else if (tipo === 'triangle') {
      const p = ((fase / (2 * Math.PI)) % 1 + 1) % 1;
      sample = p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
    } else {
      const p = ((fase / (2 * Math.PI)) % 1 + 1) % 1;
      sample = 2 * p - 1;
    }

    const env =
      local < atkSamples
        ? local / atkSamples
        : Math.pow(1 - (local - atkSamples) / Math.max(1, totalSamples - atkSamples), 1.6);
    mix[i] += sample * ganho * env;
  }
}

function adicionarKick(mix: Float32Array, sr: number, inicio: number, ganho = 0.34) {
  adicionarNota(mix, sr, {
    freq: 130,
    freqFim: 42,
    inicio,
    duracao: 0.17,
    tipo: 'sine',
    ganho,
    ataque: 0.004,
  });
}

function adicionarRuidoPercussivo(
  mix: Float32Array,
  sr: number,
  inicio: number,
  duracao: number,
  ganho: number,
  modo: 'hat' | 'clap' | 'whoosh'
) {
  const startIdx = Math.max(0, Math.floor(inicio * sr));
  const totalSamples = Math.max(1, Math.floor(duracao * sr));
  const endIdx = Math.min(mix.length, startIdx + totalSamples);
  let seed = (Math.floor(inicio * 1000) * 1664525 + 1013904223) >>> 0;
  let prev = 0;
  let lp = 0;

  for (let i = startIdx; i < endIdx; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const raw = (seed / 0xffffffff) * 2 - 1;
    const local = i - startIdx;
    const u = local / totalSamples;

    let sample = 0;
    let env = 0;
    if (modo === 'hat') {
      sample = raw - prev;
      prev = raw;
      env = Math.pow(1 - u, 3.0);
    } else if (modo === 'clap') {
      const band = (raw - prev) * 0.65;
      prev = raw;
      lp = lp * 0.7 + band * 0.3;
      sample = lp * 2.2;
      env = u < 0.08 ? u / 0.08 : Math.pow(1 - u, 2.2);
    } else {
      const alpha = 0.08 + u * 0.38;
      lp = lp * (1 - alpha) + raw * alpha;
      sample = lp * 1.9;
      env = Math.sin(u * Math.PI);
    }
    mix[i] += sample * ganho * env;
  }
}

function sintetizarTrilhaWavBuffer(params: {
  trilha: TrilhaVideoRubi;
  duracaoSegundos: number;
  comVoz: boolean;
}): Buffer | null {
  const { trilha, duracaoSegundos, comVoz } = params;
  if (trilha === 'sem_audio' && !comVoz) return null;

  const sampleRate = 44100;
  const mix = criarMixPcm(duracaoSegundos, sampleRate);
  const escalaMusica = comVoz ? 0.42 : 0.92;

  if (trilha === 'animada') {
    const acordes = [
      { baixo: 130.81, notas: [261.63, 329.63, 392.0], arp: [523.25, 659.25, 783.99, 659.25] },
      { baixo: 98.0, notas: [246.94, 293.66, 392.0], arp: [587.33, 783.99, 987.77, 783.99] },
      { baixo: 110.0, notas: [220.0, 261.63, 329.63], arp: [523.25, 659.25, 880.0, 659.25] },
      { baixo: 87.31, notas: [220.0, 261.63, 349.23], arp: [523.25, 698.46, 880.0, 783.99] },
    ];
    const step = 0.25;
    const totalSteps = Math.floor(duracaoSegundos / step);
    for (let i = 0; i < totalSteps; i += 1) {
      const t = i * step;
      const ac = acordes[Math.floor(i / 10) % acordes.length];
      if (i % 2 === 0) {
        adicionarKick(mix, sampleRate, t, 0.30 * escalaMusica);
      } else {
        adicionarRuidoPercussivo(mix, sampleRate, t, 0.05, 0.08 * escalaMusica, 'hat');
      }
      if (i % 4 === 2) {
        adicionarRuidoPercussivo(mix, sampleRate, t, 0.11, 0.14 * escalaMusica, 'clap');
      }
      if (i % 2 === 0 || i % 4 === 3) {
        adicionarNota(mix, sampleRate, {
          freq: ac.baixo,
          inicio: t,
          duracao: 0.22,
          tipo: 'triangle',
          ganho: 0.20 * escalaMusica,
        });
      }
      if (i % 4 === 0 || i % 4 === 3) {
        for (const f of ac.notas) {
          adicionarNota(mix, sampleRate, {
            freq: f,
            inicio: t,
            duracao: 0.21,
            tipo: 'triangle',
            ganho: 0.075 * escalaMusica,
          });
        }
      }
      adicionarNota(mix, sampleRate, {
        freq: ac.arp[i % ac.arp.length],
        inicio: t,
        duracao: 0.22,
        tipo: 'sine',
        ganho: 0.145 * escalaMusica,
        ataque: 0.008,
      });
    }
  } else if (trilha === 'calma') {
    const acordes = [
      { baixo: 87.31, notas: [261.63, 329.63, 349.23, 440.0], bell: [523.25, 659.25, 880.0, 659.25] },
      { baixo: 82.41, notas: [246.94, 293.66, 329.63, 392.0], bell: [493.88, 587.33, 783.99, 587.33] },
      { baixo: 73.42, notas: [220.0, 261.63, 293.66, 349.23], bell: [440.0, 523.25, 698.46, 523.25] },
      { baixo: 65.41, notas: [196.0, 246.94, 261.63, 329.63], bell: [523.25, 659.25, 783.99, 1046.5] },
    ];
    const blocoDur = 2.5;
    acordes.forEach((ac, idx) => {
      const tBloco = idx * blocoDur;
      if (tBloco >= duracaoSegundos) return;
      adicionarNota(mix, sampleRate, {
        freq: ac.baixo,
        inicio: tBloco,
        duracao: 2.35,
        tipo: 'sine',
        ganho: 0.20 * escalaMusica,
        ataque: 0.18,
      });
      for (const f of ac.notas) {
        adicionarNota(mix, sampleRate, {
          freq: f,
          inicio: tBloco,
          duracao: 2.35,
          tipo: 'sine',
          ganho: 0.08 * escalaMusica,
          ataque: 0.26,
        });
      }
      ac.bell.forEach((f, stepIdx) => {
        const tBell = tBloco + stepIdx * 0.58;
        if (tBell < duracaoSegundos - 0.1) {
          adicionarNota(mix, sampleRate, {
            freq: f,
            inicio: tBell,
            duracao: 0.85,
            tipo: 'sine',
            ganho: 0.13 * escalaMusica,
            ataque: 0.02,
          });
        }
      });
    });
  } else if (trilha === 'loja_promocao') {
    const acordes = [
      { baixo: 98.0, notas: [392.0, 493.88, 587.33], lead: [783.99, 987.77, 1174.66, 987.77] },
      { baixo: 146.83, notas: [293.66, 369.99, 440.0], lead: [739.99, 880.0, 1174.66, 880.0] },
      { baixo: 164.81, notas: [329.63, 392.0, 493.88], lead: [783.99, 987.77, 1318.51, 987.77] },
      { baixo: 130.81, notas: [261.63, 329.63, 392.0], lead: [783.99, 1046.5, 1318.51, 1046.5] },
    ];
    const step = 0.235;
    const totalSteps = Math.floor(duracaoSegundos / step);
    for (let i = 0; i < totalSteps; i += 1) {
      const t = i * step;
      const ac = acordes[Math.floor(i / 10) % acordes.length];
      if (i % 2 === 0) {
        adicionarKick(mix, sampleRate, t, 0.34 * escalaMusica);
      }
      adicionarRuidoPercussivo(
        mix,
        sampleRate,
        t,
        0.045,
        (i % 2 === 1 ? 0.085 : 0.04) * escalaMusica,
        'hat'
      );
      if (i % 4 === 2) {
        adicionarRuidoPercussivo(mix, sampleRate, t, 0.11, 0.15 * escalaMusica, 'clap');
      }
      adicionarNota(mix, sampleRate, {
        freq: i % 2 === 0 ? ac.baixo : ac.baixo * 2,
        inicio: t,
        duracao: 0.19,
        tipo: 'sawtooth',
        ganho: 0.065 * escalaMusica,
        ataque: 0.006,
      });
      if (i % 4 === 0 || i % 4 === 2 || i % 8 === 7) {
        for (const f of ac.notas) {
          adicionarNota(mix, sampleRate, {
            freq: f,
            inicio: t,
            duracao: 0.18,
            tipo: 'triangle',
            ganho: 0.085 * escalaMusica,
            ataque: 0.008,
          });
        }
      }
      adicionarNota(mix, sampleRate, {
        freq: ac.lead[i % ac.lead.length],
        inicio: t,
        duracao: 0.19,
        tipo: 'triangle',
        ganho: 0.115 * escalaMusica,
        ataque: 0.006,
      });
    }
  }

  // Efeitos sonoros sincronizados às cenas (entrada da logo, preço, WhatsApp)
  const sfxGain = comVoz ? 0.55 : 0.9;
  adicionarRuidoPercussivo(mix, sampleRate, 0.04, 0.28, 0.16 * sfxGain, 'whoosh');
  adicionarNota(mix, sampleRate, {
    freq: 1046.5,
    inicio: 0.14,
    duracao: 0.28,
    tipo: 'sine',
    ganho: 0.20 * sfxGain,
  });
  adicionarNota(mix, sampleRate, {
    freq: 1567.98,
    inicio: 0.25,
    duracao: 0.42,
    tipo: 'sine',
    ganho: 0.22 * sfxGain,
  });

  adicionarNota(mix, sampleRate, {
    freq: 360,
    freqFim: 920,
    inicio: 5.48,
    duracao: 0.11,
    tipo: 'sine',
    ganho: 0.20 * sfxGain,
    ataque: 0.005,
  });
  adicionarNota(mix, sampleRate, {
    freq: 1318.51,
    inicio: 5.53,
    duracao: 0.35,
    tipo: 'sine',
    ganho: 0.22 * sfxGain,
  });
  adicionarNota(mix, sampleRate, {
    freq: 1975.53,
    inicio: 5.61,
    duracao: 0.42,
    tipo: 'sine',
    ganho: 0.18 * sfxGain,
  });

  adicionarRuidoPercussivo(mix, sampleRate, 7.95, 0.22, 0.14 * sfxGain, 'whoosh');
  adicionarNota(mix, sampleRate, {
    freq: 783.99,
    inicio: 8.03,
    duracao: 0.22,
    tipo: 'triangle',
    ganho: 0.22 * sfxGain,
  });
  adicionarNota(mix, sampleRate, {
    freq: 1046.5,
    inicio: 8.17,
    duracao: 0.45,
    tipo: 'sine',
    ganho: 0.25 * sfxGain,
  });

  // Normalização suave + fade-in (0.0 -> 0.15s) e fade-out (8.4s -> 9.95s)
  const fadeInEnd = Math.floor(0.15 * sampleRate);
  const fadeOutStart = Math.floor(Math.max(0, duracaoSegundos - 1.6) * sampleRate);
  const fadeOutEnd = Math.min(mix.length, Math.floor((duracaoSegundos - 0.03) * sampleRate));

  let pico = 0;
  for (let i = 0; i < mix.length; i += 1) {
    let v = mix[i];
    if (i < fadeInEnd) {
      v *= i / Math.max(1, fadeInEnd);
    }
    if (i >= fadeOutStart) {
      const k = Math.max(0, 1 - (i - fadeOutStart) / Math.max(1, fadeOutEnd - fadeOutStart));
      v *= k * k;
    }
    mix[i] = v;
    const abs = Math.abs(v);
    if (abs > pico) pico = abs;
  }

  const fator = pico > 0.001 ? Math.min(1.6, 0.88 / pico) : 1;
  const dataSize = mix.length * 2;
  const wavBuf = Buffer.alloc(44 + dataSize);
  wavBuf.write('RIFF', 0);
  wavBuf.writeUInt32LE(36 + dataSize, 4);
  wavBuf.write('WAVE', 8);
  wavBuf.write('fmt ', 12);
  wavBuf.writeUInt32LE(16, 16);
  wavBuf.writeUInt16LE(1, 20); // PCM
  wavBuf.writeUInt16LE(1, 22); // Mono
  wavBuf.writeUInt32LE(sampleRate, 24);
  wavBuf.writeUInt32LE(sampleRate * 2, 28);
  wavBuf.writeUInt16LE(2, 32);
  wavBuf.writeUInt16LE(16, 34);
  wavBuf.write('data', 36);
  wavBuf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < mix.length; i += 1) {
    const amostra = Math.max(-1, Math.min(1, Math.tanh(mix[i] * fator * 1.05)));
    wavBuf.writeInt16LE(
      amostra < 0 ? Math.round(amostra * 0x8000) : Math.round(amostra * 0x7fff),
      offset
    );
    offset += 2;
  }
  return wavBuf;
}

// ---------- Desenho das cenas animadas 540x960 no servidor ----------

function criarDesenhadorCenaRubi(params: {
  ctx: SKRSContext2D;
  W: number;
  H: number;
  duracaoMs: number;
  imgLogo: Image | null;
  comercioNome: string;
  titulo: string;
  preco: string;
  texto: string;
  whatsapp: string;
}) {
  const { ctx, W, H, duracaoMs, imgLogo, comercioNome, titulo, preco, texto, whatsapp } = params;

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
      const iw = imgLogo.width || 1;
      const ih = imgLogo.height || 1;
      const ratio = Math.max((raio * 2) / iw, (raio * 2) / ih);
      const dw = iw * ratio;
      const dh = ih * ratio;
      ctx.drawImage(imgLogo, -dw / 2, -dh / 2, dw, dh);
    } else {
      const gradLogo = ctx.createLinearGradient(-raio, -raio, raio, raio);
      gradLogo.addColorStop(0, '#9f1239');
      gradLogo.addColorStop(1, '#e11d48');
      ctx.fillStyle = gradLogo;
      ctx.fillRect(-raio, -raio, raio * 2, raio * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 56px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.slice(0, 2).toUpperCase(), 0, 2);
    }
    ctx.restore();
  };

  return (elapsedMs: number) => {
    const t = clamp01(elapsedMs / duracaoMs);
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

    // Orbes decorativos
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.arc(460, 140 + shift, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(70, 820 - shift, 150, 0, Math.PI * 2);
    ctx.fill();

    // Selo superior
    desenharRetanguloArredondado(ctx, 44, 48, 290, 42, 21);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = `bold 17px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PLANO RUBI · INDAIATUBA', 66, 69);

    // Cena 1 (0 - 2.5s): Logo e Nome do Comércio
    if (elapsedMs < 2500) {
      const p1 = easeOutBack(elapsedMs / 900);
      const alpha1 = easeOutCubic(elapsedMs / 500);
      desenharLogoCircular(W / 2, 290, 106, alpha1, 0.72 + 0.28 * p1);

      ctx.save();
      ctx.globalAlpha = easeOutCubic((elapsedMs - 320) / 580);
      const slideY = (1 - easeOutCubic((elapsedMs - 320) / 580)) * 36;
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 44px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const lNome = quebrarLinhas(ctx, comercioNome.toUpperCase(), 450, 2);
      lNome.forEach((l, i) => ctx.fillText(l, W / 2, 446 + slideY + i * 52));

      desenharRetanguloArredondado(ctx, 84, 588 + slideY, W - 168, 58, 18);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = `bold 21px "${FONT_FAMILY}", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText('PROMOÇÃO EXCLUSIVA', W / 2, 617 + slideY);
      ctx.restore();
    }

    // Cena 2 (2.5s - 5.5s): Título entra animado + texto
    if (elapsedMs >= 2500 && elapsedMs < 5500) {
      const localMs = elapsedMs - 2500;
      desenharLogoCircular(98, 160, 44, 1, 1);

      ctx.fillStyle = '#fde68a';
      ctx.font = `bold 24px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), 160, 160);

      const animTit = easeOutCubic(localMs / 650);
      const offsetX = (1 - animTit) * 120;
      ctx.save();
      ctx.globalAlpha = animTit;
      desenharRetanguloArredondado(ctx, 36 + offsetX, 246, W - 72, 430, 30);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.80)';
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = `bold 18px "${FONT_FAMILY}", sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText('OFERTA EM DESTAQUE', 64 + offsetX, 278);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 38px "${FONT_FAMILY}", sans-serif`;
      const lTit = quebrarLinhas(ctx, titulo, W - 128, 3);
      lTit.forEach((l, i) => ctx.fillText(l, 64 + offsetX, 322 + i * 48));

      const animTxt = easeOutCubic((localMs - 400) / 620);
      ctx.globalAlpha = animTxt;
      ctx.fillStyle = 'rgba(255,255,255,0.93)';
      ctx.font = `normal 23px "${FONT_FAMILY}", sans-serif`;
      const baseTxtY = 336 + lTit.length * 48 + 16;
      const lTxt = quebrarLinhas(ctx, texto, W - 128, 4);
      lTxt.forEach((l, i) => ctx.fillText(l, 64 + offsetX, baseTxtY + i * 33));
      ctx.restore();
    }

    // Cena 3 (5.5s - 8.0s): Preço em destaque
    if (elapsedMs >= 5500 && elapsedMs < 8000) {
      const localMs = elapsedMs - 5500;
      desenharLogoCircular(98, 160, 44, 1, 1);
      ctx.fillStyle = '#fde68a';
      ctx.font = `bold 24px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), 160, 160);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 28px "${FONT_FAMILY}", sans-serif`;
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
      ctx.font = `bold 17px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PREÇO ESPECIAL HOJE', 0, -90);

      ctx.fillStyle = '#0f172a';
      ctx.font = `bold 52px "${FONT_FAMILY}", sans-serif`;
      const lPreco = quebrarLinhas(ctx, preco, 400, 2);
      if (lPreco.length <= 1) {
        ctx.fillText(lPreco[0] || preco, 0, 12);
      } else {
        ctx.font = `bold 40px "${FONT_FAMILY}", sans-serif`;
        ctx.fillText(lPreco[0], 0, -14);
        ctx.fillText(lPreco[1], 0, 38);
      }

      ctx.fillStyle = '#047857';
      ctx.font = `bold 20px "${FONT_FAMILY}", sans-serif`;
      ctx.fillText('Garanta antes que acabe!', 0, 96);
      ctx.restore();
    }

    // Cena 4 (8.0s - 10.0s): Chame no WhatsApp
    if (elapsedMs >= 8000) {
      const localMs = elapsedMs - 8000;
      const animFinal = easeOutBack(localMs / 550);

      desenharLogoCircular(W / 2, 225, 80, 1, 1);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 34px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 24), W / 2, 330);

      ctx.fillStyle = '#fde68a';
      ctx.font = `bold 26px "${FONT_FAMILY}", sans-serif`;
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
      ctx.font = `bold 21px "${FONT_FAMILY}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ATENDIMENTO RÁPIDO', 0, -64);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 34px "${FONT_FAMILY}", sans-serif`;
      ctx.fillText('Chame no WhatsApp', 0, -12);

      desenharRetanguloArredondado(ctx, -195, 28, 390, 56, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = '#065f46';
      ctx.font = `bold 27px "${FONT_FAMILY}", sans-serif`;
      ctx.fillText(whatsapp.slice(0, 24), 0, 56);
      ctx.restore();
    }

    // Rodapé + barra de progresso
    ctx.fillStyle = 'rgba(255,255,255,0.90)';
    ctx.font = `bold 18px "${FONT_FAMILY}", sans-serif`;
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
}

export async function gerarVideoRubiNoServidor(
  params: ParamsRenderVideoRubiServidor
): Promise<ResultadoRenderVideoRubiServidor> {
  registrarFontesServidor();

  const W = 540;
  const H = 960;
  const FPS = 24;
  const DURACAO_S = Math.max(4, Math.min(12, params.duracaoSegundos || 10));
  const DURACAO_MS = DURACAO_S * 1000;
  const TOTAL_FRAMES = Math.round(DURACAO_S * FPS);

  const comercioNome = params.comercioNome.trim() || 'Seu Comércio';
  const titulo = params.titulo.trim() || 'Oferta Especial em Indaiatuba';
  const preco = params.preco.trim() || 'Condição Especial';
  const texto = params.texto.trim() || `Aproveite hoje em ${comercioNome}!`;
  const whatsapp = params.whatsapp.trim() || 'WhatsApp do Comércio';

  const temVoz = Boolean(params.vozAudioBuffer && params.vozAudioBuffer.length > 200);
  const precisaAudio = params.trilhaAudio !== 'sem_audio' || temVoz;

  const tmpDir = os.tmpdir();
  const baseId = `rubi-srv-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const arquivosTemp: string[] = [];

  try {
    const [imgLogo] = await Promise.all([carregarLogoSegura(params.logoFoto)]);

    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');
    const desenharFrame = criarDesenhadorCenaRubi({
      ctx,
      W,
      H,
      duracaoMs: DURACAO_MS,
      imgLogo,
      comercioNome,
      titulo,
      preco,
      texto,
      whatsapp,
    });

    // Gera poster colorido garantido a partir de t = 1.2s
    desenharFrame(1200);
    const posterBuf = canvas.toBuffer('image/jpeg', 82);
    const posterDataUrl = `data:image/jpeg;base64,${posterBuf.toString('base64')}`;

    // Áudio WAV instrumental + SFX
    let wavPath: string | null = null;
    if (precisaAudio) {
      const wavBuf = sintetizarTrilhaWavBuffer({
        trilha: params.trilhaAudio === 'sem_audio' && temVoz ? 'animada' : params.trilhaAudio,
        duracaoSegundos: DURACAO_S,
        comVoz: temVoz,
      });
      if (wavBuf) {
        wavPath = path.join(tmpDir, `${baseId}-music.wav`);
        arquivosTemp.push(wavPath);
        fs.writeFileSync(wavPath, wavBuf);
      }
    }

    let vozPath: string | null = null;
    if (temVoz && params.vozAudioBuffer) {
      const extVoz = params.vozExtensao || 'mp3';
      vozPath = path.join(tmpDir, `${baseId}-voz.${extVoz}`);
      arquivosTemp.push(vozPath);
      fs.writeFileSync(vozPath, params.vozAudioBuffer);
    }

    const outPath = path.join(tmpDir, `${baseId}-out.mp4`);
    arquivosTemp.push(outPath);

    const ffmpegArgs: string[] = [
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${W}x${H}`,
      '-r',
      String(FPS),
      '-i',
      'pipe:0',
    ];

    if (wavPath && vozPath) {
      ffmpegArgs.push(
        '-i',
        wavPath,
        '-i',
        vozPath,
        '-filter_complex',
        `[1:a]aresample=44100,volume=0.85[m];[2:a]aresample=44100,adelay=450|450,volume=1.35[v];[m][v]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95,afade=t=out:st=${Math.max(
          0.5,
          DURACAO_S - 0.5
        ).toFixed(2)}:d=0.45[aout]`,
        '-map',
        '0:v:0',
        '-map',
        '[aout]'
      );
    } else if (wavPath) {
      ffmpegArgs.push('-i', wavPath, '-map', '0:v:0', '-map', '1:a:0');
    } else if (vozPath) {
      ffmpegArgs.push(
        '-i',
        vozPath,
        '-filter_complex',
        `[1:a]aresample=44100,adelay=450|450,apad=whole_dur=${DURACAO_S},alimiter=limit=0.95[aout]`,
        '-map',
        '0:v:0',
        '-map',
        '[aout]'
      );
    } else {
      ffmpegArgs.push('-map', '0:v:0', '-an');
    }

    ffmpegArgs.push(
      '-vf',
      'format=yuv420p,setsar=1',
      '-c:v',
      'libx264',
      '-profile:v',
      'baseline',
      '-level',
      '3.1',
      '-preset',
      'ultrafast',
      '-crf',
      '25',
      '-g',
      String(FPS),
      ...(precisaAudio
        ? ['-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2']
        : []),
      '-t',
      String(DURACAO_S),
      '-movflags',
      '+faststart',
      outPath
    );

    await new Promise<void>((resolve, reject) => {
      const proc = spawn(params.ffmpegPath, ffmpegArgs, {
        stdio: ['pipe', 'ignore', 'pipe'],
      });
      let stderr = '';
      let encerrado = false;

      const timer = setTimeout(() => {
        if (encerrado) return;
        encerrado = true;
        try {
          proc.kill('SIGKILL');
        } catch {
          // ignora
        }
        reject(new Error('Tempo limite ao montar o vídeo MP4 no servidor. Tente novamente.'));
      }, 50_000);

      proc.stderr.on('data', (chunk: Buffer) => {
        if (stderr.length < 16_000) stderr += chunk.toString('utf8');
      });

      proc.on('error', (err) => {
        if (encerrado) return;
        encerrado = true;
        clearTimeout(timer);
        reject(new Error(`Falha ao iniciar o codificador de vídeo: ${err.message}`));
      });

      proc.on('close', (code) => {
        if (encerrado) return;
        encerrado = true;
        clearTimeout(timer);
        if (code !== 0) {
          reject(
            new Error(
              `Erro na montagem do vídeo MP4 (código ${code}): ${stderr.slice(-260).trim()}`
            )
          );
          return;
        }
        resolve();
      });

      // Ignora EPIPE caso FFmpeg encerre antes de consumir todos os quadros
      proc.stdin.on('error', () => {
        // tratado em 'close'
      });

      (async () => {
        try {
          for (let i = 0; i < TOTAL_FRAMES; i += 1) {
            if (encerrado) break;
            const elapsedMs = (i / FPS) * 1000;
            desenharFrame(elapsedMs);
            const rawRgba = canvas.data();
            const ok = proc.stdin.write(
              Buffer.from(rawRgba.buffer, rawRgba.byteOffset, rawRgba.byteLength)
            );
            if (!ok) {
              await new Promise<void>((resDrain) => {
                const onDrain = () => {
                  proc.stdin.off('close', onDrain);
                  resDrain();
                };
                proc.stdin.once('drain', onDrain);
                proc.stdin.once('close', onDrain);
              });
            }
          }
          if (!encerrado) proc.stdin.end();
        } catch (err) {
          if (!encerrado) {
            encerrado = true;
            clearTimeout(timer);
            try {
              proc.kill('SIGKILL');
            } catch {
              // ignora
            }
            reject(
              err instanceof Error
                ? err
                : new Error('Erro ao desenhar quadros animados do vídeo.')
            );
          }
        }
      })();
    });

    if (!fs.existsSync(outPath)) {
      throw new Error('O servidor não produziu o arquivo MP4 final.');
    }

    const mp4Buffer = fs.readFileSync(outPath);
    if (mp4Buffer.length < 15_000) {
      throw new Error('O arquivo MP4 gerado no servidor ficou incompleto.');
    }

    // Conferência automática: codec, resolução 540x960, duração, anti-tela-preta e áudio audível
    const probeArgs = [
      '-i',
      outPath,
      '-vf',
      'blackdetect=d=0.5:pix_th=0.10',
      ...(precisaAudio ? ['-af', 'volumedetect'] : []),
      '-f',
      'null',
      '-',
    ];
    const probeRes = await execFileAsync(params.ffmpegPath, probeArgs, {
      timeout: 15_000,
      maxBuffer: 4 * 1024 * 1024,
    }).catch((err: { stderr?: string }) => ({
      stderr: String(err?.stderr || ''),
      stdout: '',
    }));

    const stderrProbe = String(probeRes.stderr || '');
    const temH264 = /Video:\s*h264/i.test(stderrProbe);
    const temDim = new RegExp(`\\b${W}x${H}\\b`).test(stderrProbe);
    if (!temH264 || !temDim) {
      throw new Error(`O vídeo gerado não ficou no formato vertical ${W}x${H} H.264.`);
    }

    const durMatch = /Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(stderrProbe);
    const duracaoReal = durMatch
      ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
      : 0;
    if (duracaoReal < Math.max(2, DURACAO_S - 0.8)) {
      throw new Error(
        `A duração do vídeo (${duracaoReal.toFixed(1)}s) ficou abaixo de ${DURACAO_S}s.`
      );
    }

    let totalPreto = 0;
    for (const m of stderrProbe.matchAll(/black_duration:\s*([\d.]+)/g)) {
      totalPreto += Number(m[1] || 0);
    }
    if (totalPreto >= Math.min(1.2, DURACAO_S * 0.35)) {
      throw new Error('O vídeo gerado apresentou tela preta e foi bloqueado.');
    }

    let maxVolumeDb: number | null = null;
    if (precisaAudio) {
      const temAac = /Audio:\s*aac/i.test(stderrProbe);
      const matchVol = /max_volume:\s*([-\d.]+)\s*dB/i.exec(stderrProbe);
      maxVolumeDb = matchVol ? Number(matchVol[1]) : null;
      if (
        !temAac ||
        maxVolumeDb === null ||
        !Number.isFinite(maxVolumeDb) ||
        maxVolumeDb <= -60
      ) {
        throw new Error('O vídeo MP4 gerado ficou sem faixa de áudio audível.');
      }
    }

    return {
      mp4Buffer,
      posterDataUrl,
      largura: W,
      altura: H,
      fps: FPS,
      duracaoSegundos: Number(duracaoReal.toFixed(2)),
      maxVolumeDb,
      temAudioConfirmado: precisaAudio,
      imagemConfirmada: true,
    };
  } finally {
    for (const arq of arquivosTemp) {
      try {
        if (fs.existsSync(arq)) fs.unlinkSync(arq);
      } catch {
        // ignora falha de limpeza
      }
    }
  }
}
