import React, { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Film,
  LogOut,
  Pencil,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import {
  AREAS_ESPECIALISTA,
  type AreaEspecialista,
  type EspecialistaPerfil,
} from '../types';
import { lerImagemComprimida, lerVideoComoDataUrl } from '../utils/midiaHelper';
import {
  CamposCodigosIndicacaoRep,
  limparCodigoIndicacaoOuRep,
  validarCodigosManualmenteAntesDeEnviar,
} from './CamposCodigosIndicacaoRep';

const CHAVE_TOKEN_ESPECIALISTA = 'portal_especialista_token_v1';

interface SecaoEspecialistaCadastroProps {
  modoInicial?: 'cadastro' | 'login';
  modoNonce?: number;
  codigoIndicadorInicial?: string;
  representanteCodigoInicial?: string;
  onPortalAtualizado?: () => void;
}

type AbaPainelAprovado = 'perfil' | 'postar' | 'video' | 'editar';

export const SecaoEspecialistaCadastro: React.FC<SecaoEspecialistaCadastroProps> = ({
  modoInicial = 'cadastro',
  modoNonce = 0,
  codigoIndicadorInicial = '',
  representanteCodigoInicial = '',
  onPortalAtualizado,
}) => {
  const [modoTela, setModoTela] = useState<'cadastro' | 'login'>(modoInicial);
  const [token, setToken] = useState<string>(() => {
    try {
      return window.localStorage.getItem(CHAVE_TOKEN_ESPECIALISTA) || '';
    } catch {
      return '';
    }
  });
  const [perfil, setPerfil] = useState<EspecialistaPerfil | null>(null);
  const [carregandoPerfil, setCarregandoPerfil] = useState(false);
  const [abaPainel, setAbaPainel] = useState<AbaPainelAprovado>('perfil');

  // Campos de cadastro
  const [nome, setNome] = useState('');
  const [area, setArea] = useState<AreaEspecialista>(AREAS_ESPECIALISTA[0]);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [foto, setFoto] = useState('');
  const [fotosTrabalhos, setFotosTrabalhos] = useState<string[]>([]);
  const [videoApresentacaoUrl, setVideoApresentacaoUrl] = useState('');
  const [querVideoIa, setQuerVideoIa] = useState(false);
  const [lendoVideo, setLendoVideo] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const codigoIndicadorTravado = limparCodigoIndicacaoOuRep(codigoIndicadorInicial || '');
  const representanteTravado = limparCodigoIndicacaoOuRep(representanteCodigoInicial || '');
  const [codigoIndicador, setCodigoIndicador] = useState(codigoIndicadorTravado);
  const [representanteCodigo, setRepresentanteCodigo] = useState(representanteTravado);
  const [codigosInvalidos, setCodigosInvalidos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (codigoIndicadorTravado) setCodigoIndicador(codigoIndicadorTravado);
  }, [codigoIndicadorTravado]);

  useEffect(() => {
    if (representanteTravado) setRepresentanteCodigo(representanteTravado);
  }, [representanteTravado]);

  // Campos de login
  const [loginIdentificador, setLoginIdentificador] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [mostrarLoginSenha, setMostrarLoginSenha] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erroLogin, setErroLogin] = useState('');
  const [mostrarEsqueciSenha, setMostrarEsqueciSenha] = useState(false);

  // Área de postagem (liberada apenas após aprovação do pagamento pelo ADM)
  const [tituloPost, setTituloPost] = useState('');
  const [textoPost, setTextoPost] = useState('');
  const [fotoPost, setFotoPost] = useState('');
  const [publicando, setPublicando] = useState(false);
  const [msgPost, setMsgPost] = useState('');
  const [erroPost, setErroPost] = useState('');

  // Vídeo de apresentação por IA (1 por especialista, liberado apenas após aprovação)
  const [gerandoVideo, setGerandoVideo] = useState(false);
  const [erroVideo, setErroVideo] = useState('');

  // Editar foto e descrição (liberado apenas após aprovação)
  const [editFoto, setEditFoto] = useState('');
  const [editFotosTrabalhos, setEditFotosTrabalhos] = useState<string[]>([]);
  const [editVideoApresentacaoUrl, setEditVideoApresentacaoUrl] = useState('');
  const [editQuerVideoIa, setEditQuerVideoIa] = useState(false);
  const [editDescricao, setEditDescricao] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [msgEdicao, setMsgEdicao] = useState('');
  const [erroEdicao, setErroEdicao] = useState('');

  useEffect(() => {
    if (modoNonce > 0) {
      setModoTela(modoInicial);
      setErro('');
      setErroLogin('');
      setMostrarEsqueciSenha(false);
    }
  }, [modoInicial, modoNonce]);

  const consultarMeuPerfil = useCallback(async (tok: string) => {
    if (!tok) {
      setPerfil(null);
      return;
    }
    setCarregandoPerfil(true);
    try {
      const resp = await fetch('/api/especialistas/meu', {
        headers: {
          'X-Especialista-Token': tok,
        },
      });
      if (resp.status === 401 || resp.status === 404) {
        setPerfil(null);
        setToken('');
        try {
          window.localStorage.removeItem(CHAVE_TOKEN_ESPECIALISTA);
        } catch {
          // ignore
        }
        return;
      }
      if (!resp.ok) return;
      const data = (await resp.json()) as { especialista?: EspecialistaPerfil };
      if (data.especialista) {
        setPerfil(data.especialista);
        setEditFoto(data.especialista.foto || '');
        setEditFotosTrabalhos(data.especialista.fotosTrabalhos || []);
        setEditVideoApresentacaoUrl(data.especialista.videoApresentacaoUrl || '');
        setEditQuerVideoIa(Boolean(data.especialista.querVideoIa));
        setEditDescricao(data.especialista.descricao || '');
      }
    } catch {
      // mantém estado atual em caso de falha transitória
    } finally {
      setCarregandoPerfil(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void consultarMeuPerfil(token);
    }
  }, [token, consultarMeuPerfil]);

  const sairDaConta = () => {
    setPerfil(null);
    setToken('');
    setAbaPainel('perfil');
    setLoginSenha('');
    setErroLogin('');
    setErro('');
    setMostrarEsqueciSenha(false);
    try {
      window.localStorage.removeItem(CHAVE_TOKEN_ESPECIALISTA);
    } catch {
      // ignore
    }
  };

  const selecionarFoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    destino: 'perfil' | 'post' | 'editar'
  ) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      if (destino === 'perfil') {
        setFoto(url);
        setErro('');
      } else if (destino === 'editar') {
        setEditFoto(url);
        setErroEdicao('');
      } else {
        setFotoPost(url);
        setErroPost('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível ler a imagem.';
      if (destino === 'perfil') setErro(msg);
      else if (destino === 'editar') setErroEdicao(msg);
      else setErroPost(msg);
    }
  };

  const selecionarFotosTrabalhos = async (
    e: React.ChangeEvent<HTMLInputElement>,
    destino: 'cadastro' | 'editar'
  ) => {
    const arqs = Array.from(e.target.files || []);
    e.target.value = '';
    if (arqs.length === 0) return;
    const atuais = destino === 'cadastro' ? fotosTrabalhos : editFotosTrabalhos;
    const vagas = Math.max(0, 6 - atuais.length);
    if (vagas === 0) {
      const msg = 'Você pode enviar no máximo 6 fotos dos trabalhos.';
      if (destino === 'cadastro') setErro(msg);
      else setErroEdicao(msg);
      return;
    }
    try {
      const novas: string[] = [];
      for (const arq of arqs.slice(0, vagas)) {
        novas.push(await lerImagemComprimida(arq));
      }
      if (destino === 'cadastro') {
        setFotosTrabalhos((prev) => [...prev, ...novas].slice(0, 6));
        setErro('');
      } else {
        setEditFotosTrabalhos((prev) => [...prev, ...novas].slice(0, 6));
        setErroEdicao('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível ler as fotos.';
      if (destino === 'cadastro') setErro(msg);
      else setErroEdicao(msg);
    }
  };

  const selecionarVideoApresentacao = async (
    e: React.ChangeEvent<HTMLInputElement>,
    destino: 'cadastro' | 'editar'
  ) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    setLendoVideo(true);
    try {
      if (arq.size > 15 * 1024 * 1024) {
        throw new Error('Escolha um vídeo leve de até 15 MB ou marque para a IA criar.');
      }
      const dataUrl = await lerVideoComoDataUrl(arq, 60);
      if (destino === 'cadastro') {
        setVideoApresentacaoUrl(dataUrl);
        setQuerVideoIa(false);
        setErro('');
      } else {
        setEditVideoApresentacaoUrl(dataUrl);
        setEditQuerVideoIa(false);
        setErroEdicao('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível carregar o vídeo.';
      if (destino === 'cadastro') setErro(msg);
      else setErroEdicao(msg);
    } finally {
      setLendoVideo(false);
    }
  };

  const senhasDivergem = confirmarSenha.length > 0 && senha !== confirmarSenha;

  const enviarCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    if (nome.trim().length < 2) {
      setErro('Informe seu nome completo.');
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setErro('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (descricao.trim().length < 10) {
      setErro('Descreva seu trabalho com pelo menos 10 caracteres.');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmarSenha) {
      setErro('As senhas não conferem. Digite a mesma senha nos dois campos.');
      return;
    }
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
      const resp = await fetch('/api/especialistas/cadastrar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          nome: nome.trim(),
          area,
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          foto: foto || '',
          fotosTrabalhos,
          videoApresentacaoUrl: querVideoIa ? '' : videoApresentacaoUrl,
          querVideoIa,
          descricao: descricao.trim(),
          senha,
          confirmarSenha,
          codigoIndicador: validacaoCodigos.codigoIndicador,
          representanteCodigo: validacaoCodigos.representanteCodigo,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        especialista?: EspecialistaPerfil;
        tokenEspecialista?: string;
        erro?: string;
      };
      if (!resp.ok || !payload.especialista || !payload.tokenEspecialista) {
        throw new Error(payload.erro || 'Não foi possível enviar seu cadastro.');
      }
      setToken(payload.tokenEspecialista);
      setPerfil(payload.especialista);
      setEditFoto(payload.especialista.foto || '');
      setEditFotosTrabalhos(payload.especialista.fotosTrabalhos || []);
      setEditVideoApresentacaoUrl(payload.especialista.videoApresentacaoUrl || '');
      setEditQuerVideoIa(Boolean(payload.especialista.querVideoIa));
      setEditDescricao(payload.especialista.descricao || '');
      try {
        window.localStorage.setItem(CHAVE_TOKEN_ESPECIALISTA, payload.tokenEspecialista);
      } catch {
        // ignore
      }
      setNome('');
      setWhatsapp('');
      setEmail('');
      setFoto('');
      setFotosTrabalhos([]);
      setVideoApresentacaoUrl('');
      setQuerVideoIa(false);
      setDescricao('');
      setSenha('');
      setConfirmarSenha('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar cadastro.');
    } finally {
      setEnviando(false);
    }
  };

  const fazerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroLogin('');
    if (!loginIdentificador.trim() || !loginSenha) {
      setErroLogin('E-mail/WhatsApp ou senha incorretos.');
      return;
    }
    setEntrando(true);
    try {
      const resp = await fetch('/api/especialistas/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          identificador: loginIdentificador.trim(),
          senha: loginSenha,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        especialista?: EspecialistaPerfil;
        tokenEspecialista?: string;
        erro?: string;
      };
      if (!resp.ok || !payload.especialista || !payload.tokenEspecialista) {
        throw new Error(payload.erro || 'E-mail/WhatsApp ou senha incorretos.');
      }
      setToken(payload.tokenEspecialista);
      setPerfil(payload.especialista);
      setEditFoto(payload.especialista.foto || '');
      setEditFotosTrabalhos(payload.especialista.fotosTrabalhos || []);
      setEditVideoApresentacaoUrl(payload.especialista.videoApresentacaoUrl || '');
      setEditQuerVideoIa(Boolean(payload.especialista.querVideoIa));
      setEditDescricao(payload.especialista.descricao || '');
      setAbaPainel('perfil');
      setLoginSenha('');
      try {
        window.localStorage.setItem(CHAVE_TOKEN_ESPECIALISTA, payload.tokenEspecialista);
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErroLogin(err instanceof Error ? err.message : 'E-mail/WhatsApp ou senha incorretos.');
    } finally {
      setEntrando(false);
    }
  };

  const publicarConteudo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !perfil) return;
    setErroPost('');
    setMsgPost('');
    if (tituloPost.trim().length < 3 || textoPost.trim().length < 10) {
      setErroPost('Preencha título e texto sobre seu trabalho.');
      return;
    }
    setPublicando(true);
    try {
      const resp = await fetch('/api/especialistas/publicar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-Especialista-Token': token,
        },
        body: JSON.stringify({
          titulo: tituloPost.trim(),
          texto: textoPost.trim(),
          foto: fotoPost || '',
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível publicar.');
      }
      setTituloPost('');
      setTextoPost('');
      setFotoPost('');
      setMsgPost('Publicação enviada com sucesso! Ela já está visível no portal.');
      onPortalAtualizado?.();
    } catch (err) {
      setErroPost(err instanceof Error ? err.message : 'Erro ao publicar.');
    } finally {
      setPublicando(false);
    }
  };

  const criarVideoApresentacao = async () => {
    if (!token || !perfil) return;
    setErroVideo('');
    setGerandoVideo(true);
    try {
      const resp = await fetch('/api/especialistas/video-ia', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-Especialista-Token': token,
        },
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        especialista?: EspecialistaPerfil;
        erro?: string;
      };
      if (!resp.ok || !payload.especialista) {
        throw new Error(payload.erro || 'Não foi possível criar o vídeo de apresentação.');
      }
      setPerfil(payload.especialista);
    } catch (err) {
      setErroVideo(err instanceof Error ? err.message : 'Erro ao criar vídeo.');
    } finally {
      setGerandoVideo(false);
    }
  };

  const salvarEdicaoPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !perfil) return;
    setErroEdicao('');
    setMsgEdicao('');
    if (editDescricao.trim().length < 10) {
      setErroEdicao('Descreva seu trabalho com pelo menos 10 caracteres.');
      return;
    }
    setSalvandoEdicao(true);
    try {
      const resp = await fetch('/api/especialistas/perfil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-Especialista-Token': token,
        },
        body: JSON.stringify({
          foto: editFoto || '',
          fotosTrabalhos: editFotosTrabalhos,
          videoApresentacaoUrl: editQuerVideoIa ? '' : editVideoApresentacaoUrl,
          querVideoIa: editQuerVideoIa,
          descricao: editDescricao.trim(),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        especialista?: EspecialistaPerfil;
        erro?: string;
      };
      if (!resp.ok || !payload.especialista) {
        throw new Error(payload.erro || 'Não foi possível salvar as alterações.');
      }
      setPerfil(payload.especialista);
      setMsgEdicao('Perfil atualizado com sucesso!');
      onPortalAtualizado?.();
    } catch (err) {
      setErroEdicao(err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const aprovadoELiberado =
    perfil?.statusAprovacao === 'aprovado' && perfil?.pagamentoConfirmado === true;

  // Estado logado: PENDENTE ou RECUSADO
  if (perfil && !aprovadoELiberado) {
    const recusado = perfil.statusAprovacao === 'rejeitado';
    return (
      <div className="space-y-4">
        <div
          className={`rounded-2xl p-6 text-center space-y-3 border-2 ${
            recusado
              ? 'bg-red-50 border-red-500 text-red-950'
              : 'bg-amber-50 border-amber-500 text-amber-950'
          }`}
        >
          {recusado ? (
            <XCircle className="w-10 h-10 text-red-600 mx-auto" />
          ) : (
            <Clock className="w-10 h-10 text-amber-600 mx-auto" />
          )}

          <h2 className="text-lg sm:text-xl font-black leading-snug">
            {recusado
              ? 'Cadastro recusado. Fale com o suporte no WhatsApp.'
              : 'Cadastro recebido. Aguardando confirmação do pagamento do Plano Especialista. Você ainda não pode postar nem aparecer na lista.'}
          </h2>

          <div className="bg-white/85 rounded-xl p-3 text-left text-xs sm:text-sm space-y-1 max-w-sm mx-auto border border-black/10">
            <p className="font-black">{perfil.nome}</p>
            <p className="font-semibold text-slate-700">Área: {perfil.area}</p>
            <p className="font-semibold text-slate-700">WhatsApp: {perfil.whatsapp}</p>
            <p className="font-semibold text-slate-700">E-mail: {perfil.email}</p>
            <p className="font-semibold text-slate-700">
              Status:{' '}
              <span className={recusado ? 'text-red-700 font-black' : 'text-amber-700 font-black'}>
                {recusado ? 'Recusado' : 'Pendente'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {!recusado && (
              <button
                type="button"
                onClick={() => void consultarMeuPerfil(token)}
                disabled={carregandoPerfil}
                className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${carregandoPerfil ? 'animate-spin' : ''}`} />
                <span>Atualizar status</span>
              </button>
            )}
            <button
              type="button"
              onClick={sairDaConta}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Estado logado: APROVADO pelo ADM
  if (perfil && aprovadoELiberado) {
    const abas: Array<{ id: AbaPainelAprovado; rotulo: string; icone: React.ReactNode }> = [
      { id: 'perfil', rotulo: 'Meu Perfil', icone: <User className="w-4 h-4" /> },
      { id: 'postar', rotulo: 'Postar sobre meu trabalho', icone: <Send className="w-4 h-4" /> },
      { id: 'video', rotulo: 'Meu Vídeo', icone: <Film className="w-4 h-4" /> },
      { id: 'editar', rotulo: 'Editar foto e descrição', icone: <Pencil className="w-4 h-4" /> },
    ];

    return (
      <div className="space-y-4">
        <div className="bg-emerald-50 border-2 border-emerald-600 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {perfil.foto ? (
              <img
                src={perfil.foto}
                alt={perfil.nome}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-600 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-purple-700 text-white font-black text-xl flex items-center justify-center shrink-0">
                {perfil.nome.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[11px] font-black uppercase">
                  Aprovado
                </span>
                <span className="text-xs font-bold text-emerald-900">{perfil.area}</span>
              </div>
              <p className="text-base sm:text-lg font-black text-slate-950 truncate">{perfil.nome}</p>
              <p className="text-xs font-semibold text-emerald-800">
                Painel do Especialista ativo no portal.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={sairDaConta}
            className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {abas.map((aba) => {
            const ativo = abaPainel === aba.id;
            return (
              <button
                key={aba.id}
                type="button"
                onClick={() => {
                  setAbaPainel(aba.id);
                  setMsgPost('');
                  setErroPost('');
                  setMsgEdicao('');
                  setErroEdicao('');
                  setErroVideo('');
                }}
                className={`min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                  ativo
                    ? 'bg-purple-700 border-purple-800 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-purple-50'
                }`}
              >
                {aba.icone}
                <span>{aba.rotulo}</span>
              </button>
            );
          })}
        </div>

        {abaPainel === 'perfil' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="text-base sm:text-lg font-black text-slate-950">Meu Perfil</h3>
            </div>
            <div className="space-y-1.5 text-sm text-slate-800">
              <p>
                <span className="font-bold">Nome:</span> {perfil.nome}
              </p>
              <p>
                <span className="font-bold">Área:</span> {perfil.area}
              </p>
              <p>
                <span className="font-bold">WhatsApp:</span> {perfil.whatsapp}
              </p>
              <p>
                <span className="font-bold">E-mail de login:</span> {perfil.email}
              </p>
              <p className="pt-1 leading-relaxed">
                <span className="font-bold">Descrição:</span> {perfil.descricao}
              </p>
              {perfil.fotosTrabalhos && perfil.fotosTrabalhos.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="font-bold">Fotos dos trabalhos:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {perfil.fotosTrabalhos.map((url, idx) => (
                      <img
                        key={`meu-trab-${idx}`}
                        src={url}
                        alt={`Trabalho ${idx + 1}`}
                        className="w-full h-24 rounded-xl object-cover border border-slate-200"
                      />
                    ))}
                  </div>
                </div>
              )}
              {perfil.videoApresentacaoUrl ? (
                <div className="pt-2 space-y-1.5">
                  <p className="font-bold">Vídeo de apresentação:</p>
                  <video
                    src={perfil.videoApresentacaoUrl}
                    controls
                    preload="metadata"
                    className="w-full max-h-60 rounded-xl bg-black border border-slate-200"
                  />
                </div>
              ) : perfil.querVideoIa ? (
                <p className="pt-1 text-xs font-bold text-purple-800">
                  Você marcou para a IA criar seu vídeo de apresentação (acesse a aba &quot;Meu Vídeo&quot;).
                </p>
              ) : null}
            </div>
          </div>
        )}

        {abaPainel === 'postar' && (
          <form
            onSubmit={publicarConteudo}
            className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
          >
            <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-700" />
              <span>Postar sobre meu trabalho</span>
            </h3>

            {msgPost && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-sm font-bold">
                {msgPost}
              </div>
            )}
            {erroPost && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erroPost}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Título *</label>
              <input
                type="text"
                value={tituloPost}
                onChange={(e) => setTituloPost(e.target.value)}
                placeholder="Ex.: Dicas de saúde / Trabalho realizado"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Texto *</label>
              <textarea
                value={textoPost}
                onChange={(e) => setTextoPost(e.target.value)}
                rows={3}
                placeholder="Conte sobre seu trabalho ou compartilhe uma dica para Indaiatuba..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-950"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="min-h-[42px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>{fotoPost ? 'Trocar foto' : 'Adicionar foto (opcional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void selecionarFoto(e, 'post')}
                />
              </label>
              {fotoPost && (
                <img
                  src={fotoPost}
                  alt="Prévia"
                  className="w-12 h-12 rounded-lg object-cover border border-slate-300"
                />
              )}
            </div>
            <button
              type="submit"
              disabled={publicando}
              className="w-full min-h-[48px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm sm:text-base font-black cursor-pointer"
            >
              {publicando ? 'Publicando...' : 'Publicar no Portal'}
            </button>
          </form>
        )}

        {abaPainel === 'video' && (
          <div className="bg-white border border-purple-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
              <Film className="w-5 h-5 text-purple-700" />
              <span>Meu Vídeo</span>
            </h3>

            {erroVideo && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erroVideo}
              </div>
            )}

            {perfil.videoIaCriado ? (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 space-y-2">
                <p className="text-sm font-black text-purple-950">
                  {perfil.videoIaTitulo || 'Roteiro de vídeo de apresentação criado'}
                </p>
                <div className="space-y-1.5 text-sm text-slate-800">
                  {(perfil.videoIaRoteiro || []).map((linha, i) => (
                    <p key={i} className="leading-relaxed">
                      {linha}
                    </p>
                  ))}
                </div>
                <p className="text-xs font-semibold text-purple-800">
                  Crédito de 1 vídeo de apresentação do Plano Especialista utilizado.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-slate-700">
                  Seu Plano Especialista inclui 1 vídeo de apresentação feito por IA com base no seu perfil.
                </p>
                <button
                  type="button"
                  onClick={() => void criarVideoApresentacao()}
                  disabled={gerandoVideo}
                  className="min-h-[46px] px-5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm font-black cursor-pointer inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{gerandoVideo ? 'Gerando...' : 'Criar vídeo de apresentação'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {abaPainel === 'editar' && (
          <form
            onSubmit={salvarEdicaoPerfil}
            className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4"
          >
            <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
              <Pencil className="w-5 h-5 text-purple-700" />
              <span>Editar foto e descrição</span>
            </h3>

            {msgEdicao && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-sm font-bold">
                {msgEdicao}
              </div>
            )}
            {erroEdicao && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
                {erroEdicao}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Foto de perfil
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                  <Camera className="w-4 h-4" />
                  <span>{editFoto ? 'Trocar foto de perfil' : 'Escolher foto de perfil'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void selecionarFoto(e, 'editar')}
                  />
                </label>
                {editFoto && (
                  <img
                    src={editFoto}
                    alt="Foto de perfil"
                    className="w-14 h-14 rounded-full object-cover border-2 border-purple-400"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Fotos dos trabalhos (até 6 fotos)
              </label>
              <label className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Adicionar fotos dos trabalhos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void selecionarFotosTrabalhos(e, 'editar')}
                />
              </label>
              {editFotosTrabalhos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {editFotosTrabalhos.map((url, idx) => (
                    <div key={`edit-trab-${idx}`} className="relative">
                      <img
                        src={url}
                        alt={`Trabalho ${idx + 1}`}
                        className="w-full h-24 rounded-xl object-cover border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditFotosTrabalhos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remover foto"
                        className="absolute top-1 right-1 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-800">
                Vídeo de apresentação
              </label>
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-50 border border-purple-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editQuerVideoIa}
                  onChange={(e) => {
                    setEditQuerVideoIa(e.target.checked);
                    if (e.target.checked) setEditVideoApresentacaoUrl('');
                  }}
                  className="mt-0.5 w-4 h-4 accent-purple-700"
                />
                <span className="text-sm font-bold text-purple-950">
                  Quero que a IA crie meu vídeo depois da aprovação
                </span>
              </label>
              {!editQuerVideoIa && (
                <div className="space-y-2">
                  <label className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                    <Film className="w-4 h-4" />
                    <span>
                      {lendoVideo
                        ? 'Carregando vídeo...'
                        : editVideoApresentacaoUrl
                          ? 'Trocar vídeo do celular'
                          : 'Enviar vídeo do celular (até 60s)'}
                    </span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={lendoVideo}
                      onChange={(e) => void selecionarVideoApresentacao(e, 'editar')}
                    />
                  </label>
                  {editVideoApresentacaoUrl && (
                    <div className="space-y-1.5">
                      <video
                        src={editVideoApresentacaoUrl}
                        controls
                        preload="metadata"
                        className="w-full max-h-52 rounded-xl bg-black border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setEditVideoApresentacaoUrl('')}
                        className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
                      >
                        Remover vídeo
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Descrição do trabalho *
              </label>
              <textarea
                value={editDescricao}
                onChange={(e) => setEditDescricao(e.target.value)}
                rows={4}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={salvandoEdicao}
              className="w-full min-h-[48px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm sm:text-base font-black cursor-pointer"
            >
              {salvandoEdicao ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>
        )}
      </div>
    );
  }

  // Tela de Login do Especialista
  if (modoTela === 'login') {
    return (
      <div className="space-y-4">
        <form
          onSubmit={fazerLogin}
          className="bg-white border border-purple-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-700" />
            <h2 className="text-xl font-black text-slate-950">Entrar como Especialista</h2>
          </div>

          {erroLogin && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
              {erroLogin}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              E-mail ou WhatsApp
            </label>
            <input
              type="text"
              value={loginIdentificador}
              onChange={(e) => setLoginIdentificador(e.target.value)}
              placeholder="seuemail@exemplo.com ou (19) 99999-9999"
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha</label>
            <div className="relative">
              <input
                type={mostrarLoginSenha ? 'text' : 'password'}
                value={loginSenha}
                onChange={(e) => setLoginSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full min-h-[48px] pl-3.5 pr-12 rounded-xl border border-slate-300 text-base text-slate-950"
              />
              <button
                type="button"
                onClick={() => setMostrarLoginSenha((v) => !v)}
                aria-label={mostrarLoginSenha ? 'Esconder senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {mostrarLoginSenha ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={entrando}
            className="w-full min-h-[52px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-base font-black cursor-pointer shadow-sm"
          >
            {entrando ? 'Entrando...' : 'Entrar'}
          </button>

          <div className="text-center space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setMostrarEsqueciSenha((v) => !v)}
              className="text-sm font-bold text-purple-700 hover:text-purple-900 underline cursor-pointer"
            >
              Esqueci minha senha
            </button>

            {mostrarEsqueciSenha && (
              <p className="text-xs sm:text-sm text-slate-700 bg-purple-50 border border-purple-200 rounded-xl p-3">
                Para redefinir sua senha, fale com o suporte do INDAIÁ NEWS no WhatsApp informando seu e-mail cadastrado.
              </p>
            )}

            <div>
              <button
                type="button"
                onClick={() => {
                  setModoTela('cadastro');
                  setErroLogin('');
                  setMostrarEsqueciSenha(false);
                }}
                className="text-sm font-semibold text-slate-600 hover:text-slate-950 underline cursor-pointer"
              >
                Ainda não tem cadastro? Quero ser Especialista
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Tela inicial: CARD LIMPO DO PLANO ESPECIALISTA (sem botão misturado dentro) + FORMULÁRIO ABAIXO
  return (
    <div className="space-y-4">
      <div className="bg-purple-700 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4 border-2 border-purple-800">
        <div className="space-y-1">
          <p className="text-xs font-black uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>PLANO ESPECIALISTA</span>
          </p>
          <p className="text-2xl sm:text-3xl font-black leading-tight">
            6x de R$ 29,90 no cartão
          </p>
          <p className="text-sm sm:text-base font-bold text-purple-100">
            ou R$ 179,40 no Pix
          </p>
        </div>
        <ul className="space-y-2 text-sm sm:text-base font-semibold text-white">
          <li className="flex items-start gap-2">
            <span>-</span>
            <span>Perfil profissional com foto</span>
          </li>
          <li className="flex items-start gap-2">
            <span>-</span>
            <span>Postar sobre seus trabalhos</span>
          </li>
          <li className="flex items-start gap-2">
            <span>-</span>
            <span>1 vídeo de apresentação feito por IA</span>
          </li>
          <li className="flex items-start gap-2">
            <span>-</span>
            <span>Botão direto para seu WhatsApp</span>
          </li>
          <li className="flex items-start gap-2">
            <span>-</span>
            <span>Aparecer na busca por área</span>
          </li>
        </ul>
      </div>

      <form
        onSubmit={enviarCadastro}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-lg font-black text-slate-950">Cadastro de Especialista</h2>

        {erro && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
            {erro}
          </div>
        )}

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Nome *</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome completo"
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Área *</label>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value as AreaEspecialista)}
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950 bg-white"
          >
            {AREAS_ESPECIALISTA.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">WhatsApp *</label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(19) 99999-9999"
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">E-mail *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Foto de perfil</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>{foto ? 'Trocar foto de perfil' : 'Escolher foto de perfil'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void selecionarFoto(e, 'perfil')}
              />
            </label>
            {foto && (
              <img
                src={foto}
                alt="Prévia da foto de perfil"
                className="w-14 h-14 rounded-full object-cover border-2 border-purple-400"
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">
            Fotos dos trabalhos (opcional — até 6 fotos)
          </label>
          <label className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
            <Camera className="w-4 h-4" />
            <span>Adicionar fotos dos trabalhos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void selecionarFotosTrabalhos(e, 'cadastro')}
            />
          </label>
          {fotosTrabalhos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-2">
              {fotosTrabalhos.map((url, idx) => (
                <div key={`cad-trab-${idx}`} className="relative">
                  <img
                    src={url}
                    alt={`Trabalho ${idx + 1}`}
                    className="w-full h-24 rounded-xl object-cover border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFotosTrabalhos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remover foto"
                    className="absolute top-1 right-1 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-800">
            Vídeo de apresentação (opcional)
          </label>
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-50 border border-purple-200 cursor-pointer">
            <input
              type="checkbox"
              checked={querVideoIa}
              onChange={(e) => {
                setQuerVideoIa(e.target.checked);
                if (e.target.checked) setVideoApresentacaoUrl('');
              }}
              className="mt-0.5 w-4 h-4 accent-purple-700"
            />
            <span className="text-sm font-bold text-purple-950">
              Quero que a IA crie meu vídeo depois da aprovação
            </span>
          </label>
          {!querVideoIa && (
            <div className="space-y-2">
              <label className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                <Film className="w-4 h-4" />
                <span>
                  {lendoVideo
                    ? 'Carregando vídeo...'
                    : videoApresentacaoUrl
                      ? 'Trocar vídeo do celular'
                      : 'Enviar vídeo do celular (até 60s)'}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  disabled={lendoVideo}
                  onChange={(e) => void selecionarVideoApresentacao(e, 'cadastro')}
                />
              </label>
              {videoApresentacaoUrl && (
                <div className="space-y-1.5">
                  <video
                    src={videoApresentacaoUrl}
                    controls
                    preload="metadata"
                    className="w-full max-h-52 rounded-xl bg-black border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => setVideoApresentacaoUrl('')}
                    className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
                  >
                    Remover vídeo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">
            Descrição do trabalho *
          </label>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={4}
            placeholder="Conte sua experiência, especialidade e como você atende em Indaiatuba..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base text-slate-950"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha *</label>
            <div className="relative">
              <input
                type={mostrarSenha ? 'text' : 'password'}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full min-h-[48px] pl-3.5 pr-12 rounded-xl border border-slate-300 text-base text-slate-950"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? 'Esconder senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {mostrarSenha ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Confirmar senha *
            </label>
            <div className="relative">
              <input
                type={mostrarConfirmarSenha ? 'text' : 'password'}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Repita sua senha"
                className={`w-full min-h-[48px] pl-3.5 pr-12 rounded-xl border text-base text-slate-950 ${
                  senhasDivergem ? 'border-red-500 bg-red-50' : 'border-slate-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmarSenha((v) => !v)}
                aria-label={mostrarConfirmarSenha ? 'Esconder senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {mostrarConfirmarSenha ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {senhasDivergem && (
          <p className="text-sm font-bold text-red-700">
            As senhas estão diferentes. Digite a mesma senha nos dois campos.
          </p>
        )}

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
          disabled={enviando || senhasDivergem}
          className="w-full min-h-[52px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-base font-black cursor-pointer shadow-sm"
        >
          {enviando ? 'Enviando cadastro...' : 'Enviar cadastro de Especialista'}
        </button>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              setModoTela('login');
              setErro('');
              setErroLogin('');
            }}
            className="text-sm font-bold text-purple-700 hover:text-purple-900 underline cursor-pointer"
          >
            Já tem cadastro? Faça login
          </button>
        </div>
      </form>
    </div>
  );
};
