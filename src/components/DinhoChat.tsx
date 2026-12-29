import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Coins,
  Compass,
  Crown,
  Home,
  Loader2,
  MapPin,
  Megaphone,
  Newspaper,
  Phone,
  RefreshCw,
  Send,
  ShoppingBag,
  Store,
  Tag,
  User,
  UserCheck,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  formatarWhatsappLink,
  SAQUE_MINIMO_PIX,
  type Comercio,
  type CupomDoDiaConfig,
  type PlanoConfigItem,
  type ServicoAutonomo,
  type VagaEmpregoItem,
} from '../types';
import {
  buscarPorPerguntaLivreLocal,
  resolverRegraLocalDinho,
  type AcaoDinho,
  type FaqDinhoItem,
  type LugarPublicoDinho,
  type NoticiaResumoDinho,
  type TipoAcaoDinho,
} from '../utils/dinhoRegras';

interface MensagemDinho {
  id: string;
  papel: 'usuario' | 'dinho';
  texto: string;
  comercios?: Comercio[];
  servicos?: ServicoAutonomo[];
  lugares?: LugarPublicoDinho[];
  acoes?: AcaoDinho[];
}

interface DinhoChatProps {
  comercios: Comercio[];
  servicos?: ServicoAutonomo[];
  planosConfig?: PlanoConfigItem[];
  cupomConfig?: CupomDoDiaConfig | null;
  noticiasReais?: NoticiaResumoDinho[];
  vagasReais?: VagaEmpregoItem[];
  onVerAnuncio: (comercio: Comercio) => void;
  onIrCupomDoDia: () => void;
  onExecutarAcao: (tipo: TipoAcaoDinho) => void;
}

const TIMEOUT_RESPOSTA_DINHO_MS = 7500;

const ATALHOS_INICIAIS = [
  'Quero divulgar meu comércio',
  'Cadastrar meu serviço',
  'Quero monetizar',
  'Representante',
  'Pedir corrida',
];

const PersonagemDinho: React.FC<{ tamanho?: 'flutuante' | 'avatar' }> = ({
  tamanho = 'flutuante',
}) => {
  if (tamanho === 'avatar') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="w-8 h-8 shrink-0"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="30" fill="#10b981" />
        {/* Corpo roupa verde */}
        <path d="M14 58 C14 44, 50 44, 50 58 Z" fill="#065f46" />
        <path d="M25 45 L32 52 L39 45" fill="#ecfdf5" />
        {/* Pescoço e Cabeça */}
        <rect x="27" y="38" width="10" height="8" rx="4" fill="#f6c7a3" />
        <circle cx="32" cy="26" r="14" fill="#fbd3b3" />
        {/* Orelhas */}
        <circle cx="18" cy="27" r="3" fill="#f6c7a3" />
        <circle cx="46" cy="27" r="3" fill="#f6c7a3" />
        {/* Cabelo */}
        <path
          d="M18 24 C18 13, 46 12, 46 24 C42 18, 34 18, 28 20 C24 21, 20 22, 18 24 Z"
          fill="#4a2e1b"
        />
        {/* Olhos e sorriso */}
        <circle cx="27" cy="26" r="2.1" fill="#1e293b" />
        <circle cx="37" cy="26" r="2.1" fill="#1e293b" />
        <circle cx="27.6" cy="25.3" r="0.7" fill="#ffffff" />
        <circle cx="37.6" cy="25.3" r="0.7" fill="#ffffff" />
        <circle cx="23.5" cy="29.5" r="2" fill="#f9a8d4" opacity="0.55" />
        <circle cx="40.5" cy="29.5" r="2" fill="#f9a8d4" opacity="0.55" />
        <path
          d="M26.5 31 Q32 36.5 37.5 31"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 96 108"
      className="w-[22px] h-[25px] sm:w-[26px] sm:h-[30px] drop-shadow-[0_2px_5px_rgba(6,78,59,0.35)]"
      aria-hidden="true"
    >
      {/* Sombra no chão */}
      <ellipse cx="48" cy="102" rx="22" ry="4" fill="#064e3b" opacity="0.22" />

      {/* Braço esquerdo acenando */}
      <path
        d="M24 64 C14 58, 12 48, 15 41"
        fill="none"
        stroke="#059669"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <circle cx="15" cy="39" r="5" fill="#fbd3b3" />

      {/* Braço direito */}
      <path
        d="M72 64 C78 72, 77 81, 73 84"
        fill="none"
        stroke="#059669"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <circle cx="72" cy="85" r="4.8" fill="#fbd3b3" />

      {/* Calça / Base verde escura */}
      <rect x="33" y="84" width="12" height="15" rx="5.5" fill="#064e3b" />
      <rect x="51" y="84" width="12" height="15" rx="5.5" fill="#064e3b" />
      {/* Sapatos */}
      <ellipse cx="38" cy="98" rx="7.5" ry="4" fill="#0f172a" />
      <ellipse cx="58" cy="98" rx="7.5" ry="4" fill="#0f172a" />

      {/* Camisa / Roupa verde simpática */}
      <path
        d="M24 64 C24 54, 72 54, 72 64 L70 87 C70 90, 67 92, 63 92 L33 92 C29 92, 26 90, 26 87 Z"
        fill="#059669"
      />
      {/* Detalhe da gola e camiseta */}
      <path d="M36 56 L48 66 L60 56" fill="#ecfdf5" stroke="#047857" strokeWidth="1.5" />
      <circle cx="57" cy="70" r="2.8" fill="#34d399" opacity="0.8" />

      {/* Pescoço */}
      <rect x="42" y="48" width="12" height="10" rx="4" fill="#f6c7a3" />

      {/* Orelhas */}
      <circle cx="26" cy="33" r="4.5" fill="#f6c7a3" />
      <circle cx="70" cy="33" r="4.5" fill="#f6c7a3" />

      {/* Cabeça */}
      <circle cx="48" cy="31" r="21" fill="#fbd3b3" />

      {/* Cabelo simpático */}
      <path
        d="M26 28 C26 11, 70 10, 70 28 C64 20, 56 18, 46 20 C37 22, 31 24, 26 28 Z"
        fill="#4a2e1b"
      />
      <path
        d="M36 14 C44 9, 58 10, 64 17"
        fill="none"
        stroke="#6b442a"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Sobrancelhas alegres */}
      <path
        d="M35 24 Q39 21.5 43 24"
        fill="none"
        stroke="#4a2e1b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M53 24 Q57 21.5 61 24"
        fill="none"
        stroke="#4a2e1b"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Olhos brilhantes */}
      <circle cx="39" cy="29.5" r="2.9" fill="#1e293b" />
      <circle cx="57" cy="29.5" r="2.9" fill="#1e293b" />
      <circle cx="39.9" cy="28.4" r="1" fill="#ffffff" />
      <circle cx="57.9" cy="28.4" r="1" fill="#ffffff" />

      {/* Bochechas rosadas */}
      <ellipse cx="33.5" cy="35" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.45" />
      <ellipse cx="62.5" cy="35" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.45" />

      {/* Grande sorriso feliz */}
      <path
        d="M38.5 36.5 Q48 45.5 57.5 36.5 Z"
        fill="#ffffff"
        stroke="#9a3412"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};

function renderIconeAcao(tipo: TipoAcaoDinho) {
  switch (tipo) {
    case 'abrir_inicio':
      return <Home className="w-4 h-4 shrink-0" />;
    case 'abrir_planos':
    case 'cadastrar_comercio':
      return <Crown className="w-4 h-4 shrink-0" />;
    case 'cadastrar_servico':
    case 'abrir_servicos':
      return <Wrench className="w-4 h-4 shrink-0" />;
    case 'abrir_painel_profissional':
      return <UserCheck className="w-4 h-4 shrink-0" />;
    case 'abrir_monetizar':
      return <Coins className="w-4 h-4 shrink-0" />;
    case 'abrir_meu_saldo':
      return <Wallet className="w-4 h-4 shrink-0" />;
    case 'abrir_representante':
    case 'abrir_vagas':
    case 'criar_curriculo':
      return <Briefcase className="w-4 h-4 shrink-0" />;
    case 'abrir_cupom':
      return <Tag className="w-4 h-4 shrink-0" />;
    case 'abrir_noticias':
      return <Newspaper className="w-4 h-4 shrink-0" />;
    case 'abrir_voz_do_povo':
      return <Megaphone className="w-4 h-4 shrink-0" />;
    case 'abrir_classificados':
      return <ShoppingBag className="w-4 h-4 shrink-0" />;
    case 'abrir_turismo':
      return <Compass className="w-4 h-4 shrink-0" />;
    case 'abrir_conta':
      return <User className="w-4 h-4 shrink-0" />;
    case 'abrir_empresas':
    default:
      return <Store className="w-4 h-4 shrink-0" />;
  }
}

function classeBotaoAcao(destaque?: AcaoDinho['destaque']): string {
  switch (destaque) {
    case 'ouro':
      return 'bg-amber-400 hover:bg-amber-500 text-slate-950 border border-amber-600';
    case 'roxo':
      return 'bg-purple-700 hover:bg-purple-800 text-white border border-purple-800';
    case 'esmeralda':
      return 'bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-800';
    case 'primario':
    default:
      return 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900';
  }
}

export const DinhoChat: React.FC<DinhoChatProps> = ({
  comercios,
  servicos = [],
  planosConfig = [],
  cupomConfig = null,
  noticiasReais = [],
  vagasReais = [],
  onVerAnuncio,
  onIrCupomDoDia,
  onExecutarAcao,
}) => {
  const [aberto, setAberto] = useState(false);
  const [mostrarBalaoDuvida, setMostrarBalaoDuvida] = useState(true);
  const [mostrarPromoNoChat, setMostrarPromoNoChat] = useState(false);
  const [faqsAdm, setFaqsAdm] = useState<FaqDinhoItem[]>([]);
  const [lugaresAdm, setLugaresAdm] = useState<LugarPublicoDinho[]>([]);
  const [mensagens, setMensagens] = useState<MensagemDinho[]>([
    {
      id: 'dinho-inicial',
      papel: 'dinho',
      texto:
        'Olá! Sou o Dinho do INDAIÁ VIEWS, seu guia em Indaiatuba. Pergunte o que você procura ou toque em um atalho abaixo.',
    },
  ]);
  const [pergunta, setPergunta] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [ultimaPerguntaErro, setUltimaPerguntaErro] = useState('');
  const [ocultoPorComentario, setOcultoPorComentario] = useState(false);
  const listaMensagensRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const comentariosAbertosRef = useRef<Set<string>>(new Set());
  const focoComentarioRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMostrarBalaoDuvida(false);
    }, 5000);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    let cancelado = false;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 3000);
    fetch('/api/dinho/conhecimento', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((dados: { faqs?: FaqDinhoItem[]; lugares?: LugarPublicoDinho[] } | null) => {
        if (cancelado || !dados) return;
        if (Array.isArray(dados.faqs)) setFaqsAdm(dados.faqs);
        if (Array.isArray(dados.lugares)) setLugaresAdm(dados.lugares);
      })
      .catch(() => {
        // usa base embutida sem erro
      })
      .finally(() => {
        window.clearTimeout(timer);
      });
    return () => {
      cancelado = true;
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [aberto]);

  useEffect(() => {
    const sincronizarVisibilidade = () => {
      setOcultoPorComentario(
        comentariosAbertosRef.current.size > 0 || focoComentarioRef.current
      );
    };

    const aoAlterarComentarios = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string; aberto?: boolean }>;
      const id = custom.detail?.id;
      if (!id) return;
      if (custom.detail?.aberto) {
        comentariosAbertosRef.current.add(id);
      } else {
        comentariosAbertosRef.current.delete(id);
      }
      sincronizarVisibilidade();
    };

    const aoFocar = (e: FocusEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo?.getAttribute?.('data-campo-comentario') === 'true') {
        focoComentarioRef.current = true;
        sincronizarVisibilidade();
      }
    };

    const aoDesfocar = (e: FocusEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo?.getAttribute?.('data-campo-comentario') === 'true') {
        focoComentarioRef.current = false;
        sincronizarVisibilidade();
      }
    };

    window.addEventListener('portal:comentarios-abertos', aoAlterarComentarios);
    document.addEventListener('focusin', aoFocar);
    document.addEventListener('focusout', aoDesfocar);

    return () => {
      window.removeEventListener('portal:comentarios-abertos', aoAlterarComentarios);
      document.removeEventListener('focusin', aoFocar);
      document.removeEventListener('focusout', aoDesfocar);
    };
  }, []);

  useEffect(() => {
    if (aberto && listaMensagensRef.current) {
      listaMensagensRef.current.scrollTop = listaMensagensRef.current.scrollHeight;
    }
  }, [aberto, mensagens, carregando, erro]);

  const mapearRecomendacoes = (comerciosIds?: string[], servicosIds?: string[]) => {
    const recomendadosComercios = (comerciosIds || [])
      .map((id) => comercios.find((c) => c.id === id))
      .filter((c): c is Comercio => Boolean(c));
    const recomendadosServicos = (servicosIds || [])
      .map((id) => servicos.find((s) => s.id === id))
      .filter((s): s is ServicoAutonomo => Boolean(s));
    return { recomendadosComercios, recomendadosServicos };
  };

  const dispararAcao = (tipo: TipoAcaoDinho) => {
    setAberto(false);
    setMostrarPromoNoChat(false);
    if (tipo === 'abrir_cupom') {
      onIrCupomDoDia();
      return;
    }
    onExecutarAcao(tipo);
  };

  const enviarPergunta = async (textoOverride?: string, repetirSemDuplicar = false) => {
    const conteudo = (textoOverride ?? pergunta).trim();
    if (!conteudo || carregando) return;

    setMostrarPromoNoChat(false);
    setErro('');
    setUltimaPerguntaErro('');

    const msgUsuario: MensagemDinho = {
      id: `u-${Date.now()}`,
      papel: 'usuario',
      texto: conteudo,
    };

    const historicoAtual = repetirSemDuplicar ? mensagens : [...mensagens, msgUsuario];
    if (!repetirSemDuplicar) {
      setMensagens(historicoAtual);
      setPergunta('');
    }

    // 1) Intenções conhecidas do Portal + FAQs ADM + dados vivos respondem na hora
    const contextoLocal = {
      comercios,
      servicos,
      planosConfig,
      cupomConfig,
      noticiasReais,
      vagasReais,
      saqueMinimoPix: SAQUE_MINIMO_PIX,
      limiteBannersOuro: 10,
      limiteBannersRubi: 30,
      limiteVideosRubi: 30,
      faqsAdm,
      lugaresAdm,
    };
    const regraDireta = resolverRegraLocalDinho(conteudo, contextoLocal);
    if (regraDireta) {
      const { recomendadosComercios, recomendadosServicos } = mapearRecomendacoes(
        regraDireta.comerciosIds,
        regraDireta.servicosIds
      );
      setMensagens((prev) => [
        ...prev,
        {
          id: `d-${Date.now()}`,
          papel: 'dinho',
          texto: regraDireta.resposta,
          comercios: recomendadosComercios,
          servicos: recomendadosServicos,
          lugares: regraDireta.lugares || [],
          acoes: regraDireta.acoes,
        },
      ]);
      return;
    }

    // 2) Perguntas abertas vão ao servidor com limite rígido de 7,5s
    setCarregando(true);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, TIMEOUT_RESPOSTA_DINHO_MS);

    try {
      const resp = await fetch('/api/dinho/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          pergunta: conteudo,
          historico: historicoAtual.slice(-4).map((m) => ({
            papel: m.papel,
            texto: m.texto,
          })),
        }),
      });

      const dados = (await resp.json().catch(() => ({}))) as {
        resposta?: string;
        comerciosIds?: string[];
        servicosIds?: string[];
        lugares?: LugarPublicoDinho[];
        acoes?: AcaoDinho[];
        erro?: string;
      };

      if (!resp.ok || !dados.resposta) {
        throw new Error(dados.erro || 'Não consegui responder agora.');
      }

      const { recomendadosComercios, recomendadosServicos } = mapearRecomendacoes(
        dados.comerciosIds,
        dados.servicosIds
      );

      setMensagens((prev) => [
        ...prev,
        {
          id: `d-${Date.now()}`,
          papel: 'dinho',
          texto: dados.resposta || 'Encontrei estas opções em Indaiatuba para você.',
          comercios: recomendadosComercios,
          servicos: recomendadosServicos,
          lugares: Array.isArray(dados.lugares) ? dados.lugares : [],
          acoes: Array.isArray(dados.acoes) ? dados.acoes : [],
        },
      ]);
    } catch {
      // 3) Se IA/servidor falhar ou passar do tempo, tenta busca local imediatamente
      const buscaLocal = buscarPorPerguntaLivreLocal(conteudo, contextoLocal);
      if (buscaLocal) {
        const { recomendadosComercios, recomendadosServicos } = mapearRecomendacoes(
          buscaLocal.comerciosIds,
          buscaLocal.servicosIds
        );
        setMensagens((prev) => [
          ...prev,
          {
            id: `d-${Date.now()}`,
            papel: 'dinho',
            texto: buscaLocal.resposta,
            comercios: recomendadosComercios,
            servicos: recomendadosServicos,
            acoes: buscaLocal.acoes,
          },
        ]);
      } else {
        setErro(
          'Não consegui encontrar uma resposta agora. Toque em Tentar de novo ou pergunte de outro jeito.'
        );
        setUltimaPerguntaErro(conteudo);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setCarregando(false);
    }
  };

  if (ocultoPorComentario && !aberto) {
    return null;
  }

  return (
    <div
      className="fixed bottom-[90px] right-2 sm:right-3 z-50 flex flex-col items-end pointer-events-none"
      aria-label="Chat flutuante do Dinho"
    >
      {aberto && (
        <div className="pointer-events-auto mb-2 w-[calc(100vw-1.5rem)] sm:w-[380px] max-h-[min(74vh,calc(100vh-140px))] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#0B3D24] text-white flex items-center justify-between gap-2 shrink-0 border-b border-yellow-400/35">
            <div className="flex items-center gap-2.5 min-w-0">
              <PersonagemDinho tamanho="avatar" />
              <div className="min-w-0">
                <p className="text-base font-extrabold tracking-tight leading-tight truncate">
                  Dinho
                </p>
                <p className="text-[11px] font-bold text-[#FACC15] leading-tight truncate">
                  Sou o Dinho do INDAIÁ VIEWS
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="w-9 h-9 rounded-full hover:bg-white/15 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Fechar chat do Dinho"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={listaMensagensRef}
            className="flex-1 min-h-[200px] max-h-[380px] overflow-y-auto p-3.5 space-y-3 bg-slate-50"
          >
            {mensagens.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.papel === 'usuario' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.papel === 'usuario'
                      ? 'bg-emerald-800 text-white rounded-br-sm font-medium'
                      : 'bg-white text-slate-950 border border-slate-200 rounded-bl-sm font-medium shadow-xs'
                  }`}
                >
                  {msg.texto}
                </div>

                {msg.acoes && msg.acoes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 w-full">
                    {msg.acoes.map((acao) => (
                      <button
                        key={acao.id}
                        type="button"
                        onClick={() => dispararAcao(acao.tipo)}
                        className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors shadow-xs ${classeBotaoAcao(
                          acao.destaque
                        )}`}
                      >
                        {renderIconeAcao(acao.tipo)}
                        <span>{acao.rotulo}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-80" />
                      </button>
                    ))}
                  </div>
                )}

                {msg.comercios && msg.comercios.length > 0 && (
                  <div className="mt-2 space-y-2 w-full">
                    {msg.comercios.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-col gap-2 p-3 rounded-xl border border-slate-200 bg-white"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs text-emerald-800 font-bold">
                            {c.categoria} · {c.bairro}
                          </p>
                          <p className="text-sm font-extrabold text-slate-950 break-words">
                            {c.nome}
                          </p>
                          {c.endereco && (
                            <p className="text-xs text-slate-700 break-words">{c.endereco}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={formatarWhatsappLink(
                              c.whatsapp,
                              `Olá! Encontrei ${c.nome} com o Dinho no INDAIÁ VIEWS — Portal de Indaiatuba.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setAberto(false);
                              onVerAnuncio(c);
                            }}
                            className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                          >
                            <Store className="w-3.5 h-3.5" />
                            <span>Ver Anúncio</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {msg.servicos && msg.servicos.length > 0 && (
                  <div className="mt-2 space-y-2 w-full">
                    {msg.servicos.map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-col gap-2 p-3 rounded-xl border border-purple-200 bg-purple-50/50"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs text-purple-800 font-bold">
                            {s.profissao} {s.bairros ? `· ${s.bairros}` : ''}
                          </p>
                          <p className="text-sm font-extrabold text-slate-950 break-words">
                            {s.nome}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={formatarWhatsappLink(
                              s.whatsapp,
                              `Olá ${s.nome}! Encontrei seu serviço com o Dinho no INDAIÁ VIEWS — Portal de Indaiatuba.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Chamar no WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {msg.lugares && msg.lugares.length > 0 && (
                  <div className="mt-2 space-y-2 w-full">
                    {msg.lugares.map((lugar) => (
                      <div
                        key={lugar.id}
                        className="flex flex-col gap-2 p-3 rounded-xl border border-sky-200 bg-sky-50/70"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs text-sky-900 font-bold">{lugar.categoria}</p>
                          <p className="text-sm font-extrabold text-slate-950 break-words">
                            {lugar.nome}
                          </p>
                          <p className="text-xs font-semibold text-slate-800 break-words">
                            {lugar.endereco}
                          </p>
                          <p className="text-xs text-slate-700 break-words">{lugar.bairro}</p>
                          {lugar.horario && (
                            <p className="text-[11px] text-slate-600 break-words">
                              {lugar.horario}
                            </p>
                          )}
                        </div>
                        <a
                          href={lugar.urlMapa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>Como chegar (Mapa)</span>
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {mensagens.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ATALHOS_INICIAIS.map((atalho) => (
                  <button
                    key={atalho}
                    type="button"
                    onClick={() => void enviarPergunta(atalho)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold cursor-pointer transition-colors"
                  >
                    {atalho}
                  </button>
                ))}
              </div>
            )}

            {mostrarPromoNoChat && mensagens.length === 1 && !carregando && (
              <div className="flex flex-col items-start pt-1">
                <button
                  type="button"
                  onClick={() => dispararAcao('abrir_cupom')}
                  className="max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-left text-xs sm:text-sm font-black bg-amber-300 hover:bg-amber-400 text-slate-950 border-2 border-amber-500 shadow-sm cursor-pointer transition-colors"
                >
                  Hoje tem promoções perto de você, quer ver?
                </button>
              </div>
            )}

            {carregando && (
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Dinho está buscando...</span>
              </div>
            )}

            {erro && (
              <div className="space-y-2 text-xs sm:text-sm font-semibold text-red-900 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                <p>{erro}</p>
                {ultimaPerguntaErro && (
                  <button
                    type="button"
                    onClick={() => void enviarPergunta(ultimaPerguntaErro, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Tentar de novo</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void enviarPergunta();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={pergunta}
              onChange={(e) => setPergunta(e.target.value)}
              placeholder="Digite sua dúvida para o Dinho..."
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-emerald-700"
            />
            <button
              type="submit"
              disabled={carregando || !pergunta.trim()}
              aria-label="Enviar mensagem para o Dinho"
              className="w-11 h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white inline-flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <div className="pointer-events-auto flex items-center gap-1">
        {!aberto && mostrarBalaoDuvida && (
          <button
            type="button"
            onClick={() => {
              setMostrarBalaoDuvida(false);
              setAberto(true);
              setMostrarPromoNoChat(true);
            }}
            className="relative text-[11px] sm:text-xs font-black px-2.5 py-1.5 rounded-xl shadow-md border-2 bg-white text-slate-950 border-emerald-600 hover:bg-emerald-50 whitespace-nowrap transition-colors cursor-pointer text-left"
          >
            <span>Tem alguma dúvida?</span>
            <span
              aria-hidden="true"
              className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2 h-2 border-r-2 border-t-2 rotate-45 bg-white border-emerald-600"
            />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setMostrarBalaoDuvida(false);
            setAberto((v) => {
              const proximo = !v;
              if (proximo) setMostrarPromoNoChat(true);
              return proximo;
            });
          }}
          aria-label={aberto ? 'Fechar chat do Dinho' : 'Abrir chat do Dinho'}
          aria-expanded={aberto}
          className={`transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0 bg-transparent border-0 p-0 focus:outline-none ${
            aberto ? '' : 'animate-pulinho-dinho'
          }`}
        >
          <PersonagemDinho tamanho="flutuante" />
        </button>
      </div>
    </div>
  );
};
