import React, { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Film,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  AREAS_ESPECIALISTA,
  type AreaEspecialista,
  type EspecialistaPerfil,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';

const CHAVE_TOKEN_ESPECIALISTA = 'portal_especialista_token_v1';

interface SecaoEspecialistaCadastroProps {
  onPortalAtualizado?: () => void;
}

export const SecaoEspecialistaCadastro: React.FC<SecaoEspecialistaCadastroProps> = ({
  onPortalAtualizado,
}) => {
  const [token, setToken] = useState<string>(() => {
    try {
      return window.localStorage.getItem(CHAVE_TOKEN_ESPECIALISTA) || '';
    } catch {
      return '';
    }
  });
  const [perfil, setPerfil] = useState<EspecialistaPerfil | null>(null);
  const [carregandoPerfil, setCarregandoPerfil] = useState(false);

  const [nome, setNome] = useState('');
  const [area, setArea] = useState<AreaEspecialista>('Saúde');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [foto, setFoto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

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

  const selecionarFoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    destino: 'perfil' | 'post'
  ) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      if (destino === 'perfil') {
        setFoto(url);
        setErro('');
      } else {
        setFotoPost(url);
        setErroPost('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível ler a imagem.';
      if (destino === 'perfil') setErro(msg);
      else setErroPost(msg);
    }
  };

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

    setEnviando(true);
    try {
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
          descricao: descricao.trim(),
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
      try {
        window.localStorage.setItem(CHAVE_TOKEN_ESPECIALISTA, payload.tokenEspecialista);
      } catch {
        // ignore
      }
      setNome('');
      setWhatsapp('');
      setEmail('');
      setFoto('');
      setDescricao('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar cadastro.');
    } finally {
      setEnviando(false);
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

  const limparCadastroLocal = () => {
    setPerfil(null);
    setToken('');
    try {
      window.localStorage.removeItem(CHAVE_TOKEN_ESPECIALISTA);
    } catch {
      // ignore
    }
  };

  const aprovadoELiberado =
    perfil?.statusAprovacao === 'aprovado' && perfil?.pagamentoConfirmado === true;

  // Estado PENDENTE ou RECUSADO: bloqueia postar e vídeo; mostra mensagem clara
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

          <h2 className="text-xl font-black">
            {recusado
              ? 'Cadastro recusado pelo ADM.'
              : 'Cadastro recebido. Aguardando confirmação do pagamento.'}
          </h2>

          <p className="text-sm font-semibold max-w-md mx-auto">
            {recusado
              ? 'Entre em contato com a equipe do INDAIÁ NEWS ou realize um novo cadastro.'
              : 'Assim que o ADM confirmar seu pagamento do Plano Especialista, seu perfil aparecerá na busca por área e a criação de postagens e vídeo será liberada.'}
          </p>

          <div className="bg-white/80 rounded-xl p-3 text-left text-xs sm:text-sm space-y-1 max-w-sm mx-auto border border-black/10">
            <p className="font-black">{perfil.nome}</p>
            <p className="font-semibold text-slate-700">Área: {perfil.area}</p>
            <p className="font-semibold text-slate-700">WhatsApp: {perfil.whatsapp}</p>
            <p className="font-semibold text-slate-700">
              Status:{' '}
              <span className={recusado ? 'text-red-700 font-black' : 'text-amber-700 font-black'}>
                {recusado ? 'Recusado' : 'Pendente'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => void consultarMeuPerfil(token)}
              disabled={carregandoPerfil}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${carregandoPerfil ? 'animate-spin' : ''}`} />
              <span>Atualizar status</span>
            </button>
            {recusado && (
              <button
                type="button"
                onClick={limparCadastroLocal}
                className="min-h-[44px] px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-black cursor-pointer"
              >
                Fazer novo cadastro
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Estado APROVADO: libera postagens sobre trabalhos e 1 vídeo de apresentação por IA
  if (perfil && aprovadoELiberado) {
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
                Seu perfil está ativo e visível na busca por área.
              </p>
            </div>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0" />
        </div>

        {/* Postar sobre seus trabalhos */}
        <form
          onSubmit={publicarConteudo}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
            <Send className="w-5 h-5 text-purple-700" />
            <span>Postar sobre meus trabalhos</span>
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

        {/* 1 vídeo de apresentação feito por IA */}
        <div className="bg-white border border-purple-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
            <Film className="w-5 h-5 text-purple-700" />
            <span>1 vídeo de apresentação feito por IA</span>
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
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Foto</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>{foto ? 'Trocar foto' : 'Escolher foto'}</span>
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
                alt="Prévia da foto"
                className="w-14 h-14 rounded-full object-cover border-2 border-purple-400"
              />
            )}
          </div>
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

        <button
          type="submit"
          disabled={enviando}
          className="w-full min-h-[52px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-base font-black cursor-pointer shadow-sm"
        >
          {enviando ? 'Enviando cadastro...' : 'Enviar cadastro de Especialista'}
        </button>
      </form>
    </div>
  );
};
