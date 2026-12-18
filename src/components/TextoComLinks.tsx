import React from 'react';

interface ParteTexto {
  tipo: 'texto' | 'link';
  conteudo: string;
  href?: string;
}

const REGEX_LINK = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const CHARS_PONTUACAO_FINAL = new Set(['.', ',', ';', ':', '!', '?', ')', ']', '}']);

function ehLimiteEsquerdoValido(texto: string, indice: number): boolean {
  if (indice === 0) return true;
  const anterior = texto[indice - 1];
  return !/[a-zA-Z0-9]/.test(anterior);
}

function separarPontuacaoFinal(candidato: string): { url: string; sufixo: string } {
  let url = candidato;
  let sufixo = '';

  while (url.length > 0) {
    const ultimo = url[url.length - 1];
    if (!CHARS_PONTUACAO_FINAL.has(ultimo)) break;

    if (ultimo === ')') {
      const abre = (url.match(/\(/g) || []).length;
      const fecha = (url.match(/\)/g) || []).length;
      if (fecha <= abre) break;
    }
    if (ultimo === ']') {
      const abre = (url.match(/\[/g) || []).length;
      const fecha = (url.match(/\]/g) || []).length;
      if (fecha <= abre) break;
    }
    if (ultimo === '}') {
      const abre = (url.match(/\{/g) || []).length;
      const fecha = (url.match(/\}/g) || []).length;
      if (fecha <= abre) break;
    }

    sufixo = ultimo + sufixo;
    url = url.slice(0, -1);
  }

  return { url, sufixo };
}

function normalizarHrefSeguro(urlTexto: string): string | null {
  const lower = urlTexto.toLowerCase();
  if (lower.startsWith('www.')) {
    if (!/^www\.[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(urlTexto)) {
      return null;
    }
  } else if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    return null;
  }

  const candidatoHref = lower.startsWith('www.') ? `https://${urlTexto}` : urlTexto;
  try {
    const parsed = new URL(candidatoHref);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function dividirTextoComLinks(texto: string): ParteTexto[] {
  if (!texto) return [];

  const partes: ParteTexto[] = [];
  let cursor = 0;
  REGEX_LINK.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = REGEX_LINK.exec(texto)) !== null) {
    const inicio = match.index;
    const bruto = match[0];

    if (!ehLimiteEsquerdoValido(texto, inicio)) {
      continue;
    }

    const { url, sufixo } = separarPontuacaoFinal(bruto);
    const href = normalizarHrefSeguro(url);
    if (!href) {
      continue;
    }

    if (inicio > cursor) {
      partes.push({ tipo: 'texto', conteudo: texto.slice(cursor, inicio) });
    }

    partes.push({ tipo: 'link', conteudo: url, href });

    if (sufixo) {
      partes.push({ tipo: 'texto', conteudo: sufixo });
    }

    cursor = inicio + bruto.length;
  }

  if (cursor < texto.length) {
    partes.push({ tipo: 'texto', conteudo: texto.slice(cursor) });
  }

  return partes;
}

export function truncarTextoSemCortarLink(
  texto: string,
  limite: number
): { textoExibido: string; truncado: boolean } {
  if (!texto || texto.length <= limite) {
    return { textoExibido: texto, truncado: false };
  }

  let fim = limite;
  REGEX_LINK.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = REGEX_LINK.exec(texto)) !== null) {
    const inicio = match.index;
    if (!ehLimiteEsquerdoValido(texto, inicio)) continue;

    const { url } = separarPontuacaoFinal(match[0]);
    if (!normalizarHrefSeguro(url)) continue;

    const fimUrl = inicio + url.length;
    if (inicio < fim && fimUrl > fim) {
      fim = fimUrl;
      break;
    }
    if (inicio >= fim) {
      break;
    }
  }

  if (fim >= texto.length) {
    return { textoExibido: texto, truncado: false };
  }

  return {
    textoExibido: texto.slice(0, fim).trimEnd(),
    truncado: true,
  };
}

interface TextoComLinksProps {
  texto: string;
  classNameLink?: string;
}

export const TextoComLinks: React.FC<TextoComLinksProps> = ({
  texto,
  classNameLink = 'text-blue-700 hover:text-blue-800 underline underline-offset-2 font-semibold break-all',
}) => {
  const partes = dividirTextoComLinks(texto);

  return (
    <>
      {partes.map((parte, idx) =>
        parte.tipo === 'link' && parte.href ? (
          <a
            key={`link-${idx}-${parte.href}`}
            href={parte.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={classNameLink}
          >
            {parte.conteudo}
          </a>
        ) : (
          <React.Fragment key={`txt-${idx}`}>{parte.conteudo}</React.Fragment>
        )
      )}
    </>
  );
};
