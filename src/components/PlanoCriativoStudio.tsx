import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CatalogoItem } from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';

interface PlanoCriativoStudioProps {
  planoAtivo: 'ouro' | 'rubi';
  tokenUsuario: string;
  comercioNome: string;
  categoria: string;
  tituloAtual: string;
  precoAtual: string;
  descricaoAtual: string;
  catalogoInicial: CatalogoItem[];
  onAplicarMidia: (tipo: 'foto' | 'video', dataUrl: string) => void;
  onAplicarTextoSeVazio: (sugestao: {
    titulo: string;
    preco: string;
    descricao: string;
  }) => void;
  onInserirTextoCatalogo: (texto: string) => void;
  onCatalogoSalvo?: (itens: CatalogoItem[]) => void;
}

interface CriativoGeradoIA {
  titulo: string;
  subtitulo: string;
  precoDestaque: string;
  chamada: string;
  selo: string;
  cenas: Array<{ titulo: string; texto: string; destaque: string }>;
}

function quebrarLinhasCanvas(
  ctx: CanvasRenderingContext2D,
  texto: string,
  larguraMax: number,
  maxLinhas: number
): string[] {
  const palavras = texto.trim().split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return [];
  const linhas: string[] = [];
  let atual = '';

  for (const palavra of palavras) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width <= larguraMax) {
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
  return linhas.slice(0, maxLinhas);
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

function renderizarBannerPng(
  dados: CriativoGeradoIA,
  comercioNome: string,
  ehRubi: boolean
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não suportado neste navegador.');

  const grad = ctx.createLinearGradient(0, 0, 1200, 675);
  if (ehRubi) {
    grad.addColorStop(0, '#7f1d1d');
    grad.addColorStop(0.55, '#be123c');
    grad.addColorStop(1, '#d97706');
  } else {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#065f46');
    grad.addColorStop(1, '#b45309');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 675);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.arc(1080, 110, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(120, 600, 180, 0, Math.PI * 2);
  ctx.fill();

  desenharRetanguloArredondado(ctx, 56, 52, 420, 48, 24);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(dados.selo.slice(0, 32), 82, 83);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(comercioNome.toUpperCase().slice(0, 42), 58, 152);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px system-ui, -apple-system, sans-serif';
  const linhasTitulo = quebrarLinhasCanvas(ctx, dados.titulo, 740, 2);
  linhasTitulo.forEach((linha, i) => {
    ctx.fillText(linha, 58, 232 + i * 68);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 30px system-ui, -apple-system, sans-serif';
  const linhasSub = quebrarLinhasCanvas(ctx, dados.subtitulo, 740, 3);
  const baseSubY = 232 + linhasTitulo.length * 68 + 30;
  linhasSub.forEach((linha, i) => {
    ctx.fillText(linha, 58, baseSubY + i * 42);
  });

  desenharRetanguloArredondado(ctx, 830, 180, 314, 240, 30);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.fillStyle = ehRubi ? '#be123c' : '#065f46';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('OFERTA EM DESTAQUE', 862, 235);

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 42px system-ui, -apple-system, sans-serif';
  const linhasPreco = quebrarLinhasCanvas(ctx, dados.precoDestaque, 260, 2);
  linhasPreco.forEach((linha, i) => {
    ctx.fillText(linha, 862, 302 + i * 50);
  });

  desenharRetanguloArredondado(ctx, 58, 540, 620, 74, 20);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(dados.chamada.slice(0, 38), 88, 587);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('INDAIÁ VIEWS · Portal de Indaiatuba', 800, 586);

  return canvas.toDataURL('image/png');
}

function renderizarImagemQuadradaPng(
  dados: CriativoGeradoIA,
  comercioNome: string,
  ehRubi: boolean
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não suportado neste navegador.');

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  if (ehRubi) {
    grad.addColorStop(0, '#4c0519');
    grad.addColorStop(0.5, '#be123c');
    grad.addColorStop(1, '#f59e0b');
  } else {
    grad.addColorStop(0, '#022c22');
    grad.addColorStop(0.5, '#047857');
    grad.addColorStop(1, '#d97706');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  desenharRetanguloArredondado(ctx, 64, 64, 952, 952, 42);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
  ctx.stroke();

  desenharRetanguloArredondado(ctx, 110, 116, 460, 54, 27);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(dados.selo.slice(0, 30), 140, 151);

  ctx.fillStyle = '#fde68a';
  ctx.font = '800 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(comercioNome.toUpperCase().slice(0, 32), 110, 238);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px system-ui, -apple-system, sans-serif';
  const linhasTitulo = quebrarLinhasCanvas(ctx, dados.titulo, 860, 3);
  linhasTitulo.forEach((linha, i) => {
    ctx.fillText(linha, 110, 332 + i * 80);
  });

  const subY = 332 + linhasTitulo.length * 80 + 24;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 36px system-ui, -apple-system, sans-serif';
  const linhasSub = quebrarLinhasCanvas(ctx, dados.subtitulo, 860, 3);
  linhasSub.forEach((linha, i) => {
    ctx.fillText(linha, 110, subY + i * 48);
  });

  desenharRetanguloArredondado(ctx, 110, 710, 860, 130, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = ehRubi ? '#be123c' : '#047857';
  ctx.font = '800 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('CONDIÇÃO ESPECIAL', 148, 756);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(dados.precoDestaque.slice(0, 28), 148, 814);

  desenharRetanguloArredondado(ctx, 110, 876, 860, 84, 24);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(dados.chamada.slice(0, 38), 148, 929);

  return canvas.toDataURL('image/png');
}

async function renderizarVideoAnimadoWebm(
  dados: CriativoGeradoIA,
  comercioNome: string
): Promise<string> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Seu navegador não suporta gravação de vídeo automática. Envie um vídeo da galeria.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não suportado.');
  if (typeof canvas.captureStream !== 'function') {
    throw new Error('Gravação de vídeo no navegador não disponível neste aparelho.');
  }

  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
    ? 'video/webm;codecs=vp8'
    : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : '';

  const stream = canvas.captureStream(24);
  const recorder = mime
    ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1_200_000 })
    : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const finalizado = new Promise<string>((resolve, reject) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime || 'video/webm' });
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Falha ao converter vídeo gerado.'));
      reader.readAsDataURL(blob);
    };
    recorder.onerror = () => reject(new Error('Falha ao gerar vídeo promocional.'));
  });

  const cenas =
    dados.cenas && dados.cenas.length >= 3
      ? dados.cenas.slice(0, 3)
      : [
          { titulo: comercioNome, texto: dados.subtitulo, destaque: dados.selo },
          { titulo: dados.precoDestaque, texto: dados.titulo, destaque: 'Só hoje em Indaiatuba' },
          { titulo: 'Fale agora!', texto: dados.chamada, destaque: 'INDAIÁ VIEWS · Portal de Indaiatuba' },
        ];

  const paletas = [
    ['#7f1d1d', '#be123c', '#f59e0b'],
    ['#0f172a', '#b45309', '#fbbf24'],
    ['#064e3b', '#047857', '#fbbf24'],
  ];

  recorder.start(250);
  const duracaoMs = 4500;
  const inicio = performance.now();

  await new Promise<void>((resolve) => {
    const desenharQuadro = (agora: number) => {
      const decorrido = agora - inicio;
      const progresso = Math.min(1, decorrido / duracaoMs);
      const cenaIdx = Math.min(2, Math.floor(progresso * 3));
      const progressoCena = (progresso * 3) % 1;
      const cena = cenas[cenaIdx];
      const pal = paletas[cenaIdx];

      const grad = ctx.createLinearGradient(0, 0, 720, 1280);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(0.6, pal[1]);
      grad.addColorStop(1, pal[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 1280);

      const deslocamento = Math.sin(progressoCena * Math.PI) * 18;
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.arc(580, 220 + deslocamento, 170, 0, Math.PI * 2);
      ctx.fill();

      desenharRetanguloArredondado(ctx, 56, 110, 380, 56, 28);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 22px system-ui, -apple-system, sans-serif';
      ctx.fillText('PLANO RUBI · INDAIATUBA', 86, 146);

      ctx.fillStyle = '#fde68a';
      ctx.font = '800 30px system-ui, -apple-system, sans-serif';
      ctx.fillText(comercioNome.toUpperCase().slice(0, 28), 58, 250);

      desenharRetanguloArredondado(ctx, 48, 320 - deslocamento * 0.4, 624, 540, 36);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.46)';
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 26px system-ui, -apple-system, sans-serif';
      ctx.fillText(cena.destaque.slice(0, 34), 86, 392);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px system-ui, -apple-system, sans-serif';
      const lTit = quebrarLinhasCanvas(ctx, cena.titulo, 540, 3);
      lTit.forEach((l, i) => ctx.fillText(l, 86, 480 + i * 68));

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 34px system-ui, -apple-system, sans-serif';
      const lTxt = quebrarLinhasCanvas(ctx, cena.texto, 540, 4);
      const baseTxt = 480 + lTit.length * 68 + 26;
      lTxt.forEach((l, i) => ctx.fillText(l, 86, baseTxt + i * 46));

      desenharRetanguloArredondado(ctx, 56, 980, 608, 94, 24);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 30px system-ui, -apple-system, sans-serif';
      ctx.fillText(dados.chamada.slice(0, 34), 92, 1038);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(56, 1150, 608 * progresso, 10);

      if (decorrido < duracaoMs) {
        window.requestAnimationFrame(desenharQuadro);
      } else {
        recorder.stop();
        stream.getTracks().forEach((t) => t.stop());
        resolve();
      }
    };
    window.requestAnimationFrame(desenharQuadro);
  });

  return finalizado;
}

export const PlanoCriativoStudio: React.FC<PlanoCriativoStudioProps> = ({
  planoAtivo,
  tokenUsuario,
  comercioNome,
  categoria,
  tituloAtual,
  precoAtual,
  descricaoAtual,
  catalogoInicial,
  onAplicarMidia,
  onAplicarTextoSeVazio,
  onInserirTextoCatalogo,
  onCatalogoSalvo,
}) => {
  const ehRubi = planoAtivo === 'rubi';
  const [gerando, setGerando] = useState<'banner' | 'imagem' | 'video' | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [erro, setErro] = useState('');

  const [catalogoAberto, setCatalogoAberto] = useState(false);
  const [itensCatalogo, setItensCatalogo] = useState<CatalogoItem[]>(catalogoInicial);
  const [catNome, setCatNome] = useState('');
  const [catPreco, setCatPreco] = useState('');
  const [catDescricao, setCatDescricao] = useState('');
  const [catFoto, setCatFoto] = useState('');
  const [salvandoCat, setSalvandoCat] = useState(false);
  const [msgCat, setMsgCat] = useState('');

  useEffect(() => {
    setItensCatalogo(catalogoInicial);
  }, [catalogoInicial]);

  const gerarCriativo = async (tipo: 'banner' | 'imagem' | 'video') => {
    if (tipo === 'video' && !ehRubi) return;
    setGerando(tipo);
    setErro('');
    setStatusMsg('');
    try {
      const resp = await fetch('/api/planos/gerar-criativo-ia', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          tipo,
          comercioNome: comercioNome || 'Seu Comércio',
          categoria: categoria || 'Comércios',
          oferta: descricaoAtual || tituloAtual || 'Oferta especial em Indaiatuba',
          preco: precoAtual || '',
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as CriativoGeradoIA & {
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível gerar com IA.');
      }

      const nomeFinal = comercioNome.trim() || 'Seu Comércio';
      if (tipo === 'banner') {
        const png = renderizarBannerPng(payload, nomeFinal, ehRubi);
        onAplicarMidia('foto', png);
        onAplicarTextoSeVazio({
          titulo: payload.titulo,
          preco: payload.precoDestaque,
          descricao: `${payload.subtitulo}\n\n${payload.chamada}`,
        });
        setStatusMsg('Banner criado com IA e aplicado ao anúncio!');
      } else if (tipo === 'imagem') {
        const png = renderizarImagemQuadradaPng(payload, nomeFinal, ehRubi);
        onAplicarMidia('foto', png);
        onAplicarTextoSeVazio({
          titulo: payload.titulo,
          preco: payload.precoDestaque,
          descricao: `${payload.subtitulo}\n\n${payload.chamada}`,
        });
        setStatusMsg('Imagem criada com IA e aplicada ao anúncio!');
      } else {
        const videoUrl = await renderizarVideoAnimadoWebm(payload, nomeFinal);
        onAplicarMidia('video', videoUrl);
        onAplicarTextoSeVazio({
          titulo: payload.titulo,
          preco: payload.precoDestaque,
          descricao: `${payload.subtitulo}\n\n${payload.chamada}`,
        });
        setStatusMsg('Vídeo promocional criado e aplicado ao anúncio!');
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao gerar criativo.');
    } finally {
      setGerando(null);
    }
  };

  const persistirCatalogo = async (novaLista: CatalogoItem[], mensagemSucesso: string) => {
    setSalvandoCat(true);
    setErro('');
    setMsgCat('');
    try {
      const resp = await fetch('/api/planos/catalogo', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({ catalogo: novaLista }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        catalogo?: CatalogoItem[];
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível salvar o catálogo no Supabase.');
      }
      const listaSalva = Array.isArray(payload.catalogo) ? payload.catalogo : novaLista;
      setItensCatalogo(listaSalva);
      onCatalogoSalvo?.(listaSalva);
      setMsgCat(mensagemSucesso);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar catálogo.');
    } finally {
      setSalvandoCat(false);
    }
  };

  const adicionarItemCatalogo = async () => {
    if (!catNome.trim()) {
      setErro('Informe o nome do produto ou serviço para adicionar ao catálogo.');
      return;
    }
    const novoItem: CatalogoItem = {
      id: `cat-${Date.now()}`,
      nome: catNome.trim().slice(0, 90),
      preco: catPreco.trim().slice(0, 40),
      descricao: catDescricao.trim().slice(0, 240) || undefined,
      foto: catFoto || undefined,
    };
    const proxima = [novoItem, ...itensCatalogo].slice(0, 30);
    await persistirCatalogo(proxima, 'Item salvo no Catálogo Rubi!');
    setCatNome('');
    setCatPreco('');
    setCatDescricao('');
    setCatFoto('');
  };

  const removerItemCatalogo = async (id: string) => {
    const proxima = itensCatalogo.filter((item) => item.id !== id);
    await persistirCatalogo(proxima, 'Item removido do catálogo.');
  };

  const selecionarFotoCatalogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setCatFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao ler foto do item.');
    }
  };

  return (
    <div
      className={`rounded-2xl border-2 p-4 space-y-3 ${
        ehRubi
          ? 'bg-gradient-to-br from-rose-50 via-amber-50 to-white border-rose-500'
          : 'bg-gradient-to-br from-amber-50 via-emerald-50 to-white border-amber-500'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-emerald-800">
            Benefícios desbloqueados · {ehRubi ? 'Plano Rubi Ativo' : 'Plano Ouro Ativo'}
          </p>
          <p className="text-sm sm:text-base font-black text-slate-950">
            Estúdio de Criação para seu Anúncio
          </p>
        </div>
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${ehRubi ? 'lg:grid-cols-4' : ''} gap-2.5`}>
        <button
          type="button"
          disabled={gerando !== null}
          onClick={() => gerarCriativo('banner')}
          className="min-h-[48px] px-3 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>{gerando === 'banner' ? 'Criando banner...' : 'Criar banner com IA'}</span>
        </button>

        <button
          type="button"
          disabled={gerando !== null}
          onClick={() => gerarCriativo('imagem')}
          className="min-h-[48px] px-3 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>{gerando === 'imagem' ? 'Criando imagem...' : 'Criar imagem com IA'}</span>
        </button>

        {ehRubi && (
          <>
            <button
              type="button"
              disabled={gerando !== null}
              onClick={() => gerarCriativo('video')}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
            >
              <Film className="w-4 h-4 shrink-0" />
              <span>{gerando === 'video' ? 'Gerando vídeo...' : 'Criar vídeo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCatalogoAberto((v) => !v)}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Catálogo ({itensCatalogo.length})</span>
            </button>
          </>
        )}
      </div>

      {statusMsg && (
        <div className="p-2.5 rounded-xl bg-emerald-100 border border-emerald-400 text-emerald-950 text-xs sm:text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {erro && (
        <p className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-bold text-red-700">
          {erro}
        </p>
      )}

      {ehRubi && catalogoAberto && (
        <div className="rounded-2xl bg-white border border-rose-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm sm:text-base font-black text-slate-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-rose-600" />
              <span>Catálogo Digital Rubi</span>
            </h4>
            {itensCatalogo.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const resumo = itensCatalogo
                    .map(
                      (item) =>
                        `• ${item.nome}${item.preco ? ` — ${item.preco}` : ''}${
                          item.descricao ? ` (${item.descricao})` : ''
                        }`
                    )
                    .join('\n');
                  onInserirTextoCatalogo(`Catálogo de Produtos:\n${resumo}`);
                  setMsgCat('Catálogo inserido na descrição do anúncio!');
                }}
                className="min-h-[36px] px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
              >
                Usar Catálogo no Anúncio
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={catNome}
              onChange={(e) => setCatNome(e.target.value)}
              placeholder="Nome do produto ou serviço *"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
            />
            <input
              type="text"
              value={catPreco}
              onChange={(e) => setCatPreco(e.target.value)}
              placeholder="Preço (ex: R$ 49,90)"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={catDescricao}
              onChange={(e) => setCatDescricao(e.target.value)}
              placeholder="Descrição curta (opcional)"
              className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
            />
            <label className="min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <ImageIcon className="w-4 h-4" />
              <span>{catFoto ? 'Foto ok' : 'Foto (opcional)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={selecionarFotoCatalogo}
                className="hidden"
              />
            </label>
            <button
              type="button"
              disabled={salvandoCat}
              onClick={adicionarItemCatalogo}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{salvandoCat ? 'Salvando...' : 'Adicionar'}</span>
            </button>
          </div>

          {msgCat && <p className="text-xs font-bold text-emerald-700">{msgCat}</p>}

          {itensCatalogo.length === 0 ? (
            <p className="text-xs text-slate-600">
              Adicione produtos ou serviços ao seu Catálogo Rubi para incluir rápido nos seus anúncios.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 max-h-56 overflow-y-auto">
              {itensCatalogo.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.foto && (
                      <img
                        src={item.foto}
                        alt={item.nome}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-950 truncate">
                        {item.nome}{' '}
                        {item.preco && (
                          <span className="text-emerald-700 font-black">· {item.preco}</span>
                        )}
                      </p>
                      {item.descricao && (
                        <p className="text-xs text-slate-600 truncate">{item.descricao}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={salvandoCat}
                    onClick={() => removerItemCatalogo(item.id)}
                    aria-label={`Remover ${item.nome}`}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
