import type React from 'react';
import {
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Compass,
  Dumbbell,
  GraduationCap,
  Landmark,
  Megaphone,
  Newspaper,
  Stethoscope,
  Store,
  Tag,
  Ticket,
  Utensils,
  Wrench,
} from 'lucide-react';

export type SegmentoPortalId =
  | 'empresas'
  | 'vagas'
  | 'eventos'
  | 'noticias'
  | 'cupons'
  | 'especialistas'
  | 'classificados'
  | 'turismo'
  | 'academia'
  | 'servicos_publicos'
  | 'escolas'
  | 'pizzarias'
  | 'orcamentos'
  | 'servicos'
  | 'imoveis'
  | 'voz_do_povo';

export interface ConfigSegmentoPortal {
  id: SegmentoPortalId;
  rotulo: string;
  frase: string;
  descricaoPagina: string;
  icone: React.ComponentType<{ className?: string }>;
  /** Cor sólida / gradiente do botão redondo e da tela cheia */
  corHex: string;
  gradienteBotao: string;
  gradienteSplash: string;
  anelAtivo: string;
  badgeBg: string;
  badgeTexto: string;
  iconeBg: string;
  placeholderBusca: string;
}

export const SEGMENTOS_PORTAL: ConfigSegmentoPortal[] = [
  {
    id: 'empresas',
    rotulo: 'Empresas',
    frase: 'Comércio de Indaiatuba',
    descricaoPagina:
      'Encontre lojas, restaurantes, mercados e empresas de Indaiatuba com contato direto no WhatsApp.',
    icone: Store,
    corHex: '#059669',
    gradienteBotao: 'from-emerald-500 via-emerald-600 to-green-700',
    gradienteSplash: 'from-emerald-600 via-emerald-700 to-green-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-emerald-50',
    badgeTexto: 'text-emerald-800',
    iconeBg: 'bg-emerald-600',
    placeholderBusca: 'Buscar empresas, lojas ou bairros...',
  },
  {
    id: 'vagas',
    rotulo: 'Vagas',
    frase: 'Emprego em Indaiatuba e região',
    descricaoPagina:
      'Oportunidades de emprego em Indaiatuba, Salto, Itu, Monte Mor, Campinas e região.',
    icone: Briefcase,
    corHex: '#1E3A8A',
    gradienteBotao: 'from-[#1D3E78] via-[#122D5C] to-[#0B1F42]',
    gradienteSplash: 'from-[#1E3A8A] via-[#122B59] to-[#0A1B3B]',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-indigo-50',
    badgeTexto: 'text-[#122D5C]',
    iconeBg: 'bg-[#122D5C]',
    placeholderBusca: 'Buscar vagas, cargos ou empresas...',
  },
  {
    id: 'eventos',
    rotulo: 'Eventos',
    frase: 'O que fazer na cidade',
    descricaoPagina:
      'Agenda cultural, feiras, shows, esportes e novidades do que acontece em Indaiatuba.',
    icone: CalendarDays,
    corHex: '#F97316',
    gradienteBotao: 'from-amber-500 via-orange-500 to-orange-600',
    gradienteSplash: 'from-orange-500 via-orange-600 to-amber-700',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-orange-50',
    badgeTexto: 'text-orange-800',
    iconeBg: 'bg-orange-500',
    placeholderBusca: 'Buscar eventos, feiras ou cultura...',
  },
  {
    id: 'noticias',
    rotulo: 'Notícias',
    frase: 'O que acontece em Indaiatuba',
    descricaoPagina:
      'Acompanhe notícias reais e atualizações de Indaiatuba em fontes oficiais e regionais.',
    icone: Newspaper,
    corHex: '#DC2626',
    gradienteBotao: 'from-red-500 via-red-600 to-rose-700',
    gradienteSplash: 'from-red-600 via-red-700 to-rose-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-red-50',
    badgeTexto: 'text-red-800',
    iconeBg: 'bg-red-600',
    placeholderBusca: 'Buscar notícias de Indaiatuba...',
  },
  {
    id: 'cupons',
    rotulo: 'Cupons',
    frase: 'Economize nas empresas da cidade',
    descricaoPagina:
      'Resgate cupons exclusivos e aproveite promoções publicadas pelas empresas de Indaiatuba.',
    icone: Ticket,
    corHex: '#EA580C',
    gradienteBotao: 'from-orange-500 via-[#EA580C] to-red-600',
    gradienteSplash: 'from-orange-600 via-[#EA580C] to-red-700',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-orange-50',
    badgeTexto: 'text-red-800',
    iconeBg: 'bg-[#EA580C]',
    placeholderBusca: 'Buscar cupons ou promoções...',
  },
  {
    id: 'especialistas',
    rotulo: 'Especialistas',
    frase: 'Especialistas e consultores locais',
    descricaoPagina:
      'Encontre profissionais especializados em saúde, estética, direito, contabilidade e muito mais.',
    icone: Stethoscope,
    corHex: '#7C3AED',
    gradienteBotao: 'from-violet-500 via-purple-600 to-purple-700',
    gradienteSplash: 'from-purple-600 via-purple-700 to-violet-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-purple-50',
    badgeTexto: 'text-purple-800',
    iconeBg: 'bg-purple-600',
    placeholderBusca: 'Buscar especialistas ou áreas...',
  },
  {
    id: 'classificados',
    rotulo: 'Classificados',
    frase: 'Compra, venda e achados da cidade',
    descricaoPagina:
      'Anúncios, achados, oportunidades e classificados postados pela comunidade de Indaiatuba.',
    icone: Tag,
    corHex: '#0F766E',
    gradienteBotao: 'from-cyan-600 via-teal-700 to-[#0C4A6E]',
    gradienteSplash: 'from-teal-700 via-cyan-800 to-[#0B3B58]',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-teal-50',
    badgeTexto: 'text-teal-900',
    iconeBg: 'bg-teal-700',
    placeholderBusca: 'Buscar anúncios ou achados...',
  },
  {
    id: 'turismo',
    rotulo: 'Lazer e Turismo',
    frase: 'Passeios e lazer em Indaiatuba',
    descricaoPagina:
      'Parques, museus, praças e pontos de lazer em Indaiatuba com endereço, horário e mapa.',
    icone: Compass,
    corHex: '#0D9488',
    gradienteBotao: 'from-teal-500 via-emerald-600 to-teal-700',
    gradienteSplash: 'from-teal-600 via-emerald-700 to-cyan-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-teal-50',
    badgeTexto: 'text-teal-800',
    iconeBg: 'bg-teal-600',
    placeholderBusca: 'Buscar parques, praças, museus ou lazer...',
  },
  {
    id: 'academia',
    rotulo: 'Academia',
    frase: 'Academias e treinos em Indaiatuba',
    descricaoPagina:
      'Encontre academias cadastradas em Indaiatuba com foto, bairro, horário, valor do plano e contato direto no WhatsApp.',
    icone: Dumbbell,
    corHex: '#15803D',
    gradienteBotao: 'from-lime-600 via-green-600 to-emerald-800',
    gradienteSplash: 'from-green-600 via-emerald-700 to-green-900',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-lime-50',
    badgeTexto: 'text-green-900',
    iconeBg: 'bg-green-700',
    placeholderBusca: 'Buscar academia ou bairro...',
  },
  {
    id: 'servicos_publicos',
    rotulo: 'Serviços Públicos',
    frase: 'Poupatempo, Prefeitura e Detran',
    descricaoPagina:
      'Endereços, horários e links oficiais de atendimento ao cidadão em Indaiatuba.',
    icone: Landmark,
    corHex: '#0369A1',
    gradienteBotao: 'from-sky-600 via-blue-700 to-slate-800',
    gradienteSplash: 'from-sky-700 via-blue-800 to-slate-900',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-sky-50',
    badgeTexto: 'text-sky-900',
    iconeBg: 'bg-sky-700',
    placeholderBusca: 'Buscar Poupatempo, Prefeitura ou Detran...',
  },
  {
    id: 'pizzarias',
    rotulo: 'Pizzaria',
    frase: 'Pizzarias em Indaiatuba',
    descricaoPagina:
      'As melhores pizzarias de Indaiatuba com endereço, telefone, Como chegar e ligar direto.',
    icone: Utensils,
    corHex: '#B91C1C',
    gradienteBotao: 'from-red-600 via-rose-600 to-amber-700',
    gradienteSplash: 'from-red-700 via-rose-700 to-amber-900',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-red-50',
    badgeTexto: 'text-red-900',
    iconeBg: 'bg-red-700',
    placeholderBusca: 'Buscar pizzaria ou bairro...',
  },
  {
    id: 'orcamentos',
    rotulo: 'Orçamentos',
    frase: 'Peça orçamentos na cidade',
    descricaoPagina:
      'Solicite orçamento grátis direto com empresas e profissionais cadastrados em Indaiatuba.',
    icone: ClipboardList,
    corHex: '#D97706',
    gradienteBotao: 'from-amber-500 via-amber-600 to-orange-700',
    gradienteSplash: 'from-amber-600 via-orange-600 to-amber-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-amber-50',
    badgeTexto: 'text-amber-900',
    iconeBg: 'bg-amber-600',
    placeholderBusca: 'Buscar serviço ou empresa para orçamento...',
  },
  {
    id: 'servicos',
    rotulo: 'Serviços',
    frase: 'Profissionais da cidade',
    descricaoPagina:
      'Eletricistas, encanadores, pedreiros, manutenção e prestadores de serviço em Indaiatuba.',
    icone: Wrench,
    corHex: '#2563EB',
    gradienteBotao: 'from-blue-500 via-blue-600 to-blue-700',
    gradienteSplash: 'from-blue-600 via-blue-700 to-sky-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-blue-50',
    badgeTexto: 'text-blue-800',
    iconeBg: 'bg-blue-600',
    placeholderBusca: 'Buscar serviços ou profissionais...',
  },
  {
    id: 'imoveis',
    rotulo: 'Imóveis',
    frase: 'Financiamento pela Caixa',
    descricaoPagina:
      'Guia oficial para financiar seu imóvel pela Caixa, Minha Casa Minha Vida, documentos e notícias do Governo Federal.',
    icone: Building2,
    corHex: '#005CA9',
    gradienteBotao: 'from-[#005CA9] via-[#004A8F] to-[#00366E]',
    gradienteSplash: 'from-[#005CA9] via-[#004788] to-[#003063]',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-sky-50',
    badgeTexto: 'text-[#004A8F]',
    iconeBg: 'bg-[#005CA9]',
    placeholderBusca: 'Buscar imobiliárias ou orientações...',
  },
  {
    id: 'voz_do_povo',
    rotulo: 'Voz do Povo',
    frase: 'Sua voz na cidade',
    descricaoPagina:
      'Envie elogios, pedidos de melhoria e avisos importantes dos bairros de Indaiatuba.',
    icone: Megaphone,
    corHex: '#DB2777',
    gradienteBotao: 'from-pink-500 via-pink-600 to-rose-600',
    gradienteSplash: 'from-pink-600 via-rose-600 to-pink-800',
    anelAtivo: 'ring-white',
    badgeBg: 'bg-pink-50',
    badgeTexto: 'text-pink-800',
    iconeBg: 'bg-pink-600',
    placeholderBusca: 'Buscar relatos ou bairros...',
  },
];

export const MAPA_SEGMENTOS_PORTAL: Record<SegmentoPortalId, ConfigSegmentoPortal> =
  SEGMENTOS_PORTAL.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<SegmentoPortalId, ConfigSegmentoPortal>
  );
