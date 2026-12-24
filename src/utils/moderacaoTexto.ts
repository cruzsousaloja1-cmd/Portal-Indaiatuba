export interface ResultadoModeracaoLocal {
  permitido: boolean;
  motivo?: string;
}

function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/!/g, 'i');
}

function compactarSeparadores(texto: string): string {
  return texto
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactarTotal(texto: string): string {
  return texto.replace(/[^a-z0-9]/g, '').replace(/(.)\1{2,}/g, '$1');
}

const TERMOS_OFENSIVOS = [
  'porra',
  'caralho',
  'karalho',
  'foda',
  'foder',
  'foda-se',
  'fodase',
  'fudido',
  'fudida',
  'fuder',
  'merda',
  'bosta',
  'cacete',
  'desgracado',
  'desgracada',
  'arrombado',
  'arrombada',
  'otario',
  'otaria',
  'idiota',
  'imbecil',
  'retardado',
  'retardada',
  'babaca',
  'corno',
  'corna',
  'vagabundo',
  'vagabunda',
  'pilantra',
  'safado',
  'safada',
  'canalha',
  'escroto',
  'escrota',
  'trouxa',
  'cuzao',
  'cuzona',
  'puta',
  'puto',
  'piranha',
  'vadia',
  'cadela',
  'fdp',
  'vsf',
  'tnc',
  'pqp',
  'krl',
  'macaco',
  'pretoimundo',
  'pretosujo',
  'crioulo',
  'boiola',
  'viado',
  'bicha',
  'sapatona',
  'traveco',
  'aleijado',
  'aleijada',
  'estuprador',
  'estuprar',
  'pedofilo',
  'nazista',
  'hitler',
  'matarvoce',
  'voutematar',
  'voutebater',
  'voutepegar',
  'suicida',
  'semata',
  'semate',
  'lixo humano',
];

const FRASES_OFENSIVAS_COMPACTAS = [
  'filhodaputa',
  'filhadaputa',
  'vaiproinferno',
  'vaotomarnocu',
  'vaitomarnocu',
  'tomarnocu',
  'vaisefoder',
  'vaisefuder',
  'voutematar',
  'voutebater',
  'voutepegar',
  'vouacabarcomvoce',
  'pretoimundo',
  'pretosujo',
  'macacovelho',
  'lixohumano',
];

export function verificarXingamentoOuOfensaLocal(texto: string): ResultadoModeracaoLocal {
  const limpo = (texto || '').trim();
  if (!limpo) return { permitido: true };

  const norm = normalizarTexto(limpo);
  const palavras = compactarSeparadores(norm).split(' ').filter(Boolean);
  const compacto = compactarTotal(norm);

  for (const palavra of palavras) {
    const semRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (TERMOS_OFENSIVOS.includes(palavra) || TERMOS_OFENSIVOS.includes(semRep)) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: não são permitidos xingamentos, palavrões ou ofensas na Voz do Povo.',
      };
    }
  }

  const semEspacosEntreLetras = norm.replace(/\b([a-z])(?:\s+(?=[a-z]\b))+/g, '$1');
  const palavrasJuntadas = compactarSeparadores(semEspacosEntreLetras).split(' ').filter(Boolean);
  for (const palavra of palavrasJuntadas) {
    const semRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (TERMOS_OFENSIVOS.includes(palavra) || TERMOS_OFENSIVOS.includes(semRep)) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: não são permitidos xingamentos, palavrões ou ofensas disfarçadas na Voz do Povo.',
      };
    }
  }

  for (const frase of FRASES_OFENSIVAS_COMPACTAS) {
    if (compacto.includes(frase)) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: linguagem ofensiva ou ameaça detectada. Reescreva com respeito.',
      };
    }
  }

  return { permitido: true };
}
