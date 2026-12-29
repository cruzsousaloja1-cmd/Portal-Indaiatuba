import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  Coins,
  Copy,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Share2,
  ShoppingBag,
  Store,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AjustadorFotoModal, lerArquivoImagemDataUrl } from './AjustadorFotoModal';
import { ehFotoEmpresaValida } from './EmpresaFotoOuIniciais';
import { MeusAnunciosCarrosselLista } from './ModalAnuncioCarrossel';
import { FeedPostCard } from './SecaoFeedCidade';
import type { AlvoDenunciaSocial } from './ModalDenunciaSocial';
import {
  ehPublicacaoSistemaOuLixoCliente,
  formatarMoedaBRL,
  formatarWhatsappLink,
  montarLinkIndicacaoPublico,
  montarMensagemIndicacao,
  type AnuncioProdutoMorador,
  type ContaUsuarioSaldo,
  type MonetizadorPerfil,
  type PerfilSocialPublico,
  type Publicacao,
} from '../types';

interface SecaoPerfilPessoaProps {
  identificador: string;
  usuarioLogado: boolean;
  tokenUsuario?: string;
  tokenAdm?: string;
  contaAtiva: MonetizadorPerfil | ContaUsuarioSaldo | null;
  curtidasUsuarioIds: string[];
  onVoltar: () => void;
  onIrCadastroMonetizador: () => void;
  onAbrirAnunciarCarrossel?: () => void;
  onContinuarPagamentoAnuncio?: (prod: AnuncioProdutoMorador) => void;
  onRenovarAnuncio?: (prod: AnuncioProdutoMorador) => void;
  onPortalAtualizado?: () => void;
  refreshMeusAnunciosNonce?: number;
  onAbrirPerfilPessoa: (identificador: string) => void;
  onAlternarCurtida: (publicacaoId: string) => void;
  onEnviarComentario: (
    publicacaoId: string,
    texto: string
  ) => Promise<{
    ganhouMissaoHoje?: boolean;
    pontosMissao?: number;
    pontosComentarioPost?: number;
  }>;
  onEditarComentario?: (
    publicacaoId: string,
    comentarioId: string,
    texto: string
  ) => Promise<void>;
  onExcluirComentario?: (publicacaoId: string, comentarioId: string) => Promise<void>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
  ehAdm?: boolean;
  onEditarMinhaPublicacao?: (
    pub: Publicacao,
    editado: {
      titulo: string;
      texto: string;
      midiaTipo: 'foto' | 'video' | 'nenhum';
      midiaUrl: string;
      videoUrl?: string;
    }
  ) => Promise<void>;
  onExcluirAdmPublicacao?: (publicacaoId: string) => Promise<void>;
  onAtualizarFotoPerfil?: (novaFotoDataUrl: string) => Promise<void>;
  temComercioOuroOuRubi?: boolean;
  onEditarPerfil?: () => void;
  onAbrirMinhaEmpresa?: () => void;
  onAbrirMeuSaldo?: () => void;
  onSairConta?: () => void;
}

function ehUrlLogoPortal(url?: string): boolean {
  const u = String(url || '').toLowerCase();
  if (!u) return false;
  return (
    u.includes('logo-indaia') ||
    u.includes('og-inda-news') ||
    u.includes('/icon.svg') ||
    u.includes('pwa-192x192') ||
    u.includes('pwa-512x512')
  );
}

function iniciaisPerfil(nome: string): string {
  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length === 0) return 'IN';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export const SecaoPerfilPessoa: React.FC<SecaoPerfilPessoaProps> = ({
  identificador,
  usuarioLogado,
  tokenUsuario,
  tokenAdm,
  contaAtiva,
  curtidasUsuarioIds,
  onVoltar,
  onIrCadastroMonetizador,
  onAbrirAnunciarCarrossel,
  onContinuarPagamentoAnuncio,
  onRenovarAnuncio,
  onPortalAtualizado,
  refreshMeusAnunciosNonce = 0,
  onAbrirPerfilPessoa,
  onAlternarCurtida,
  onEnviarComentario,
  onEditarComentario,
  onExcluirComentario,
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onExcluirMinhaPublicacao,
  ehAdm = false,
  onEditarMinhaPublicacao,
  onExcluirAdmPublicacao,
  onAtualizarFotoPerfil,
  temComercioOuroOuRubi = false,
  onEditarPerfil,
  onAbrirMinhaEmpresa,
  onAbrirMeuSaldo,
  onSairConta,
}) => {
  const [perfil, setPerfil] = useState<PerfilSocialPublico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [alterandoSeguir, setAlterandoSeguir] = useState(false);
  const [avisoSeguir, setAvisoSeguir] = useState('');
  const [codigoCopiado, setCodigoCopiado] = useState(false);
  const [linkCompartilhado, setLinkCompartilhado] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);
  const [fotoParaAjustar, setFotoParaAjustar] = useState<string | null>(null);
  const [salvandoFoto, setSalvandoFoto] = useState(false);
  const [erroUploadFoto, setErroUploadFoto] = useState('');
  const inputFotoRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      setCarregando(true);
      setErro('');
      setErroFoto(false);
      setAvisoSeguir('');
      try {
        const headers: Record<string, string> = {};
        if (tokenUsuario) {
          headers.Authorization = `Bearer ${tokenUsuario}`;
          headers['X-Requested-With'] = 'XMLHttpRequest';
        } else if (tokenAdm) {
          headers.Authorization = `Bearer ${tokenAdm}`;
          headers['X-Requested-With'] = 'XMLHttpRequest';
        }
        if (tokenAdm) {
          headers['X-Adm-Token'] = tokenAdm;
        }
        const resp = await fetch(`/api/perfil-social/${encodeURIComponent(identificador)}`, {
          credentials: 'include',
          headers,
        });
        const data = (await resp.json().catch(() => ({}))) as {
          perfil?: PerfilSocialPublico;
          erro?: string;
        };
        if (!resp.ok || !data.perfil) {
          throw new Error(data.erro || 'Perfil não encontrado.');
        }
        if (ativo) {
          setPerfil(data.perfil);
        }
      } catch (err) {
        if (ativo) {
          setErro(err instanceof Error ? err.message : 'Erro ao carregar perfil.');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    };
    void carregar();
    return () => {
      ativo = false;
    };
  }, [identificador, tokenUsuario, tokenAdm]);

  const toggleSeguir = async () => {
    if (!perfil) return;
    if (!usuarioLogado || !tokenUsuario) {
      setAvisoSeguir(
        'Para seguir pessoas em Indaiatuba, faça seu cadastro grátis de Monetizador.'
      );
      return;
    }
    setAlterandoSeguir(true);
    setAvisoSeguir('');
    try {
      const resp = await fetch(`/api/perfil-social/${encodeURIComponent(perfil.id)}/seguir`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        euSigo?: boolean;
        seguidoresCount?: number;
        seguindoCount?: number;
        erro?: string;
      };
      if (!resp.ok) {
        throw new Error(data.erro || 'Não foi possível seguir agora.');
      }
      setPerfil((prev) =>
        prev
          ? {
              ...prev,
              euSigo: Boolean(data.euSigo),
              seguidoresCount: Number(data.seguidoresCount ?? prev.seguidoresCount),
              seguindoCount: Number(data.seguindoCount ?? prev.seguindoCount),
            }
          : prev
      );
    } catch (err) {
      setAvisoSeguir(err instanceof Error ? err.message : 'Erro ao atualizar seguidor.');
    } finally {
      setAlterandoSeguir(false);
    }
  };

  const copiarCodigoInd = async () => {
    if (!perfil?.codigoIndicacao) return;
    try {
      await navigator.clipboard.writeText(perfil.codigoIndicacao);
      setCodigoCopiado(true);
      window.setTimeout(() => setCodigoCopiado(false), 2500);
    } catch {
      // ignora
    }
  };

  const compartilharCodigoInd = async (codigo: string) => {
    const link = montarLinkIndicacaoPublico(codigo);
    const mensagem = montarMensagemIndicacao(codigo);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'INDAIÁ VIEWS — Indaiatuba',
          text: mensagem,
          url: link,
        });
        setLinkCompartilhado(true);
        window.setTimeout(() => setLinkCompartilhado(false), 2500);
        return;
      }
    } catch {
      // segue para cópia
    }
    try {
      await navigator.clipboard.writeText(`${mensagem}\n${link}`);
      setLinkCompartilhado(true);
      window.setTimeout(() => setLinkCompartilhado(false), 2500);
    } catch {
      // ignora
    }
  };

  const ehMeuPerfil = Boolean(contaAtiva?.id && perfil?.id === contaAtiva.id);
  const podeVerPrivado = Boolean(ehMeuPerfil || (ehAdm && perfil?.ehDonoOuAdm));
  const dadosPrivados = podeVerPrivado ? perfil?.dadosPrivados : undefined;

  const bairroExibido =
    (ehMeuPerfil ? contaAtiva?.bairro || perfil?.bairro : perfil?.bairro) || 'Indaiatuba';

  const fotoBruta = (ehMeuPerfil ? contaAtiva?.foto || perfil?.foto : perfil?.foto) || '';
  const fotoExibida = ehUrlLogoPortal(fotoBruta) ? '' : fotoBruta;
  const temFotoReal = ehFotoEmpresaValida(fotoExibida) && !erroFoto;
  const nomeExibido = (ehMeuPerfil ? contaAtiva?.nome || perfil?.nome : perfil?.nome) || '';
  const codigoExibido = podeVerPrivado
    ? (ehMeuPerfil
        ? contaAtiva?.codigoIndicacao || dadosPrivados?.codigoIndicacao || perfil?.codigoIndicacao
        : dadosPrivados?.codigoIndicacao || perfil?.codigoIndicacao) || ''
    : '';

  const abrirSeletorFoto = () => {
    setErroUploadFoto('');
    inputFotoRef.current?.click();
  };

  const aoEscolherArquivoFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const dataUrl = await lerArquivoImagemDataUrl(arq);
      setFotoParaAjustar(dataUrl);
      setErroUploadFoto('');
    } catch (err) {
      setErroUploadFoto(err instanceof Error ? err.message : 'Erro ao abrir imagem.');
    }
  };

  const confirmarFotoAjustada = async (dataUrlRecortada: string) => {
    if (!onAtualizarFotoPerfil) {
      setFotoParaAjustar(null);
      onEditarPerfil?.();
      return;
    }
    setSalvandoFoto(true);
    setErroUploadFoto('');
    try {
      await onAtualizarFotoPerfil(dataUrlRecortada);
      setErroFoto(false);
      setPerfil((prev) => (prev ? { ...prev, foto: dataUrlRecortada } : prev));
      setFotoParaAjustar(null);
    } catch (err) {
      setErroUploadFoto(err instanceof Error ? err.message : 'Erro ao salvar foto.');
    } finally {
      setSalvandoFoto(false);
    }
  };

  const pontosUsuario = Math.max(
    0,
    Math.floor(
      Number(
        ehMeuPerfil
          ? contaAtiva?.pontosMes ?? dadosPrivados?.pontosMes ?? contaAtiva?.pontosHoje ?? 0
          : dadosPrivados?.pontosMes ?? dadosPrivados?.pontosHoje ?? 0
      )
    )
  );
  const saldoUsuario = Math.max(
    0,
    Number(
      ehMeuPerfil
        ? contaAtiva?.saldo ?? dadosPrivados?.saldo ?? contaAtiva?.saldoEstimadoMes ?? 0
        : dadosPrivados?.saldo ?? dadosPrivados?.saldoEstimadoMes ?? 0
    )
  );

  const publicacoesExibidas = useMemo(() => {
    const lista = (perfil?.publicacoes || []).filter((p) => {
      if (ehPublicacaoSistemaOuLixoCliente(p)) return false;
      const tipoFeed = String(p.tipoPostFeed || '');
      if (tipoFeed === 'servico' || tipoFeed === 'vender_produto') return false;
      const criadoMs = Date.parse(p.criadoEm || '');
      if (Number.isFinite(criadoMs) && Date.now() - criadoMs > 24 * 60 * 60 * 1000) return false;
      return true;
    });
    return lista.sort(
      (a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0)
    );
  }, [perfil?.publicacoes]);

  return (
    <div className="space-y-4 pb-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onVoltar}
          className="min-h-[42px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 text-sm font-black inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Feed</span>
        </button>
      </div>

      {carregando ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center gap-2">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
          <p className="text-sm font-bold text-slate-600">Carregando perfil...</p>
        </div>
      ) : erro || !perfil ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-base font-black text-slate-900">{erro || 'Perfil não encontrado.'}</p>
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B3D24] text-white text-sm font-black cursor-pointer"
          >
            Voltar
          </button>
        </div>
      ) : (
        <>
          {/* Card grande do perfil com foto da pessoa preenchendo todo o espaço, sem faixas pretas e sem logo */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <input
              ref={inputFotoRef}
              type="file"
              accept="image/*"
              onChange={(e) => void aoEscolherArquivoFoto(e)}
              className="sr-only"
            />
            <div className="relative w-full aspect-[16/10] bg-gradient-to-br from-emerald-50 via-slate-100 to-emerald-100 overflow-hidden flex items-center justify-center">
              {temFotoReal ? (
                <>
                  <img
                    src={fotoExibida}
                    alt={nomeExibido}
                    onError={() => setErroFoto(true)}
                    className="w-full h-full object-cover object-center block"
                  />
                  {ehMeuPerfil && (
                    <button
                      type="button"
                      disabled={salvandoFoto}
                      onClick={abrirSeletorFoto}
                      className="absolute bottom-3 right-3 min-h-[42px] px-3.5 rounded-xl bg-white/95 hover:bg-white text-slate-950 border border-slate-300 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-md cursor-pointer"
                    >
                      {salvandoFoto ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                      ) : (
                        <Camera className="w-4 h-4 text-emerald-700" />
                      )}
                      <span>Trocar foto</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="text-center px-4 space-y-3 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-[#0B3D24] text-[#FACC15] flex items-center justify-center text-3xl font-black tracking-tight shadow-sm">
                    {iniciaisPerfil(nomeExibido)}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-700">
                    Indaiatuba · {perfil.tipo}
                  </p>
                  {ehMeuPerfil && (
                    <button
                      type="button"
                      disabled={salvandoFoto}
                      onClick={abrirSeletorFoto}
                      className="min-h-[48px] px-5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                    >
                      {salvandoFoto ? (
                        <Loader2 className="w-5 h-5 animate-spin text-[#FACC15]" />
                      ) : (
                        <Camera className="w-5 h-5 text-[#FACC15]" />
                      )}
                      <span>Adicionar sua foto</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {erroUploadFoto && (
              <p className="mx-4 mt-3 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {erroUploadFoto}
              </p>
            )}

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
                    {nomeExibido}
                  </h1>
                  <p className="text-sm font-semibold text-slate-600 flex flex-wrap items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{bairroExibido}</span>
                    {perfil.categoria ? <span>· {perfil.categoria}</span> : null}
                  </p>
                  {podeVerPrivado && codigoExibido && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copiarCodigoInd()}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900 cursor-pointer"
                      >
                        <span>Código: {codigoExibido}</span>
                        {codigoCopiado ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-emerald-700" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void compartilharCodigoInd(codigoExibido)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B3D24] hover:bg-[#092F1C] text-white text-xs font-black cursor-pointer transition-colors"
                      >
                        {linkCompartilhado ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#FACC15]" />
                            <span>Compartilhado!</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-[#FACC15]" />
                            <span>Compartilhar</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {!ehMeuPerfil && (
                  <button
                    type="button"
                    disabled={alterandoSeguir}
                    onClick={() => void toggleSeguir()}
                    className={`min-h-[44px] px-5 rounded-xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors ${
                      perfil.euSigo
                        ? 'bg-emerald-50 border-2 border-emerald-700 text-emerald-900'
                        : 'bg-[#0B3D24] hover:bg-[#092F1C] text-white'
                    }`}
                  >
                    {perfil.euSigo ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Seguindo</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Seguir</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {avisoSeguir && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-bold text-amber-950">{avisoSeguir}</p>
                  {!usuarioLogado && (
                    <button
                      type="button"
                      onClick={onIrCadastroMonetizador}
                      className="min-h-[40px] px-4 rounded-xl bg-[#0B3D24] text-white text-xs font-black shrink-0 cursor-pointer"
                    >
                      Cadastrar grátis
                    </button>
                  )}
                </div>
              )}

              {/* Contadores Seguidores / Seguindo / Publicações */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-lg sm:text-xl font-black text-slate-950 tabular-nums">
                    {perfil.seguidoresCount}
                  </p>
                  <p className="text-xs font-bold text-slate-600 inline-flex items-center gap-1 justify-center">
                    <Users className="w-3.5 h-3.5" />
                    <span>Seguidores</span>
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-lg sm:text-xl font-black text-slate-950 tabular-nums">
                    {perfil.seguindoCount}
                  </p>
                  <p className="text-xs font-bold text-slate-600">Seguindo</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-lg sm:text-xl font-black text-slate-950 tabular-nums">
                    {publicacoesExibidas.length}
                  </p>
                  <p className="text-xs font-bold text-slate-600">Posts 24h</p>
                </div>
              </div>

              {/* Pontos e Saldo (somente dono logado e ADM) */}
              {podeVerPrivado && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-900 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 shrink-0" />
                      <span>Pontos</span>
                    </p>
                    <p className="text-xl font-black text-slate-950 tabular-nums mt-0.5">
                      {pontosUsuario} pts
                    </p>
                  </div>
                  {ehMeuPerfil ? (
                    <button
                      type="button"
                      onClick={() => onAbrirMeuSaldo?.()}
                      className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-left cursor-pointer hover:bg-emerald-100 transition-colors"
                    >
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900 flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 shrink-0" />
                        <span>Saldo</span>
                      </p>
                      <p className="text-xl font-black text-emerald-800 tabular-nums mt-0.5">
                        {formatarMoedaBRL(saldoUsuario)}
                      </p>
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-left">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900 flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 shrink-0" />
                        <span>Saldo</span>
                      </p>
                      <p className="text-xl font-black text-emerald-800 tabular-nums mt-0.5">
                        {formatarMoedaBRL(saldoUsuario)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Dados privados (WhatsApp, CPF, endereço completo): somente dono logado e ADM */}
              {podeVerPrivado &&
                (dadosPrivados?.whatsapp ||
                  dadosPrivados?.cpf ||
                  dadosPrivados?.endereco ||
                  dadosPrivados?.rua ||
                  dadosPrivados?.cep) && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs sm:text-sm text-slate-800">
                    <p className="text-[11px] font-black uppercase tracking-wide text-slate-600">
                      Dados privados (visível só para você e ADM)
                    </p>
                    {dadosPrivados?.whatsapp && (
                      <p>
                        <span className="font-bold">WhatsApp:</span> {dadosPrivados.whatsapp}
                      </p>
                    )}
                    {dadosPrivados?.cpf && (
                      <p>
                        <span className="font-bold">CPF:</span> {dadosPrivados.cpf}
                      </p>
                    )}
                    {(dadosPrivados?.endereco || dadosPrivados?.rua) && (
                      <p>
                        <span className="font-bold">Endereço:</span>{' '}
                        {dadosPrivados.endereco ||
                          `${dadosPrivados.rua || ''}${dadosPrivados.numero ? `, ${dadosPrivados.numero}` : ''}${dadosPrivados.bairro ? ` — ${dadosPrivados.bairro}` : ''}${dadosPrivados.cep ? ` · CEP ${dadosPrivados.cep}` : ''}`}
                      </p>
                    )}
                  </div>
                )}

              {/* Ações do próprio perfil */}
              {ehMeuPerfil && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {onEditarPerfil && (
                      <button
                        type="button"
                        onClick={onEditarPerfil}
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Pencil className="w-4 h-4 shrink-0" />
                        <span>Editar perfil</span>
                      </button>
                    )}

                    {temComercioOuroOuRubi && onAbrirMinhaEmpresa && (
                      <button
                        type="button"
                        onClick={onAbrirMinhaEmpresa}
                        className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Store className="w-4 h-4 shrink-0" />
                        <span>Minha empresa</span>
                      </button>
                    )}
                  </div>

                  {onAbrirAnunciarCarrossel && (
                    <button
                      type="button"
                      onClick={onAbrirAnunciarCarrossel}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>Anunciar produto no carrossel</span>
                    </button>
                  )}
                </div>
              )}

              {podeVerPrivado && (dadosPrivados?.whatsapp || perfil.whatsapp) && (
                <a
                  href={formatarWhatsappLink(
                    dadosPrivados?.whatsapp || perfil.whatsapp || '',
                    `Olá ${perfil.nome}, vi seu perfil no INDAIÁ VIEWS!`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chamar no WhatsApp</span>
                </a>
              )}
            </div>
          </section>

          {podeVerPrivado && (() => {
            const notificacoes: Array<{ id: string; texto: string }> =
              dadosPrivados?.notificacoes && dadosPrivados.notificacoes.length > 0
                ? dadosPrivados.notificacoes
                : [];
            if (notificacoes.length === 0) {
              for (const pub of publicacoesExibidas) {
                const qtdCom = pub.comentarios?.length || 0;
                const qtdCurt = pub.curtidas || 0;
                if (qtdCom > 0) {
                  const ultimo = pub.comentarios?.[pub.comentarios.length - 1];
                  notificacoes.push({
                    id: `com-${pub.id}`,
                    texto: `${ultimo?.autor || 'Morador'} comentou na publicação "${pub.titulo || pub.texto.slice(0, 32)}" (${qtdCom} ${qtdCom === 1 ? 'comentário' : 'comentários'}).`,
                  });
                }
                if (qtdCurt > 0) {
                  notificacoes.push({
                    id: `curt-${pub.id}`,
                    texto: `Publicação "${pub.titulo || pub.texto.slice(0, 32)}" recebeu ${qtdCurt} ${qtdCurt === 1 ? 'curtida' : 'curtidas'}.`,
                  });
                }
              }
            }
            const atividadesHoje =
              (ehMeuPerfil &&
                contaAtiva &&
                'missoesConcluidasHoje' in contaAtiva &&
                contaAtiva.missoesConcluidasHoje?.length
                ? contaAtiva.missoesConcluidasHoje
                : dadosPrivados?.atividades) || [];
            if (atividadesHoje.length > 0) {
              notificacoes.push({
                id: 'missoes-hoje',
                texto: `Atividades concluídas hoje: ${atividadesHoje.join(', ')}.`,
              });
            }
            const pagamentosPrivados = dadosPrivados?.pagamentos || [];
            const extratoPrivado = dadosPrivados?.extrato || [];
            return (
              <>
                <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
                  <h2 className="text-base font-black text-slate-950 inline-flex items-center gap-2">
                    <Bell className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Atividades e notificações</span>
                  </h2>
                  {notificacoes.length === 0 ? (
                    <p className="text-xs sm:text-sm font-semibold text-slate-600">
                      Nenhuma notificação nova por enquanto.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {notificacoes.slice(0, 6).map((item) => (
                        <li
                          key={item.id}
                          className="text-xs sm:text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5"
                        >
                          {item.texto}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {extratoPrivado.length > 0 && (
                  <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
                    <h2 className="text-base font-black text-slate-950">Extrato de pontos e saldo</h2>
                    <ul className="space-y-2">
                      {extratoPrivado.slice(0, 10).map((ex) => (
                        <li
                          key={ex.id}
                          className="text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <span className="font-medium truncate">{ex.descricao}</span>
                          <span className="font-black text-emerald-700 shrink-0 tabular-nums">
                            {typeof ex.pontos === 'number'
                              ? `${ex.pontos > 0 ? '+' : ''}${ex.pontos} pts`
                              : typeof ex.valor === 'number'
                                ? formatarMoedaBRL(ex.valor)
                                : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {pagamentosPrivados.length > 0 && (
                  <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
                    <h2 className="text-base font-black text-slate-950">Pagamentos</h2>
                    <ul className="space-y-2">
                      {pagamentosPrivados.slice(0, 10).map((pg) => (
                        <li
                          key={`${pg.origem}-${pg.id}`}
                          className="text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-bold truncate">{pg.descricao}</p>
                            <p className="text-[11px] font-semibold text-slate-500">{pg.status}</p>
                          </div>
                          <span className="font-black text-slate-950 shrink-0 tabular-nums">
                            {pg.valor}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            );
          })()}

          {ehMeuPerfil &&
            tokenUsuario &&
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

          {/* Anúncios no carrossel (somente dono logado e ADM) */}
          {podeVerPrivado && perfil.produtosVender.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-black text-slate-950 px-1">
                Anúncios no carrossel do topo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {perfil.produtosVender.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
                  >
                    <div className="w-full aspect-[4/3] bg-slate-900 overflow-hidden">
                      <img
                        src={prod.foto}
                        alt={prod.titulo}
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <p className="text-[11px] font-black uppercase tracking-wide text-sky-700">
                        Anúncio de morador · {prod.bairro}
                      </p>
                      <p className="text-sm font-black text-slate-950">{prod.titulo}</p>
                      <p className="text-base font-black text-emerald-700">{prod.preco}</p>
                      <a
                        href={formatarWhatsappLink(
                          prod.whatsapp,
                          `Olá ${perfil.nome}, tenho interesse no produto "${prod.titulo}" (${prod.preco}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[40px] rounded-xl bg-emerald-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Chamar no WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Publicações da pessoa (ativas nas últimas 24h) */}
          <section className="space-y-3">
            <h2 className="text-base font-black text-slate-950 px-1">
              {ehMeuPerfil ? 'Minhas publicações no Feed (24h)' : `Publicações de ${nomeExibido}`}
            </h2>
            {publicacoesExibidas.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-600">
                {ehMeuPerfil
                  ? 'Você ainda não tem publicações ativas nas últimas 24 horas.'
                  : 'Nenhuma publicação ativa nas últimas 24 horas.'}
              </div>
            ) : (
              publicacoesExibidas.map((pub) => (
                <FeedPostCard
                  key={pub.id}
                  pub={pub}
                  curtidaPorMim={curtidasUsuarioIds.includes(pub.id)}
                  usuarioLogado={usuarioLogado}
                  contaAtivaId={contaAtiva?.id}
                  codigoIndUsuario={contaAtiva?.codigoIndicacao}
                  onIrCadastroMonetizador={onIrCadastroMonetizador}
                  onAbrirPerfilPessoa={onAbrirPerfilPessoa}
                  onAlternarCurtida={onAlternarCurtida}
                  onEnviarComentario={onEnviarComentario}
                  onEditarComentario={onEditarComentario}
                  onExcluirComentario={onExcluirComentario}
                  onCompartilharPublicacao={onCompartilharPublicacao}
                  onRegistrarVisualizacao={onRegistrarVisualizacao}
                  onAbrirDenuncia={onAbrirDenuncia}
                  onExcluirMinhaPublicacao={onExcluirMinhaPublicacao}
                  ehAdm={ehAdm}
                  onEditarMinhaPublicacao={onEditarMinhaPublicacao}
                  onExcluirAdmPublicacao={onExcluirAdmPublicacao}
                />
              ))
            )}
          </section>

          {ehMeuPerfil && onSairConta && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onSairConta}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sair da conta</span>
              </button>
            </div>
          )}
        </>
      )}

      {fotoParaAjustar && (
        <AjustadorFotoModal
          imagemUrl={fotoParaAjustar}
          titulo="Ajustar foto do perfil"
          aspecto={16 / 10}
          larguraSaida={1080}
          onCancelar={() => setFotoParaAjustar(null)}
          onConfirmar={(recortada) => void confirmarFotoAjustada(recortada)}
        />
      )}
    </div>
  );
};
