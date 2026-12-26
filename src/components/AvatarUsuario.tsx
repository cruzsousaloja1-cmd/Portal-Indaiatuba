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
      <div
        className={`${tamanhoClasse} relative rounded-full overflow-hidden border-2 border-emerald-600 shadow-sm shrink-0 bg-[#0B3D24] flex items-center justify-center ${className}`}
      >
        <img
          src={foto.trim()}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-35 pointer-events-none"
        />
        <div className="relative z-10 w-full h-full p-[14%] flex items-center justify-center">
          <img
            src={foto.trim()}
            alt={nome ? `Foto de ${nome}` : 'Foto de perfil'}
            draggable={false}
            onError={() => setErroImagem(true)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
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
