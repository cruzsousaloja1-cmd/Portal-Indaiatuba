export interface ParamsBannerAnuncioPortal {
  comercioNome: string;
  categoria: string;
  titulo: string;
  texto: string;
  precoPromocao: string;
  chamadaWhatsapp: string;
  whatsapp: string;
  plano: 'ouro' | 'rubi';
}

function desenharRetanguloArredondado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  largura: number,
  altura: number,
  raio: number
) {
  const r = Math.min(raio, largura / 2, altura / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + largura, y, x + largura, y + altura, r);
  ctx.arcTo(x + largura, y + altura, x, y + altura, r);
  ctx.arcTo(x, y + altura, x, y, r);
  ctx.arcTo(x, y, x + largura, y, r);
  ctx.closePath();
}

function quebrarLinhas(
  ctx: CanvasRenderingContext2D,
  texto: string,
  larguraMaxima: number,
  maxLinhas: number
): string[] {
  const palavras = texto.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (palavras.length === 0) return [];
  const linhas: string[] = [];
  let atual = '';

  for (const palavra of palavras) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width <= larguraMaxima) {
      atual = tentativa;
    } else {
      if (atual) linhas.push(atual);
      atual = palavra;
      if (linhas.length >= maxLinhas) break;
    }
  }
  if (atual && linhas.length < maxLinhas) {
    linhas.push(atual);
  }
  if (linhas.length === maxLinhas && palavras.length > 0) {
    let ultima = linhas[maxLinhas - 1];
    while (ultima.length > 3 && ctx.measureText(`${ultima}...`).width > larguraMaxima) {
      ultima = ultima.slice(0, -1).trim();
    }
    const textoCompletoLinhas = linhas.join(' ');
    if (textoCompletoLinhas.length < texto.replace(/\s+/g, ' ').trim().length) {
      linhas[maxLinhas - 1] = `${ultima}...`;
    }
  }
  return linhas;
}

function formatarWhatsappExibicao(whatsapp: string): string {
  const digitos = whatsapp.replace(/\D/g, '');
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return whatsapp.trim() || 'WhatsApp do Comércio';
}

function desenharBannerEmpresas(params: ParamsBannerAnuncioPortal): string {
  const largura = 1200;
  const altura = 750;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const ehRubi = params.plano === 'rubi';

  // Fundo colorido gradiente
  const grad = ctx.createLinearGradient(0, 0, largura, altura);
  if (ehRubi) {
    grad.addColorStop(0, '#4C0519');
    grad.addColorStop(0.5, '#9F1239');
    grad.addColorStop(1, '#BE123C');
  } else {
    grad.addColorStop(0, '#0B234A');
    grad.addColorStop(0.52, '#065F46');
    grad.addColorStop(1, '#047857');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);

  // Detalhes decorativos de fundo
  ctx.fillStyle = ehRubi ? 'rgba(251, 191, 36, 0.14)' : 'rgba(250, 204, 21, 0.16)';
  ctx.beginPath();
  ctx.arc(largura - 110, 120, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(90, altura - 60, 170, 0, Math.PI * 2);
  ctx.fill();

  // Moldura sutil
  ctx.strokeStyle = ehRubi ? 'rgba(253, 224, 71, 0.55)' : 'rgba(250, 204, 21, 0.65)';
  ctx.lineWidth = 6;
  desenharRetanguloArredondado(ctx, 20, 20, largura - 40, altura - 40, 32);
  ctx.stroke();

  // Selo do Plano no topo esquerdo
  const seloTexto = ehRubi ? 'PLANO RUBI · INDAIATUBA' : 'PLANO OURO · INDAIATUBA';
  ctx.font = '900 22px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largSelo = Math.min(460, ctx.measureText(seloTexto).width + 52);
  ctx.fillStyle = ehRubi ? '#FDE047' : '#FACC15';
  desenharRetanguloArredondado(ctx, 56, 52, largSelo, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'middle';
  ctx.fillText(seloTexto, 82, 78);

  // Pill Categoria no topo direito
  const catTexto = (params.categoria || 'Comércios').toUpperCase();
  ctx.font = '800 20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largCat = Math.min(380, ctx.measureText(catTexto).width + 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  desenharRetanguloArredondado(ctx, largura - 56 - largCat, 52, largCat, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(catTexto, largura - 56 - largCat + 24, 78);

  // Nome do Comércio
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = 'top';
  const linhasNome = quebrarLinhas(ctx, params.comercioNome || 'Seu Comércio', largura - 120, 1);
  ctx.fillText(linhasNome[0] || params.comercioNome, 56, 128);

  // Cartão branco de destaque da oferta
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  desenharRetanguloArredondado(ctx, 56, 206, largura - 112, 344, 28);
  ctx.fill();

  // Tag de Promoção/Preço dentro do cartão
  const promoTexto = (params.precoPromocao || 'Oferta Especial').trim();
  ctx.font = '900 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largPromo = Math.min(largura - 180, ctx.measureText(promoTexto).width + 52);
  ctx.fillStyle = ehRubi ? '#BE123C' : '#B45309';
  desenharRetanguloArredondado(ctx, 88, 232, largPromo, 54, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(promoTexto, 114, 260);

  // Título do Anúncio
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 40px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = 'top';
  const linhasTitulo = quebrarLinhas(ctx, params.titulo || 'Promoção Imperdível!', largura - 176, 2);
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, 88, 304 + idx * 48);
  });

  // Texto de divulgação
  const yTexto = 304 + Math.max(1, linhasTitulo.length) * 48 + 14;
  ctx.fillStyle = '#334155';
  ctx.font = '600 26px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTexto = quebrarLinhas(ctx, params.texto || '', largura - 176, 3);
  linhasTexto.forEach((linha, idx) => {
    ctx.fillText(linha, 88, yTexto + idx * 36);
  });

  // Botão verde WhatsApp no rodapé esquerdo
  const whatsFormatado = formatarWhatsappExibicao(params.whatsapp);
  const textoBtn = `WhatsApp: ${whatsFormatado}`;
  ctx.font = '900 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largBtn = Math.min(620, Math.max(360, ctx.measureText(textoBtn).width + 86));
  ctx.fillStyle = '#16A34A';
  desenharRetanguloArredondado(ctx, 56, 588, largBtn, 86, 22);
  ctx.fill();

  // Ícone balão WhatsApp desenhado
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(102, 631, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16A34A';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('W', 91, 632);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 27px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(textoBtn, 136, 632);

  // Rodapé direito Portal
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '800 22px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Portal Comercial de Indaiatuba', largura - 56, 622);
  ctx.fillStyle = ehRubi ? '#FDE047' : '#FEF08A';
  ctx.font = '700 19px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(params.chamadaWhatsapp || 'Clique e fale direto com a loja!', largura - 56, 654);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/jpeg', 0.9);
}

function desenharBannerStatusWhatsapp(params: ParamsBannerAnuncioPortal): string {
  const largura = 1080;
  const altura = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const ehRubi = params.plano === 'rubi';

  // Fundo colorido vertical 9:16
  const grad = ctx.createLinearGradient(0, 0, largura, altura);
  if (ehRubi) {
    grad.addColorStop(0, '#4C0519');
    grad.addColorStop(0.45, '#9F1239');
    grad.addColorStop(1, '#7F1D1D');
  } else {
    grad.addColorStop(0, '#0F2D5C');
    grad.addColorStop(0.48, '#065F46');
    grad.addColorStop(1, '#064E3B');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);

  // Círculos decorativos
  ctx.fillStyle = ehRubi ? 'rgba(253, 224, 71, 0.14)' : 'rgba(250, 204, 21, 0.16)';
  ctx.beginPath();
  ctx.arc(largura - 80, 220, 280, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(100, altura - 220, 250, 0, Math.PI * 2);
  ctx.fill();

  // Moldura
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
  ctx.lineWidth = 8;
  desenharRetanguloArredondado(ctx, 32, 32, largura - 64, altura - 64, 48);
  ctx.stroke();

  // Selo Plano no topo centralizado
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const seloTexto = ehRubi ? 'PLANO RUBI · DESTAQUE' : 'PLANO OURO · DESTAQUE';
  ctx.fillStyle = '#FACC15';
  desenharRetanguloArredondado(ctx, largura / 2 - 250, 108, 500, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 30px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(seloTexto, largura / 2, 145);

  // Categoria
  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 30px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${(params.categoria || 'Comércios').toUpperCase()} · INDAIATUBA`, largura / 2, 238);

  // Nome do comércio em grande destaque
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = 'top';
  const linhasNome = quebrarLinhas(ctx, params.comercioNome || 'Seu Comércio', largura - 140, 2);
  linhasNome.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, 286 + idx * 84);
  });

  // Cartão central com a promoção
  const topoCard = 480;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  desenharRetanguloArredondado(ctx, 76, topoCard, largura - 152, 920, 44);
  ctx.fill();

  // Preço / Promoção em destaque
  const promoTexto = (params.precoPromocao || 'Oferta Especial').trim();
  ctx.fillStyle = ehRubi ? '#BE123C' : '#B45309';
  desenharRetanguloArredondado(ctx, 136, topoCard + 58, largura - 272, 94, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.font = '900 42px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(promoTexto, largura / 2, topoCard + 106);

  // Título da Oferta
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'top';
  ctx.font = '900 54px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTitulo = quebrarLinhas(ctx, params.titulo || 'Oferta Especial!', largura - 210, 3);
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, topoCard + 196 + idx * 68);
  });

  // Texto de divulgação
  const yTexto = topoCard + 196 + Math.max(1, linhasTitulo.length) * 68 + 38;
  ctx.fillStyle = '#334155';
  ctx.font = '600 38px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTexto = quebrarLinhas(ctx, params.texto || '', largura - 210, 6);
  linhasTexto.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, yTexto + idx * 54);
  });

  // Chamada para WhatsApp
  ctx.fillStyle = '#065F46';
  ctx.font = '800 32px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasChamada = quebrarLinhas(
    ctx,
    params.chamadaWhatsapp || 'Chame agora no WhatsApp e aproveite!',
    largura - 210,
    2
  );
  linhasChamada.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, topoCard + 790 + idx * 42);
  });

  // Botão verde WhatsApp bem chamativo
  const whatsFormatado = formatarWhatsappExibicao(params.whatsapp);
  ctx.fillStyle = '#16A34A';
  desenharRetanguloArredondado(ctx, 110, 1466, largura - 220, 142, 36);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.font = '900 42px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('CHAMAR NO WHATSAPP', largura / 2, 1514);
  ctx.font = '800 36px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(whatsFormatado, largura / 2, 1566);

  // Rodapé Portal
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '800 30px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Portal Comercial de Indaiatuba', largura / 2, 1714);
  ctx.fillStyle = '#FEF08A';
  ctx.font = '700 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Compre local · Fortaleça Indaiatuba', largura / 2, 1762);

  ctx.textAlign = 'left';
  return canvas.toDataURL('image/jpeg', 0.9);
}

export function gerarBannersAnuncioPortal(params: ParamsBannerAnuncioPortal): {
  bannerEmpresas: string;
  bannerStatus: string;
} {
  return {
    bannerEmpresas: desenharBannerEmpresas(params),
    bannerStatus: desenharBannerStatusWhatsapp(params),
  };
}

export function baixarDataUrlImagem(dataUrl: string, nomeArquivo: string): void {
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function dataUrlParaFile(dataUrl: string, nomeArquivo: string): File | null {
  try {
    const partes = dataUrl.split(',');
    if (partes.length !== 2) return null;
    const matchMime = partes[0].match(/data:([^;]+);base64/);
    const mime = matchMime ? matchMime[1] : 'image/jpeg';
    const bytesStr = atob(partes[1]);
    const bytes = new Uint8Array(bytesStr.length);
    for (let i = 0; i < bytesStr.length; i += 1) {
      bytes[i] = bytesStr.charCodeAt(i);
    }
    return new File([bytes], nomeArquivo, { type: mime });
  } catch {
    return null;
  }
}
