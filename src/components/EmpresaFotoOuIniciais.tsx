import React, { useEffect, useState } from 'react';

const CORES_FUNDO_EMPRESA = [
  'from-[#123366] via-[#1D4ED8] to-[#0284C7]',
  'from-[#9F1239] via-[#DC2626] to-[#EA580C]',
  'from-[#5B21B6] via-[#7C3AED] to-[#DB2777]',
  'from-[#B45309] via-[#D97706] to-[#E11D48]',
  'from-[#0F766E] via-[#0284C7] to-[#4338CA]',
  'from-[#BE185D] via-[#9333EA] to-[#2563EB]',
] as const;

const PREPOSICOES_IGNORAR = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'em', 'na', 'no', 'para']);

export function ehFotoEmpresaValida(foto?: string): boolean {
  const f = (foto || '').trim();
  if (!f) return false;
  const lower = f.toLowerCase();
  if (
    lower.startsWith('data:video/') ||
    lower.startsWith('blob:') ||
    /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(lower) ||
    lower.includes('/api/planos/video-rubi/')
  ) {
    return false;
  }
  return (
    lower.startsWith('data:image/') ||
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    f.startsWith('/')
  );
}

export function obterIniciaisEmpresa(nome?: string): string {
  const limpo = (nome || '')
    .trim()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ');
  if (!limpo) return 'EM';
  const palavras = limpo.split(' ').filter(Boolean);
  const significativas = palavras.filter((p) => !PREPOSICOES_IGNORAR.has(p.toLowerCase()));
  const base = significativas.length >= 2 ? significativas : palavras;
  if (base.length === 1) {
    return base[0].slice(0, 2).toUpperCase();
  }
  return `${base[0][0] || ''}${base[1][0] || ''}`.toUpperCase();
}

export function obterGradienteEmpresa(nome?: string): string {
  const texto = (nome || 'Empresa').trim();
  let hash = 0;
  for (let i = 0; i < texto.length; i++) {
    hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return CORES_FUNDO_EMPRESA[hash % CORES_FUNDO_EMPRESA.length];
}

interface EmpresaFotoOuIniciaisProps {
  foto?: string;
  nome: string;
  modo?: 'card' | 'avatar' | 'cover' | 'hero';
  className?: string;
  imgClassName?: string;
  tamanhoIniciais?: 'sm' | 'md' | 'lg' | 'xl';
  mostrarNomeAbaixo?: boolean;
}

export const EmpresaFotoOuIniciais: React.FC<EmpresaFotoOuIniciaisProps> = ({
  foto,
  nome,
  modo = 'card',
  className = '',
  imgClassName = '',
  tamanhoIniciais,
  mostrarNomeAbaixo = false,
}) => {
  const [erroImagem, setErroImagem] = useState(false);
  const fotoLimpa = (foto || '').trim();
  const podeMostrarFoto = ehFotoEmpresaValida(fotoLimpa) && !erroImagem;

  useEffect(() => {
    setErroImagem(false);
  }, [fotoLimpa]);

  if (podeMostrarFoto) {
    if (modo === 'avatar' || modo === 'cover') {
      return (
        <img
          src={fotoLimpa}
          alt={nome}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setErroImagem(true)}
          className={`w-full h-full object-cover ${imgClassName} ${className}`}
        />
      );
    }

    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={fotoLimpa}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none"
        />
        <img
          src={fotoLimpa}
          alt={nome}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setErroImagem(true)}
          className={`relative z-10 w-full h-full object-contain ${imgClassName}`}
        />
      </div>
    );
  }

  const iniciais = obterIniciaisEmpresa(nome);
  const gradiente = obterGradienteEmpresa(nome);

  const escalaTexto =
    tamanhoIniciais === 'sm'
      ? 'text-lg sm:text-xl'
      : tamanhoIniciais === 'md'
        ? 'text-2xl sm:text-3xl'
        : tamanhoIniciais === 'xl'
          ? 'text-5xl sm:text-6xl'
          : modo === 'avatar'
            ? 'text-xl sm:text-2xl'
            : modo === 'hero'
              ? 'text-5xl sm:text-6xl'
              : 'text-4xl sm:text-5xl';

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${gradiente} flex flex-col items-center justify-center gap-2 px-4 text-center text-white select-none relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -left-4 -top-4 w-16 h-16 rounded-full bg-white/10 pointer-events-none"
      />
      <span
        className={`relative z-10 font-black tracking-tight leading-none drop-shadow-sm ${escalaTexto}`}
      >
        {iniciais}
      </span>
      {mostrarNomeAbaixo && (
        <span className="relative z-10 text-sm sm:text-base font-extrabold text-white/95 line-clamp-2 max-w-[90%]">
          {nome}
        </span>
      )}
    </div>
  );
};
