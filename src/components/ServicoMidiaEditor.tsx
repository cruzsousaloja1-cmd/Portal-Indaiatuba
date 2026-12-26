import React, { useRef, useState } from 'react';
import {
  Camera,
  Film,
  Loader2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';

export const MAX_FOTOS_SERVICO = 4;
export const MAX_VIDEO_SEGUNDOS = 60;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MAX_FOTO_RAW_BYTES = 10 * 1024 * 1024;

export function normalizarFotosServicoCliente(servico: {
  foto?: string;
  fotos?: string[];
}): string[] {
  const lista: string[] = [];
  if (Array.isArray(servico.fotos)) {
    for (const item of servico.fotos) {
      if (typeof item === 'string' && item.trim() && !lista.includes(item.trim())) {
        lista.push(item.trim());
        if (lista.length >= MAX_FOTOS_SERVICO) break;
      }
    }
  }
  if (lista.length === 0 && typeof servico.foto === 'string' && servico.foto.trim()) {
    lista.push(servico.foto.trim());
  }
  return lista;
}

export async function comprimirFotoServico(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Escolha apenas arquivos de imagem (JPG, PNG ou WebP).');
  }
  if (file.size > MAX_FOTO_RAW_BYTES) {
    throw new Error('Uma das fotos é muito grande. Escolha imagens de até 10 MB.');
  }

  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 960;
        const escala = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * escala));
        canvas.height = Math.max(1, Math.round(img.height * escala));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const comprimida = canvas.toDataURL('image/jpeg', 0.78);
        resolve(comprimida);
      } catch {
        reject(new Error('Falha ao comprimir a imagem. Tente outra foto.'));
      }
    };
    img.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
    img.src = src;
  });
}

function lerDuracaoVideo(file: File): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    let finalizado = false;

    const limpar = () => {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const timer = window.setTimeout(() => {
      if (finalizado) return;
      finalizado = true;
      limpar();
      reject(new Error('Não foi possível ler a duração do vídeo. Tente um arquivo MP4 ou WebM.'));
    }, 10000);

    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      if (finalizado) return;
      finalizado = true;
      window.clearTimeout(timer);
      const dur = video.duration;
      limpar();
      if (!Number.isFinite(dur) || dur <= 0) {
        reject(new Error('Não foi possível identificar a duração do vídeo.'));
        return;
      }
      resolve(dur);
    };
    video.onerror = () => {
      if (finalizado) return;
      finalizado = true;
      window.clearTimeout(timer);
      limpar();
      reject(new Error('Formato de vídeo não suportado. Use MP4 ou WebM.'));
    };
    video.src = objectUrl;
  });
}

export async function validarVideoServico(
  file: File
): Promise<{ dataUrl: string; duracaoSeg: number }> {
  const mime = (file.type || '').toLowerCase();
  const nomeLower = (file.name || '').toLowerCase();
  const ehVideo =
    mime.startsWith('video/') ||
    nomeLower.endsWith('.mp4') ||
    nomeLower.endsWith('.webm') ||
    nomeLower.endsWith('.mov');
  if (!ehVideo) {
    throw new Error('Escolha um arquivo de vídeo válido (MP4, WebM ou MOV).');
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error('O vídeo é muito grande (máximo 25 MB). Envie um vídeo mais curto ou menor.');
  }

  const duracao = await lerDuracaoVideo(file);
  if (duracao > MAX_VIDEO_SEGUNDOS + 0.5) {
    throw new Error(
      `O vídeo tem ${Math.round(duracao)} segundos. O limite é de até ${MAX_VIDEO_SEGUNDOS} segundos.`
    );
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de vídeo.'));
    reader.readAsDataURL(file);
  });

  return {
    dataUrl,
    duracaoSeg: Math.min(MAX_VIDEO_SEGUNDOS, Math.max(1, Math.round(duracao))),
  };
}

export async function comprimirFotoProfissional(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Escolha apenas arquivos de imagem (JPG, PNG ou WebP).');
  }
  if (file.size > MAX_FOTO_RAW_BYTES) {
    throw new Error('A foto é muito grande. Escolha uma imagem de até 10 MB.');
  }

  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = Math.min(img.width, img.height);
        const sx = Math.max(0, Math.floor((img.width - size) / 2));
        const sy = Math.max(0, Math.floor((img.height - size) / 2));
        const dimFinal = Math.min(512, Math.max(1, size));
        const canvas = document.createElement('canvas');
        canvas.width = dimFinal;
        canvas.height = dimFinal;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, sx, sy, size, size, 0, 0, dimFinal, dimFinal);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        reject(new Error('Falha ao processar a foto do profissional. Tente outra imagem.'));
      }
    };
    img.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
    img.src = src;
  });
}

const CORES_AVATAR_PROFISSIONAL = [
  'bg-[#123366] text-white',
  'bg-emerald-700 text-white',
  'bg-indigo-700 text-white',
  'bg-teal-700 text-white',
  'bg-amber-600 text-white',
  'bg-rose-700 text-white',
  'bg-sky-700 text-white',
  'bg-purple-700 text-white',
];

function corAvatarPorNome(nome: string): string {
  const limpo = (nome || '').trim().toUpperCase();
  if (!limpo) return CORES_AVATAR_PROFISSIONAL[0];
  let soma = 0;
  for (let i = 0; i < limpo.length; i += 1) {
    soma = (soma * 31 + limpo.charCodeAt(i)) >>> 0;
  }
  return CORES_AVATAR_PROFISSIONAL[soma % CORES_AVATAR_PROFISSIONAL.length];
}

function inicialDoNome(nome: string): string {
  const limpo = (nome || '').trim();
  if (!limpo) return '?';
  return limpo.charAt(0).toUpperCase();
}

interface AvatarProfissionalProps {
  nome: string;
  foto?: string;
  tamanho?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const AvatarProfissional: React.FC<AvatarProfissionalProps> = ({
  nome,
  foto,
  tamanho = 'md',
  className = '',
}) => {
  const [erroFoto, setErroFoto] = useState(false);

  const classesTamanho =
    tamanho === 'sm'
      ? 'w-9 h-9 text-sm'
      : tamanho === 'lg'
        ? 'w-14 h-14 text-xl'
        : tamanho === 'xl'
          ? 'w-20 h-20 text-3xl'
          : 'w-11 h-11 text-base';

  const temFoto = Boolean(foto && foto.trim()) && !erroFoto;

  if (temFoto) {
    return (
      <div
        className={`${classesTamanho} relative rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0 bg-[#0B3D24] flex items-center justify-center ${className}`}
      >
        <img
          src={foto}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-35 pointer-events-none"
        />
        <div className="relative z-10 w-full h-full p-[14%] flex items-center justify-center">
          <img
            src={foto}
            alt={`Foto de ${nome || 'profissional'}`}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setErroFoto(true)}
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label={`Inicial de ${nome || 'profissional'}`}
      className={`${classesTamanho} rounded-full font-black flex items-center justify-center shrink-0 select-none border-2 border-white shadow-sm ${corAvatarPorNome(nome)} ${className}`}
    >
      {inicialDoNome(nome)}
    </div>
  );
};

interface EditorFotoProfissionalProps {
  foto: string;
  onChange: (foto: string) => void;
  nome: string;
  desabilitado?: boolean;
}

export const EditorFotoProfissional: React.FC<EditorFotoProfissionalProps> = ({
  foto,
  onChange,
  nome,
  desabilitado = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState('');

  const aoSelecionar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErro('');
    setProcessando(true);
    try {
      const comprimida = await comprimirFotoProfissional(file);
      onChange(comprimida);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : 'Não foi possível carregar a foto.'
      );
    } finally {
      setProcessando(false);
    }
  };

  return (
    <div className="space-y-2.5 pb-4 border-b border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-black text-slate-900">
          Foto do profissional (opcional)
        </span>
        <span className="text-xs font-bold text-slate-600">
          1 foto redonda (rosto ou logo)
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <AvatarProfissional
          key={foto || 'sem-foto'}
          nome={nome}
          foto={foto || undefined}
          tamanho="xl"
          className="ring-2 ring-slate-200"
        />

        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              disabled={desabilitado || processando}
              onChange={(e) => void aoSelecionar(e)}
              className="sr-only"
            />
            <button
              type="button"
              disabled={desabilitado || processando}
              onClick={() => inputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {processando ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processando...</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span>
                    {foto ? 'Trocar' : 'Adicionar foto do rosto ou logo'}
                  </span>
                </>
              )}
            </button>

            {foto && (
              <button
                type="button"
                disabled={desabilitado || processando}
                onClick={() => {
                  setErro('');
                  onChange('');
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remover</span>
              </button>
            )}
          </div>
          <p className="text-xs text-slate-600 leading-snug">
            Separada das fotos do trabalho. Sem foto, aparece a inicial do seu nome em um círculo colorido.
          </p>
        </div>
      </div>

      {erro && (
        <div
          role="alert"
          className="p-2.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs sm:text-sm font-bold"
        >
          {erro}
        </div>
      )}
    </div>
  );
};

interface EditorMidiaServicoProps {
  fotos: string[];
  onFotosChange: (fotos: string[]) => void;
  videoUrl: string;
  videoDuracaoSeg?: number;
  onVideoChange: (videoUrl: string, duracaoSeg?: number) => void;
  desabilitado?: boolean;
  compacto?: boolean;
}

export const EditorMidiaServico: React.FC<EditorMidiaServicoProps> = ({
  fotos,
  onFotosChange,
  videoUrl,
  videoDuracaoSeg,
  onVideoChange,
  desabilitado = false,
  compacto = false,
}) => {
  const inputFotosRef = useRef<HTMLInputElement | null>(null);
  const inputVideoRef = useRef<HTMLInputElement | null>(null);

  const [processandoFotos, setProcessandoFotos] = useState(false);
  const [processandoVideo, setProcessandoVideo] = useState(false);
  const [erroMidia, setErroMidia] = useState('');

  const restantes = Math.max(0, MAX_FOTOS_SERVICO - fotos.length);

  const aoSelecionarFotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setErroMidia('');

    if (restantes <= 0) {
      setErroMidia(`Você já atingiu o limite de ${MAX_FOTOS_SERVICO} fotos.`);
      return;
    }

    const selecionadas = files.slice(0, restantes);
    const ignorouExcesso = files.length > restantes;

    setProcessandoFotos(true);
    try {
      const novas: string[] = [];
      for (const file of selecionadas) {
        const comprimida = await comprimirFotoServico(file);
        novas.push(comprimida);
      }
      onFotosChange([...fotos, ...novas].slice(0, MAX_FOTOS_SERVICO));
      if (ignorouExcesso) {
        setErroMidia(
          `Apenas as primeiras ${selecionadas.length} foto(s) foram adicionadas. O limite é ${MAX_FOTOS_SERVICO} fotos.`
        );
      }
    } catch (err) {
      setErroMidia(
        err instanceof Error ? err.message : 'Não foi possível processar as fotos.'
      );
    } finally {
      setProcessandoFotos(false);
    }
  };

  const removerFoto = (idx: number) => {
    setErroMidia('');
    onFotosChange(fotos.filter((_, i) => i !== idx));
  };

  const definirComoCapa = (idx: number) => {
    if (idx <= 0 || idx >= fotos.length) return;
    const escolhida = fotos[idx];
    const resto = fotos.filter((_, i) => i !== idx);
    onFotosChange([escolhida, ...resto]);
  };

  const aoSelecionarVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErroMidia('');
    setProcessandoVideo(true);
    try {
      const res = await validarVideoServico(file);
      onVideoChange(res.dataUrl, res.duracaoSeg);
    } catch (err) {
      setErroMidia(
        err instanceof Error ? err.message : 'Não foi possível carregar o vídeo.'
      );
    } finally {
      setProcessandoVideo(false);
    }
  };

  const removerVideo = () => {
    setErroMidia('');
    onVideoChange('', undefined);
  };

  return (
    <div className={compacto ? 'space-y-4' : 'space-y-5'}>
      {/* Fotos do trabalho (0 de 4) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#123366] shrink-0" />
            <span className="text-sm font-black text-slate-900">
              Fotos do seu trabalho
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-lg text-xs font-black tabular-nums ${
              fotos.length >= MAX_FOTOS_SERVICO
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-slate-100 text-slate-800'
            }`}
          >
            {fotos.length} de {MAX_FOTOS_SERVICO}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-snug">
          Adicione até {MAX_FOTOS_SERVICO} fotos da galeria. A foto marcada como{' '}
          <strong>Capa</strong> aparece no cartão principal.
        </p>

        {fotos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {fotos.map((src, idx) => {
              const ehCapa = idx === 0;
              return (
                <div
                  key={`foto-srv-${idx}-${src.slice(-16)}`}
                  className={`rounded-xl overflow-hidden bg-slate-50 flex flex-col justify-between ${
                    ehCapa
                      ? 'border-2 border-amber-400 shadow-xs'
                      : 'border border-slate-300'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                    <img
                      src={src}
                      alt={`Foto ${idx + 1} do trabalho`}
                      className="w-full h-full object-cover"
                    />
                    {ehCapa && (
                      <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black shadow-xs">
                        <Star className="w-3 h-3 fill-slate-950" />
                        <span>Capa</span>
                      </span>
                    )}
                  </div>
                  <div className="p-1.5 flex flex-col gap-1">
                    {!ehCapa && (
                      <button
                        type="button"
                        disabled={desabilitado || processandoFotos}
                        onClick={() => definirComoCapa(idx)}
                        className="w-full min-h-[30px] px-2 rounded-lg bg-[#123366] hover:bg-[#0F2D5C] text-white text-[11px] font-black cursor-pointer disabled:opacity-50"
                      >
                        Usar como capa
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={desabilitado || processandoFotos}
                      onClick={() => removerFoto(idx)}
                      className="w-full min-h-[30px] px-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputFotosRef}
            type="file"
            accept="image/*"
            multiple
            disabled={desabilitado || processandoFotos || restantes <= 0}
            onChange={(e) => void aoSelecionarFotos(e)}
            className="sr-only"
          />
          <button
            type="button"
            disabled={desabilitado || processandoFotos || restantes <= 0}
            onClick={() => inputFotosRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processandoFotos ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Comprimindo fotos...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>
                  {restantes === 0
                    ? 'Limite de 4 fotos atingido'
                    : fotos.length === 0
                      ? 'Adicionar fotos da galeria'
                      : `Adicionar mais fotos (${restantes} restante${restantes === 1 ? '' : 's'})`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Vídeo do trabalho (opcional, até 60s) */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#123366] shrink-0" />
            <span className="text-sm font-black text-slate-900">
              Vídeo do seu trabalho (opcional)
            </span>
          </div>
          <span className="text-xs font-bold text-slate-600">
            1 vídeo até {MAX_VIDEO_SEGUNDOS} segundos
          </span>
        </div>

        {videoUrl ? (
          <div className="rounded-xl border border-slate-300 bg-slate-950 overflow-hidden">
            <video
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
              className="w-full max-h-[260px] object-contain bg-black"
            />
            <div className="bg-slate-50 border-t border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">
                {videoDuracaoSeg
                  ? `Duração: ${videoDuracaoSeg} segundo${videoDuracaoSeg === 1 ? '' : 's'}`
                  : 'Vídeo pronto'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={desabilitado || processandoVideo}
                  onClick={() => inputVideoRef.current?.click()}
                  className="min-h-[34px] px-3 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-black cursor-pointer disabled:opacity-50"
                >
                  Trocar vídeo
                </button>
                <button
                  type="button"
                  disabled={desabilitado || processandoVideo}
                  onClick={removerVideo}
                  className="min-h-[34px] px-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir vídeo</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={desabilitado || processandoVideo}
            onClick={() => inputVideoRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {processandoVideo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Validando vídeo...</span>
              </>
            ) : (
              <>
                <Film className="w-4 h-4" />
                <span>Adicionar vídeo (até {MAX_VIDEO_SEGUNDOS}s)</span>
              </>
            )}
          </button>
        )}

        <input
          ref={inputVideoRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          disabled={desabilitado || processandoVideo}
          onChange={(e) => void aoSelecionarVideo(e)}
          className="sr-only"
        />
      </div>

      {erroMidia && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs sm:text-sm font-bold"
        >
          {erroMidia}
        </div>
      )}
    </div>
  );
};
