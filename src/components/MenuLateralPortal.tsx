import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Briefcase,
  Building2,
  Car,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Dumbbell,
  FileText,
  Film,
  Flower2,
  GraduationCap,
  Handshake,
  Home,
  Hotel,
  Instagram,
  LogOut,
  Megaphone,
  MessageCircle,
  Newspaper,
  PawPrint,
  Pill,
  Scissors,
  Search,
  Share2,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Sofa,
  Sparkles,
  Stethoscope,
  Store,
  Ticket,
  User,
  Utensils,
  Video,
  Wine,
  Wrench,
  X,
} from 'lucide-react';
import { IndaNewsLogo } from './IndaNewsLogo';

export interface FiltroGuiaComercial {
  id: string;
  rotulo: string;
  palavrasChave: string[];
}

interface SubcategoriaGuia {
  id: string;
  rotulo: string;
  palavrasChave: string[];
}

interface CategoriaGuiaItem {
  id: string;
  rotulo: string;
  icone: React.ComponentType<{ className?: string }>;
  palavrasChave: string[];
  subcategorias?: SubcategoriaGuia[];
}

export const CATEGORIAS_GUIA_COMERCIAL: CategoriaGuiaItem[] = [
  {
    id: 'restaurantes',
    rotulo: 'Restaurantes',
    icone: Utensils,
    palavrasChave: [
      'restaurante',
      'restaurantes',
      'marmita',
      'marmitas',
      'pizzaria',
      'pizzarias',
      'lanchonete',
      'lanchonetes',
      'lanche',
      'lanches',
      'hamburguer',
      'hamburgueria',
      'japones',
      'japonês',
      'sushi',
      'sorvete',
      'sorveteria',
      'acai',
      'açaí',
      'comida',
      'gastronomia',
      'refeicao',
      'refeição',
    ],
    subcategorias: [
      {
        id: 'comida_brasileira',
        rotulo: 'Comida Brasileira e Self-Service',
        palavrasChave: [
          'restaurante',
          'brasileira',
          'self-service',
          'self service',
          'marmita',
          'marmitex',
          'pf',
          'almoço',
          'almoco',
          'caseira',
        ],
      },
      {
        id: 'pizzarias',
        rotulo: 'Pizzarias',
        palavrasChave: ['pizzaria', 'pizzarias', 'pizza', 'esfiha'],
      },
      {
        id: 'hamburguerias',
        rotulo: 'Hamburguerias e Lanchonetes',
        palavrasChave: [
          'hamburguer',
          'hamburgueria',
          'lanchonete',
          'lanchonetes',
          'lanche',
          'lanches',
          'burger',
          'hot dog',
          'salgado',
          'pastel',
        ],
      },
      {
        id: 'japones',
        rotulo: 'Japonês',
        palavrasChave: ['japones', 'japonês', 'sushi', 'temaki', 'oriental', 'yakisoba'],
      },
      {
        id: 'sorveterias',
        rotulo: 'Sorveterias e Açaí',
        palavrasChave: ['sorvete', 'sorveteria', 'acai', 'açaí', 'gelato', 'picolé', 'picole'],
      },
    ],
  },
  {
    id: 'hospedagem',
    rotulo: 'Hospedagem',
    icone: Hotel,
    palavrasChave: ['hospedagem', 'hotel', 'hoteis', 'hotéis', 'pousada', 'flat', 'hostel'],
  },
  {
    id: 'comercio_lojas',
    rotulo: 'Comércio e Lojas',
    icone: ShoppingBag,
    palavrasChave: ['comercio', 'comércio', 'loja', 'lojas', 'variedades', 'presentes', 'papelaria'],
  },
  {
    id: 'beleza_estetica',
    rotulo: 'Beleza e Estética',
    icone: Scissors,
    palavrasChave: [
      'beleza',
      'estetica',
      'estética',
      'salao',
      'salão',
      'salões de beleza',
      'barbearia',
      'barbearias',
      'cabeleireiro',
      'manicure',
      'unha',
      'sobrancelha',
      'cilios',
      'cílios',
      'depilacao',
      'depilação',
    ],
  },
  {
    id: 'limpeza_conservacao',
    rotulo: 'Limpeza e Conservação',
    icone: Sparkles,
    palavrasChave: [
      'limpeza',
      'conservacao',
      'conservação',
      'diarista',
      'faxina',
      'dedetizacao',
      'dedetização',
      'higienizacao',
      'higienização',
      'lavanderia',
    ],
  },
  {
    id: 'pets',
    rotulo: 'Pets',
    icone: PawPrint,
    palavrasChave: ['pet', 'pets', 'petshop', 'veterinario', 'veterinário', 'banho e tosa', 'racao', 'ração'],
  },
  {
    id: 'educacao_aulas',
    rotulo: 'Educação e Aulas',
    icone: GraduationCap,
    palavrasChave: [
      'educacao',
      'educação',
      'aula',
      'aulas',
      'curso',
      'cursos',
      'escola',
      'colegio',
      'colégio',
      'idioma',
      'ingles',
      'inglês',
      'faculdade',
      'reforco',
      'reforço',
    ],
  },
  {
    id: 'servicos_profissionais',
    rotulo: 'Serviços e Profissionais',
    icone: Wrench,
    palavrasChave: [
      'servico',
      'servicos',
      'serviço',
      'serviços',
      'profissionais',
      'profissionais liberais',
      'oficina',
      'oficinas',
      'eletricista',
      'encanador',
      'pedreiro',
      'pintor',
      'manutencao',
      'manutenção',
      'mecanico',
      'mecânico',
    ],
  },
  {
    id: 'supermercados',
    rotulo: 'Supermercados e Alimentação',
    icone: ShoppingCart,
    palavrasChave: [
      'supermercado',
      'supermercados',
      'mercado',
      'mercadinho',
      'hortifruti',
      'acougue',
      'açougue',
      'padaria',
      'panificadora',
      'alimentacao',
      'alimentação',
      'emporio',
      'empório',
    ],
  },
  {
    id: 'moda_acessorios',
    rotulo: 'Moda e Acessórios',
    icone: Shirt,
    palavrasChave: [
      'moda',
      'roupa',
      'roupas',
      'calcado',
      'calçado',
      'calcados',
      'calçados',
      'boutique',
      'acessorio',
      'acessórios',
      'joia',
      'semijoia',
      'bolsa',
      'otica',
      'ótica',
    ],
  },
  {
    id: 'farmacias',
    rotulo: 'Farmácias e Drogarias',
    icone: Pill,
    palavrasChave: ['farmacia', 'farmácia', 'farmacias', 'farmácias', 'drogaria', 'drogarias', 'manipulacao', 'manipulação'],
  },
  {
    id: 'moveis_eletro',
    rotulo: 'Móveis e Eletro',
    icone: Sofa,
    palavrasChave: [
      'moveis',
      'móveis',
      'eletro',
      'eletrodomestico',
      'eletrodoméstico',
      'colchao',
      'colchão',
      'decoracao',
      'decoração',
      'celular',
      'celulares',
      'informatica',
      'informática',
      'eletronico',
      'eletrônico',
    ],
    subcategorias: [
      {
        id: 'celulares_acessorios',
        rotulo: 'Celulares e Acessórios',
        palavrasChave: [
          'celular',
          'celulares',
          'smartphone',
          'iphone',
          'assistencia tecnica',
          'assistência técnica',
          'capinha',
          'pelicula',
          'película',
          'eletronico',
          'eletrônico',
        ],
      },
    ],
  },
  {
    id: 'esportes_academias',
    rotulo: 'Esportes e Academias',
    icone: Dumbbell,
    palavrasChave: [
      'esporte',
      'esportes',
      'academia',
      'academias',
      'fitness',
      'pilates',
      'crossfit',
      'luta',
      'natacao',
      'natação',
      'suplemento',
    ],
  },
  {
    id: 'bares_vida_noturna',
    rotulo: 'Bares e Vida Noturna',
    icone: Wine,
    palavrasChave: [
      'bar',
      'bares',
      'vida noturna',
      'choperia',
      'pub',
      'cervejaria',
      'adega',
      'balada',
      'espetinho',
      'petiscaria',
    ],
  },
  {
    id: 'jardinagem_floriculturas',
    rotulo: 'Jardinagem e Floriculturas',
    icone: Flower2,
    palavrasChave: [
      'jardinagem',
      'jardineiro',
      'floricultura',
      'floriculturas',
      'flores',
      'plantas',
      'paisagismo',
      'viveiro',
    ],
  },
  {
    id: 'transporte_mobilidade',
    rotulo: 'Transporte e Mobilidade',
    icone: Car,
    palavrasChave: [
      'transporte',
      'mobilidade',
      'corrida',
      'motorista',
      'motorista de aplicativo',
      'motoboy',
      'motoboy entregas',
      'táxi',
      'taxi',
      'transporte escolar',
      'frete',
      'mudança',
      'frete e mudança',
      'guincho',
      'guincho 24h',
      'locação de veículos',
    ],
  },
];

interface MenuLateralPortalProps {
  aberto: boolean;
  onFechar: () => void;
  buscaInicial: string;
  onBuscar: (termo: string) => void;
  usuarioLogado: boolean;
  nomeContaAtiva?: string;
  monetizadorAtivo: boolean;
  comercioTipo?: 'Monetizador' | 'Comercio' | 'Colunista';
  temSessaoRepresentante: boolean;
  temSessaoAdm: boolean;
  onIrMinhaConta: () => void;
  onIrInicio: () => void;
  onIrNoticias: () => void;
  onIrOrcamentos: () => void;
  onIrEspecialistas: () => void;
  onIrGuiaCategoria: (filtro: FiltroGuiaComercial | null) => void;
  onIrVagas: () => void;
  onIrCurriculo: () => void;
  onIrCupons: () => void;
  onIrVozDoPovo: () => void;
  onIrPlanos: () => void;
  onIrRepresentante: () => void;
  onIrAdm: () => void;
  onIrAdmCriarVideo?: () => void;
  onIrAdmMeusVideos?: () => void;
  onSairConta: () => void;
  onSairRepresentante: () => void;
  onSairAdm: () => void;
}

export const MenuLateralPortal: React.FC<MenuLateralPortalProps> = ({
  aberto,
  onFechar,
  buscaInicial,
  onBuscar,
  usuarioLogado,
  nomeContaAtiva,
  monetizadorAtivo,
  comercioTipo,
  temSessaoRepresentante,
  temSessaoAdm,
  onIrMinhaConta,
  onIrInicio,
  onIrNoticias,
  onIrOrcamentos,
  onIrEspecialistas,
  onIrGuiaCategoria,
  onIrVagas,
  onIrCurriculo,
  onIrCupons,
  onIrVozDoPovo,
  onIrPlanos,
  onIrRepresentante,
  onIrAdm,
  onIrAdmCriarVideo,
  onIrAdmMeusVideos,
  onSairConta,
  onSairRepresentante,
  onSairAdm,
}) => {
  const [termoBusca, setTermoBusca] = useState(buscaInicial);
  const [guiaAberto, setGuiaAberto] = useState(true);
  const [subsAbertas, setSubsAbertas] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (aberto) {
      setTermoBusca(buscaInicial);
    }
  }, [aberto, buscaInicial]);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  const enviarBusca = (e: React.FormEvent) => {
    e.preventDefault();
    onBuscar(termoBusca.trim());
    onFechar();
  };

  const toggleSub = (id: string) => {
    setSubsAbertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const mensagemWhatsPortal =
    'Olá! Estou visitando o INDAIÁ NEWS — Portal de Indaiatuba e gostaria de falar com a equipe.';

  const drawer = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu do Portal INDAIÁ NEWS"
      className="fixed inset-0 z-[95] flex"
    >
      {/* Fundo escuro atrás */}
      <button
        type="button"
        aria-label="Fechar menu"
        onClick={onFechar}
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs cursor-pointer"
      />

      {/* Gaveta lateral esquerda ocupando quase toda a largura no celular */}
      <aside className="relative z-10 w-[88vw] max-w-[380px] h-full bg-white text-slate-900 shadow-2xl flex flex-col overflow-hidden border-r border-emerald-900/15">
        {/* Topo verde escuro com logo INDAIÁ NEWS e X */}
        <div className="bg-[#0B3D24] px-4 py-3.5 border-b-2 border-[#FACC15]/70 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onIrInicio();
              onFechar();
            }}
            className="text-left cursor-pointer"
          >
            <IndaNewsLogo tamanho="sm" comFundo={false} mostrarSubtitulo />
          </button>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar menu lateral"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Campo "O que deseja encontrar" + botão BUSCAR */}
        <form
          onSubmit={enviarBusca}
          className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 shrink-0"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              placeholder="O que deseja encontrar"
              className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D24]"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-3.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-black tracking-wide uppercase cursor-pointer shrink-0 shadow-xs transition-colors"
          >
            BUSCAR
          </button>
        </form>

        {/* Lista navegável com rolagem própria */}
        <nav
          aria-label="Menu principal lateral"
          className="flex-1 overflow-y-auto divide-y divide-slate-100"
        >
          <div className="py-1.5">
            <button
              type="button"
              onClick={() => {
                onIrMinhaConta();
                onFechar();
              }}
              className="w-full min-h-[48px] px-4 py-2.5 text-left text-[15px] font-black text-[#0B3D24] bg-emerald-50/70 hover:bg-emerald-100/80 flex items-center gap-3 cursor-pointer transition-colors"
            >
              <span className="w-8 h-8 rounded-xl bg-[#0B3D24] text-[#FACC15] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">
                {usuarioLogado
                  ? `Minha conta${nomeContaAtiva ? ` · ${nomeContaAtiva}` : ''}`
                  : 'Minha conta'}
              </span>
              <ChevronRight className="w-4 h-4 text-emerald-800 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                onIrInicio();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Home className="w-5 h-5 text-[#0B3D24] shrink-0" />
              <span>Início</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrNoticias();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Newspaper className="w-5 h-5 text-[#DC2626] shrink-0" />
              <span>Notícias</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrOrcamentos();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <ClipboardList className="w-5 h-5 text-amber-600 shrink-0" />
              <span>Orçamentos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrEspecialistas();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Stethoscope className="w-5 h-5 text-purple-600 shrink-0" />
              <span>Especialistas</span>
            </button>
          </div>

          {/* Guia Comercial expansível */}
          <div className="py-1.5">
            <button
              type="button"
              onClick={() => setGuiaAberto((v) => !v)}
              aria-expanded={guiaAberto}
              className="w-full min-h-[48px] px-4 py-2.5 text-left text-[15px] font-black text-slate-950 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>Guia Comercial</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  guiaAberto ? 'rotate-180' : ''
                }`}
              />
            </button>

            {guiaAberto && (
              <div className="bg-slate-50/70 border-t border-slate-100 py-1">
                <button
                  type="button"
                  onClick={() => {
                    onIrGuiaCategoria(null);
                    onFechar();
                  }}
                  className="w-full min-h-[40px] pl-11 pr-4 py-1.5 text-left text-[13px] font-extrabold text-[#0B3D24] hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                >
                  <Store className="w-4 h-4 shrink-0" />
                  <span>Todas as empresas do Guia</span>
                </button>

                {CATEGORIAS_GUIA_COMERCIAL.map((cat) => {
                  const IconeCat = cat.icone;
                  const temSubs = Boolean(cat.subcategorias && cat.subcategorias.length > 0);
                  const abertaSub = Boolean(subsAbertas[cat.id]);

                  return (
                    <div key={cat.id}>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => {
                            if (temSubs) {
                              toggleSub(cat.id);
                            } else {
                              onIrGuiaCategoria({
                                id: cat.id,
                                rotulo: cat.rotulo,
                                palavrasChave: cat.palavrasChave,
                              });
                              onFechar();
                            }
                          }}
                          className="flex-1 min-h-[42px] pl-10 pr-3 py-2 text-left text-[13.5px] font-semibold text-slate-800 hover:bg-white hover:text-[#0B3D24] flex items-center gap-2.5 cursor-pointer"
                        >
                          <IconeCat className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="truncate">{cat.rotulo}</span>
                        </button>
                        {temSubs && (
                          <button
                            type="button"
                            onClick={() => toggleSub(cat.id)}
                            aria-label={`Expandir subcategorias de ${cat.rotulo}`}
                            className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                abertaSub ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {temSubs && abertaSub && (
                        <div className="bg-white/90 border-y border-slate-100 py-1">
                          <button
                            type="button"
                            onClick={() => {
                              onIrGuiaCategoria({
                                id: cat.id,
                                rotulo: cat.rotulo,
                                palavrasChave: cat.palavrasChave,
                              });
                              onFechar();
                            }}
                            className="w-full min-h-[38px] pl-14 pr-4 py-1.5 text-left text-xs font-extrabold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                          >
                            Todos em {cat.rotulo}
                          </button>
                          {cat.subcategorias!.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                onIrGuiaCategoria({
                                  id: sub.id,
                                  rotulo: sub.rotulo,
                                  palavrasChave: sub.palavrasChave,
                                });
                                onFechar();
                              }}
                              className="w-full min-h-[38px] pl-14 pr-4 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0B3D24] cursor-pointer flex items-center gap-2"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                              <span className="truncate">{sub.rotulo}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Demais seções solicitadas */}
          <div className="py-1.5">
            <button
              type="button"
              onClick={() => {
                onIrVagas();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Briefcase className="w-5 h-5 text-[#1E3A8A] shrink-0" />
              <span>Vagas de Emprego</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrCurriculo();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <FileText className="w-5 h-5 text-sky-700 shrink-0" />
              <span>Monte seu Currículo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrCupons();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Ticket className="w-5 h-5 text-[#EA580C] shrink-0" />
              <span>Cupons de Desconto</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrVozDoPovo();
                onFechar();
              }}
              className="w-full min-h-[46px] px-4 py-2.5 text-left text-[15px] font-bold text-slate-900 hover:bg-slate-50 flex items-center gap-3 cursor-pointer"
            >
              <Megaphone className="w-5 h-5 text-pink-600 shrink-0" />
              <span>A Voz do Povo</span>
            </button>
          </div>

          {/* Atalhos comerciais e administrativos */}
          <div className="py-1.5 bg-slate-50/60">
            <button
              type="button"
              onClick={() => {
                onIrPlanos();
                onFechar();
              }}
              className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-black text-amber-950 bg-amber-100/80 hover:bg-amber-200/80 flex items-center gap-3 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Anunciar Empresa (Ouro e Rubi)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onIrRepresentante();
                onFechar();
              }}
              className="w-full min-h-[42px] px-4 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-white flex items-center gap-3 cursor-pointer"
            >
              <Handshake className="w-4 h-4 text-[#123366] shrink-0" />
              <span>Painel do Representante</span>
            </button>

            {temSessaoAdm && (
              <div className="border-t border-rose-200 bg-rose-50/70 py-1">
                <button
                  type="button"
                  onClick={() => {
                    if (onIrAdmCriarVideo) {
                      onIrAdmCriarVideo();
                    } else {
                      onIrAdm();
                    }
                    onFechar();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-black text-rose-900 hover:bg-rose-100 flex items-center gap-3 cursor-pointer"
                >
                  <Film className="w-4 h-4 text-rose-700 shrink-0" />
                  <span>Criar Vídeo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onIrAdmMeusVideos) {
                      onIrAdmMeusVideos();
                    } else {
                      onIrAdm();
                    }
                    onFechar();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-black text-slate-900 hover:bg-rose-100 flex items-center gap-3 cursor-pointer"
                >
                  <Video className="w-4 h-4 text-rose-700 shrink-0" />
                  <span>Meus Vídeos</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onIrAdm();
                onFechar();
              }}
              className="w-full min-h-[38px] px-4 py-1.5 text-left text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-white cursor-pointer"
            >
              ADM
            </button>

            {(usuarioLogado || temSessaoRepresentante || temSessaoAdm) && (
              <div className="border-t border-slate-200 mt-1 pt-1 bg-rose-50/60">
                {usuarioLogado && (
                  <button
                    type="button"
                    onClick={() => {
                      onSairConta();
                      onFechar();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>
                      Sair (
                      {monetizadorAtivo
                        ? 'Monetizador'
                        : comercioTipo === 'Colunista'
                          ? 'Colunista'
                          : 'Comércio'}
                      )
                    </span>
                  </button>
                )}
                {temSessaoRepresentante && (
                  <button
                    type="button"
                    onClick={() => {
                      onSairRepresentante();
                      onFechar();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sair (Representante)</span>
                  </button>
                )}
                {temSessaoAdm && (
                  <button
                    type="button"
                    onClick={() => {
                      onSairAdm();
                      onFechar();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-black text-rose-700 hover:bg-rose-100 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sair (ADM)</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Rodapé do menu com redes sociais: WhatsApp, Instagram e Facebook */}
        <div className="px-4 py-3 bg-[#0B3D24] border-t border-yellow-400/40 flex items-center justify-between gap-2 shrink-0">
          <span className="text-xs font-bold text-[#FACC15]">Siga e fale conosco</span>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(mensagemWhatsPortal)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp do INDAIÁ NEWS"
              className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href="https://www.instagram.com/portal.indaianews"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram do INDAIÁ NEWS"
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-600 to-amber-500 hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-opacity"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.facebook.com/indaianews/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook do INDAIÁ NEWS"
              className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-xs transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawer, document.body) : drawer;
};
