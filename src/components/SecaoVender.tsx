import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CampoFotoFullBleed } from './AjustadorFotoModal';
import { AvatarFullBleedAutor } from './SecaoFeedCidade';
import type { AlvoDenunciaSocial } from './ModalDenunciaSocial';
import {
  CATEGORIAS_PRODUTO_MORADOR,
  formatarWhatsappLink,
  type AnuncioProdutoMorador,
  type CategoriaProdutoMorador,
  type ContaUsuarioSaldo,
  type MonetizadorPerfil,
} from '../types';

interface SecaoVenderProps {
  produtosAtivos: AnuncioProdutoMorador[];
  usuarioLogado: boolean;
  tokenUsuario?: string;
  contaAtiva: MonetizadorPerfil | ContaUsuarioSaldo | null;
  onIrCadastroMonetizador: () => void;
  onAbrirPerfilPessoa: (identificador: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onProdutosAtualizados: (lista: AnuncioProdutoMorador[]) => void;
}

function formatarValidadeDias(expiraEm: string): string {
  const ms = Date.parse(expiraEm);
  if (!Number.isFinite(ms)) return '15 dias';
  const dias = Math.max(0, Math.ceil((ms - Date.now()) / (1000 * 60 * 60 * 24)));
  if (dias === 0) return 'Expira hoje';
  if (dias === 1) return 'Expira em 1 dia';
  return `Faltam ${dias} dias`;
}

export const SecaoVender: React.FC<SecaoVenderProps> = ({
  produtosAtivos,
  usuarioLogado,
  tokenUsuario,
  contaAtiva,
  onIrCadastroMonetizador,
  onAbrirPerfilPessoa,
  onAbrirDenuncia,
  onProdutosAtualizados,
}) => {
  const [aba, setAba] = useState<'comprar' | 'meus'>('comprar');
  const [categoriaFiltro, setCategoriaFiltro] = useState<'Todas' | CategoriaProdutoMorador>('Todas');
  const [busca, setBusca] = useState('');
  const [formAberto, setFormAberto] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [preco, setPreco] = useState('');
  const [categoria, setCategoria] = useState<CategoriaProdutoMorador>('Celular');
  const [bairro, setBairro] = useState('');
  const [whatsapp, setWhatsapp] = useState(contaAtiva?.whatsapp || '');
  const [descricao, setDescricao] = useState('');
  const [foto, setFoto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [meusAnuncios, setMeusAnuncios] = useState<AnuncioProdutoMorador[]>([]);
  const [carregandoMeus, setCarregandoMeus] = useState(false);
  const [acaoId, setAcaoId] = useState('');

  const carregarMeus = async () => {
    if (!usuarioLogado || !tokenUsuario) return;
    setCarregandoMeus(true);
    try {
      const resp = await fetch('/api/vender/meus', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (resp.ok) {
        const data = (await resp.json()) as { produtos?: AnuncioProdutoMorador[] };
        if (Array.isArray(data.produtos)) {
          setMeusAnuncios(data.produtos);
        }
      }
    } catch {
      // ignora
    } finally {
      setCarregandoMeus(false);
    }
  };

  useEffect(() => {
    if (aba === 'meus' && usuarioLogado && tokenUsuario) {
      void carregarMeus();
    }
  }, [aba, usuarioLogado, tokenUsuario]);

  const produtosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return produtosAtivos.filter((p) => {
      if (categoriaFiltro !== 'Todas' && p.categoria !== categoriaFiltro) return false;
      if (!q) return true;
      return (
        p.titulo.toLowerCase().includes(q) ||
        p.descricao.toLowerCase().includes(q) ||
        p.bairro.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [produtosAtivos, categoriaFiltro, busca]);

  const aoClicarAnunciar = () => {
    if (!usuarioLogado) {
      setErro('Cadastre-se grátis como Monetizador para anunciar seu produto por 15 dias.');
      return;
    }
    setErro('');
    setSucesso('');
    setFormAberto(true);
  };

  const enviarAnuncio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado || !tokenUsuario) {
      onIrCadastroMonetizador();
      return;
    }
    setEnviando(true);
    setErro('');
    setSucesso('');
    try {
      const resp = await fetch('/api/vender', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${tokenUsuario}`,
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          preco: preco.trim(),
          categoria,
          bairro: bairro.trim(),
          whatsapp: whatsapp.trim(),
          descricao: descricao.trim(),
          foto,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        mensagem?: string;
        produto?: AnuncioProdutoMorador;
      };
      if (!resp.ok) {
        throw new Error(data.erro || 'Não foi possível enviar seu anúncio.');
      }
      setSucesso(
        data.mensagem || 'Produto enviado! Após aprovação do ADM ele fica no ar por 15 dias grátis.'
      );
      setTitulo('');
      setPreco('');
      setBairro('');
      setDescricao('');
      setFoto('');
      setFormAberto(false);
      if (data.produto) {
        setMeusAnuncios((prev) => [data.produto!, ...prev]);
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar anúncio.');
    } finally {
      setEnviando(false);
    }
  };

  const marcarVendido = async (id: string) => {
    if (!tokenUsuario) return;
    setAcaoId(id);
    try {
      const resp = await fetch(`/api/vender/${id}/vendido`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        produtosAtivos?: AnuncioProdutoMorador[];
      };
      if (resp.ok) {
        setMeusAnuncios((prev) =>
          prev.map((p) => (p.id === id ? { ...p, vendido: true } : p))
        );
        if (Array.isArray(data.produtosAtivos)) {
          onProdutosAtualizados(data.produtosAtivos);
        }
      }
    } finally {
      setAcaoId('');
    }
  };

  const excluirMeu = async (id: string) => {
    if (!tokenUsuario) return;
    setAcaoId(id);
    try {
      const resp = await fetch(`/api/vender/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        produtosAtivos?: AnuncioProdutoMorador[];
      };
      if (resp.ok) {
        setMeusAnuncios((prev) => prev.filter((p) => p.id !== id));
        if (Array.isArray(data.produtosAtivos)) {
          onProdutosAtualizados(data.produtosAtivos);
        }
      }
    } finally {
      setAcaoId('');
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Cabeçalho */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-emerald-700 shrink-0" />
              <span>Comprar e Vender em Indaiatuba</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Anúncio de morador é grátis por 15 dias · aprovado pelo ADM · negócio direto no WhatsApp
            </p>
          </div>

          <button
            type="button"
            onClick={aoClicarAnunciar}
            className="min-h-[46px] px-4 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-[#FACC15]" />
            <span>Anunciar produto grátis</span>
          </button>
        </div>

        {/* Abas Comprar vs Meus anúncios */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAba('comprar')}
            className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-black cursor-pointer ${
              aba === 'comprar'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Produtos à venda ({produtosAtivos.length})
          </button>
          {usuarioLogado && (
            <button
              type="button"
              onClick={() => setAba('meus')}
              className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-black cursor-pointer ${
                aba === 'meus'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Meus anúncios
            </button>
          )}
        </div>

        {erro && !formAberto && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-bold text-amber-950">{erro}</p>
            {!usuarioLogado && (
              <button
                type="button"
                onClick={onIrCadastroMonetizador}
                className="min-h-[40px] px-4 rounded-xl bg-[#0B3D24] text-white text-xs font-black shrink-0 cursor-pointer"
              >
                Cadastrar grátis
              </button>
            )}
          </div>
        )}

        {sucesso && (
          <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{sucesso}</span>
          </p>
        )}
      </div>

      {/* Formulário de novo anúncio */}
      {formAberto && (
        <form
          onSubmit={enviarAnuncio}
          className="bg-white border-2 border-emerald-700 rounded-2xl p-4 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950">
                Anunciar produto grátis (15 dias)
              </h2>
              <p className="text-xs font-medium text-slate-600">
                Após o envio, o ADM aprova antes de aparecer para os moradores.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormAberto(false)}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <CampoFotoFullBleed
            label="Foto do produto (preenche todo o card) *"
            aspecto={4 / 3}
            foto={foto}
            onChange={setFoto}
            textoBotaoVazio="Enviar foto do produto"
            onErro={(msg) => setErro(msg)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Nome do produto *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Celular Samsung A54 128GB"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Categoria *
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaProdutoMorador)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm font-bold bg-white"
              >
                {CATEGORIAS_PRODUTO_MORADOR.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Preço *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="Ex.: R$ 1.150,00"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Bairro *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex.: Jardim Morada do Sol"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                WhatsApp para contato *
              </label>
              <input
                type="tel"
                required
                maxLength={30}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(19) 99999-9999"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                Descrição do produto
              </label>
              <textarea
                rows={3}
                maxLength={800}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Estado de conservação, detalhes e se entrega ou retira no bairro..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {erro && (
            <p className="text-xs sm:text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{erro}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormAberto(false)}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{enviando ? 'Enviando...' : 'Enviar para aprovação'}</span>
            </button>
          </div>
        </form>
      )}

      {aba === 'comprar' ? (
        <div className="space-y-4">
          {/* Busca + Filtro por categoria */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar produto ou bairro..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {(['Todas', ...CATEGORIAS_PRODUTO_MORADOR] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoriaFiltro(cat)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer border ${
                    categoriaFiltro === cat
                      ? 'bg-[#0B3D24] text-white border-[#0B3D24]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {produtosFiltrados.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <Tag className="w-8 h-8 text-emerald-700 mx-auto" />
              <p className="text-base font-black text-slate-900">
                Nenhum produto encontrado nesta categoria
              </p>
              <p className="text-sm text-slate-600">
                Tem algo parado em casa? Anuncie grátis por 15 dias para os moradores de Indaiatuba.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {produtosFiltrados.map((prod) => (
                <article
                  key={prod.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full aspect-[4/3] bg-slate-900 overflow-hidden">
                      <img
                        src={prod.foto}
                        alt={prod.titulo}
                        loading="lazy"
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-0.5">
                          {prod.categoria}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAbrirDenuncia({
                              tipoAlvo: 'produto_vender',
                              alvoId: prod.id,
                              tituloPreview: `${prod.titulo} (${prod.preco})`,
                            })
                          }
                          className="text-xs font-bold text-slate-500 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>Denunciar</span>
                        </button>
                      </div>

                      <h3 className="text-base font-black text-slate-950 leading-snug line-clamp-2">
                        {prod.titulo}
                      </h3>

                      <p className="text-xl font-black text-emerald-700 tabular-nums">
                        {prod.preco}
                      </p>

                      {prod.descricao && (
                        <p className="text-xs sm:text-sm text-slate-700 line-clamp-2">
                          {prod.descricao}
                        </p>
                      )}

                      <div className="pt-1 flex items-center justify-between gap-2 text-xs text-slate-600 font-semibold">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span className="truncate">{prod.bairro}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0 text-slate-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatarValidadeDias(prod.expiraEm)}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onAbrirPerfilPessoa(prod.usuarioId || prod.autorNome)}
                      className="flex items-center gap-2 text-left w-full cursor-pointer group"
                    >
                      <AvatarFullBleedAutor nome={prod.autorNome} foto={prod.autorFoto} tamanho="sm" />
                      <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-800 group-hover:underline truncate">
                        Anunciado por {prod.autorNome}
                      </span>
                    </button>

                    <a
                      href={formatarWhatsappLink(
                        prod.whatsapp,
                        `Olá ${prod.autorNome}! Vi seu anúncio "${prod.titulo}" (${prod.preco}) no INDAIÁ NEWS e tenho interesse.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Chamar no WhatsApp</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {carregandoMeus ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-600">
              Carregando seus anúncios...
            </div>
          ) : meusAnuncios.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-emerald-700 mx-auto" />
              <p className="text-base font-black text-slate-900">Você ainda não anunciou nenhum produto</p>
              <button
                type="button"
                onClick={aoClicarAnunciar}
                className="min-h-[44px] px-5 rounded-xl bg-[#0B3D24] text-white text-sm font-black cursor-pointer"
              >
                Anunciar primeiro produto grátis
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {meusAnuncios.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full aspect-[16/10] bg-slate-900 overflow-hidden">
                      <img
                        src={item.foto}
                        alt={item.titulo}
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                            item.vendido
                              ? 'bg-slate-200 text-slate-800'
                              : item.statusAprovacao === 'aprovado'
                              ? 'bg-emerald-100 text-emerald-900'
                              : item.statusAprovacao === 'rejeitado'
                              ? 'bg-red-100 text-red-900'
                              : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          {item.vendido
                            ? 'Vendido (fora do ar)'
                            : item.statusAprovacao === 'aprovado'
                            ? 'Aprovado e no ar'
                            : item.statusAprovacao === 'rejeitado'
                            ? 'Recusado pelo ADM'
                            : 'Aguardando aprovação ADM'}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          {formatarValidadeDias(item.expiraEm)}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-slate-950">{item.titulo}</h3>
                      <p className="text-lg font-black text-emerald-700">{item.preco}</p>
                      <p className="text-xs text-slate-600">
                        {item.categoria} · {item.bairro}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex items-center gap-2">
                    {!item.vendido && (
                      <button
                        type="button"
                        disabled={acaoId === item.id}
                        onClick={() => void marcarVendido(item.id)}
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-50"
                      >
                        Marcar como Vendido
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={acaoId === item.id}
                      onClick={() => void excluirMeu(item.id)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
