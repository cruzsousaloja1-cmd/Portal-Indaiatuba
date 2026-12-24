import type React from 'react';
import {
  Briefcase,
  CalendarDays,
  Megaphone,
  Newspaper,
  Stethoscope,
  Store,
  Tag,
  Ticket,
  Wrench,
} from 'lucide-react';

export type SegmentoPortalId =
  | 'empresas'
  | 'servicos'
  | 'noticias'
  | 'vagas'
  | 'eventos'
  | 'cupons'
  | 'especialistas'
  | 'classificados'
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
