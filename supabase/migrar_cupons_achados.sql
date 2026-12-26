-- Migração rápida e segura: colunas completas de cupons, tabela achados e recarga do schema cache.
-- Execute este script no SQL Editor do projeto Supabase (https://pwcrjeypfiskpuywazpr.supabase.co).

-- 1. Tabela única public.cupons (mesmos nomes enviados por server/supabase.ts)
create table if not exists public.cupons (
  id text primary key,
  codigo text,
  usuario_id text references public.usuarios(id) on delete set null,
  visitante_id text,
  comercio_id text not null,
  comercio_nome text not null,
  comercio_foto text,
  comercio_categoria text,
  comercio_whatsapp text,
  comercio_bairro text,
  plano_comercio text not null default 'ouro',
  data_cupom text not null default '',
  titulo text,
  desconto text,
  validade text,
  regras text,
  link_url text,
  status_aprovacao text not null default 'pendente',
  pausado boolean not null default false,
  preco_antigo text,
  preco_novo text,
  tipo_registro text not null default 'cupom',
  criado_em timestamptz not null default now()
);

alter table public.cupons add column if not exists comercio_foto text;
alter table public.cupons add column if not exists comercio_categoria text;
alter table public.cupons add column if not exists comercio_whatsapp text;
alter table public.cupons add column if not exists comercio_bairro text;
alter table public.cupons add column if not exists plano_comercio text not null default 'ouro';
alter table public.cupons add column if not exists data_cupom text not null default '';
alter table public.cupons add column if not exists titulo text;
alter table public.cupons add column if not exists desconto text;
alter table public.cupons add column if not exists codigo text;
alter table public.cupons add column if not exists validade text;
alter table public.cupons add column if not exists regras text;
alter table public.cupons add column if not exists link_url text;
alter table public.cupons add column if not exists status_aprovacao text not null default 'pendente';
alter table public.cupons add column if not exists pausado boolean not null default false;
alter table public.cupons add column if not exists criado_em timestamptz not null default now();
alter table public.cupons alter column data_cupom set default '';

alter table public.cupons drop constraint if exists cupons_tipo_registro_check;
alter table public.cupons add constraint cupons_tipo_registro_check
  check (tipo_registro in ('config', 'resgate', 'cupom', 'cupom_empresa'));

alter table public.cupons drop constraint if exists cupons_status_aprovacao_check;
alter table public.cupons add constraint cupons_status_aprovacao_check
  check (status_aprovacao in ('pendente', 'aprovado', 'pausado', 'vencido'));

create index if not exists idx_cupons_comercio on public.cupons (comercio_id);
create index if not exists idx_cupons_status on public.cupons (status_aprovacao);
grant all on table public.cupons to service_role;

-- 2. Tabela única public.achados (mesmos nomes enviados por server/supabase.ts)
create table if not exists public.achados (
  id text primary key,
  comercio_id text not null,
  comercio_nome text not null,
  comercio_foto text,
  comercio_bairro text,
  comercio_categoria text,
  comercio_whatsapp text,
  plano_comercio text not null default 'ouro',
  titulo text not null,
  foto text not null,
  preco_antigo numeric(12,2) not null,
  preco_novo numeric(12,2) not null,
  desconto_percentual integer not null default 0,
  validade text not null,
  link_url text,
  status_aprovacao text not null default 'pendente',
  criado_em timestamptz not null default now()
);

alter table public.achados add column if not exists comercio_foto text;
alter table public.achados add column if not exists comercio_bairro text;
alter table public.achados add column if not exists comercio_categoria text;
alter table public.achados add column if not exists comercio_whatsapp text;
alter table public.achados add column if not exists plano_comercio text not null default 'ouro';
alter table public.achados add column if not exists desconto_percentual integer not null default 0;
alter table public.achados add column if not exists link_url text;
alter table public.achados add column if not exists status_aprovacao text not null default 'pendente';
alter table public.achados add column if not exists criado_em timestamptz not null default now();

alter table public.achados drop constraint if exists achados_status_aprovacao_check;
alter table public.achados add constraint achados_status_aprovacao_check
  check (status_aprovacao in ('pendente', 'aprovado', 'pausado', 'vencido'));

create index if not exists idx_achados_comercio on public.achados (comercio_id);
create index if not exists idx_achados_status on public.achados (status_aprovacao);
create index if not exists idx_achados_criado_em on public.achados (criado_em desc);

alter table public.achados enable row level security;
drop policy if exists "ADM gerencia achados" on public.achados;
create policy "ADM gerencia achados"
  on public.achados for all to service_role using (true) with check (true);
grant all on table public.achados to service_role;

-- 3. Preservar link oficial da RACE se já existirem registros sem link
update public.cupons
set link_url = 'https://www.raceindaiatuba.com.br'
where upper(coalesce(codigo, '')) in ('RACE20', 'INDAIA20')
  and (link_url is null or trim(link_url) = '');

update public.achados
set link_url = 'https://www.raceindaiatuba.com.br'
where (titulo ilike '%race%' or titulo ilike '%corrida%')
  and (link_url is null or trim(link_url) = '');

-- 4. Recarregar imediatamente o schema cache do PostgREST / Supabase API
notify pgrst, 'reload schema';
