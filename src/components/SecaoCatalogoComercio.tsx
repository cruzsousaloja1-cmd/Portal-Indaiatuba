import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Crown,
  Download,
  Gem,
  Loader2,
  MapPin,
  Phone,
  Share2,
  Store,
} from 'lucide-react';
import {
  corrigirMarcaIndaiaNews,
  formatarWhatsappLink,
  montarLinkCatalogoPublico,
  type CatalogoItem,
  type Comercio,
} from '../types';
import { baixarDataUrlImagem } from '../utils/bannerAnuncioHelper';
import { gerarImagemCatalogoRubi } from '../utils/videoRubiHelper';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import { BarraVoltar } from './SecoesInternas';

interface SecaoCatalogoComercioProps {
  comercio: Comercio | null;
  catalogo: CatalogoItem[];
  carregando?: boolean;
  erro?: string;
  onVoltar: () => void;
}

export const SecaoCatalogoComercio: React.FC<SecaoCatalogoComercioProps> = ({
  comercio,
  catalogo,
  carregando = false,
  erro = '',
  onVoltar,
}) => {
  const [copiado, setCopiado] = useState(false);
  const [baixandoImg, setBaixandoImg] = useState(false);
  const [erroDownload, setErroDownload] = useState('');

  const itens = (catalogo.length > 0 ? catalogo : comercio?.catalogo || []).slice(0, 20);
  const nomeComercio = corrigirMarcaIndaiaNews(comercio?.nome || 'Catálogo do Comércio');
  const whatsappComercio = comercio?.whatsapp || '';
  const linkCatalogo = montarLinkCatalogoPublico(comercio?.id || nomeComercio);

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(linkCatalogo);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  const compartilharCatalogoWhatsapp = () => {
    const linhas = [
      `🛍️ *Catálogo Oficial — ${nomeComercio}*`,
      comercio?.categoria ? `Categoria: ${comercio.categoria}` : '',
      itens.length > 0 ? `Confira nossos ${itens.length} produtos disponíveis:` : '',
      ...itens.slice(0, 6).map(
        (p) => `• *${p.nome}*${p.preco ? ` — ${p.preco}` : ''}`
      ),
      '',
      `📲 Veja todos os produtos e peça direto pelo link:`,
      linkCatalogo,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/?text=${encodeURIComponent(linhas)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const baixarCatalogoComoImagem = async () => {
    if (itens.length === 0) return;
    setBaixandoImg(true);
    setErroDownload('');
    try {
      const dataUrl = await gerarImagemCatalogoRubi({
        comercioNome: nomeComercio,
        whatsapp: whatsappComercio,
        categoria: comercio?.categoria,
        itens,
      });
      const slug =
        nomeComercio
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'catalogo';
      baixarDataUrlImagem(dataUrl, `${slug}-catalogo-rubi.jpg`);
    } catch (err) {
      setErroDownload(
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar a imagem do catálogo.'
      );
    } finally {
      setBaixandoImg(false);
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo={`Catálogo · ${nomeComercio}`}
        subtitulo={`${itens.length} ${
          itens.length === 1 ? 'produto disponível' : 'produtos disponíveis'
        } em Indaiatuba`}
        onVoltar={onVoltar}
      />

      <div className="max-w-5xl mx-auto px-4 space-y-5">
        {carregando ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-rose-600 mx-auto" />
            <p className="text-base font-bold text-slate-700">
              Carregando catálogo do comércio...
            </p>
          </div>
        ) : erro && !comercio ? (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6 text-center space-y-3">
            <p className="text-base font-black text-red-900">{erro}</p>
            <button
              type="button"
              onClick={onVoltar}
              className="min-h-[44px] px-5 rounded-xl bg-slate-900 text-white text-sm font-black cursor-pointer"
            >
              Voltar para Empresas
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-3xl bg-white border-2 border-rose-500 shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600 p-5 sm:p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-white">
                    <EmpresaFotoOuIniciais
                      foto={comercio?.foto}
                      nome={nomeComercio}
                      modo="avatar"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-black inline-flex items-center gap-1">
                        {comercio?.planoDestaque === 'ouro' ? (
                          <Crown className="w-3.5 h-3.5" />
                        ) : (
                          <Gem className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {comercio?.planoDestaque === 'ouro'
                            ? 'Plano Ouro'
                            : 'Catálogo Rubi'}
                        </span>
                      </span>
                      {comercio?.categoria && (
                        <span className="text-xs font-bold text-amber-100">
                          {comercio.categoria} · {comercio.bairro || 'Indaiatuba'}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black leading-tight truncate">
                      {nomeComercio}
                    </h2>
                    {comercio?.endereco && (
                      <p className="text-xs sm:text-sm text-rose-100 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{comercio.endereco}</span>
                      </p>
                    )}
                  </div>
                </div>

                {whatsappComercio && (
                  <a
                    href={formatarWhatsappLink(
                      whatsappComercio,
                      `Olá! Estou vendo o catálogo de ${nomeComercio} no INDAIÁ NEWS — Portal de Indaiatuba.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black inline-flex items-center gap-2 shadow-sm shrink-0"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>WhatsApp do Comércio</span>
                  </a>
                )}
              </div>

              <div className="p-4 sm:p-5 bg-rose-50/60 border-t border-rose-200 flex flex-wrap items-center justify-between gap-2.5">
                <div className="text-xs sm:text-sm font-bold text-slate-700 break-all">
                  Link do catálogo:{' '}
                  <span className="text-rose-800 font-extrabold">{linkCatalogo}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={copiarLink}
                    className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiado ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiado ? 'Link copiado!' : 'Copiar link'}</span>
                  </button>

                  {itens.length > 0 && (
                    <button
                      type="button"
                      disabled={baixandoImg}
                      onClick={() => void baixarCatalogoComoImagem()}
                      className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {baixandoImg ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>
                        {baixandoImg ? 'Gerando...' : 'Baixar catálogo'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={compartilharCatalogoWhatsapp}
                    className="min-h-[42px] px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>Compartilhar catálogo no WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>

            {erroDownload && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-300 text-sm font-bold text-red-800">
                {erroDownload}
              </p>
            )}

            {itens.length === 0 ? (
              <div className="bg-white border border-dashed border-rose-300 rounded-2xl p-8 text-center space-y-2">
                <BookOpen className="w-10 h-10 text-rose-500 mx-auto" />
                <h3 className="text-lg font-black text-slate-950">
                  Este comércio ainda não adicionou produtos ao catálogo.
                </h3>
                <p className="text-sm text-slate-600">
                  Use o botão do WhatsApp acima para falar diretamente com {nomeComercio}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {itens.map((produto) => (
                  <article
                    key={produto.id}
                    className="rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full bg-[#0B3D24] overflow-hidden">
                        {produto.foto ? (
                          <>
                            <img
                              src={produto.foto}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-40 pointer-events-none"
                            />
                            <img
                              src={produto.foto}
                              alt={produto.nome}
                              referrerPolicy="no-referrer"
                              className="relative z-10 w-full h-full object-contain p-1.5"
                            />
                          </>
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-rose-700 to-amber-600 flex flex-col items-center justify-center text-white p-4">
                            <BookOpen className="w-8 h-8 text-amber-200 mb-1" />
                            <span className="text-sm font-black text-center line-clamp-2">
                              {produto.nome}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base sm:text-lg font-black text-slate-950 leading-snug">
                            {corrigirMarcaIndaiaNews(produto.nome)}
                          </h3>
                          {produto.preco && (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-black shrink-0 tabular-nums">
                              {produto.preco}
                            </span>
                          )}
                        </div>
                        {produto.descricao && (
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                            {corrigirMarcaIndaiaNews(produto.descricao)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      <a
                        href={formatarWhatsappLink(
                          whatsappComercio,
                          `Olá, ${nomeComercio}! Quero pedir pelo catálogo do Portal:\n• Produto: *${produto.nome}*${
                            produto.preco ? `\n• Preço: ${produto.preco}` : ''
                          }\nCatálogo: ${linkCatalogo}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>Pedir no WhatsApp</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
