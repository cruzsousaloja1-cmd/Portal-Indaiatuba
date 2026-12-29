import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { CampoFotoFullBleed } from './AjustadorFotoModal';
import {
  CATEGORIAS_PRODUTO_MORADOR,
  PLANOS_ANUNCIO_CARROSSEL,
  formatarMoedaBRL,
  type AnuncioProdutoMorador,
  type CategoriaProdutoMorador,
  type ContaUsuarioSaldo,
  type DuracaoAnuncioCarrossel,
  type MonetizadorPerfil,
} from '../types';

export function formatarTempoRestanteCarrossel(prod: AnuncioProdutoMorador): string {
  if (prod.vendido) return 'Marcado como vendido';
  if (prod.estornado) return 'Pix devolvido pelo ADM';
  if (prod.statusAprovacao === 'rejeitado') return 'Recusado pelo ADM';
  if (!prod.pago) return 'Aguardando pagamento';
  if (prod.statusAprovacao === 'pendente') return 'Pago · Aguardando aprovação do ADM';
  const expMs = Date.parse(prod.expiraEm);
  if (!Number.isFinite(expMs)) return 'Ativo no carrossel';
  const diff = expMs - Date.now();
  if (diff <= 0) return 'Tempo encerrado';
  const horasTotais = Math.floor(diff / (60 * 60 * 1000));
  const dias = Math.floor(horasTotais / 24);
  const horas = horasTotais % 24;
  if (dias > 0) return `Restam ${dias}d ${horas}h`;
  const min = Math.max(1, Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000)));
  if (horas > 0) return `Restam ${horas}h ${min}min`;
  return `Restam ${min}min`;
}

export interface MeusAnunciosCarrosselListaProps {
  tokenUsuario?: string;
  onNovoAnuncio: () => void;
  onContinuarPagamento: (produto: AnuncioProdutoMorador) => void;
  onRenovarAnuncio: (produto: AnuncioProdutoMorador) => void;
  onPortalAtualizado?: () => void;
  refreshNonce?: number;
}

export const MeusAnunciosCarrosselLista: React.FC<MeusAnunciosCarrosselListaProps> = ({
  tokenUsuario,
  onNovoAnuncio,
  onContinuarPagamento,
  onRenovarAnuncio,
  onPortalAtualizado,
  refreshNonce = 0,
}) => {
  const [meus, setMeus] = useState<AnuncioProdutoMorador[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [processandoId, setProcessandoId] = useState<string>('');
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');

  const carregarMeus = useCallback(async () => {
    if (!tokenUsuario) {
      setMeus([]);
      return;
    }
    setCarregando(true);
    try {
      const resp = await fetch('/api/vender/meus', {
        credentials: 'include',
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        produtos?: AnuncioProdutoMorador[];
      };
      if (resp.ok && Array.isArray(data.produtos)) {
        setMeus(data.produtos);
      }
    } catch {
      // ignora erro de rede momentâneo
    } finally {
      setCarregando(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregarMeus();
  }, [carregarMeus, refreshNonce]);

  const marcarComoVendido = async (id: string) => {
    if (!tokenUsuario) return;
    setProcessandoId(id);
    setErro('');
    setAviso('');
    try {
      const resp = await fetch(`/api/vender/${encodeURIComponent(id)}/vendido`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        produto?: AnuncioProdutoMorador;
      };
      if (!resp.ok || !data.produto) {
        throw new Error(data.erro || 'Não foi possível marcar como vendido.');
      }
      setMeus((prev) => prev.map((p) => (p.id === id ? data.produto! : p)));
      setAviso('Anúncio marcado como Vendido e retirado do carrossel do topo.');
      onPortalAtualizado?.();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao marcar como vendido.');
    } finally {
      setProcessandoId('');
    }
  };

  if (!tokenUsuario) return null;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-emerald-700 shrink-0" />
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              Meus anúncios no carrossel
            </h2>
            <p className="text-xs font-medium text-slate-600">
              Acompanhe o tempo no carrossel do topo, renove ou marque como vendido.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNovoAnuncio}
          className="min-h-[38px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Anunciar produto no carrossel</span>
        </button>
      </div>

      {aviso && (
        <p className="text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{aviso}</span>
        </p>
      )}
      {erro && (
        <p className="text-xs font-bold text-red-800 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{erro}</span>
        </p>
      )}

      {carregando ? (
        <div className="py-6 text-center text-xs font-bold text-slate-500 inline-flex items-center justify-center gap-2 w-full">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
          <span>Carregando seus anúncios...</span>
        </div>
      ) : meus.length === 0 ? (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
          <p className="text-xs sm:text-sm font-bold text-slate-700">
            Você ainda não colocou nenhum produto para girar no carrossel do topo.
          </p>
          <button
            type="button"
            onClick={onNovoAnuncio}
            className="min-h-[40px] px-4 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black cursor-pointer"
          >
            Anunciar produto no carrossel (a partir de R$ 9,90)
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {meus.map((prod) => {
            const planoInfo =
              PLANOS_ANUNCIO_CARROSSEL.find((p) => p.id === prod.duracaoId) ||
              PLANOS_ANUNCIO_CARROSSEL[0];
            const expirado = Number.isFinite(Date.parse(prod.expiraEm))
              ? Date.parse(prod.expiraEm) <= Date.now()
              : false;
            const ativoNoCarrossel =
              Boolean(prod.pago) &&
              !prod.estornado &&
              prod.statusAprovacao === 'aprovado' &&
              !prod.vendido &&
              !expirado;

            return (
              <div
                key={prod.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src={prod.foto}
                      alt={prod.titulo}
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          prod.vendido
                            ? 'bg-slate-200 text-slate-800'
                            : prod.estornado
                            ? 'bg-blue-100 text-blue-900'
                            : !prod.pago
                            ? 'bg-amber-100 text-amber-950'
                            : ativoNoCarrossel
                            ? 'bg-emerald-100 text-emerald-900'
                            : expirado
                            ? 'bg-orange-100 text-orange-950'
                            : prod.statusAprovacao === 'rejeitado'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-sky-100 text-sky-950'
                        }`}
                      >
                        {ativoNoCarrossel
                          ? 'No carrossel do topo'
                          : prod.vendido
                          ? 'Vendido'
                          : prod.estornado
                          ? 'Pix devolvido'
                          : !prod.pago
                          ? 'Aguardando pagamento'
                          : prod.statusAprovacao === 'rejeitado'
                          ? 'Recusado pelo ADM'
                          : expirado
                          ? 'Expirado'
                          : 'Pago · Aguardando ADM'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {planoInfo.rotulo} · {planoInfo.valorTexto}
                      </span>
                    </div>
                    <p className="text-sm font-black text-slate-950 truncate">{prod.titulo}</p>
                    <p className="text-xs font-extrabold text-emerald-700">
                      {prod.preco} · <span className="text-slate-600 font-semibold">{prod.bairro}</span>
                    </p>
                    <p className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{formatarTempoRestanteCarrossel(prod)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                  {!prod.pago && !prod.vendido && !prod.estornado && (
                    <button
                      type="button"
                      onClick={() => onContinuarPagamento(prod)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      Pagar agora
                    </button>
                  )}

                  {(expirado || prod.vendido || !prod.pago || ativoNoCarrossel) && (
                    <button
                      type="button"
                      onClick={() => onRenovarAnuncio(prod)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Renovar ({planoInfo.valorTexto})</span>
                    </button>
                  )}

                  {!prod.vendido && (
                    <button
                      type="button"
                      disabled={processandoId === prod.id}
                      onClick={() => void marcarComoVendido(prod.id)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{processandoId === prod.id ? 'Salvando...' : 'Vendido'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export interface ModalAnuncioCarrosselProps {
  aberto: boolean;
  usuarioLogado: boolean;
  tokenUsuario?: string;
  contaAtiva: MonetizadorPerfil | ContaUsuarioSaldo | null;
  produtoInicial?: AnuncioProdutoMorador | null;
  modoRenovar?: boolean;
  onFechar: () => void;
  onIrCadastroMonetizador: () => void;
  onSucessoAtualizar: () => void;
}

export const ModalAnuncioCarrossel: React.FC<ModalAnuncioCarrosselProps> = ({
  aberto,
  usuarioLogado,
  tokenUsuario,
  contaAtiva,
  produtoInicial = null,
  modoRenovar = false,
  onFechar,
  onIrCadastroMonetizador,
  onSucessoAtualizar,
}) => {
  const [etapa, setEtapa] = useState<'form' | 'plano_pagamento' | 'checkout_pix' | 'pago'>('form');
  const [produtoSalvo, setProdutoSalvo] = useState<AnuncioProdutoMorador | null>(null);

  // Campos produto
  const [foto, setFoto] = useState('');
  const [titulo, setTitulo] = useState('');
  const [preco, setPreco] = useState('');
  const [categoria, setCategoria] = useState<CategoriaProdutoMorador>('Outros');
  const [bairro, setBairro] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [descricao, setDescricao] = useState('');

  // Escolha plano + pagamento
  const [duracaoId, setDuracaoId] = useState<DuracaoAnuncioCarrossel>('3d');
  const [formaPagamento, setFormaPagamento] = useState<'pix' | 'cartao'>('pix');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [emailPagador, setEmailPagador] = useState('');

  // Cartão
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [ccv, setCcv] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressNumber, setAddressNumber] = useState('');

  // Resultado Pix / status
  const [pixQrCodeBase64, setPixQrCodeBase64] = useState('');
  const [pixCopiaECola, setPixCopiaECola] = useState('');
  const [copiadoPix, setCopiadoPix] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [verificandoPix, setVerificandoPix] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagemFinal, setMensagemFinal] = useState('');

  useEffect(() => {
    if (!aberto) return;
    setErro('');
    setMensagemFinal('');
    setCopiadoPix(false);
    setEmailPagador(contaAtiva?.email || '');
    setHolderName(contaAtiva?.nome || '');

    if (produtoInicial) {
      setProdutoSalvo(produtoInicial);
      setFoto(produtoInicial.foto || '');
      setTitulo(produtoInicial.titulo || '');
      setPreco(produtoInicial.preco || '');
      setCategoria(produtoInicial.categoria || 'Outros');
      setBairro(produtoInicial.bairro || '');
      setWhatsapp(produtoInicial.whatsapp || '');
      setDescricao(produtoInicial.descricao || '');
      setDuracaoId(produtoInicial.duracaoId || '3d');

      if (!modoRenovar && produtoInicial.pixCopiaECola && !produtoInicial.pago) {
        setPixQrCodeBase64(produtoInicial.pixQrCode || '');
        setPixCopiaECola(produtoInicial.pixCopiaECola || '');
        setEtapa('checkout_pix');
      } else {
        setPixQrCodeBase64('');
        setPixCopiaECola('');
        setEtapa('plano_pagamento');
      }
    } else {
      setProdutoSalvo(null);
      setFoto('');
      setTitulo('');
      setPreco('');
      setCategoria('Outros');
      setBairro(contaAtiva?.cidade && contaAtiva.cidade !== 'Indaiatuba' ? contaAtiva.cidade : '');
      setWhatsapp(contaAtiva?.whatsapp || '');
      setDescricao('');
      setDuracaoId('3d');
      setFormaPagamento('pix');
      setPixQrCodeBase64('');
      setPixCopiaECola('');
      setEtapa('form');
    }
  }, [aberto, produtoInicial, modoRenovar, contaAtiva]);

  const verificarPagamentoPix = useCallback(
    async (silencioso = false) => {
      if (!produtoSalvo?.id || !tokenUsuario) return;
      if (!silencioso) setVerificandoPix(true);
      try {
        const resp = await fetch(
          `/api/vender/${encodeURIComponent(produtoSalvo.id)}/verificar-pagamento`,
          {
            method: 'POST',
            credentials: 'include',
            headers: {
              Authorization: `Bearer ${tokenUsuario}`,
              'X-Requested-With': 'XMLHttpRequest',
            },
          }
        );
        const data = (await resp.json().catch(() => ({}))) as {
          pago?: boolean;
          produto?: AnuncioProdutoMorador;
        };
        if (data.produto) {
          setProdutoSalvo(data.produto);
        }
        if (data.pago) {
          setMensagemFinal(
            data.produto?.statusAprovacao === 'aprovado'
              ? 'Pagamento confirmado! Seu anúncio já está girando no carrossel do topo.'
              : 'Pagamento confirmado! Seu anúncio foi enviado para aprovação do ADM para entrar no carrossel do topo.'
          );
          setEtapa('pago');
          onSucessoAtualizar();
        } else if (!silencioso) {
          setErro('Pagamento ainda não confirmado pela Asaas. Aguarde alguns segundos após pagar o Pix e tente novamente.');
        }
      } catch {
        if (!silencioso) {
          setErro('Não foi possível consultar o pagamento agora.');
        }
      } finally {
        if (!silencioso) setVerificandoPix(false);
      }
    },
    [produtoSalvo?.id, tokenUsuario, onSucessoAtualizar]
  );

  useEffect(() => {
    if (!aberto || etapa !== 'checkout_pix' || !produtoSalvo?.id) return undefined;
    const timer = window.setInterval(() => {
      void verificarPagamentoPix(true);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [aberto, etapa, produtoSalvo?.id, verificarPagamentoPix]);

  if (!aberto) return null;

  const planoAtual =
    PLANOS_ANUNCIO_CARROSSEL.find((p) => p.id === duracaoId) || PLANOS_ANUNCIO_CARROSSEL[0];

  const avancarParaDuracao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado || !tokenUsuario) {
      onFechar();
      onIrCadastroMonetizador();
      return;
    }
    if (!foto.trim()) {
      setErro('Envie uma foto real do produto preenchendo todo o espaço.');
      return;
    }
    if (!titulo.trim() || !preco.trim() || !bairro.trim() || !whatsapp.trim()) {
      setErro('Preencha nome do produto, preço, bairro e WhatsApp.');
      return;
    }
    setCarregando(true);
    setErro('');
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
          duracaoId,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        produto?: AnuncioProdutoMorador;
      };
      if (!resp.ok || !data.produto) {
        throw new Error(data.erro || 'Não foi possível salvar os dados do produto.');
      }
      setProdutoSalvo(data.produto);
      setEtapa('plano_pagamento');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar anúncio.');
    } finally {
      setCarregando(false);
    }
  };

  const gerarPagamentoAsaas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!produtoSalvo?.id || !tokenUsuario) return;
    setCarregando(true);
    setErro('');
    try {
      let alvoId = produtoSalvo.id;
      if (modoRenovar && produtoSalvo.pago) {
        const respRen = await fetch(`/api/vender/${encodeURIComponent(alvoId)}/renovar`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            Authorization: `Bearer ${tokenUsuario}`,
          },
          body: JSON.stringify({ duracaoId }),
        });
        const dataRen = (await respRen.json().catch(() => ({}))) as {
          erro?: string;
          produto?: AnuncioProdutoMorador;
        };
        if (!respRen.ok || !dataRen.produto) {
          throw new Error(dataRen.erro || 'Não foi possível preparar a renovação.');
        }
        setProdutoSalvo(dataRen.produto);
        alvoId = dataRen.produto.id;
      }

      if (formaPagamento === 'pix') {
        const resp = await fetch(`/api/vender/${encodeURIComponent(alvoId)}/pagar-pix`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            Authorization: `Bearer ${tokenUsuario}`,
          },
          body: JSON.stringify({
            duracaoId,
            cpfCnpj,
            email: emailPagador,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          erro?: string;
          jaPago?: boolean;
          pixQrCodeBase64?: string;
          pixCopiaECola?: string;
          produto?: AnuncioProdutoMorador;
        };
        if (!resp.ok) {
          throw new Error(data.erro || 'Não foi possível gerar o Pix.');
        }
        if (data.produto) setProdutoSalvo(data.produto);
        if (data.jaPago) {
          setMensagemFinal('Pagamento já confirmado! Seu anúncio segue para exibição no carrossel.');
          setEtapa('pago');
          onSucessoAtualizar();
          return;
        }
        setPixQrCodeBase64(data.pixQrCodeBase64 || '');
        setPixCopiaECola(data.pixCopiaECola || '');
        setEtapa('checkout_pix');
        onSucessoAtualizar();
      } else {
        const resp = await fetch(`/api/vender/${encodeURIComponent(alvoId)}/pagar-cartao`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            Authorization: `Bearer ${tokenUsuario}`,
          },
          body: JSON.stringify({
            duracaoId,
            cpfCnpj,
            email: emailPagador,
            cartao: {
              holderName,
              number: cardNumber,
              expiryMonth,
              expiryYear,
              ccv,
              cpfCnpj,
              email: emailPagador,
              postalCode,
              addressNumber,
            },
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          erro?: string;
          aprovadoImediatamente?: boolean;
          mensagem?: string;
          produto?: AnuncioProdutoMorador;
        };
        if (!resp.ok) {
          throw new Error(data.erro || 'Cartão recusado, tente outro cartão ou pague no Pix.');
        }
        if (data.produto) setProdutoSalvo(data.produto);
        setMensagemFinal(
          data.mensagem ||
            'Pagamento processado! Após confirmação e aprovação do ADM, seu anúncio entra no carrossel do topo.'
        );
        setEtapa('pago');
        onSucessoAtualizar();
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao processar pagamento.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[115] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Anunciar produto no carrossel"
    >
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <header className="px-4 sm:px-5 py-3.5 bg-[#0B3D24] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#FACC15] shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-emerald-200">
                Carrossel do topo · Venda de morador
              </p>
              <h2 className="text-base sm:text-lg font-black truncate">
                {modoRenovar ? 'Renovar anúncio no carrossel' : 'Anunciar produto no carrossel'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {!usuarioLogado ? (
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-3">
              <p className="text-base font-black text-slate-950">
                Entre ou faça seu cadastro grátis para anunciar no carrossel
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-700">
                Seu anúncio gira no carrossel em movimento do topo da tela inicial com foto grande, preço, bairro e seu WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  onFechar();
                  onIrCadastroMonetizador();
                }}
                className="min-h-[46px] px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm font-black cursor-pointer"
              >
                Cadastrar grátis como Monetizador / Entrar
              </button>
            </div>
          ) : etapa === 'form' ? (
            <form onSubmit={avancarParaDuracao} className="space-y-3.5">
              <CampoFotoFullBleed
                label="Foto real do produto (preenche todo o card) *"
                sublabel="Obrigatória · arraste e dê zoom para enquadrar"
                foto={foto}
                onChange={(nova) => {
                  setFoto(nova);
                  setErro('');
                }}
                aspecto={16 / 10}
                larguraSaida={1080}
                textoBotaoVazio="Escolher foto do produto"
                onErro={setErro}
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
                    placeholder="Ex.: iPhone 13 128GB conservado"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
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
                    placeholder="Ex.: R$ 2.100,00"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                    Categoria *
                  </label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value as CategoriaProdutoMorador)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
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
                    Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Ex.: Jardim Morada do Sol"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                    WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(19) 99999-9999"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  Detalhes do produto (opcional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Estado de conservação, entrega ou retirada..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>

              {erro && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{erro}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={carregando}
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {carregando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Validando produto...</span>
                  </>
                ) : (
                  <span>Escolher tempo no carrossel e pagar</span>
                )}
              </button>
            </form>
          ) : etapa === 'plano_pagamento' ? (
            <form onSubmit={gerarPagamentoAsaas} className="space-y-4">
              {produtoSalvo && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                  <div className="w-16 h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src={produtoSalvo.foto}
                      alt={produtoSalvo.titulo}
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-black text-slate-950 truncate">{produtoSalvo.titulo}</p>
                    <p className="text-xs font-bold text-emerald-700">
                      {produtoSalvo.preco} · {produtoSalvo.bairro}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-black uppercase tracking-wide text-slate-700">
                  1. Escolha quanto tempo seu produto gira no carrossel do topo:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {PLANOS_ANUNCIO_CARROSSEL.map((pl) => {
                    const sel = duracaoId === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => setDuracaoId(pl.id)}
                        className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition-all ${
                          sel
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-950 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <p className="text-xs sm:text-sm font-black">{pl.rotulo}</p>
                        <p className="text-sm sm:text-base font-black text-emerald-700 mt-0.5">
                          {pl.valorTexto}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-black uppercase tracking-wide text-slate-700">
                  2. Forma de pagamento ({planoAtual.rotulo} · {planoAtual.valorTexto}):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormaPagamento('pix')}
                    className={`min-h-[46px] px-3 rounded-xl border-2 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                      formaPagamento === 'pix'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>Pix instantâneo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormaPagamento('cartao')}
                    className={`min-h-[46px] px-3 rounded-xl border-2 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                      formaPagamento === 'cartao'
                        ? 'bg-[#0B3D24] text-white border-[#0B3D24]'
                        : 'bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>Cartão de Crédito</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">
                    CPF ou CNPJ do pagador *
                  </label>
                  <input
                    type="text"
                    required
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(e.target.value)}
                    placeholder="Somente números"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">
                    E-mail para recibo
                  </label>
                  <input
                    type="email"
                    value={emailPagador}
                    onChange={(e) => setEmailPagador(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              {formaPagamento === 'cartao' && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1">
                      Nome impresso no cartão *
                    </label>
                    <input
                      type="text"
                      required
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1">
                      Número do cartão *
                    </label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="0000 0000 0000 0000"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-xs font-extrabold text-slate-700 block mb-1">Mês *</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={expiryMonth}
                        onChange={(e) => setExpiryMonth(e.target.value)}
                        placeholder="MM"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold text-slate-700 block mb-1">Ano *</label>
                      <input
                        type="text"
                        required
                        maxLength={4}
                        value={expiryYear}
                        onChange={(e) => setExpiryYear(e.target.value)}
                        placeholder="AAAA"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold text-slate-700 block mb-1">CVV *</label>
                      <input
                        type="text"
                        required
                        maxLength={4}
                        value={ccv}
                        onChange={(e) => setCcv(e.target.value)}
                        placeholder="123"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-extrabold text-slate-700 block mb-1">CEP *</label>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="13330000"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold text-slate-700 block mb-1">Número *</label>
                      <input
                        type="text"
                        required
                        value={addressNumber}
                        onChange={(e) => setAddressNumber(e.target.value)}
                        placeholder="123"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {erro && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{erro}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={carregando}
                className="w-full min-h-[48px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {carregando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gerando pagamento...</span>
                  </>
                ) : (
                  <span>
                    {formaPagamento === 'pix'
                      ? `Gerar Pix de ${planoAtual.valorTexto}`
                      : `Pagar ${planoAtual.valorTexto} no Cartão`}
                  </span>
                )}
              </button>
            </form>
          ) : etapa === 'checkout_pix' ? (
            <div className="space-y-4 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <p className="text-sm font-black text-emerald-950">
                  Pix gerado: {formatarMoedaBRL(planoAtual.preco)} ({planoAtual.rotulo} no carrossel)
                </p>
                <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                  Assim que pagar, a confirmação é automática. Se o ADM recusar após pago, o Pix é devolvido integralmente.
                </p>
              </div>

              {pixQrCodeBase64 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-3 inline-block mx-auto">
                  <img
                    src={
                      pixQrCodeBase64.startsWith('data:')
                        ? pixQrCodeBase64
                        : `data:image/png;base64,${pixQrCodeBase64}`
                    }
                    alt="QR Code Pix"
                    className="w-48 h-48 mx-auto object-contain"
                  />
                </div>
              )}

              {pixCopiaECola && (
                <div className="space-y-2 text-left">
                  <label className="text-xs font-black text-slate-700 block">
                    Pix Copia e Cola:
                  </label>
                  <textarea
                    readOnly
                    rows={3}
                    value={pixCopiaECola}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(pixCopiaECola);
                        setCopiadoPix(true);
                        window.setTimeout(() => setCopiadoPix(false), 2500);
                      } catch {
                        // ignora
                      }
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiadoPix ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiadoPix ? 'Código Pix copiado!' : 'Copiar código Pix'}</span>
                  </button>
                </div>
              )}

              {erro && (
                <p className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  {erro}
                </p>
              )}

              <button
                type="button"
                disabled={verificandoPix}
                onClick={() => void verificarPagamentoPix(false)}
                className="w-full min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {verificandoPix ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Conferindo Pix na Asaas...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Já paguei, verificar pagamento agora</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="py-4 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-950">Pagamento recebido!</h3>
                <p className="text-sm font-medium text-slate-700">{mensagemFinal}</p>
              </div>
              {produtoSalvo && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-left">
                  <div className="w-14 h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src={produtoSalvo.foto}
                      alt={produtoSalvo.titulo}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-950 truncate">{produtoSalvo.titulo}</p>
                    <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      <span>{produtoSalvo.preco}</span>
                      <span>·</span>
                      <MapPin className="w-3 h-3" />
                      <span>{produtoSalvo.bairro}</span>
                    </p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={onFechar}
                className="w-full min-h-[46px] rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm font-black cursor-pointer"
              >
                Concluir
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
