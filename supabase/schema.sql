-- Schema e Políticas RLS do Portal Comercial de Indaiatuba
-- Execute este script no SQL Editor do projeto Supabase: https://pwcrjeypfiskpuywazpr.supabase.co

create extension if not exists pgcrypto;

-- 1. Tabela de usuários (Monetizadores e Comércios)
create table if not exists public.usuarios (
  id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  nome text not null,
  login text unique,
  whatsapp text not null,
  email text not null unique,
  senha text not null,
  codigo_indicacao text not null unique,
  indicado_por text,
  saldo numeric(12,2) not null default 0,
  tipo text not null check (tipo in ('Monetizador', 'Comercio', 'Colunista')),
  cidade text default 'Indaiatuba',
  categoria text,
  endereco text,
  bairro text default 'Centro',
  descricao text,
  foto text,
  lat double precision,
  lng double precision,
  anuncio_titulo text,
  anuncio_texto text,
  anuncio_preco text,
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'rejeitado')),
  indicados_count integer not null default 0,
  indicacao_bonificada boolean not null default false,
  missoes_concluidas_hoje jsonb not null default '[]'::jsonb,
  data_missoes text,
  data_cadastro timestamptz not null default now()
);

alter table public.usuarios add column if not exists login text;
alter table public.usuarios add column if not exists foto text;
alter table public.usuarios add column if not exists pontos_mes integer not null default 0;
alter table public.usuarios add column if not exists extrato jsonb not null default '[]'::jsonb;
alter table public.usuarios drop constraint if exists usuarios_tipo_check;
alter table public.usuarios add constraint usuarios_tipo_check check (tipo in ('Monetizador', 'Comercio', 'Colunista'));

create index if not exists idx_usuarios_email on public.usuarios (email);
create unique index if not exists idx_usuarios_login_unique on public.usuarios (lower(login)) where login is not null;
create index if not exists idx_usuarios_codigo_indicacao on public.usuarios (codigo_indicacao);
create index if not exists idx_usuarios_tipo on public.usuarios (tipo);

-- 2. Tabela de publicações
create table if not exists public.publicacoes (
  id text primary key,
  usuario_id text references public.usuarios(id) on delete set null,
  tipo text not null check (tipo in ('comercio', 'anuncio', 'video', 'colunista', 'voz_do_povo')),
  comercio_id text,
  autor_nome text not null,
  categoria text,
  profissao text,
  bairro text,
  subtipo_voz text,
  whatsapp text,
  endereco text,
  titulo text,
  texto text not null,
  preco_promocao text,
  midia_tipo text not null default 'nenhum' check (midia_tipo in ('foto', 'video', 'nenhum')),
  midia_url text,
  video_url text,
  video_roteiro jsonb,
  curtidas integer not null default 0,
  amei integer not null default 0,
  apoiar integer not null default 0,
  visualizacoes integer not null default 1,
  comentarios jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now()
);

create index if not exists idx_publicacoes_tipo on public.publicacoes (tipo);
create index if not exists idx_publicacoes_criado_em on public.publicacoes (criado_em desc);

-- Colunas complementares de publicações de vídeo e destaques (não-destrutivo)
alter table if exists public.publicacoes add column if not exists autor_foto text;
alter table if exists public.publicacoes add column if not exists destaque_adm boolean default false;
alter table if exists public.publicacoes add column if not exists status_video text default 'publicado';
alter table if exists public.publicacoes add column if not exists video_roteiro jsonb;
alter table if exists public.publicacoes drop constraint if exists publicacoes_tipo_check;
alter table if exists public.publicacoes drop constraint if exists publicacoes_midia_tipo_check;
update public.publicacoes set status_video = 'publicado' where status_video is null;
grant all on table public.publicacoes to service_role;

-- 3. Tabela única de cupons (cupons de empresas, configuração e resgates)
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
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'pausado', 'vencido')),
  pausado boolean not null default false,
  preco_antigo text,
  preco_novo text,
  tipo_registro text not null default 'cupom' check (tipo_registro in ('config', 'resgate', 'cupom', 'cupom_empresa')),
  criado_em timestamptz not null default now()
);

alter table public.cupons add column if not exists comercio_foto text;
alter table public.cupons add column if not exists comercio_categoria text;
alter table public.cupons add column if not exists comercio_whatsapp text;
alter table public.cupons add column if not exists comercio_bairro text;
alter table public.cupons add column if not exists plano_comercio text not null default 'ouro';
alter table public.cupons add column if not exists desconto text;
alter table public.cupons add column if not exists validade text;
alter table public.cupons add column if not exists regras text;
alter table public.cupons add column if not exists link_url text;
alter table public.cupons add column if not exists status_aprovacao text not null default 'pendente';
alter table public.cupons add column if not exists pausado boolean not null default false;
alter table public.cupons alter column data_cupom set default '';
alter table public.cupons drop constraint if exists cupons_tipo_registro_check;
alter table public.cupons add constraint cupons_tipo_registro_check check (tipo_registro in ('config', 'resgate', 'cupom', 'cupom_empresa'));
alter table public.cupons drop constraint if exists cupons_status_aprovacao_check;
alter table public.cupons add constraint cupons_status_aprovacao_check check (status_aprovacao in ('pendente', 'aprovado', 'pausado', 'vencido'));

create index if not exists idx_cupons_data on public.cupons (data_cupom);
create index if not exists idx_cupons_usuario on public.cupons (usuario_id);
create index if not exists idx_cupons_comercio on public.cupons (comercio_id);
create index if not exists idx_cupons_status on public.cupons (status_aprovacao);

-- 3b. Tabela única de Achados de Indaiatuba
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
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'pausado', 'vencido')),
  criado_em timestamptz not null default now()
);

create index if not exists idx_achados_comercio on public.achados (comercio_id);
create index if not exists idx_achados_status on public.achados (status_aprovacao);
create index if not exists idx_achados_criado_em on public.achados (criado_em desc);

alter table public.achados enable row level security;
drop policy if exists "ADM gerencia achados" on public.achados;
create policy "ADM gerencia achados"
  on public.achados for all to service_role using (true) with check (true);
grant all on table public.achados to service_role;

-- Migração segura: preserva links do RACE e copia achados legados da tabela publicacoes (se houver)
update public.cupons
set link_url = 'https://raceindaiatuba.com.br'
where upper(coalesce(codigo, '')) = 'RACE20' and (link_url is null or trim(link_url) = '');

update public.achados
set link_url = 'https://www.raceindaiatuba.com.br'
where (titulo ilike '%race%' or titulo ilike '%corrida%') and (link_url is null or trim(link_url) = '');

grant all on table public.cupons to service_role;
notify pgrst, 'reload schema';

-- 4. Tabela de sorteios (Sorteio Relâmpago do dia e participações)
create table if not exists public.sorteios (
  id text primary key,
  data_sorteio text not null,
  premio text not null,
  horario text not null default '21h00',
  usuario_id text references public.usuarios(id) on delete set null,
  visitante_id text,
  tipo_registro text not null default 'participacao' check (tipo_registro in ('config', 'participacao')),
  ganhador_codigo text,
  sorteado_em text,
  criado_em timestamptz not null default now()
);

create index if not exists idx_sorteios_data on public.sorteios (data_sorteio);
create index if not exists idx_sorteios_usuario on public.sorteios (usuario_id);

-- 5. Tabela de indicações
create table if not exists public.indicacoes (
  id text primary key,
  indicador_id text not null references public.usuarios(id) on delete cascade,
  indicador_codigo text not null,
  indicado_id text not null references public.usuarios(id) on delete cascade,
  indicado_nome text not null,
  indicado_email text,
  bonus_valor numeric(12,2) not null default 10.00,
  bonificada boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists idx_indicacoes_indicador on public.indicacoes (indicador_id);
create index if not exists idx_indicacoes_indicado on public.indicacoes (indicado_id);

-- 6. Tabela de comentários bloqueados pela moderação de IA (visível apenas ao ADM)
create table if not exists public.comentarios_bloqueados (
  id text primary key,
  publicacao_id text,
  texto text not null,
  tipo_autor text not null check (tipo_autor in ('visitante', 'cadastrado')),
  usuario_id text references public.usuarios(id) on delete set null,
  autor_nome text,
  identidade_hash text not null,
  motivo text,
  categoria text,
  origem_bloqueio text not null default 'ia',
  criado_em timestamptz not null default now()
);

create index if not exists idx_comentarios_bloqueados_criado_em on public.comentarios_bloqueados (criado_em desc);
create index if not exists idx_comentarios_bloqueados_identidade on public.comentarios_bloqueados (identidade_hash);

-- 7. Configuração do Fundo de Monetização do Mês (receita Ouro/Rubi e porcentagem configurável pelo ADM)
create table if not exists public.fundo_monetizacao (
  id text primary key,
  mes_referencia text not null,
  receita_planos_mes numeric(12,2) not null default 0,
  percentual_fundo numeric(5,2) not null default 30,
  atualizado_em timestamptz not null default now(),
  ultimo_fechamento_em timestamptz,
  ultimo_valor_distribuido numeric(12,2),
  ultimo_total_pontos integer
);

-- 8. Tabela de serviços para profissionais autônomos
create table if not exists public.servicos (
  id text primary key,
  usuario_id text references public.usuarios(id) on delete set null,
  nome text not null,
  profissao text not null,
  descricao text not null,
  bairros text not null,
  whatsapp text not null,
  preco_a_partir text,
  foto text,
  plano_destaque text not null default 'basico' check (plano_destaque in ('basico', 'ouro', 'rubi')),
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'rejeitado')),
  contatos_whatsapp integer not null default 0,
  codigo_indicacao text,
  criado_em timestamptz not null default now()
);

create index if not exists idx_servicos_status on public.servicos (status_aprovacao);
create index if not exists idx_servicos_profissao on public.servicos (profissao);
create index if not exists idx_servicos_usuario on public.servicos (usuario_id);

-- ATIVAR ROW LEVEL SECURITY (RLS) EM TODAS AS TABELAS
alter table public.usuarios enable row level security;
alter table public.publicacoes enable row level security;
alter table public.cupons enable row level security;
alter table public.sorteios enable row level security;
alter table public.indicacoes enable row level security;
alter table public.comentarios_bloqueados enable row level security;
alter table public.fundo_monetizacao enable row level security;
alter table public.servicos enable row level security;

-- Políticas RLS: cada usuário só vê e altera os próprios dados; o ADM (service_role ou claim role='adm') vê e gerencia tudo.

drop policy if exists "Usuario ve apenas proprios dados" on public.usuarios;
create policy "Usuario ve apenas proprios dados"
  on public.usuarios
  for select
  to authenticated
  using (auth.uid() = auth_user_id or (auth.jwt() ->> 'role') = 'adm');

drop policy if exists "Usuario atualiza apenas proprios dados" on public.usuarios;
create policy "Usuario atualiza apenas proprios dados"
  on public.usuarios
  for update
  to authenticated
  using (auth.uid() = auth_user_id or (auth.jwt() ->> 'role') = 'adm')
  with check (auth.uid() = auth_user_id or (auth.jwt() ->> 'role') = 'adm');

drop policy if exists "ADM gerencia tudo em usuarios" on public.usuarios;
create policy "ADM gerencia tudo em usuarios"
  on public.usuarios
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "Publico ve publicacoes do portal" on public.publicacoes;
create policy "Publico ve publicacoes do portal"
  on public.publicacoes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Usuario insere propria publicacao" on public.publicacoes;
create policy "Usuario insere propria publicacao"
  on public.publicacoes
  for insert
  to authenticated
  with check (
    usuario_id is null
    or exists (
      select 1 from public.usuarios u
      where u.id = publicacoes.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Usuario edita propria publicacao" on public.publicacoes;
create policy "Usuario edita propria publicacao"
  on public.publicacoes
  for update
  to authenticated
  using (
    exists (
      select 1 from public.usuarios u
      where u.id = publicacoes.usuario_id and u.auth_user_id = auth.uid()
    )
    or (auth.jwt() ->> 'role') = 'adm'
  )
  with check (
    exists (
      select 1 from public.usuarios u
      where u.id = publicacoes.usuario_id and u.auth_user_id = auth.uid()
    )
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "ADM gerencia publicacoes autenticado" on public.publicacoes;
create policy "ADM gerencia publicacoes autenticado"
  on public.publicacoes
  for all
  to authenticated
  using ((auth.jwt() ->> 'role') = 'adm')
  with check ((auth.jwt() ->> 'role') = 'adm');

drop policy if exists "ADM gerencia tudo em publicacoes" on public.publicacoes;
create policy "ADM gerencia tudo em publicacoes"
  on public.publicacoes
  for all
  to service_role
  using (true)
  with check (true);

grant select, insert, update, delete on table public.publicacoes to authenticated;

drop policy if exists "Publico ve configuracao cupom do dia" on public.cupons;
create policy "Publico ve configuracao cupom do dia"
  on public.cupons
  for select
  to anon, authenticated
  using (
    tipo_registro = 'config'
    or (auth.jwt() ->> 'role') = 'adm'
    or exists (
      select 1 from public.usuarios u
      where u.id = cupons.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Usuario resgata proprio cupom" on public.cupons;
create policy "Usuario resgata proprio cupom"
  on public.cupons
  for insert
  to authenticated
  with check (
    tipo_registro = 'resgate'
    and exists (
      select 1 from public.usuarios u
      where u.id = cupons.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia tudo em cupons" on public.cupons;
create policy "ADM gerencia tudo em cupons"
  on public.cupons
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "Publico ve sorteio e usuario ve propria participacao" on public.sorteios;
create policy "Publico ve sorteio e usuario ve propria participacao"
  on public.sorteios
  for select
  to anon, authenticated
  using (
    tipo_registro = 'config'
    or (auth.jwt() ->> 'role') = 'adm'
    or exists (
      select 1 from public.usuarios u
      where u.id = sorteios.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Usuario registra propria participacao sorteio" on public.sorteios;
create policy "Usuario registra propria participacao sorteio"
  on public.sorteios
  for insert
  to authenticated
  with check (
    tipo_registro = 'participacao'
    and exists (
      select 1 from public.usuarios u
      where u.id = sorteios.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia tudo em sorteios" on public.sorteios;
create policy "ADM gerencia tudo em sorteios"
  on public.sorteios
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "Usuario ve apenas proprias indicacoes" on public.indicacoes;
create policy "Usuario ve apenas proprias indicacoes"
  on public.indicacoes
  for select
  to authenticated
  using (
    (auth.jwt() ->> 'role') = 'adm'
    or exists (
      select 1 from public.usuarios u
      where u.auth_user_id = auth.uid()
        and (u.id = indicacoes.indicador_id or u.id = indicacoes.indicado_id)
    )
  );

drop policy if exists "ADM gerencia tudo em indicacoes" on public.indicacoes;
create policy "ADM gerencia tudo em indicacoes"
  on public.indicacoes
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "ADM gerencia tudo em comentarios_bloqueados" on public.comentarios_bloqueados;
create policy "ADM gerencia tudo em comentarios_bloqueados"
  on public.comentarios_bloqueados
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "ADM gerencia tudo em fundo_monetizacao" on public.fundo_monetizacao;
create policy "ADM gerencia tudo em fundo_monetizacao"
  on public.fundo_monetizacao
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "Publico ve apenas servicos aprovados" on public.servicos;
create policy "Publico ve apenas servicos aprovados"
  on public.servicos
  for select
  to anon, authenticated
  using (status_aprovacao = 'aprovado' or (auth.jwt() ->> 'role') = 'adm');

drop policy if exists "Usuario insere proprio servico" on public.servicos;
create policy "Usuario insere proprio servico"
  on public.servicos
  for insert
  to authenticated
  with check (
    status_aprovacao = 'pendente'
    and exists (
      select 1 from public.usuarios u
      where u.id = servicos.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia tudo em servicos" on public.servicos;
create policy "ADM gerencia tudo em servicos"
  on public.servicos
  for all
  to service_role
  using (true)
  with check (true);

-- PERMISSÕES DE TABELA PARA SERVICE_ROLE, AUTHENTICATED E ANON (COM RLS ATIVO)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, update on table public.usuarios to authenticated;
grant select on table public.publicacoes to anon, authenticated;
grant insert, update on table public.publicacoes to authenticated;
grant select on table public.cupons to anon, authenticated;
grant insert on table public.cupons to authenticated;
grant select on table public.sorteios to anon, authenticated;
grant insert on table public.sorteios to authenticated;
grant select on table public.indicacoes to authenticated;
grant select on table public.servicos to anon, authenticated;
grant insert on table public.servicos to authenticated;

-- 9. Área de Representantes: vínculo travado no comércio + cadastro de representantes + comissões
alter table public.usuarios add column if not exists representante_codigo text;
create index if not exists idx_usuarios_representante_codigo on public.usuarios (representante_codigo);

create table if not exists public.representantes (
  id text primary key,
  usuario_id text not null references public.usuarios(id) on delete cascade,
  nome text not null,
  whatsapp text not null,
  regiao text not null,
  chave_pix text,
  codigo text unique not null,
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'rejeitado')),
  criado_em timestamptz not null default now(),
  aprovado_em timestamptz
);

create index if not exists idx_representantes_usuario on public.representantes (usuario_id);
create index if not exists idx_representantes_codigo on public.representantes (codigo);
create index if not exists idx_representantes_status on public.representantes (status_aprovacao);

create table if not exists public.comissoes_representantes (
  id text primary key,
  representante_id text not null references public.representantes(id) on delete cascade,
  representante_codigo text not null,
  comercio_id text not null,
  comercio_nome text not null,
  pedido_plano_id text,
  plano text not null check (plano in ('ouro', 'rubi')),
  tipo_venda text not null check (tipo_venda in ('primeira_venda', 'renovacao')),
  valor_plano numeric(12, 2) not null,
  percentual numeric(5, 2) not null,
  valor_comissao numeric(12, 2) not null,
  status text not null default 'a_receber' check (status in ('a_receber', 'paga')),
  criado_em timestamptz not null default now(),
  paga_em timestamptz
);

create index if not exists idx_comissoes_rep_id on public.comissoes_representantes (representante_id);
create index if not exists idx_comissoes_rep_comercio on public.comissoes_representantes (comercio_id);
create index if not exists idx_comissoes_rep_status on public.comissoes_representantes (status);

alter table public.representantes enable row level security;
alter table public.comissoes_representantes enable row level security;

drop policy if exists "Usuario ve proprio cadastro representante" on public.representantes;
create policy "Usuario ve proprio cadastro representante"
  on public.representantes
  for select
  to authenticated
  using (
    exists (
      select 1 from public.usuarios u
      where u.id = representantes.usuario_id and u.auth_user_id = auth.uid()
    )
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "Usuario solicita cadastro representante" on public.representantes;
create policy "Usuario solicita cadastro representante"
  on public.representantes
  for insert
  to authenticated
  with check (
    status_aprovacao = 'pendente'
    and exists (
      select 1 from public.usuarios u
      where u.id = representantes.usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia tudo em representantes" on public.representantes;
create policy "ADM gerencia tudo em representantes"
  on public.representantes
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "Representante ve proprias comissoes" on public.comissoes_representantes;
create policy "Representante ve proprias comissoes"
  on public.comissoes_representantes
  for select
  to authenticated
  using (
    exists (
      select 1 from public.representantes r
      join public.usuarios u on u.id = r.usuario_id
      where r.id = comissoes_representantes.representante_id and u.auth_user_id = auth.uid()
    )
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "ADM gerencia tudo em comissoes_representantes" on public.comissoes_representantes;
create policy "ADM gerencia tudo em comissoes_representantes"
  on public.comissoes_representantes
  for all
  to service_role
  using (true)
  with check (true);

grant select, insert on table public.representantes to authenticated;
grant select on table public.comissoes_representantes to authenticated;

-- 10. Três novas formas de renda: Criador Local, Tarefas para Ganhar Pontos e Bônus Comércio
create table if not exists public.criadores_locais (
  id text primary key,
  usuario_id text not null references public.usuarios(id) on delete cascade,
  nome text not null,
  whatsapp text not null,
  bairro text not null,
  habilidades text[] not null default '{}',
  portfolio_url text,
  portfolio_foto text,
  chave_pix text,
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente', 'aprovado', 'rejeitado')),
  criado_em timestamptz not null default now(),
  aprovado_em timestamptz
);

create index if not exists idx_criadores_usuario on public.criadores_locais (usuario_id);
create index if not exists idx_criadores_status on public.criadores_locais (status_aprovacao);

create table if not exists public.pedidos_criadores (
  id text primary key,
  comercio_id text not null,
  comercio_usuario_id text,
  comercio_nome text not null,
  plano_comercio text not null check (plano_comercio in ('ouro', 'rubi')),
  tipo_pedido text not null check (tipo_pedido in ('fotos_produtos', 'video_curto', 'banner')),
  descricao text not null,
  criador_id text references public.criadores_locais(id) on delete set null,
  criador_nome text,
  valor_tarefa numeric(12, 2),
  link_entrega text,
  status text not null default 'pendente_adm' check (status in ('pendente_adm', 'atribuido', 'entregue', 'aprovado', 'rejeitado')),
  motivo_rejeicao text,
  saque_status text not null default 'nao_solicitado' check (saque_status in ('nao_solicitado', 'solicitado', 'pago')),
  saque_chave_pix text,
  saque_pago_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz
);

create index if not exists idx_pedidos_criadores_criador on public.pedidos_criadores (criador_id);
create index if not exists idx_pedidos_criadores_status on public.pedidos_criadores (status);

create table if not exists public.tarefas_divulgacao (
  id text primary key,
  titulo text not null,
  descricao text not null,
  pontos integer not null check (pontos > 0),
  prazo text not null,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

create index if not exists idx_tarefas_divulgacao_ativa on public.tarefas_divulgacao (ativa);

create table if not exists public.envios_tarefas (
  id text primary key,
  tarefa_id text not null references public.tarefas_divulgacao(id) on delete cascade,
  tarefa_titulo text not null,
  pontos integer not null check (pontos > 0),
  usuario_id text not null references public.usuarios(id) on delete cascade,
  usuario_nome text not null,
  prova_url text,
  prova_texto text,
  prova_foto text,
  status text not null default 'aceita' check (status in ('aceita', 'enviada', 'aprovada', 'recusada')),
  motivo_recusa text,
  criado_em timestamptz not null default now(),
  enviado_em timestamptz,
  analisado_em timestamptz,
  unique (tarefa_id, usuario_id)
);

create index if not exists idx_envios_tarefas_usuario on public.envios_tarefas (usuario_id);
create index if not exists idx_envios_tarefas_status on public.envios_tarefas (status);

create table if not exists public.bonus_comercio (
  id text primary key,
  indicador_id text not null references public.usuarios(id) on delete cascade,
  indicador_nome text not null,
  indicador_codigo text not null,
  comercio_id text not null,
  comercio_nome text not null,
  pedido_plano_id text,
  plano text not null check (plano in ('ouro', 'rubi')),
  valor_bonus numeric(12, 2) not null,
  status text not null default 'a_pagar' check (status in ('a_pagar', 'pago')),
  criado_em timestamptz not null default now(),
  pago_em timestamptz
);

create index if not exists idx_bonus_comercio_indicador on public.bonus_comercio (indicador_id);
create index if not exists idx_bonus_comercio_status on public.bonus_comercio (status);

alter table public.criadores_locais enable row level security;
alter table public.pedidos_criadores enable row level security;
alter table public.tarefas_divulgacao enable row level security;
alter table public.envios_tarefas enable row level security;
alter table public.bonus_comercio enable row level security;

drop policy if exists "Usuario ve proprio cadastro criador" on public.criadores_locais;
create policy "Usuario ve proprio cadastro criador"
  on public.criadores_locais for select to authenticated
  using (
    exists (select 1 from public.usuarios u where u.id = criadores_locais.usuario_id and u.auth_user_id = auth.uid())
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "Usuario solicita criador pendente" on public.criadores_locais;
create policy "Usuario solicita criador pendente"
  on public.criadores_locais for insert to authenticated
  with check (
    status_aprovacao = 'pendente'
    and exists (select 1 from public.usuarios u where u.id = criadores_locais.usuario_id and u.auth_user_id = auth.uid())
  );

drop policy if exists "ADM gerencia criadores_locais" on public.criadores_locais;
create policy "ADM gerencia criadores_locais"
  on public.criadores_locais for all to service_role using (true) with check (true);

drop policy if exists "Usuario ve pedidos relacionados" on public.pedidos_criadores;
create policy "Usuario ve pedidos relacionados"
  on public.pedidos_criadores for select to authenticated
  using (
    (auth.jwt() ->> 'role') = 'adm'
    or exists (
      select 1 from public.criadores_locais c
      join public.usuarios u on u.id = c.usuario_id
      where c.id = pedidos_criadores.criador_id and u.auth_user_id = auth.uid()
    )
    or exists (
      select 1 from public.usuarios u
      where u.id = pedidos_criadores.comercio_usuario_id and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia pedidos_criadores" on public.pedidos_criadores;
create policy "ADM gerencia pedidos_criadores"
  on public.pedidos_criadores for all to service_role using (true) with check (true);

drop policy if exists "Logado ve tarefas ativas" on public.tarefas_divulgacao;
create policy "Logado ve tarefas ativas"
  on public.tarefas_divulgacao for select to authenticated
  using (ativa = true or (auth.jwt() ->> 'role') = 'adm');

drop policy if exists "ADM gerencia tarefas_divulgacao" on public.tarefas_divulgacao;
create policy "ADM gerencia tarefas_divulgacao"
  on public.tarefas_divulgacao for all to service_role using (true) with check (true);

drop policy if exists "Usuario ve proprios envios de tarefas" on public.envios_tarefas;
create policy "Usuario ve proprios envios de tarefas"
  on public.envios_tarefas for select to authenticated
  using (
    exists (select 1 from public.usuarios u where u.id = envios_tarefas.usuario_id and u.auth_user_id = auth.uid())
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "ADM gerencia envios_tarefas" on public.envios_tarefas;
create policy "ADM gerencia envios_tarefas"
  on public.envios_tarefas for all to service_role using (true) with check (true);

drop policy if exists "Usuario ve proprio bonus comercio" on public.bonus_comercio;
create policy "Usuario ve proprio bonus comercio"
  on public.bonus_comercio for select to authenticated
  using (
    exists (select 1 from public.usuarios u where u.id = bonus_comercio.indicador_id and u.auth_user_id = auth.uid())
    or (auth.jwt() ->> 'role') = 'adm'
  );

drop policy if exists "ADM gerencia bonus_comercio" on public.bonus_comercio;
create policy "ADM gerencia bonus_comercio"
  on public.bonus_comercio for all to service_role using (true) with check (true);

grant select, insert on table public.criadores_locais to authenticated;
grant select on table public.pedidos_criadores to authenticated;
grant select on table public.tarefas_divulgacao to authenticated;
grant select on table public.envios_tarefas to authenticated;
grant select on table public.bonus_comercio to authenticated;

-- 11. Pedidos de Planos Ouro e Rubi (persistência, status e catálogo)
create table if not exists public.pedidos_planos (
  id text primary key,
  comercio_id text,
  usuario_id text,
  nome_comercio text not null,
  whatsapp text not null,
  plano text not null,
  plano_tipo text check (plano_tipo in ('ouro', 'rubi')),
  valor text not null,
  forma_pagamento text not null check (forma_pagamento in ('pix', 'cartao')),
  representante_codigo text,
  status text not null default 'aguardando_pagamento' check (status in ('aguardando_pagamento', 'ativo', 'recusado', 'pendente', 'pago', 'cancelado')),
  pago boolean not null default false,
  catalogo jsonb not null default '[]'::jsonb,
  anuncio_gerado jsonb,
  video_gerado jsonb,
  criado_em timestamptz not null default now(),
  ativado_em timestamptz,
  vencimento_em timestamptz,
  atualizado_em timestamptz
);

alter table public.pedidos_planos add column if not exists pago boolean not null default false;
alter table public.pedidos_planos add column if not exists anuncio_gerado jsonb;
alter table public.pedidos_planos add column if not exists video_gerado jsonb;
alter table public.pedidos_planos add column if not exists vencimento_em timestamptz;

create index if not exists idx_pedidos_planos_usuario on public.pedidos_planos (usuario_id);
create index if not exists idx_pedidos_planos_comercio on public.pedidos_planos (comercio_id);
create index if not exists idx_pedidos_planos_status on public.pedidos_planos (status);
create index if not exists idx_pedidos_planos_criado on public.pedidos_planos (criado_em desc);

alter table public.pedidos_planos enable row level security;

drop policy if exists "Usuario ve proprios pedidos planos" on public.pedidos_planos;
create policy "Usuario ve proprios pedidos planos"
  on public.pedidos_planos for select to authenticated
  using (
    (auth.jwt() ->> 'role') = 'adm'
    or exists (
      select 1 from public.usuarios u
      where (u.id = pedidos_planos.usuario_id or u.id = pedidos_planos.comercio_id)
        and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "ADM gerencia pedidos_planos" on public.pedidos_planos;
create policy "ADM gerencia pedidos_planos"
  on public.pedidos_planos for all to service_role using (true) with check (true);

grant select on table public.pedidos_planos to authenticated;

-- Garantir colunas completas em representantes e permissões completas para service_role em todas as tabelas
alter table public.representantes add column if not exists bairro_cidade text;
alter table public.representantes add column if not exists login text;
alter table public.representantes add column if not exists email text;
alter table public.representantes add column if not exists senha text;
alter table public.representantes add column if not exists status text default 'pendente';
alter table public.representantes add column if not exists ativo boolean not null default false;
alter table public.representantes add column if not exists aprovado boolean not null default false;
alter table public.representantes add column if not exists recusado_em timestamptz;
alter table public.representantes add column if not exists motivo_recusa text;
alter table public.representantes add column if not exists codigo_indicacao text;
alter table if exists public.servicos add column if not exists codigo_indicacao text;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on table public.representantes to service_role;
grant all on table public.comissoes_representantes to service_role;
grant all on table public.pedidos_planos to service_role;
grant all on table public.cupons to service_role;
grant all on table public.achados to service_role;

notify pgrst, 'reload schema';
