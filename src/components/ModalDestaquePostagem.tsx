import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Crown,
  Gem,
  MessageCircle,
  Sparkles,
  Store,
} from 'lucide-react';
import { corrigirMarcaIndaiaNews, type Comercio } from '../types';
import type { ItemDestaqueHome } from './CarrosselDestaquesHome';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';

interface ModalDestaquePostagemProps {
  item: ItemDestaqueHome | null;
  onVoltar: () => void;
  onVerEmpresa: (comercio: Comercio) => void;
}

function formatarDataPtBr(iso?: string): string {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function montarLinkWhatsapp(whatsapp?: string, texto?: string): string {
  const dig = String(whatsapp || '').replace(/\D/g, '');
  if (dig.length < 10) return '';
  const num = dig.startsWith('55') ? dig : `55${dig}`;
  const msg = encodeURIComponent(
    texto || 'Olá! Vi sua publicação em destaque no INDAIÁ VIEWS.'
  );
  return `https://wa.me/${num}?text=${msg}`;
}

export const ModalDestaquePostagem: React.FC<ModalDestaquePostagemProps> = ({
  item,
  onVoltar,
  onVerEmpresa,
}) => {
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onVoltar();
      }
    };
    window.addEventListener('keydown', aoTecla);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', aoTecla);
    };
  }, [item, onVoltar]);

  if (!item) return null;

  const prodMorador = item.produtoMorador;
  const ehMorador = item.plano === 'morador' && Boolean(prodMorador);

  const titulo = corrigirMarcaIndaiaNews(
    prodMorador?.titulo || item.publicacao?.titulo || item.titulo || item.nomeEmpresa
  );
  const textoCompleto = corrigirMarcaIndaiaNews(
    prodMorador?.descricao ||
      item.publicacao?.texto ||
      item.texto ||
      item.comercio?.videoRubi?.texto ||
      item.comercio?.descricao ||
      ''
  );
  const nomeEmpresa = corrigirMarcaIndaiaNews(
    prodMorador?.autorNome || item.comercio?.nome || item.publicacao?.autorNome || item.nomeEmpresa
  );
  const dataExibicao = formatarDataPtBr(
    prodMorador?.pagoEm || item.dataIso || item.publicacao?.criadoEm || item.comercio?.videoRubi?.criadoEm
  );
  const whatsappEmpresa =
    prodMorador?.whatsapp || item.comercio?.whatsapp || item.comercio?.videoRubi?.whatsapp || '';
  const linkZap = montarLinkWhatsapp(
    whatsappEmpresa,
    prodMorador
      ? `Olá, ${nomeEmpresa}! Vi seu produto "${titulo}" (${prodMorador.preco}) no carrossel do INDAIÁ VIEWS.`
      : `Olá, ${nomeEmpresa}! Vi o destaque "${titulo}" no INDAIÁ VIEWS.`
  );

  const ehRubi = item.plano === 'rubi';
  const ehOuro = item.plano === 'ouro';

  const rotuloPlano = ehMorador
    ? 'Anúncio de morador'
    : ehRubi
    ? 'Plano Rubi'
    : ehOuro
    ? 'Plano Ouro'
    : 'Destaque';

  const classeSeloPlano = ehMorador
    ? 'bg-sky-700 text-white border-sky-300/60'
    : ehRubi
    ? 'bg-rose-600 text-white border-rose-300/60'
    : ehOuro
    ? 'bg-amber-400 text-slate-950 border-amber-200/80'
    : 'bg-emerald-600 text-white border-emerald-300/60';

  const videoSrc = item.tipo === 'Vídeo' ? item.videoUrl || '' : '';
  const imagemSrc = prodMorador?.foto || item.imagemUrl || item.posterUrl || item.comercio?.foto || '';

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/95 flex flex-col overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Destaque: ${titulo}`}
    >
      {/* Topo fixo com botão Voltar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 bg-[#064e3b] text-white border-b border-emerald-700/80 shadow-md">
        <button
          type="button"
          onClick={onVoltar}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-black cursor-pointer transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Voltar</span>
        </button>

        <div className="min-w-0 flex-1 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-200 truncate">
            {item.tipo} em Destaque
          </p>
          <p className="text-sm font-black text-white truncate">{nomeEmpresa}</p>
        </div>
      </header>

      {/* Conteúdo completo da postagem */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Mídia principal preenchendo todo o card sem faixas laterais */}
        <div className="w-full rounded-2xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl">
          {videoSrc ? (
            <div className="w-full max-h-[72vh] aspect-[9/16] sm:aspect-[16/9] overflow-hidden bg-slate-900">
              <video
                key={videoSrc}
                src={videoSrc}
                poster={item.posterUrl || undefined}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-cover object-center block"
              />
            </div>
          ) : imagemSrc ? (
            <div className="w-full max-h-[70vh] aspect-[16/10] overflow-hidden bg-slate-900">
              <img
                src={imagemSrc}
                alt={titulo}
                className="w-full h-full object-cover object-center block"
              />
            </div>
          ) : (
            <div className="aspect-video w-full overflow-hidden">
              <EmpresaFotoOuIniciais
                foto=""
                nome={nomeEmpresa}
                modo="hero"
                mostrarNomeAbaixo
              />
            </div>
          )}
        </div>

        {/* Informações completas */}
        <article className="rounded-2xl bg-white text-slate-900 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border ${classeSeloPlano}`}
            >
              {ehRubi ? (
                <Gem className="w-3.5 h-3.5 shrink-0" />
              ) : ehOuro ? (
                <Crown className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{rotuloPlano}</span>
            </span>

            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-extrabold border border-slate-200">
              {item.tipo}
            </span>

            {(item.comercio?.categoria || prodMorador?.categoria) && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                {prodMorador?.categoria || item.comercio?.categoria}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
              {titulo}
            </h1>
            {prodMorador && (
              <p className="text-2xl font-black text-emerald-700">
                {prodMorador.preco}
                {prodMorador.bairro ? (
                  <span className="text-sm font-bold text-slate-600 ml-2">· {prodMorador.bairro}</span>
                ) : null}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>{nomeEmpresa}</span>
              </span>
              {dataExibicao && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{dataExibicao}</span>
                </span>
              )}
            </div>
          </div>

          {textoCompleto && (
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
              {textoCompleto}
            </p>
          )}

          {item.comercio?.endereco && (
            <p className="text-xs sm:text-sm font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              Endereço: {item.comercio.endereco}
            </p>
          )}

          {/* Ações */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {item.comercio && (
              <button
                type="button"
                onClick={() => onVerEmpresa(item.comercio!)}
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>Ver página da empresa</span>
              </button>
            )}

            {linkZap && (
              <a
                href={linkZap}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{ehMorador ? 'Chamar no WhatsApp' : 'Falar no WhatsApp'}</span>
              </a>
            )}

            <button
              type="button"
              onClick={onVoltar}
              className="sm:w-auto min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Voltar</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
