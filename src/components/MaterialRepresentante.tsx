import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Gem,
  Image as ImageIcon,
  MessageCircle,
  MessageSquareQuote,
  QrCode,
  Share2,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react';
import { formatarWhatsappLink } from '../types';

interface MaterialRepresentanteProps {
  nomeRepresentante: string;
  codigoRepresentante: string;
  linkRepresentante: string;
}

type AbaMaterial = 'todos' | 'textos' | 'artes' | 'roteiro' | 'planos';

interface ArteGerada {
  statusUrl: string;
  feedUrl: string;
  qrUrl: string;
}

function quebrarLinhasCanvas(
  ctx: CanvasRenderingContext2D,
  texto: string,
  larguraMax: number
): string[] {
  const palavras = texto.split(/\s+/);
  const linhas: string[] = [];
  let atual = '';
  for (const p of palavras) {
    const teste = atual ? `${atual} ${p}` : p;
    if (ctx.measureText(teste).width <= larguraMax) {
      atual = teste;
    } else {
      if (atual) linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function desenharRetanguloArredondado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function gerarImagemStatus(
  qrCanvas: HTMLCanvasElement,
  nomeRep: string,
  codigoRep: string
): Promise<string> {
  const largura = 1080;
  const altura = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, largura, altura);
  grad.addColorStop(0, '#091E3E');
  grad.addColorStop(0.55, '#123366');
  grad.addColorStop(1, '#064E3B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);

  // Faixa dourada superior discreta
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(0, 0, largura, 18);

  // Cabeçalho da marca
  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PORTAL COMERCIAL DE INDAIATUBA', largura / 2, 130);

  // Título principal obrigatório
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 76px system-ui, -apple-system, sans-serif';
  const linhasTitulo = quebrarLinhasCanvas(
    ctx,
    'Seu comércio no INDAIÁ VIEWS — Portal de Indaiatuba',
    920
  );
  let y = 265;
  for (const linha of linhasTitulo) {
    ctx.fillText(linha, largura / 2, y);
    y += 92;
  }

  // Subtítulo de benefícios
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 38px system-ui, -apple-system, sans-serif';
  const linhasSub = quebrarLinhasCanvas(
    ctx,
    'Mais clientes da cidade no seu WhatsApp todos os dias, sem cobrar comissão sobre suas vendas.',
    880
  );
  y += 30;
  for (const linha of linhasSub) {
    ctx.fillText(linha, largura / 2, y);
    y += 52;
  }

  // Cartão branco central para QR Code
  const cardW = 720;
  const cardH = 820;
  const cardX = (largura - cardW) / 2;
  const cardY = 640;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, 42);
  ctx.fill();
  ctx.restore();

  const qrSize = 540;
  ctx.drawImage(qrCanvas, (largura - qrSize) / 2, cardY + 56, qrSize, qrSize);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('Aponte a câmera para cadastrar', largura / 2, cardY + 662);

  ctx.fillStyle = '#123366';
  ctx.font = '900 42px monospace';
  ctx.fillText(`CÓDIGO: ${codigoRep}`, largura / 2, cardY + 738);

  // Rodapé com nome do representante e planos
  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('Plano Ouro R$ 299,40  |  Plano Rubi R$ 598,80', largura / 2, 1600);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Representante autorizado: ${nomeRep}`, largura / 2, 1710);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`portal-indaiatuba.onrender.com/?rep=${codigoRep}`, largura / 2, 1785);

  return canvas.toDataURL('image/png');
}

async function gerarImagemFeed(
  qrCanvas: HTMLCanvasElement,
  nomeRep: string,
  codigoRep: string
): Promise<string> {
  const tamanho = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = tamanho;
  canvas.height = tamanho;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, tamanho, tamanho);
  grad.addColorStop(0, '#0F2D5C');
  grad.addColorStop(0.65, '#163B75');
  grad.addColorStop(1, '#065F46');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, tamanho, tamanho);

  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(0, 0, tamanho, 14);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('DIVULGAÇÃO OFICIAL EM INDAIATUBA', 68, 92);

  // Título obrigatório
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 58px system-ui, -apple-system, sans-serif';
  const linhasTitulo = quebrarLinhasCanvas(
    ctx,
    'Seu comércio no INDAIÁ VIEWS — Portal de Indaiatuba',
    944
  );
  let y = 175;
  for (const linha of linhasTitulo) {
    ctx.fillText(linha, 68, y);
    y += 70;
  }

  // Bloco inferior dividido: benefícios à esquerda + QR Code à direita
  const qrBoxSize = 400;
  const qrBoxX = tamanho - qrBoxSize - 68;
  const qrBoxY = 445;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#FFFFFF';
  desenharRetanguloArredondado(ctx, qrBoxX, qrBoxY, qrBoxSize, 470, 28);
  ctx.fill();
  ctx.restore();

  ctx.drawImage(qrCanvas, qrBoxX + 32, qrBoxY + 28, 336, 336);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Escaneie para anunciar', qrBoxX + qrBoxSize / 2, qrBoxY + 402);
  ctx.fillStyle = '#123366';
  ctx.font = '900 28px monospace';
  ctx.fillText(codigoRep, qrBoxX + qrBoxSize / 2, qrBoxY + 444);

  // Coluna esquerda
  ctx.textAlign = 'left';
  const topicos = [
    'Vitrine oficial da cidade',
    'Contato direto no seu WhatsApp',
    'Destaque nos planos Ouro e Rubi',
    'Zero comissão sobre suas vendas',
  ];
  let ty = 485;
  ctx.font = '700 30px system-ui, -apple-system, sans-serif';
  for (const topico of topicos) {
    ctx.fillStyle = '#FCD34D';
    ctx.fillText('•', 68, ty);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(topico, 102, ty);
    ty += 64;
  }

  ctx.fillStyle = '#A7F3D0';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('Planos a partir de R$ 299,40', 68, 790);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Representante: ${nomeRep}`, 68, 860);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 22px monospace';
  ctx.fillText(`?rep=${codigoRep}`, 68, 905);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('portal-indaiatuba.onrender.com', 68, 1012);

  return canvas.toDataURL('image/png');
}

export const MaterialRepresentante: React.FC<MaterialRepresentanteProps> = ({
  nomeRepresentante,
  codigoRepresentante,
  linkRepresentante,
}) => {
  const [abaAtiva, setAbaAtiva] = useState<AbaMaterial>('todos');
  const [copiadoId, setCopiadoId] = useState('');
  const [avisoShare, setAvisoShare] = useState('');
  const [artes, setArtes] = useState<ArteGerada | null>(null);
  const [gerandoArtes, setGerandoArtes] = useState(true);

  const codigoLimpo = codigoRepresentante.trim().toUpperCase();
  const linkLimpo = linkRepresentante.trim();

  useEffect(() => {
    let cancelado = false;
    const gerar = async () => {
      if (!linkLimpo || !codigoLimpo) return;
      setGerandoArtes(true);
      try {
        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, linkLimpo, {
          width: 540,
          margin: 2,
          color: { dark: '#0F172A', light: '#FFFFFF' },
        });
        const qrUrl = qrCanvas.toDataURL('image/png');
        const [statusUrl, feedUrl] = await Promise.all([
          gerarImagemStatus(qrCanvas, nomeRepresentante, codigoLimpo),
          gerarImagemFeed(qrCanvas, nomeRepresentante, codigoLimpo),
        ]);
        if (!cancelado) {
          setArtes({ statusUrl, feedUrl, qrUrl });
        }
      } catch {
        // se canvas falhar em ambiente restrito, mantém estado tratado
      } finally {
        if (!cancelado) setGerandoArtes(false);
      }
    };
    void gerar();
    return () => {
      cancelado = true;
    };
  }, [codigoLimpo, linkLimpo, nomeRepresentante]);

  if (!codigoLimpo || !linkLimpo) {
    return null;
  }

  const copiarTexto = async (texto: string, id: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoId(id);
      window.setTimeout(() => setCopiadoId(''), 2400);
    } catch {
      // ignora se clipboard estiver bloqueado
    }
  };

  const baixarImagem = (dataUrl: string, nomeArquivo: string) => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const compartilharImagem = async (dataUrl: string, nomeArquivo: string, titulo: string) => {
    setAvisoShare('');
    try {
      const resp = await fetch(dataUrl);
      const blob = await resp.blob();
      const arquivo = new File([blob], nomeArquivo, { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [arquivo] }))) {
        await nav.share({
          title: titulo,
          text: `Seu comércio no INDAIÁ VIEWS — Portal de Indaiatuba! Cadastre-se pelo meu link (${codigoLimpo}): ${linkLimpo}`,
          files: [arquivo],
        });
        return;
      }
      if (nav.share) {
        await nav.share({
          title: titulo,
          text: `Seu comércio no INDAIÁ VIEWS — Portal de Indaiatuba! Cadastre-se pelo meu link (${codigoLimpo}): ${linkLimpo}`,
          url: linkLimpo,
        });
        return;
      }
    } catch {
      // fallback abaixo se cancelado ou indisponível
    }
    baixarImagem(dataUrl, nomeArquivo);
    await copiarTexto(linkLimpo, nomeArquivo);
    setAvisoShare('Imagem baixada e link copiado para você enviar no WhatsApp ou redes sociais.');
    window.setTimeout(() => setAvisoShare(''), 4000);
  };

  const textosProntos = [
    {
      id: 'texto-comercio',
      categoria: 'Para Comércio',
      titulo: 'Mensagem para cadastrar comércio',
      texto: `Olá! Tudo bem? Sou ${nomeRepresentante}, representante do INDAIÁ VIEWS — Portal de Indaiatuba. Estamos colocando empresas da cidade em destaque com botão direto para o seu WhatsApp e sem cobrar comissão nas suas vendas. Conheça os planos Ouro e Rubi e faça seu cadastro pelo meu link (${codigoLimpo}): ${linkLimpo}`,
    },
    {
      id: 'texto-servico',
      categoria: 'Para Profissional Autônomo',
      titulo: 'Mensagem para profissional de serviço se cadastrar grátis',
      texto: `Olá! Você presta serviços em Indaiatuba? No INDAIÁ VIEWS — Portal de Indaiatuba o cadastro de profissional autônomo é 100% GRÁTIS no plano básico, e o cliente chama direto no seu WhatsApp sem comissão sobre o serviço fechado. Entre pelo meu link (${codigoLimpo}) e divulgue seu trabalho: ${linkLimpo}`,
    },
    {
      id: 'texto-usuario',
      categoria: 'Para Usuário / Morador',
      titulo: 'Mensagem para usuário entrar e ganhar pontos publicando',
      texto: `Oi! Já conhece o INDAIÁ VIEWS — Portal de Indaiatuba? Lá você acompanha novidades da cidade, participa de sorteios, pega cupons e ainda ganha pontos publicando e indicando amigos! Entre pelo meu link (${codigoLimpo}) e comece agora: ${linkLimpo}`,
    },
  ];

  const roteiroAbordagem = [
    '1. Apresentação rápida (15 seg): "Oi! Sou representante do INDAIÁ VIEWS — Portal de Indaiatuba, um guia feito só para moradores e comércios da nossa cidade."',
    '2. Mostre o Portal no celular: abra a vitrine de Empresas, Serviços e Cupom do Dia para o dono ver na hora como o comércio dele aparece.',
    '3. Foque no ganho direto: explique que o cliente clica e cai direto no WhatsApp da loja — o Portal não cobra taxa nem comissão por venda.',
    '4. Apresente a tabela de planos: Ouro (6 meses por R$ 299,40 ou 6x R$ 49,90) ou Rubi (12 meses por R$ 598,80 ou 12x R$ 49,90 — sai metade do preço por mês no ano).',
    '5. Feche na hora com o seu QR Code ou link: peça para ele escanear seu QR Code ali mesmo ou envie o link no WhatsApp com seu código travado.',
  ];

  const objecoes = [
    {
      objecao: '“Já tenho Instagram”',
      resposta:
        'Excelente! O Instagram é ótimo para quem já te segue, e o Portal traz clientes novos de Indaiatuba que estão procurando o produto ou serviço agora na busca da cidade e vão direto para o seu WhatsApp.',
    },
    {
      objecao: '“Está caro”',
      resposta:
        'Dividido no cartão sai R$ 49,90 por mês — menos de R$ 1,70 por dia. Com apenas 1 ou 2 clientes novos que chegarem pelo Portal no mês, o plano inteiro já se paga.',
    },
    {
      objecao: '“Vou pensar”',
      resposta:
        'Claro! Enquanto você pensa, já podemos deixar o seu cadastro salvo gratuitamente pelo meu link com seu endereço e WhatsApp. Depois você só ativa o destaque Ouro ou Rubi quando quiser aparecer no topo.',
    },
    {
      objecao: '“Não tenho tempo”',
      resposta:
        'Você não precisa cuidar de nada: o cadastro leva 2 minutos pelo celular e nos planos Ouro e Rubi a equipe ainda pode organizar os destaques da sua loja sem tomar seu tempo do balcão.',
    },
  ];

  const planosTabela = [
    {
      id: 'ouro',
      nome: 'PLANO OURO',
      icone: Crown,
      precoTotal: 'R$ 299,40',
      parcelado: '6x de R$ 49,90',
      duracao: '6 meses de divulgação',
      corHeader: 'bg-amber-400 text-slate-950',
      borda: 'border-amber-400',
      beneficios: [
        'Cadastro completo na vitrine oficial do INDAIÁ VIEWS — Portal de Indaiatuba',
        'Criação de banner e imagem com IA para seus anúncios',
        'Destaque no carrossel de Empresas em Destaque da página inicial',
        'Participação no Cupom do Dia e visibilidade nas buscas do portal',
        'Botão direto para o WhatsApp da loja sem comissão sobre vendas',
        'Prioridade sobre cadastros gratuitos em serviços e buscas',
      ],
    },
    {
      id: 'rubi',
      nome: 'PLANO RUBI',
      icone: Gem,
      precoTotal: 'R$ 598,80',
      parcelado: '12x de R$ 49,90',
      duracao: '12 meses completos · Mais Vantajoso',
      corHeader: 'bg-[#123366] text-white',
      borda: 'border-[#123366]',
      beneficios: [
        'Todos os benefícios do Plano Ouro garantidos por 1 ano inteiro',
        'Banner e imagem com IA, vídeos com IA e catálogo completo',
        'Prioridade máxima no banner principal, Cupom do Dia e Sorteio Relâmpago',
        'Publicações de ofertas, promoções e até 30 vídeos por mês no Portal',
        'Selo de Comércio Verificado em Indaiatuba no card da empresa',
        'Direito a solicitar materiais de divulgação com Criador Local (conforme disponibilidade)',
      ],
    },
  ];

  const abas: Array<{ id: AbaMaterial; rotulo: string }> = [
    { id: 'todos', rotulo: 'Tudo' },
    { id: 'textos', rotulo: 'Textos WhatsApp' },
    { id: 'artes', rotulo: 'Banners e QR Code' },
    { id: 'roteiro', rotulo: 'Roteiro e Objeções' },
    { id: 'planos', rotulo: 'Planos Ouro e Rubi' },
  ];

  const mostrar = (aba: AbaMaterial) => abaAtiva === 'todos' || abaAtiva === aba;

  return (
    <section
      aria-label="Material do Representante"
      className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <p className="text-xs font-black uppercase tracking-wider text-emerald-800">
            Kit oficial · Código {codigoLimpo}
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Material do Representante
          </h2>
          <p className="text-sm text-slate-600">
            Tudo personalizado com o seu nome ({nomeRepresentante}) e seu link exclusivo para fechar mais vendas.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl shrink-0">
          {abas.map((aba) => (
            <button
              key={aba.id}
              type="button"
              onClick={() => setAbaAtiva(aba.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                abaAtiva === aba.id
                  ? 'bg-[#123366] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              {aba.rotulo}
            </button>
          ))}
        </div>
      </div>

      {/* 1. TEXTOS PRONTOS PARA WHATSAPP */}
      {mostrar('textos') && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-emerald-700 shrink-0" />
            <h3 className="text-lg font-black text-slate-950">
              1. Textos prontos para WhatsApp (com seu link automático)
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {textosProntos.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-[#123366]">
                    {item.categoria} · Código {codigoLimpo}
                  </p>
                  <h4 className="text-base font-black text-slate-950">{item.titulo}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed break-words">{item.texto}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => void copiarTexto(item.texto, item.id)}
                    className="min-h-[44px] flex-1 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiadoId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiadoId === item.id ? 'Copiado!' : 'Copiar'}</span>
                  </button>

                  <a
                    href={formatarWhatsappLink('', item.texto).replace('wa.me/55?', 'wa.me/?')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar no WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. BANNER STATUS WHATSAPP E ARTE INSTAGRAM/FACEBOOK COM QR CODE */}
      {mostrar('artes') && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#123366] shrink-0" />
              <h3 className="text-lg font-black text-slate-950">
                2. Banner para Status do WhatsApp e Arte para Instagram / Facebook
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-600">
              Gerados com seu nome, QR Code e código {codigoLimpo}
            </span>
          </div>

          {avisoShare && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold">
              {avisoShare}
            </div>
          )}

          {gerandoArtes || !artes ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm font-bold text-slate-600">
              Gerando suas artes exclusivas com QR Code...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Banner Status WhatsApp */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                    <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Banner para Status do WhatsApp (1080 × 1920)</span>
                  </div>
                  <div className="rounded-xl overflow-hidden bg-[#0F2D5C] border border-slate-300 max-h-[380px] flex items-center justify-center">
                    <img
                      src={artes.statusUrl}
                      alt={`Banner Status WhatsApp de ${nomeRepresentante}`}
                      referrerPolicy="no-referrer"
                      className="max-h-[380px] w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      baixarImagem(
                        artes.statusUrl,
                        `portal-indaiatuba-status-${codigoLimpo}.png`
                      )
                    }
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar imagem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void compartilharImagem(
                        artes.statusUrl,
                        `portal-indaiatuba-status-${codigoLimpo}.png`,
                        'Banner Status — INDAIÁ VIEWS — Portal de Indaiatuba'
                      )
                    }
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Compartilhar</span>
                  </button>
                </div>
              </div>

              {/* Arte Instagram / Facebook */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                    <ImageIcon className="w-4 h-4 text-[#123366] shrink-0" />
                    <span>Arte para Instagram e Facebook (1080 × 1080)</span>
                  </div>
                  <div className="rounded-xl overflow-hidden bg-[#0F2D5C] border border-slate-300 max-h-[380px] flex items-center justify-center">
                    <img
                      src={artes.feedUrl}
                      alt={`Arte Instagram e Facebook de ${nomeRepresentante}`}
                      referrerPolicy="no-referrer"
                      className="max-h-[380px] w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      baixarImagem(artes.feedUrl, `portal-indaiatuba-feed-${codigoLimpo}.png`)
                    }
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar imagem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void compartilharImagem(
                        artes.feedUrl,
                        `portal-indaiatuba-feed-${codigoLimpo}.png`,
                        'Arte Redes Sociais — INDAIÁ VIEWS — Portal de Indaiatuba'
                      )
                    }
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Compartilhar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* QR Code avulso rápido para mostrar na tela em loja */}
          {artes?.qrUrl && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={artes.qrUrl}
                  alt={`QR Code do representante ${codigoLimpo}`}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-xl border border-slate-300 bg-white p-1 shrink-0"
                />
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-950">
                    QR Code direto do seu link ({codigoLimpo})
                  </p>
                  <p className="text-xs text-slate-600 break-all font-mono">{linkLimpo}</p>
                  <p className="text-xs font-semibold text-emerald-800">
                    Mostre este QR Code na tela para o dono da loja abrir já com seu código travado.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  baixarImagem(artes.qrUrl, `qrcode-representante-${codigoLimpo}.png`)
                }
                className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Baixar QR Code</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. ROTEIRO DE ABORDAGEM EM LOJA + OBJEÇÕES */}
      {mostrar('roteiro') && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-[#123366] shrink-0" />
            <h3 className="text-lg font-black text-slate-950">
              3. Roteiro de abordagem em loja e respostas para objeções
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[#123366]" />
                <h4 className="text-base font-black text-slate-950">
                  Passo a passo curto na visita presencial
                </h4>
              </div>
              <ul className="space-y-2.5">
                {roteiroAbordagem.map((passo) => (
                  <li key={passo} className="text-sm text-slate-800 leading-relaxed">
                    {passo}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h4 className="text-base font-black text-slate-950">
                  Respostas prontas para as 4 objeções mais comuns
                </h4>
              </div>
              <div className="space-y-3">
                {objecoes.map((item) => (
                  <div
                    key={item.objecao}
                    className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-[#123366]">{item.objecao}</p>
                      <button
                        type="button"
                        onClick={() => void copiarTexto(item.resposta, item.objecao)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiadoId === item.objecao ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiadoId === item.objecao ? 'Copiada' : 'Copiar'}</span>
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {item.resposta}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. TABELA DOS PLANOS OURO E RUBI PARA MOSTRAR AO COMÉRCIO */}
      {mostrar('planos') && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-black text-slate-950">
              4. Tabela de Planos para mostrar ao comércio
            </h3>
            <span className="text-xs font-bold text-slate-600">
              Apresente os valores e feche com seu código {codigoLimpo}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {planosTabela.map((plano) => {
              const Icone = plano.icone;
              return (
                <div
                  key={plano.id}
                  className={`rounded-2xl bg-white border-2 ${plano.borda} overflow-hidden flex flex-col justify-between`}
                >
                  <div>
                    <div className={`p-4 ${plano.corHeader} flex items-center justify-between gap-2`}>
                      <div className="flex items-center gap-2">
                        <Icone className="w-5 h-5 shrink-0" />
                        <div>
                          <h4 className="text-base font-black leading-tight">{plano.nome}</h4>
                          <p className="text-xs font-bold opacity-90">{plano.duracao}</p>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="text-xl font-black leading-tight">{plano.precoTotal}</p>
                        <p className="text-xs font-extrabold opacity-90">ou {plano.parcelado}</p>
                      </div>
                    </div>

                    <ul className="p-4 space-y-2">
                      {plano.beneficios.map((ben) => (
                        <li
                          key={ben}
                          className="text-xs sm:text-sm text-slate-800 flex items-start gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{ben}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      Link de adesão: código {codigoLimpo}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void copiarTexto(
                          `${plano.nome} (${plano.duracao}): ${plano.precoTotal} à vista ou ${plano.parcelado}.\nBenefícios:\n- ${plano.beneficios.join('\n- ')}\nCadastre seu comércio pelo meu link: ${linkLimpo}`,
                          `tabela-${plano.id}`
                        )
                      }
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiadoId === `tabela-${plano.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiadoId === `tabela-${plano.id}` ? 'Plano copiado!' : 'Copiar plano'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
