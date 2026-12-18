import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL_PADRAO = 'https://pwcrjeypfiskpuywazpr.supabase.co';

const urlEnv = (import.meta.env.VITE_SUPABASE_URL || SUPABASE_URL_PADRAO).trim();
const keyEnv = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

function chaveValida(valor: string): boolean {
  if (!valor) return false;
  const upper = valor.toUpperCase();
  if (upper.includes('COLE AQUI') || upper.includes('YOUR_') || upper.includes('MY_')) {
    return false;
  }
  return valor.length >= 20;
}

export const supabaseClient: SupabaseClient | null =
  urlEnv && chaveValida(keyEnv) ? createClient(urlEnv, keyEnv) : null;

export function supabaseClienteDisponivel(): boolean {
  return Boolean(supabaseClient);
}
