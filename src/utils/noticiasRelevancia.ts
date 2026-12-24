export type RelevanciaLocalNivel = 2 | 1 | 0;

function normalizarTextoSimples(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Valida se uma URL de foto de notícia é realmente uma imagem editorial válida
 * e NÃO um banner de anunciante, corretora, logo genérica de compartilhamento ou pixel de rastreamento.
 */
export function ehImagemNoticiaValida(url?: string): boolean {
  const limpo = String(url || '').trim();
  if (!limpo) return false;
  const lower = limpo.toLowerCase();
  if (
    lower.startsWith('data:') ||
    lower.startsWith('blob:') ||
    lower.includes('/api/comercios/') ||
    lower.includes('/api/planos/')
  ) {
    return false;
  }
  if (!/^https?:\/\//i.test(limpo)) {
    return false;
  }

  const termosBloqueados = [
    'fb_share',
    'logo-compartilhamento',
    '/logo',
    'logo_',
    'logo-',
    '-logo.',
    '_logo.',
    'logo.png',
    'logo.jpg',
    'logo.jpeg',
    'logo.webp',
    'logo.svg',
    'cropped-cn-',
    '1x1',
    'pixel',
    'avatar',
    'favicon',
    'sprite',
    'lucia--',
    'anuncio',
    'publicidade',
    'propaganda',
    'patrocin',
    'banner',
    'corretora',
    'imobiliaria',
    'placeholder',
    'sem-foto',
    'semfoto',
    'no-image',
    'default-image',
    'ebc.png',
  ];

  for (const termo of termosBloqueados) {
    if (lower.includes(termo)) return false;
  }

  return true;
}

/**
 * Normaliza uma URL de imagem para detectar quando a mesma foto (banner/logo do site)
 * aparece repetida em 2 ou mais notícias distintas.
 */
export function chaveNormalizadaFotoNoticia(url?: string): string {
  const limpo = String(url || '').trim();
  if (!limpo) return '';
  try {
    const u = new URL(limpo);
    return `${u.hostname.toLowerCase().replace(/^www\./, '')}${u.pathname.toLowerCase()}`;
  } catch {
    return limpo.toLowerCase().split('?')[0] || '';
  }
}

export function coletarUrlsFotoRepetidas(
  noticias: ReadonlyArray<{ fotoUrl?: string }>
): Set<string> {
  const contagem = new Map<string, number>();
  for (const n of noticias) {
    const chave = chaveNormalizadaFotoNoticia(n.fotoUrl);
    if (!chave) continue;
    contagem.set(chave, (contagem.get(chave) || 0) + 1);
  }
  const repetidas = new Set<string>();
  for (const [chave, qtd] of contagem.entries()) {
    if (qtd >= 2) repetidas.add(chave);
  }
  return repetidas;
}

export function ehFotoPropriaNoticiaSeguro(
  url: string | undefined,
  fotosEmpresas?: Set<string>,
  fotosRepetidas?: Set<string>
): boolean {
  if (!ehImagemNoticiaValida(url)) return false;
  const limpo = String(url || '').trim();
  if (fotosEmpresas?.has(limpo)) return false;
  if (fotosRepetidas && fotosRepetidas.size > 0) {
    const chave = chaveNormalizadaFotoNoticia(limpo);
    if (chave && fotosRepetidas.has(chave)) return false;
  }
  return true;
}

/**
 * Classifica prioridade geográfica:
 * 2 = Indaiatuba (fontes municipais ou menção direta a Indaiatuba / bairros locais)
 * 1 = Região próxima (Salto, Itu, Elias Fausto, Monte Mor, Campinas e rodovias locais)
 * 0 = Nacional / outra região
 */
export function calcularRelevanciaLocalNoticia(item: {
  titulo?: string;
  resumo?: string;
  fonteId?: string;
  fonteNome?: string;
}): RelevanciaLocalNivel {
  if (
    item.fonteId === 'prefeitura_indaiatuba' ||
    item.fonteId === 'camara_indaiatuba' ||
    item.fonteId === 'saae_indaiatuba'
  ) {
    return 2;
  }

  const textoBruto = `${item.titulo || ''} ${item.resumo || ''}`;
  const norm = normalizarTextoSimples(textoBruto);

  if (
    /\b(indaiatuba|indaiatuban[oa]s?|saae\s+indaiatuba|haoc|hospital augusto de oliveira camargo|itaici|morada do sol|parque ecologico|polo shopping|luiz casagrande|helena tomaz|colonia helvetia|helvetia|pau preto)\b/.test(
      norm
    )
  ) {
    return 2;
  }

  // Remove expressões figurativas com a palavra "salto" antes de checar a cidade de Salto-SP
  const semSaltoFigurativo = norm
    .replace(/\b(um|grande|enorme|novo|o|deste|esse)\s+salto\b/g, ' ')
    .replace(
      /\bsalto\s+(alto|no|na|nos|nas|de qualidade|tecnologico|financeiro|economico|quantitativo|para\s+a\s+frente|nos\s+precos|em\s+vendas)\b/g,
      ' '
    );

  if (
    /\b(salto|itu|elias fausto|monte mor|campinas|viracopos|rmc|regiao metropolitana de campinas|santos dumont|sp-?075|dom pedro i|d\.?\s*pedro i)\b/.test(
      semSaltoFigurativo
    )
  ) {
    return 1;
  }

  return 0;
}

export function obterEtiquetaLocalNoticia(item: {
  titulo?: string;
  resumo?: string;
  fonteId?: string;
}): 'Indaiatuba' | 'Região' | null {
  const nivel = calcularRelevanciaLocalNoticia(item);
  if (nivel === 2) return 'Indaiatuba';
  if (nivel === 1) return 'Região';
  return null;
}

export function ordenarNoticiasPorRelevanciaEData<
  T extends {
    fixadaUrgente?: boolean;
    dataOriginalIso: string;
    titulo: string;
    resumo?: string;
    fonteId?: string;
  },
>(lista: readonly T[]): T[] {
  return [...lista].sort((a, b) => {
    const fa = a.fixadaUrgente ? 1 : 0;
    const fb = b.fixadaUrgente ? 1 : 0;
    if (fa !== fb) return fb - fa;

    const ra = calcularRelevanciaLocalNoticia(a);
    const rb = calcularRelevanciaLocalNoticia(b);
    if (ra !== rb) return rb - ra;

    return (Date.parse(b.dataOriginalIso) || 0) - (Date.parse(a.dataOriginalIso) || 0);
  });
}
