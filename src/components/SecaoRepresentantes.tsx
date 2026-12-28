import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeDollarSign,
  Camera,
  Check,
  Clock,
  Copy,
  Crown,
  Gem,
  Handshake,
  Link2,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  Pencil,
  RefreshCw,
  Save,
  Send,
  Share2,
  Smartphone,
  Store,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  VALORES_COMISSAO_REPRESENTANTE,
  formatarMoedaBRL,
  montarLinkIndicacaoPublico,
  montarLinkRepresentantePublico,
  type RepresentantePerfil,
  type ResumoPainelRepresentante,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { AvatarUsuario } from './AvatarUsuario';
import { IndaNewsLogo } from './IndaNewsLogo';
import { MaterialRepresentante } from './MaterialRepresentante';
import {
  CamposCodigosIndicacaoRep,
  limparCodigoIndicacaoOuRep,
  validarCodigosManualmenteAntesDeEnviar,
} from './CamposCodigosIndicacaoRep';

const CHAVE_TOKEN_REPRESENTANTE = 'portal_indaiatuba_rep_token_v1';

function lerTokenRepresentanteLocal(): string {
  try {
    return (localStorage.getItem(CHAVE_TOKEN_REPRESENTANTE) || '').trim();
  } catch {
    return '';
  }
}

function salvarTokenRepresentanteLocal(token: string) {
  try {
    if (token) {
      localStorage.setItem(CHAVE_TOKEN_REPRESENTANTE, token);
    } else {
      localStorage.removeItem(CHAVE_TOKEN_REPRESENTANTE);
    }
  } catch {
    // ignora falha de armazenamento local
  }
}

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

interface RespostaAutenticacaoRepresentante {
  tokenRepresentante?: string;
  representante?: RepresentantePerfil;
  resumo?: ResumoPainelRepresentante;
  erro?: string;
}

interface SecaoCadastroEInformacoesRepresentanteProps {
  nomeInicial: string;
  whatsappInicial: string;
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  onSolicitacaoEnviada: (payload: RespostaAutenticacaoRepresentante) => void;
}

const SecaoCadastroEInformacoesRepresentante: React.FC<
  SecaoCadastroEInformacoesRepresentanteProps
> = ({
  nomeInicial,
  whatsappInicial,
  codigoIndicadorInicial = '',
  representanteCodigoInicial = '',
  onSolicitacaoEnviada,
}) => {
  const [nome, setNome] = useState(nomeInicial || '');
  const [whatsapp, setWhatsapp] = useState(whatsappInicial || '');
  const [regiao, setRegiao] = useState('');
  const [chavePix, setChavePix] = useState('');
  const [loginOuEmail, setLoginOuEmail] = useState('');
  const [senha, setSenha] = useState('');
  const codigoIndicadorTravado = limparCodigoIndicacaoOuRep(codigoIndicadorInicial || '');
  const representanteTravado = limparCodigoIndicacaoOuRep(representanteCodigoInicial || '');
  const [codigoIndicador, setCodigoIndicador] = useState(codigoIndicadorTravado);
  const [representanteCodigo, setRepresentanteCodigo] = useState(representanteTravado);
  const [codigosInvalidos, setCodigosInvalidos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (nomeInicial && !nome) setNome(nomeInicial);
    if (whatsappInicial && !whatsapp) setWhatsapp(whatsappInicial);
  }, [nomeInicial, whatsappInicial, nome, whatsapp]);

  useEffect(() => {
    if (codigoIndicadorTravado) setCodigoIndicador(codigoIndicadorTravado);
  }, [codigoIndicadorTravado]);

  useEffect(() => {
    if (representanteTravado) setRepresentanteCodigo(representanteTravado);
  }, [representanteTravado]);

  const enviarSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    if (codigosInvalidos) {
      setErro('Código não encontrado');
      return;
    }
    setEnviando(true);
    try {
      const validacaoCodigos = await validarCodigosManualmenteAntesDeEnviar({
        codigoIndicador: codigoIndicadorTravado || codigoIndicador,
        representanteCodigo: representanteTravado || representanteCodigo,
      });
      if (!validacaoCodigos.ok) {
        setErro(validacaoCodigos.erro);
        setEnviando(false);
        return;
      }
      const resp = await fetch('/api/representantes/solicitar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          nome: nome.trim(),
          whatsapp: whatsapp.trim(),
          regiao: regiao.trim(),
          chavePix: chavePix.trim(),
          loginOuEmail: loginOuEmail.trim(),
          senha,
          codigoIndicador: validacaoCodigos.codigoIndicador,
          representanteCodigo: validacaoCodigos.representanteCodigo,
        }),
      });
      const payload = (await resp
        .json()
        .catch(() => ({}))) as RespostaAutenticacaoRepresentante;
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
          Divulgue o INDAIÁ NEWS e ganhe comissão
        </h2>

        <p className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed">
          Apresente os planos Ouro e Rubi para comércios da sua região usando apenas o celular. Você
          recebe <strong className="text-amber-300">40% na primeira venda</strong> e{' '}
          <strong className="text-amber-300">40% nas renovações</strong>, liberados no saldo
          somente depois que o pagamento do cliente for confirmado pelo ADM.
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
              <span className="text-sm font-bold text-slate-800">1ª venda (40%)</span>
              <span className="text-lg font-black text-emerald-700 tabular-nums">
                {formatarMoedaBRL(ouro.comissaoPrimeira)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">Renovações (40%)</span>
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
              <span className="text-sm font-bold text-slate-800">1ª venda (40%)</span>
              <span className="text-lg font-black text-emerald-700 tabular-nums">
                {formatarMoedaBRL(rubi.comissaoPrimeira)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
              <span className="text-sm font-bold text-slate-800">Renovações (40%)</span>
              <span className="text-lg font-black text-[#123366] tabular-nums">
                {formatarMoedaBRL(rubi.comissaoRenovacao)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Formulário Cadastro de Representante */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <form onSubmit={enviarSolicitacao} className="space-y-4">
          <div>
            <h3 className="text-xl font-black text-slate-950">Cadastro de Representante</h3>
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
                Login ou e-mail *
              </label>
              <input
                type="text"
                required
                value={loginOuEmail}
                onChange={(e) => setLoginOuEmail(e.target.value)}
                placeholder="Escolha seu login ou informe seu e-mail"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Senha *</label>
              <input
                type="password"
                required
                minLength={4}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          <CamposCodigosIndicacaoRep
            codigoIndicadorInicial={codigoIndicadorTravado}
            representanteCodigoInicial={representanteTravado}
            codigoIndicador={codigoIndicador}
            representanteCodigo={representanteCodigo}
            onChangeCodigoIndicador={(v) => {
              setCodigoIndicador(v);
              if (erro === 'Código não encontrado') setErro('');
            }}
            onChangeRepresentanteCodigo={(v) => {
              setRepresentanteCodigo(v);
              if (erro === 'Código não encontrado') setErro('');
            }}
            onEstadoValidacaoChange={(st) =>
              setCodigosInvalidos(st.refInvalido || st.repInvalido)
            }
          />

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
  nomeInicial?: string;
  whatsappInicial?: string;
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  onVoltar: () => void;
  onSair?: () => void;
  onSessaoChange?: (logado: boolean) => void;
}

export const SecaoPainelRepresentante: React.FC<SecaoPainelRepresentanteProps> = ({
  nomeInicial = '',
  whatsappInicial = '',
  codigoIndicadorInicial = '',
  representanteCodigoInicial = '',
  onVoltar,
  onSair,
  onSessaoChange,
}) => {
  const [tokenRepresentante, setTokenRepresentante] = useState<string>(() =>
    lerTokenRepresentanteLocal()
  );
  const [abaDeslogado, setAbaDeslogado] = useState<'quero_ser' | 'ja_sou'>('quero_ser');
  const [loginEntrar, setLoginEntrar] = useState('');
  const [senhaEntrar, setSenhaEntrar] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erroEntrar, setErroEntrar] = useState('');

  const [resumo, setResumo] = useState<ResumoPainelRepresentante | null>(null);
  const [repRecemEnviado, setRepRecemEnviado] = useState<RepresentantePerfil | null>(null);
  const [carregando, setCarregando] = useState<boolean>(() =>
    Boolean(lerTokenRepresentanteLocal())
  );
  const [copiadoId, setCopiadoId] = useState('');

  const carregar = useCallback(async (tokenOverride?: string) => {
    const tokenAtual = (tokenOverride ?? tokenRepresentante).trim();
    if (!tokenAtual) {
      setResumo(null);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    try {
      const resp = await fetch('/api/representantes/meu', {
        headers: {
          Authorization: `Bearer ${tokenAtual}`,
          'X-Representante-Token': tokenAtual,
        },
      });
      if (resp.status === 401) {
        salvarTokenRepresentanteLocal('');
        setTokenRepresentante('');
        setResumo(null);
        setRepRecemEnviado(null);
        return;
      }
      if (resp.ok) {
        const dados = (await resp.json()) as ResumoPainelRepresentante;
        setResumo(dados);
        if (dados.representante) {
          setRepRecemEnviado(dados.representante);
        }
      }
    } catch {
      // mantém estado atual em erro temporário de rede
    } finally {
      setCarregando(false);
    }
  }, [tokenRepresentante]);

  useEffect(() => {
    onSessaoChange?.(Boolean(tokenRepresentante));
  }, [tokenRepresentante, onSessaoChange]);

  useEffect(() => {
    if (tokenRepresentante) {
      void carregar(tokenRepresentante);
    } else {
      setCarregando(false);
    }
  }, [tokenRepresentante, carregar]);

  const entrarNoPainel = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroEntrar('');
    if (!loginEntrar.trim() || !senhaEntrar) {
      setErroEntrar('Informe seu login ou e-mail e a senha.');
      return;
    }
    setEntrando(true);
    try {
      const resp = await fetch('/api/representantes/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          loginOuEmail: loginEntrar.trim(),
          senha: senhaEntrar,
        }),
      });
      const payload = (await resp
        .json()
        .catch(() => ({}))) as RespostaAutenticacaoRepresentante;
      if (!resp.ok || !payload.tokenRepresentante || !payload.representante) {
        setErroEntrar(payload.erro || 'Login, e-mail ou senha incorretos.');
        return;
      }

      salvarTokenRepresentanteLocal(payload.tokenRepresentante);
      setTokenRepresentante(payload.tokenRepresentante);
      setRepRecemEnviado(payload.representante);
      if (payload.resumo) {
        setResumo(payload.resumo);
      }
      setLoginEntrar('');
      setSenhaEntrar('');
    } catch {
      setErroEntrar('Falha de conexão ao entrar. Tente novamente.');
    } finally {
      setEntrando(false);
    }
  };

  const sairDoRepresentante = async () => {
    const tokenAtual = tokenRepresentante;
    salvarTokenRepresentanteLocal('');
    setTokenRepresentante('');
    setResumo(null);
    setRepRecemEnviado(null);
    setErroEntrar('');
    setLoginEntrar('');
    setSenhaEntrar('');
    setAbaDeslogado('ja_sou');
    onSessaoChange?.(false);
    if (tokenAtual) {
      try {
        await fetch('/api/representantes/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenAtual}`,
            'X-Representante-Token': tokenAtual,
          },
        });
      } catch {
        // ignora falha de rede ao sair
      }
    }
    if (onSair) {
      onSair();
    } else {
      onVoltar();
    }
  };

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
  const [editandoPerfilRep, setEditandoPerfilRep] = useState(false);
  const [repFotoEdit, setRepFotoEdit] = useState('');
  const [repFotoAlterada, setRepFotoAlterada] = useState(false);
  const [repNomeEdit, setRepNomeEdit] = useState('');
  const [repWhatsappEdit, setRepWhatsappEdit] = useState('');
  const [repEmailEdit, setRepEmailEdit] = useState('');
  const [repRegiaoEdit, setRepRegiaoEdit] = useState('');
  const [repPixEdit, setRepPixEdit] = useState('');
  const [repSenhaEdit, setRepSenhaEdit] = useState('');
  const [repSalvandoEdit, setRepSalvandoEdit] = useState(false);
  const [repErroEdit, setRepErroEdit] = useState('');
  const [repSucessoEdit, setRepSucessoEdit] = useState('');

  const abrirEdicaoPerfilRep = () => {
    if (!rep) return;
    setRepFotoEdit(rep.foto || '');
    setRepFotoAlterada(false);
    setRepNomeEdit(rep.nome || '');
    setRepWhatsappEdit(rep.whatsapp || '');
    setRepEmailEdit(rep.email || '');
    setRepRegiaoEdit(rep.regiao || '');
    setRepPixEdit(rep.chavePix || '');
    setRepSenhaEdit('');
    setRepErroEdit('');
    setRepSucessoEdit('');
    setEditandoPerfilRep(true);
  };

  const selecionarFotoRep = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setRepFotoEdit(url);
      setRepFotoAlterada(true);
      setRepErroEdit('');
    } catch (err) {
      setRepErroEdit(err instanceof Error ? err.message : 'Não foi possível carregar a foto.');
    }
  };

  const salvarPerfilRep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repNomeEdit.trim() || repWhatsappEdit.replace(/\D/g, '').length < 8 || !repRegiaoEdit.trim()) {
      setRepErroEdit('Informe nome completo, WhatsApp com DDD e região de atuação.');
      return;
    }
    if (repEmailEdit.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(repEmailEdit.trim())) {
      setRepErroEdit('Informe um e-mail válido.');
      return;
    }
    if (repSenhaEdit && repSenhaEdit.length < 4) {
      setRepErroEdit('A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }

    setRepSalvandoEdit(true);
    setRepErroEdit('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenRepresentante) {
        headers.Authorization = `Bearer ${tokenRepresentante}`;
        headers['X-Representante-Token'] = tokenRepresentante;
      }
      const resp = await fetch('/api/representantes/meu', {
        method: 'PUT',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          nome: repNomeEdit.trim(),
          whatsapp: repWhatsappEdit.trim(),
          email: repEmailEdit.trim().toLowerCase(),
          regiao: repRegiaoEdit.trim(),
          chavePix: repPixEdit.trim(),
          ...(repFotoAlterada ? { foto: repFotoEdit } : {}),
          ...(repSenhaEdit ? { novaSenha: repSenhaEdit } : {}),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        representante?: RepresentantePerfil;
        resumo?: ResumoPainelRepresentante;
        mensagem?: string;
        erro?: string;
      };
      if (!resp.ok || !payload.representante) {
        throw new Error(payload.erro || 'Não foi possível salvar seu perfil.');
      }
      if (payload.resumo) {
        setResumo(payload.resumo);
      }
      setRepRecemEnviado(payload.representante);
      setEditandoPerfilRep(false);
      setRepSucessoEdit(payload.mensagem || 'Perfil atualizado com sucesso');
    } catch (err) {
      setRepErroEdit(err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    } finally {
      setRepSalvandoEdit(false);
    }
  };

  const link =
    rep?.statusAprovacao === 'aprovado'
      ? resumo?.linkCompartilhamento || montarLinkRepresentantePublico(rep.codigo)
      : '';

  const mensagemWhatsappPrincipal = link
    ? `Olá! Conheça o INDAIÁ NEWS — Portal de Indaiatuba. Divulgue sua empresa nos planos Ouro ou Rubi com contato direto no seu WhatsApp, sem comissão sobre vendas. Cadastre seu comércio pelo meu link: ${link}`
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

        {rep && (
          <div className="flex flex-wrap items-center gap-2">
            {tokenRepresentante && (
              <button
                type="button"
                disabled={carregando}
                onClick={() => void carregar()}
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-60 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void sairDoRepresentante()}
              className="min-h-[40px] px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair do Representante</span>
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-[#0B3D24] border border-yellow-400/35 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
        <div className="text-left sm:text-right">
          <p className="text-[11px] font-black uppercase tracking-widest text-[#FACC15]">
            Programa de Representantes
          </p>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Painel do Representante
          </h1>
        </div>
      </div>

      {carregando && !rep ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
          Carregando Painel do Representante...
        </div>
      ) : !rep ? (
        <div className="space-y-5">
          {/* Dois botões grandes no topo da página antes do formulário */}
          <div
            role="tablist"
            aria-label="Acesso de Representante"
            className="grid grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={abaDeslogado === 'ja_sou'}
              onClick={() => setAbaDeslogado('ja_sou')}
              className={`min-h-[54px] px-3 py-2.5 rounded-xl transition-all cursor-pointer border-2 flex flex-col items-center justify-center leading-tight ${
                abaDeslogado === 'ja_sou'
                  ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
                  : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className="text-sm sm:text-base font-black">Entrar</span>
              <span className="text-[11px] font-semibold opacity-85">Já sou Representante</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={abaDeslogado === 'quero_ser'}
              onClick={() => {
                setAbaDeslogado('quero_ser');
                setErroEntrar('');
              }}
              className={`min-h-[54px] px-3 py-2.5 rounded-xl transition-all cursor-pointer border-2 flex flex-col items-center justify-center leading-tight ${
                abaDeslogado === 'quero_ser'
                  ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm hover:bg-emerald-700'
                  : 'bg-emerald-50 border-emerald-500 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <span className="text-sm sm:text-base font-black">Cadastrar</span>
              <span className="text-[11px] font-semibold opacity-90">Quero ser Representante</span>
            </button>
          </div>

          {abaDeslogado === 'ja_sou' ? (
            <section className="max-w-md mx-auto rounded-2xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-black text-slate-950">
                  Entrar no Painel do Representante
                </h2>
                <p className="text-sm text-slate-600">
                  Informe o login ou e-mail e a senha cadastrados no seu pedido de representante.
                </p>
              </div>

              {erroEntrar && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold">
                  {erroEntrar}
                </div>
              )}

              <form onSubmit={entrarNoPainel} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Login ou e-mail *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginEntrar}
                    onChange={(e) => {
                      setLoginEntrar(e.target.value);
                      if (erroEntrar) setErroEntrar('');
                    }}
                    placeholder="Seu login ou e-mail"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Senha *
                  </label>
                  <input
                    type="password"
                    required
                    value={senhaEntrar}
                    onChange={(e) => {
                      setSenhaEntrar(e.target.value);
                      if (erroEntrar) setErroEntrar('');
                    }}
                    placeholder="Sua senha"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <button
                  type="submit"
                  disabled={entrando}
                  className="w-full min-h-[50px] rounded-xl bg-[#123366] hover:bg-[#0d264c] disabled:opacity-60 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{entrando ? 'Entrando...' : 'Entrar no Painel'}</span>
                </button>
              </form>
            </section>
          ) : (
            <SecaoCadastroEInformacoesRepresentante
              nomeInicial={nomeInicial}
              whatsappInicial={whatsappInicial}
              codigoIndicadorInicial={codigoIndicadorInicial}
              representanteCodigoInicial={representanteCodigoInicial}
              onSolicitacaoEnviada={(payload) => {
                if (payload.tokenRepresentante) {
                  salvarTokenRepresentanteLocal(payload.tokenRepresentante);
                  setTokenRepresentante(payload.tokenRepresentante);
                }
                if (payload.representante) {
                  setRepRecemEnviado(payload.representante);
                }
                if (payload.resumo) {
                  setResumo(payload.resumo);
                }
              }}
            />
          )}
        </div>
      ) : rep.statusAprovacao === 'pendente' ? (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-6 text-center space-y-3">
          <Clock className="w-10 h-10 text-amber-600 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-black text-amber-900">
              {rep.nome} · Código {rep.codigo}
            </p>
            <h2 className="text-xl font-black text-slate-950">
              Cadastro pendente de aprovação do ADM
            </h2>
          </div>
          <p className="text-sm text-slate-700 max-w-lg mx-auto">
            Seu cadastro para atuar em <strong>{rep.regiao}</strong> está em análise pelo ADM.
            Enquanto aguarda aprovação, você fica <strong>sem link de venda e sem comissão</strong>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={abrirEdicaoPerfilRep}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-white hover:bg-emerald-50 border-2 border-emerald-700 text-emerald-950 text-sm font-black inline-flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Pencil className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Editar perfil</span>
            </button>
            {tokenRepresentante && (
              <button
                type="button"
                disabled={carregando}
                onClick={() => void carregar()}
                className="min-h-[42px] px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
                <span>Verificar aprovação</span>
              </button>
            )}
          </div>
          {editandoPerfilRep && (
            <form
              onSubmit={salvarPerfilRep}
              className="mt-4 text-left bg-white border-2 border-emerald-600 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md"
            >
              <div className="flex flex-col sm:flex-row items-center gap-3 pb-3 border-b border-slate-200">
                <AvatarUsuario nome={repNomeEdit || rep.nome} foto={repFotoEdit} tamanho="xl" />
                <div className="space-y-1.5 text-center sm:text-left">
                  <p className="text-sm font-black text-slate-950">Foto de perfil</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <label className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>{repFotoEdit ? 'Trocar foto' : 'Enviar foto'}</span>
                      <input type="file" accept="image/*" onChange={selecionarFotoRep} className="hidden" />
                    </label>
                    {repFotoEdit && (
                      <button
                        type="button"
                        onClick={() => {
                          setRepFotoEdit('');
                          setRepFotoAlterada(true);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">Nome completo *</label>
                  <input type="text" required value={repNomeEdit} onChange={(e) => setRepNomeEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">WhatsApp *</label>
                  <input type="tel" required value={repWhatsappEdit} onChange={(e) => setRepWhatsappEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">E-mail</label>
                  <input type="email" value={repEmailEdit} onChange={(e) => setRepEmailEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">Região (cidade/bairro) *</label>
                  <input type="text" required value={repRegiaoEdit} onChange={(e) => setRepRegiaoEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">Chave Pix</label>
                  <input type="text" value={repPixEdit} onChange={(e) => setRepPixEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">Nova senha (opcional)</label>
                  <input type="password" autoComplete="new-password" value={repSenhaEdit} onChange={(e) => setRepSenhaEdit(e.target.value)} placeholder="Manter senha atual" className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                </div>
              </div>
              {repErroEdit && <p className="text-xs font-bold text-rose-700">{repErroEdit}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={repSalvandoEdit} className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60">
                  <Save className="w-4 h-4" />
                  <span>{repSalvandoEdit ? 'Salvando...' : 'Salvar alterações'}</span>
                </button>
                <button type="button" onClick={() => setEditandoPerfilRep(false)} className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer">
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      ) : rep.statusAprovacao === 'rejeitado' ? (
        <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-6 text-center space-y-3">
          <XCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-black text-rose-800">
              {rep.nome} · Código {rep.codigo}
            </p>
            <h2 className="text-xl font-black text-rose-950">
              Cadastro recusado
            </h2>
          </div>
          <p className="text-sm text-rose-900 max-w-lg mx-auto">
            Seu cadastro de representante não foi aprovado no momento (sem link de venda e sem
            comissão liberada). <strong>Fale com o ADM no WhatsApp do Portal</strong> para mais informações.
          </p>
          {rep.motivoRecusa && (
            <p className="text-xs font-bold text-rose-800 bg-white/80 border border-rose-200 rounded-xl px-3 py-2 max-w-md mx-auto">
              Motivo: {rep.motivoRecusa}
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Identificação do representante aprovado */}
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-4 space-y-3">
            {repSucessoEdit && (
              <div className="p-3 rounded-xl bg-white border border-emerald-500 text-emerald-950 text-sm font-bold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{repSucessoEdit}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarUsuario nome={rep.nome} foto={rep.foto} tamanho="lg" />
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase tracking-wide text-emerald-800">
                    Representante aprovado
                  </p>
                  <p className="text-lg font-black text-slate-950 truncate">{rep.nome}</p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-[#123366] text-white text-sm font-black font-mono tracking-wide">
                Código: {rep.codigo}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={abrirEdicaoPerfilRep}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-700 text-emerald-950 text-sm font-black inline-flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Pencil className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Editar perfil</span>
              </button>
            </div>

            {editandoPerfilRep && (
              <form
                onSubmit={salvarPerfilRep}
                className="bg-white border-2 border-emerald-600 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md"
              >
                <div className="flex flex-col sm:flex-row items-center gap-3 pb-3 border-b border-slate-200">
                  <AvatarUsuario nome={repNomeEdit || rep.nome} foto={repFotoEdit} tamanho="xl" />
                  <div className="space-y-1.5 text-center sm:text-left">
                    <p className="text-sm font-black text-slate-950">Foto de perfil</p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      <label className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                        <Camera className="w-4 h-4 text-emerald-700" />
                        <span>{repFotoEdit ? 'Trocar foto' : 'Enviar foto'}</span>
                        <input type="file" accept="image/*" onChange={selecionarFotoRep} className="hidden" />
                      </label>
                      {repFotoEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            setRepFotoEdit('');
                            setRepFotoAlterada(true);
                          }}
                          className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remover</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">Nome completo *</label>
                    <input type="text" required value={repNomeEdit} onChange={(e) => setRepNomeEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">WhatsApp *</label>
                    <input type="tel" required value={repWhatsappEdit} onChange={(e) => setRepWhatsappEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">E-mail</label>
                    <input type="email" value={repEmailEdit} onChange={(e) => setRepEmailEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">Região (cidade/bairro) *</label>
                    <input type="text" required value={repRegiaoEdit} onChange={(e) => setRepRegiaoEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">Chave Pix</label>
                    <input type="text" value={repPixEdit} onChange={(e) => setRepPixEdit(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1">Nova senha (opcional)</label>
                    <input type="password" autoComplete="new-password" value={repSenhaEdit} onChange={(e) => setRepSenhaEdit(e.target.value)} placeholder="Manter senha atual" className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm text-slate-950" />
                  </div>
                </div>
                {repErroEdit && <p className="text-xs font-bold text-rose-700">{repErroEdit}</p>}
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={repSalvandoEdit} className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-60">
                    <Save className="w-4 h-4" />
                    <span>{repSalvandoEdit ? 'Salvando...' : 'Salvar alterações'}</span>
                  </button>
                  <button type="button" onClick={() => setEditandoPerfilRep(false)} className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer">
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>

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
                {copiadoId === 'link' ? (
                  <Check className="w-4 h-4 text-emerald-700" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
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

            {rep.codigoIndicacao && (
              <div className="mt-3 pt-3 border-t border-white/20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">
                    Meu link de indicação (Código: <strong className="font-mono text-white">{rep.codigoIndicacao}</strong>)
                  </span>
                </div>
                <div className="rounded-xl bg-white/95 text-slate-950 p-2.5 text-xs font-mono break-all">
                  {montarLinkIndicacaoPublico(rep.codigoIndicacao)}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const urlInd = montarLinkIndicacaoPublico(rep.codigoIndicacao);
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: 'INDAIÁ NEWS — Portal de Indaiatuba',
                          text: `Entre no INDAIÁ NEWS — Portal de Indaiatuba com meu código ${rep.codigoIndicacao}:`,
                          url: urlInd,
                        });
                        return;
                      }
                    } catch {
                      // segue para cópia
                    }
                    await copiar(urlInd, 'link_ind');
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiadoId === 'link_ind' ? (
                    <Check className="w-4 h-4 text-emerald-800" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span>{copiadoId === 'link_ind' ? 'Link copiado!' : 'Compartilhar'}</span>
                </button>
              </div>
            )}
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
                Clientes indicados ({resumo?.comerciosCadastrados.length || 0})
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
                          Aguardando pagamento no ADM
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
            <h2 className="text-lg font-black text-slate-950">
              Comissões (40% 1ª venda e 40% renovações)
            </h2>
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
                        {item.tipoVenda === 'renovacao' ? 'Renovação (40%)' : '1ª venda (40%)'} ·{' '}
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

          <div className="pt-2">
            <button
              type="button"
              onClick={() => void sairDoRepresentante()}
              className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-800 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sair</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
