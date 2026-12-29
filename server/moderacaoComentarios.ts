import type { GoogleGenAI } from '@google/genai';

export interface ResultadoModeracao {
  permitido: boolean;
  motivo?: string;
  categoria?: string;
  origem?: 'regra' | 'ia';
}

function normalizarParaDeteccao(texto: string): string {
  const semAcentos = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const comLeet = semAcentos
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

  return comLeet;
}

function compactarSeparadores(texto: string): string {
  return texto
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactarTotal(texto: string): string {
  return texto.replace(/[^a-z0-9]/g, '').replace(/(.)\1{2,}/g, '$1');
}

const REGEX_LINK_OBVIO =
  /(?:https?:\/\/|www\.|bit\.ly|tinyurl\.com|wa\.me|t\.me|instagram\.com|facebook\.com|youtu\.be|youtube\.com|tiktok\.com)/i;

const REGEX_DOMINIO =
  /\b[a-z0-9-]{2,}\s*\.\s*(?:com\.br|com|net|org|gov\.br|edu\.br|br|xyz|vip|bet|app|site|io|me|link|gg|ly|shop|store|online|info|click)\b/i;

const REGEX_DOMINIO_ESCRITO =
  /\b(?:ponto\s*com|ponto\s*br|arroba\s+[a-z0-9]+)\b/i;

const REGEX_TELEFONE =
  /(?:\+?\s*55[\s.-]*)?(?:\(?\s*\d{2}\s*\)?[\s.-]*)?\d{4,5}[\s.-]*\d{4}\b/;

const TERMOS_PROIBIDOS_PALAVRA = [
  'porra',
  'caralho',
  'foda',
  'foder',
  'fodase',
  'fudido',
  'fudida',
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
  'tepegar',
  'voutebater',
  'suicida',
  'semata',
  'semate',
];

const FRASES_PROIBIDAS_COMPACTAS = [
  'filhodaputa',
  'vaiproinferno',
  'vaotomarnocu',
  'tomarnocu',
  'vaisefoder',
  'voutematar',
  'voutebater',
  'voutepegar',
  'vouacabarcomvoce',
  'calaaboca',
  'pretoimundo',
  'pretosujo',
  'pretofedido',
  'negrosujo',
  'negrimundo',
  'macacovelho',
  'macacofedido',
  'voceeumlixo',
  'seuverme',
  'suanojenta',
  'seunojento',
  'seuinutil',
  'suainutil',
  'seuburro',
  'suaburra',
  'seuimbecil',
  'morredesgracado',
  'vaemorrer',
  'chamanozap',
  'chamanowhats',
  'ganhedinheirofacil',
  'rendafacil',
  'cliqueaqui',
  'pixgarantido',
  'emprestimofacil',
  'acesseolink',
  'entraai',
];

export function verificarInsultoRacismoHumilhacaoLocal(texto: string): ResultadoModeracao {
  const limpo = texto.trim();
  if (!limpo) {
    return {
      permitido: false,
      motivo: 'Escreva um comentário antes de enviar.',
      categoria: 'vazio',
      origem: 'regra',
    };
  }

  const norm = normalizarParaDeteccao(limpo);
  const palavrasNorm = compactarSeparadores(norm).split(' ').filter(Boolean);
  const compacto = compactarTotal(norm);

  for (const palavra of palavrasNorm) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo: 'Comentário não permitido.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  const semEspacosEntreLetrasSoltas = norm.replace(/\b([a-z])(?:\s+(?=[a-z]\b))+/g, '$1');
  const palavrasJuntadas = compactarSeparadores(semEspacosEntreLetrasSoltas)
    .split(' ')
    .filter(Boolean);
  for (const palavra of palavrasJuntadas) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo: 'Comentário não permitido.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  for (const frase of FRASES_PROIBIDAS_COMPACTAS) {
    if (
      frase.startsWith('chamano') ||
      frase.startsWith('ganhe') ||
      frase.startsWith('renda') ||
      frase.startsWith('clique') ||
      frase.startsWith('pix') ||
      frase.startsWith('emprestimo') ||
      frase.startsWith('acesse') ||
      frase.startsWith('entraai')
    ) {
      continue;
    }
    if (compacto.includes(frase)) {
      return {
        permitido: false,
        motivo: 'Comentário não permitido.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  return { permitido: true };
}

export function verificarRegrasComentarioLocal(texto: string): ResultadoModeracao {
  const limpo = texto.trim();
  if (!limpo) {
    return {
      permitido: false,
      motivo: 'Escreva um comentário antes de enviar.',
      categoria: 'vazio',
      origem: 'regra',
    };
  }

  // 1. Links (incluindo domínios escritos ou espaçados)
  if (
    REGEX_LINK_OBVIO.test(limpo) ||
    REGEX_DOMINIO.test(limpo) ||
    REGEX_DOMINIO_ESCRITO.test(limpo.toLowerCase())
  ) {
    return {
      permitido: false,
      motivo: 'Link ou site detectado no comentário.',
      categoria: 'link',
      origem: 'regra',
    };
  }

  // 2. Telefone / WhatsApp (inclui dígitos disfarçados com espaços/símbolos, ignorando datas dd/mm/aaaa)
  const semDatas = limpo.replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, '');
  const apenasDigitos = semDatas.replace(/\D/g, '');
  if (REGEX_TELEFONE.test(semDatas) || apenasDigitos.length >= 8) {
    return {
      permitido: false,
      motivo: 'Número de telefone ou WhatsApp detectado.',
      categoria: 'telefone',
      origem: 'regra',
    };
  }

  // 3. Spam (repetição excessiva de caracteres ou texto sem letras)
  if (/(.)\1{7,}/i.test(limpo)) {
    return {
      permitido: false,
      motivo: 'Spam com repetição excessiva de caracteres.',
      categoria: 'spam',
      origem: 'regra',
    };
  }

  // 4. Palavrões, insultos, racismo, preconceito e ameaças (incluindo leetspeak e símbolos)
  const norm = normalizarParaDeteccao(limpo);
  const palavrasNorm = compactarSeparadores(norm).split(' ').filter(Boolean);
  const compacto = compactarTotal(norm);

  for (const palavra of palavrasNorm) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo: 'Linguagem ofensiva ou xingamento detectado.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  // Detecta siglas/palavrões separados por espaços entre letras isoladas (ex.: "f d p", "v s f", "p o r r a")
  const semEspacosEntreLetrasSoltas = norm.replace(/\b([a-z])(?:\s+(?=[a-z]\b))+/g, '$1');
  const palavrasJuntadas = compactarSeparadores(semEspacosEntreLetrasSoltas)
    .split(' ')
    .filter(Boolean);
  for (const palavra of palavrasJuntadas) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo: 'Linguagem ofensiva disfarçada detectada.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  for (const frase of FRASES_PROIBIDAS_COMPACTAS) {
    if (compacto.includes(frase)) {
      return {
        permitido: false,
        motivo: 'Expressão ofensiva, ameaça ou spam detectado.',
        categoria: 'ofensa_ou_spam',
        origem: 'regra',
      };
    }
  }

  return { permitido: true };
}

export function verificarXingamentoOuOfensaTexto(texto: string): ResultadoModeracao {
  const limpo = texto.trim();
  if (!limpo) return { permitido: true };

  if (/(.)\1{9,}/i.test(limpo)) {
    return {
      permitido: false,
      motivo: 'Texto com repetição excessiva de caracteres.',
      categoria: 'spam',
      origem: 'regra',
    };
  }

  const norm = normalizarParaDeteccao(limpo);
  const palavrasNorm = compactarSeparadores(norm).split(' ').filter(Boolean);
  const compacto = compactarTotal(norm);

  for (const palavra of palavrasNorm) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: não são permitidos xingamentos, palavrões ou ofensas na Voz do Povo.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  const semEspacosEntreLetrasSoltas = norm.replace(/\b([a-z])(?:\s+(?=[a-z]\b))+/g, '$1');
  const palavrasJuntadas = compactarSeparadores(semEspacosEntreLetrasSoltas)
    .split(' ')
    .filter(Boolean);
  for (const palavra of palavrasJuntadas) {
    const palavraSemRep = palavra.replace(/(.)\1{2,}/g, '$1');
    if (
      TERMOS_PROIBIDOS_PALAVRA.includes(palavra) ||
      TERMOS_PROIBIDOS_PALAVRA.includes(palavraSemRep)
    ) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: não são permitidos xingamentos ou ofensas disfarçadas.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  for (const frase of FRASES_PROIBIDAS_COMPACTAS) {
    if (
      frase.startsWith('chamano') ||
      frase.startsWith('ganhe') ||
      frase.startsWith('renda') ||
      frase.startsWith('clique') ||
      frase.startsWith('pix') ||
      frase.startsWith('emprestimo') ||
      frase.startsWith('acesse') ||
      frase.startsWith('entraai')
    ) {
      continue;
    }
    if (compacto.includes(frase)) {
      return {
        permitido: false,
        motivo:
          'Publicação bloqueada: expressão ofensiva ou ameaça detectada. Reescreva com respeito.',
        categoria: 'ofensa',
        origem: 'regra',
      };
    }
  }

  return { permitido: true };
}

export async function moderarComentarioComIA(
  aiClient: GoogleGenAI | null,
  texto: string
): Promise<ResultadoModeracao> {
  const resultadoLocal = verificarRegrasComentarioLocal(texto);
  if (!resultadoLocal.permitido) {
    return resultadoLocal;
  }

  if (!aiClient) {
    const erro = new Error(
      'A verificação de segurança dos comentários está temporariamente indisponível. Tente novamente em instantes.'
    ) as Error & { status?: number };
    erro.status = 503;
    throw erro;
  }

  const systemInstruction = `Você é o moderador automático rigoroso do INDAIÁ VIEWS — Portal de Indaiatuba (portal comunitário local em português do Brasil).
Analise o comentário enviado pelo usuário e decida se ele deve ser PERMITIDO ou BLOQUEADO.

BLOQUEIE (permitido = false) se houver QUALQUER sinal de:
- xingamento, palavrão ou ofensa (mesmo disfarçado com símbolos, espaços, pontos ou letras trocadas, ex.: p*rra, m3rda, f d p, v@gabundo)
- racismo, injúria racial, preconceito, discriminação, xenofobia, homofobia ou intolerância religiosa
- humilhação, bullying, ofensa pessoal, deboche agressivo ou difamação
- ameaça, violência ou incitação ao ódio
- assédio ou conteúdo sexual impróprio
- briga, conflito, barraco, provocação hostil ou ataque pessoal
- spam, golpe, corrente, propaganda enganosa ou venda repetitiva suspeita
- link, URL, site, @perfil para divulgação ou domínio disfarçado (ex.: site ponto com)
- telefone, celular ou WhatsApp (mesmo escrito por extenso, ex.: nove nove oito...)

PERMITA (permitido = true) comentários respeitosos, elogios, agradecimentos, dúvidas educadas, opiniões construtivas, indicações amigáveis e conversas saudáveis sobre a cidade e comércios.

Responda exclusivamente em JSON válido conforme o schema solicitado, com motivo curto em português.`;

  try {
    const interactionPromise = aiClient.interactions.create({
      model: 'gemini-helium',
      input: `Analise este comentário:\n"""${texto.trim().slice(0, 400)}"""`,
      system_instruction: systemInstruction,
      store: false,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            permitido: {
              type: 'boolean',
              description: 'true se o comentário é respeitoso e permitido; false se deve ser bloqueado.',
            },
            categoria: {
              type: 'string',
              description:
                'Categoria curta em português: ok, xingamento, racismo, preconceito, humilhacao, ameaca, assedio, conflito, spam, link ou telefone.',
            },
            motivo: {
              type: 'string',
              description: 'Motivo curto em português para registro interno do ADM.',
            },
          },
          required: ['permitido', 'categoria', 'motivo'],
        },
      },
    });
    const interaction = await Promise.race([
      interactionPromise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Tempo limite na moderação de IA.')), 8000)
      ),
    ]);

    const bruto = interaction.output_text?.trim() || '';
    if (!bruto) {
      throw new Error('Resposta vazia da verificação de comentários.');
    }

    const parsed = JSON.parse(bruto) as {
      permitido?: boolean;
      categoria?: string;
      motivo?: string;
    };

    if (typeof parsed.permitido !== 'boolean') {
      throw new Error('Resposta inválida da verificação de comentários.');
    }

    if (!parsed.permitido) {
      return {
        permitido: false,
        categoria: String(parsed.categoria || 'bloqueado').slice(0, 40),
        motivo: String(parsed.motivo || 'Conteúdo bloqueado pela moderação de IA.').slice(0, 200),
        origem: 'ia',
      };
    }

    return {
      permitido: true,
      categoria: 'ok',
      motivo: '',
      origem: 'ia',
    };
  } catch (err) {
    const mensagem = err instanceof Error ? err.message : 'Falha na moderação de IA.';
    const erro = new Error(
      `Não foi possível validar o comentário agora. Tente novamente em instantes.`
    ) as Error & { status?: number; cause?: string };
    erro.status = 503;
    erro.cause = mensagem;
    throw erro;
  }
}

export async function moderarPublicacaoSocialComIA(
  aiClient: GoogleGenAI | null,
  params: { titulo?: string; texto: string; tipoPost?: string }
): Promise<ResultadoModeracao> {
  const combinado = `${params.titulo || ''} ${params.texto || ''}`.trim();
  const resultadoLocal = verificarXingamentoOuOfensaTexto(combinado);
  if (!resultadoLocal.permitido) {
    return resultadoLocal;
  }

  if (!aiClient) {
    return { permitido: true, categoria: 'ok', motivo: '', origem: 'regra' };
  }

  const systemInstruction = `Você é o moderador automático da rede social do INDAIÁ VIEWS — Portal de Indaiatuba (português do Brasil).
Analise a publicação enviada por um morador ou comércio local e decida se deve ser PERMITIDA ou BLOQUEADA.

BLOQUEIE (permitido = false) se houver QUALQUER sinal de:
- insulto, xingamento, palavrão ou agressão verbal (mesmo disfarçado com símbolos, espaços ou letras trocadas)
- racismo, injúria racial, preconceito, discriminação, xenofobia, homofobia ou intolerância
- humilhação, bullying, exposição vexatória, perseguição pessoal ou difamação
- ameaça física, incentivo à violência ou crime
- conteúdo sexual explícito, golpe financeiro óbvio ou venda ilegal (drogas, armas, documentos falsos)

PERMITA (permitido = true):
- publicações saudáveis sobre Indaiatuba, bairros, fotos, vídeos, opiniões respeitosas
- venda de produtos usados/novos de moradores (celular, móvel, roupa, bicicleta, eletrodoméstico, com preço e WhatsApp)
- oferta ou pedido de serviços locais, achados e perdidos, doações, eventos e comércios locais.

Responda exclusivamente em JSON válido conforme o schema solicitado, com motivo curto em português.`;

  try {
    const interaction = await aiClient.interactions.create({
      model: 'gemini-helium',
      input: `Tipo: ${params.tipoPost || 'publicacao'}\nTítulo: ${(params.titulo || '').slice(0, 120)}\nTexto: """${params.texto.trim().slice(0, 1000)}"""`,
      system_instruction: systemInstruction,
      store: false,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            permitido: { type: 'boolean' },
            categoria: { type: 'string' },
            motivo: { type: 'string' },
          },
          required: ['permitido', 'categoria', 'motivo'],
        },
      },
    });

    const bruto = interaction.output_text?.trim() || '';
    if (!bruto) {
      return { permitido: true, categoria: 'ok', motivo: '', origem: 'ia' };
    }
    const parsed = JSON.parse(bruto) as {
      permitido?: boolean;
      categoria?: string;
      motivo?: string;
    };
    if (parsed.permitido === false) {
      return {
        permitido: false,
        categoria: String(parsed.categoria || 'bloqueado').slice(0, 40),
        motivo: String(
          parsed.motivo || 'Publicação bloqueada pela moderação: não são permitidos insultos, racismo ou humilhações.'
        ).slice(0, 220),
        origem: 'ia',
      };
    }
    return { permitido: true, categoria: 'ok', motivo: '', origem: 'ia' };
  } catch (err) {
    console.warn('[moderacao-social] Falha pontual da IA, mantendo filtro local:', err);
    return { permitido: true, categoria: 'ok', motivo: '', origem: 'regra' };
  }
}

