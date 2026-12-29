import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Eye,
  Gift,
  Link2,
  Lock,
  LogOut,
  Pencil,
  Phone,
  Share2,
  ShoppingBag,
  Sparkles,
  Target,
  Ticket,
  Trash2,
  Trophy,
  UserPlus,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  formatarCep,
  formatarCpf,
  formatarMoedaBRL,
  formatarWhatsappInput,
  formatarWhatsappLink,
  montarLinkIndicacaoPublico,
  montarMensagemIndicacao,
  normalizarCpfDigitos,
  validarCpfStrict,
  type AnuncioProdutoMorador,
  type AtualizacaoTempoRealIA,
  type CatalogoItem,
  type Comercio,
  type EventoTempoReal,
  type MeuPlanoStatus,
  type MonetizadorPerfil,
  type VideoRubiGerado,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { AvatarUsuario } from './AvatarUsuario';
import { CampoFotoFullBleed } from './AjustadorFotoModal';
import { MeusAnunciosCarrosselLista } from './ModalAnuncioCarrossel';
import {
  CamposCodigosIndicacaoRep,
  limparCodigoIndicacaoOuRep,
  validarCodigosManualmenteAntesDeEnviar,
} from './CamposCodigosIndicacaoRep';
import { MinhasPublicacoes } from './MinhasPublicacoes';
import { PainelArquivosRubi } from './PainelArquivosRubi';
import { IndaNewsLogo } from './IndaNewsLogo';
import { BarraVoltar } from './SecoesInternas';
import type { Publicacao } from '../types';

export interface TopGanhadorItem {
  id: string;
  nome: string;
  cidade: string;
  saldo: number;
  foto?: string;
}

interface SecaoMonetizarProps {
  monetizador: MonetizadorPerfil | null;
  topGanhadores: TopGanhadorItem[];
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  onVoltar: () => void;
  onCadastrar: (dados: {
    nome: string;
    login?: string;
    whatsapp: string;
    cpf: string;
    rua: string;
    numero: string;
    bairro: string;
    cep: string;
    email: string;
    cidade: string;
    senha: string;
    foto?: string;
    codigoIndicador?: string;
    representanteCodigo?: string;
  }) => Promise<void>;
  onLogin?: (dados: { loginOuEmail: string; senha: string }) => Promise<void>;
  onIrPostar: () => void;
  onIrComentar: () => void;
  onSairConta: () => void;
  onAbrirMeuSaldo?: () => void;
  onEditarCadastro?: () => void;
  onOferecerServico?: () => void;
  onCriadorLocal?: () => void;
  onMeusGanhos?: () => void;
  onTarefasPontos?: () => void;
  mensagemSucessoConta?: string;
  tokenUsuario?: string;
  chavePublicacoes?: number;
  onEditarPublicacao?: (pub: Publicacao) => void;
  onExcluirPublicacao?: (id: string) => Promise<void>;
  onPortalAtualizado?: () => void;
  meuPlano?: MeuPlanoStatus | null;
  onAbrirCatalogo?: (comercioIdOuNome: string, catalogo?: CatalogoItem[]) => void;
  onAbrirRubiAba?: (aba: 'video' | 'catalogo') => void;
  onVideoRubiPublicado?: (payload: {
    publicacao: Publicacao;
    videoGerado: VideoRubiGerado;
    comercios?: Comercio[];
    tempoReal?: EventoTempoReal[];
    tempoRealIA?: AtualizacaoTempoRealIA[];
  }) => void;
  onVideoRubiExcluido?: (payload: {
    videoId?: string;
    publicacoesRemovidas?: string[];
    comercios?: Comercio[];
  }) => void;
  onAbrirAnunciarCarrossel?: () => void;
  onContinuarPagamentoAnuncio?: (prod: AnuncioProdutoMorador) => void;
  onRenovarAnuncio?: (prod: AnuncioProdutoMorador) => void;
  refreshMeusAnunciosNonce?: number;
}

const BENEFICIOS_MONETIZAR = [
  {
    icone: Eye,
    cor: 'text-emerald-700 bg-emerald-100',
    texto: 'Ganhe 20 pontos a cada 100 visualizações válidas nas suas publicações',
  },
  {
    icone: UserPlus,
    cor: 'text-amber-800 bg-amber-100',
    texto: 'Ganhe 200 pontos por cada amigo indicado que se cadastrar e publicar',
  },
  {
    icone: Gift,
    cor: 'text-rose-700 bg-rose-100',
    texto: 'Participe de Sorteios Relâmpago todos os dias',
  },
  {
    icone: Ticket,
    cor: 'text-orange-700 bg-orange-100',
    texto: 'Ganhe Cupom do Dia dos comércios parceiros',
  },
  {
    icone: Target,
    cor: 'text-sky-700 bg-sky-100',
    texto: 'Ganhe com Missão Diária: postar, comentar e indicar',
  },
  {
    icone: Trophy,
    cor: 'text-amber-800 bg-yellow-100',
    texto: 'Entre no Top Ganhadores da Semana e ganhe bônus extra',
  },
  {
    icone: Wallet,
    cor: 'text-emerald-800 bg-emerald-100',
    texto: 'Use sua Carteira "Meu Saldo" para acompanhar tudo em tempo real',
  },
] as const;

export const SecaoMonetizar: React.FC<SecaoMonetizarProps> = ({
  monetizador,
  topGanhadores,
  codigoIndicadorInicial = '',
  representanteCodigoInicial = '',
  onVoltar,
  onCadastrar,
  onLogin,
  onIrPostar,
  onIrComentar,
  onSairConta,
  onAbrirMeuSaldo,
  onEditarCadastro,
  onOferecerServico,
  onCriadorLocal,
  onMeusGanhos,
  onTarefasPontos,
  mensagemSucessoConta,
  tokenUsuario,
  chavePublicacoes,
  onEditarPublicacao,
  onExcluirPublicacao,
  onPortalAtualizado,
  meuPlano,
  onAbrirCatalogo,
  onAbrirRubiAba,
  onVideoRubiPublicado,
  onVideoRubiExcluido,
  onAbrirAnunciarCarrossel,
  onContinuarPagamentoAnuncio,
  onRenovarAnuncio,
  refreshMeusAnunciosNonce = 0,
}) => {
  const [modo, setModo] = useState<'cadastro' | 'login'>('cadastro');
  const [nome, setNome] = useState('');
  const [loginOuEmail, setLoginOuEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [cpf, setCpf] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cep, setCep] = useState('');
  const [email, setEmail] = useState('');
  const [cidade, setCidade] = useState('Indaiatuba');
  const [senha, setSenha] = useState('');
  const [foto, setFoto] = useState('');
  const codigoIndicadorTravado = limparCodigoIndicacaoOuRep(codigoIndicadorInicial || '');
  const representanteTravado = limparCodigoIndicacaoOuRep(representanteCodigoInicial || '');

  const [codigoIndicador, setCodigoIndicador] = useState(codigoIndicadorTravado);
  const [representanteCodigo, setRepresentanteCodigo] = useState(representanteTravado);
  const [codigosInvalidos, setCodigosInvalidos] = useState(false);

  const codigoIndicadorEfetivo = codigoIndicadorTravado || limparCodigoIndicacaoOuRep(codigoIndicador);
  const representanteEfetivo = representanteTravado || limparCodigoIndicacaoOuRep(representanteCodigo);

  useEffect(() => {
    if (codigoIndicadorTravado) {
      setCodigoIndicador(codigoIndicadorTravado);
    }
  }, [codigoIndicadorTravado]);

  useEffect(() => {
    if (representanteTravado) {
      setRepresentanteCodigo(representanteTravado);
    }
  }, [representanteTravado]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [copiouCodigo, setCopiouCodigo] = useState(false);
  const [copiouLink, setCopiouLink] = useState(false);

  const selecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível ler a foto.');
    }
  };

  const enviarCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modo === 'login') {
      if (!loginOuEmail.trim() || !senha) {
        setErro('Informe seu WhatsApp, e-mail ou login e sua senha para entrar.');
        return;
      }
      setSalvando(true);
      setErro('');
      try {
        if (onLogin) {
          await onLogin({ loginOuEmail: loginOuEmail.trim(), senha });
        }
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'WhatsApp, e-mail, login ou senha incorretos.');
      } finally {
        setSalvando(false);
      }
      return;
    }

    const cpfDigitos = normalizarCpfDigitos(cpf);
    const whatsDigitos = whatsapp.replace(/\D/g, '');
    const cepDigitos = cep.replace(/\D/g, '');

    if (!nome.trim() || nome.trim().length < 2) {
      setErro('Informe seu nome completo.');
      return;
    }
    if (whatsDigitos.length < 10) {
      setErro('Informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (!validarCpfStrict(cpfDigitos)) {
      setErro('Informe um CPF válido (11 dígitos). Cada CPF pode ter apenas 1 código IND.');
      return;
    }
    if (!rua.trim()) {
      setErro('Informe a rua do seu endereço.');
      return;
    }
    if (!numero.trim()) {
      setErro('Informe o número do seu endereço.');
      return;
    }
    if (!bairro.trim()) {
      setErro('Informe o bairro do seu endereço.');
      return;
    }
    if (cepDigitos.length !== 8) {
      setErro('Informe um CEP válido com 8 dígitos.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (!cidade.trim()) {
      setErro('Informe sua cidade.');
      return;
    }
    if (senha.length < 4) {
      setErro('Crie uma senha com pelo menos 4 caracteres.');
      return;
    }
    if (codigosInvalidos) {
      setErro('Código não encontrado');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      const validacaoCodigos = await validarCodigosManualmenteAntesDeEnviar({
        codigoIndicador: codigoIndicadorEfetivo,
        representanteCodigo: representanteEfetivo,
      });
      if (!validacaoCodigos.ok) {
        setErro(validacaoCodigos.erro);
        setSalvando(false);
        return;
      }
      await onCadastrar({
        nome: nome.trim(),
        whatsapp: whatsapp.trim(),
        cpf: cpfDigitos,
        rua: rua.trim(),
        numero: numero.trim(),
        bairro: bairro.trim(),
        cep: formatarCep(cepDigitos),
        email: email.trim(),
        cidade: cidade.trim(),
        senha,
        foto: foto || undefined,
        codigoIndicador: validacaoCodigos.codigoIndicador,
        representanteCodigo: validacaoCodigos.representanteCodigo,
      });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível concluir seu cadastro.');
    } finally {
      setSalvando(false);
    }
  };

  const linkIndicacao = monetizador
    ? montarLinkIndicacaoPublico(monetizador.codigoIndicacao)
    : '';
  const mensagemIndicacao = monetizador
    ? montarMensagemIndicacao(monetizador.codigoIndicacao)
    : '';

  const copiarTexto = async (texto: string, qual: 'codigo' | 'link') => {
    try {
      await navigator.clipboard.writeText(texto);
      if (qual === 'codigo') {
        setCopiouCodigo(true);
        window.setTimeout(() => setCopiouCodigo(false), 2200);
      } else {
        setCopiouLink(true);
        window.setTimeout(() => setCopiouLink(false), 2200);
      }
    } catch {
      // ignora
    }
  };

  const compartilharIndicacao = async () => {
    if (!monetizador || !linkIndicacao) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'INDAIÁ NEWS — Portal de Indaiatuba',
          text: mensagemIndicacao,
          url: linkIndicacao,
        });
        return;
      }
    } catch {
      // segue para cópia caso compartilhamento seja cancelado
    }
    await copiarTexto(linkIndicacao, 'link');
  };

  const postouHoje = monetizador?.missoesConcluidasHoje.includes('postar') || false;
  const comentouHoje = monetizador?.missoesConcluidasHoje.includes('comentar') || false;

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo={monetizador ? 'Meu Perfil e Pontos' : 'Cadastro Grátis na Rede'}
        subtitulo={
          monetizador
            ? 'Seu código IND, pontos, missões diárias e publicações no INDAIÁ VIEWS'
            : 'Entre no INDAIÁ VIEWS e no Feed de Indaiatuba · grátis, com um código IND por CPF'
        }
        onVoltar={onVoltar}
        acaoDireita={
          monetizador ? (
            <button
              type="button"
              onClick={onSairConta}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Trocar Conta</span>
            </button>
          ) : undefined
        }
      />

      <div className="max-w-3xl mx-auto px-3 sm:px-6 space-y-5">
        {!monetizador ? (
          <form
            onSubmit={enviarCadastro}
            className="bg-white border-2 border-[#0B3D24] rounded-3xl overflow-hidden shadow-md"
          >
            <div className="bg-[#0B3D24] px-5 sm:px-6 py-4 border-b border-yellow-400/40 flex items-center justify-between gap-3">
              <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
              <span className="text-[11px] font-bold text-white/90 text-right leading-tight">
                Rede Social Grátis
              </span>
            </div>
            <div className="p-5 sm:p-6 space-y-4">
            {onLogin && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setModo('login');
                    setErro('');
                  }}
                  className={`min-h-[50px] px-3 py-2.5 rounded-xl text-sm sm:text-base font-black cursor-pointer transition-colors border-2 ${
                    modo === 'login'
                      ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
                      : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModo('cadastro');
                    setErro('');
                  }}
                  className={`min-h-[50px] px-3 py-2.5 rounded-xl text-sm sm:text-base font-black cursor-pointer transition-colors border-2 ${
                    modo === 'cadastro'
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm hover:bg-emerald-700'
                      : 'bg-emerald-50 border-emerald-500 text-emerald-900 hover:bg-emerald-100'
                  }`}
                >
                  Cadastrar
                </button>
              </div>
            )}

            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-950">
                {modo === 'login' ? 'Entrar na Rede Social' : 'Cadastro grátis na rede'}
              </h2>
              <p className="text-sm sm:text-base text-slate-700 font-medium">
                {modo === 'login'
                  ? 'Entre com seu WhatsApp, e-mail ou login para postar no Feed e acompanhar seus pontos.'
                  : 'Cadastre-se grátis para entrar no INDAIÁ VIEWS e no Feed de Indaiatuba já ganhando pontos. Um código IND por pessoa/CPF.'}
              </p>
            </div>

            {modo === 'login' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">
                    WhatsApp, E-mail ou Login *
                  </label>
                  <input
                    type="text"
                    value={loginOuEmail}
                    onChange={(e) => setLoginOuEmail(e.target.value)}
                    placeholder="Ex: (19) 99123-4567 ou seu e-mail"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">
                    Senha *
                  </label>
                  <input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Foto de perfil preenchida em retângulo grande */}
                <CampoFotoFullBleed
                  label="Foto de perfil (opcional)"
                  sublabel="Preenche todo o espaço · arraste e use zoom ao enviar"
                  foto={foto}
                  onChange={(nova) => {
                    setFoto(nova);
                    setErro('');
                  }}
                  aspecto={16 / 10}
                  larguraSaida={1080}
                  textoBotaoVazio="Enviar foto de perfil"
                  onErro={setErro}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Digite seu nome completo"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      WhatsApp *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(formatarWhatsappInput(e.target.value))}
                      placeholder="(19) 99123-4567"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      CPF * (1 código IND por pessoa)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cpf}
                      onChange={(e) => setCpf(formatarCpf(e.target.value))}
                      placeholder="000.000.000-00"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>

                <div className="pt-1 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-black uppercase tracking-wide text-emerald-900">
                    Endereço completo
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-extrabold text-slate-900 mb-1">
                        Rua *
                      </label>
                      <input
                        type="text"
                        value={rua}
                        onChange={(e) => setRua(e.target.value)}
                        placeholder="Ex: Rua Cerqueira César"
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-extrabold text-slate-900 mb-1">
                        Número *
                      </label>
                      <input
                        type="text"
                        value={numero}
                        onChange={(e) => setNumero(e.target.value)}
                        placeholder="Ex: 120"
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-extrabold text-slate-900 mb-1">
                        Bairro *
                      </label>
                      <input
                        type="text"
                        value={bairro}
                        onChange={(e) => setBairro(e.target.value)}
                        placeholder="Ex: Centro"
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-extrabold text-slate-900 mb-1">
                        CEP *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cep}
                        onChange={(e) => setCep(formatarCep(e.target.value))}
                        placeholder="13330-000"
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-extrabold text-slate-900 mb-1">
                        Cidade *
                      </label>
                      <input
                        type="text"
                        value={cidade}
                        onChange={(e) => setCidade(e.target.value)}
                        placeholder="Indaiatuba"
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-200">
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-extrabold text-slate-900 mb-1">
                      Senha *
                    </label>
                    <input
                      type="password"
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
              </div>
            )}

            {erro && <p className="text-sm font-bold text-red-700">{erro}</p>}

            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-500 hover:from-emerald-800 hover:to-amber-600 text-white text-lg sm:text-xl font-black shadow-lg cursor-pointer disabled:opacity-60 animate-pulsar-suave"
            >
              {salvando
                ? modo === 'login'
                  ? 'Entrando...'
                  : 'Criando sua conta grátis...'
                : modo === 'login'
                ? 'Entrar na Minha Conta'
                : 'Entrar grátis no Feed e ganhar pontos'}
            </button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            {mensagemSucessoConta && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 text-base font-bold flex items-center gap-2 shadow-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{mensagemSucessoConta}</span>
              </div>
            )}

            {/* Confirmação + Carteira "Meu Saldo" */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-2 border-amber-500 p-5 sm:p-6 shadow-lg space-y-3">
              {monetizador.saldo > 0 && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  <Coins className="w-5 h-5 text-amber-600/80 absolute left-[12%] top-0 animate-moeda-caindo" />
                  <Coins
                    className="w-5 h-5 text-yellow-700/75 absolute left-[48%] top-0 animate-moeda-caindo"
                    style={{ animationDelay: '0.6s' }}
                  />
                  <Coins
                    className="w-5 h-5 text-amber-700/80 absolute right-[14%] top-0 animate-moeda-caindo"
                    style={{ animationDelay: '1.2s' }}
                  />
                </div>
              )}

              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarUsuario
                    nome={monetizador.nome}
                    foto={monetizador.foto}
                    tamanho="lg"
                    className="border-white"
                  />
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-sm sm:text-base font-black text-slate-950">
                      Olá, {monetizador.nome} · {monetizador.tipo}
                    </p>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
                      Carteira Meu Saldo
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {onEditarCadastro && (
                        <button
                          type="button"
                          onClick={onEditarCadastro}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 border-2 border-emerald-700 text-emerald-950 text-sm font-black inline-flex items-center gap-2 shadow-sm cursor-pointer"
                        >
                          <Pencil className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>Editar perfil</span>
                        </button>
                      )}
                      {onOferecerServico && (
                        <button
                          type="button"
                          onClick={onOferecerServico}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>Oferecer meu serviço</span>
                        </button>
                      )}
                      {onCriadorLocal && (
                        <button
                          type="button"
                          onClick={onCriadorLocal}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Ser Criador Local</span>
                        </button>
                      )}
                      {onMeusGanhos && (
                        <button
                          type="button"
                          onClick={onMeusGanhos}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Meus Ganhos</span>
                        </button>
                      )}
                      {onTarefasPontos && (
                        <button
                          type="button"
                          onClick={onTarefasPontos}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>Tarefas para Ganhar Pontos</span>
                        </button>
                      )}
                      {onAbrirAnunciarCarrossel && (
                        <button
                          type="button"
                          onClick={onAbrirAnunciarCarrossel}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                          <span>Anunciar produto no carrossel</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-800 text-white text-xs sm:text-sm font-extrabold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Conta Ativa</span>
                </span>
              </div>

              <div className="relative bg-white/90 rounded-2xl p-4 border border-amber-400 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-700">Pontos de hoje</p>
                    <p className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums leading-tight mt-0.5">
                      {(monetizador.pontosHoje || 0).toLocaleString('pt-BR')} pts
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-700">Pontos do mês</p>
                    <p className="text-2xl sm:text-3xl font-black text-amber-700 tabular-nums leading-tight mt-0.5">
                      {(monetizador.pontosMes || 0).toLocaleString('pt-BR')} pts
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-700">Saldo estimado</p>
                    <p className="text-xl sm:text-2xl font-black text-emerald-800 tabular-nums leading-tight mt-0.5">
                      {formatarMoedaBRL(monetizador.saldoEstimadoMes || 0)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs sm:text-sm font-bold text-slate-700">1.000 pontos no mês</p>
                    <p className="text-xl sm:text-2xl font-black text-slate-950 tabular-nums leading-tight mt-0.5">
                      {formatarMoedaBRL(monetizador.valorMilPontosEstimado || 0)}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  Valor estimado. Aumenta conforme entram comércios nos planos Ouro/Rubi. Fechamento no fim do mês.
                </p>

                {/* Extrato simples de ganhos em pontos */}
                <div className="border-t border-amber-200 pt-3 space-y-2">
                  <p className="text-xs sm:text-sm font-black text-slate-900">
                    Extrato de pontos
                  </p>
                  {(() => {
                    const itensPontos = (monetizador.extrato || []).filter(
                      (m) =>
                        m.unidade === 'pontos' ||
                        (typeof m.pontos === 'number' && m.pontos > 0)
                    );
                    if (itensPontos.length === 0) {
                      return (
                        <p className="text-xs font-semibold text-slate-600">
                          Nenhum ponto registrado ainda neste mês. Conclua uma missão hoje para somar pontos!
                        </p>
                      );
                    }
                    return (
                      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
                        {itensPontos.slice(0, 10).map((mov) => {
                          const dataFmt = (() => {
                            try {
                              return new Date(mov.data).toLocaleDateString('pt-BR', {
                                timeZone: 'America/Sao_Paulo',
                                day: '2-digit',
                                month: '2-digit',
                              });
                            } catch {
                              return '';
                            }
                          })();
                          return (
                            <div
                              key={mov.id}
                              className="px-3 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm"
                            >
                              <div className="min-w-0 flex-1 flex items-center gap-2">
                                {dataFmt && (
                                  <span className="font-bold text-slate-500 tabular-nums shrink-0">
                                    {dataFmt}
                                  </span>
                                )}
                                <span className="font-bold text-slate-900 truncate">
                                  {mov.descricao}
                                </span>
                              </div>
                              <span className="font-black text-emerald-700 tabular-nums shrink-0">
                                +{Math.max(0, Math.floor(Number(mov.pontos || 0)))} pts
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {onAbrirMeuSaldo && (
                <button
                  type="button"
                  onClick={onAbrirMeuSaldo}
                  className="relative w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Wallet className="w-4 h-4 shrink-0" />
                  <span>Ver Meu Saldo, Sacar via Pix e Extrato</span>
                </button>
              )}
            </div>

            {/* Link e Código de Indicação */}
            <div className="bg-white border-2 border-emerald-600 rounded-3xl p-5 shadow-md space-y-3.5">
              <div className="flex items-center gap-2.5">
                <Link2 className="w-6 h-6 text-emerald-700 shrink-0" />
                <div>
                  <h3 className="text-xl font-black text-slate-950">
                    Seu Link e Código de Indicação
                  </h3>
                  <p className="text-sm font-semibold text-slate-700">
                    Ganhe 200 pontos por cada amigo indicado que se cadastrar e publicar no Portal
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-emerald-900">Seu Código:</p>
                  <p className="text-2xl font-black tracking-wider text-emerald-950 tabular-nums">
                    {monetizador.codigoIndicacao}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copiarTexto(monetizador.codigoIndicacao, 'codigo')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiouCodigo ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiouCodigo ? 'Código Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                {monetizador.statusAprovacao === 'pendente' ||
                monetizador.statusAprovacao === 'rejeitado' ? (
                  <p className="text-xs sm:text-sm font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl p-3">
                    {monetizador.statusAprovacao === 'rejeitado'
                      ? 'Cadastro recusado pelo ADM. O link de indicação está indisponível.'
                      : 'Seu código já foi gerado! Assim que o ADM aprovar seu cadastro, o botão Compartilhar com seu link ficará liberado aqui.'}
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-extrabold text-slate-800">Seu Link exclusivo:</p>
                    <p className="text-sm font-mono bg-white p-2.5 rounded-xl border border-slate-200 break-all text-slate-900">
                      {linkIndicacao}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => void compartilharIndicacao()}
                        className="min-h-[46px] px-4 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>{copiouLink ? 'Link Copiado!' : 'Compartilhar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copiarTexto(linkIndicacao, 'link')}
                        className="min-h-[46px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {copiouLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiouLink ? 'Link Copiado!' : 'Copiar Link'}</span>
                      </button>
                      <a
                        href={formatarWhatsappLink('', mensagemIndicacao).replace(
                          'https://wa.me/55?',
                          'https://wa.me/?'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2"
                      >
                        <Phone className="w-4 h-4" />
                        <span>Convidar no WhatsApp</span>
                      </a>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Meus anúncios no carrossel do topo */}
            {tokenUsuario &&
              onAbrirAnunciarCarrossel &&
              onContinuarPagamentoAnuncio &&
              onRenovarAnuncio && (
                <MeusAnunciosCarrosselLista
                  tokenUsuario={tokenUsuario}
                  onNovoAnuncio={onAbrirAnunciarCarrossel}
                  onContinuarPagamento={onContinuarPagamentoAnuncio}
                  onRenovarAnuncio={onRenovarAnuncio}
                  onPortalAtualizado={onPortalAtualizado}
                  refreshNonce={refreshMeusAnunciosNonce}
                />
              )}

            {/* Missões de Hoje */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-3.5">
              <div className="flex items-center gap-2">
                <Target className="w-6 h-6 text-emerald-700 shrink-0" />
                <div>
                  <h3 className="text-xl font-black text-slate-950">Missões Diárias</h3>
                  <p className="text-sm font-semibold text-slate-700">
                    Você pode postar e comentar quantas vezes quiser no dia. Na missão, só a 1ª postagem (50 pontos) e o 1º comentário (10 pontos) pontuam — as outras postagens continuam ganhando 20 pontos a cada 100 visualizações válidas.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      1. Postar vídeo ou anúncio no Portal
                    </p>
                    <p className="text-sm font-bold text-emerald-700">
                      50 pontos · somente na 1ª postagem do dia
                    </p>
                  </div>
                  {postouHoje ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-sm font-black">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Concluída hoje</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onIrPostar}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-extrabold cursor-pointer"
                    >
                      Postar Agora
                    </button>
                  )}
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      2. Comentar em uma publicação do feed
                    </p>
                    <p className="text-sm font-bold text-emerald-700">
                      10 pontos · somente no 1º comentário do dia
                    </p>
                  </div>
                  {comentouHoje ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-sm font-black">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Concluída hoje</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onIrComentar}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-extrabold cursor-pointer"
                    >
                      Comentar no Feed
                    </button>
                  )}
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      3. Indicar amigo que cadastrar e publicar
                    </p>
                    <p className="text-sm font-bold text-emerald-700">
                      200 pontos · liberado quando o amigo publicar a 1ª vez
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={compartilharIndicacao}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-extrabold cursor-pointer"
                  >
                    {copiouLink ? 'Link Copiado!' : 'Compartilhar Link'}
                  </button>
                </div>

                <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-slate-950">
                      4. Alcance nas suas publicações
                    </p>
                    <p className="text-sm font-bold text-emerald-800">
                      20 pontos a cada 100 visualizações válidas (sem contar repetidas da própria pessoa)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-200 text-slate-950 text-sm font-black">
                    Automático
                  </span>
                </div>
              </div>
            </div>

            {/* Top Ganhadores da Semana */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-5 text-white shadow-lg border-2 border-amber-400 space-y-3">
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <span className="absolute top-3 right-12 w-2.5 h-2.5 rounded-xs bg-amber-300 rotate-12 animate-confete-brilho" />
                <span className="absolute bottom-3 left-10 w-2 h-2.5 rounded-xs bg-rose-400 -rotate-12 animate-confete-brilho" />
              </div>

              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-300" />
                  <h3 className="text-xl font-black">Top Ganhadores da Semana</h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 border border-amber-500 text-xs sm:text-sm font-black">
                  <Sparkles className="w-3.5 h-3.5 text-amber-800" />
                  <span>GANHE DINHEIRO</span>
                </span>
              </div>

              <div className="relative bg-white rounded-2xl divide-y divide-slate-200 text-slate-950">
                {(topGanhadores.length > 0
                  ? topGanhadores
                  : [
                      {
                        id: monetizador.id,
                        nome: monetizador.nome,
                        cidade: monetizador.cidade,
                        saldo: monetizador.saldo,
                        foto: monetizador.foto,
                      },
                    ]
                ).map((g, idx) => (
                  <div
                    key={g.id}
                    className="px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center shrink-0">
                        {idx + 1}º
                      </span>
                      <AvatarUsuario nome={g.nome} foto={g.foto} tamanho="sm" />
                      <div className="min-w-0">
                        <p className="text-base font-extrabold truncate">{g.nome}</p>
                        <p className="text-xs font-semibold text-slate-600">{g.cidade}</p>
                      </div>
                    </div>
                    <span className="text-lg font-black text-emerald-700 tabular-nums shrink-0">
                      {formatarMoedaBRL(g.saldo)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <PainelArquivosRubi
              comercioNome={
                meuPlano?.pedidoAtual?.nomeComercio || monetizador.nome
              }
              comercioId={
                meuPlano?.pedidoAtual?.comercioId ||
                meuPlano?.pedidoAtual?.id ||
                monetizador.id
              }
              whatsapp={
                meuPlano?.pedidoAtual?.whatsapp || monetizador.whatsapp
              }
              tokenUsuario={tokenUsuario}
              videoGerado={meuPlano?.videoGerado}
              rascunhosServidor={meuPlano?.rascunhosVideos || []}
              catalogo={meuPlano?.catalogo || []}
              onAbrirCatalogo={
                onAbrirCatalogo
                  ? () =>
                      onAbrirCatalogo(
                        meuPlano?.pedidoAtual?.comercioId ||
                          meuPlano?.pedidoAtual?.id ||
                          monetizador.id,
                        meuPlano?.catalogo || []
                      )
                  : undefined
              }
              onIrCriarRubi={onAbrirRubiAba}
              onVideoRubiPublicado={onVideoRubiPublicado}
              onVideoRubiExcluido={onVideoRubiExcluido}
            />

            {tokenUsuario && onEditarPublicacao && onExcluirPublicacao && (
              <MinhasPublicacoes
                usuarioId={monetizador.id}
                tokenUsuario={tokenUsuario}
                chaveAtualizacao={chavePublicacoes}
                onEditar={onEditarPublicacao}
                onExcluir={onExcluirPublicacao}
                onPortalAtualizado={onPortalAtualizado}
                onIrPostar={onIrPostar}
              />
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={onSairConta}
                className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-800 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        )}

        {/* Lista completa de benefícios bem visíveis com ícones */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <h3 className="text-xl sm:text-2xl font-black text-slate-950">
            Benefícios de ser Monetizador no Portal
          </h3>
          <ul className="space-y-3">
            {BENEFICIOS_MONETIZAR.map((item) => {
              const Icone = item.icone;
              return (
                <li
                  key={item.texto}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.cor}`}
                  >
                    <Icone className="w-5 h-5" />
                  </div>
                  <span className="text-base sm:text-lg font-bold text-slate-900 leading-snug pt-1">
                    {item.texto}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};
