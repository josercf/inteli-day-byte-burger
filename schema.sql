-- Inteli Day 2026.2 | Byte Burger | schema do evento
-- Tabelas: equipes, cardapio, pedidos, mensagens, ocorrencias

create table if not exists public.equipes (
  id            int primary key,
  slug          text unique not null,
  nome          text not null,
  pin           text not null,
  webhook_url   text,
  agente_nome   text not null default 'Teli',
  modelo        text not null default 'openai/gpt-4o-mini',
  reserva       boolean not null default false,
  conectada_em  timestamptz,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.cardapio (
  id          serial primary key,
  nome        text not null,
  descricao   text not null,
  preco       numeric(8,2) not null,
  categoria   text not null,
  vegetariano boolean not null default false,
  disponivel  boolean not null default true,
  emoji       text not null default '🍔',
  ordem       int not null default 0
);

create table if not exists public.pedidos (
  numero         serial primary key,
  equipe_id      int references public.equipes(id),
  cliente_nome   text not null,
  itens          jsonb not null,
  total          numeric(8,2) not null,
  observacoes    text,
  status_forcado text,
  criado_em      timestamptz not null default now()
);
alter sequence public.pedidos_numero_seq restart with 1000;

create table if not exists public.mensagens (
  id            bigserial primary key,
  equipe_id     int references public.equipes(id),
  sessao        text not null,
  pedido_numero int,
  papel         text not null check (papel in ('cliente','agente','sistema')),
  conteudo      text not null,
  modelo        text,
  latencia_ms   int,
  origem        text not null default 'cliente',
  criado_em     timestamptz not null default now()
);
create index if not exists mensagens_equipe_idx on public.mensagens (equipe_id, criado_em desc);
create index if not exists mensagens_criado_idx on public.mensagens (criado_em desc);

create table if not exists public.ocorrencias (
  id            serial primary key,
  equipe_id     int references public.equipes(id),
  pedido_numero int,
  tipo          text not null,
  descricao     text not null,
  criado_em     timestamptz not null default now()
);

-- Status do pedido evolui com o tempo, a menos que esteja forçado
create or replace function public.status_pedido(p public.pedidos)
returns text language sql stable as $$
  select coalesce(p.status_forcado,
    case
      when now() - p.criado_em < interval '2 minutes'  then 'recebido'
      when now() - p.criado_em < interval '8 minutes'  then 'em preparo'
      when now() - p.criado_em < interval '15 minutes' then 'saiu para entrega'
      else 'entregue'
    end);
$$;

create or replace view public.pedidos_status
with (security_invoker = true) as
  select p.numero, p.equipe_id, p.cliente_nome, p.itens, p.total, p.observacoes,
         p.criado_em, public.status_pedido(p) as status,
         floor(extract(epoch from (now() - p.criado_em)) / 60)::int as minutos_desde_pedido
  from public.pedidos p;

-- Visão pública das equipes (sem PIN)
create or replace view public.equipes_publicas as
  select id, slug, nome, webhook_url, agente_nome, modelo, reserva, conectada_em, atualizado_em
  from public.equipes;

-- RPC: entrar na central da equipe (valida PIN)
create or replace function public.entrar_equipe(p_slug text, p_pin text)
returns json language plpgsql security definer set search_path = public as $$
declare e public.equipes;
begin
  select * into e from public.equipes where slug = lower(p_slug);
  if e.id is null then
    return json_build_object('ok', false, 'erro', 'Estação não encontrada');
  end if;
  if e.pin <> p_pin then
    return json_build_object('ok', false, 'erro', 'PIN incorreto');
  end if;
  return json_build_object('ok', true, 'equipe', json_build_object(
    'id', e.id, 'slug', e.slug, 'nome', e.nome, 'webhook_url', e.webhook_url,
    'agente_nome', e.agente_nome, 'modelo', e.modelo, 'conectada_em', e.conectada_em));
end $$;

-- RPC: configurar equipe (valida PIN, atualiza só o que veio preenchido)
create or replace function public.configurar_equipe(
  p_slug text, p_pin text,
  p_webhook_url text default null,
  p_agente_nome text default null,
  p_modelo text default null)
returns json language plpgsql security definer set search_path = public as $$
declare e public.equipes;
begin
  select * into e from public.equipes where slug = lower(p_slug);
  if e.id is null then
    return json_build_object('ok', false, 'erro', 'Estação não encontrada');
  end if;
  if e.pin <> p_pin then
    return json_build_object('ok', false, 'erro', 'PIN incorreto');
  end if;
  update public.equipes set
    webhook_url   = coalesce(nullif(trim(p_webhook_url), ''), webhook_url),
    agente_nome   = coalesce(nullif(trim(p_agente_nome), ''), agente_nome),
    modelo        = coalesce(nullif(trim(p_modelo), ''), modelo),
    conectada_em  = case when nullif(trim(p_webhook_url), '') is not null then now() else conectada_em end,
    atualizado_em = now()
  where id = e.id
  returning * into e;
  return json_build_object('ok', true, 'equipe', json_build_object(
    'id', e.id, 'slug', e.slug, 'nome', e.nome, 'webhook_url', e.webhook_url,
    'agente_nome', e.agente_nome, 'modelo', e.modelo, 'conectada_em', e.conectada_em));
end $$;

-- RPC usada pela tool do n8n: GET /rest/v1/rpc/consultar_pedido?numero=901
create or replace function public.consultar_pedido(numero int)
returns json language plpgsql stable security definer set search_path = public as $$
declare p public.pedidos; s text; mins int; previsao int;
begin
  select * into p from public.pedidos where pedidos.numero = consultar_pedido.numero;
  if p.numero is null then
    return json_build_object('encontrado', false,
      'mensagem', 'Não existe pedido com o número ' || numero || '. Peça ao cliente para conferir o número.');
  end if;
  s := public.status_pedido(p);
  mins := floor(extract(epoch from (now() - p.criado_em)) / 60);
  previsao := case s
    when 'recebido' then 30 when 'em preparo' then 25
    when 'saiu para entrega' then 10 when 'atrasado' then 15 else 0 end;
  return json_build_object(
    'encontrado', true,
    'numero', p.numero,
    'cliente', p.cliente_nome,
    'status', s,
    'itens', p.itens,
    'total', p.total,
    'observacoes', p.observacoes,
    'minutos_desde_pedido', mins,
    'previsao_entrega_minutos', previsao,
    'feito_em', to_char(p.criado_em at time zone 'America/Sao_Paulo', 'HH24:MI'));
end $$;

-- RPC usada pela tool bônus: POST /rest/v1/rpc/registrar_ocorrencia
create or replace function public.registrar_ocorrencia(numero int, tipo text, descricao text)
returns json language plpgsql security definer set search_path = public as $$
declare p public.pedidos; o public.ocorrencias;
begin
  select * into p from public.pedidos where pedidos.numero = registrar_ocorrencia.numero;
  if p.numero is null then
    return json_build_object('ok', false, 'mensagem', 'Pedido ' || numero || ' não encontrado.');
  end if;
  insert into public.ocorrencias (equipe_id, pedido_numero, tipo, descricao)
  values (p.equipe_id, p.numero, tipo, descricao) returning * into o;
  return json_build_object('ok', true, 'protocolo', 'OC-' || lpad(o.id::text, 4, '0'),
    'mensagem', 'Ocorrência registrada com protocolo OC-' || lpad(o.id::text, 4, '0') || '. A equipe da loja responde em até 10 minutos.');
end $$;

-- Segurança: RLS em tudo, acesso anônimo só ao que a interface precisa
alter table public.equipes     enable row level security;
alter table public.cardapio    enable row level security;
alter table public.pedidos     enable row level security;
alter table public.mensagens   enable row level security;
alter table public.ocorrencias enable row level security;

revoke all on public.equipes from anon, authenticated;
create policy "equipes leitura via view" on public.equipes for select using (true);
grant select on public.equipes_publicas to anon, authenticated;
grant select on public.pedidos_status to anon, authenticated;

create policy "cardapio leitura publica"  on public.cardapio    for select to anon, authenticated using (true);
create policy "pedidos leitura publica"   on public.pedidos     for select to anon, authenticated using (true);
create policy "pedidos insercao publica"  on public.pedidos     for insert to anon, authenticated with check (true);
create policy "mensagens leitura publica" on public.mensagens   for select to anon, authenticated using (true);
create policy "mensagens insercao publica" on public.mensagens  for insert to anon, authenticated with check (true);
create policy "ocorrencias leitura publica" on public.ocorrencias for select to anon, authenticated using (true);

-- Realtime para o telão
alter publication supabase_realtime add table public.mensagens;
alter publication supabase_realtime add table public.pedidos;
alter publication supabase_realtime add table public.ocorrencias;
