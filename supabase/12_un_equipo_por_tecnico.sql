-- Vizor G · Un solo equipo por técnico (el administrador principal puede liberar o ampliar).
-- ANTES de ejecutar: publica la web y el APK nuevos, y haz una copia de la base de datos.
-- Ejecutar completo en Supabase > SQL Editor. Se puede ejecutar más de una vez.
begin;

create table if not exists public.cj_devices (
  user_id text not null, device_id text not null, label text,
  created_at timestamptz not null default now(), last_at timestamptz not null default now(),
  primary key (user_id, device_id)
);
create table if not exists public.cj_device_limits (user_id text primary key, max_devices int not null check (max_devices between 1 and 10));
alter table public.cj_devices enable row level security;       -- sin políticas: solo se accede por las funciones
alter table public.cj_device_limits enable row level security;
revoke all on public.cj_devices, public.cj_device_limits from anon, authenticated;

-- Registra el equipo o rechaza el acceso. Los administradores no tienen límite.
create or replace function public.cj_device_bind(p_user jsonb, p_did text, p_label text)
returns void language plpgsql security definer set search_path = public as $$
declare uid text := p_user->>'id'; mx int;
begin
  if coalesce(p_user->>'role','') = 'admin' then return; end if;
  if coalesce(length(p_did),0) < 8 or uid is null then raise exception 'device_required'; end if;
  perform pg_advisory_xact_lock(hashtext('cj_dev:' || uid));
  update cj_devices set last_at = now(), label = coalesce(p_label, label) where user_id = uid and device_id = p_did;
  if found then return; end if;
  select max_devices into mx from cj_device_limits where user_id = uid;
  if (select count(*) from cj_devices where user_id = uid) >= coalesce(mx, 1) then raise exception 'device_limit'; end if;
  insert into cj_devices(user_id, device_id, label) values (uid, p_did, p_label);
end $$;

-- La función de acceso original pasa a llamarse cj_login_base y deja de ser pública.
do $$
declare f regprocedure;
begin
  if to_regprocedure('public.cj_login_base(text,text,jsonb)') is null and to_regprocedure('public.cj_login_base(text,text,json)') is null then
    f := coalesce(to_regprocedure('public.cj_login(text,text,jsonb)'), to_regprocedure('public.cj_login(text,text,json)'));
    if f is null then raise exception 'No encontré cj_login(text,text,json|jsonb). No se cambió nada.'; end if;
    execute format('alter function %s rename to cj_login_base', f);
  end if;
  for f in select oid::regprocedure from pg_proc where proname = 'cj_login_base' and pronamespace = 'public'::regnamespace loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end $$;

create or replace function public.cj_login(p_user text, p_pass text, p_info jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  r := to_jsonb(public.cj_login_base(p_user => p_user, p_pass => p_pass, p_info => p_info));
  if r ? 'token' then
    perform cj_device_bind(r->'user', p_info->>'did', p_info->>'device');  -- si falla, se deshace la sesión creada
  end if;
  return r;
end $$;

-- Sesiones que ya estaban abiertas: se registran (o se rechazan) al abrir la app.
create or replace function public.cj_device_claim(p_token text, p_did text, p_label text default null)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_device_bind(to_jsonb(public.cj_me(p_token => p_token::text)), p_did, p_label);
  return true;
end $$;

create or replace function public.cj_is_super(p_token text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := to_jsonb(public.cj_me(p_token => p_token::text));
begin
  if coalesce(me->>'role','') <> 'admin' or not (coalesce(me->>'super','') = 'true' or lower(coalesce(me->>'username','')) = 'admin')
  then raise exception 'forbidden'; end if;
end $$;

create or replace function public.cj_device_list(p_token text, p_id text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  return jsonb_build_object(
    'max', coalesce((select max_devices from cj_device_limits where user_id = p_id), 1),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', device_id, 'label', label, 'at', last_at) order by last_at desc) from cj_devices where user_id = p_id), '[]'::jsonb));
end $$;

create or replace function public.cj_device_release(p_token text, p_id text, p_did text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin perform cj_is_super(p_token); delete from cj_devices where user_id = p_id and device_id = p_did; end $$;

create or replace function public.cj_device_max(p_token text, p_id text, p_max int)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform cj_is_super(p_token);
  insert into cj_device_limits values (p_id, p_max) on conflict (user_id) do update set max_devices = excluded.max_devices;
end $$;

revoke all on function public.cj_device_bind(jsonb,text,text), public.cj_is_super(text) from public, anon, authenticated;
grant execute on function public.cj_login(text,text,jsonb), public.cj_device_claim(text,text,text),
  public.cj_device_list(text,text), public.cj_device_release(text,text,text), public.cj_device_max(text,text,int) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
