-- Vizor G · El administrador principal ve a todos; los demás administradores solo a sus usuarios.
-- Requiere SQL 12 y 13. Haz copia antes. Se puede repetir.
begin;
create table if not exists public.cj_user_managers (user_id text primary key, manager text not null);
alter table public.cj_user_managers enable row level security;
revoke all on public.cj_user_managers from anon, authenticated;

-- ¿Quien llama puede ver / administrar al usuario p_id?
create or replace function public.cj_can_see(p_token text, p_id text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := to_jsonb(public.cj_me(p_token => p_token::text)); u text := lower(me->>'username');
begin
  if me->>'role' is distinct from 'admin' or coalesce(me->>'super','') = 'true' or u = 'admin' then return true; end if;  -- técnicos: rigen las reglas originales
  if p_id = me->>'id' then return true; end if;
  return u = coalesce((select lower(manager) from cj_user_managers where user_id = p_id),
                      (select lower(created_by) from cj_user_creators where user_id = p_id));
end $$;

-- Asignación de los usuarios que ya existían
do $$
declare r record; boss text; target text; n int;
begin
  for r in select * from (values ('leonel', 'erling.cruz'), ('leonel', 'samuel.zeledon'), ('otoniel', 'jorge.harvey')) v(who, usr) loop
    select count(*), min(lower(username)) into n, boss from cj_users where role = 'admin' and lower(username) like r.who || '%';
    if n <> 1 then raise exception 'Hay % administradores cuyo usuario empieza por "%". No se cambió nada.', n, r.who; end if;
    select id::text into target from cj_users where lower(username) = r.usr;
    if target is null then raise exception 'No existe el usuario %. No se cambió nada.', r.usr; end if;
    insert into cj_user_managers values (target, boss) on conflict (user_id) do update set manager = excluded.manager;
  end loop;
end $$;

-- Listas (usuarios y ubicaciones): se filtran en el servidor
do $mig$
declare fn text; f record; src text;
begin
  foreach fn in array array['cj_list_users', 'cj_locations'] loop
    if not exists (select 1 from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace) then
      select oid::regprocedure as sig into strict f from pg_proc where proname = fn and pronamespace = 'public'::regnamespace;
      execute format('alter function %s rename to %I', f.sig, fn || '_base');
    end if;
    select oid::regprocedure as sig, proretset, pg_get_function_result(oid) as res into strict f from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace;
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proretset then src := format('select to_jsonb(b) as item from public.%I(p_token => p_token::text) b', fn || '_base');
    else src := format('select value as item from jsonb_array_elements(coalesce(to_jsonb(public.%I(p_token => p_token::text)), ''[]''::jsonb))', fn || '_base');
    end if;
    execute format($f$ create or replace function public.%I(p_token text) returns jsonb
      language sql security definer set search_path = public, extensions as $w$
      select coalesce(jsonb_agg(t.item), '[]'::jsonb) from (%s) t where public.cj_can_see(p_token, t.item->>'id') $w$ $f$, fn, src);
    execute format('grant execute on function public.%I(text) to anon, authenticated', fn);
  end loop;

  -- Acciones sobre un usuario: tampoco se permiten sobre los que no se ven
  foreach fn in array array['cj_reset_password', 'cj_set_active', 'cj_update_user', 'cj_delete_user', 'cj_user_logins'] loop
    if not exists (select 1 from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace) then
      select oid::regprocedure as sig into strict f from pg_proc where proname = fn and pronamespace = 'public'::regnamespace;
      execute format('alter function %s rename to %I', f.sig, fn || '_base');
    end if;
    select oid::regprocedure as sig, proretset, pg_get_function_identity_arguments(oid) as args, pg_get_function_result(oid) as res,
           (select string_agg(format('%I => %I', a, a), ', ') from unnest(proargnames[1:pronargs]) a) as pass
      into strict f from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace;
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    execute format($f$ create or replace function public.%I(%s) returns %s
      language plpgsql security definer set search_path = public, extensions as $w$
      begin
        if not public.cj_can_see(p_token::text, p_id::text) then raise exception 'forbidden'; end if;
        %s
      end $w$ $f$, fn, f.args, f.res,
      case when f.proretset then format('return query select * from public.%I(%s);', fn || '_base', f.pass)
           when f.res = 'void' then format('perform public.%I(%s);', fn || '_base', f.pass)
           else format('return public.%I(%s);', fn || '_base', f.pass) end);
    execute format('grant execute on function %s to anon, authenticated', (select oid::regprocedure from pg_proc where proname = fn and pronamespace = 'public'::regnamespace));
  end loop;
  -- Sesiones (muestran nombres y ubicaciones): solo el administrador principal
  foreach fn in array array['cj_sessions_list', 'cj_session_close'] loop
    if not exists (select 1 from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace) then
      select oid::regprocedure as sig into strict f from pg_proc where proname = fn and pronamespace = 'public'::regnamespace;
      execute format('alter function %s rename to %I', f.sig, fn || '_base');
    end if;
    select oid::regprocedure as sig, proretset, pg_get_function_identity_arguments(oid) as args, pg_get_function_result(oid) as res,
           (select string_agg(format('%I => %I', a, a), ', ') from unnest(proargnames[1:pronargs]) a) as pass
      into strict f from pg_proc where proname = fn || '_base' and pronamespace = 'public'::regnamespace;
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    execute format($f$ create or replace function public.%I(%s) returns %s
      language plpgsql security definer set search_path = public, extensions as $w$
      begin
        perform public.cj_is_super(p_token::text);
        %s
      end $w$ $f$, fn, f.args, f.res,
      case when f.proretset then format('return query select * from public.%I(%s);', fn || '_base', f.pass)
           when f.res = 'void' then format('perform public.%I(%s);', fn || '_base', f.pass)
           else format('return public.%I(%s);', fn || '_base', f.pass) end);
    execute format('grant execute on function %s to anon, authenticated', (select oid::regprocedure from pg_proc where proname = fn and pronamespace = 'public'::regnamespace));
  end loop;
end $mig$;
revoke all on function public.cj_can_see(text,text) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
