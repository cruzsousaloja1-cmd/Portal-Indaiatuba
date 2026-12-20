import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Download,
  ExternalLink,
  Gem,
  Loader2,
  Megaphone,
  QrCode,
  Share2,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  CATEGORIAS_COMERCIO,
  type AnuncioPlanoGerado,
  type AtualizacaoTempoRealIA,
  type Comercio,
  type ContaUsuarioSaldo,
  type EventoTempoReal,
  type MeuPlanoStatus,
  type PlanoConfigItem,
  type Publicacao,
} from '../types';
import {
  baixarDataUrlImagem,
  dataUrlParaFile,
  gerarBannersAnuncioPortal,
} from '../utils/bannerAnuncioHelper';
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
  onAnuncioPublicado?: (payload: {
    publicacao: Publicacao;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onIrEmpresas?: () => void;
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
  onAnuncioPublicado,
  onIrEmpresas,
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
  const [iaWhatsapp, setIaWhatsapp] = useState('');
  const [iaCategoria, setIaCategoria] = useState<string>(CATEGORIAS_COMERCIO[0]);
  const [iaPrecoPromocao, setIaPrecoPromocao] = useState('');
  const [iaOferta, setIaOferta] = useState('');
  const [iaGerando, setIaGerando] = useState(false);
  const [iaErro, setIaErro] = useState('');
  const [iaResultado, setIaResultado] = useState<AnuncioPlanoGerado | null>(null);
  const [iaFormatoPreview, setIaFormatoPreview] = useState<'empresas' | 'status'>('empresas');
  const [iaSalvoNoSupabase, setIaSalvoNoSupabase] = useState(false);
  const [iaAvisoSalvamento, setIaAvisoSalvamento] = useState('');
  const [iaPublicando, setIaPublicando] = useState(false);
  const [iaErroPublicar, setIaErroPublicar] = useState('');
  const [iaPublicadoSucesso, setIaPublicadoSucesso] = useState(false);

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

  const abrirModalIAComPlano = (plano: PlanoInfo) => {
    setModalIAPlano(plano);
    setIaComercio(
      (atual) =>
        atual ||
        meuPlano?.pedidoAtual?.nomeComercio ||
        contaAtiva?.nome ||
        ''
    );
    setIaWhatsapp(
      (atual) =>
        atual ||
        meuPlano?.pedidoAtual?.whatsapp ||
        contaAtiva?.whatsapp ||
        ''
    );
    setIaErro('');
    setIaErroPublicar('');
    setIaPublicadoSucesso(false);
    setIaAvisoSalvamento('');
    setIaSalvoNoSupabase(false);
    setIaResultado(null);
    setIaFormatoPreview('empresas');
  };

  const executarGeracaoAnuncio = async (forcarModeloPortal = false) => {
    const comercioLimpo = iaComercio.trim();
    const ofertaLimpa = iaOferta.trim();
    const whatsappLimpo = iaWhatsapp.trim() || contaAtiva?.whatsapp || '';

    if (!comercioLimpo || !ofertaLimpa) {
      setIaErro('Informe o nome do comércio e o que você deseja anunciar.');
      return;
    }

    setIaGerando(true);
    setIaErro('');
    setIaErroPublicar('');
    setIaPublicadoSucesso(false);
    setIaAvisoSalvamento('');
    setIaSalvoNoSupabase(false);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 30000);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }

      const planoAlvo: 'ouro' | 'rubi' =
        meuPlano?.planoAtivo === 'rubi' || modalIAPlano?.id === 'rubi' ? 'rubi' : 'ouro';

      const resp = await fetch('/api/planos/criar-com-ia', {
        method: 'POST',
        credentials: 'include',
        signal: controller.signal,
        headers,
        body: JSON.stringify({
          comercioNome: comercioLimpo,
          categoria: iaCategoria,
          oferta: ofertaLimpa,
          precoPromocao: iaPrecoPromocao.trim(),
          whatsapp: whatsappLimpo,
          plano: planoAlvo === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
          forcarModeloPortal,
        }),
      });

      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        titulo?: string;
        texto?: string;
        precoPromocao?: string;
        chamadaWhatsapp?: string;
        usouModeloPortal?: boolean;
      };

      if (!resp.ok) {
        throw new Error(
          payload.erro || 'Não foi possível gerar o anúncio com a IA neste momento.'
        );
      }

      const tituloFinal =
        payload.titulo?.trim() || `${comercioLimpo}: Promoção Especial em ${iaCategoria}!`;
      const precoFinal =
        payload.precoPromocao?.trim() || iaPrecoPromocao.trim() || 'Oferta Especial';
      const textoFinal =
        payload.texto?.trim() ||
        `Aproveite hoje em Indaiatuba na ${comercioLimpo}: ${ofertaLimpa}. Atendimento rápido pelo WhatsApp!`;
      const chamadaFinal =
        payload.chamadaWhatsapp?.trim() ||
        `Chame ${comercioLimpo} no WhatsApp${whatsappLimpo ? ` (${whatsappLimpo})` : ''} e garanta o seu!`;

      const banners = gerarBannersAnuncioPortal({
        comercioNome: comercioLimpo,
        categoria: iaCategoria,
        titulo: tituloFinal,
        texto: textoFinal,
        precoPromocao: precoFinal,
        chamadaWhatsapp: chamadaFinal,
        whatsapp: whatsappLimpo,
        plano: planoAlvo,
      });

      const anuncioCompleto: AnuncioPlanoGerado = {
        titulo: tituloFinal,
        texto: textoFinal,
        precoPromocao: precoFinal,
        chamadaWhatsapp: chamadaFinal,
        comercioNome: comercioLimpo,
        categoria: iaCategoria,
        whatsapp: whatsappLimpo,
        plano: planoAlvo,
        bannerEmpresas: banners.bannerEmpresas,
        bannerStatus: banners.bannerStatus,
        usouModeloPortal: Boolean(payload.usouModeloPortal || forcarModeloPortal),
        geradoEm: new Date().toISOString(),
        pedidoPlanoId: meuPlano?.pedidoAtual?.id,
      };

      setIaResultado(anuncioCompleto);

      // Persistir anúncio gerado no Supabase vinculado ao comércio e ao plano ativo
      try {
        const respSave = await fetch('/api/planos/salvar-anuncio-gerado', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify(anuncioCompleto),
        });
        const savePayload = (await respSave.json().catch(() => ({}))) as {
          ok?: boolean;
          salvoNoSupabase?: boolean;
          aviso?: string;
          erro?: string;
        };
        if (respSave.ok && savePayload.salvoNoSupabase) {
          setIaSalvoNoSupabase(true);
        } else if (savePayload.aviso || savePayload.erro) {
          setIaAvisoSalvamento(
            savePayload.aviso ||
              savePayload.erro ||
              'Prévia pronta; clique em Publicar no Portal para gravar na vitrine.'
          );
        }
      } catch {
        setIaAvisoSalvamento('Prévia gerada; ao publicar, ela será gravada na vitrine do Supabase.');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setIaErro(
          'Tempo limite de 30 segundos atingido. O carregamento foi interrompido para não travar — toque em "Gerar com Modelo Pronto do Portal" abaixo.'
        );
      } else {
        setIaErro(
          err instanceof Error
            ? err.message
            : 'Erro ao gerar anúncio com IA. Tente novamente ou use o Modelo Pronto do Portal.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIaGerando(false);
    }
  };

  const gerarAnuncioComIA = async (e: React.FormEvent) => {
    e.preventDefault();
    await executarGeracaoAnuncio(false);
  };

  const baixarBannerAtual = () => {
    if (!iaResultado) return;
    const slug = iaResultado.comercioNome
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'anuncio';
    if (iaFormatoPreview === 'status') {
      baixarDataUrlImagem(iaResultado.bannerStatus, `${slug}-status-whatsapp.jpg`);
    } else {
      baixarDataUrlImagem(iaResultado.bannerEmpresas, `${slug}-carrossel-empresas.jpg`);
    }
  };

  const compartilharNoWhatsapp = async () => {
    if (!iaResultado) return;
    const urlPortal = typeof window !== 'undefined' ? window.location.origin : '';
    const msgCompleta = [
      `*${iaResultado.comercioNome}* (${iaResultado.categoria})`,
      `🔥 *${iaResultado.titulo}*`,
      `💰 *${iaResultado.precoPromocao}*`,
      '',
      iaResultado.texto,
      '',
      `📲 ${iaResultado.chamadaWhatsapp}`,
      iaResultado.whatsapp ? `WhatsApp: ${iaResultado.whatsapp}` : '',
      urlPortal ? `Veja no Portal Comercial de Indaiatuba: ${urlPortal}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const imgAtual =
      iaFormatoPreview === 'status' ? iaResultado.bannerStatus : iaResultado.bannerEmpresas;
    const arquivo = dataUrlParaFile(
      imgAtual,
      iaFormatoPreview === 'status' ? 'banner-status.jpg' : 'banner-empresas.jpg'
    );

    if (
      arquivo &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      (!navigator.canShare || navigator.canShare({ files: [arquivo] }))
    ) {
      try {
        await navigator.share({
          title: iaResultado.titulo,
          text: msgCompleta,
          files: [arquivo],
        });
        return;
      } catch {
        // segue para wa.me
      }
    }

    const urlWa = `https://wa.me/?text=${encodeURIComponent(msgCompleta)}`;
    window.open(urlWa, '_blank', 'noopener,noreferrer');
  };

  const publicarAnuncioGeradoNoPortal = async () => {
    if (!iaResultado) return;
    if (!tokenUsuario || !contaAtiva?.id) {
      setIaErroPublicar(
        'Entre na sua conta antes de publicar na vitrine ou use o formulário completo.'
      );
      return;
    }

    setIaPublicando(true);
    setIaErroPublicar('');
    try {
      const resp = await fetch('/api/planos/publicar-anuncio', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(iaResultado),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        publicacao?: Publicacao;
        comercios?: Comercio[];
        tempoReal?: EventoTempoReal[];
        tempoRealIA?: AtualizacaoTempoRealIA[];
      };

      if (!resp.ok || !payload.publicacao) {
        throw new Error(payload.erro || 'Não foi possível publicar o anúncio no Portal.');
      }

      setIaPublicadoSucesso(true);
      setIaSalvoNoSupabase(true);
      onAnuncioPublicado?.({
        publicacao: payload.publicacao,
        comercios: payload.comercios,
        tempoReal: payload.tempoReal,
        tempoRealIA: payload.tempoRealIA,
      });
      onPedidoCriado?.();
    } catch (err) {
      setIaErroPublicar(
        err instanceof Error ? err.message : 'Erro ao publicar anúncio no Portal.'
      );
    } finally {
      setIaPublicando(false);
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
                    onClick={() => abrirModalIAComPlano(plano)}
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => {
            if (!iaGerando && !iaPublicando) setModalIAPlano(null);
          }}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-emerald-900 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                <h3 className="text-base sm:text-lg font-black truncate">
                  Criar Anúncio com IA · {modalIAPlano.nome}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalIAPlano(null)}
                aria-label="Fechar gerador com IA"
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              <form onSubmit={gerarAnuncioComIA} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      WhatsApp com DDD *
                    </label>
                    <input
                      type="tel"
                      value={iaWhatsapp}
                      onChange={(e) => setIaWhatsapp(e.target.value)}
                      placeholder="Ex: (19) 99999-9999"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      Preço ou promoção (opcional)
                    </label>
                    <input
                      type="text"
                      value={iaPrecoPromocao}
                      onChange={(e) => setIaPrecoPromocao(e.target.value)}
                      placeholder="Ex: R$ 59,90 ou 20% OFF"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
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

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="submit"
                    disabled={iaGerando || !iaComercio.trim() || !iaOferta.trim()}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {iaGerando ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    <span>
                      {iaGerando
                        ? 'Criando anúncio com IA (limite 30s)...'
                        : 'Gerar Anúncio Agora'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={iaGerando || !iaComercio.trim() || !iaOferta.trim()}
                    onClick={() => void executarGeracaoAnuncio(true)}
                    className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-extrabold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    Modelo Pronto do Portal
                  </button>
                </div>
              </form>

              {iaErro && (
                <div className="rounded-2xl bg-red-50 border-2 border-red-300 p-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-red-900">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" />
                    <p className="text-sm font-bold leading-snug">{iaErro}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void executarGeracaoAnuncio(true)}
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer"
                  >
                    Gerar com Modelo Pronto do Portal
                  </button>
                </div>
              )}

              {iaResultado && (
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-600 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-black text-emerald-950 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>
                        {iaResultado.usouModeloPortal
                          ? 'Anúncio gerado com Modelo Pronto do Portal'
                          : 'Anúncio e banners gerados com IA'}
                      </span>
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        iaResultado.plano === 'rubi'
                          ? 'bg-rose-700 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {iaResultado.plano === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                    </span>
                  </div>

                  {/* Status de salvamento no Supabase */}
                  {iaSalvoNoSupabase && (
                    <p className="text-xs font-bold text-emerald-800 bg-white/80 border border-emerald-300 rounded-lg px-3 py-1.5">
                      Anúncio salvo no Supabase vinculado ao seu comércio e plano.
                    </p>
                  )}
                  {iaAvisoSalvamento && !iaSalvoNoSupabase && (
                    <p className="text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-3 py-1.5">
                      {iaAvisoSalvamento}
                    </p>
                  )}

                  {/* Seletor de formato do banner visual */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIaFormatoPreview('empresas')}
                        className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                          iaFormatoPreview === 'empresas'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Carrossel Empresas (16:10)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIaFormatoPreview('status')}
                        className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                          iaFormatoPreview === 'status'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Status do WhatsApp (9:16)
                      </button>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-slate-300 bg-slate-950/5 flex items-center justify-center p-2">
                      <img
                        src={
                          iaFormatoPreview === 'status'
                            ? iaResultado.bannerStatus
                            : iaResultado.bannerEmpresas
                        }
                        alt={
                          iaFormatoPreview === 'status'
                            ? 'Banner para Status do WhatsApp'
                            : 'Banner para Carrossel Empresas'
                        }
                        className={
                          iaFormatoPreview === 'status'
                            ? 'max-h-[340px] w-auto rounded-xl shadow-md object-contain'
                            : 'w-full h-auto rounded-xl shadow-md object-contain'
                        }
                      />
                    </div>
                  </div>

                  {/* Textos gerados */}
                  <div className="rounded-xl bg-white border border-emerald-200 p-3.5 space-y-1.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      {iaResultado.titulo}
                    </p>
                    <p className="text-sm font-extrabold text-emerald-800">
                      Promoção destaque: {iaResultado.precoPromocao}
                    </p>
                    <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                      {iaResultado.texto}
                    </p>
                    <p className="text-sm font-bold text-emerald-900 pt-1">
                      📲 {iaResultado.chamadaWhatsapp}
                    </p>
                  </div>

                  {iaErroPublicar && (
                    <div className="rounded-xl bg-red-50 border border-red-300 p-3 space-y-2">
                      <p className="text-sm font-bold text-red-800">{iaErroPublicar}</p>
                      <button
                        type="button"
                        onClick={() => {
                          const rascunho = {
                            titulo: iaResultado.titulo,
                            texto: `${iaResultado.texto}\n\n${iaResultado.chamadaWhatsapp}`,
                            precoPromocao: iaResultado.precoPromocao,
                          };
                          setModalIAPlano(null);
                          onIrCriarAnuncio(rascunho);
                        }}
                        className="text-xs font-extrabold text-emerald-900 underline cursor-pointer"
                      >
                        Abrir formulário de anúncio / login
                      </button>
                    </div>
                  )}

                  {iaPublicadoSucesso && (
                    <div className="rounded-xl bg-emerald-700 text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-extrabold">
                          Anúncio publicado! Já aparece em Empresas, Empresas em Destaque e na busca com selo{' '}
                          {iaResultado.plano === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}.
                        </span>
                      </div>
                      {onIrEmpresas && (
                        <button
                          type="button"
                          onClick={() => {
                            setModalIAPlano(null);
                            onIrEmpresas();
                          }}
                          className="min-h-[38px] px-3.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Store className="w-4 h-4" />
                          <span>Ver em Empresas</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Botões de ação exigidos: Baixar banner, Compartilhar no WhatsApp e Publicar no Portal */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={baixarBannerAtual}
                      className="min-h-[48px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Baixar banner</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void compartilharNoWhatsapp()}
                      className="min-h-[48px] px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 shrink-0" />
                      <span>Compartilhar no WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      disabled={iaPublicando || iaPublicadoSucesso}
                      onClick={() => void publicarAnuncioGeradoNoPortal()}
                      className="min-h-[48px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-65"
                    >
                      {iaPublicando ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {iaPublicando
                          ? 'Publicando...'
                          : iaPublicadoSucesso
                          ? 'Publicado no Portal'
                          : 'Publicar no Portal'}
                      </span>
                    </button>
                  </div>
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
