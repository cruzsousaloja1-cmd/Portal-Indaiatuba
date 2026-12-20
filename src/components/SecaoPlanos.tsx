import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Gem,
  Megaphone,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CATEGORIAS_COMERCIO,
  type ContaUsuarioSaldo,
  type MeuPlanoStatus,
  type PlanoConfigItem,
} from '../types';
import { BarraVoltar } from './SecoesInternas';

type PlanoId = 'ouro' | 'rubi';
type FormaPagamento = 'pix' | 'cartao';

interface PlanoInfo {
  id: PlanoId;
  nome: string;
  duracao: string;
  parcelado: string;
  valorPix: string;
  beneficios: string[];
}

const PLANOS: PlanoInfo[] = [
  {
    id: 'ouro',
    nome: 'PLANO OURO',
    duracao: '6 meses de divulgação',
    parcelado: '6x R$49,90',
    valorPix: 'R$299,40',
    beneficios: [
      'Cadastro completo na vitrine oficial do Portal Comercial de Indaiatuba',
      'Destaque no carrossel de Histórias e nos Achados de Indaiatuba',
      'Participação no Cupom do Dia e visibilidade nas buscas do Dinho',
      'Botão direto para o seu WhatsApp em todos os anúncios e publicações',
      'Monetização por alcance: acumule 20 pontos a cada 100 visualizações válidas no fechamento do mês',
    ],
  },
  {
    id: 'rubi',
    nome: 'PLANO RUBI',
    duracao: '12 meses completos · Mais Vantajoso',
    parcelado: '12x R$49,90',
    valorPix: 'R$598,80',
    beneficios: [
      'Todos os benefícios do Plano Ouro garantidos durante 1 ano inteiro',
      'Prioridade máxima no Cupom do Dia, Sorteio Relâmpago e recomendações do Dinho',
      'Publicações ilimitadas de anúncios, promoções e vídeos curtos em tela cheia',
      'Selo de Comércio Verificado em Indaiatuba para atrair mais clientes',
      'Monetização acelerada por visualizações e suporte prioritário no Portal',
    ],
  },
];

interface SecaoPlanosProps {
  planosConfig?: PlanoConfigItem[];
  tokenUsuario?: string;
  contaAtiva?: ContaUsuarioSaldo | null;
  meuPlano?: MeuPlanoStatus | null;
  representanteCodigo?: string;
  onVoltar: () => void;
  onPedidoCriado?: () => void;
  onIrCriarAnuncio: (rascunho?: {
    titulo: string;
    texto: string;
    precoPromocao: string;
  }) => void;
}

export const SecaoPlanos: React.FC<SecaoPlanosProps> = ({
  planosConfig,
  tokenUsuario,
  contaAtiva,
  meuPlano,
  representanteCodigo,
  onVoltar,
  onPedidoCriado,
  onIrCriarAnuncio,
}) => {
  const planosExibidos = PLANOS.map((base) => {
    const custom = planosConfig?.find((p) => p.id === base.id);
    if (!custom) return base;
    return {
      ...base,
      nome: custom.nome || base.nome,
      duracao: custom.duracao || base.duracao,
      parcelado: custom.parcelado || base.parcelado,
      valorPix: custom.valorPix || base.valorPix,
      ativo: custom.ativo !== false,
    };
  }).filter((p) => ('ativo' in p ? p.ativo !== false : true));
  const [modalIAPlano, setModalIAPlano] = useState<PlanoInfo | null>(null);
  const [iaComercio, setIaComercio] = useState('');
  const [iaCategoria, setIaCategoria] = useState<string>(CATEGORIAS_COMERCIO[0]);
  const [iaOferta, setIaOferta] = useState('');
  const [iaGerando, setIaGerando] = useState(false);
  const [iaResultado, setIaResultado] = useState<{
    titulo: string;
    texto: string;
    precoPromocao: string;
  } | null>(null);

  const [pagamentoAberto, setPagamentoAberto] = useState<{
    plano: PlanoInfo;
    forma: FormaPagamento;
  } | null>(null);
  const [pagNomeComercio, setPagNomeComercio] = useState('');
  const [pagWhatsapp, setPagWhatsapp] = useState('');
  const [pagEnviando, setPagEnviando] = useState(false);
  const [pagConfirmado, setPagConfirmado] = useState(false);
  const [pagErro, setPagErro] = useState('');
  const [pixCopiado, setPixCopiado] = useState(false);

  const gerarAnuncioComIA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!iaComercio.trim() || !iaOferta.trim()) return;
    setIaGerando(true);
    try {
      const resp = await fetch('/api/planos/criar-com-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comercioNome: iaComercio.trim(),
          categoria: iaCategoria,
          oferta: iaOferta.trim(),
          plano: modalIAPlano?.nome || 'PLANO OURO',
        }),
      });
      const payload = (await resp.json()) as {
        titulo?: string;
        texto?: string;
        precoPromocao?: string;
      };
      setIaResultado({
        titulo: payload.titulo || `Oferta Especial na ${iaComercio.trim()}!`,
        texto:
          payload.texto ||
          `Aproveite hoje em Indaiatuba: ${iaOferta.trim()}. Atendimento rápido direto pelo nosso WhatsApp!`,
        precoPromocao: payload.precoPromocao || 'Oferta Especial',
      });
    } catch {
      setIaResultado({
        titulo: `Oferta Imperdível na ${iaComercio.trim()}`,
        texto: `Venha conferir em Indaiatuba: ${iaOferta.trim()}. Chame agora no WhatsApp e garanta o seu!`,
        precoPromocao: 'Promoção Hoje',
      });
    } finally {
      setIaGerando(false);
    }
  };

  const abrirPagamento = (plano: PlanoInfo, forma: FormaPagamento) => {
    setPagamentoAberto({ plano, forma });
    setPagNomeComercio((atual) => atual || contaAtiva?.nome || '');
    setPagWhatsapp((atual) => atual || contaAtiva?.whatsapp || '');
    setPagConfirmado(false);
    setPagErro('');
    setPixCopiado(false);
  };

  const confirmarPedidoPlano = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pagamentoAberto) return;
    if (!pagNomeComercio.trim() || !pagWhatsapp.trim()) {
      setPagErro('Informe o nome do seu comércio e seu WhatsApp para concluir.');
      return;
    }
    setPagEnviando(true);
    setPagErro('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/planos/pedido', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          plano: pagamentoAberto.plano.nome,
          formaPagamento: pagamentoAberto.forma,
          valor:
            pagamentoAberto.forma === 'pix'
              ? pagamentoAberto.plano.valorPix
              : pagamentoAberto.plano.parcelado,
          nomeComercio: pagNomeComercio.trim(),
          whatsapp: pagWhatsapp.trim(),
          representanteCodigo: representanteCodigo || undefined,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível registrar o pedido no Supabase.');
      }
      setPagConfirmado(true);
      onPedidoCriado?.();
    } catch (err) {
      setPagErro(err instanceof Error ? err.message : 'Erro ao confirmar pagamento.');
    } finally {
      setPagEnviando(false);
    }
  };

  const codigoPixCopiaECola =
    pagamentoAberto?.plano.id === 'rubi'
      ? '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-rubi5204000053039865406598.805802BR5925PORTAL COMERCIAL INDAIATUBA6304RUBI'
      : '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-ouro5204000053039865406299.405802BR5925PORTAL COMERCIAL INDAIATUBA6304OURO';

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(codigoPixCopiaECola);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo="Planos para Anunciar"
        subtitulo="Destaque seu comércio em toda Indaiatuba e venda mais todos os dias"
        onVoltar={onVoltar}
      />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 space-y-6">
        {meuPlano?.planoAtivo ? (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-600 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-base sm:text-lg font-black text-emerald-950">
                  {meuPlano.planoAtivo === 'rubi' ? 'Plano Rubi Ativo' : 'Plano Ouro Ativo'}
                </p>
                <p className="text-sm text-emerald-900 font-medium">
                  {meuPlano.planoAtivo === 'rubi'
                    ? 'Seu comércio já pode usar Criar banner com IA, Criar imagem com IA, Criar vídeo e Catálogo.'
                    : 'Seu comércio já pode usar Criar banner com IA e Criar imagem com IA direto no formulário de anúncio.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onIrCriarAnuncio()}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center gap-2 cursor-pointer"
            >
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>Criar Anúncio</span>
            </button>
          </div>
        ) : meuPlano?.pedidoAtual &&
          (meuPlano.pedidoAtual.status === 'aguardando_pagamento' ||
            meuPlano.pedidoAtual.status === 'pendente') ? (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 sm:p-5 flex items-start gap-3 shadow-xs">
            <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-base sm:text-lg font-black text-slate-950">
                {meuPlano.pedidoAtual.planoTipo === 'rubi' ||
                meuPlano.pedidoAtual.plano.toLowerCase().includes('rubi')
                  ? 'Plano Rubi aguardando confirmação do ADM'
                  : 'Plano Ouro aguardando confirmação do ADM'}
              </p>
              <p className="text-sm text-slate-700 font-medium">
                Seu pedido já foi salvo no Portal. Não precisa pedir novamente — assim que o ADM confirmar o pagamento, seus recursos serão liberados automaticamente.
              </p>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {(planosExibidos.length > 0 ? planosExibidos : PLANOS).map((plano) => {
            const ehRubi = plano.id === 'rubi';
            return (
              <div
                key={plano.id}
                className={`rounded-3xl overflow-hidden shadow-lg flex flex-col justify-between bg-white border-2 ${
                  ehRubi ? 'border-rose-600' : 'border-amber-500'
                }`}
              >
                <div>
                  <div
                    className={`p-5 text-white ${
                      ehRubi
                        ? 'bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600'
                        : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            ehRubi
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-950/15 text-slate-950'
                          }`}
                        >
                          {ehRubi ? (
                            <Gem className="w-6 h-6" />
                          ) : (
                            <Crown className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight leading-none">
                            {plano.nome}
                          </h2>
                          <p
                            className={`text-sm font-bold mt-1 ${
                              ehRubi ? 'text-amber-100' : 'text-slate-900'
                            }`}
                          >
                            {plano.duracao}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                      <p className="text-3xl sm:text-4xl font-black text-slate-950 tabular-nums leading-tight">
                        {plano.parcelado}
                      </p>
                      <p className="text-lg sm:text-xl font-extrabold text-emerald-700 tabular-nums">
                        ou {plano.valorPix} no Pix
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-base font-extrabold text-slate-950">
                        Todos os benefícios incluídos:
                      </p>
                      <ul className="space-y-2.5">
                        {plano.beneficios.map((beneficio) => (
                          <li
                            key={beneficio}
                            className="flex items-start gap-2.5 text-base text-slate-800 font-medium leading-snug"
                          >
                            <CheckCircle2
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                ehRubi ? 'text-rose-600' : 'text-amber-600'
                              }`}
                            />
                            <span>{beneficio}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalIAPlano(plano);
                      setIaResultado(null);
                    }}
                    className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-base sm:text-lg font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-5 h-5 shrink-0" />
                    <span>Criar com IA</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => abrirPagamento(plano, 'pix')}
                      className="min-h-[50px] px-3 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <QrCode className="w-5 h-5 shrink-0" />
                      <span>Pagar com Pix</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => abrirPagamento(plano, 'cartao')}
                      className="min-h-[50px] px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <CreditCard className="w-5 h-5 shrink-0" />
                      <span>Pagar com Cartão</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Criar Anúncio com IA */}
      {modalIAPlano && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalIAPlano(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-emerald-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h3 className="text-lg font-black">Criar Anúncio com IA · {modalIAPlano.nome}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalIAPlano(null)}
                aria-label="Fechar gerador com IA"
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <form onSubmit={gerarAnuncioComIA} className="space-y-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Nome do seu comércio *
                  </label>
                  <input
                    type="text"
                    value={iaComercio}
                    onChange={(e) => setIaComercio(e.target.value)}
                    placeholder="Ex: Pizzaria Bella Indaiá"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Categoria
                  </label>
                  <select
                    value={iaCategoria}
                    onChange={(e) => setIaCategoria(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950 bg-white"
                  >
                    {CATEGORIAS_COMERCIO.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    O que você quer anunciar ou promover? *
                  </label>
                  <textarea
                    rows={3}
                    value={iaOferta}
                    onChange={(e) => setIaOferta(e.target.value)}
                    placeholder="Ex: Pizza grande + refrigerante por R$ 59,90 só hoje com entrega grátis"
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <button
                  type="submit"
                  disabled={iaGerando || !iaComercio.trim() || !iaOferta.trim()}
                  className="w-full min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{iaGerando ? 'Criando anúncio com IA...' : 'Gerar Anúncio Agora'}</span>
                </button>
              </form>

              {iaResultado && (
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-4 space-y-2.5">
                  <p className="text-sm font-extrabold text-emerald-900">
                    Anúncio pronto gerado pela IA:
                  </p>
                  <p className="text-lg font-black text-slate-950">{iaResultado.titulo}</p>
                  <p className="text-sm font-extrabold text-emerald-800">
                    Preço destaque: {iaResultado.precoPromocao}
                  </p>
                  <p className="text-base text-slate-800 leading-relaxed">{iaResultado.texto}</p>

                  <button
                    type="button"
                    onClick={() => {
                      const rascunho = iaResultado;
                      setModalIAPlano(null);
                      onIrCriarAnuncio(rascunho);
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-extrabold cursor-pointer"
                  >
                    Usar e Publicar no Portal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Pagamento Pix / Cartão */}
      {pagamentoAberto && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPagamentoAberto(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {pagamentoAberto.forma === 'pix' ? (
                  <QrCode className="w-5 h-5 text-emerald-400" />
                ) : (
                  <CreditCard className="w-5 h-5 text-amber-400" />
                )}
                <h3 className="text-lg font-black">
                  {pagamentoAberto.plano.nome} ·{' '}
                  {pagamentoAberto.forma === 'pix' ? 'Pagamento com Pix' : 'Pagamento com Cartão'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPagamentoAberto(null)}
                aria-label="Fechar pagamento"
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-700">{pagamentoAberto.plano.duracao}</p>
                  <p className="text-2xl font-black text-emerald-800 tabular-nums">
                    {pagamentoAberto.forma === 'pix'
                      ? `${pagamentoAberto.plano.valorPix} no Pix`
                      : `${pagamentoAberto.plano.parcelado} no Cartão`}
                  </p>
                </div>
              </div>

              {pagamentoAberto.forma === 'pix' && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                  <p className="text-sm font-extrabold text-slate-900">
                    Código Pix Copia e Cola do Portal:
                  </p>
                  <p className="text-xs font-mono bg-white p-2.5 rounded-xl border border-slate-200 break-all text-slate-800">
                    {codigoPixCopiaECola}
                  </p>
                  <button
                    type="button"
                    onClick={copiarPix}
                    className="w-full min-h-[44px] rounded-xl bg-white hover:bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {pixCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{pixCopiado ? 'Código Pix Copiado!' : 'Copiar Código Pix'}</span>
                  </button>
                </div>
              )}

              {pagConfirmado ? (
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-600 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-950 font-black text-base">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                    <span>Pedido do {pagamentoAberto.plano.nome} registrado com sucesso!</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-800">
                    Você já pode criar seu anúncio agora. A ativação do plano é confirmada pelo ADM do Portal.
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPagamentoAberto(null);
                        onIrCriarAnuncio();
                      }}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-extrabold cursor-pointer"
                    >
                      Criar Anúncio Agora
                    </button>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 text-center">
                      Pedido registrado para {pagNomeComercio} ({pagamentoAberto.plano.nome}). A aprovação é feita pelo ADM do Portal.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={confirmarPedidoPlano} className="space-y-3">
                  <input
                    type="text"
                    value={pagNomeComercio}
                    onChange={(e) => setPagNomeComercio(e.target.value)}
                    placeholder="Nome do seu comércio *"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                  <input
                    type="tel"
                    value={pagWhatsapp}
                    onChange={(e) => setPagWhatsapp(e.target.value)}
                    placeholder="Seu WhatsApp com DDD *"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                  {pagErro && <p className="text-sm font-bold text-red-700">{pagErro}</p>}
                  <button
                    type="submit"
                    disabled={pagEnviando}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black cursor-pointer disabled:opacity-60"
                  >
                    {pagEnviando
                      ? 'Confirmando...'
                      : pagamentoAberto.forma === 'pix'
                      ? `Confirmar Pix (${pagamentoAberto.plano.valorPix})`
                      : `Confirmar Cartão (${pagamentoAberto.plano.parcelado})`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
