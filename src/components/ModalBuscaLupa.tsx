import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Car,
  ChevronRight,
  Crown,
  Gem,
  MessageCircle,
  Search,
  ShoppingBag,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import {
  MAPA_SEGMENTOS_PORTAL,
  SEGMENTOS_PORTAL,
  type SegmentoPortalId,
} from '../config/segmentosPortal';
import {
  corrigirMarcaIndaiaNews,
  ehComercioPagoConfirmado,
  formatarMoedaBRL,
  formatarWhatsappLink,
  type AchadoIndaiatuba,
  type AnuncioProdutoMorador,
  type Comercio,
  type ServicoAutonomo,
} from '../types';

export interface ModalBuscaLupaProps {
  aberto: boolean;
  termoInicial?: string;
  comerciosPagos: Comercio[];
  produtosMoradores: AnuncioProdutoMorador[];
  achadosPagos: AchadoIndaiatuba[];
  servicosPagos: ServicoAutonomo[];
  onFechar: () => void;
  onAbrirSegmento: (segmento: SegmentoPortalId) => void;
  onVerComercio: (comercio: Comercio) => void;
  onVerProdutoCarrossel: (produto: AnuncioProdutoMorador) => void;
}

function normalizar(texto?: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const REGEX_TRANSPORTE =
  /transporte|mobilidade|corrida|motorista|motoboy|taxi|frete|mudanca|guincho|locacao|uber|\b99\b/;

export const ModalBuscaLupa: React.FC<ModalBuscaLupaProps> = ({
  aberto,
  termoInicial = '',
  comerciosPagos,
  produtosMoradores,
  achadosPagos,
  servicosPagos,
  onFechar,
  onAbrirSegmento,
  onVerComercio,
  onVerProdutoCarrossel,
}) => {
  const [termo, setTermo] = useState(termoInicial);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setTermo(termoInicial);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(id);
  }, [aberto, termoInicial]);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto, onFechar]);

  const termoNorm = useMemo(() => normalizar(termo), [termo]);
  const ehBuscaTransporte = useMemo(
    () => Boolean(termoNorm) && REGEX_TRANSPORTE.test(termoNorm),
    [termoNorm]
  );

  // Somente empresas pagas e ativas
  const comerciosSeguros = useMemo(
    () => (comerciosPagos || []).filter((c) => ehComercioPagoConfirmado(c)),
    [comerciosPagos]
  );

  const idsComerciosPagos = useMemo(
    () => new Set(comerciosSeguros.map((c) => c.id)),
    [comerciosSeguros]
  );

  // Somente produtos de morador pagos, aprovados, não vendidos e não vencidos
  const produtosCarrosselAtivos = useMemo(() => {
    const agora = Date.now();
    return (produtosMoradores || []).filter((item) => {
      if (!item || !item.pago || item.estornado || item.vendido) return false;
      if (item.statusAprovacao !== 'aprovado') return false;
      const exp = Date.parse(item.expiraEm || '');
      return Number.isFinite(exp) && exp > agora;
    });
  }, [produtosMoradores]);

  // Somente achados aprovados pertencentes a empresas pagas
  const achadosAtivos = useMemo(
    () =>
      (achadosPagos || []).filter(
        (a) =>
          (!a.statusAprovacao || a.statusAprovacao === 'aprovado') &&
          idsComerciosPagos.has(a.comercioId)
      ),
    [achadosPagos, idsComerciosPagos]
  );

  // Segmentos encontrados
  const segmentosFiltrados = useMemo(() => {
    if (!termoNorm) return SEGMENTOS_PORTAL;
    return SEGMENTOS_PORTAL.filter((seg) => {
      const info = MAPA_SEGMENTOS_PORTAL[seg.id];
      const base = normalizar(`${seg.rotulo} ${info?.frase || ''} ${info?.descricaoPagina || ''} ${seg.id}`);
      if (base.includes(termoNorm)) return true;
      if (seg.id === 'transporte' && ehBuscaTransporte) return true;
      return false;
    });
  }, [termoNorm, ehBuscaTransporte]);

  const empresasFiltradas = useMemo(() => {
    if (!termoNorm) return [];
    return comerciosSeguros.filter((item) => {
      const txt = normalizar(
        `${item.nome || ''} ${item.categoria || ''} ${item.bairro || ''} ${item.endereco || ''} ${item.anuncioTitulo || ''} ${item.anuncioTexto || ''} ${item.descricao || ''} ${item.planoDestaque ? `plano ${item.planoDestaque}` : ''}`
      );
      if (txt.includes(termoNorm)) return true;
      if (ehBuscaTransporte) {
        const cat = normalizar(item.categoria);
        return (
          cat.includes('motorista') ||
          cat.includes('motoboy') ||
          cat.includes('taxi') ||
          cat.includes('transporte') ||
          cat.includes('frete') ||
          cat.includes('guincho') ||
          cat.includes('locacao de veiculos')
        );
      }
      return false;
    });
  }, [comerciosSeguros, termoNorm, ehBuscaTransporte]);

  const produtosFiltrados = useMemo(() => {
    if (!termoNorm) return [];
    return produtosCarrosselAtivos.filter((item) => {
      const txt = normalizar(
        `${item.titulo || ''} ${item.categoria || ''} ${item.bairro || ''} ${item.descricao || ''} ${item.preco || ''} ${item.autorNome || ''} produto carrossel`
      );
      return txt.includes(termoNorm);
    });
  }, [produtosCarrosselAtivos, termoNorm]);

  const achadosFiltrados = useMemo(() => {
    if (!termoNorm) return [];
    return achadosAtivos.filter((a) => {
      const txt = normalizar(
        `${a.titulo || ''} ${a.comercioCategoria || ''} ${a.comercioNome || ''} ${a.comercioBairro || ''} ${a.precoNovo || ''} oferta achado produto`
      );
      return txt.includes(termoNorm);
    });
  }, [achadosAtivos, termoNorm]);

  const servicosFiltrados = useMemo(() => {
    if (!termoNorm) return [];
    return (servicosPagos || []).filter((s) => {
      const pago =
        s.statusAprovacao === 'aprovado' &&
        !s.pausado &&
        (s.planoDestaque === 'ouro' ||
          s.planoDestaque === 'rubi' ||
          Boolean(s.usuarioId && idsComerciosPagos.has(s.usuarioId)));
      if (!pago) return false;
      const txt = normalizar(
        `${s.nome || ''} ${s.profissao || ''} ${s.descricao || ''} ${s.bairros || ''} servico`
      );
      return txt.includes(termoNorm);
    });
  }, [servicosPagos, termoNorm, idsComerciosPagos]);

  if (!aberto) return null;

  const totalResultados =
    empresasFiltradas.length +
    produtosFiltrados.length +
    achadosFiltrados.length +
    servicosFiltrados.length +
    (termoNorm ? segmentosFiltrados.length : 0);

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Busca paga de empresas, produtos, serviços e segmentos"
      className="fixed inset-0 z-[98] flex flex-col bg-slate-100"
    >
      {/* Topo da Lupa */}
      <div className="bg-[#0B3D24] border-b-2 border-[#FACC15] px-3 sm:px-5 py-3 shrink-0 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar empresa, produto, serviço ou segmento..."
              aria-label="Buscar empresa, produto, serviço ou segmento"
              className="w-full h-12 pl-11 pr-10 rounded-2xl bg-white text-slate-950 placeholder:text-slate-500 text-sm sm:text-base font-bold focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
            {termo && (
              <button
                type="button"
                onClick={() => setTermo('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar busca"
            className="h-12 px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
            <span className="hidden sm:inline">Fechar</span>
          </button>
        </div>
        <p className="max-w-4xl mx-auto text-[11px] sm:text-xs font-bold text-[#FACC15] mt-1.5 px-1">
          Busca comercial: somente empresas pagas, anúncios pagos do carrossel, serviços ativos e segmentos.
        </p>
      </div>

      {/* Conteúdo rolável */}
      <div className="flex-1 overflow-y-auto pb-12">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 py-4 space-y-5">
          {/* Sem termo digitado: atalhos de segmentos e destaques pagos */}
          {!termoNorm ? (
            <>
              <section className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-black text-slate-950 px-1">
                  Segmentos de Indaiatuba
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SEGMENTOS_PORTAL.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => {
                        onFechar();
                        onAbrirSegmento(seg.id);
                      }}
                      className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-400 text-left flex items-center justify-between gap-2 cursor-pointer shadow-xs transition-colors"
                    >
                      <span className="text-sm font-black text-slate-900 truncate">
                        {seg.rotulo}
                      </span>
                      <ChevronRight className="w-4 h-4 text-emerald-700 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>

              {produtosCarrosselAtivos.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-base sm:text-lg font-black text-slate-950 px-1 inline-flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>Anúncios pagos no carrossel ({produtosCarrosselAtivos.length})</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {produtosCarrosselAtivos.slice(0, 6).map((prod) => (
                      <article
                        key={`lupa-prod-init-${prod.id}`}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                          <img
                            src={prod.foto}
                            alt={prod.titulo}
                            className="w-full h-full object-cover object-center block"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black shadow-sm">
                            Anúncio de morador
                          </span>
                        </div>
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs font-extrabold text-emerald-700 uppercase truncate">
                            {prod.categoria} · {prod.bairro}
                          </p>
                          <h3 className="text-base font-black text-slate-950 truncate">
                            {prod.titulo}
                          </h3>
                          <p className="text-lg font-black text-emerald-700">{prod.preco}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onFechar();
                                onVerProdutoCarrossel(prod);
                              }}
                              className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                            >
                              Ver anúncio
                            </button>
                            <a
                              href={formatarWhatsappLink(
                                prod.whatsapp,
                                `Olá! Vi seu anúncio "${prod.titulo}" (${prod.preco}) no INDAIÁ VIEWS.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {comerciosSeguros.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-base sm:text-lg font-black text-slate-950 px-1 inline-flex items-center gap-2">
                    <Store className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>Empresas em destaque ({comerciosSeguros.length})</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {comerciosSeguros.slice(0, 6).map((comercio) => (
                      <article
                        key={`lupa-emp-init-${comercio.id}`}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                          <EmpresaFotoOuIniciais
                            foto={comercio.foto}
                            nome={comercio.nome}
                            modo="card"
                          />
                          {(comercio.planoDestaque === 'ouro' ||
                            comercio.planoDestaque === 'rubi') && (
                            <span
                              className={`absolute top-2 left-2 px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 shadow-sm ${
                                comercio.planoDestaque === 'rubi'
                                  ? 'bg-rose-700 text-white'
                                  : 'bg-amber-400 text-slate-950'
                              }`}
                            >
                              {comercio.planoDestaque === 'rubi' ? (
                                <Gem className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Crown className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>{comercio.planoDestaque.toUpperCase()}</span>
                            </span>
                          )}
                        </div>
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs font-extrabold text-emerald-700 uppercase truncate">
                            {comercio.categoria} · {comercio.bairro || 'Indaiatuba'}
                          </p>
                          <h3 className="text-base font-black text-slate-950 truncate">
                            {corrigirMarcaIndaiaNews(comercio.nome)}
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onFechar();
                                onVerComercio(comercio);
                              }}
                              className="min-h-[42px] px-3 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black cursor-pointer"
                            >
                              Ver empresa
                            </button>
                            <a
                              href={formatarWhatsappLink(
                                comercio.whatsapp,
                                `Olá ${comercio.nome}! Encontrei sua empresa pela busca do INDAIÁ VIEWS.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <>
              {totalResultados === 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2 shadow-xs">
                  <p className="text-base font-black text-slate-950">
                    Nenhum anunciante pago encontrado para &ldquo;{termo.trim()}&rdquo;.
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-600">
                    A Lupa busca somente empresas pagas, produtos no carrossel, serviços ativos e segmentos. Publicações grátis do Feed não aparecem aqui.
                  </p>
                </div>
              )}

              {/* Segmento Transporte em destaque se corresponder */}
              {ehBuscaTransporte && (
                <section className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Car className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                        Segmento encontrado
                      </p>
                      <p className="text-base font-black text-slate-950">Transporte e Mobilidade</p>
                      <p className="text-xs font-medium text-slate-700">
                        Motorista de App, Motoboy, Táxi, Escolar, Frete, Guincho e Locação
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onFechar();
                      onAbrirSegmento('transporte');
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black cursor-pointer shrink-0"
                  >
                    Abrir Transporte
                  </button>
                </section>
              )}

              {/* Outros segmentos correspondentes */}
              {segmentosFiltrados.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-sm sm:text-base font-black text-slate-950 px-1">
                    Segmentos ({segmentosFiltrados.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {segmentosFiltrados.map((seg) => (
                      <button
                        key={`res-seg-${seg.id}`}
                        type="button"
                        onClick={() => {
                          onFechar();
                          onAbrirSegmento(seg.id);
                        }}
                        className="min-h-[48px] px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-left flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-sm font-black text-slate-950 truncate">
                          {seg.rotulo}
                        </span>
                        <ChevronRight className="w-4 h-4 text-emerald-700 shrink-0" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Empresas pagas */}
              {empresasFiltradas.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-950 px-1 inline-flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-emerald-700" />
                    <span>Empresas pagas ({empresasFiltradas.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {empresasFiltradas.map((comercio) => (
                      <article
                        key={`res-emp-${comercio.id}`}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                          <EmpresaFotoOuIniciais
                            foto={comercio.foto}
                            nome={comercio.nome}
                            modo="card"
                          />
                          {(comercio.planoDestaque === 'ouro' ||
                            comercio.planoDestaque === 'rubi') && (
                            <span
                              className={`absolute top-2 left-2 px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 shadow-sm ${
                                comercio.planoDestaque === 'rubi'
                                  ? 'bg-rose-700 text-white'
                                  : 'bg-amber-400 text-slate-950'
                              }`}
                            >
                              {comercio.planoDestaque === 'rubi' ? (
                                <Gem className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Crown className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>{comercio.planoDestaque.toUpperCase()}</span>
                            </span>
                          )}
                        </div>
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs font-extrabold text-emerald-700 uppercase truncate">
                            {comercio.categoria} · {comercio.bairro || 'Indaiatuba'}
                          </p>
                          <h4 className="text-base font-black text-slate-950 truncate">
                            {corrigirMarcaIndaiaNews(comercio.nome)}
                          </h4>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onFechar();
                                onVerComercio(comercio);
                              }}
                              className="min-h-[42px] px-3 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black cursor-pointer"
                            >
                              Ver empresa
                            </button>
                            <a
                              href={formatarWhatsappLink(
                                comercio.whatsapp,
                                `Olá ${comercio.nome}! Encontrei sua empresa pela busca do INDAIÁ VIEWS.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Produtos pagos no carrossel */}
              {produtosFiltrados.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-950 px-1 inline-flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-amber-600" />
                    <span>Produtos pagos no carrossel ({produtosFiltrados.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {produtosFiltrados.map((prod) => (
                      <article
                        key={`res-prod-${prod.id}`}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                          <img
                            src={prod.foto}
                            alt={prod.titulo}
                            className="w-full h-full object-cover object-center block"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black shadow-sm">
                            Anúncio de morador
                          </span>
                        </div>
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs font-extrabold text-emerald-700 uppercase truncate">
                            {prod.categoria} · {prod.bairro}
                          </p>
                          <h4 className="text-base font-black text-slate-950 truncate">
                            {prod.titulo}
                          </h4>
                          <p className="text-lg font-black text-emerald-700">{prod.preco}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onFechar();
                                onVerProdutoCarrossel(prod);
                              }}
                              className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                            >
                              Ver anúncio
                            </button>
                            <a
                              href={formatarWhatsappLink(
                                prod.whatsapp,
                                `Olá! Vi seu anúncio "${prod.titulo}" (${prod.preco}) no INDAIÁ VIEWS.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Achados pagos */}
              {achadosFiltrados.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-950 px-1 inline-flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-red-600" />
                    <span>Achados de empresas pagas ({achadosFiltrados.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {achadosFiltrados.map((achado) => {
                      const comp = comerciosSeguros.find((c) => c.id === achado.comercioId);
                      return (
                        <article
                          key={`res-ach-${achado.id}`}
                          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                        >
                          <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                            <EmpresaFotoOuIniciais
                              foto={achado.foto || comp?.foto}
                              nome={achado.comercioNome || achado.titulo}
                              modo="card"
                            />
                            <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black shadow-sm">
                              Achados
                            </span>
                          </div>
                          <div className="p-3.5 space-y-2">
                            <p className="text-xs font-extrabold text-red-700 uppercase truncate">
                              {achado.comercioNome} · {achado.comercioBairro || 'Indaiatuba'}
                            </p>
                            <h4 className="text-base font-black text-slate-950 truncate">
                              {achado.titulo}
                            </h4>
                            <p className="text-lg font-black text-emerald-700">
                              {formatarMoedaBRL(achado.precoNovo)}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {comp && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onFechar();
                                    onVerComercio(comp);
                                  }}
                                  className="min-h-[42px] px-3 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black cursor-pointer"
                                >
                                  Ver empresa
                                </button>
                              )}
                              {comp?.whatsapp && (
                                <a
                                  href={formatarWhatsappLink(
                                    comp.whatsapp,
                                    `Olá ${comp.nome}! Vi o achado "${achado.titulo}" (${formatarMoedaBRL(achado.precoNovo)}) no INDAIÁ VIEWS.`
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1"
                                >
                                  <MessageCircle className="w-4 h-4 shrink-0" />
                                  <span>WhatsApp</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Serviços pagos */}
              {servicosFiltrados.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-950 px-1 inline-flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-[#16366B]" />
                    <span>Serviços ativos ({servicosFiltrados.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {servicosFiltrados.map((s) => (
                      <article
                        key={`res-srv-${s.id}`}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                          <EmpresaFotoOuIniciais
                            foto={s.fotoProfissional || s.foto || s.fotos?.[0]}
                            nome={s.nome}
                            modo="card"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-[#16366B] text-white text-[11px] font-black shadow-sm">
                            {s.profissao}
                          </span>
                        </div>
                        <div className="p-3.5 space-y-2">
                          <h4 className="text-base font-black text-slate-950 truncate">
                            {s.nome}
                          </h4>
                          <p className="text-xs font-semibold text-slate-600 truncate">
                            {s.bairros || 'Indaiatuba'}
                          </p>
                          <a
                            href={formatarWhatsappLink(
                              s.whatsapp,
                              `Olá ${s.nome}! Encontrei seu serviço de ${s.profissao} na busca do INDAIÁ VIEWS.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full min-h-[42px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-4 h-4 shrink-0" />
                            <span>Chamar no WhatsApp</span>
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
