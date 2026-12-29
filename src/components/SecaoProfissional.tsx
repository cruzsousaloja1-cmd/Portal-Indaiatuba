import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  KeyRound,
  LogOut,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Save,
  Share2,
  Wrench,
} from 'lucide-react';
import {
  CATEGORIAS_SERVICO,
  montarLinkIndicacaoPublico,
  type ServicoAutonomo,
} from '../types';
import { IndaNewsLogo } from './IndaNewsLogo';
import { BarraVoltar } from './SecoesInternas';
import {
  EditorFotoProfissional,
  EditorMidiaServico,
  normalizarFotosServicoCliente,
} from './ServicoMidiaEditor';

function digits(valor: string): string {
  return (valor || '').replace(/\D/g, '');
}

function classeCardStatus(status: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-50 border-2 border-emerald-600';
  if (status === 'rejeitado') return 'bg-red-50 border-2 border-red-600';
  return 'bg-amber-50 border-2 border-amber-500';
}

function classeSeloStatus(status: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'bg-emerald-700 text-white';
  if (status === 'rejeitado') return 'bg-red-600 text-white';
  return 'bg-amber-400 text-slate-950';
}

function rotuloStatus(status: 'pendente' | 'aprovado' | 'rejeitado'): string {
  if (status === 'aprovado') return 'Aprovado';
  if (status === 'rejeitado') return 'Recusado';
  return 'Pendente';
}

interface SecaoPainelProfissionalProps {
  tokenProfissional: string;
  onTokenChange: (token: string) => void;
  onVoltar: () => void;
  onPortalAtualizado: () => void;
  onIrCadastrarServico: () => void;
}

export const SecaoPainelProfissional: React.FC<SecaoPainelProfissionalProps> = ({
  tokenProfissional,
  onTokenChange,
  onVoltar,
  onPortalAtualizado,
  onIrCadastrarServico,
}) => {
  const [modoAcesso, setModoAcesso] = useState<'login' | 'primeiro_acesso'>('login');
  const [whatsLogin, setWhatsLogin] = useState('');
  const [senhaLogin, setSenhaLogin] = useState('');
  const [confirmarSenhaAcesso, setConfirmarSenhaAcesso] = useState('');
  const [autenticando, setAutenticando] = useState(false);
  const [erroLogin, setErroLogin] = useState('');

  const [servico, setServico] = useState<ServicoAutonomo | null>(null);
  const [carregando, setCarregando] = useState(false);

  // Campos editáveis
  const [nome, setNome] = useState('');
  const [profissao, setProfissao] = useState<string>(CATEGORIAS_SERVICO[0]);
  const [descricao, setDescricao] = useState('');
  const [bairros, setBairros] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [precoAPartir, setPrecoAPartir] = useState('');
  const [fotoProfissional, setFotoProfissional] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDuracaoSeg, setVideoDuracaoSeg] = useState<number | undefined>(undefined);
  const [removerVideo, setRemoverVideo] = useState(false);

  const [salvando, setSalvando] = useState(false);
  const [pausando, setPausando] = useState(false);
  const [copiouLinkIndicacao, setCopiouLinkIndicacao] = useState(false);
  const [erroPainel, setErroPainel] = useState('');
  const [sucessoPainel, setSucessoPainel] = useState('');

  const compartilharIndicacaoServico = async (codigo: string) => {
    const link = montarLinkIndicacaoPublico(codigo);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'INDAIÁ VIEWS — Portal de Indaiatuba',
          text: `Entre no INDAIÁ VIEWS — Portal de Indaiatuba com meu código ${codigo}:`,
          url: link,
        });
        return;
      }
    } catch {
      // fallback para cópia
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopiouLinkIndicacao(true);
      window.setTimeout(() => setCopiouLinkIndicacao(false), 2200);
    } catch {
      // ignora
    }
  };

  const hidratarFormulario = useCallback((srv: ServicoAutonomo) => {
    setServico(srv);
    setNome(srv.nome || '');
    setProfissao(srv.profissao || CATEGORIAS_SERVICO[0]);
    setDescricao(srv.descricao || '');
    setBairros(srv.bairros || '');
    setWhatsapp(srv.whatsapp || '');
    setPrecoAPartir(srv.precoAPartir || '');
    setFotoProfissional(srv.fotoProfissional || '');
    setFotos(normalizarFotosServicoCliente(srv));
    setVideoUrl(srv.videoUrl || '');
    setVideoDuracaoSeg(srv.videoDuracaoSeg);
    setRemoverVideo(false);
  }, []);

  const carregarMeuServico = useCallback(async () => {
    if (!tokenProfissional) return;
    setCarregando(true);
    setErroPainel('');
    try {
      const resp = await fetch('/api/profissional/meu-servico', {
        headers: { 'X-Profissional-Token': tokenProfissional },
      });
      if (resp.status === 401) {
        onTokenChange('');
        setServico(null);
        return;
      }
      const data = (await resp.json().catch(() => ({}))) as {
        servico?: ServicoAutonomo;
        erro?: string;
      };
      if (!resp.ok || !data.servico) {
        setErroPainel(data.erro || 'Não foi possível carregar seu serviço.');
        return;
      }
      hidratarFormulario(data.servico);
    } catch {
      setErroPainel('Falha de conexão ao carregar seu serviço.');
    } finally {
      setCarregando(false);
    }
  }, [tokenProfissional, onTokenChange, hidratarFormulario]);

  useEffect(() => {
    if (tokenProfissional) {
      void carregarMeuServico();
    } else {
      setServico(null);
    }
  }, [tokenProfissional, carregarMeuServico]);

  const enviarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroLogin('');
    if (digits(whatsLogin).length < 10) {
      setErroLogin('Informe o WhatsApp cadastrado com DDD.');
      return;
    }
    if (!senhaLogin) {
      setErroLogin('Informe sua senha.');
      return;
    }
    setAutenticando(true);
    try {
      const resp = await fetch('/api/profissional/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: whatsLogin.trim(),
          senha: senhaLogin,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        token?: string;
        servico?: ServicoAutonomo;
        erro?: string;
        precisaCriarSenha?: boolean;
      };
      if (!resp.ok || !data.token || !data.servico) {
        setErroLogin(data.erro || 'WhatsApp ou senha inválidos.');
        if (data.precisaCriarSenha) {
          setModoAcesso('primeiro_acesso');
        }
        return;
      }
      onTokenChange(data.token);
      hidratarFormulario(data.servico);
      setSenhaLogin('');
      setConfirmarSenhaAcesso('');
    } catch {
      setErroLogin('Falha de conexão ao entrar. Tente novamente.');
    } finally {
      setAutenticando(false);
    }
  };

  const enviarPrimeiroAcesso = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroLogin('');
    if (digits(whatsLogin).length < 10) {
      setErroLogin('Informe o WhatsApp cadastrado com DDD.');
      return;
    }
    if (senhaLogin.length < 6) {
      setErroLogin('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (senhaLogin !== confirmarSenhaAcesso) {
      setErroLogin('A confirmação de senha não confere.');
      return;
    }
    setAutenticando(true);
    try {
      const resp = await fetch('/api/profissional/primeiro-acesso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: whatsLogin.trim(),
          senha: senhaLogin,
          confirmarSenha: confirmarSenhaAcesso,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        token?: string;
        servico?: ServicoAutonomo;
        erro?: string;
      };
      if (!resp.ok || !data.token || !data.servico) {
        setErroLogin(
          data.erro || 'Não foi possível criar a senha para este WhatsApp.'
        );
        return;
      }
      onTokenChange(data.token);
      hidratarFormulario(data.servico);
      setSenhaLogin('');
      setConfirmarSenhaAcesso('');
    } catch {
      setErroLogin('Falha de conexão. Tente novamente.');
    } finally {
      setAutenticando(false);
    }
  };

  const sair = async () => {
    const tk = tokenProfissional;
    onTokenChange('');
    setServico(null);
    setErroPainel('');
    setSucessoPainel('');
    if (tk) {
      void fetch('/api/profissional/sair', {
        method: 'POST',
        headers: { 'X-Profissional-Token': tk },
      }).catch(() => undefined);
    }
  };

  const camposSensiveisAlterados = Boolean(
    servico &&
      servico.statusAprovacao === 'aprovado' &&
      (nome.trim() !== servico.nome.trim() ||
        profissao !== servico.profissao ||
        digits(whatsapp) !== digits(servico.whatsapp))
  );

  const salvarAlteracoes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servico || !tokenProfissional) return;
    setErroPainel('');
    setSucessoPainel('');

    if (nome.trim().length < 2) {
      setErroPainel('Informe seu nome ou nome do serviço.');
      return;
    }
    if (descricao.trim().length < 10) {
      setErroPainel('Descreva o que você faz com pelo menos 10 caracteres.');
      return;
    }
    if (bairros.trim().length < 3) {
      setErroPainel('Informe os bairros que você atende em Indaiatuba.');
      return;
    }
    if (digits(whatsapp).length < 10) {
      setErroPainel('Informe um WhatsApp válido com DDD.');
      return;
    }

    setSalvando(true);
    try {
      const resp = await fetch('/api/profissional/meu-servico', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Profissional-Token': tokenProfissional,
        },
        body: JSON.stringify({
          nome: nome.trim(),
          profissao,
          descricao: descricao.trim(),
          bairros: bairros.trim(),
          whatsapp: whatsapp.trim(),
          precoAPartir: precoAPartir.trim(),
          fotoProfissional,
          fotos,
          foto: fotos[0] || '',
          videoUrl: removerVideo ? '' : videoUrl,
          videoDuracaoSeg: removerVideo ? null : videoDuracaoSeg ?? null,
          removerVideo,
        }),
      });
      if (resp.status === 401) {
        onTokenChange('');
        setServico(null);
        return;
      }
      const data = (await resp.json().catch(() => ({}))) as {
        servico?: ServicoAutonomo;
        voltouPendente?: boolean;
        camposAlterados?: string[];
        erro?: string;
      };
      if (!resp.ok || !data.servico) {
        setErroPainel(data.erro || 'Não foi possível salvar as alterações.');
        return;
      }
      hidratarFormulario(data.servico);
      if (data.voltouPendente) {
        const listaCampos = (data.camposAlterados || []).join(', ');
        setSucessoPainel(
          `Alterações salvas! Como você alterou ${listaCampos}, seu serviço voltou para Pendente para o ADM conferir.`
        );
      } else {
        setSucessoPainel(
          data.servico.statusAprovacao === 'aprovado'
            ? 'Alterações salvas e publicadas na hora no portal!'
            : 'Alterações salvas com sucesso!'
        );
      }
      onPortalAtualizado();
    } catch {
      setErroPainel('Falha de conexão ao salvar. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const alternarPausa = async () => {
    if (!servico || !tokenProfissional) return;
    setErroPainel('');
    setSucessoPainel('');
    setPausando(true);
    try {
      const novoEstado = !servico.pausado;
      const resp = await fetch('/api/profissional/meu-servico/pausar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Profissional-Token': tokenProfissional,
        },
        body: JSON.stringify({ pausado: novoEstado }),
      });
      if (resp.status === 401) {
        onTokenChange('');
        setServico(null);
        return;
      }
      const data = (await resp.json().catch(() => ({}))) as {
        servico?: ServicoAutonomo;
        erro?: string;
      };
      if (!resp.ok || !data.servico) {
        setErroPainel(data.erro || 'Não foi possível atualizar o status.');
        return;
      }
      setServico(data.servico);
      setSucessoPainel(
        novoEstado
          ? 'Seu serviço está pausado e não aparece nas buscas públicas até você reativar.'
          : 'Seu serviço voltou a aparecer nas listas públicas!'
      );
      onPortalAtualizado();
    } catch {
      setErroPainel('Falha de conexão ao atualizar visibilidade.');
    } finally {
      setPausando(false);
    }
  };

  // Tela de login / primeiro acesso
  if (!tokenProfissional) {
    return (
      <div className="max-w-xl mx-auto px-3 sm:px-4 pt-3 pb-24 space-y-5">
        <BarraVoltar
          titulo="Sou Profissional, Meu Serviço"
          subtitulo="Entre com seu WhatsApp e senha para editar fotos, vídeo e dados"
          onVoltar={onVoltar}
        />

        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#0B3D24] px-5 py-3.5 border-b border-yellow-400/35 flex items-center justify-between gap-3">
            <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
            <span className="text-[11px] font-bold text-white/90 text-right leading-tight">
              Área do Profissional
            </span>
          </div>
          <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white flex items-center justify-center shrink-0">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-950">
                Acesso exclusivo do profissional
              </h2>
              <p className="text-xs text-slate-600">
                Você acessa somente o seu serviço cadastrado.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setModoAcesso('login');
                setErroLogin('');
              }}
              className={`min-h-[54px] px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black leading-tight cursor-pointer transition-colors border-2 ${
                modoAcesso === 'login'
                  ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
                  : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-200'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={onIrCadastrarServico}
              className="min-h-[54px] px-2 sm:px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 border-2 border-emerald-700 text-white text-xs sm:text-sm font-black leading-tight shadow-sm cursor-pointer transition-colors"
            >
              Cadastrar meu serviço
            </button>
            <button
              type="button"
              onClick={() => {
                setModoAcesso('primeiro_acesso');
                setErroLogin('');
              }}
              className={`min-h-[54px] px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black leading-tight cursor-pointer transition-colors border-2 ${
                modoAcesso === 'primeiro_acesso'
                  ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
                  : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-200'
              }`}
            >
              Esqueci ou criar senha
            </button>
          </div>

          {modoAcesso === 'login' ? (
            <form onSubmit={enviarLogin} className="space-y-3">
              <div>
                <label
                  htmlFor="prof-login-whats"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  WhatsApp cadastrado
                </label>
                <input
                  id="prof-login-whats"
                  type="tel"
                  required
                  value={whatsLogin}
                  onChange={(e) => setWhatsLogin(e.target.value)}
                  placeholder="(19) 99999-9999"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-login-senha"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Senha
                </label>
                <input
                  id="prof-login-senha"
                  type="password"
                  required
                  value={senhaLogin}
                  onChange={(e) => setSenhaLogin(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              {erroLogin && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs sm:text-sm font-bold"
                >
                  {erroLogin}
                </div>
              )}

              <button
                type="submit"
                disabled={autenticando}
                className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black cursor-pointer disabled:opacity-60"
              >
                {autenticando ? 'Entrando...' : 'Entrar no meu serviço'}
              </button>
            </form>
          ) : (
            <form onSubmit={enviarPrimeiroAcesso} className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs leading-snug font-semibold">
                <strong>Primeiro acesso:</strong> quem já está aprovado sem senha pode criar sua senha confirmando o WhatsApp cadastrado. Se você já criou uma senha e esqueceu, peça ao ADM para redefinir no card do seu serviço.
              </div>

              <div>
                <label
                  htmlFor="prof-first-whats"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  WhatsApp cadastrado
                </label>
                <input
                  id="prof-first-whats"
                  type="tel"
                  required
                  value={whatsLogin}
                  onChange={(e) => setWhatsLogin(e.target.value)}
                  placeholder="(19) 99999-9999"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-first-senha"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Criar senha (mínimo 6 caracteres)
                </label>
                <input
                  id="prof-first-senha"
                  type="password"
                  required
                  minLength={6}
                  value={senhaLogin}
                  onChange={(e) => setSenhaLogin(e.target.value)}
                  placeholder="Crie uma senha"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-first-confirm"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Confirmar senha
                </label>
                <input
                  id="prof-first-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmarSenhaAcesso}
                  onChange={(e) => setConfirmarSenhaAcesso(e.target.value)}
                  placeholder="Repita a senha"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              {erroLogin && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs sm:text-sm font-bold"
                >
                  {erroLogin}
                </div>
              )}

              <button
                type="submit"
                disabled={autenticando}
                className="w-full min-h-[48px] rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                <span>{autenticando ? 'Salvando senha...' : 'Criar senha e entrar'}</span>
              </button>
            </form>
          )}
          </div>
        </div>
      </div>
    );
  }

  // Painel autenticado do profissional
  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 pt-3 pb-24 space-y-4">
      <BarraVoltar
        titulo="Meu Serviço"
        subtitulo="Gerencie suas fotos, vídeo e informações"
        onVoltar={onVoltar}
      />

      {carregando && !servico ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
          Carregando seu serviço...
        </div>
      ) : !servico ? (
        <div className="rounded-2xl bg-red-50 border border-red-300 p-5 text-center space-y-3">
          <p className="text-sm font-bold text-red-900">
            {erroPainel || 'Não foi possível carregar seu serviço.'}
          </p>
          <button
            type="button"
            onClick={() => void sair()}
            className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-sm font-black cursor-pointer"
          >
            Sair
          </button>
        </div>
      ) : (
        <>
          {/* Card de status + métricas + controles */}
          <div className={`rounded-2xl p-4 space-y-3 ${classeCardStatus(servico.statusAprovacao)}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-black ${classeSeloStatus(
                    servico.statusAprovacao
                  )}`}
                >
                  {rotuloStatus(servico.statusAprovacao)}
                </span>
                {servico.pausado && (
                  <span className="px-3 py-1 rounded-lg bg-slate-800 text-white text-xs font-black">
                    Pausado
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => void sair()}
                className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-white/90 border border-slate-200 p-3 flex items-center gap-2.5">
                <Eye className="w-5 h-5 text-[#123366] shrink-0" />
                <div>
                  <p className="text-lg font-black text-slate-950 tabular-nums leading-none">
                    {Number(servico.visualizacoes || 0)}
                  </p>
                  <p className="text-[11px] font-bold text-slate-600">
                    Visualizações do card
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/90 border border-slate-200 p-3 flex items-center gap-2.5">
                <MessageCircle className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-lg font-black text-slate-950 tabular-nums leading-none">
                    {Number(servico.contatosWhatsapp || 0)}
                  </p>
                  <p className="text-[11px] font-bold text-slate-600">
                    Cliques no WhatsApp
                  </p>
                </div>
              </div>
            </div>

            {servico.codigoIndicacao && (
              <div className="rounded-xl bg-white/90 border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-slate-700">
                    Seu código de indicação:{' '}
                    <span className="font-mono font-black text-[#123366]">
                      {servico.codigoIndicacao}
                    </span>
                  </p>
                  {servico.statusAprovacao === 'aprovado' ? (
                    <p className="text-[11px] font-mono text-slate-600 break-all">
                      {montarLinkIndicacaoPublico(servico.codigoIndicacao)}
                    </p>
                  ) : (
                    <p className="text-[11px] font-semibold text-amber-800">
                      Link de compartilhamento libera após aprovação do ADM.
                    </p>
                  )}
                </div>
                {servico.statusAprovacao === 'aprovado' && (
                  <button
                    type="button"
                    onClick={() => void compartilharIndicacaoServico(servico.codigoIndicacao!)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiouLinkIndicacao ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5" />
                    )}
                    <span>{copiouLinkIndicacao ? 'Link copiado!' : 'Compartilhar'}</span>
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={pausando}
                onClick={() => void alternarPausa()}
                className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                  servico.pausado
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {servico.pausado ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    <span>{pausando ? 'Ativando...' : 'Voltar a aparecer'}</span>
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-4 h-4" />
                    <span>{pausando ? 'Pausando...' : 'Pausar meu serviço'}</span>
                  </>
                )}
              </button>
              <span className="text-xs font-semibold text-slate-700">
                {servico.pausado
                  ? 'Seu serviço está oculto no portal público.'
                  : servico.statusAprovacao === 'aprovado'
                    ? 'Visível para os clientes em Indaiatuba.'
                    : servico.statusAprovacao === 'rejeitado'
                      ? 'Recusado pelo ADM. Ajuste os dados e salve.'
                      : 'Aguardando aprovação do ADM.'}
              </span>
            </div>
          </div>

          {/* Formulário de edição */}
          <form
            onSubmit={salvarAlteracoes}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-black text-slate-950">
              Editar fotos, vídeo e dados
            </h2>

            <EditorFotoProfissional
              foto={fotoProfissional}
              onChange={setFotoProfissional}
              nome={nome}
              desabilitado={salvando}
            />

            <EditorMidiaServico
              fotos={fotos}
              onFotosChange={setFotos}
              videoUrl={removerVideo ? '' : videoUrl}
              videoDuracaoSeg={removerVideo ? undefined : videoDuracaoSeg}
              onVideoChange={(url, dur) => {
                if (!url) {
                  setVideoUrl('');
                  setVideoDuracaoSeg(undefined);
                  setRemoverVideo(true);
                } else {
                  setVideoUrl(url);
                  setVideoDuracaoSeg(dur);
                  setRemoverVideo(false);
                }
              }}
              desabilitado={salvando}
            />

            {camposSensiveisAlterados && (
              <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-400 text-amber-950 text-xs sm:text-sm font-bold flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Atenção: você alterou <strong>nome, profissão ou WhatsApp</strong>. Ao salvar, seu serviço volta para <strong>Pendente</strong> para o ADM conferir. Alterações de foto, vídeo, descrição, bairros e preço entram na hora!
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="edit-prof-nome"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Nome *
                </label>
                <input
                  id="edit-prof-nome"
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-prof-profissao"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Profissão *
                </label>
                <select
                  id="edit-prof-profissao"
                  value={profissao}
                  onChange={(e) => setProfissao(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950 bg-white"
                >
                  {CATEGORIAS_SERVICO.map((p) => (
                    <option key={p} value={p}>
                      {p === 'Outro' ? 'Outros' : p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-prof-descricao"
                className="block text-sm font-bold text-slate-800 mb-1"
              >
                Descrição do que faz *
              </label>
              <textarea
                id="edit-prof-descricao"
                required
                rows={3}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
              />
            </div>

            <div>
              <label
                htmlFor="edit-prof-bairros"
                className="block text-sm font-bold text-slate-800 mb-1"
              >
                Bairros atendidos em Indaiatuba *
              </label>
              <input
                id="edit-prof-bairros"
                type="text"
                required
                value={bairros}
                onChange={(e) => setBairros(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="edit-prof-whats"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  WhatsApp (também é seu login) *
                </label>
                <input
                  id="edit-prof-whats"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-prof-preco"
                  className="block text-sm font-bold text-slate-800 mb-1"
                >
                  Preço a partir de (opcional)
                </label>
                <input
                  id="edit-prof-preco"
                  type="text"
                  value={precoAPartir}
                  onChange={(e) => setPrecoAPartir(e.target.value)}
                  placeholder="Ex: R$ 120,00"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
                />
              </div>
            </div>

            {erroPainel && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold"
              >
                {erroPainel}
              </div>
            )}

            {sucessoPainel && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <span>{sucessoPainel}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[50px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-5 h-5" />
              <span>
                {salvando ? 'Salvando alterações...' : 'Salvar alterações'}
              </span>
            </button>
          </form>
        </>
      )}
    </div>
  );
};
