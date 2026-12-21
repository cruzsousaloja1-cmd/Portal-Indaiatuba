import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeDollarSign,
  Check,
  Clock,
  Copy,
  Crown,
  Gem,
  Handshake,
  Link2,
  Lock,
  MessageCircle,
  Send,
  Smartphone,
  Store,
  XCircle,
} from 'lucide-react';
import {
  VALORES_COMISSAO_REPRESENTANTE,
  formatarMoedaBRL,
  montarLinkRepresentantePublico,
  type MonetizadorPerfil,
  type RepresentantePerfil,
  type ResumoPainelRepresentante,
} from '../types';
import { MaterialRepresentante } from './MaterialRepresentante';

function formatarDataHoraBr(iso?: string): string {
  if (!iso) return '-';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '-';
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dt);
  } catch {
    return '-';
  }
}

interface RespostaSolicitacaoRepresentante {
  representante?: RepresentantePerfil;
  tokenUsuario?: string;
  monetizador?: MonetizadorPerfil;
  erro?: string;
}

interface SecaoCadastroEInformacoesRepresentanteProps {
  tokenUsuario: string;
  nomeInicial: string;
  whatsappInicial: string;
  onSolicitacaoEnviada: (payload: RespostaSolicitacaoRepresentante) => void;
}

const SecaoCadastroEInformacoesRepresentante: React.FC<
  SecaoCadastroEInformacoesRepresentanteProps
> = ({ tokenUsuario, nomeInicial, whatsappInicial, onSolicitacaoEnviada }) => {
  const [nome, setNome] = useState(nomeInicial || '');
  const [whatsapp, setWhatsapp] = useState(whatsappInicial || '');
  const [regiao, setRegiao] = useState('');
  const [chavePix, setChavePix] = useState('');
  const [loginOuEmail, setLoginOuEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (nomeInicial && !nome) setNome(nomeInicial);
    if (whatsappInicial && !whatsapp) setWhatsapp(whatsappInicial);
  }, [nomeInicial, whatsappInicial, nome, whatsapp]);

  const enviarSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/representantes/solicitar', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          nome: nome.trim(),
          whatsapp: whatsapp.trim(),
          regiao: regiao.trim(),
          chavePix: chavePix.trim(),
          ...(loginOuEmail.trim() ? { loginOuEmail: loginOuEmail.trim() } : {}),
          ...(senha ? { senha } : {}),
        }),
      });
      const payload = (await resp
        .json()
        .catch(() => ({}))) as RespostaSolicitacaoRepresentante;
      if (!resp.ok || !payload.representante) {
        setErro(payload.erro || 'Não foi possível enviar seu cadastro agora.');
        return;
      }
      onSolicitacaoEnviada(payload);
    } catch {
      setErro('Falha de conexão. Tente novamente em instantes.');
    } finally {
      setEnviando(false);
    }
  };

  const ouro = VALORES_COMISSAO_REPRESENTANTE.ouro;
  const rubi = VALORES_COMISSAO_REPRESENTANTE.rubi;

  return (
    <div className="space-y-5">
      {/* Hero explicativo */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0F2D5C] via-[#163B75] to-emerald-900 p-5 sm:p-7 text-white border-2 border-amber-400/80 shadow-lg space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-black">
          <Handshake className="w-4 h-4 shrink-0" />
          <span>Como funciona</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
          Divulgue o Portal Comercial de Indaiatuba e ganhe comissão
        </h2>

        <p className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed">
          Apresente os planos Ouro e Rubi para comércios da sua região usando apenas o celular. Você
          recebe <strong className="text-amber-300">30% na primeira venda</strong> e{' '}
          <strong className="text-amber-300">10% nas renovações</strong> sempre que o ADM confirmar o
          pagamento.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {[
            {
              icone: BadgeDollarSign,
              titulo: 'Sem custo para entrar',
              desc: 'Cadastro gratuito. Sem mensalidade e sem meta obrigatória.',
            },
            {
              icone: Smartphone,
              titulo: 'Trabalha pelo celular',
              desc: 'Acompanhe clientes indicados, vendas e comissões direto neste painel.',
            },
            {
              icone: MessageCircle,
              titulo: 'Material pronto',
              desc: 'Após aprovação do ADM, libera link exclusivo e mensagens prontas no WhatsApp.',
            },
          ].map((item) => {
            const Icone = item.icone;
            return (
              <div
                key={item.titulo}
                className="rounded-2xl bg-white/10 border border-white/20 p-3.5 space-y-1"
              >
                <Icone className="w-5 h-5 text-amber-300" />
                <h3 className="text-sm sm:text-base font-black text-white">{item.titulo}</h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-snug">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Valores das comissões por plano Ouro e Rubi */}
      <section aria-label="Valores das comissões por plano" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border-2 border-amber-400 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-amber-600 shrink-0" />
              <h3 className="text-xl font-black text-slate-950">{ouro.nome}</h3>
            </div>
            <span className="text-sm font-black text-slate-700 tabular-nums">
              {formatarMoedaBRL(ouro.valorPlano)}
            </span>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">1ª venda (30%)</span>
              <span className="text-lg font-black text-emerald-700 tabular-nums">
                {formatarMoedaBRL(ouro.comissaoPrimeira)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">Renovações (10%)</span>
              <span className="text-lg font-black text-[#123366] tabular-nums">
                {formatarMoedaBRL(ouro.comissaoRenovacao)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border-2 border-rose-500 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gem className="w-6 h-6 text-rose-600 shrink-0" />
              <h3 className="text-xl font-black text-slate-950">{rubi.nome}</h3>
            </div>
            <span className="text-sm font-black text-slate-700 tabular-nums">
              {formatarMoedaBRL(rubi.valorPlano)}
            </span>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">1ª venda (30%)</span>
              <span className="text-lg font-black text-emerald-700 tabular-nums">
                {formatarMoedaBRL(rubi.comissaoPrimeira)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">Renovações (10%)</span>
              <span className="text-lg font-black text-[#123366] tabular-nums">
                {formatarMoedaBRL(rubi.comissaoRenovacao)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Formulário Cadastro de Representante v2 */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <form onSubmit={enviarSolicitacao} className="space-y-4">
          <div>
            <h3 className="text-xl font-black text-slate-950">Cadastro de Representante v2</h3>
            <p className="text-sm text-slate-600">
              Preencha seus dados abaixo. Seu cadastro entra como pendente até o ADM aprovar.
            </p>
          </div>

          {erro && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold">
              {erro}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Nome completo *
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">WhatsApp *</label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(19) 99999-9999"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Bairro / cidade *
              </label>
              <input
                type="text"
                required
                value={regiao}
                onChange={(e) => setRegiao(e.target.value)}
                placeholder="Ex: Cidade Nova, Morada do Sol, Indaiatuba"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Chave Pix (opcional)
              </label>
              <input
                type="text"
                value={chavePix}
                onChange={(e) => setChavePix(e.target.value)}
                placeholder="CPF, celular, e-mail ou chave aleatória"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                {tokenUsuario ? 'Login ou e-mail' : 'Login ou e-mail *'}
              </label>
              <input
                type="text"
                required={!tokenUsuario}
                value={loginOuEmail}
                onChange={(e) => setLoginOuEmail(e.target.value)}
                placeholder="Escolha seu login ou informe seu e-mail"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                {tokenUsuario ? 'Senha' : 'Senha *'}
              </label>
              <input
                type="password"
                required={!tokenUsuario}
                minLength={!tokenUsuario ? 4 : undefined}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full min-h-[52px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>{enviando ? 'Enviando cadastro...' : 'Enviar cadastro de representante'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};

interface SecaoPainelRepresentanteProps {
  tokenUsuario: string;
  nomeInicial?: string;
  whatsappInicial?: string;
  onVoltar: () => void;
  onContaCriadaAutenticada?: (dados: {
    tokenUsuario: string;
    monetizador: MonetizadorPerfil;
  }) => void;
}

export const SecaoPainelRepresentante: React.FC<SecaoPainelRepresentanteProps> = ({
  tokenUsuario,
  nomeInicial = '',
  whatsappInicial = '',
  onVoltar,
  onContaCriadaAutenticada,
}) => {
  const [resumo, setResumo] = useState<ResumoPainelRepresentante | null>(null);
  const [repRecemEnviado, setRepRecemEnviado] = useState<RepresentantePerfil | null>(null);
  const [carregando, setCarregando] = useState(Boolean(tokenUsuario));
  const [copiadoId, setCopiadoId] = useState('');
  const tokenAnteriorRef = useRef(tokenUsuario);

  const carregar = useCallback(async () => {
    if (!tokenUsuario) {
      setResumo(null);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    try {
      const resp = await fetch('/api/representantes/meu', {
        headers: { Authorization: `Bearer ${tokenUsuario}` },
      });
      if (resp.ok) {
        setResumo((await resp.json()) as ResumoPainelRepresentante);
      } else {
        setResumo(null);
      }
    } catch {
      // ignora erro temporário
    } finally {
      setCarregando(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    if (tokenAnteriorRef.current && !tokenUsuario) {
      setRepRecemEnviado(null);
    }
    tokenAnteriorRef.current = tokenUsuario;
    void carregar();
  }, [tokenUsuario, carregar]);

  const copiar = async (texto: string, chave: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoId(chave);
      window.setTimeout(() => setCopiadoId(''), 2200);
    } catch {
      // ignora se clipboard bloqueado
    }
  };

  const rep = resumo?.representante || repRecemEnviado;
  const link =
    rep?.statusAprovacao === 'aprovado'
      ? resumo?.linkCompartilhamento || montarLinkRepresentantePublico(rep.codigo)
      : '';

  const mensagemWhatsappPrincipal = link
    ? `Olá! Conheça o Portal Comercial de Indaiatuba. Divulgue sua empresa nos planos Ouro ou Rubi com contato direto no seu WhatsApp, sem comissão sobre vendas. Cadastre seu comércio pelo meu link: ${link}`
    : '';

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onVoltar}
          className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>

        {tokenUsuario && (
          <button
            type="button"
            onClick={() => void carregar()}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
          >
            Atualizar números
          </button>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-black uppercase tracking-widest text-amber-700">
          Programa de Representantes
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
          Painel do Representante
        </h1>
      </div>

      {carregando && !rep ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
          Carregando Painel do Representante...
        </div>
      ) : !rep ? (
        <SecaoCadastroEInformacoesRepresentante
          tokenUsuario={tokenUsuario}
          nomeInicial={nomeInicial}
          whatsappInicial={whatsappInicial}
          onSolicitacaoEnviada={(payload) => {
            if (payload.representante) {
              setRepRecemEnviado(payload.representante);
            }
            if (payload.tokenUsuario && payload.monetizador && onContaCriadaAutenticada) {
              onContaCriadaAutenticada({
                tokenUsuario: payload.tokenUsuario,
                monetizador: payload.monetizador,
              });
            } else {
              void carregar();
            }
          }}
        />
      ) : rep.statusAprovacao === 'pendente' ? (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-6 text-center space-y-2.5">
          <Clock className="w-10 h-10 text-amber-600 mx-auto" />
          <h2 className="text-xl font-black text-slate-950">
            Cadastro enviado, aguardando aprovação do ADM
          </h2>
          <p className="text-sm text-slate-700 max-w-lg mx-auto">
            Seu cadastro para atuar em <strong>{rep.regiao}</strong> foi recebido. Enquanto aguarda
            análise do ADM, você fica <strong>sem link de venda e sem comissão</strong>.
          </p>
        </div>
      ) : rep.statusAprovacao === 'rejeitado' ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-300 p-6 text-center space-y-2">
          <XCircle className="w-9 h-9 text-rose-600 mx-auto" />
          <h2 className="text-xl font-black text-rose-950">
            Cadastro não aprovado no momento
          </h2>
          <p className="text-sm text-rose-800">
            Sem link de venda e sem comissão liberada. Entre em contato com a administração do Portal para mais detalhes.
          </p>
        </div>
      ) : (
        <>
          {/* Resumo financeiro (SOMENTE do representante logado) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white border border-amber-300 p-4 shadow-sm">
              <p className="text-xs font-bold text-slate-600">Comissão a receber</p>
              <p className="text-2xl font-black text-amber-700 tabular-nums mt-1">
                {formatarMoedaBRL(resumo?.comissaoAReceber || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-emerald-300 p-4 shadow-sm">
              <p className="text-xs font-bold text-slate-600">Comissão já paga</p>
              <p className="text-2xl font-black text-emerald-700 tabular-nums mt-1">
                {formatarMoedaBRL(resumo?.comissaoJaPaga || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-bold text-slate-600">Clientes indicados</p>
              <p className="text-2xl font-black text-slate-950 tabular-nums mt-1">
                {resumo?.comerciosCadastrados.length || 0}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-bold text-slate-600">Vendas confirmadas</p>
              <p className="text-2xl font-black text-[#123366] tabular-nums mt-1">
                {resumo?.totalVendasConfirmadas || 0}
              </p>
            </div>
          </div>

          {/* Meu link para compartilhar */}
          <section className="rounded-2xl bg-gradient-to-br from-[#0F2D5C] to-[#163B75] p-5 text-white space-y-3 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-amber-300" />
                <h2 className="text-lg font-black">Meu link exclusivo de representante</h2>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-amber-300 text-xs font-black font-mono">
                <Lock className="w-3.5 h-3.5" />
                <span>{rep.codigo}</span>
              </span>
            </div>

            <div className="rounded-xl bg-white text-slate-950 p-3 text-xs sm:text-sm font-mono break-all">
              {link}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void copiar(link, 'link')}
                className="min-h-[46px] px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiadoId === 'link' ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copiadoId === 'link' ? 'Link copiado!' : 'Copiar link'}</span>
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(mensagemWhatsappPrincipal)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-sm font-black inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Compartilhar no WhatsApp</span>
              </a>
            </div>
          </section>

          {/* Material do Representante (exclusivo para representante aprovado) */}
          <MaterialRepresentante
            nomeRepresentante={rep.nome}
            codigoRepresentante={rep.codigo}
            linkRepresentante={link}
          />

          {/* Comércios cadastrados por mim */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-black text-slate-950">
                Comércios cadastrados por mim ({resumo?.comerciosCadastrados.length || 0})
              </h2>
            </div>

            {!resumo?.comerciosCadastrados.length ? (
              <p className="text-sm text-slate-600 py-3">
                Nenhum comércio se cadastrou pelo seu link ainda. Compartilhe seu link acima para começar!
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {resumo.comerciosCadastrados.map((com) => (
                  <div
                    key={com.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-base font-black text-slate-950 truncate">{com.nome}</p>
                      <p className="text-xs font-semibold text-slate-600">
                        {com.categoria} · {com.bairro} · Cadastrado em {formatarDataHoraBr(com.criadoEm)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {com.pagouOuroRubi ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase">
                          Pagou {com.ultimoPlanoPago === 'rubi' ? 'Rubi' : 'Ouro'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">
                          Aguardando plano
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Histórico de comissões */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
            <h2 className="text-lg font-black text-slate-950">Histórico de comissões</h2>
            {!resumo?.comissoes.length ? (
              <p className="text-sm text-slate-600 py-3">
                As comissões são liberadas automaticamente assim que o ADM confirmar o pagamento de um plano Ouro ou Rubi.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {resumo.comissoes.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <p className="text-base font-black text-slate-950">{item.comercioNome}</p>
                      <p className="text-xs font-semibold text-slate-600">
                        Plano {item.plano === 'rubi' ? 'Rubi' : 'Ouro'} ({formatarMoedaBRL(item.valorPlano)}) ·{' '}
                        {item.tipoVenda === 'renovacao' ? 'Renovação (10%)' : '1ª venda (30%)'} ·{' '}
                        {formatarDataHoraBr(item.criadoEm)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-base font-black text-emerald-700 tabular-nums">
                        {formatarMoedaBRL(item.valorComissao)}
                      </span>
                      {item.status === 'paga' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-black">
                          Paga via Pix
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black">
                          A receber
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
