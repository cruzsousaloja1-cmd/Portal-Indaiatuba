import React, { useEffect, useState } from 'react';

interface AvatarUsuarioProps {
  nome?: string;
  foto?: string;
  tamanho?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const TAMANHOS: Record<NonNullable<AvatarUsuarioProps['tamanho']>, string> = {
  sm: 'w-9 h-9 text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-20 h-20 text-3xl',
};

export const AvatarUsuario: React.FC<AvatarUsuarioProps> = ({
  nome = '',
  foto,
  tamanho = 'md',
  className = '',
}) => {
  const [erroImagem, setErroImagem] = useState(false);

  useEffect(() => {
    setErroImagem(false);
  }, [foto]);

  const inicial = (nome || 'U').trim().charAt(0).toUpperCase() || 'U';
  const tamanhoClasse = TAMANHOS[tamanho];
  const fotoValida = typeof foto === 'string' && foto.trim().length > 0 && !erroImagem;

  if (fotoValida) {
    return (
      <img
        src={foto.trim()}
        alt={nome ? `Foto de ${nome}` : 'Foto de perfil'}
        onError={() => setErroImagem(true)}
        referrerPolicy="no-referrer"
        className={`${tamanhoClasse} rounded-full object-cover border-2 border-emerald-600 shadow-sm shrink-0 bg-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={nome ? `Avatar de ${nome}` : 'Avatar do usuário'}
      className={`${tamanhoClasse} rounded-full bg-gradient-to-br from-emerald-700 to-emerald-900 text-white font-black flex items-center justify-center border-2 border-emerald-500 shadow-sm shrink-0 select-none ${className}`}
    >
      {inicial}
    </div>
  );
};
