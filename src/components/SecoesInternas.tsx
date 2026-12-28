import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  CreditCard,
  Crown,
  Gem,
  Handshake,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquareWarning,
  Pencil,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Store,
  Trash2,
  User,
  Video,
  Film,
  Volume2,
  VolumeX,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { SecaoOferecerServico } from './SecaoServicos';
import { SecaoPainelRepresentante } from './SecaoRepresentantes';
import { SecaoEspecialistaCadastro } from './SecaoEspecialistaCadastro';
import { EmpresaFotoOuIniciais } from './EmpresaFotoOuIniciais';
import {
  CATEGORIAS_COMERCIO,
  corrigirMarcaIndaiaNews,
  ehComercioPagoConfirmado,
  formatarMoedaBRL,
  formatarWhatsappLink,
  montarLinkIndicacaoPublico,
  normalizarCategoriaComercioSegmento,
  type AtualizacaoTempoRealIA,
  type CatalogoItem,
  type CategoriaComercio,
  type Comercio,
  type ContaUsuarioSaldo,
  type EventoTempoReal,
  type MeuPlanoStatus,
  type Publicacao,
  type VideoRubiGerado,
} from '../types';
import { lerImagemComprimida, lerVideoComoDataUrl } from '../utils/midiaHelper';
import { verificarXingamentoOuOfensaLocal } from '../utils/moderacaoTexto';
import { AvatarUsuario } from './AvatarUsuario';
import {
  CamposCodigosIndicacaoRep,
  limparCodigoIndicacaoOuRep,
  validarCodigosManualmenteAntesDeEnviar,
} from './CamposCodigosIndicacaoRep';
import { MinhasPublicacoes } from './MinhasPublicacoes';
import { CriadorVideoPortal } from './CriadorVideoPortal';
import { PainelArquivosRubi } from './PainelArquivosRubi';
import { PainelCuponsEAchadosComercio } from './PainelCuponsEAchadosComercio';
import { PlanoCriativoStudio } from './PlanoCriativoStudio';
import { PublicacaoCard } from './PublicacaoCard';
import { TextoComLinks } from './TextoComLinks';
import { desenharBannerComercioIA } from '../utils/bannerAnuncioHelper';
import type { FiltroGuiaComercial } from './MenuLateralPortal';

interface BarraVoltarProps {
  titulo: string;
  subtitulo?: string;
  onVoltar: () => void;
  acaoDireita?: React.ReactNode;
}

export const BarraVoltar: React.FC<BarraVoltarProps> = ({
  titulo,
  subtitulo,
  onVoltar,
  acaoDireita,
}) => (
  <div className="bg-white border-b border-slate-200 px-4 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-3 min-w-0">
      <button
        type="button"
        onClick={onVoltar}
        className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-950 text-base font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Voltar</span>
      </button>
      <div className="min-w-0">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 break-words">{titulo}</h2>
        {subtitulo && <p className="text-sm text-slate-700 break-words">{subtitulo}</p>}
      </div>
    </div>
    {acaoDireita}
  </div>
);

interface AcoesPublicacaoProps {
  curtidasIds: Set<string>;
  amadasIds: Set<string>;
  apoiadasIds: Set<string>;
  onCurtir: (id: string) => void;
  onAmei: (id: string) => void;
  onApoiar: (id: string) => void;
  onComentar: (
    id: string,
    texto: string
  ) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number } | void>;
  onVisualizar: (id: string) => void;
  codigoIndicacaoUsuario?: string;
  usuarioLogadoId?: string;
  usuarioLogadoNome?: string;
  usuarioLogadoFoto?: string;
  onSolicitarLogin?: () => void;
  onEditar?: (publicacao: Publicacao) => void;
  onExcluir?: (id: string) => Promise<void>;
}

export const SecaoVideos: React.FC<
  {
    videos: Publicacao[];
    onVoltar: () => void;
    onIrAnuncio: () => void;
  } & AcoesPublicacaoProps
> = ({
  videos,
  onVoltar,
  onIrAnuncio,
  curtidasIds,
  amadasIds,
  onCurtir,
  onAmei,
  onComentar,
  onVisualizar,
  codigoIndicacaoUsuario,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
  onEditar,
  onExcluir,
}) => (
  <div className="space-y-4 pb-24">
    <BarraVoltar
      titulo="Vídeos dos Comércios"
      subtitulo="Vídeos curtos das lojas, restaurantes e serviços de Indaiatuba"
      onVoltar={onVoltar}
      acaoDireita={
        <button
          type="button"
          onClick={onIrAnuncio}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm sm:text-base font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Video className="w-4 h-4" />
          <span>Publicar Vídeo</span>
        </button>
      }
    />

    <div className="max-w-3xl mx-auto space-y-4 sm:px-4">
      {videos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Nenhum vídeo curto publicado ainda.
          </p>
        </div>
      ) : (
        videos.map((pub) => (
          <PublicacaoCard
            key={pub.id}
            publicacao={pub}
            curtidaPorMim={curtidasIds.has(pub.id)}
            amadaPorMim={amadasIds.has(pub.id)}
            onCurtir={onCurtir}
            onAmei={onAmei}
            onComentar={onComentar}
            onVisualizar={onVisualizar}
            codigoIndicacaoUsuario={codigoIndicacaoUsuario}
            usuarioLogadoId={usuarioLogadoId}
            usuarioLogadoNome={usuarioLogadoNome}
            usuarioLogadoFoto={usuarioLogadoFoto}
            onSolicitarLogin={onSolicitarLogin}
            onEditar={onEditar}
            onExcluir={onExcluir}
          />
        ))
      )}
    </div>
  </div>
);

export const SecaoComercios: React.FC<{
  comercios: Comercio[];
  categoriaInicial?: string;
  filtroGuiaInicial?: FiltroGuiaComercial | null;
  onLimparFiltroGuia?: () => void;
  avisoSucesso?: string;
  onFecharAvisoSucesso?: () => void;
  onVoltar: () => void;
  onVerAnuncio: (comercio: Comercio) => void;
  onVerVideoRubi?: (comercio: Comercio) => void;
  onVerCatalogo?: (comercio: Comercio) => void;
  onIrCadastro: () => void;
  onIrPlanos?: () => void;
  comercioLogado?: ContaUsuarioSaldo | null;
  planoAtivo?: 'ouro' | 'rubi' | null;
}> = ({
  comercios,
  categoriaInicial = 'Todas',
  filtroGuiaInicial = null,
  onLimparFiltroGuia,
  avisoSucesso,
  onFecharAvisoSucesso,
  onVoltar,
  onVerAnuncio,
  onVerVideoRubi,
  onVerCatalogo,
  onIrCadastro,
  onIrPlanos,
  comercioLogado,
  planoAtivo,
}) => {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string>(categoriaInicial);

  const normTexto = (v?: string) =>
    String(v || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const comerciosPagos = useMemo(
    () =>
      comercios
        .filter((c) => ehComercioPagoConfirmado(c))
        .sort((a, b) => {
          const pesoA = a.planoDestaque === 'rubi' ? 0 : 1;
          const pesoB = b.planoDestaque === 'rubi' ? 0 : 1;
          if (pesoA !== pesoB) return pesoA - pesoB;
          return (a.nome || '').localeCompare(b.nome || '', 'pt-BR');
        }),
    [comercios]
  );

  const filtrados = useMemo(() => {
    const termo = normTexto(busca.trim());
    return comerciosPagos.filter((c) => {
      const catNorm = normalizarCategoriaComercioSegmento(c.categoria);
      const bateCat =
        categoria === 'Todas' || c.categoria === categoria || catNorm === categoria;
      const textoEmpresa = normTexto(
        `${c.nome} ${c.categoria} ${c.endereco} ${c.bairro} ${c.anuncioTitulo || ''} ${c.anuncioTexto || ''} ${c.descricao || ''} ${c.planoDestaque ? `plano ${c.planoDestaque}` : ''}`
      );
      const bateGuia =
        !filtroGuiaInicial ||
        filtroGuiaInicial.palavrasChave.some((kw) => textoEmpresa.includes(normTexto(kw)));
      const bateBusca = !termo || textoEmpresa.includes(termo);
      return bateCat && bateGuia && bateBusca;
    });
  }, [comerciosPagos, busca, categoria, filtroGuiaInicial]);

  return (
    <div className="space-y-4 pb-24">
      <BarraVoltar
        titulo={filtroGuiaInicial ? `Empresas · ${filtroGuiaInicial.rotulo}` : 'Empresas de Indaiatuba'}
        subtitulo={`${comerciosPagos.length} ${
          comerciosPagos.length === 1
            ? 'estabelecimento cadastrado'
            : 'estabelecimentos cadastrados'
        }`}
        onVoltar={onVoltar}
        acaoDireita={
          comercioLogado ? (
            <button
              type="button"
              onClick={onIrCadastro}
              className={`min-h-[44px] px-4 rounded-xl text-sm sm:text-base font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                planoAtivo === 'rubi'
                  ? 'bg-rose-700 hover:bg-rose-800 text-white'
                  : planoAtivo === 'ouro'
                  ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                  : 'bg-emerald-800 hover:bg-emerald-900 text-white'
              }`}
            >
              {planoAtivo === 'rubi' ? (
                <Gem className="w-4 h-4 text-amber-300" />
              ) : planoAtivo === 'ouro' ? (
                <Crown className="w-4 h-4" />
              ) : (
                <Store className="w-4 h-4" />
              )}
              <span>Minha Conta</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onIrCadastro}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm sm:text-base font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar</span>
            </button>
          )
        }
      />

      <div className="max-w-5xl mx-auto px-4 space-y-4">
        {avisoSucesso && (
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-600 text-emerald-950 text-sm sm:text-base font-black flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>{avisoSucesso}</span>
            </div>
            {onFecharAvisoSucesso && (
              <button
                type="button"
                onClick={onFecharAvisoSucesso}
                className="px-3 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-extrabold cursor-pointer shrink-0"
              >
                Fechar
              </button>
            )}
          </div>
        )}

        {filtroGuiaInicial && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-emerald-950">
              Guia Comercial: <span className="font-black">{filtroGuiaInicial.rotulo}</span>
            </div>
            {onLimparFiltroGuia && (
              <button
                type="button"
                onClick={onLimparFiltroGuia}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Ver todas as empresas</span>
              </button>
            )}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, bairro ou categoria..."
              className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 text-base text-slate-950 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['Todas', ...CATEGORIAS_COMERCIO].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoria(cat);
                  if (filtroGuiaInicial && onLimparFiltroGuia) {
                    onLimparFiltroGuia();
                  }
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  categoria === cat && !filtroGuiaInicial
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-emerald-700">
              LISTAGEM
            </p>
            <h3 className="text-lg sm:text-xl font-black text-slate-950">
              {filtroGuiaInicial ? filtroGuiaInicial.rotulo : 'Outras empresas'}
            </h3>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
            Mostrando {filtrados.length} de {comerciosPagos.length}{' '}
            {comerciosPagos.length === 1 ? 'empresa' : 'empresas'}
          </span>
        </div>

        {filtrados.length === 0 ? (
          <div className="bg-white border border-dashed border-amber-400 rounded-2xl p-6 sm:p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0F2D5C] text-amber-300 flex items-center justify-center mx-auto">
              <Megaphone className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-950">
              {comerciosPagos.length === 0
                ? 'Seu comércio aqui - Anuncie no Portal'
                : filtroGuiaInicial
                  ? `Nenhuma empresa cadastrada em "${filtroGuiaInicial.rotulo}" ainda.`
                  : 'Nenhuma empresa encontrada para essa busca.'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
              Conheça os planos Ouro e Rubi para destacar sua empresa para toda Indaiatuba após aprovação no ADM.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {filtroGuiaInicial && onLimparFiltroGuia && (
                <button
                  type="button"
                  onClick={onLimparFiltroGuia}
                  className="min-h-[46px] px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm sm:text-base font-bold cursor-pointer"
                >
                  Ver todas as empresas
                </button>
              )}
              <button
                type="button"
                onClick={onIrPlanos || onIrCadastro}
                className="min-h-[46px] px-5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black cursor-pointer"
              >
                Ver planos Ouro e Rubi
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtrados.map((comercio) => (
              <div
                key={comercio.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-md hover:shadow-xl transition-shadow overflow-hidden flex flex-col"
              >
                <div className="relative h-56 sm:h-64 w-full bg-slate-900 overflow-hidden">
                  <EmpresaFotoOuIniciais
                    foto={comercio.foto}
                    nome={comercio.nome}
                    modo="card"
                    mostrarNomeAbaixo
                  />
                  {(comercio.planoDestaque === 'ouro' || comercio.planoDestaque === 'rubi') && (
                    <span
                      className={`absolute top-3 left-3 z-20 px-3 py-1 rounded-lg text-xs font-black inline-flex items-center gap-1.5 shadow-md ${
                        comercio.planoDestaque === 'rubi'
                          ? 'bg-rose-700 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {comercio.planoDestaque === 'rubi' ? (
                        <Gem className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Crown className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        DESTAQUE · {comercio.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                      </span>
                    </span>
                  )}
                  {(() => {
                    const urlBadge =
                      comercio.videoRubi?.streamUrl || comercio.videoRubi?.videoUrl || '';
                    const badgeVideoOk =
                      Boolean(comercio.videoRubi) &&
                      !comercio.videoRubi?.videoInvalido &&
                      Boolean(urlBadge) &&
                      !urlBadge.toLowerCase().startsWith('blob:') &&
                      !urlBadge.toLowerCase().includes('/api/planos/video-rubi/');
                    const badgeCatOk =
                      Array.isArray(comercio.catalogo) && comercio.catalogo.length > 0;
                    if (!badgeVideoOk && !badgeCatOk) return null;
                    return (
                      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5">
                        {badgeCatOk && (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 text-white text-xs font-extrabold inline-flex items-center gap-1 shadow-md">
                            <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Catálogo ({comercio.catalogo!.length})</span>
                          </span>
                        )}
                        {badgeVideoOk && (
                          <span className="px-2.5 py-1 rounded-lg bg-rose-700/95 text-white text-xs font-extrabold inline-flex items-center gap-1 shadow-md">
                            <Video className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Vídeo Rubi</span>
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-emerald-800">
                        {comercio.categoria} · {comercio.bairro ? `${comercio.bairro} · Indaiatuba` : 'Indaiatuba'}
                      </p>
                      {comercio.anuncioPreco && (
                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-300 text-emerald-900">
                          {comercio.anuncioPreco}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-950">
                      {corrigirMarcaIndaiaNews(comercio.nome)}
                    </h3>
                    {comercio.anuncioTitulo && (
                      <p className="text-sm font-bold text-slate-800 line-clamp-2">
                        {corrigirMarcaIndaiaNews(comercio.anuncioTitulo)}
                      </p>
                    )}
                    <p className="text-sm text-slate-700 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <span>{comercio.endereco}</span>
                    </p>
                    {comercio.horarioFuncionamento && (
                      <p className="text-xs sm:text-sm font-semibold text-emerald-800 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{comercio.horarioFuncionamento}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                  {(() => {
                    const urlVidCard =
                      comercio.videoRubi?.streamUrl || comercio.videoRubi?.videoUrl || '';
                    const temVideoValidoCard =
                      Boolean(comercio.videoRubi) &&
                      !comercio.videoRubi?.videoInvalido &&
                      Boolean(urlVidCard) &&
                      !urlVidCard.toLowerCase().startsWith('blob:') &&
                      !urlVidCard.toLowerCase().includes('/api/planos/video-rubi/');
                    const temCatalogoCard =
                      Array.isArray(comercio.catalogo) && comercio.catalogo.length > 0;
                    if (!temVideoValidoCard && !temCatalogoCard) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-2">
                        {temVideoValidoCard && (
                          <button
                            type="button"
                            onClick={() =>
                              onVerVideoRubi
                                ? onVerVideoRubi(comercio)
                                : onVerAnuncio(comercio)
                            }
                            className="flex-1 min-h-[42px] px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                          >
                            <Video className="w-4 h-4 text-amber-300 shrink-0" />
                            <span>Vídeo Rubi</span>
                          </button>
                        )}
                        {temCatalogoCard && (
                          <button
                            type="button"
                            onClick={() =>
                              onVerCatalogo
                                ? onVerCatalogo(comercio)
                                : onVerAnuncio(comercio)
                            }
                            className="flex-1 min-h-[42px] px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-4 h-4 text-rose-700 shrink-0" />
                            <span>Catálogo ({comercio.catalogo!.length})</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}
                    <div className="flex items-center gap-2">
                      <a
                        href={formatarWhatsappLink(
                          comercio.whatsapp,
                          `Olá! Vi ${corrigirMarcaIndaiaNews(comercio.nome)} no INDAIÁ NEWS — Portal de Indaiatuba.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[46px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Phone className="w-4 h-4" />
                        <span>Chamar no WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onVerAnuncio(comercio)}
                        className="flex-1 min-h-[46px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Megaphone className="w-4 h-4" />
                        <span>Ver Anúncio</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SecaoColunistas: React.FC<
  {
    publicacoes: Publicacao[];
    onVoltar: () => void;
    onPublicarColunista: (dados: {
      autorNome: string;
      profissao: string;
      whatsapp: string;
      titulo: string;
      texto: string;
      midiaUrl?: string;
    }) => Promise<void>;
  } & AcoesPublicacaoProps
> = ({
  publicacoes,
  onVoltar,
  onPublicarColunista,
  curtidasIds,
  amadasIds,
  onCurtir,
  onAmei,
  onComentar,
  onVisualizar,
  codigoIndicacaoUsuario,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
  onEditar,
  onExcluir,
}) => {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nome, setNome] = useState('');
  const [profissao, setProfissao] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [foto, setFoto] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const selecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar foto.');
    }
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !profissao.trim() || !whatsapp.trim() || !texto.trim()) {
      setErro('Preencha nome, profissão, WhatsApp e texto da coluna.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await onPublicarColunista({
        autorNome: nome.trim(),
        profissao: profissao.trim(),
        whatsapp: whatsapp.trim(),
        titulo: titulo.trim() || `Coluna de ${profissao.trim()}`,
        texto: texto.trim(),
        midiaUrl: foto || undefined,
      });
      setNome('');
      setProfissao('');
      setWhatsapp('');
      setTitulo('');
      setTexto('');
      setFoto('');
      setMostrarFormulario(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar publicação.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <BarraVoltar
        titulo="Colunistas e Profissionais Liberais"
        subtitulo="Artigos, orientações e contatos diretos de especialistas da cidade"
        onVoltar={onVoltar}
        acaoDireita={
          <button
            type="button"
            onClick={() => setMostrarFormulario((v) => !v)}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm sm:text-base font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Briefcase className="w-4 h-4" />
            <span>{mostrarFormulario ? 'Fechar' : 'Cadastrar Colunista'}</span>
          </button>
        }
      />

      <div className="max-w-3xl mx-auto space-y-4 sm:px-4">
        {mostrarFormulario && (
          <form
            onSubmit={enviar}
            className="bg-white border-y sm:border border-slate-200 sm:rounded-2xl p-4 sm:p-6 space-y-3.5"
          >
            <h3 className="text-lg font-extrabold text-slate-950">
              Cadastro de Profissional Liberal / Colunista
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome completo *"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
              <input
                type="text"
                value={profissao}
                onChange={(e) => setProfissao(e.target.value)}
                placeholder="Profissão (ex: Advogado, Contador, Dentista) *"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="WhatsApp com DDD (ex: 19999999999) *"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título do artigo ou orientação"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
            <textarea
              rows={4}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva seu texto, dica profissional ou apresentação para os moradores de Indaiatuba *"
              className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
            />

            <div className="flex flex-wrap items-center gap-3">
              <label className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>{foto ? 'Trocar Foto' : 'Enviar Foto do Profissional'}</span>
                <input type="file" accept="image/*" onChange={selecionarFoto} className="hidden" />
              </label>
              {foto && (
                <img
                  src={foto}
                  alt="Prévia do colunista"
                  className="w-12 h-12 rounded-xl object-contain bg-[#0B3D24] p-1 border border-slate-200"
                />
              )}
            </div>

            {erro && <p className="text-sm font-bold text-red-700">{erro}</p>}

            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-base font-bold cursor-pointer disabled:opacity-60"
            >
              {salvando ? 'Publicando...' : 'Publicar em Colunistas'}
            </button>
          </form>
        )}

        {publicacoes.map((pub) => (
          <PublicacaoCard
            key={pub.id}
            publicacao={pub}
            curtidaPorMim={curtidasIds.has(pub.id)}
            amadaPorMim={amadasIds.has(pub.id)}
            onCurtir={onCurtir}
            onAmei={onAmei}
            onComentar={onComentar}
            onVisualizar={onVisualizar}
            codigoIndicacaoUsuario={codigoIndicacaoUsuario}
            usuarioLogadoId={usuarioLogadoId}
            usuarioLogadoNome={usuarioLogadoNome}
            usuarioLogadoFoto={usuarioLogadoFoto}
            onSolicitarLogin={onSolicitarLogin}
            onEditar={onEditar}
            onExcluir={onExcluir}
          />
        ))}
      </div>
    </div>
  );
};

export const SecaoVozDoPovo: React.FC<
  {
    publicacoes: Publicacao[];
    onVoltar: () => void;
    onPublicarVoz: (dados: {
      autorNome: string;
      bairro: string;
      subtipoVoz: 'Reclamação' | 'Elogio';
      texto: string;
      midiaUrl?: string;
      videoUrl?: string;
    }) => Promise<void>;
  } & AcoesPublicacaoProps
> = ({
  publicacoes,
  onVoltar,
  onPublicarVoz,
  curtidasIds,
  amadasIds,
  apoiadasIds,
  onCurtir,
  onAmei,
  onApoiar,
  onComentar,
  onVisualizar,
  codigoIndicacaoUsuario,
  usuarioLogadoId,
  usuarioLogadoNome,
  usuarioLogadoFoto,
  onSolicitarLogin,
  onEditar,
  onExcluir,
}) => {
  const [mostrarForm, setMostrarForm] = useState(true);
  const [autorNome, setAutorNome] = useState('');
  const [bairro, setBairro] = useState('');
  const [subtipoVoz, setSubtipoVoz] = useState<'Reclamação' | 'Elogio'>('Reclamação');
  const [texto, setTexto] = useState('');
  const [foto, setFoto] = useState('');
  const [video, setVideo] = useState('');
  const [carregandoVideo, setCarregandoVideo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const selecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar foto.');
    }
  };

  const selecionarVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    setCarregandoVideo(true);
    setErro('');
    try {
      const url = await lerVideoComoDataUrl(arq, 60);
      setVideo(url);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar vídeo.');
    } finally {
      setCarregandoVideo(false);
    }
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!autorNome.trim() || !bairro.trim() || !texto.trim()) {
      setErro('Informe seu nome, o bairro de Indaiatuba e o texto da publicação.');
      return;
    }
    const mod = verificarXingamentoOuOfensaLocal(
      `${autorNome.trim()} ${bairro.trim()} ${texto.trim()}`
    );
    if (!mod.permitido) {
      setErro(
        mod.motivo ||
          'Publicação bloqueada: não são permitidos xingamentos ou ofensas na Voz do Povo.'
      );
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await onPublicarVoz({
        autorNome: autorNome.trim(),
        bairro: bairro.trim(),
        subtipoVoz,
        texto: texto.trim(),
        midiaUrl: foto || undefined,
        videoUrl: video || undefined,
      });
      setAutorNome('');
      setBairro('');
      setTexto('');
      setFoto('');
      setVideo('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao publicar na Voz do Povo.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <div
        className="w-full text-white shadow-sm"
        style={{ background: 'linear-gradient(135deg, #EC4899 0%, #0B192C 100%)' }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onVoltar}
              aria-label="Voltar"
              className="min-h-[42px] px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Voltar</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Voz do Povo
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-white/90 leading-snug">
                Reclamações, elogios e apoio dos bairros de Indaiatuba
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
          >
            <MessageSquareWarning className="w-4 h-4 shrink-0" />
            <span>
              {mostrarForm ? 'Fechar formulário' : 'Publicar reclamação ou elogio'}
            </span>
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-4 sm:px-4">
        {mostrarForm && (
          <form
            onSubmit={enviar}
            className="bg-white border-y sm:border border-slate-200 sm:rounded-2xl p-4 sm:p-6 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-lg font-extrabold text-slate-950">
                Publique sua Reclamação ou Elogio
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                {(['Reclamação', 'Elogio'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setSubtipoVoz(op)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-bold cursor-pointer transition-colors ${
                      subtipoVoz === op
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={autorNome}
                onChange={(e) => setAutorNome(e.target.value)}
                placeholder="Seu nome *"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
              <input
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Bairro (ex: Jardim Morada do Sol) *"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>

            <textarea
              rows={3}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Descreva sua reclamação ou elogio sobre o bairro ou cidade *"
              className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
            />

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="min-h-[48px] px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-950 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer text-center">
                  <Camera className="w-5 h-5 shrink-0" />
                  <span>{foto ? 'Trocar Foto' : 'Adicionar Foto'}</span>
                  <input type="file" accept="image/*" onChange={selecionarFoto} className="hidden" />
                </label>

                <label className="min-h-[48px] px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer text-center">
                  <Video className="w-5 h-5 shrink-0 text-emerald-800" />
                  <span>
                    {carregandoVideo
                      ? 'Carregando...'
                      : video
                      ? 'Trocar Vídeo'
                      : 'Adicionar Vídeo'}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={selecionarVideo}
                    className="hidden"
                  />
                </label>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Vídeo de até 1 minuto: você pode gravar na hora ou escolher da galeria.
              </p>

              {(foto || video) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {foto && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                      <img
                        src={foto}
                        alt="Prévia da foto"
                        className="w-full h-48 object-contain bg-[#0B3D24] block"
                      />
                      <button
                        type="button"
                        onClick={() => setFoto('')}
                        aria-label="Remover foto"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {video && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
                      <video
                        src={video}
                        controls
                        playsInline
                        className="w-full h-48 object-cover block"
                      />
                      <button
                        type="button"
                        onClick={() => setVideo('')}
                        aria-label="Remover vídeo"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {erro && <p className="text-sm font-bold text-red-700">{erro}</p>}

            <button
              type="submit"
              disabled={salvando || carregandoVideo}
              className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-base font-bold cursor-pointer disabled:opacity-60"
            >
              {salvando ? 'Enviando...' : 'Publicar na Voz do Povo'}
            </button>
          </form>
        )}

        {publicacoes.map((pub) => (
          <PublicacaoCard
            key={pub.id}
            publicacao={pub}
            curtidaPorMim={curtidasIds.has(pub.id)}
            amadaPorMim={amadasIds.has(pub.id)}
            apoiadaPorMim={apoiadasIds.has(pub.id)}
            onCurtir={onCurtir}
            onAmei={onAmei}
            onApoiar={onApoiar}
            onComentar={onComentar}
            onVisualizar={onVisualizar}
            mostrarBotaoApoiar
            codigoIndicacaoUsuario={codigoIndicacaoUsuario}
            usuarioLogadoId={usuarioLogadoId}
            usuarioLogadoNome={usuarioLogadoNome}
            usuarioLogadoFoto={usuarioLogadoFoto}
            onSolicitarLogin={onSolicitarLogin}
            onEditar={onEditar}
            onExcluir={onExcluir}
          />
        ))}
      </div>
    </div>
  );
};

export const TelaCadastro: React.FC<{
  onVoltar: () => void;
  onSalvarComercio: (dados: {
    nome: string;
    login: string;
    whatsapp: string;
    email: string;
    senha: string;
    categoria: CategoriaComercio;
    endereco: string;
    bairro: string;
    descricao: string;
    foto: string;
    codigoIndicador?: string;
    representanteCodigo?: string;
    planoEscolhido?: 'ouro' | 'rubi';
  }) => Promise<void>;
  onCadastrarMonetizador?: (dados: {
    nome: string;
    login: string;
    whatsapp: string;
    email: string;
    cidade: string;
    senha: string;
    foto?: string;
    codigoIndicador?: string;
    representanteCodigo?: string;
  }) => Promise<void>;
  codigoIndicadorInicial?: string;
  onIrMonetizar?: () => void;
  onLogin?: (dados: { loginOuEmail: string; senha: string }) => Promise<void>;
  comercioLogado?: ContaUsuarioSaldo | null;
  representanteCodigoInicial?: string;
  onAbrirMeuSaldo?: () => void;
  onEditarCadastro?: () => void;
  onOferecerServico?: () => void;
  onCriadorLocal?: () => void;
  onMeusGanhos?: () => void;
  onTarefasPontos?: () => void;
  onSairConta?: () => void;
  mensagemSucessoConta?: string;
  tokenUsuario?: string;
  chavePublicacoes?: number;
  onEditarPublicacao?: (pub: Publicacao) => void;
  onExcluirPublicacao?: (id: string) => Promise<void>;
  onPortalAtualizado?: () => void;
  onIrPostar?: () => void;
  meuPlano?: MeuPlanoStatus | null;
  verificandoPlano?: boolean;
  onIrCriarAnuncio?: () => void;
  onPedidoCriado?: () => void;
  onAbrirPlanos?: (planoId?: 'ouro' | 'rubi', renovar?: boolean) => void;
  onAbrirCatalogo?: (comercioIdOuNome: string, catalogo?: CatalogoItem[]) => void;
  onAbrirRubiAba?: (aba: 'video' | 'catalogo' | 'anuncio' | 'meus_videos') => void;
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
  abaInicialCuponsAchados?: 'cupons' | 'achados';
  abaInicialCadastro?: 'comercio' | 'monetizador' | 'servicos' | 'representante' | 'especialista';
  abaCadastroNonce?: number;
  categoriaServicoInicial?: string;
  categoriaComercioInicial?: string;
  categoriaComercioTravada?: boolean;
  modoEspecialistaInicial?: 'cadastro' | 'login';
}> = ({
  onVoltar,
  onSalvarComercio,
  onCadastrarMonetizador,
  codigoIndicadorInicial = '',
  onIrMonetizar,
  onLogin,
  comercioLogado,
  representanteCodigoInicial = '',
  onAbrirMeuSaldo,
  onEditarCadastro,
  onOferecerServico,
  onCriadorLocal,
  onMeusGanhos,
  onTarefasPontos,
  onSairConta,
  mensagemSucessoConta,
  tokenUsuario,
  chavePublicacoes,
  onEditarPublicacao,
  onExcluirPublicacao,
  onPortalAtualizado,
  onIrPostar,
  meuPlano,
  verificandoPlano = false,
  onIrCriarAnuncio,
  onPedidoCriado,
  onAbrirPlanos,
  onAbrirCatalogo,
  onAbrirRubiAba,
  onVideoRubiPublicado,
  onVideoRubiExcluido,
  abaInicialCuponsAchados = 'cupons',
  abaInicialCadastro = 'comercio',
  abaCadastroNonce = 0,
  categoriaServicoInicial = '',
  categoriaComercioInicial = '',
  categoriaComercioTravada = false,
  modoEspecialistaInicial = 'cadastro',
}) => {
  const [tipoContaAba, setTipoContaAba] = useState<
    'comercio' | 'monetizador' | 'servicos' | 'representante' | 'especialista'
  >(abaInicialCadastro);
  const resolverCategoriaInicial = (raw?: string): CategoriaComercio =>
    normalizarCategoriaComercioSegmento(raw) || CATEGORIAS_COMERCIO[0];
  useEffect(() => {
    if (abaCadastroNonce > 0 && abaInicialCadastro) {
      setTipoContaAba(abaInicialCadastro);
      setModo('cadastro');
      setErro('');
      setLoginSucessoNome('');
      if (abaInicialCadastro === 'comercio' && categoriaComercioInicial) {
        setCategoria(resolverCategoriaInicial(categoriaComercioInicial));
      }
    }
  }, [abaInicialCadastro, abaCadastroNonce, categoriaComercioInicial]);
  const [modo, setModo] = useState<'cadastro' | 'login'>('cadastro');
  const [planoSelecionado, setPlanoSelecionado] = useState<'ouro' | 'rubi' | null>(null);
  const [formaPagamentoPendente, setFormaPagamentoPendente] = useState<'pix' | 'cartao'>('pix');
  const [pagPendenteEnviando, setPagPendenteEnviando] = useState(false);
  const [pagPendenteConfirmado, setPagPendenteConfirmado] = useState(false);
  const [pagPendenteErro, setPagPendenteErro] = useState('');
  const [pixPendenteCopiado, setPixPendenteCopiado] = useState(false);
  const [nome, setNome] = useState('');
  const [login, setLogin] = useState('');
  const [loginOuEmail, setLoginOuEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [categoria, setCategoria] = useState<CategoriaComercio>(() =>
    resolverCategoriaInicial(categoriaComercioInicial)
  );
  const [endereco, setEndereco] = useState('');
  const [bairro, setBairro] = useState('');
  const [descricao, setDescricao] = useState('');
  const [foto, setFoto] = useState('');
  const codigoIndicacaoTravado = limparCodigoIndicacaoOuRep(codigoIndicadorInicial || '');
  const representanteTravado = limparCodigoIndicacaoOuRep(representanteCodigoInicial || '');
  const [codigoIndicacao, setCodigoIndicacao] = useState(codigoIndicacaoTravado);
  const [representanteCodigo, setRepresentanteCodigo] = useState(representanteTravado);
  const [codigosInvalidos, setCodigosInvalidos] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [loginSucessoNome, setLoginSucessoNome] = useState('');
  const [mostrarCriadorVideoConta, setMostrarCriadorVideoConta] = useState(false);
  const [avisoBloqueioVideoConta, setAvisoBloqueioVideoConta] = useState(false);
  const [copiouLinkIndicacao, setCopiouLinkIndicacao] = useState(false);

  useEffect(() => {
    if (codigoIndicacaoTravado) {
      setCodigoIndicacao(codigoIndicacaoTravado);
    }
  }, [codigoIndicacaoTravado]);

  useEffect(() => {
    if (representanteTravado) {
      setRepresentanteCodigo(representanteTravado);
    }
  }, [representanteTravado]);

  const confirmarPagamentoPendente = async (
    planoId: 'ouro' | 'rubi',
    forma: 'pix' | 'cartao'
  ) => {
    if (!comercioLogado) return;
    setPagPendenteEnviando(true);
    setPagPendenteErro('');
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
          plano: planoId === 'rubi' ? 'PLANO RUBI' : 'PLANO OURO',
          formaPagamento: forma,
          valor:
            forma === 'pix'
              ? planoId === 'rubi'
                ? 'R$598,80'
                : 'R$299,40'
              : planoId === 'rubi'
              ? '12x R$49,90'
              : '6x R$49,90',
          nomeComercio: meuPlano?.pedidoAtual?.nomeComercio || comercioLogado.nome,
          whatsapp: meuPlano?.pedidoAtual?.whatsapp || comercioLogado.whatsapp || '',
          representanteCodigo: representanteTravado || undefined,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível registrar a forma de pagamento.');
      }
      setPagPendenteConfirmado(true);
      onPedidoCriado?.();
    } catch (err) {
      setPagPendenteErro(err instanceof Error ? err.message : 'Erro ao confirmar pagamento.');
    } finally {
      setPagPendenteEnviando(false);
    }
  };

  const aoSelecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setFoto(url);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível ler a imagem.');
    }
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modo === 'login') {
      if (!loginOuEmail.trim() || !senha) {
        setErro('Informe seu login ou e-mail e sua senha para entrar.');
        return;
      }
      setSalvando(true);
      setErro('');
      try {
        if (onLogin) {
          await onLogin({ loginOuEmail: loginOuEmail.trim(), senha });
          setLoginSucessoNome(loginOuEmail.trim());
        }
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Login, e-mail ou senha incorretos.');
      } finally {
        setSalvando(false);
      }
      return;
    }

    const loginLimpo = login.trim().toLowerCase().replace(/\s+/g, '');

    if (tipoContaAba === 'monetizador') {
      if (!nome.trim() || loginLimpo.length < 3 || !whatsapp.trim() || !email.trim() || senha.length < 4) {
        setErro(
          'Preencha nome completo, login (mínimo 3 caracteres), WhatsApp, e-mail e senha (mínimo 4 caracteres).'
        );
        return;
      }
      if (!onCadastrarMonetizador) {
        onIrMonetizar?.();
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
          codigoIndicador: codigoIndicacaoTravado || codigoIndicacao,
          representanteCodigo: representanteTravado || representanteCodigo,
        });
        if (!validacaoCodigos.ok) {
          setErro(validacaoCodigos.erro);
          setSalvando(false);
          return;
        }
        await onCadastrarMonetizador({
          nome: nome.trim(),
          login: loginLimpo,
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          cidade: 'Indaiatuba',
          senha,
          foto: foto || undefined,
          codigoIndicador: validacaoCodigos.codigoIndicador,
          representanteCodigo: validacaoCodigos.representanteCodigo,
        });
        setNome('');
        setLogin('');
        setWhatsapp('');
        setEmail('');
        setSenha('');
        setFoto('');
        onIrMonetizar?.();
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Erro ao concluir cadastro de Monetizador.');
      } finally {
        setSalvando(false);
      }
      return;
    }

    if (!planoSelecionado) {
      setErro('Escolha o Plano Ouro ou o Plano Rubi acima antes de salvar o cadastro.');
      return;
    }

    if (
      !nome.trim() ||
      loginLimpo.length < 3 ||
      !whatsapp.trim() ||
      !email.trim() ||
      senha.length < 4 ||
      !endereco.trim() ||
      !descricao.trim()
    ) {
      setErro(
        'Preencha nome, login (mínimo 3 caracteres), WhatsApp, e-mail, senha (mínimo 4 caracteres), endereço e descrição.'
      );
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
        codigoIndicador: codigoIndicacaoTravado || codigoIndicacao,
        representanteCodigo: representanteTravado || representanteCodigo,
      });
      if (!validacaoCodigos.ok) {
        setErro(validacaoCodigos.erro);
        setSalvando(false);
        return;
      }
      await onSalvarComercio({
        nome: nome.trim(),
        login: loginLimpo,
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        senha,
        categoria,
        endereco: endereco.trim(),
        bairro: bairro.trim() || 'Centro',
        descricao: descricao.trim(),
        foto,
        codigoIndicador: validacaoCodigos.codigoIndicador,
        representanteCodigo: validacaoCodigos.representanteCodigo,
        planoEscolhido: planoSelecionado,
      });
      setSucesso(true);
      setFormaPagamentoPendente('pix');
      setPagPendenteConfirmado(false);
      setPagPendenteErro('');
      setPixPendenteCopiado(false);
      setPlanoSelecionado(null);
      setNome('');
      setLogin('');
      setWhatsapp('');
      setEmail('');
      setSenha('');
      setEndereco('');
      setBairro('');
      setDescricao('');
      setFoto('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar cadastro.');
    } finally {
      setSalvando(false);
    }
  };

  const rotuloTipoConta =
    comercioLogado?.tipo === 'Colunista' ? 'Colunista' : 'Comércio';

  return (
    <div className="space-y-4 pb-24">
      <BarraVoltar
        titulo={
          comercioLogado
            ? `Minha Conta · ${rotuloTipoConta}`
            : tipoContaAba === 'especialista'
              ? 'Cadastro de Especialista'
              : tipoContaAba === 'monetizador'
                ? 'Cadastro de Monetizador'
                : tipoContaAba === 'servicos'
                  ? 'Cadastro de Serviços'
                  : tipoContaAba === 'representante'
                    ? 'Cadastro de Representante'
                    : 'Cadastro de Comércio'
        }
        subtitulo={
          comercioLogado
            ? 'Gerencie seus dados, seu saldo e suas publicações no Portal'
            : tipoContaAba === 'especialista'
              ? 'Plano Especialista no INDAIÁ NEWS — Portal de Indaiatuba'
              : tipoContaAba === 'monetizador'
                ? 'Cadastro gratuito no INDAIÁ NEWS — Portal de Indaiatuba'
                : tipoContaAba === 'servicos'
                  ? 'Cadastre seu trabalho e receba contatos pelo WhatsApp'
                  : tipoContaAba === 'representante'
                    ? 'Seja representante comercial do INDAIÁ NEWS em Indaiatuba'
                    : 'Escolha seu plano para anunciar no INDAIÁ NEWS — Portal de Indaiatuba'
        }
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4 space-y-4">
        {comercioLogado && (
          <div className="bg-emerald-50 border-2 border-emerald-600 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
            {mensagemSucessoConta && (
              <div className="p-3 rounded-xl bg-white border-2 border-emerald-500 text-emerald-950 text-sm sm:text-base font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{mensagemSucessoConta}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarUsuario
                  nome={comercioLogado.nome}
                  foto={comercioLogado.foto}
                  tamanho="lg"
                />

                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-extrabold text-emerald-800">
                      Conta {rotuloTipoConta} conectada
                    </p>
                    {meuPlano?.planoAtivo && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-black uppercase bg-emerald-700 text-white">
                        {meuPlano.planoAtivo === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                      </span>
                    )}
                  </div>
                  <p className="text-base sm:text-lg font-black text-slate-950">
                    Olá, {comercioLogado.nome} · {rotuloTipoConta}
                  </p>
                  <p className="text-sm font-bold text-emerald-800">
                    Saldo atual: {formatarMoedaBRL((comercioLogado.saldo || 0) + (comercioLogado.saldoPendente || 0))}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onAbrirMeuSaldo && (
                  <button
                    type="button"
                    onClick={onAbrirMeuSaldo}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wallet className="w-4 h-4" />
                    <span>Meu Saldo</span>
                  </button>
                )}
                {onSairConta && (
                  <button
                    type="button"
                    onClick={onSairConta}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sair</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onEditarCadastro && (
                <button
                  type="button"
                  onClick={onEditarCadastro}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-700 text-emerald-950 text-sm font-black inline-flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Pencil className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Editar perfil</span>
                </button>
              )}
              {onOferecerServico && (
                <button
                  type="button"
                  onClick={onOferecerServico}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>Oferecer meu serviço</span>
                </button>
              )}
              {onCriadorLocal && (
                <button
                  type="button"
                  onClick={onCriadorLocal}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>Ser Criador Local</span>
                </button>
              )}
              {onMeusGanhos && (
                <button
                  type="button"
                  onClick={onMeusGanhos}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Wallet className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>Meus Ganhos</span>
                </button>
              )}
              {onTarefasPontos && (
                <button
                  type="button"
                  onClick={onTarefasPontos}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>Tarefas para Ganhar Pontos</span>
                </button>
              )}
              {comercioLogado.codigoIndicacao &&
                comercioLogado.statusAprovacao !== 'pendente' &&
                comercioLogado.statusAprovacao !== 'rejeitado' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const url = montarLinkIndicacaoPublico(comercioLogado.codigoIndicacao);
                      try {
                        if (navigator.share) {
                          await navigator.share({
                            title: 'INDAIÁ NEWS — Portal de Indaiatuba',
                            text: `Entre no INDAIÁ NEWS — Portal de Indaiatuba com meu código ${comercioLogado.codigoIndicacao}:`,
                            url,
                          });
                          return;
                        }
                      } catch {
                        // fallback para cópia
                      }
                      try {
                        await navigator.clipboard.writeText(url);
                        setCopiouLinkIndicacao(true);
                        window.setTimeout(() => setCopiouLinkIndicacao(false), 2200);
                      } catch {
                        // ignora
                      }
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#123366] hover:bg-[#0B234A] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    {copiouLinkIndicacao ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <Share2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>{copiouLinkIndicacao ? 'Link copiado!' : 'Compartilhar'}</span>
                  </button>
                )}
            </div>

            {comercioLogado.codigoIndicacao && (
              <div className="rounded-xl bg-white border border-emerald-300 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800">
                  Seu código de indicação:{' '}
                  <strong className="font-mono text-[#123366]">
                    {comercioLogado.codigoIndicacao}
                  </strong>
                </span>
                {comercioLogado.statusAprovacao === 'pendente' ||
                comercioLogado.statusAprovacao === 'rejeitado' ? (
                  <span className="font-semibold text-amber-800">
                    Compartilhamento libera após aprovação do ADM.
                  </span>
                ) : (
                  <span className="font-mono text-slate-600 break-all">
                    {montarLinkIndicacaoPublico(comercioLogado.codigoIndicacao)}
                  </span>
                )}
              </div>
            )}

            {meuPlano?.planoAtivo ? (() => {
              const ehRubiAtivo = meuPlano.planoAtivo === 'rubi';
              const dataInicioIso =
                meuPlano.dataInicio ||
                meuPlano.pedidoAtual?.ativadoEm ||
                meuPlano.pedidoAtual?.criadoEm ||
                '';
              const dataVencIso =
                meuPlano.dataVencimento || meuPlano.pedidoAtual?.vencimentoEm || '';
              let validadeTexto = '';
              if (dataVencIso) {
                const dtVenc = new Date(dataVencIso);
                if (!Number.isNaN(dtVenc.getTime())) {
                  validadeTexto = dtVenc.toLocaleDateString('pt-BR');
                }
              } else if (dataInicioIso) {
                const dt = new Date(dataInicioIso);
                if (!Number.isNaN(dt.getTime())) {
                  dt.setMonth(dt.getMonth() + (ehRubiAtivo ? 12 : 6));
                  validadeTexto = dt.toLocaleDateString('pt-BR');
                }
              }
              const videosMes = Number(meuPlano.videosNoMes ?? 0);
              const limiteMes = Number(meuPlano.limiteVideosMes ?? 30);
              const bannersMes = Number(meuPlano.bannersNoMes ?? 0);
              const limiteBanners = Number(meuPlano.limiteBannersMes ?? (ehRubiAtivo ? 30 : 10));
              return (
                <div className="p-4 rounded-2xl bg-white border-2 border-emerald-500 space-y-3.5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-base sm:text-lg font-black text-emerald-950">
                            {ehRubiAtivo
                              ? 'Meu plano: Plano Rubi'
                              : 'Meu plano: Plano Ouro'}
                          </p>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-black uppercase bg-emerald-700 text-white">
                            Ativo
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-emerald-900 font-bold">
                          {validadeTexto
                            ? `Vencimento: ${validadeTexto}`
                            : ehRubiAtivo
                            ? 'Validade: 12 meses a partir da ativação'
                            : 'Validade: 6 meses a partir da ativação'}
                        </p>
                        <p className="text-xs sm:text-sm font-black text-emerald-800 tabular-nums">
                          Vídeos usados: {videosMes} de {limiteMes} · Banners usados: {bannersMes} de {limiteBanners}
                        </p>
                      </div>
                    </div>

                    {onAbrirPlanos && (
                      <button
                        type="button"
                        onClick={() => onAbrirPlanos(ehRubiAtivo ? 'rubi' : 'ouro', true)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" />
                        <span>Renovar plano</span>
                      </button>
                    )}
                  </div>

                  {ehRubiAtivo ? (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setMostrarCriadorVideoConta((v) => !v)}
                        className="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      >
                        <Film className="w-5 h-5 shrink-0 text-amber-300" />
                        <span>
                          {mostrarCriadorVideoConta
                            ? 'Fechar Criar Vídeo'
                            : 'Criar Vídeo'}
                        </span>
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {onAbrirRubiAba ? (
                          <button
                            type="button"
                            onClick={() => onAbrirRubiAba('anuncio')}
                            className="min-h-[46px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Megaphone className="w-4 h-4 shrink-0" />
                            <span>Criar Anúncio</span>
                          </button>
                        ) : (
                          onIrCriarAnuncio && (
                            <button
                              type="button"
                              onClick={onIrCriarAnuncio}
                              className="min-h-[46px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                            >
                              <Megaphone className="w-4 h-4 shrink-0" />
                              <span>Criar Anúncio</span>
                            </button>
                          )
                        )}
                        {onAbrirRubiAba && (
                          <button
                            type="button"
                            onClick={() => onAbrirRubiAba('catalogo')}
                            className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4 shrink-0 text-amber-300" />
                            <span>Criar Catálogo</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {onIrCriarAnuncio && (
                          <button
                            type="button"
                            onClick={onIrCriarAnuncio}
                            className="min-h-[46px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-black inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Megaphone className="w-4 h-4 shrink-0" />
                            <span>Criar Anúncio</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setAvisoBloqueioVideoConta(true)}
                          className="min-h-[46px] px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 border border-slate-300 text-slate-700 text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Lock className="w-4 h-4 shrink-0 text-rose-700" />
                          <span>Criar Vídeo</span>
                        </button>
                      </div>
                      <div
                        className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${
                          avisoBloqueioVideoConta
                            ? 'bg-rose-50 border-rose-400 text-rose-950'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        Criar vídeo é benefício do Plano Rubi.
                      </div>
                    </div>
                  )}
                </div>
              );
            })() : verificandoPlano ? (
              <div className="p-3.5 rounded-xl bg-white/90 border border-emerald-200 flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-emerald-700 shrink-0" />
                <p className="text-sm font-bold text-slate-800">
                  Verificando status do seu plano...
                </p>
              </div>
            ) : meuPlano?.pedidoAtual &&
              (meuPlano.pedidoAtual.status === 'aguardando_pagamento' ||
                meuPlano.pedidoAtual.status === 'pendente') ? (() => {
              const ehRubiPedido =
                meuPlano.pedidoAtual.planoTipo === 'rubi' ||
                meuPlano.pedidoAtual.plano.toLowerCase().includes('rubi');
              const planoIdPedido: 'ouro' | 'rubi' = ehRubiPedido ? 'rubi' : 'ouro';
              const valorPixPedido = ehRubiPedido ? 'R$ 598,80' : 'R$ 299,40';
              const valorCartaoPedido = ehRubiPedido ? '12x de R$ 49,90' : '6x de R$ 49,90';
              const vencPrevistoTexto = meuPlano.pedidoAtual.vencimentoEm
                ? new Date(meuPlano.pedidoAtual.vencimentoEm).toLocaleDateString('pt-BR')
                : '';
              const codigoPixConta = ehRubiPedido
                ? '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-rubi5204000053039865406598.805802BR5925PORTAL COMERCIAL INDAIATUBA6304RUBI'
                : '00020126580014BR.GOV.BCB.PIX0136portalindaiatuba-ouro5204000053039865406299.405802BR5925PORTAL COMERCIAL INDAIATUBA6304OURO';
              return (
                <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-amber-400 space-y-4 shadow-xs">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm sm:text-base font-black text-slate-950">
                        {ehRubiPedido
                          ? 'Plano Rubi escolhido · 12 meses'
                          : 'Plano Ouro escolhido · 6 meses'}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800">
                        Valor: {valorCartaoPedido} no cartão ou {valorPixPedido} no Pix
                      </p>
                      <p className="text-xs font-bold text-amber-900">
                        Status do pagamento: Pendente (aguardando pagamento / confirmação do ADM)
                        {vencPrevistoTexto ? ` · Vencimento previsto: ${vencPrevistoTexto}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFormaPagamentoPendente('pix');
                        setPagPendenteErro('');
                      }}
                      className={`min-h-[50px] px-4 py-2.5 rounded-xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        formaPagamentoPendente === 'pix'
                          ? 'bg-emerald-700 text-white shadow-sm'
                          : 'bg-emerald-50 border-2 border-emerald-600 text-emerald-950 hover:bg-emerald-100'
                      }`}
                    >
                      <QrCode className="w-4 h-4 shrink-0" />
                      <span>Pagar com Pix ({valorPixPedido})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFormaPagamentoPendente('cartao');
                        setPagPendenteErro('');
                      }}
                      className={`min-h-[50px] px-4 py-2.5 rounded-xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        formaPagamentoPendente === 'cartao'
                          ? 'bg-slate-900 text-amber-300 shadow-sm'
                          : 'bg-slate-100 border-2 border-slate-400 text-slate-950 hover:bg-slate-200'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <span>Pagar com Cartão ({valorCartaoPedido})</span>
                    </button>
                  </div>

                  {formaPagamentoPendente === 'pix' ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-2.5">
                      <p className="text-xs sm:text-sm font-black text-emerald-950">
                        Código Pix Copia e Cola ({valorPixPedido}):
                      </p>
                      <p className="text-xs font-mono bg-white p-2.5 rounded-xl border border-emerald-200 break-all text-slate-800">
                        {codigoPixConta}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(codigoPixConta);
                              setPixPendenteCopiado(true);
                              window.setTimeout(() => setPixPendenteCopiado(false), 2500);
                            } catch {
                              // ignora
                            }
                          }}
                          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {pixPendenteCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{pixPendenteCopiado ? 'Código Pix Copiado!' : 'Copiar Código Pix'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={pagPendenteEnviando}
                          onClick={() => void confirmarPagamentoPendente(planoIdPedido, 'pix')}
                          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
                        >
                          {pagPendenteEnviando ? 'Registrando...' : `Confirmar Pix (${valorPixPedido})`}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                      <p className="text-xs sm:text-sm font-black text-slate-950">
                        Cartão: {valorCartaoPedido}
                      </p>
                      <p className="text-xs text-slate-700 font-medium">
                        Confirme abaixo sua escolha por Cartão para o ADM enviar o link e liberar seus recursos após a confirmação.
                      </p>
                      <button
                        type="button"
                        disabled={pagPendenteEnviando}
                        onClick={() => void confirmarPagamentoPendente(planoIdPedido, 'cartao')}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
                      >
                        {pagPendenteEnviando ? 'Registrando...' : `Confirmar Cartão (${valorCartaoPedido})`}
                      </button>
                    </div>
                  )}

                  {pagPendenteConfirmado && (
                    <div className="rounded-xl bg-amber-50 border border-amber-400 p-3 text-xs sm:text-sm font-bold text-slate-950">
                      Pagamento registrado! Assim que o ADM confirmar, Criar Anúncio, Vídeo e Catálogo serão liberados automaticamente.
                    </div>
                  )}
                  {pagPendenteErro && (
                    <p className="text-xs sm:text-sm font-bold text-red-700">{pagPendenteErro}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {['Criar Anúncio', 'Criar Vídeo', 'Criar Catálogo'].map((rotulo) => (
                      <div
                        key={rotulo}
                        className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                        <span>{rotulo} · Bloqueado</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-extrabold text-rose-900 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    Criar vídeo é benefício do Plano Rubi.
                  </p>
                </div>
              );
            })() : meuPlano?.pedidoAtual &&
              (meuPlano.pedidoAtual.status === 'recusado' ||
                meuPlano.pedidoAtual.status === 'cancelado') ? (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-red-800">
                  Pedido do plano recusado pelo ADM. Você pode fazer um novo pedido quando quiser.
                </p>
                {onAbrirPlanos && (
                  <button
                    type="button"
                    onClick={() => onAbrirPlanos()}
                    className="min-h-[38px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs sm:text-sm font-black cursor-pointer"
                  >
                    Ver Planos Ouro e Rubi
                  </button>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-slate-950">
                      Plano ainda não confirmado pelo ADM
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-700">
                      Escolha e pague o Plano Ouro ou Plano Rubi. O acesso libera após a confirmação do pagamento pelo ADM.
                    </p>
                  </div>
                  {onAbrirPlanos && (
                    <button
                      type="button"
                      onClick={() => onAbrirPlanos()}
                      className="min-h-[40px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs sm:text-sm font-black cursor-pointer"
                    >
                      Pagar Plano Ouro ou Rubi
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['Criar Anúncio', 'Criar Vídeo', 'Criar Catálogo'].map((rotulo) => (
                    <div
                      key={rotulo}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-200/80 border border-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                      <span>{rotulo}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs font-extrabold text-rose-900 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  Criar vídeo é benefício do Plano Rubi.
                </p>
              </div>
            )}
          </div>
        )}

        {comercioLogado && meuPlano?.planoAtivo === 'rubi' && mostrarCriadorVideoConta && (
          <CriadorVideoPortal
            modo="comercio"
            tokenUsuario={tokenUsuario}
            comercioId={
              meuPlano?.pedidoAtual?.comercioId ||
              meuPlano?.pedidoAtual?.id ||
              comercioLogado.id
            }
            pedidoPlanoId={meuPlano?.pedidoAtual?.id}
            nomeInicial={
              meuPlano?.pedidoAtual?.nomeComercio || comercioLogado.nome
            }
            whatsappInicial={
              meuPlano?.pedidoAtual?.whatsapp || comercioLogado.whatsapp || ''
            }
            logoInicial={comercioLogado.foto || ''}
            videosNoMes={Number(meuPlano?.videosNoMes ?? 0)}
            limiteMensal={Number(meuPlano?.limiteVideosMes ?? 30)}
            dataLiberacao={meuPlano?.dataLiberacaoVideos || ''}
            onAbrirMeusVideos={() => {
              setMostrarCriadorVideoConta(false);
              const el = document.getElementById('meus-videos-rubi-conta');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onVideoGerado={() => {
              onPedidoCriado?.();
            }}
            onVideoPublicado={onVideoRubiPublicado}
            onVideoExcluido={onVideoRubiExcluido}
          />
        )}

        {comercioLogado && meuPlano?.planoAtivo === 'rubi' && (
          <PainelArquivosRubi
            comercioNome={
              meuPlano?.pedidoAtual?.nomeComercio || comercioLogado.nome
            }
            comercioId={
              meuPlano?.pedidoAtual?.comercioId ||
              meuPlano?.pedidoAtual?.id ||
              comercioLogado.id
            }
            whatsapp={
              meuPlano?.pedidoAtual?.whatsapp || comercioLogado.whatsapp
            }
            tokenUsuario={tokenUsuario}
            videoGerado={meuPlano?.videoGerado}
            rascunhosServidor={meuPlano?.rascunhosVideos || []}
            catalogo={meuPlano?.catalogo || []}
            mostrarSeVazio
            onAbrirCatalogo={
              onAbrirCatalogo
                ? () =>
                    onAbrirCatalogo(
                      meuPlano?.pedidoAtual?.comercioId ||
                        meuPlano?.pedidoAtual?.id ||
                        comercioLogado.id,
                      meuPlano?.catalogo || []
                    )
                : undefined
            }
            onIrCriarRubi={(aba) => {
              if (aba === 'video') {
                setMostrarCriadorVideoConta(true);
              } else {
                onAbrirRubiAba?.(aba);
              }
            }}
            onVideoRubiPublicado={onVideoRubiPublicado}
            onVideoRubiExcluido={onVideoRubiExcluido}
          />
        )}

        {comercioLogado &&
          tokenUsuario &&
          (meuPlano?.planoAtivo === 'ouro' || meuPlano?.planoAtivo === 'rubi') && (
            <PainelCuponsEAchadosComercio
              tokenUsuario={tokenUsuario}
              planoAtivo={meuPlano.planoAtivo}
              abaInicial={abaInicialCuponsAchados}
              onPortalAtualizado={onPortalAtualizado}
            />
          )}

        {comercioLogado && tokenUsuario && onEditarPublicacao && onExcluirPublicacao && (
          <MinhasPublicacoes
            key={comercioLogado.id}
            usuarioId={comercioLogado.id}
            tokenUsuario={tokenUsuario}
            chaveAtualizacao={chavePublicacoes}
            ehComercio={true}
            fotoFallback={comercioLogado.foto || ''}
            onEditar={onEditarPublicacao}
            onExcluir={onExcluirPublicacao}
            onPortalAtualizado={onPortalAtualizado}
            onIrPostar={
              meuPlano?.planoAtivo === 'ouro' || meuPlano?.planoAtivo === 'rubi'
                ? onIrPostar
                : onAbrirPlanos
                  ? () => onAbrirPlanos()
                  : undefined
            }
            onAbrirCatalogo={
              onAbrirCatalogo && meuPlano?.planoAtivo === 'rubi'
                ? () =>
                    onAbrirCatalogo(
                      meuPlano?.pedidoAtual?.comercioId ||
                        meuPlano?.pedidoAtual?.id ||
                        comercioLogado.id,
                      meuPlano?.catalogo || []
                    )
                : undefined
            }
            onIrCriarRubi={
              meuPlano?.planoAtivo === 'rubi' ? onAbrirRubiAba : undefined
            }
          />
        )}

        {comercioLogado && onSairConta && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onSairConta}
              className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-800 text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sair</span>
            </button>
          </div>
        )}

        {!comercioLogado && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setTipoContaAba('comercio');
                  setModo('cadastro');
                  setErro('');
                  setLoginSucessoNome('');
                }}
                className={`min-h-[48px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tipoContaAba === 'comercio'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>Sou Comércio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipoContaAba('monetizador');
                  setModo('cadastro');
                  setErro('');
                  setLoginSucessoNome('');
                }}
                className={`min-h-[48px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tipoContaAba === 'monetizador'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <Coins className="w-4 h-4 shrink-0" />
                <span>Sou Monetizador</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipoContaAba('servicos');
                  setModo('cadastro');
                  setErro('');
                  setLoginSucessoNome('');
                }}
                className={`min-h-[48px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tipoContaAba === 'servicos'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <Wrench className="w-4 h-4 shrink-0" />
                <span>Sou Serviços</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipoContaAba('representante');
                  setModo('cadastro');
                  setErro('');
                  setLoginSucessoNome('');
                }}
                className={`min-h-[48px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tipoContaAba === 'representante'
                    ? 'bg-[#123366] text-amber-300 shadow-xs'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <Handshake className="w-4 h-4 shrink-0" />
                <span>Sou Representante</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipoContaAba('especialista');
                  setModo('cadastro');
                  setErro('');
                  setLoginSucessoNome('');
                }}
                className={`col-span-2 sm:col-span-1 min-h-[48px] px-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tipoContaAba === 'especialista'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Sou Especialista</span>
              </button>
            </div>

            {tipoContaAba === 'especialista' ? (
              <SecaoEspecialistaCadastro
                modoInicial={modoEspecialistaInicial}
                modoNonce={abaCadastroNonce}
                codigoIndicadorInicial={codigoIndicacaoTravado}
                representanteCodigoInicial={representanteTravado}
                onPortalAtualizado={onPortalAtualizado}
              />
            ) : tipoContaAba === 'servicos' ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-2 sm:p-4">
                <SecaoOferecerServico
                  tokenUsuario=""
                  nomeInicial=""
                  whatsappInicial=""
                  categoriaInicial={categoriaServicoInicial}
                  codigoIndicadorInicial={codigoIndicacaoTravado}
                  representanteCodigoInicial={representanteTravado}
                  onVoltar={onVoltar}
                  onVerPlanos={() => onAbrirPlanos?.()}
                  onEntrarConta={() => {
                    setTipoContaAba('comercio');
                    setModo('login');
                  }}
                />
              </div>
            ) : tipoContaAba === 'representante' ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-2 sm:p-4">
                <SecaoPainelRepresentante
                  codigoIndicadorInicial={codigoIndicacaoTravado}
                  representanteCodigoInicial={representanteTravado}
                  onVoltar={onVoltar}
                />
              </div>
            ) : (
        <form
          onSubmit={enviar}
          className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >

          {sucesso && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-base font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Cadastro salvo com sucesso! Seu comércio já aparece no portal.</span>
            </div>
          )}

          {loginSucessoNome && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-base font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Login confirmado para {loginSucessoNome}!</span>
            </div>
          )}

          {modo === 'login' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Login ou E-mail *
                </label>
                <input
                  type="text"
                  value={loginOuEmail}
                  onChange={(e) => setLoginOuEmail(e.target.value)}
                  placeholder="Digite seu login ou e-mail"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha *</label>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>
          ) : tipoContaAba === 'monetizador' ? (
            <>
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 space-y-1">
                <p className="text-base sm:text-lg font-black text-emerald-950">
                  Cadastro gratuito
                </p>
                <p className="text-xs sm:text-sm font-semibold text-emerald-900 leading-relaxed">
                  Crie sua conta sem pagar nada para publicar, juntar pontos, participar dos sorteios e indicar amigos para ganhar.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-3.5">
                <AvatarUsuario nome={nome || 'M'} foto={foto} tamanho="xl" />
                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-sm font-bold text-slate-800">Sua foto (opcional)</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>{foto ? 'Trocar foto da galeria' : 'Escolher foto da galeria'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={aoSelecionarFoto}
                        className="hidden"
                      />
                    </label>
                    {foto && (
                      <button
                        type="button"
                        onClick={() => setFoto('')}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Login *</label>
                  <input
                    type="text"
                    value={login}
                    onChange={(e) =>
                      setLogin(e.target.value.replace(/\s+/g, '').toLowerCase())
                    }
                    placeholder="Ex: joao.silva"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">WhatsApp *</label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Ex: 19991234567"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">E-mail *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha *</label>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>

              <CamposCodigosIndicacaoRep
                codigoIndicadorInicial={codigoIndicacaoTravado}
                representanteCodigoInicial={representanteTravado}
                codigoIndicador={codigoIndicacao}
                representanteCodigo={representanteCodigo}
                onChangeCodigoIndicador={(v) => {
                  setCodigoIndicacao(v);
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
            </>
          ) : !planoSelecionado ? (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3">
                Escolha seu plano para anunciar no INDAIÁ NEWS. O acesso às ferramentas é liberado após o pagamento confirmado pelo ADM.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {/* Card Plano Ouro */}
                <div className="rounded-2xl border-2 border-amber-500 bg-white shadow-md flex flex-col justify-between overflow-hidden">
                  <div>
                    <div className="p-4 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 flex items-center gap-2.5">
                      <Crown className="w-6 h-6 shrink-0" />
                      <div>
                        <h3 className="text-lg font-black leading-none">PLANO OURO</h3>
                        <p className="text-xs font-bold mt-1">6 meses de divulgação</p>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                        <p className="text-2xl font-black text-slate-950 tabular-nums">6x R$49,90</p>
                        <p className="text-sm font-extrabold text-emerald-700 tabular-nums">
                          ou R$ 299,40 no Pix
                        </p>
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 font-medium">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Anúncio em destaque, banner e imagens criados por IA</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Visibilidade nas buscas do INDAIÁ NEWS e página da empresa</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Botão direto para o seu WhatsApp em todos os anúncios</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPlanoSelecionado('ouro');
                        setErro('');
                      }}
                      className="w-full min-h-[50px] px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                    >
                      <Crown className="w-5 h-5 shrink-0" />
                      <span>Cadastrar no Plano Ouro</span>
                    </button>
                  </div>
                </div>

                {/* Card Plano Rubi */}
                <div className="rounded-2xl border-2 border-rose-600 bg-white shadow-md flex flex-col justify-between overflow-hidden">
                  <div>
                    <div className="p-4 bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600 text-white flex items-center gap-2.5">
                      <Gem className="w-6 h-6 shrink-0" />
                      <div>
                        <h3 className="text-lg font-black leading-none">PLANO RUBI</h3>
                        <p className="text-xs font-bold text-amber-100 mt-1">12 meses · Maior destaque</p>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                        <p className="text-2xl font-black text-slate-950 tabular-nums">12x R$49,90</p>
                        <p className="text-sm font-extrabold text-emerald-700 tabular-nums">
                          ou R$ 598,80 no Pix
                        </p>
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 font-medium">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>Tudo do Ouro durante 1 ano inteiro, mais vídeo e catálogo</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>Prioridade máxima nos Destaques e recomendações do INDAIÁ NEWS</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>Selo de Comércio Verificado e até 30 vídeos curtos por mês</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPlanoSelecionado('rubi');
                        setErro('');
                      }}
                      className="w-full min-h-[50px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                    >
                      <Gem className="w-5 h-5 shrink-0" />
                      <span>Cadastrar no Plano Rubi</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
                  planoSelecionado === 'rubi'
                    ? 'bg-rose-50 border-rose-500'
                    : 'bg-amber-50 border-amber-500'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-slate-700">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Plano travado para este cadastro</span>
                  </div>
                  <p className="text-sm sm:text-base font-black text-slate-950">
                    {planoSelecionado === 'rubi'
                      ? 'Plano escolhido: Rubi, 12 meses, 12x de R$ 49,90 ou R$ 598,80 no Pix'
                      : 'Plano escolhido: Ouro, 6 meses, 6x de R$ 49,90 ou R$ 299,40 no Pix'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPlanoSelecionado(null);
                    setErro('');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-400 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Trocar plano</span>
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-3.5">
                <AvatarUsuario nome={nome || 'C'} foto={foto} tamanho="xl" />
                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-sm font-bold text-slate-800">Foto de perfil (opcional)</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>{foto ? 'Trocar foto da galeria' : 'Escolher foto da galeria'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={aoSelecionarFoto}
                        className="hidden"
                      />
                    </label>
                    {foto && (
                      <button
                        type="button"
                        onClick={() => setFoto('')}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    Nome do comércio ou profissional *
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Padaria Tradição de Indaiatuba"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Login *</label>
                  <input
                    type="text"
                    value={login}
                    onChange={(e) =>
                      setLogin(e.target.value.replace(/\s+/g, '').toLowerCase())
                    }
                    placeholder="Ex: padaria.tradicao"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">WhatsApp *</label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Ex: 19991234567"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                    <span>Categoria *</span>
                    {categoriaComercioTravada && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        <Lock className="w-3 h-3" />
                        <span>Travada</span>
                      </span>
                    )}
                  </label>
                  <select
                    value={categoria}
                    disabled={categoriaComercioTravada}
                    onChange={(e) => {
                      if (!categoriaComercioTravada) {
                        setCategoria(e.target.value as CategoriaComercio);
                      }
                    }}
                    className={`w-full min-h-[48px] px-3.5 rounded-xl border text-base text-slate-950 ${
                      categoriaComercioTravada
                        ? 'border-amber-400 bg-amber-50 font-bold cursor-not-allowed'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {CATEGORIAS_COMERCIO.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {categoriaComercioTravada && (
                    <p className="text-[11px] font-semibold text-amber-800 mt-1">
                      Categoria definida pelo segmento escolhido para sua empresa cair no botão certo após aprovação e pagamento.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">E-mail *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="comercio@exemplo.com"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Senha *</label>
                  <input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Endereço *</label>
                  <input
                    type="text"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua, número - Indaiatuba"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Bairro</label>
                  <input
                    type="text"
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Ex: Cidade Nova"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Descrição *</label>
                <textarea
                  rows={3}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Conte o que seu comércio oferece, horários de atendimento e diferenciais..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>

              <CamposCodigosIndicacaoRep
                codigoIndicadorInicial={codigoIndicacaoTravado}
                representanteCodigoInicial={representanteTravado}
                codigoIndicador={codigoIndicacao}
                representanteCodigo={representanteCodigo}
                onChangeCodigoIndicador={(v) => {
                  setCodigoIndicacao(v);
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
            </>
          )}

          {erro && <p className="text-sm font-bold text-red-700">{erro}</p>}

          {(modo === 'login' || tipoContaAba === 'monetizador' || planoSelecionado) && (
            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[50px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-base font-bold cursor-pointer disabled:opacity-60"
            >
              {salvando
                ? modo === 'login'
                  ? 'Entrando...'
                  : 'Salvando cadastro...'
                : modo === 'login'
                ? 'Entrar'
                : 'Salvar Cadastro'}
            </button>
          )}

          {onLogin && (
            <div className="pt-1 text-center">
              {modo === 'cadastro' ? (
                <button
                  type="button"
                  onClick={() => {
                    setModo('login');
                    setErro('');
                    setSucesso(false);
                  }}
                  className="text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                >
                  Já tenho conta · Entrar com login e senha
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setModo('cadastro');
                    setErro('');
                    setLoginSucessoNome('');
                  }}
                  className="text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                >
                  Voltar para o cadastro
                </button>
              )}
            </div>
          )}
        </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const TelaAnuncio: React.FC<{
  usuarioLogado: ContaUsuarioSaldo;
  comercios?: Comercio[];
  publicacaoEditando?: Publicacao | null;
  rascunhoInicial?: {
    titulo: string;
    texto: string;
    precoPromocao: string;
  } | null;
  planoAtivo?: 'ouro' | 'rubi' | null;
  verificandoPlano?: boolean;
  pedidoPlanoStatus?: string | null;
  catalogoInicial?: CatalogoItem[];
  tokenUsuario?: string;
  onCatalogoSalvo?: (itens: CatalogoItem[]) => void;
  onIrPlanos?: () => void;
  onIrEntrarComercio?: () => void;
  onVoltar: () => void;
  onPublicarAnuncio: (dados: {
    modoPublicacao: 'publicacao' | 'comercio';
    comercioId?: string;
    autorNome: string;
    categoria?: string;
    whatsapp?: string;
    titulo: string;
    texto: string;
    precoPromocao?: string;
    midiaTipo: 'foto' | 'video' | 'nenhum';
    midiaUrl: string;
  }) => Promise<{ ganhouMissaoHoje?: boolean; pontosMissao?: number } | void>;
  onSalvarEdicao?: (
    id: string,
    dados: {
      titulo: string;
      texto: string;
      categoria?: string;
      midiaTipo: 'foto' | 'video' | 'nenhum';
      midiaUrl: string;
    }
  ) => Promise<void>;
}> = ({
  usuarioLogado,
  publicacaoEditando,
  rascunhoInicial,
  planoAtivo,
  verificandoPlano = false,
  pedidoPlanoStatus = null,
  catalogoInicial = [],
  tokenUsuario = '',
  onCatalogoSalvo,
  onIrPlanos,
  onIrEntrarComercio,
  onVoltar,
  onPublicarAnuncio,
  onSalvarEdicao,
}) => {
  const ehSessaoComercio = usuarioLogado.tipo !== 'Monetizador';
  const temPlanoAtivo = ehSessaoComercio && (planoAtivo === 'ouro' || planoAtivo === 'rubi');
  const ehPlanoOuroSomenteFoto = ehSessaoComercio && planoAtivo === 'ouro';
  const modoEdicao = Boolean(publicacaoEditando);
  const abrirEmComercio = !modoEdicao && ehSessaoComercio;
  const [aba, setAba] = useState<'publicacao' | 'comercio'>(
    abrirEmComercio ? 'comercio' : 'publicacao'
  );

  useEffect(() => {
    if (!modoEdicao && ehSessaoComercio) {
      setAba('comercio');
    }
  }, [modoEdicao, ehSessaoComercio]);

  // Campos da aba Publicação (pré-preenchidos quando editando uma publicação existente)
  const [pubTitulo, setPubTitulo] = useState(publicacaoEditando?.titulo || '');
  const [pubDescricao, setPubDescricao] = useState(publicacaoEditando?.texto || '');
  const [pubCategoria, setPubCategoria] = useState(publicacaoEditando?.categoria || '');
  const [pubMidiaTipo, setPubMidiaTipo] = useState<'foto' | 'video' | 'nenhum'>(
    publicacaoEditando?.midiaTipo || 'nenhum'
  );
  const [pubMidiaUrl, setPubMidiaUrl] = useState(
    publicacaoEditando?.midiaUrl || publicacaoEditando?.videoUrl || ''
  );

  // Campos da aba Anúncio de Comércio
  const ehContaComercial =
    Boolean(planoAtivo) ||
    usuarioLogado.tipo === 'Comercio' ||
    usuarioLogado.tipo === 'Colunista';
  const [comNome, setComNome] = useState(ehContaComercial ? usuarioLogado.nome || '' : '');
  const [comWhatsapp, setComWhatsapp] = useState(
    ehContaComercial ? usuarioLogado.whatsapp || '' : ''
  );
  const [comCategoria, setComCategoria] = useState('');
  const [comTitulo, setComTitulo] = useState(rascunhoInicial?.titulo || '');
  const [comPreco, setComPreco] = useState(rascunhoInicial?.precoPromocao || '');
  const [comDescricao, setComDescricao] = useState(rascunhoInicial?.texto || '');
  const [comMidiaTipo, setComMidiaTipo] = useState<'foto' | 'video' | 'nenhum'>('nenhum');
  const [comMidiaUrl, setComMidiaUrl] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const limiteBannersMesPadrao = planoAtivo === 'rubi' ? 30 : 10;
  const [bannersRestantes, setBannersRestantes] = useState<number>(limiteBannersMesPadrao);
  const [limiteBannersMes, setLimiteBannersMes] = useState<number>(limiteBannersMesPadrao);
  const [bannersNoMes, setBannersNoMes] = useState<number>(0);
  const [gerandoBannerIA, setGerandoBannerIA] = useState(false);
  const [modalBannerAberto, setModalBannerAberto] = useState(false);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState('');
  const [variacaoBanner, setVariacaoBanner] = useState(1);
  const [fotoOriginalEnviada, setFotoOriginalEnviada] = useState<string>('');

  useEffect(() => {
    if (temPlanoAtivo && tokenUsuario) {
      void (async () => {
        try {
          const resp = await fetch('/api/planos/cota-banners', {
            headers: {
              'X-Requested-With': 'XMLHttpRequest',
              Authorization: `Bearer ${tokenUsuario}`,
            },
          });
          if (resp.ok) {
            const data = (await resp.json().catch(() => ({}))) as {
              bannersRestantes?: number;
              limiteMensal?: number;
              bannersNoMes?: number;
            };
            if (typeof data.bannersRestantes === 'number') {
              setBannersRestantes(data.bannersRestantes);
              setLimiteBannersMes(data.limiteMensal || limiteBannersMesPadrao);
              setBannersNoMes(data.bannersNoMes || 0);
            }
          }
        } catch {
          // silêncio em offline
        }
      })();
    }
  }, [temPlanoAtivo, tokenUsuario, limiteBannersMesPadrao]);

  const gerarBannerComIA = async (proximaVariacao?: number) => {
    if (!temPlanoAtivo) {
      setErro('Gerar banner com IA é exclusivo para Plano Ouro ou Rubi ativo confirmado pelo ADM.');
      return;
    }

    if (bannersRestantes <= 0) {
      setErro(
        `Você atingiu o limite de ${limiteBannersMes} banners com IA este mês (${
          planoAtivo === 'rubi' ? 'Plano Rubi: 30/mês' : 'Plano Ouro: 10/mês'
        }). Você pode continuar publicando seus anúncios usando sua própria foto!`
      );
      return;
    }

    const nomeCom = comNome.trim() || usuarioLogado.nome;
    const titCom = comTitulo.trim();
    const descCom = comDescricao.trim();

    if (!nomeCom && !titCom && !descCom) {
      setErro('Preencha ao menos o nome do comércio, título e descrição para a IA criar seu banner.');
      return;
    }

    setGerandoBannerIA(true);
    setErro('');

    const variacaoAlvo = typeof proximaVariacao === 'number' ? proximaVariacao : variacaoBanner;

    try {
      const fotoLogoAlvo =
        comMidiaTipo === 'foto' && comMidiaUrl && comMidiaUrl.startsWith('data:image/')
          ? comMidiaUrl
          : fotoOriginalEnviada || undefined;

      const resp = await fetch('/api/planos/gerar-banner-ia', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(tokenUsuario ? { Authorization: `Bearer ${tokenUsuario}` } : {}),
        },
        body: JSON.stringify({
          comercioNome: nomeCom,
          categoria: comCategoria || undefined,
          titulo: titCom || undefined,
          descricao: descCom || undefined,
          preco: comPreco.trim() || undefined,
          whatsapp: comWhatsapp.trim() || usuarioLogado.whatsapp || undefined,
          fotoLogo: fotoLogoAlvo,
          plano: planoAtivo,
          variacao: variacaoAlvo,
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        comercioNome?: string;
        categoria?: string;
        titulo?: string;
        subtitulo?: string;
        precoDestaque?: string;
        chamadaWhatsapp?: string;
        whatsapp?: string;
        selo?: string;
        bannersRestantes?: number;
        limiteMensal?: number;
        bannersNoMes?: number;
      };

      if (!resp.ok) {
        throw new Error(data.erro || 'Não foi possível gerar o banner com IA.');
      }

      if (typeof data.bannersRestantes === 'number') {
        setBannersRestantes(data.bannersRestantes);
        setBannersNoMes(data.bannersNoMes || 0);
        setLimiteBannersMes(data.limiteMensal || limiteBannersMes);
      } else {
        setBannersRestantes((ant) => Math.max(0, ant - 1));
      }

      const dataUrlBanner = await desenharBannerComercioIA({
        comercioNome: data.comercioNome || nomeCom,
        categoria: data.categoria || comCategoria || 'Comércios',
        titulo: data.titulo || titCom || 'Oferta Especial!',
        subtitulo: data.subtitulo || descCom || 'Venha conferir nossas ofertas em Indaiatuba.',
        precoPromocao: data.precoDestaque || comPreco.trim() || undefined,
        chamadaWhatsapp: data.chamadaWhatsapp || 'Chame no WhatsApp agora mesmo!',
        whatsapp: data.whatsapp || comWhatsapp.trim() || usuarioLogado.whatsapp || '',
        plano: planoAtivo || 'ouro',
        fotoLogo: fotoLogoAlvo,
        selo: data.selo,
        variacao: variacaoAlvo,
      });

      if (!dataUrlBanner) {
        throw new Error('Falha ao renderizar a imagem do banner.');
      }

      setBannerPreviewUrl(dataUrlBanner);
      setVariacaoBanner(variacaoAlvo);
      setModalBannerAberto(true);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Erro ao gerar banner com IA. Seus dados continuam preenchidos no formulário.'
      );
    } finally {
      setGerandoBannerIA(false);
    }
  };

  const aoUsarBanner = () => {
    if (!fotoOriginalEnviada && comMidiaTipo === 'foto' && comMidiaUrl) {
      setFotoOriginalEnviada(comMidiaUrl);
    }
    setComMidiaTipo('foto');
    setComMidiaUrl(bannerPreviewUrl);
    setModalBannerAberto(false);
  };

  const aoGerarOutro = () => {
    const proxima = variacaoBanner + 1;
    void gerarBannerComIA(proxima);
  };

  const aoCancelarBanner = () => {
    setModalBannerAberto(false);
  };

  const ehArquivoVideoSelecionado = (arq: File): boolean =>
    arq.type.startsWith('video/') ||
    /\.(mp4|mov|webm|m4v|avi|mkv|3gp|ogv)$/i.test(arq.name || '');

  const selecionarArquivoPublicacao = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (ehArquivoVideoSelecionado(arq) && ehPlanoOuroSomenteFoto) {
      setErro('Vídeo exclusivo do Plano Rubi.');
      return;
    }
    try {
      if (ehArquivoVideoSelecionado(arq)) {
        const url = await lerVideoComoDataUrl(arq);
        setPubMidiaTipo('video');
        setPubMidiaUrl(url);
      } else {
        const url = await lerImagemComprimida(arq);
        setPubMidiaTipo('foto');
        setPubMidiaUrl(url);
      }
      setErro('');
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : ehPlanoOuroSomenteFoto
          ? 'Erro ao carregar foto.'
          : 'Erro ao carregar foto ou vídeo.'
      );
    }
  };

  const selecionarArquivoComercio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (ehArquivoVideoSelecionado(arq) && ehPlanoOuroSomenteFoto) {
      setErro('Vídeo exclusivo do Plano Rubi.');
      return;
    }
    try {
      if (ehArquivoVideoSelecionado(arq)) {
        const url = await lerVideoComoDataUrl(arq);
        setComMidiaTipo('video');
        setComMidiaUrl(url);
      } else {
        const url = await lerImagemComprimida(arq);
        setComMidiaTipo('foto');
        setComMidiaUrl(url);
        setFotoOriginalEnviada(url);
      }
      setErro('');
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : ehPlanoOuroSomenteFoto
          ? 'Erro ao carregar foto.'
          : 'Erro ao carregar foto ou vídeo.'
      );
    }
  };

  const enviarPublicacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      ehPlanoOuroSomenteFoto &&
      (pubMidiaTipo === 'video' || pubMidiaUrl.startsWith('data:video/'))
    ) {
      setErro('Vídeo exclusivo do Plano Rubi.');
      return;
    }
    if (!pubTitulo.trim() && !modoEdicao) {
      setErro('Digite um título para a sua publicação.');
      return;
    }
    if (!pubDescricao.trim()) {
      setErro('Escreva uma descrição para a sua publicação.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      if (modoEdicao && publicacaoEditando && onSalvarEdicao) {
        await onSalvarEdicao(publicacaoEditando.id, {
          titulo: pubTitulo.trim(),
          texto: pubDescricao.trim(),
          categoria: pubCategoria || undefined,
          midiaTipo: pubMidiaUrl ? pubMidiaTipo : 'nenhum',
          midiaUrl: pubMidiaUrl,
        });
        return;
      }
      await onPublicarAnuncio({
        modoPublicacao: 'publicacao',
        autorNome: usuarioLogado.nome,
        categoria: pubCategoria || undefined,
        titulo: pubTitulo.trim(),
        texto: pubDescricao.trim(),
        midiaTipo: pubMidiaUrl ? pubMidiaTipo : 'nenhum',
        midiaUrl: pubMidiaUrl,
      });
      setPubTitulo('');
      setPubDescricao('');
      setPubCategoria('');
      setPubMidiaUrl('');
      setPubMidiaTipo('nenhum');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar publicação no Portal.');
    } finally {
      setSalvando(false);
    }
  };

  const enviarAnuncioComercio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ehSessaoComercio || !temPlanoAtivo) {
      setErro('É necessário entrar como Comércio com plano ativo confirmado pelo ADM para criar anúncio.');
      return;
    }
    if (
      ehPlanoOuroSomenteFoto &&
      (comMidiaTipo === 'video' || comMidiaUrl.startsWith('data:video/'))
    ) {
      setErro('Vídeo exclusivo do Plano Rubi.');
      return;
    }
    if (!comNome.trim() || !comWhatsapp.trim() || !comTitulo.trim() || !comDescricao.trim()) {
      setErro('Preencha nome do comércio, WhatsApp, título e descrição.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await onPublicarAnuncio({
        modoPublicacao: 'comercio',
        autorNome: comNome.trim(),
        categoria: comCategoria || undefined,
        whatsapp: comWhatsapp.trim(),
        titulo: comTitulo.trim(),
        texto: comDescricao.trim(),
        precoPromocao: comPreco.trim() || undefined,
        midiaTipo: comMidiaUrl ? comMidiaTipo : 'nenhum',
        midiaUrl: comMidiaUrl,
      });
      setComNome('');
      setComWhatsapp('');
      setComCategoria('');
      setComTitulo('');
      setComPreco('');
      setComDescricao('');
      setComMidiaUrl('');
      setComMidiaTipo('nenhum');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao publicar anúncio.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <BarraVoltar
        titulo={modoEdicao ? 'Editar Publicação' : 'Postar no Portal'}
        subtitulo={
          modoEdicao
            ? 'Altere os dados abaixo sem perder visualizações, curtidas, comentários ou pontos'
            : '1ª postagem do dia vale 50 pontos e cada 100 visualizações válidas valem 20 pontos'
        }
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-3 sm:px-4 space-y-4">
        {/* 2 opções bem grandes no topo (ocultas ao editar ou quando Comércio ainda não pagou plano) */}
        {!modoEdicao && (!ehSessaoComercio || temPlanoAtivo) && (
          <div
            role="tablist"
            aria-label="Escolha o tipo de postagem"
            className="grid grid-cols-2 gap-2.5 bg-white p-2 rounded-2xl border-2 border-slate-200 shadow-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'publicacao'}
              onClick={() => {
                setAba('publicacao');
                setErro('');
              }}
              className={`min-h-[60px] px-3 py-3 rounded-xl text-base sm:text-lg font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                aba === 'publicacao'
                  ? 'bg-emerald-700 text-white shadow-md'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              <Camera className="w-5 h-5 shrink-0" />
              <span>Publicação</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={aba === 'comercio'}
              onClick={() => {
                setAba('comercio');
                setErro('');
              }}
              className={`min-h-[60px] px-3 py-3 rounded-xl text-sm sm:text-base font-black flex items-center justify-center gap-2 transition-all cursor-pointer leading-tight ${
                aba === 'comercio'
                  ? 'bg-amber-400 text-slate-950 shadow-md border border-amber-500'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              <Store className="w-5 h-5 shrink-0" />
              <span>Anúncio de Comércio</span>
            </button>
          </div>
        )}

        {(aba === 'publicacao' && (!ehSessaoComercio || temPlanoAtivo || modoEdicao)) ? (
          <form
            onSubmit={enviarPublicacao}
            className="bg-white border-2 border-emerald-600/30 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5"
          >
            {/* Autor automático usando nome e foto do usuário logado */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <AvatarUsuario nome={usuarioLogado.nome} foto={usuarioLogado.foto} tamanho="md" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-800">Publicando como</p>
                <p className="text-base sm:text-lg font-black text-slate-950 truncate">
                  {usuarioLogado.nome}
                </p>
              </div>
            </div>

            {/* Botão grande Adicionar Foto (Ouro) ou Foto ou Vídeo (Rubi/Monetizador) */}
            <div className="space-y-3">
              <label className="w-full min-h-[76px] px-5 py-4 rounded-2xl border-2 border-dashed border-emerald-600 bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-950 text-base sm:text-lg font-black flex items-center justify-center gap-3 cursor-pointer transition-colors text-center">
                <Camera className="w-7 h-7 text-emerald-700 shrink-0" />
                <span>
                  {pubMidiaUrl
                    ? ehPlanoOuroSomenteFoto
                      ? 'Trocar Foto'
                      : 'Trocar Foto ou Vídeo'
                    : ehPlanoOuroSomenteFoto
                    ? 'Adicionar Foto'
                    : 'Adicionar Foto ou Vídeo'}
                </span>
                <input
                  type="file"
                  accept={ehPlanoOuroSomenteFoto ? 'image/*' : 'image/*,video/*'}
                  onChange={selecionarArquivoPublicacao}
                  className="hidden"
                />
              </label>

              {pubMidiaUrl && (
                <div className="space-y-2">
                  {pubMidiaTipo === 'foto' ? (
                    <img
                      src={pubMidiaUrl}
                      alt="Prévia da publicação"
                      className="w-full max-h-72 object-contain bg-[#0B3D24] rounded-2xl border border-slate-200"
                    />
                  ) : (
                    <video
                      src={pubMidiaUrl}
                      controls
                      playsInline
                      className="w-full max-h-72 rounded-2xl bg-black border border-slate-200"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setPubMidiaUrl('');
                      setPubMidiaTipo('nenhum');
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remover {pubMidiaTipo === 'video' ? 'vídeo' : 'foto'}</span>
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                Título *
              </label>
              <input
                type="text"
                value={pubTitulo}
                onChange={(e) => setPubTitulo(e.target.value)}
                placeholder="Ex: Novidade no meu bairro!"
                maxLength={140}
                className="w-full min-h-[54px] px-4 rounded-2xl border-2 border-slate-300 focus:border-emerald-600 focus:outline-none text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                Descrição *
              </label>
              <textarea
                rows={4}
                value={pubDescricao}
                onChange={(e) => setPubDescricao(e.target.value)}
                placeholder="Conte o que você quer compartilhar com o pessoal de Indaiatuba..."
                maxLength={1200}
                className="w-full p-4 rounded-2xl border-2 border-slate-300 focus:border-emerald-600 focus:outline-none text-base text-slate-950"
              />
            </div>

            <div>
              <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                Categoria (opcional)
              </label>
              <select
                value={pubCategoria}
                onChange={(e) => setPubCategoria(e.target.value)}
                className="w-full min-h-[54px] px-4 rounded-2xl border-2 border-slate-300 focus:border-emerald-600 focus:outline-none text-base text-slate-950 bg-white"
              >
                <option value="">Sem categoria (opcional)</option>
                {CATEGORIAS_COMERCIO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {erro && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm sm:text-base font-bold text-red-700">
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[60px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-lg sm:text-xl font-black shadow-md cursor-pointer disabled:opacity-60"
            >
              {salvando
                ? modoEdicao
                  ? 'Salvando alterações...'
                  : 'Publicando...'
                : modoEdicao
                ? 'Salvar Alterações'
                : 'Publicar'}
            </button>
          </form>
        ) : !ehSessaoComercio ? (
          <div className="bg-white border-2 border-slate-300 rounded-3xl p-6 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-black text-slate-950">
                Acesso exclusivo para Comércio com plano ativo
              </h3>
              <p className="text-sm sm:text-base text-slate-700 font-medium">
                Entre como Comércio ou faça cadastro e assine um plano para liberar a criação de anúncio.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {onIrEntrarComercio && (
                <button
                  type="button"
                  onClick={onIrEntrarComercio}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Store className="w-5 h-5 text-amber-300" />
                  <span>Entrar como Comércio</span>
                </button>
              )}
              {onIrPlanos && (
                <button
                  type="button"
                  onClick={onIrPlanos}
                  className="min-h-[48px] px-5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown className="w-5 h-5" />
                  <span>Fazer cadastro e assinar plano</span>
                </button>
              )}
            </div>
          </div>
        ) : verificandoPlano && !temPlanoAtivo ? (
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-8 shadow-sm text-center space-y-2">
            <Clock className="w-7 h-7 text-amber-600 mx-auto" />
            <p className="text-base font-black text-slate-950">
              Verificando seu plano ativo...
            </p>
          </div>
        ) : !temPlanoAtivo ? (
          <div className="bg-white border-2 border-amber-400 rounded-3xl p-6 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              {pedidoPlanoStatus === 'aguardando_pagamento' ||
              pedidoPlanoStatus === 'pendente' ? (
                <Clock className="w-6 h-6" />
              ) : (
                <Lock className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-black text-slate-950">
                {pedidoPlanoStatus === 'aguardando_pagamento' ||
                pedidoPlanoStatus === 'pendente'
                  ? 'Plano aguardando confirmação do ADM'
                  : 'Assine um plano para criar anúncio'}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 font-medium">
                {pedidoPlanoStatus === 'aguardando_pagamento' ||
                pedidoPlanoStatus === 'pendente'
                  ? 'Pedido registrado, pague e aguarde confirmação do ADM para liberar a criação.'
                  : 'Sua conta de Comércio ainda não possui plano ativo (ou o plano venceu). Assine o Plano Ouro ou Rubi e aguarde a confirmação do ADM para liberar a criação.'}
              </p>
            </div>
            {onIrPlanos && (
              <button
                type="button"
                onClick={onIrPlanos}
                className="min-h-[48px] px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gem className="w-5 h-5 text-amber-300" />
                <span>Ver planos e status</span>
              </button>
            )}
          </div>
        ) : (
          <form
            onSubmit={enviarAnuncioComercio}
            className="bg-white border-2 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
          >
            {(planoAtivo === 'ouro' || planoAtivo === 'rubi') && tokenUsuario && (
              <PlanoCriativoStudio
                planoAtivo={planoAtivo}
                tokenUsuario={tokenUsuario}
                comercioNome={comNome || usuarioLogado.nome}
                categoria={comCategoria || 'Comércios'}
                tituloAtual={comTitulo}
                precoAtual={comPreco}
                descricaoAtual={comDescricao}
                catalogoInicial={catalogoInicial}
                onAplicarMidia={(tipo, dataUrl) => {
                  setComMidiaTipo(tipo);
                  setComMidiaUrl(dataUrl);
                }}
                onAplicarTextoSeVazio={(sugestao) => {
                  setComTitulo((atual) => atual.trim() || sugestao.titulo);
                  setComPreco((atual) => atual.trim() || sugestao.preco);
                  setComDescricao((atual) => atual.trim() || sugestao.descricao);
                }}
                onInserirTextoCatalogo={(textoCatalogo) => {
                  setComDescricao((atual) =>
                    atual.trim() ? `${atual.trim()}\n\n${textoCatalogo}` : textoCatalogo
                  );
                }}
                onCatalogoSalvo={onCatalogoSalvo}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                  Nome do comércio *
                </label>
                <input
                  type="text"
                  value={comNome}
                  onChange={(e) => setComNome(e.target.value)}
                  placeholder="Digite o nome do seu comércio"
                  className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                  WhatsApp *
                </label>
                <input
                  type="tel"
                  value={comWhatsapp}
                  onChange={(e) => setComWhatsapp(e.target.value)}
                  placeholder="Digite o número com DDD"
                  className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                  Título *
                </label>
                <input
                  type="text"
                  value={comTitulo}
                  onChange={(e) => setComTitulo(e.target.value)}
                  placeholder="Digite o título da oferta"
                  className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950"
                />
              </div>
              <div>
                <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                  Preço ou Promoção
                </label>
                <input
                  type="text"
                  value={comPreco}
                  onChange={(e) => setComPreco(e.target.value)}
                  placeholder="Ex: R$ 49,90 ou 20% de desconto"
                  className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                Categoria (opcional)
              </label>
              <select
                value={comCategoria}
                onChange={(e) => setComCategoria(e.target.value)}
                className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950 bg-white"
              >
                <option value="">Escolha uma categoria (opcional)</option>
                {CATEGORIAS_COMERCIO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="w-full min-h-[70px] px-5 py-3.5 rounded-2xl border-2 border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-slate-950 text-base font-black flex items-center justify-center gap-3 cursor-pointer transition-colors text-center">
                <Camera className="w-6 h-6 text-amber-700 shrink-0" />
                <span>
                  {comMidiaUrl
                    ? ehPlanoOuroSomenteFoto
                      ? 'Trocar Foto'
                      : 'Trocar Foto ou Vídeo'
                    : ehPlanoOuroSomenteFoto
                    ? 'Adicionar Foto'
                    : 'Adicionar Foto ou Vídeo'}
                </span>
                <input
                  type="file"
                  accept={ehPlanoOuroSomenteFoto ? 'image/*' : 'image/*,video/*'}
                  onChange={selecionarArquivoComercio}
                  className="hidden"
                />
              </label>
              {comMidiaUrl && (
                <div className="space-y-2">
                  {comMidiaTipo === 'foto' ? (
                    <img
                      src={comMidiaUrl}
                      alt="Prévia do anúncio"
                      className="w-full max-h-64 object-contain bg-[#0B3D24] rounded-2xl border border-slate-200"
                    />
                  ) : (
                    <video
                      src={comMidiaUrl}
                      controls
                      playsInline
                      className="w-full max-h-64 rounded-2xl bg-black border border-slate-200"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setComMidiaUrl('');
                      setComMidiaTipo('nenhum');
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remover {comMidiaTipo === 'video' ? 'vídeo' : 'foto'}</span>
                  </button>
                  {fotoOriginalEnviada && comMidiaUrl !== fotoOriginalEnviada && (
                    <button
                      type="button"
                      onClick={() => {
                        setComMidiaTipo('foto');
                        setComMidiaUrl(fotoOriginalEnviada);
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Voltar para foto original</span>
                    </button>
                  )}
                </div>
              )}

              {/* Botão Gerar banner com IA (abaixo de Adicionar Foto) */}
              {temPlanoAtivo ? (
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => void gerarBannerComIA()}
                    disabled={gerandoBannerIA}
                    className="w-full min-h-[54px] px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:from-amber-500 hover:to-amber-500 text-slate-950 font-black text-sm sm:text-base flex items-center justify-between gap-2 shadow-xs cursor-pointer disabled:opacity-60 transition-all border border-amber-600/30"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-slate-950 shrink-0" />
                      <span>{gerandoBannerIA ? 'Criando banner com IA...' : 'Gerar banner com IA'}</span>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-full bg-slate-950/15 text-slate-950 tabular-nums">
                      Restam {bannersRestantes} este mês
                    </span>
                  </button>
                  <p className="text-xs text-slate-600 px-1 font-medium">
                    Cria um banner profissional com o nome da sua empresa, oferta e sua logo/foto preservada.
                  </p>
                </div>
              ) : (
                <div className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-slate-100 border border-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Gerar banner com IA · Exclusivo Plano Ouro ou Rubi</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    Assine um plano
                  </span>
                </div>
              )}
            </div>

            {/* Modal de Prévia do Banner Gerado com IA */}
            {modalBannerAberto && bannerPreviewUrl && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-modal-banner"
                className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
              >
                <div className="bg-white rounded-3xl max-w-xl w-full p-4 sm:p-6 space-y-4 shadow-2xl border-2 border-amber-400 my-auto animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                        <h3 id="titulo-modal-banner" className="text-lg sm:text-xl font-black text-slate-950">
                          Prévia do Banner com IA
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-0.5">
                        {comNome || usuarioLogado.nome} · {planoAtivo === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}
                      </p>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 shrink-0 tabular-nums">
                      Restam {bannersRestantes} este mês
                    </span>
                  </div>

                  {/* Imagem do banner renderizada */}
                  <div className="rounded-2xl overflow-hidden border border-slate-300 bg-slate-900 shadow-inner flex items-center justify-center">
                    <img
                      src={bannerPreviewUrl}
                      alt="Prévia do Banner gerado com IA"
                      className="w-full max-h-[380px] object-contain rounded-2xl"
                    />
                  </div>

                  {/* 3 Botões de Ação Exigidos: Usar este banner, Gerar outro e Cancelar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={aoUsarBanner}
                      className="min-h-[48px] px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Usar este banner</span>
                    </button>

                    <button
                      type="button"
                      onClick={aoGerarOutro}
                      disabled={gerandoBannerIA}
                      className="min-h-[48px] px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm sm:text-base font-black inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60 transition-colors"
                    >
                      <RefreshCw className={`w-4 h-4 shrink-0 ${gerandoBannerIA ? 'animate-spin' : ''}`} />
                      <span>{gerandoBannerIA ? 'Gerando...' : 'Gerar outro'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={aoCancelarBanner}
                      className="min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4 shrink-0" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-base font-extrabold text-slate-900 mb-1.5">
                Descrição *
              </label>
              <textarea
                rows={4}
                value={comDescricao}
                onChange={(e) => setComDescricao(e.target.value)}
                placeholder="Descreva os detalhes da oferta, entrega ou horário de atendimento..."
                className="w-full p-4 rounded-2xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-base text-slate-950"
              />
            </div>

            {erro && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm sm:text-base font-bold text-red-700">
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={salvando}
              className="w-full min-h-[60px] rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-lg sm:text-xl font-black shadow-md cursor-pointer disabled:opacity-60"
            >
              {salvando ? 'Publicando anúncio...' : 'Publicar Anúncio'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const ModalAnuncio: React.FC<{
  comercio: Comercio | null;
  autoPlayVideo?: boolean;
  onFechar: () => void;
  onVerCatalogo?: (comercio: Comercio) => void;
}> = ({ comercio, autoPlayVideo = false, onFechar, onVerCatalogo }) => {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const videoBoxRef = React.useRef<HTMLDivElement | null>(null);
  const [mudoVideo, setMudoVideo] = useState(false);
  const [erroVideo, setErroVideo] = useState(false);

  const srcVideoPrincipal =
    comercio?.videoRubi?.streamUrl || comercio?.videoRubi?.videoUrl || '';
  const urlVideoTemporaria =
    Boolean(srcVideoPrincipal) &&
    (srcVideoPrincipal.toLowerCase().startsWith('blob:') ||
      srcVideoPrincipal.toLowerCase().includes('/api/planos/video-rubi/'));
  const videoInvalidoModal =
    Boolean(comercio?.videoRubi?.videoInvalido) ||
    urlVideoTemporaria ||
    erroVideo ||
    !srcVideoPrincipal;

  useEffect(() => {
    setErroVideo(false);
  }, [comercio?.id, srcVideoPrincipal]);

  useEffect(() => {
    if (!comercio || videoInvalidoModal || !autoPlayVideo) return;
    setMudoVideo(false);
    const timer = window.setTimeout(() => {
      videoBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const el = videoRef.current;
      if (!el) return;
      el.muted = false;
      el.defaultMuted = false;
      el.removeAttribute('muted');
      el.volume = 1;
      const prom = el.play();
      if (prom && typeof prom.catch === 'function') {
        prom.catch(() => {
          // Alguns navegadores exigem novo toque no Play
        });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [comercio?.id, srcVideoPrincipal, videoInvalidoModal, autoPlayVideo]);

  if (!comercio) return null;
  const temCatalogo = Array.isArray(comercio.catalogo) && comercio.catalogo.length > 0;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 bg-slate-900 overflow-hidden">
          <EmpresaFotoOuIniciais
            foto={comercio.foto}
            nome={comercio.nome}
            modo="card"
            mostrarNomeAbaixo
          />
          <button
            type="button"
            onClick={onFechar}
            className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/85 cursor-pointer"
            aria-label="Fechar anúncio"
          >
            <X className="w-5 h-5" />
          </button>
          {(comercio.planoDestaque === 'ouro' || comercio.planoDestaque === 'rubi') && (
            <span
              className={`absolute top-3 left-3 z-20 px-3 py-1 rounded-lg text-xs font-black inline-flex items-center gap-1.5 shadow-md ${
                comercio.planoDestaque === 'rubi'
                  ? 'bg-rose-700 text-white'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              {comercio.planoDestaque === 'rubi' ? (
                <Gem className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Crown className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{comercio.planoDestaque === 'rubi' ? 'Plano Rubi' : 'Plano Ouro'}</span>
            </span>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-3">
          <div>
            <p className="text-sm font-bold text-emerald-800">
              {comercio.categoria} · {comercio.bairro}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
              {corrigirMarcaIndaiaNews(comercio.nome)}
            </h3>
          </div>

          {comercio.anuncioTitulo && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-base font-extrabold text-slate-950">
                  <TextoComLinks texto={corrigirMarcaIndaiaNews(comercio.anuncioTitulo)} />
                </p>
                {comercio.anuncioPreco && (
                  <span className="text-base font-extrabold text-emerald-900 tabular-nums shrink-0">
                    {comercio.anuncioPreco}
                  </span>
                )}
              </div>
              {comercio.anuncioTexto && (
                <p className="text-sm sm:text-base text-slate-800 whitespace-pre-line break-words">
                  <TextoComLinks texto={corrigirMarcaIndaiaNews(comercio.anuncioTexto)} />
                </p>
              )}
            </div>
          )}

          <p className="text-base text-slate-800 leading-relaxed whitespace-pre-line break-words">
            <TextoComLinks texto={corrigirMarcaIndaiaNews(comercio.descricao)} />
          </p>

          <p className="text-sm text-slate-700 font-medium flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-800 shrink-0" />
            <span>{comercio.endereco}</span>
          </p>
          {comercio.horarioFuncionamento && (
            <p className="text-sm text-emerald-800 font-semibold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Horário: {comercio.horarioFuncionamento}</span>
            </p>
          )}

          {comercio.videoRubi && (
            <div
              ref={videoBoxRef}
              className="rounded-2xl bg-slate-950 border border-rose-500/60 overflow-hidden space-y-2 p-2.5"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-black uppercase tracking-wide text-amber-300 inline-flex items-center gap-1.5">
                  <Video className="w-4 h-4 shrink-0" />
                  <span>Vídeo Plano Rubi</span>
                </span>
                {!videoInvalidoModal && (
                  <button
                    type="button"
                    onClick={() => {
                      const proximo = !mudoVideo;
                      setMudoVideo(proximo);
                      const el = videoRef.current;
                      if (el) {
                        el.muted = proximo;
                        el.defaultMuted = proximo;
                        if (proximo) {
                          el.setAttribute('muted', '');
                        } else {
                          el.removeAttribute('muted');
                          el.volume = 1;
                        }
                      }
                    }}
                    className="min-h-[28px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {mudoVideo ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Mudo</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Som ligado</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              {videoInvalidoModal ? (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-center space-y-1.5">
                  <p className="text-sm font-extrabold text-slate-900">
                    Vídeo antigo indisponível
                  </p>
                  <p className="text-xs text-slate-700">
                    {comercio.videoRubi.avisoVideoInvalido ||
                      'Este vídeo foi salvo em um endereço antigo ou temporário e não abre mais. Gere e publique o vídeo novamente no painel Plano Rubi.'}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center bg-black rounded-xl overflow-hidden">
                  <video
                    ref={videoRef}
                    key={comercio.videoRubi?.id || srcVideoPrincipal}
                    src={srcVideoPrincipal}
                    poster={comercio.videoRubi?.posterUrl}
                    controls
                    autoPlay={autoPlayVideo}
                    playsInline
                    preload="auto"
                    onVolumeChange={(ev) => {
                      const el = ev.currentTarget;
                      setMudoVideo(el.muted || el.volume === 0);
                    }}
                    onError={() => {
                      setErroVideo(true);
                    }}
                    className="max-h-[380px] w-auto object-contain bg-black"
                  />
                </div>
              )}
            </div>
          )}

          {temCatalogo && onVerCatalogo && (
            <button
              type="button"
              onClick={() => onVerCatalogo(comercio)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>Ver Catálogo ({comercio.catalogo!.length})</span>
            </button>
          )}

          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={onFechar}
              className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-950 text-base font-bold cursor-pointer"
            >
              Voltar
            </button>
            <a
              href={formatarWhatsappLink(
                comercio.whatsapp,
                `Olá! Vi o anúncio de ${corrigirMarcaIndaiaNews(comercio.nome)} no INDAIÁ NEWS — Portal de Indaiatuba.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-bold inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Chamar no WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
