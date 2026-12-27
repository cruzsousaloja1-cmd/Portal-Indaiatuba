import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile, spawn } from 'child_process';
import { promisify } from 'util';
import { createCanvas, GlobalFonts, loadImage, type Image, type SKRSContext2D } from '@napi-rs/canvas';
import {
  corrigirMarcaIndaiaNews,
  sanitizarTextoPortuguesComAcento,
  type TipoVideoPortal,
  type TrilhaVideoRubi,
} from './src/types';

const execFileAsync = promisify(execFile);

const FONT_FAMILY = 'RubiSans';
let fontesRegistradas = false;

function registrarFontesServidor() {
  if (fontesRegistradas) return;
  fontesRegistradas = true;
  const caminhos = [
    { path: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', alias: FONT_FAMILY },
    { path: '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', alias: FONT_FAMILY },
  ];
  for (const item of caminhos) {
    try {
      if (fs.existsSync(item.path)) {
        GlobalFonts.registerFromPath(item.path, item.alias);
        GlobalFonts.registerFromPath(item.path, 'DejaVuSans');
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
  mostrarWhatsapp?: boolean;
  trilhaAudio: TrilhaVideoRubi;
  tipoVideo?: TipoVideoPortal;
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

function quebrarPalavraLonga(
  ctx: SKRSContext2D,
  palavra: string,
  larguraMax: number
): string[] {
  if (!palavra) return [];
  if (ctx.measureText(palavra).width <= larguraMax) return [palavra];
  const partes: string[] = [];
  let atual = '';
  for (const ch of palavra) {
    const prox = atual + ch;
    if (atual && ctx.measureText(prox).width > larguraMax) {
      partes.push(atual);
      atual = ch;
    } else {
      atual = prox;
    }
  }
  if (atual) partes.push(atual);
  return partes;
}

function quebrarLinhas(
  ctx: SKRSContext2D,
  texto: string,
  larguraMax: number,
  maxLinhas: number
): { linhas: string[]; completo: boolean; maxLargura: number } {
  const limpo = (texto || '').replace(/\s+/g, ' ').trim();
  if (!limpo) return { linhas: [], completo: true, maxLargura: 0 };
  const palavrasBrutas = limpo.split(' ');
  const palavras: string[] = [];
  for (const p of palavrasBrutas) {
    palavras.push(...quebrarPalavraLonga(ctx, p, larguraMax));
  }

  const linhas: string[] = [];
  let atual = '';
  let idx = 0;

  for (; idx < palavras.length; idx += 1) {
    const palavra = palavras[idx];
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width <= larguraMax) {
      atual = teste;
    } else {
      if (atual) {
        linhas.push(atual);
        if (linhas.length >= maxLinhas) {
          atual = '';
          break;
        }
      }
      atual = palavra;
    }
  }
  if (atual && linhas.length < maxLinhas) {
    linhas.push(atual);
    atual = '';
    idx += 1;
  }

  const completo = idx >= palavras.length && !atual;
  const maxLargura = linhas.reduce((acc, l) => Math.max(acc, ctx.measureText(l).width), 0);
  return { linhas, completo, maxLargura };
}

function ajustarTextoEmCaixa(
  ctx: SKRSContext2D,
  opcoes: {
    texto: string;
    larguraMax: number;
    alturaMax: number;
    fontMax: number;
    fontMin: number;
    maxLinhas: number;
    lineHeightRatio?: number;
  }
): { linhas: string[]; fontSize: number; lineHeight: number } {
  const {
    texto,
    larguraMax,
    alturaMax,
    fontMax,
    fontMin,
    maxLinhas,
    lineHeightRatio = 1.24,
  } = opcoes;

  let escolhido: { linhas: string[]; fontSize: number; lineHeight: number } | null = null;
  for (let fs = fontMax; fs >= Math.min(10, fontMin); fs -= 1) {
    ctx.font = `bold ${fs}px "${FONT_FAMILY}", sans-serif`;
    const lh = Math.round(fs * lineHeightRatio);
    const maxPossivel = Math.min(maxLinhas, Math.max(1, Math.floor(alturaMax / lh)));
    const res = quebrarLinhas(ctx, texto, larguraMax, maxPossivel);
    const cabeAltura = res.linhas.length * lh <= alturaMax;
    const cabeLargura = res.maxLargura <= larguraMax;
    if (res.completo && cabeAltura && cabeLargura) {
      escolhido = { linhas: res.linhas, fontSize: fs, lineHeight: lh };
      break;
    }
    if (fs <= fontMin && !escolhido && cabeAltura && cabeLargura) {
      escolhido = { linhas: res.linhas, fontSize: fs, lineHeight: lh };
    }
  }

  if (escolhido) return escolhido;
  ctx.font = `bold ${fontMin}px "${FONT_FAMILY}", sans-serif`;
  const lh = Math.round(fontMin * lineHeightRatio);
  const res = quebrarLinhas(ctx, texto, larguraMax, Math.max(1, maxLinhas));
  return { linhas: res.linhas, fontSize: fontMin, lineHeight: lh };
}

async function carregarLogoSegura(logoFoto?: string): Promise<Image | null> {
  const bruto = (logoFoto || '').trim();
  if (!bruto) return null;

  try {
    if (bruto.startsWith('data:image/')) {
      const idx = bruto.indexOf(';base64,');
      if (idx === -1) return null;
      const buf = Buffer.from(bruto.slice(idx + 8), 'base64');
      if (buf.length < 64 || buf.length > 4_500_000) return null;
      return await loadImage(buf);
    }
    if (/^https?:\/\//i.test(bruto)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const resp = await fetch(bruto, { signal: controller.signal });
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        if (arr.byteLength < 64 || arr.byteLength > 4_500_000) return null;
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
  const escalaMusica = comVoz ? 0.24 : 0.92;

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

  // Efeitos sonoros suaves sincronizados às cenas (sem cobrir a voz)
  const sfxGain = comVoz ? 0.26 : 0.9;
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

function ehNomeIndaNewsVideo(nome: string): boolean {
  const norm = (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return norm.includes('indaia news') || norm.includes('inda news');
}

export function ehAnuncioDePlanosVideo(titulo: string, preco: string, texto: string): boolean {
  const norm = `${titulo} ${preco} ${texto}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /\b(plano\s*ouro|plano\s*rubi|planos\s+ouro|planos\s+rubi|ouro\s+e\s+rubi|conheca\s+nossos\s+planos|nossos\s+planos|planos\s+do\s+portal|planos\s+de\s+divulgacao|planos\s+para\s+empresas|assinatura\s+do\s+portal)\b/i.test(
    norm
  );
}

export function ehConteudoDeEmpregoVideo(titulo: string, preco: string, texto: string): boolean {
  const norm = `${titulo} ${preco} ${texto}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /\b(vaga|vagas|emprego|empregos|trabalho|curriculo|contrata|contratando|processo\s+seletivo|oportunidade\s+de\s+emprego|buscar\s+emprego|busque\s+seu\s+emprego|mercado\s+de\s+trabalho)\b/i.test(
    norm
  );
}

function extrairFrasesFechamentoContextual(
  titulo: string,
  preco: string,
  comercioNome: string,
  ehPlanos: boolean,
  ehEmprego: boolean
): { linha1: string; linha2: string; sub: string } {
  if (ehPlanos) {
    return {
      linha1: 'CADASTRE-SE',
      linha2: 'E DIVULGUE',
      sub:
        preco && preco.toLowerCase() !== 'condição especial'
          ? `${preco} · Indaiatuba`
          : 'Sua empresa em destaque em Indaiatuba',
    };
  }
  if (ehEmprego) {
    const dest = preco && preco.toLowerCase() !== 'condição especial' ? preco : titulo;
    return {
      linha1: 'BUSQUE SUA VAGA',
      linha2: 'NO INDAIÁ NEWS',
      sub: dest || 'Empregos em Indaiatuba e região',
    };
  }
  const palavras = (titulo || comercioNome)
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (palavras.length <= 2) {
    return {
      linha1: palavras.join(' ') || comercioNome.toUpperCase(),
      linha2: preco && preco.toLowerCase() !== 'condição especial' ? preco.toUpperCase() : 'EM INDAIATUBA',
      sub: `${comercioNome} · Indaiatuba`,
    };
  }
  const meio = Math.ceil(palavras.length / 2);
  return {
    linha1: palavras.slice(0, meio).join(' '),
    linha2: palavras.slice(meio).join(' '),
    sub:
      preco && preco.toLowerCase() !== 'condição especial'
        ? `${preco} · ${comercioNome}`
        : `${comercioNome} · Indaiatuba`,
  };
}

function dividirTextoEmPartesLegiveis(texto: string): string[] {
  const limpo = (texto || '').replace(/\s+/g, ' ').trim();
  if (!limpo) return [];

  const sentencas = limpo
    .split(/(?<=[.!?;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentencas.length >= 2) {
    if (sentencas.length === 2 || limpo.length <= 135) {
      const meio = Math.ceil(sentencas.length / 2);
      const p1 = sentencas.slice(0, meio).join(' ').trim();
      const p2 = sentencas.slice(meio).join(' ').trim();
      return [p1, p2].filter(Boolean);
    }
    const terco = Math.ceil(sentencas.length / 3);
    return [
      sentencas.slice(0, terco).join(' ').trim(),
      sentencas.slice(terco, terco * 2).join(' ').trim(),
      sentencas.slice(terco * 2).join(' ').trim(),
    ].filter(Boolean);
  }

  if (limpo.length <= 58) {
    return [limpo];
  }

  const palavras = limpo.split(' ').filter(Boolean);
  if (palavras.length <= 6) {
    return [limpo];
  }

  const numPartes = limpo.length > 145 ? 3 : 2;
  const alvoChars = Math.ceil(limpo.length / numPartes);
  const partes: string[] = [];
  let atual = '';
  for (let i = 0; i < palavras.length; i += 1) {
    const pal = palavras[i];
    const candidato = atual ? `${atual} ${pal}` : pal;
    if (
      partes.length < numPartes - 1 &&
      atual &&
      candidato.length > alvoChars
    ) {
      partes.push(atual);
      atual = pal;
    } else {
      atual = candidato;
    }
  }
  if (atual) partes.push(atual);
  return partes;
}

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
  exibirWhatsapp: boolean;
  tipoVideo: TipoVideoPortal;
}) {
  const {
    ctx,
    W,
    H,
    duracaoMs,
    imgLogo,
    comercioNome,
    titulo,
    preco,
    texto,
    whatsapp,
    exibirWhatsapp,
    tipoVideo,
  } = params;

  const ehIndaNews = ehNomeIndaNewsVideo(comercioNome);
  const ehPlanos = ehAnuncioDePlanosVideo(titulo, preco, texto);
  const ehEmprego = !ehPlanos && ehConteudoDeEmpregoVideo(titulo, preco, texto);
  const fechamento = extrairFrasesFechamentoContextual(
    titulo,
    preco,
    comercioNome,
    ehPlanos,
    ehEmprego
  );
  const partesTexto = dividirTextoEmPartesLegiveis(texto);
  const partesExibir = partesTexto.length > 0 ? partesTexto : [titulo || comercioNome];

  const desenharPinIndaNews = (x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.translate(x, y);
    const sx = w / 64;
    const sy = h / 80;
    ctx.scale(sx, sy);

    // Pin amarelo
    ctx.beginPath();
    ctx.moveTo(32, 3);
    ctx.bezierCurveTo(16.54, 3, 4, 15.54, 4, 31);
    ctx.bezierCurveTo(4, 51.4, 27.6, 68.8, 30.1, 70.6);
    ctx.bezierCurveTo(31.23, 71.4, 32.77, 71.4, 33.9, 70.6);
    ctx.bezierCurveTo(36.4, 68.8, 60, 51.4, 60, 31);
    ctx.bezierCurveTo(60, 15.54, 47.46, 3, 32, 3);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();

    // Play verde escuro dentro
    ctx.beginPath();
    ctx.moveTo(25, 19);
    ctx.lineTo(45, 30);
    ctx.lineTo(25, 41);
    ctx.closePath();
    ctx.fillStyle = '#0B3D24';
    ctx.fill();
    ctx.restore();
  };

  const desenharLogoGrandeLimpa = (opcoes: {
    cx: number;
    cy: number;
    largura: number;
    altura: number;
    alpha?: number;
    escala?: number;
    modo: 'destaque' | 'cabecalho';
  }) => {
    const { cx, cy, largura, altura, alpha = 1, escala = 1, modo } = opcoes;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(cx, cy);
    ctx.scale(escala, escala);

    // Quando há logo anexada, desenha GRANDE e nítida sem caixa quadrada em volta,
    // preservando proporção para nunca esticar nem cortar pin, acento ou faixa NEWS.
    if (imgLogo) {
      const iw = imgLogo.width || 1;
      const ih = imgLogo.height || 1;
      const ratio = Math.min(largura / iw, altura / ih);
      const dw = iw * ratio;
      const dh = ih * ratio;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = modo === 'destaque' ? 18 : 10;
      ctx.shadowOffsetY = modo === 'destaque' ? 6 : 3;
      ctx.drawImage(imgLogo, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      ctx.restore();
      return;
    }

    if (ehIndaNews) {
      if (modo === 'destaque') {
        const pinW = 54;
        const pinH = 68;
        ctx.font = `bold 56px "${FONT_FAMILY}", sans-serif`;
        const wInda = ctx.measureText('INDAIÁ').width;
        ctx.font = `bold 40px "${FONT_FAMILY}", sans-serif`;
        const wNewsTxt = ctx.measureText('NEWS').width;
        const boxNewsW = wNewsTxt + 26;
        const totalRowW = pinW + 12 + wInda + 12 + boxNewsW;
        const escalaLinha = Math.min(1, (largura - 12) / totalRowW);
        ctx.save();
        ctx.scale(escalaLinha, escalaLinha);
        const startX = -totalRowW / 2;
        const rowCy = -14;

        desenharPinIndaNews(startX, rowCy - pinH / 2 + 4, pinW, pinH);

        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold 56px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('INDAIÁ', startX + pinW + 12, rowCy + 2);

        const bx = startX + pinW + 12 + wInda + 12;
        desenharRetanguloArredondado(ctx, bx, rowCy - 29, boxNewsW, 58, 13);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FACC15';
        ctx.font = `bold 40px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('NEWS', bx + boxNewsW / 2, rowCy + 2);

        ctx.fillStyle = '#FACC15';
        ctx.font = `bold 20px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('PORTAL DE INDAIATUBA', 0, 54);
        ctx.restore();
      } else {
        const pinW = 30;
        const pinH = 38;
        ctx.font = `bold 34px "${FONT_FAMILY}", sans-serif`;
        const wInda = ctx.measureText('INDAIÁ').width;
        ctx.font = `bold 26px "${FONT_FAMILY}", sans-serif`;
        const wNewsTxt = ctx.measureText('NEWS').width;
        const boxNewsW = wNewsTxt + 20;
        const totalRowW = pinW + 8 + wInda + 10 + boxNewsW;
        const escalaLinha = Math.min(1, (largura - 12) / totalRowW);
        ctx.save();
        ctx.scale(escalaLinha, escalaLinha);
        const startX = -totalRowW / 2;

        desenharPinIndaNews(startX, -pinH / 2 + 2, pinW, pinH);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold 34px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('INDAIÁ', startX + pinW + 8, 2);

        const bx = startX + pinW + 8 + wInda + 10;
        desenharRetanguloArredondado(ctx, bx, -20, boxNewsW, 40, 10);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.font = `bold 26px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('NEWS', bx + boxNewsW / 2, 1);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Logo tipográfica limpa e grande para qualquer outra empresa sem imagem anexada
    const x0 = -largura / 2;
    const y0 = -altura / 2;
    const raio = modo === 'destaque' ? 28 : 20;

    desenharRetanguloArredondado(ctx, x0, y0, largura, altura, raio);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.lineWidth = modo === 'destaque' ? 4 : 3;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();

    const maxW = largura - 36;
    const maxH = altura - 28;
    const nomeUpper = comercioNome.toUpperCase();
    const ajusteLogo = ajustarTextoEmCaixa(ctx, {
      texto: nomeUpper,
      larguraMax: maxW,
      alturaMax: maxH,
      fontMax: modo === 'destaque' ? 46 : 30,
      fontMin: 14,
      maxLinhas: 2,
      lineHeightRatio: 1.15,
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${ajusteLogo.fontSize}px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const yStart = -((ajusteLogo.linhas.length - 1) * ajusteLogo.lineHeight) / 2;
    ajusteLogo.linhas.forEach((l, i) => ctx.fillText(l, 0, yStart + i * ajusteLogo.lineHeight));

    ctx.restore();
  };

  const desenharLinhaUnicaAjustada = (
    textoLinha: string,
    cx: number,
    cy: number,
    larguraMax: number,
    fontMax: number,
    fontMin: number
  ) => {
    let fs = fontMax;
    while (fs > fontMin) {
      ctx.font = `bold ${fs}px "${FONT_FAMILY}", sans-serif`;
      if (ctx.measureText(textoLinha).width <= larguraMax) break;
      fs -= 0.5;
    }
    ctx.font = `bold ${fs}px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoLinha, cx, cy, larguraMax);
  };

  const desenharTextoGrandeBloco = (
    textoParte: string,
    cx: number,
    cy: number,
    larguraMax: number,
    alturaMax: number,
    opcoes?: { fontMax?: number; fontMin?: number; maxLinhas?: number; cor?: string }
  ) => {
    const ajuste = ajustarTextoEmCaixa(ctx, {
      texto: textoParte,
      larguraMax,
      alturaMax,
      fontMax: opcoes?.fontMax ?? 38,
      fontMin: opcoes?.fontMin ?? 14,
      maxLinhas: opcoes?.maxLinhas ?? 8,
      lineHeightRatio: 1.28,
    });

    ctx.fillStyle = opcoes?.cor ?? '#FFFFFF';
    ctx.font = `bold ${ajuste.fontSize}px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const totalH = ajuste.linhas.length * ajuste.lineHeight;
    const topY = cy - totalH / 2 + ajuste.lineHeight / 2;
    ajuste.linhas.forEach((linha, idx) => {
      ctx.fillText(linha, cx, topY + idx * ajuste.lineHeight);
    });
  };

  const desenharIconeMaletaEmprego = (cx: number, cy: number, tam: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    const w = tam;
    const h = tam * 0.72;
    // Alça
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = Math.max(3, tam * 0.085);
    desenharRetanguloArredondado(ctx, -w * 0.22, -h * 0.68, w * 0.44, h * 0.34, tam * 0.09);
    ctx.stroke();
    // Corpo
    desenharRetanguloArredondado(ctx, -w / 2, -h * 0.42, w, h, tam * 0.14);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    // Faixa central
    ctx.fillStyle = '#0F2D5C';
    ctx.fillRect(-w / 2, -h * 0.04, w, h * 0.14);
    // Fecho
    desenharRetanguloArredondado(ctx, -w * 0.12, -h * 0.12, w * 0.24, h * 0.28, tam * 0.05);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  };

  return (elapsedMs: number) => {
    const t = clamp01(elapsedMs / duracaoMs);
    const shift = Math.sin(t * Math.PI * 2) * 35;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (tipoVideo === 'promocao') {
      if (elapsedMs < 1500) {
        bg.addColorStop(0, '#7F1D1D');
        bg.addColorStop(0.55, '#B91C1C');
        bg.addColorStop(1, '#78350F');
      } else if (elapsedMs < 8200) {
        bg.addColorStop(0, '#450A0A');
        bg.addColorStop(0.5, '#991B1B');
        bg.addColorStop(1, '#B45309');
      } else {
        bg.addColorStop(0, '#7F1D1D');
        bg.addColorStop(0.5, '#0B3D24');
        bg.addColorStop(1, '#047857');
      }
    } else if (tipoVideo === 'institucional') {
      if (elapsedMs < 1500) {
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(0.55, '#123366');
        bg.addColorStop(1, '#0B3D24');
      } else if (elapsedMs < 8200) {
        bg.addColorStop(0, '#09111E');
        bg.addColorStop(0.5, '#1E3A8A');
        bg.addColorStop(1, '#064E3B');
      } else {
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(0.5, '#0B3D24');
        bg.addColorStop(1, '#065F46');
      }
    } else if (tipoVideo === 'produto') {
      if (elapsedMs < 1500) {
        bg.addColorStop(0, '#064E3B');
        bg.addColorStop(0.5, '#0F172A');
        bg.addColorStop(1, '#14532D');
      } else if (elapsedMs < 8200) {
        bg.addColorStop(0, '#111827');
        bg.addColorStop(0.5, '#0B3D24');
        bg.addColorStop(1, '#1E293B');
      } else {
        bg.addColorStop(0, '#052E16');
        bg.addColorStop(0.5, '#0B3D24');
        bg.addColorStop(1, '#047857');
      }
    } else if (elapsedMs < 1500) {
      bg.addColorStop(0, '#052E16');
      bg.addColorStop(0.55, '#0B3D24');
      bg.addColorStop(1, ehEmprego ? '#0F2D5C' : '#14532D');
    } else if (elapsedMs < 5000) {
      if (ehEmprego) {
        bg.addColorStop(0, '#0B1F3A');
        bg.addColorStop(0.5, '#123366');
        bg.addColorStop(1, '#0B3D24');
      } else {
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(0.5, '#881337');
        bg.addColorStop(1, '#0B3D24');
      }
    } else if (elapsedMs < 8200) {
      if (ehPlanos) {
        bg.addColorStop(0, '#111827');
        bg.addColorStop(0.45, '#7F1D1D');
        bg.addColorStop(1, '#78350F');
      } else if (ehEmprego) {
        bg.addColorStop(0, '#0F2D5C');
        bg.addColorStop(0.5, '#1E3A8A');
        bg.addColorStop(1, '#064E3B');
      } else {
        bg.addColorStop(0, '#064E3B');
        bg.addColorStop(0.5, '#0F172A');
        bg.addColorStop(1, '#0B3D24');
      }
    } else {
      bg.addColorStop(0, ehEmprego ? '#0F2D5C' : '#064E3B');
      bg.addColorStop(0.5, '#0B3D24');
      bg.addColorStop(1, '#047857');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Orbes decorativos
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.arc(460, 140 + shift, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(70, 820 - shift, 150, 0, Math.PI * 2);
    ctx.fill();

    // Selo superior limpo (respeitando tipoVideo e quem criou)
    const tagTipo =
      tipoVideo === 'promocao'
        ? 'PROMOÇÃO ESPECIAL'
        : tipoVideo === 'institucional'
          ? 'INSTITUCIONAL'
          : tipoVideo === 'produto'
            ? 'DESTAQUE DO PRODUTO'
            : '';
    const textoTopo = ehIndaNews
      ? tagTipo
        ? `INDAIÁ NEWS · ${tagTipo}`
        : 'INDAIÁ NEWS - PORTAL DE INDAIATUBA'
      : tagTipo
        ? `${comercioNome.toUpperCase()} · ${tagTipo}`
        : `${comercioNome.toUpperCase()} - INDAIATUBA`;
    const ajusteTopo = ajustarTextoEmCaixa(ctx, {
      texto: textoTopo,
      larguraMax: W - 92,
      alturaMax: 46,
      fontMax: 16,
      fontMin: 11,
      maxLinhas: 2,
      lineHeightRatio: 1.2,
    });
    const topoPillH = ajusteTopo.linhas.length > 1 ? 54 : 42;
    const topoPillY = 36;
    desenharRetanguloArredondado(ctx, 28, topoPillY, W - 56, topoPillH, 21);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.fillStyle = '#0B3D24';
    ctx.font = `bold ${ajusteTopo.fontSize}px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topoCenterY = topoPillY + topoPillH / 2;
    const topoStartY =
      topoCenterY - ((ajusteTopo.linhas.length - 1) * ajusteTopo.lineHeight) / 2;
    ajusteTopo.linhas.forEach((linha, i) => {
      ctx.fillText(linha, W / 2, topoStartY + i * ajusteTopo.lineHeight);
    });

    // Cena 1 (0 - 1.5s): Logo GRANDE e limpa + Título + Destaque (preco)
    if (elapsedMs < 1500) {
      const p1 = easeOutBack(elapsedMs / 550);
      const alpha1 = easeOutCubic(elapsedMs / 320);
      desenharLogoGrandeLimpa({
        cx: W / 2,
        cy: 274,
        largura: 472,
        altura: 224,
        alpha: alpha1,
        escala: 0.78 + 0.22 * p1,
        modo: 'destaque',
      });

      const alphaSub = easeOutCubic((elapsedMs - 160) / 360);
      const slideY = (1 - alphaSub) * 28;
      ctx.save();
      ctx.globalAlpha = alphaSub;

      const temDestaque = Boolean(preco && preco.toLowerCase() !== 'condição especial');
      const cardY = temDestaque ? 430 : 458;
      const cardH = temDestaque ? 248 : 204;

      desenharRetanguloArredondado(ctx, 32, cardY + slideY, W - 64, cardH, 26);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.stroke();

      if (temDestaque) {
        const ajusteDest = ajustarTextoEmCaixa(ctx, {
          texto: preco.toUpperCase(),
          larguraMax: W - 124,
          alturaMax: 44,
          fontMax: 18,
          fontMin: 12,
          maxLinhas: 2,
          lineHeightRatio: 1.18,
        });
        const pillH = Math.max(40, ajusteDest.linhas.length * ajusteDest.lineHeight + 14);
        const pillY = cardY + 22 + slideY;
        desenharRetanguloArredondado(ctx, 56, pillY, W - 112, pillH, 16);
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.font = `bold ${ajusteDest.fontSize}px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const dStartY =
          pillY + pillH / 2 - ((ajusteDest.linhas.length - 1) * ajusteDest.lineHeight) / 2;
        ajusteDest.linhas.forEach((l, i) => {
          ctx.fillText(l, W / 2, dStartY + i * ajusteDest.lineHeight);
        });

        desenharTextoGrandeBloco(
          titulo || comercioNome,
          W / 2,
          pillY + pillH + (cardY + cardH + slideY - (pillY + pillH)) / 2,
          W - 108,
          Math.max(100, cardY + cardH + slideY - (pillY + pillH) - 18),
          { fontMax: 36, fontMin: 16, maxLinhas: 4 }
        );
      } else {
        desenharTextoGrandeBloco(
          titulo || comercioNome,
          W / 2,
          cardY + cardH / 2 + slideY,
          W - 108,
          cardH - 36,
          { fontMax: 36, fontMin: 16, maxLinhas: 4 }
        );
      }
      ctx.restore();
    }

    // Cena 2 (1.5s - 5.0s): Texto do vídeo na tela em partes grandes e legíveis
    if (elapsedMs >= 1500 && elapsedMs < 5000) {
      const janelaMs = 3500;
      const localTotalMs = elapsedMs - 1500;
      const qtdPartes = partesExibir.length;
      const msPorParte = janelaMs / qtdPartes;
      const idxParte = Math.min(qtdPartes - 1, Math.floor(localTotalMs / msPorParte));
      const localParteMs = localTotalMs - idxParte * msPorParte;
      const parteAtual = partesExibir[idxParte] || '';

      desenharLogoGrandeLimpa({
        cx: W / 2,
        cy: 152,
        largura: 468,
        altura: 96,
        alpha: 1,
        escala: 1,
        modo: 'cabecalho',
      });

      const anim = easeOutCubic(localParteMs / 300);
      const offsetY = (1 - anim) * 34;

      ctx.save();
      ctx.globalAlpha = anim;
      desenharRetanguloArredondado(ctx, 30, 224 + offsetY, W - 60, 548, 30);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      let tituloFimY = 244 + offsetY;
      if (titulo) {
        const ajusteTitulo = ajustarTextoEmCaixa(ctx, {
          texto: titulo.toUpperCase(),
          larguraMax: W - 116,
          alturaMax: 72,
          fontMax: 18,
          fontMin: 12,
          maxLinhas: 3,
          lineHeightRatio: 1.24,
        });
        const pillTituloH = Math.max(42, ajusteTitulo.linhas.length * ajusteTitulo.lineHeight + 16);
        const pillTituloY = 244 + offsetY;
        desenharRetanguloArredondado(ctx, 46, pillTituloY, W - 92, pillTituloH, 16);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.font = `bold ${ajusteTitulo.fontSize}px "${FONT_FAMILY}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const tituloCenterY = pillTituloY + pillTituloH / 2;
        const tituloStartY =
          tituloCenterY - ((ajusteTitulo.linhas.length - 1) * ajusteTitulo.lineHeight) / 2;
        ajusteTitulo.linhas.forEach((linha, i) => {
          ctx.fillText(linha, W / 2, tituloStartY + i * ajusteTitulo.lineHeight);
        });
        tituloFimY = pillTituloY + pillTituloH + 14;
      }

      const fundoDotsY = qtdPartes > 1 ? 720 + offsetY : 752 + offsetY;
      const areaTextoH = Math.max(220, fundoDotsY - tituloFimY);
      const areaTextoCy = tituloFimY + areaTextoH / 2;

      desenharTextoGrandeBloco(
        parteAtual,
        W / 2,
        areaTextoCy,
        W - 104,
        areaTextoH - 16
      );

      if (qtdPartes > 1) {
        const dotStart = W / 2 - ((qtdPartes - 1) * 26) / 2;
        for (let i = 0; i < qtdPartes; i += 1) {
          ctx.beginPath();
          ctx.arc(dotStart + i * 26, 742 + offsetY, i === idxParte ? 7 : 5, 0, Math.PI * 2);
          ctx.fillStyle = i === idxParte ? '#FACC15' : 'rgba(255,255,255,0.35)';
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Cena 3 (5.0s - 8.2s): SOMENTE mostra Planos Ouro/Rubi se o texto falar de planos!
    // Caso contrário, destaca o título, destaque (preco) e texto que a pessoa escreveu.
    if (elapsedMs >= 5000 && elapsedMs < 8200) {
      const localMs = elapsedMs - 5000;

      if (ehPlanos) {
        const desenharDiamante = (cxDia: number, cyDia: number, tam: number) => {
          ctx.save();
          ctx.translate(cxDia, cyDia);
          const hw = tam * 0.54;
          const mw = tam * 0.34;
          const topY = -tam * 0.42;
          const midY = -tam * 0.08;
          const botY = tam * 0.5;

          ctx.beginPath();
          ctx.moveTo(-mw, topY);
          ctx.lineTo(mw, topY);
          ctx.lineTo(hw, midY);
          ctx.lineTo(0, botY);
          ctx.lineTo(-hw, midY);
          ctx.closePath();
          const gradDia = ctx.createLinearGradient(0, topY, 0, botY);
          gradDia.addColorStop(0, '#FFFFFF');
          gradDia.addColorStop(0.45, '#BAE6FD');
          gradDia.addColorStop(1, '#38BDF8');
          ctx.fillStyle = gradDia;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#FACC15';
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-hw, midY);
          ctx.lineTo(hw, midY);
          ctx.moveTo(-mw, topY);
          ctx.lineTo(-tam * 0.16, midY);
          ctx.lineTo(0, botY);
          ctx.moveTo(mw, topY);
          ctx.lineTo(tam * 0.16, midY);
          ctx.lineTo(0, botY);
          ctx.moveTo(-tam * 0.16, midY);
          ctx.lineTo(0, topY);
          ctx.lineTo(tam * 0.16, midY);
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        };

        desenharLogoGrandeLimpa({
          cx: W / 2,
          cy: 138,
          largura: 468,
          altura: 80,
          alpha: 1,
          escala: 1,
          modo: 'cabecalho',
        });

        ctx.fillStyle = '#FEF08A';
        desenharLinhaUnicaAjustada('CONHEÇA NOSSOS PLANOS', W / 2, 198, W - 72, 20, 14);

        const animOuro = easeOutBack(localMs / 360);
        ctx.save();
        ctx.globalAlpha = easeOutCubic(localMs / 240);
        ctx.translate(W / 2, 326);
        ctx.scale(0.88 + 0.12 * animOuro, 0.88 + 0.12 * animOuro);

        desenharRetanguloArredondado(ctx, -226, -94, 452, 188, 26);
        const gradOuro = ctx.createLinearGradient(-226, -94, 226, 94);
        gradOuro.addColorStop(0, '#92400E');
        gradOuro.addColorStop(0.5, '#D97706');
        gradOuro.addColorStop(1, '#F59E0B');
        ctx.fillStyle = gradOuro;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        desenharLinhaUnicaAjustada('PLANO OURO - 6 MESES', 0, -40, 412, 32, 20);

        desenharRetanguloArredondado(ctx, -172, -2, 344, 42, 14);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        desenharLinhaUnicaAjustada('6 MESES DE DIVULGAÇÃO', 0, 19, 320, 20, 13);

        ctx.fillStyle = '#FEF9C3';
        desenharLinhaUnicaAjustada('Anúncios com IA em Indaiatuba', 0, 62, 410, 17, 12);
        ctx.restore();

        const animRubi = easeOutBack((localMs - 70) / 360);
        const pulsoRubi = 1 + Math.sin((localMs / 1000) * Math.PI * 3.2) * 0.018;
        ctx.save();
        ctx.globalAlpha = easeOutCubic((localMs - 70) / 240);
        ctx.translate(W / 2, 594);
        ctx.scale((0.88 + 0.12 * animRubi) * pulsoRubi, (0.88 + 0.12 * animRubi) * pulsoRubi);

        desenharRetanguloArredondado(ctx, -250, -146, 500, 292, 34);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.fill();

        desenharRetanguloArredondado(ctx, -244, -140, 488, 280, 30);
        const gradRubi = ctx.createLinearGradient(-244, -140, 244, 140);
        gradRubi.addColorStop(0, '#7F1D1D');
        gradRubi.addColorStop(0.5, '#DC2626');
        gradRubi.addColorStop(1, '#991B1B');
        ctx.fillStyle = gradRubi;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();

        desenharRetanguloArredondado(ctx, -160, -118, 320, 40, 20);
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        desenharDiamante(-128, -98, 24);
        desenharDiamante(128, -98, 24);
        ctx.fillStyle = '#7F1D1D';
        desenharLinhaUnicaAjustada('MAIS COMPLETO', 0, -98, 216, 21, 14);

        desenharDiamante(-172, -34, 42);
        ctx.fillStyle = '#FFFFFF';
        desenharLinhaUnicaAjustada('PLANO RUBI', 20, -34, 320, 44, 26);

        desenharRetanguloArredondado(ctx, -206, 8, 412, 52, 16);
        ctx.fillStyle = '#FFF1F2';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#991B1B';
        desenharLinhaUnicaAjustada('12 MESES - MAIS COMPLETO', 0, 34, 388, 25, 16);

        ctx.fillStyle = '#FFFFFF';
        desenharLinhaUnicaAjustada('Vídeos, Catálogo e Anúncios completos', 0, 86, 444, 18, 12);

        ctx.fillStyle = '#FEF08A';
        desenharLinhaUnicaAjustada('Máxima visibilidade em toda Indaiatuba', 0, 116, 444, 15, 11);
        ctx.restore();
      } else {
        // Cena fiel ao texto da pessoa (ex.: Vagas de Emprego, Promoção, Comunicado)
        desenharLogoGrandeLimpa({
          cx: W / 2,
          cy: 162,
          largura: 468,
          altura: 112,
          alpha: 1,
          escala: 1,
          modo: 'cabecalho',
        });

        const animCard = easeOutBack(localMs / 400);
        ctx.save();
        ctx.globalAlpha = easeOutCubic(localMs / 260);
        ctx.translate(W / 2, 504);
        ctx.scale(0.9 + 0.1 * animCard, 0.9 + 0.1 * animCard);

        desenharRetanguloArredondado(ctx, -238, -250, 476, 500, 32);
        const gradDest = ctx.createLinearGradient(-238, -250, 238, 250);
        if (ehEmprego) {
          gradDest.addColorStop(0, '#0F2D5C');
          gradDest.addColorStop(0.6, '#1D4ED8');
          gradDest.addColorStop(1, '#065F46');
        } else {
          gradDest.addColorStop(0, '#0B3D24');
          gradDest.addColorStop(1, '#14532D');
        }
        ctx.fillStyle = gradDest;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();

        if (ehEmprego) {
          desenharIconeMaletaEmprego(0, -172, 66);
        }

        const destaqueTexto =
          (preco && preco.toLowerCase() !== 'condição especial' ? preco : '') ||
          titulo ||
          comercioNome;
        const yPillDest = ehEmprego ? -102 : -180;
        desenharRetanguloArredondado(ctx, -210, yPillDest, 420, 74, 18);
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        desenharTextoGrandeBloco(destaqueTexto.toUpperCase(), 0, yPillDest + 37, 392, 60, {
          fontMax: 24,
          fontMin: 13,
          maxLinhas: 2,
          cor: '#0F172A',
        });

        const yCentroCorpo = ehEmprego ? 82 : 48;
        const hCorpo = ehEmprego ? 240 : 300;
        const textoResumo =
          partesExibir.length > 1
            ? partesExibir[partesExibir.length - 1]
            : texto || titulo || comercioNome;
        desenharTextoGrandeBloco(textoResumo, 0, yCentroCorpo, 420, hCorpo, {
          fontMax: 32,
          fontMin: 15,
          maxLinhas: 6,
          cor: '#FFFFFF',
        });
        ctx.restore();
      }
    }

    // Cena 4 (8.2s - 10.0s): Fechamento contextual seguindo o texto
    if (elapsedMs >= 8200) {
      const localMs = elapsedMs - 8200;
      const animFinal = easeOutBack(localMs / 500);
      const pulso = 1 + Math.sin((localMs / 1000) * Math.PI * 3.5) * 0.022;

      desenharLogoGrandeLimpa({
        cx: W / 2,
        cy: 196,
        largura: 472,
        altura: 184,
        alpha: 1,
        escala: 1,
        modo: 'destaque',
      });

      const ctaCy = exibirWhatsapp ? 472 : 528;
      const ctaH = exibirWhatsapp ? 290 : 356;

      ctx.save();
      ctx.translate(W / 2, ctaCy);
      ctx.scale((0.86 + 0.14 * animFinal) * pulso, (0.86 + 0.14 * animFinal) * pulso);
      desenharRetanguloArredondado(ctx, -236, -ctaH / 2, 472, ctaH, 32);
      const gradCta = ctx.createLinearGradient(-236, -ctaH / 2, 236, ctaH / 2);
      if (ehEmprego) {
        gradCta.addColorStop(0, '#123366');
        gradCta.addColorStop(1, '#065F46');
      } else {
        gradCta.addColorStop(0, '#047857');
        gradCta.addColorStop(1, '#065F46');
      }
      ctx.fillStyle = gradCta;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      desenharLinhaUnicaAjustada(
        fechamento.linha1,
        0,
        exibirWhatsapp ? -58 : -68,
        424,
        46,
        24
      );

      ctx.fillStyle = '#FACC15';
      desenharLinhaUnicaAjustada(
        fechamento.linha2,
        0,
        exibirWhatsapp ? 10 : 6,
        424,
        46,
        22
      );

      ctx.fillStyle = '#ECFDF5';
      desenharTextoGrandeBloco(fechamento.sub, 0, exibirWhatsapp ? 84 : 96, 420, 68, {
        fontMax: 20,
        fontMin: 13,
        maxLinhas: 2,
        cor: '#ECFDF5',
      });
      ctx.restore();

      if (exibirWhatsapp && whatsapp) {
        ctx.save();
        desenharRetanguloArredondado(ctx, 48, 650, W - 96, 66, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#16A34A';
        ctx.stroke();
        ctx.fillStyle = '#065F46';
        desenharLinhaUnicaAjustada(`WhatsApp: ${whatsapp}`, W / 2, 683, W - 128, 24, 14);
        ctx.restore();
      }
    }

    // Rodapé + barra de progresso
    const textoRodape = 'INDAIÁ NEWS - Indaiatuba ligada 24h para você, com você sempre';
    let fontRodape = 15;
    while (fontRodape > 11) {
      ctx.font = `bold ${fontRodape}px "${FONT_FAMILY}", sans-serif`;
      if (ctx.measureText(textoRodape).width <= W - 36) break;
      fontRodape -= 0.5;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = `bold ${fontRodape}px "${FONT_FAMILY}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoRodape, W / 2, 874);

    desenharRetanguloArredondado(ctx, 44, 906, W - 88, 10, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();

    desenharRetanguloArredondado(ctx, 44, 906, Math.max(10, (W - 88) * t), 10, 5);
    ctx.fillStyle = '#FACC15';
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

  const limparNeuws = (s: string) => {
    if (!s) return '';
    const sanitizado = sanitizarTextoPortuguesComAcento(s);
    return corrigirMarcaIndaiaNews(sanitizado);
  };

  const comercioNome = limparNeuws(String(params.comercioNome || '').trim()) || 'INDAIÁ NEWS';
  const texto = limparNeuws(
    String(params.texto || '').trim() ||
      String(params.titulo || '').trim() ||
      `Confira no ${comercioNome}!`
  );
  const titulo = limparNeuws(String(params.titulo || '').trim() || '');
  const preco = limparNeuws(String(params.preco || '').trim() || '');
  const whatsapp = String(params.whatsapp || '').trim() || '';
  const exibirWhatsapp =
    Boolean(params.mostrarWhatsapp) || /\b(whats\s*app|whatsapp|zap)\b/i.test(texto);

  const temVoz = Boolean(params.vozAudioBuffer && params.vozAudioBuffer.length > 200);
  const precisaAudio = params.trilhaAudio !== 'sem_audio' || temVoz;

  const tmpDir = os.tmpdir();
  const baseId = `rubi-srv-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const arquivosTemp: string[] = [];

  try {
    // Sempre carrega a logo anexada pelo usuário (mesmo quando o nome é INDAIÁ NEWS)
    const [imgLogo] = await Promise.all([carregarLogoSegura(params.logoFoto)]);

    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');
    const tipoVideoEfetivo: TipoVideoPortal =
      params.tipoVideo === 'promocao' ||
      params.tipoVideo === 'institucional' ||
      params.tipoVideo === 'produto'
        ? params.tipoVideo
        : 'animado';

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
      exibirWhatsapp,
      tipoVideo: tipoVideoEfetivo,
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
    let atempoVoz = 1;
    if (temVoz && params.vozAudioBuffer) {
      const extVoz = params.vozExtensao || 'mp3';
      vozPath = path.join(tmpDir, `${baseId}-voz.${extVoz}`);
      arquivosTemp.push(vozPath);
      fs.writeFileSync(vozPath, params.vozAudioBuffer);

      try {
        const probeVoz = await execFileAsync(
          params.ffmpegPath,
          ['-i', vozPath, '-f', 'null', '-'],
          { timeout: 6000, maxBuffer: 1024 * 1024 }
        ).catch((err: { stderr?: string }) => ({ stderr: String(err?.stderr || '') }));
        const mDur = /Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(
          String(probeVoz.stderr || '')
        );
        if (mDur) {
          const durVozS = Number(mDur[1]) * 3600 + Number(mDur[2]) * 60 + Number(mDur[3]);
          if (durVozS > DURACAO_S - 0.65 && durVozS < 20) {
            atempoVoz = Math.min(1.6, Math.max(1.0, durVozS / (DURACAO_S - 0.85)));
          }
        }
      } catch {
        // segue com atempo padrão 1.0
      }
    }

    const filtroTempoVoz =
      atempoVoz > 1.03 ? `,atempo=${atempoVoz.toFixed(3)}` : '';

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
        `[1:a]aresample=44100,volume=0.36[m];[2:a]aresample=44100${filtroTempoVoz},adelay=200|200,volume=1.85[v];[m][v]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95,afade=t=out:st=${Math.max(
          0.5,
          DURACAO_S - 0.45
        ).toFixed(2)}:d=0.40[aout]`,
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
        `[1:a]aresample=44100${filtroTempoVoz},adelay=200|200,apad=whole_dur=${DURACAO_S},alimiter=limit=0.95[aout]`,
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
