import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Check, Move, RotateCcw, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface AjustadorFotoModalProps {
  imagemUrl: string;
  titulo?: string;
  /** Proporção largura / altura do recorte (padrão 16/10 = card do Portal) */
  aspecto?: number;
  /** Largura máxima da imagem final salva */
  larguraSaida?: number;
  qualidade?: number;
  onCancelar: () => void;
  onConfirmar: (dataUrlRecortada: string) => void;
}

interface Dimensoes {
  w: number;
  h: number;
}

export function lerArquivoImagemDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler a imagem selecionada.'));
      }
    };
    reader.onerror = () => reject(new Error('Erro ao abrir o arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

function distanciaToques(t1: React.Touch, t2: React.Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

/**
 * Editor visual simples para posicionar e aproximar/afastar fotos:
 * - Arrastar com dedo ou mouse
 * - Pinça (dois dedos) no celular
 * - Barra de zoom (1x até 3x)
 * - Prévia exatamente como vai aparecer no card, sem esticar nem deformar
 */
export const AjustadorFotoModal: React.FC<AjustadorFotoModalProps> = ({
  imagemUrl,
  titulo = 'Ajustar foto do card',
  aspecto = 16 / 10,
  larguraSaida = 1280,
  qualidade = 0.86,
  onCancelar,
  onConfirmar,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [imgDim, setImgDim] = useState<Dimensoes | null>(null);
  const [frameDim, setFrameDim] = useState<Dimensoes>({ w: 320, h: Math.round(320 / aspecto) });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const arrastoRef = useRef<{
    ativo: boolean;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  }>({ ativo: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });

  const pincaRef = useRef<{
    ativa: boolean;
    distInicial: number;
    zoomInicial: number;
  }>({ ativa: false, distInicial: 0, zoomInicial: 1 });

  const medirFrame = useCallback(() => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setFrameDim({ w: rect.width, h: rect.height });
    }
  }, []);

  useEffect(() => {
    medirFrame();
    window.addEventListener('resize', medirFrame);
    return () => window.removeEventListener('resize', medirFrame);
  }, [medirFrame]);

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setErro('');
  }, [imagemUrl]);

  const calcularBaseCover = useCallback((): { baseW: number; baseH: number } => {
    if (!imgDim || imgDim.w <= 0 || imgDim.h <= 0) {
      return { baseW: frameDim.w, baseH: frameDim.h };
    }
    const imgRatio = imgDim.w / imgDim.h;
    const frameRatio = frameDim.w / frameDim.h;
    if (imgRatio > frameRatio) {
      const baseH = frameDim.h;
      const baseW = baseH * imgRatio;
      return { baseW, baseH };
    }
    const baseW = frameDim.w;
    const baseH = baseW / imgRatio;
    return { baseW, baseH };
  }, [imgDim, frameDim]);

  const limitarOffset = useCallback(
    (nx: number, ny: number, z: number) => {
      const { baseW, baseH } = calcularBaseCover();
      const maxX = Math.max(0, (baseW * z - frameDim.w) / 2);
      const maxY = Math.max(0, (baseH * z - frameDim.h) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, nx)),
        y: Math.max(-maxY, Math.min(maxY, ny)),
      };
    },
    [calcularBaseCover, frameDim]
  );

  const alterarZoom = useCallback(
    (novoZoomRaw: number) => {
      const z = Math.max(1, Math.min(3, novoZoomRaw));
      setZoom(z);
      setOffset((prev) => limitarOffset(prev.x, prev.y, z));
    },
    [limitarOffset]
  );

  const aoCarregarImagem = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    setImgDim({ w: el.naturalWidth || 1, h: el.naturalHeight || 1 });
    medirFrame();
  };

  const iniciarPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pincaRef.current.ativa) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastoRef.current = {
      ativo: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offset.x,
      baseY: offset.y,
    };
  };

  const moverPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastoRef.current.ativo || pincaRef.current.ativa) return;
    const dx = e.clientX - arrastoRef.current.startX;
    const dy = e.clientY - arrastoRef.current.startY;
    setOffset(limitarOffset(arrastoRef.current.baseX + dx, arrastoRef.current.baseY + dy, zoom));
  };

  const finalizarPointer = () => {
    arrastoRef.current.ativo = false;
  };

  const aoTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      arrastoRef.current.ativo = false;
      pincaRef.current = {
        ativa: true,
        distInicial: Math.max(1, distanciaToques(e.touches[0], e.touches[1])),
        zoomInicial: zoom,
      };
    }
  };

  const aoTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pincaRef.current.ativa) {
      const dist = distanciaToques(e.touches[0], e.touches[1]);
      const fator = dist / pincaRef.current.distInicial;
      alterarZoom(pincaRef.current.zoomInicial * fator);
    }
  };

  const aoTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pincaRef.current.ativa = false;
    }
  };

  const resetar = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const confirmar = () => {
    const img = imgRef.current;
    if (!img || !imgDim || imgDim.w <= 0 || imgDim.h <= 0) {
      setErro('Aguarde a imagem carregar antes de salvar.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      const { baseW, baseH } = calcularBaseCover();
      const dispW = baseW * zoom;
      const dispH = baseH * zoom;

      // Posição visível do frame dentro da imagem exibida
      const imgLeft = frameDim.w / 2 + offset.x - dispW / 2;
      const imgTop = frameDim.h / 2 + offset.y - dispH / 2;

      const scaleX = imgDim.w / dispW;
      const scaleY = imgDim.h / dispH;

      const srcX = Math.max(0, -imgLeft * scaleX);
      const srcY = Math.max(0, -imgTop * scaleY);
      const srcW = Math.min(imgDim.w - srcX, frameDim.w * scaleX);
      const srcH = Math.min(imgDim.h - srcY, frameDim.h * scaleY);

      const outW = Math.max(320, Math.round(larguraSaida));
      const outH = Math.max(200, Math.round(outW / aspecto));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Não foi possível preparar a imagem recortada.');
      }
      ctx.fillStyle = '#0B3D24';
      ctx.fillRect(0, 0, outW, outH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

      const dataUrl = canvas.toDataURL('image/jpeg', qualidade);
      onConfirmar(dataUrl);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a foto. Tente enviar outra imagem do aparelho.'
      );
    } finally {
      setSalvando(false);
    }
  };

  const { baseW, baseH } = calcularBaseCover();

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
    >
      <div className="w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[94vh]">
        <div className="px-4 py-3.5 bg-[#0B3D24] text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black leading-tight truncate">{titulo}</h3>
            <p className="text-xs font-semibold text-emerald-100/90 flex items-center gap-1 mt-0.5">
              <Move className="w-3.5 h-3.5 shrink-0" />
              <span>Arraste para posicionar e use dois dedos ou a barra para dar zoom</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelar}
            aria-label="Cancelar ajuste"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Moldura exata do card */}
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold text-slate-600 uppercase tracking-wide">
              Assim vai aparecer no card (sem bordas vazias)
            </p>
            <div
              ref={frameRef}
              onPointerDown={iniciarPointer}
              onPointerMove={moverPointer}
              onPointerUp={finalizarPointer}
              onPointerCancel={finalizarPointer}
              onTouchStart={aoTouchStart}
              onTouchMove={aoTouchMove}
              onTouchEnd={aoTouchEnd}
              style={{ aspectRatio: `${aspecto}` }}
              className="relative w-full overflow-hidden rounded-2xl bg-slate-900 border-2 border-emerald-600 shadow-inner touch-none select-none cursor-grab active:cursor-grabbing"
            >
              <img
                ref={imgRef}
                src={imagemUrl}
                alt="Prévia do recorte"
                crossOrigin="anonymous"
                draggable={false}
                onLoad={aoCarregarImagem}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: `${baseW * zoom}px`,
                  height: `${baseH * zoom}px`,
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                }}
                className="pointer-events-none select-none"
              />
            </div>
          </div>

          {/* Controle de Zoom */}
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => alterarZoom(zoom - 0.15)}
              aria-label="Afastar zoom"
              className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(e) => alterarZoom(Number(e.target.value))}
              aria-label="Zoom da foto"
              className="flex-1 accent-emerald-700 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => alterarZoom(zoom + 0.15)}
              aria-label="Aproximar zoom"
              className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <span className="text-xs font-black text-slate-700 tabular-nums w-10 text-right shrink-0">
              {zoom.toFixed(1)}x
            </span>
            <button
              type="button"
              onClick={resetar}
              title="Centralizar"
              className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {erro && (
            <p className="text-xs sm:text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {erro}
            </p>
          )}
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancelar}
            disabled={salvando}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-bold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            disabled={salvando || !imgDim}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <Check className="w-4 h-4" />
            <span>{salvando ? 'Aplicando...' : 'Usar esta foto'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export interface CampoFotoFullBleedProps {
  label?: string;
  sublabel?: string;
  foto: string;
  onChange: (novaFoto: string) => void;
  /** Proporção do retângulo grande (padrão 16/10) */
  aspecto?: number;
  larguraSaida?: number;
  textoBotaoVazio?: string;
  desabilitado?: boolean;
  onErro?: (msg: string) => void;
}

/**
 * Campo reutilizável com prévia retangular grande em toda a largura,
 * foto preenchendo 100% da largura e altura (sem círculo pequeno no meio)
 * e abertura automática do ajustador com arrastar + zoom ao enviar a foto.
 */
export const CampoFotoFullBleed: React.FC<CampoFotoFullBleedProps> = ({
  label = 'Foto ou logo (preenche todo o card)',
  sublabel = 'Ao enviar, arraste e use o zoom para escolher o melhor enquadramento.',
  foto,
  onChange,
  aspecto = 16 / 10,
  larguraSaida = 1280,
  textoBotaoVazio = 'Enviar foto',
  desabilitado = false,
  onErro,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [imagemParaAjustar, setImagemParaAjustar] = useState<string | null>(null);
  const [erroLocal, setErroLocal] = useState('');

  const aoSelecionar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    setErroLocal('');
    try {
      const dataUrl = await lerArquivoImagemDataUrl(arq);
      setImagemParaAjustar(dataUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível ler a imagem.';
      setErroLocal(msg);
      onErro?.(msg);
    }
  };

  return (
    <div className="space-y-2 w-full">
      {label && (
        <div className="flex flex-wrap items-baseline justify-between gap-1">
          <span className="text-sm font-extrabold text-slate-900">{label}</span>
          {sublabel && <span className="text-xs font-medium text-slate-600">{sublabel}</span>}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={desabilitado}
        onChange={(e) => void aoSelecionar(e)}
        className="sr-only"
      />

      {foto ? (
        <div className="space-y-2 w-full">
          <div
            style={{ aspectRatio: `${aspecto}` }}
            className="relative w-full rounded-2xl overflow-hidden border-2 border-emerald-600 bg-slate-900 shadow-sm"
          >
            <img
              src={foto}
              alt="Prévia da foto"
              draggable={false}
              className="w-full h-full object-cover object-center block"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={desabilitado}
              onClick={() => setImagemParaAjustar(foto)}
              className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Move className="w-4 h-4" />
              <span>Ajustar posição / zoom</span>
            </button>
            <button
              type="button"
              disabled={desabilitado}
              onClick={() => inputRef.current?.click()}
              className="min-h-[42px] px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-4 h-4 text-emerald-700" />
              <span>Trocar foto</span>
            </button>
            <button
              type="button"
              disabled={desabilitado}
              onClick={() => {
                setErroLocal('');
                onChange('');
              }}
              className="min-h-[42px] px-3.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Remover</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={desabilitado}
          onClick={() => inputRef.current?.click()}
          style={{ aspectRatio: `${aspecto}` }}
          className="w-full rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/70 hover:bg-emerald-100/70 transition-colors flex flex-col items-center justify-center gap-2 p-4 text-emerald-950 cursor-pointer disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
            <Camera className="w-6 h-6" />
          </div>
          <span className="text-sm sm:text-base font-black">{textoBotaoVazio}</span>
          <span className="text-xs font-semibold text-emerald-900/80 text-center max-w-xs">
            A foto preenche todo o card sem bordas vazias e você pode ajustar o enquadramento.
          </span>
        </button>
      )}

      {erroLocal && (
        <p className="text-xs font-bold text-red-700">{erroLocal}</p>
      )}

      {imagemParaAjustar && (
        <AjustadorFotoModal
          imagemUrl={imagemParaAjustar}
          titulo="Ajustar foto"
          aspecto={aspecto}
          larguraSaida={larguraSaida}
          onCancelar={() => setImagemParaAjustar(null)}
          onConfirmar={(recortada) => {
            setImagemParaAjustar(null);
            onChange(recortada);
          }}
        />
      )}
    </div>
  );
};
