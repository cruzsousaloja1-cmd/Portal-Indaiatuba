import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  ShoppingBag,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ehFotoEmpresaValida } from './EmpresaFotoOuIniciais';
import { MeusAnunciosCarrosselLista } from './ModalAnuncioCarrossel';
import { FeedPostCard } from './SecaoFeedCidade';
import type { AlvoDenunciaSocial } from './ModalDenunciaSocial';
import {
  formatarWhatsappLink,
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
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number }>;
  onCompartilharPublicacao: (pub: Publicacao) => Promise<{ pontosCreditados?: number }>;
  onRegistrarVisualizacao: (publicacaoId: string) => void;
  onAbrirDenuncia: (alvo: AlvoDenunciaSocial) => void;
  onExcluirMinhaPublicacao?: (publicacaoId: string) => Promise<void>;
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
  onCompartilharPublicacao,
  onRegistrarVisualizacao,
  onAbrirDenuncia,
  onExcluirMinhaPublicacao,
}) => {
  const [perfil, setPerfil] = useState<PerfilSocialPublico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [alterandoSeguir, setAlterandoSeguir] = useState(false);
  const [avisoSeguir, setAvisoSeguir] = useState('');
  const [codigoCopiado, setCodigoCopiado] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);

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
  }, [identificador, tokenUsuario]);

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

  const ehMeuPerfil = Boolean(contaAtiva?.id && perfil?.id === contaAtiva.id);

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
          {/* Card grande do perfil com foto preenchendo todo o espaço */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="w-full aspect-[16/10] max-h-72 bg-[#0B3D24] overflow-hidden flex items-center justify-center">
              {ehFotoEmpresaValida(perfil.foto) && !erroFoto ? (
                <img
                  src={perfil.foto}
                  alt={perfil.nome}
                  onError={() => setErroFoto(true)}
                  className="w-full h-full object-cover object-center block"
                />
              ) : (
                <div className="text-center text-white space-y-1">
                  <span className="text-5xl font-black tracking-tight block">
                    {iniciaisPerfil(perfil.nome)}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                    Indaiatuba · {perfil.tipo}
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
                    {perfil.nome}
                  </h1>
                  <p className="text-sm font-semibold text-slate-600 flex flex-wrap items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{perfil.bairro || perfil.cidade || 'Indaiatuba'}</span>
                    {perfil.categoria ? <span>· {perfil.categoria}</span> : null}
                  </p>
                  {perfil.codigoIndicacao && (
                    <button
                      type="button"
                      onClick={() => void copiarCodigoInd()}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900 cursor-pointer"
                    >
                      <span>Código: {perfil.codigoIndicacao}</span>
                      {codigoCopiado ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-emerald-700" />
                      )}
                    </button>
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
                    {perfil.publicacoes.length}
                  </p>
                  <p className="text-xs font-bold text-slate-600">Publicações</p>
                </div>
              </div>

              {ehMeuPerfil && onAbrirAnunciarCarrossel && (
                <button
                  type="button"
                  onClick={onAbrirAnunciarCarrossel}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Anunciar produto no carrossel</span>
                </button>
              )}

              {perfil.whatsapp && perfil.tipo === 'Comercio' && (
                <a
                  href={formatarWhatsappLink(
                    perfil.whatsapp,
                    `Olá ${perfil.nome}, vi seu perfil no INDAIÁ NEWS!`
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

          {/* Produtos ativos no carrossel deste morador */}
          {perfil.produtosVender.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-black text-slate-950 px-1">
                Produtos no carrossel do topo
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

          {/* Publicações da pessoa */}
          <section className="space-y-3">
            <h2 className="text-base font-black text-slate-950 px-1">
              Publicações de {perfil.nome}
            </h2>
            {perfil.publicacoes.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-600">
                Nenhuma publicação postada ainda.
              </div>
            ) : (
              perfil.publicacoes.map((pub) => (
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
                  onCompartilharPublicacao={onCompartilharPublicacao}
                  onRegistrarVisualizacao={onRegistrarVisualizacao}
                  onAbrirDenuncia={onAbrirDenuncia}
                  onExcluirMinhaPublicacao={onExcluirMinhaPublicacao}
                />
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
};
