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

export function formatarWhatsappExibicao(whatsapp: string): string {
  let digitos = (whatsapp || '').replace(/\D/g, '');
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
    digitos = digitos.slice(2);
  }
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return whatsapp.trim() || 'WhatsApp do Comércio';
}

function limparChamadaWhatsapp(chamada: string | undefined, whatsapp: string): string {
  const digitos = (whatsapp || '').replace(/\D/g, '');
  const whatsFormatado = digitos.length >= 10 ? formatarWhatsappExibicao(whatsapp) : '';
  if (whatsFormatado) {
    return `Chamar no WhatsApp ${whatsFormatado}`;
  }
  const limpo = (chamada || '').replace(/\b(?:55)?\d{10,11}\b/g, '').replace(/\s{2,}/g, ' ').trim();
  return limpo || 'Chamar no WhatsApp';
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
  ctx.fillText('INDAIÁ VIEWS · Portal de Indaiatuba', largura - 56, 622);
  ctx.fillStyle = ehRubi ? '#FDE047' : '#FEF08A';
  ctx.font = '700 19px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(limparChamadaWhatsapp(params.chamadaWhatsapp, params.whatsapp), largura - 56, 654);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/jpeg', 0.9);
}

function desenharBannerStatusWhatsapp(params: ParamsBannerAnuncioPortal): string {
  const largura = 1080;
  const altura = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const ehRubi = params.plano === 'rubi';

  // Fundo colorido quadrado (1080x1080) para Status do WhatsApp e redes
  const grad = ctx.createLinearGradient(0, 0, largura, altura);
  if (ehRubi) {
    grad.addColorStop(0, '#4C0519');
    grad.addColorStop(0.5, '#9F1239');
    grad.addColorStop(1, '#BE123C');
  } else {
    grad.addColorStop(0, '#0B234A');
    grad.addColorStop(0.5, '#065F46');
    grad.addColorStop(1, '#047857');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);

  // Círculos decorativos
  ctx.fillStyle = ehRubi ? 'rgba(253, 224, 71, 0.14)' : 'rgba(250, 204, 21, 0.16)';
  ctx.beginPath();
  ctx.arc(largura - 70, 140, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, altura - 110, 180, 0, Math.PI * 2);
  ctx.fill();

  // Moldura
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
  ctx.lineWidth = 7;
  desenharRetanguloArredondado(ctx, 24, 24, largura - 48, altura - 48, 40);
  ctx.stroke();

  // Selo Plano no topo esquerdo + Categoria no topo direito
  ctx.textBaseline = 'middle';
  const seloTexto = ehRubi ? 'PLANO RUBI · DESTAQUE' : 'PLANO OURO · DESTAQUE';
  ctx.font = '900 22px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largSelo = Math.min(440, ctx.measureText(seloTexto).width + 52);
  ctx.fillStyle = '#FACC15';
  desenharRetanguloArredondado(ctx, 56, 56, largSelo, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'left';
  ctx.fillText(seloTexto, 82, 83);

  const catTexto = (params.categoria || 'Comércios').toUpperCase();
  ctx.font = '800 20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largCat = Math.min(340, ctx.measureText(catTexto).width + 44);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  desenharRetanguloArredondado(ctx, largura - 56 - largCat, 56, largCat, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(catTexto, largura - 56 - largCat + 22, 83);

  // Nome do comércio grande centralizado
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 62px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasNome = quebrarLinhas(ctx, params.comercioNome || 'Seu Comércio', largura - 130, 1);
  ctx.fillText(linhasNome[0] || params.comercioNome, largura / 2, 134);

  // Cartão central claro com título da oferta, preço/promoção e texto
  const topoCard = 230;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  desenharRetanguloArredondado(ctx, 56, topoCard, largura - 112, 590, 34);
  ctx.fill();

  // Preço / Promoção em destaque
  const promoTexto = (params.precoPromocao || 'Oferta Especial').trim();
  ctx.font = '900 32px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largPromo = Math.min(largura - 180, Math.max(320, ctx.measureText(promoTexto).width + 64));
  ctx.fillStyle = ehRubi ? '#BE123C' : '#B45309';
  desenharRetanguloArredondado(ctx, largura / 2 - largPromo / 2, topoCard + 36, largPromo, 66, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(promoTexto, largura / 2, topoCard + 70);

  // Título da Oferta
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'top';
  ctx.font = '900 42px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTitulo = quebrarLinhas(ctx, params.titulo || 'Oferta Especial!', largura - 180, 2);
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, topoCard + 130 + idx * 52);
  });

  // Texto de divulgação
  const yTexto = topoCard + 130 + Math.max(1, linhasTitulo.length) * 52 + 24;
  ctx.fillStyle = '#334155';
  ctx.font = '600 29px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTexto = quebrarLinhas(ctx, params.texto || '', largura - 180, 5);
  linhasTexto.forEach((linha, idx) => {
    ctx.fillText(linha, largura / 2, yTexto + idx * 42);
  });

  // Chamada WhatsApp dentro do rodapé do card
  ctx.fillStyle = '#065F46';
  ctx.font = '800 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasChamada = quebrarLinhas(
    ctx,
    limparChamadaWhatsapp(params.chamadaWhatsapp, params.whatsapp),
    largura - 180,
    1
  );
  if (linhasChamada[0]) {
    ctx.fillText(linhasChamada[0], largura / 2, topoCard + 532);
  }

  // Botão verde WhatsApp abaixo do card
  const whatsFormatado = formatarWhatsappExibicao(params.whatsapp);
  ctx.fillStyle = '#16A34A';
  desenharRetanguloArredondado(ctx, 130, 854, largura - 260, 110, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.font = '900 32px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('CHAMAR NO WHATSAPP', largura / 2, 892);
  ctx.font = '800 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(whatsFormatado, largura / 2, 934);

  // Rodapé Portal
  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 23px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('INDAIÁ VIEWS · Portal de Indaiatuba', largura / 2, 1006);

  ctx.textAlign = 'left';
  return canvas.toDataURL('image/jpeg', 0.9);
}

export interface ParamsBannerIA {
  comercioNome: string;
  categoria?: string;
  titulo: string;
  subtitulo?: string;
  precoPromocao?: string;
  chamadaWhatsapp?: string;
  whatsapp?: string;
  plano: 'ouro' | 'rubi';
  fotoLogo?: string;
  selo?: string;
  variacao?: number;
}

export async function desenharBannerComercioIA(params: ParamsBannerIA): Promise<string> {
  const largura = 1200;
  const altura = 675;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const ehRubi = params.plano === 'rubi';
  const v = Math.max(1, Number(params.variacao || 1));
  const modoVariacao = ((v - 1) % 3) + 1; // 1, 2 ou 3

  // 1. Fundo com gradientes e variações profissionais
  const grad = ctx.createLinearGradient(0, 0, largura, altura);
  if (ehRubi) {
    if (modoVariacao === 1) {
      grad.addColorStop(0, '#3b0714');
      grad.addColorStop(0.45, '#881337');
      grad.addColorStop(1, '#be123c');
    } else if (modoVariacao === 2) {
      grad.addColorStop(0, '#4c0519');
      grad.addColorStop(0.55, '#9f1239');
      grad.addColorStop(1, '#e11d48');
    } else {
      grad.addColorStop(0, '#1c0309');
      grad.addColorStop(0.5, '#7f1d1d');
      grad.addColorStop(1, '#b45309');
    }
  } else {
    if (modoVariacao === 1) {
      grad.addColorStop(0, '#0a192f');
      grad.addColorStop(0.45, '#064e3b');
      grad.addColorStop(1, '#047857');
    } else if (modoVariacao === 2) {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, '#065f46');
      grad.addColorStop(1, '#0d9488');
    } else {
      grad.addColorStop(0, '#06201b');
      grad.addColorStop(0.5, '#0f3a2c');
      grad.addColorStop(1, '#b45309');
    }
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);

  // Efeitos de luz no fundo
  ctx.fillStyle = ehRubi ? 'rgba(251, 191, 36, 0.12)' : 'rgba(250, 204, 21, 0.14)';
  ctx.beginPath();
  ctx.arc(largura - 80, 100, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.arc(90, altura - 50, 180, 0, Math.PI * 2);
  ctx.fill();

  // Moldura dourada ou rubi elegante
  ctx.strokeStyle = ehRubi ? 'rgba(253, 224, 71, 0.65)' : 'rgba(250, 204, 21, 0.75)';
  ctx.lineWidth = 5;
  desenharRetanguloArredondado(ctx, 16, 16, largura - 32, altura - 32, 28);
  ctx.stroke();

  // Selo do Plano no topo esquerdo
  const seloTexto =
    params.selo || (ehRubi ? 'PLANO RUBI · DESTAQUE' : 'PLANO OURO · DESTAQUE');
  ctx.font = '900 20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largSelo = Math.min(440, ctx.measureText(seloTexto).width + 48);
  ctx.fillStyle = ehRubi ? '#fde047' : '#facc15';
  desenharRetanguloArredondado(ctx, 48, 42, largSelo, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'middle';
  ctx.fillText(seloTexto, 72, 64);

  // Categoria no topo direito
  const catTexto = (params.categoria || 'Comércios').toUpperCase();
  ctx.font = '800 18px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largCat = Math.min(360, ctx.measureText(catTexto).width + 42);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  desenharRetanguloArredondado(ctx, largura - 48 - largCat, 42, largCat, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(catTexto, largura - 48 - largCat + 21, 64);

  // Carrega logo/foto enviada pelo usuário, se houver
  let imgLogo: HTMLImageElement | null = null;
  if (params.fotoLogo && params.fotoLogo.startsWith('data:image/')) {
    imgLogo = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = params.fotoLogo || '';
    });
  }

  const temFoto = Boolean(imgLogo);
  const larguraTexto = temFoto ? 700 : largura - 110;

  // Nome do Comércio ("nome certo", destaque máximo)
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'top';
  ctx.font = '900 48px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasNome = quebrarLinhas(ctx, params.comercioNome || 'Seu Comércio', larguraTexto, 1);
  ctx.fillText(linhasNome[0] || params.comercioNome, 48, 110);

  // Card branco com título e descrição da oferta
  const cardY = 178;
  const cardAltura = 356;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  desenharRetanguloArredondado(ctx, 48, cardY, larguraTexto, cardAltura, 24);
  ctx.fill();

  // Tag de Promoção / Preço
  const promoTexto = (params.precoPromocao || 'OFERTA ESPECIAL').trim();
  ctx.font = '900 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largPromo = Math.min(larguraTexto - 64, ctx.measureText(promoTexto).width + 44);
  ctx.fillStyle = ehRubi ? '#be123c' : '#065f46';
  desenharRetanguloArredondado(ctx, 72, cardY + 24, largPromo, 46, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(promoTexto, 94, cardY + 47);

  // Título do Anúncio (legível em português)
  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'top';
  ctx.font = '900 36px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasTitulo = quebrarLinhas(ctx, params.titulo || 'Promoção Exclusiva!', larguraTexto - 48, 2);
  linhasTitulo.forEach((l, idx) => {
    ctx.fillText(l, 72, cardY + 88 + idx * 44);
  });

  // Descrição / Subtítulo da oferta
  const ySub = cardY + 88 + Math.max(1, linhasTitulo.length) * 44 + 14;
  ctx.fillStyle = '#334155';
  ctx.font = '600 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const linhasSub = quebrarLinhas(
    ctx,
    params.subtitulo || 'Venha conferir nossas novidades e ofertas especiais em Indaiatuba.',
    larguraTexto - 48,
    3
  );
  linhasSub.forEach((l, idx) => {
    ctx.fillText(l, 72, ySub + idx * 34);
  });

  // Se tiver foto/logo enviada pelo comércio, desenha com destaque preservado no lado direito ("sem trocar logo")
  if (imgLogo) {
    const fotoX = 780;
    const fotoY = 120;
    const fotoW = 370;
    const fotoH = 414;

    // Fundo do quadro da foto com moldura
    ctx.fillStyle = '#ffffff';
    desenharRetanguloArredondado(ctx, fotoX, fotoY, fotoW, fotoH, 24);
    ctx.fill();
    ctx.strokeStyle = ehRubi ? '#fde047' : '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Clip arredondado para a imagem
    ctx.save();
    desenharRetanguloArredondado(ctx, fotoX + 6, fotoY + 6, fotoW - 12, fotoH - 12, 18);
    ctx.clip();

    // Desenha mantendo proporção (cover)
    const nw = imgLogo.naturalWidth || imgLogo.width || 1;
    const nh = imgLogo.naturalHeight || imgLogo.height || 1;
    const scale = Math.max((fotoW - 12) / nw, (fotoH - 12) / nh);
    const sw = nw * scale;
    const sh = nh * scale;
    const sx = fotoX + 6 + (fotoW - 12 - sw) / 2;
    const sy = fotoY + 6 + (fotoH - 12 - sh) / 2;
    ctx.drawImage(imgLogo, sx, sy, sw, sh);
    ctx.restore();

    // Selo discreto sobre a foto
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    desenharRetanguloArredondado(ctx, fotoX + 16, fotoY + fotoH - 46, fotoW - 32, 34, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 15px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('FOTO ORIGINAL DO COMÉRCIO', fotoX + fotoW / 2, fotoY + fotoH - 29);
    ctx.textAlign = 'left';
  }

  // Rodapé: Botão WhatsApp
  const whatsFormatado = formatarWhatsappExibicao(params.whatsapp || '');
  const textoBtn = `WhatsApp: ${whatsFormatado}`;
  ctx.font = '900 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const largBtn = Math.min(540, Math.max(320, ctx.measureText(textoBtn).width + 70));
  ctx.fillStyle = '#16a34a';
  desenharRetanguloArredondado(ctx, 48, 556, largBtn, 72, 18);
  ctx.fill();

  // Ícone WhatsApp
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(84, 592, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('W', 74, 593);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(textoBtn, 114, 593);

  // Rodapé direito: INDAIÁ VIEWS · Portal de Indaiatuba
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('INDAIÁ VIEWS · Portal de Indaiatuba', largura - 48, 578);
  ctx.fillStyle = ehRubi ? '#fde047' : '#fef08a';
  ctx.font = '700 17px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(limparChamadaWhatsapp(params.chamadaWhatsapp, params.whatsapp || ''), largura - 48, 608);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/jpeg', 0.92);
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

