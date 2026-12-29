-- Vizor G 3.39 · Requiere haber ejecutado el SQL 12. Haz copia de la base antes. Se puede repetir.
begin;
create table if not exists public.cj_blocked (user_id text primary key, at timestamptz not null default now(), device text);
create table if not exists public.cj_no_create (username text primary key);
create table if not exists public.cj_user_creators (user_id text primary key, created_by text, created_by_name text, at timestamptz not null default now());
create table if not exists public.cj_base (id int primary key default 1 check (id = 1), name text, data jsonb, updated_at timestamptz default now());
alter table public.cj_blocked enable row level security;
alter table public.cj_no_create enable row level security;
alter table public.cj_user_creators enable row level security;
alter table public.cj_base enable row level security;
revoke all on public.cj_blocked, public.cj_no_create, public.cj_user_creators, public.cj_base from anon, authenticated;
insert into public.cj_no_create values ('leonel.barrera') on conflict do nothing;

-- 2 equipos por técnico. Al intentar un tercero el usuario queda bloqueado (devuelve false).
drop function if exists public.cj_device_bind(jsonb,text,text);
create function public.cj_device_bind(p_user jsonb, p_did text, p_label text)
returns boolean language plpgsql security definer set search_path = public as $$
declare uid text := p_user->>'id'; mx int;
begin
  if coalesce(p_user->>'role','') = 'admin' then return true; end if;
  if coalesce(length(p_did),0) < 8 or uid is null then raise exception 'device_required'; end if;
  perform pg_advisory_xact_lock(hashtext('cj_dev:' || uid));
  if exists (select 1 from cj_blocked where user_id = uid) then return false; end if;
  update cj_devices set last_at = now(), label = coalesce(p_label, label) where user_id = uid and device_id = p_did;
  if found then return true; end if;
  select max_devices into mx from cj_device_limits where user_id = uid;
  if (select count(*) from cj_devices where user_id = uid) >= coalesce(mx, 2) then
    insert into cj_blocked(user_id, device) values (uid, p_label) on conflict do nothing;
    update cj_sessions set revoked_at = now(), revoked_reason = 'blocked' where user_id::text = uid and revoked_at is null;
    return false;
  end if;
  insert into cj_devices(user_id, device_id, label) values (uid, p_did, p_label);
  return true;
end $$;

create or replace function public.cj_login(p_user text, p_pass text, p_info jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  r := to_jsonb(public.cj_login_base(p_user => p_user, p_pass => p_pass, p_info => p_info));
  if r ? 'token' and not cj_device_bind(r->'user', p_info->>'did', p_info->>'device') then
    update cj_sessions set revoked_at = now(), revoked_reason = 'blocked' where user_id::text = r->'user'->>'id' and revoked_at is null;
    return jsonb_build_object('error', 'user_blocked');
  end if;
  return r;
end $$;

create or replace function public.cj_device_claim(p_token text, p_did text, p_label text default null)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin return cj_device_bind(to_jsonb(public.cj_me(p_token => p_token::text)), p_did, p_label); end $$;

-- Crear usuarios: respeta la lista de cuentas sin permiso y registra quién creó a quién.
do $mig$
declare f record; call text;
begin
  if not exists (select 1 from pg_proc where proname = 'cj_create_user_base' and pronamespace = 'public'::regnamespace) then
    select oid::regprocedure as sig into strict f from pg_proc where proname = 'cj_create_user' and pronamespace = 'public'::regnamespace;
    execute format('alter function %s rename to cj_create_user_base', f.sig);
  end if;
  select oid::regprocedure as sig, pg_get_function_identity_arguments(oid) as args, pg_get_function_result(oid) as res
    into strict f from pg_proc where proname = 'cj_create_user_base' and pronamespace = 'public'::regnamespace;
  if f.res ~* '^(table|setof)' then raise exception 'cj_create_user devuelve un tipo no previsto (%). No se cambió nada.', f.res; end if;
  execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  call := 'public.cj_create_user_base(p_token => p_token, p_username => p_username, p_name => p_name, p_code => p_code, p_role => p_role, p_pass => p_pass)';
  execute format($f$
    create or replace function public.cj_create_user(%s) returns %s
    language plpgsql security definer set search_path = public, extensions as $w$
    declare me jsonb := to_jsonb(public.cj_me(p_token => p_token::text)); existed boolean; %s
    begin
      if exists (select 1 from cj_no_create where username = lower(me->>'username')) then raise exception 'create_forbidden'; end if;
      existed := exists (select 1 from cj_users where lower(username) = lower(p_username));
      %s;
      if not existed then
        insert into cj_user_creators(user_id, created_by, created_by_name)
        select id::text, me->>'username', coalesce(me->>'name', me->>'username') from cj_users where lower(username) = lower(p_username)
        on conflict (user_id) do nothing;
      end if;
      %s
    end $w$ $f$, f.args, f.res,
    case when f.res = 'void' then '' else 'r ' || f.res || ';' end,
    case when f.res = 'void' then 'perform ' || call else 'r := ' || call end,
    case when f.res = 'void' then '' else 'return r;' end);
  execute format('grant execute on function %s to anon, authenticated', (select oid::regprocedure from pg_proc where proname = 'cj_create_user' and pronamespace = 'public'::regnamespace));
end $mig$;

create or replace function public.cj_device_list(p_token text, p_id text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  return jsonb_build_object(
    'max', coalesce((select max_devices from cj_device_limits where user_id = p_id), 2),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', device_id, 'label', label, 'at', last_at) order by last_at desc) from cj_devices where user_id = p_id), '[]'::jsonb));
end $$;

create or replace function public.cj_user_meta(p_token text, p_id text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  return jsonb_build_object(
    'blocked', exists (select 1 from cj_blocked where user_id = p_id),
    'created_by', (select created_by_name from cj_user_creators where user_id = p_id),
    'can_create', not exists (select 1 from cj_no_create n join cj_users u on lower(u.username) = n.username where u.id::text = p_id));
end $$;

create or replace function public.cj_unblock(p_token text, p_id text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin perform cj_is_super(p_token); delete from cj_blocked where user_id = p_id; end $$;

create or replace function public.cj_set_can_create(p_token text, p_id text, p_on boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  if p_on then delete from cj_no_create where username = (select lower(username) from cj_users where id::text = p_id);
  else insert into cj_no_create select lower(username) from cj_users where id::text = p_id on conflict do nothing; end if;
end $$;

create or replace function public.cj_base_put(p_token text, p_name text, p_data jsonb)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  insert into cj_base(id, name, data) values (1, p_name, p_data) on conflict (id) do update set name = excluded.name, data = excluded.data, updated_at = now();
end $$;

create or replace function public.cj_base_get(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := to_jsonb(public.cj_me(p_token => p_token::text));
begin
  if me->>'id' is null then raise exception 'no_session'; end if;
  return (select jsonb_build_object('name', name, 'f', data) from cj_base where id = 1);
end $$;

revoke all on function public.cj_device_bind(jsonb,text,text) from public, anon, authenticated;
grant execute on function public.cj_login(text,text,jsonb), public.cj_device_claim(text,text,text), public.cj_user_meta(text,text),
  public.cj_unblock(text,text), public.cj_set_can_create(text,text,boolean), public.cj_base_put(text,text,jsonb), public.cj_base_get(text) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
