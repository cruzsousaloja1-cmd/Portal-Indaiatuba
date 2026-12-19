import type { PortalData } from '../types.ts';

// Portal inicia totalmente limpo: sem empresas, restaurantes, notícias, serviços ou contatos fictícios.
// Apenas dados reais vindos do Supabase com aprovação no ADM são exibidos ao público.
export const DADOS_INICIAIS: PortalData = {
  comercios: [],
  publicacoes: [],
  tempoReal: [],
  tempoRealIA: [],
  servicos: [],
};
