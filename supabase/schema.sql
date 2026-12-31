-- « Sous le paillasson » : tout ce que la base sait faire. Projet Supabase à part (vhdbfeqcxvzsvkwqwfxq).
-- Aucune table n'est lisible directement : l'appli ne passe que par les fonctions sp_… ci-dessous.
--   propriétaire connecté : sp_compte, sp_ecrire, sp_lien, sp_lien_couper, sp_lien_renouveler, sp_mission, sp_mission_supprimer,
--                           sp_demande_traitee, sp_photo_ajouter, sp_photo, sp_supprimer_compte
--   avec un lien, sans compte : sp_ouvrir, sp_photo_lien, sp_demander, sp_cocher, sp_pret, sp_trouve
-- Un lien ne donne que la « vue » que le propriétaire a publiée pour ce rôle : les objets privés n'y sont jamais écrits.

create table public.comptes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  version integer not null default 1,
  donnees jsonb not null check (jsonb_typeof(donnees) = 'object' and octet_length(donnees::text) < 1500000),
  maj_le timestamptz not null default now()
);
-- ce que chaque rôle a le droit de voir, logement par logement
create table public.vues (
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  logement text not null check (length(logement) <= 40),
  role text not null check (role in ('locataire', 'menage', 'artisan')),
  vue jsonb not null check (octet_length(vue::text) < 1000000),
  primary key (user_id, logement, role)
);
create table public.liens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  jeton text not null unique,
  role text not null check (role in ('locataire', 'menage', 'artisan')),
  nom text not null default '' check (length(nom) <= 40),
  langue text not null default 'fr' check (langue in ('fr', 'en', 'es', 'de', 'pt')),
  logements text[] not null check (cardinality(logements) between 1 and 40),
  du date, au date,
  code text check (code ~ '^\d{4}$'),
  essais integer not null default 0, bloque_jusqu timestamptz,
  ouvert_le timestamptz, cree_le timestamptz not null default now(),
  check (au is null or du is null or au >= du),
  check (role <> 'menage' or code is not null)
);
create index liens_user on public.liens (user_id);
create table public.missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  logement text not null check (length(logement) <= 40),
  lien_id uuid references public.liens (id) on delete set null,
  jour date not null, avant text not null default '16 h' check (length(avant) <= 8),
  fait_le timestamptz
);
create index missions_user on public.missions (user_id, jour);
create index missions_lien on public.missions (lien_id);
create table public.coches (
  lien_id uuid not null references public.liens (id) on delete cascade,
  cle text not null check (length(cle) between 1 and 260),
  primary key (lien_id, cle)
);
create table public.demandes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  logement text not null, type text not null check (type in ('cherche', 'souci', 'pret')),
  txt text not null default '' check (length(txt) <= 300), orig text not null default '' check (length(orig) <= 300),
  langue text not null default 'fr', piece text not null default '' check (length(piece) <= 60),
  qui text not null default '', n integer not null default 1,
  lien_id uuid references public.liens (id) on delete set null,
  cree_le timestamptz not null default now(), traitee_le timestamptz
);
create index demandes_user on public.demandes (user_id) where traitee_le is null;
create index demandes_lien on public.demandes (lien_id, cree_le);
-- les fiches ouvertes avec un lien, une fois par jour : le propriétaire n'en voit que le total
create table public.reponses (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  logement text not null check (length(logement) <= 40),
  cle text not null check (length(cle) between 1 and 60),
  lien_id uuid references public.liens (id) on delete set null,
  jour date not null,
  unique (lien_id, logement, cle, jour)
);
create index reponses_user on public.reponses (user_id, jour);
create table public.photos (
  user_id uuid not null references public.comptes (user_id) on delete cascade,
  id text not null check (id ~ '^[0-9a-f]{40}$'),
  image text not null check (image ~ '^data:image/(jpeg|png|webp);base64,' and length(image) < 400000),
  cree_le timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.comptes enable row level security;
alter table public.vues enable row level security;
alter table public.liens enable row level security;
alter table public.missions enable row level security;
alter table public.coches enable row level security;
alter table public.demandes enable row level security;
alter table public.photos enable row level security;
alter table public.reponses enable row level security;
revoke all on public.comptes, public.vues, public.liens, public.missions, public.coches, public.demandes, public.photos, public.reponses from anon, authenticated;

-- ---------- outils internes, dans un schéma que l'API n'expose pas ----------
create schema prive;
revoke all on schema prive from public;
create function prive.aujourdhui() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Paris')::date $$;
create function prive.moi() returns uuid language plpgsql stable set search_path = '' as $$
begin if auth.uid() is null then raise exception 'connexion requise' using errcode = '28000'; end if; return auth.uid(); end $$;
-- 128 bits tirés au hasard : l'adresse d'un lien ne se devine pas
create function prive.jeton() returns text language sql volatile set search_path = '' as $$ select replace(gen_random_uuid()::text || left(gen_random_uuid()::text, 8), '-', '') $$;

-- le lien s'il est ouvert, sinon une raison. Cinq codes faux : quinze minutes d'attente.
create function prive.verifier(p_jeton text, p_code text, out l public.liens, out etat text)
language plpgsql volatile set search_path = '' as $$
begin
  select * into l from public.liens x where x.jeton = p_jeton for update;
  if not found then etat := 'inconnu'; return; end if;
  if l.au is not null and l.au < prive.aujourdhui() then etat := 'ferme'; return; end if;
  if l.code is not null then
    if l.bloque_jusqu > now() then etat := 'bloque'; return; end if;
    if p_code is null or p_code = '' then etat := 'code'; return; end if;
    if p_code <> l.code then
      update public.liens x set essais = case when x.essais >= 4 then 0 else x.essais + 1 end,
        bloque_jusqu = case when x.essais >= 4 then now() + interval '15 minutes' end where x.id = l.id;
      etat := case when l.essais >= 4 then 'bloque' else 'faux' end; return;
    end if;
    if l.essais > 0 then update public.liens x set essais = 0 where x.id = l.id; end if;
  end if;
  etat := 'ok';
end $$;

create function prive.lien_json(l public.liens) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', l.id, 'jeton', l.jeton, 'role', l.role, 'nom', l.nom, 'langue', l.langue, 'logements', l.logements,
    'du', l.du, 'au', l.au, 'code', l.code, 'ouvert_le', l.ouvert_le,
    'coches', (select count(*) from public.coches c where c.lien_id = l.id)) $$;

-- ---------- propriétaire ----------
create function public.sp_compte() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := prive.moi(); r jsonb;
begin
  -- le prénom d'un locataire et ses messages s'effacent un mois après son départ
  delete from public.liens where user_id = u and role <> 'menage' and au < prive.aujourdhui() - 30;
  delete from public.demandes where user_id = u and traitee_le < now() - interval '30 days';
  delete from public.missions where user_id = u and jour < prive.aujourdhui() - 60;
  delete from public.reponses where user_id = u and jour < prive.aujourdhui() - 60;
  select jsonb_build_object('version', c.version, 'donnees', c.donnees,
    'liens', coalesce((select jsonb_agg(prive.lien_json(l) order by l.du nulls first, l.cree_le) from public.liens l where l.user_id = u), '[]'),
    'missions', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'logement', m.logement, 'lien', m.lien_id, 'jour', m.jour, 'avant', m.avant, 'fait', m.fait_le is not null) order by m.jour) from public.missions m where m.user_id = u and m.jour >= prive.aujourdhui() - 7), '[]'),
    'demandes', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'logement', d.logement, 'type', d.type, 'txt', d.txt, 'orig', d.orig, 'langue', d.langue, 'piece', d.piece, 'qui', d.qui, 'n', d.n, 'le', d.cree_le) order by d.cree_le desc) from public.demandes d where d.user_id = u and d.traitee_le is null), '[]'),
    'reponses', coalesce((select jsonb_agg(jsonb_build_object('logement', x.logement, 'cle', x.cle, 'n', x.n) order by x.n desc, x.cle) from
      (select r.logement, r.cle, count(*) as n from public.reponses r where r.user_id = u and r.jour > prive.aujourdhui() - 30 group by 1, 2) x), '[]'))
  into r from public.comptes c where c.user_id = u;
  return r;
end $$;

-- écrit le compte et ce que chacun peut voir, d'un seul coup. null : un autre appareil est passé avant, il faut relire.
create function public.sp_ecrire(p_version integer, p_donnees jsonb, p_vues jsonb) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := prive.moi(); v integer;
begin
  if p_version = 0 then
    insert into public.comptes (user_id, donnees) values (u, p_donnees) on conflict do nothing returning version into v;
  else
    update public.comptes set donnees = p_donnees, version = version + 1, maj_le = now() where user_id = u and version = p_version returning version into v;
  end if;
  if v is null then return null; end if;
  if jsonb_typeof(p_vues) <> 'array' or jsonb_array_length(p_vues) > 120 then raise exception 'trop de logements' using errcode = '22023'; end if;
  delete from public.vues where user_id = u;
  insert into public.vues (user_id, logement, role, vue) select u, x->>'logement', x->>'role', x->'vue' from jsonb_array_elements(p_vues) x;
  delete from public.photos p where p.user_id = u and p.cree_le < now() - interval '1 day' and position(p.id in p_donnees::text) = 0;
  return v;
end $$;

create function public.sp_lien(p jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := prive.moi(); l public.liens; lg text[] := array(select jsonb_array_elements_text(p->'logements'));
begin
  if exists (select 1 from unnest(lg) x where not exists (select 1 from public.vues v where v.user_id = u and v.logement = x)) then
    raise exception 'logement inconnu' using errcode = '22023'; end if;
  if p->>'id' is null then
    if (select count(*) from public.liens where user_id = u) >= 300 then raise exception 'trop de liens' using errcode = '54000'; end if;
    insert into public.liens (user_id, jeton, role, nom, langue, logements, du, au, code)
    values (u, prive.jeton(), p->>'role', left(coalesce(p->>'nom', ''), 40), coalesce(p->>'langue', 'fr'), lg, (p->>'du')::date, (p->>'au')::date,
      case when p->>'role' = 'menage' then lpad((('x' || left(replace(gen_random_uuid()::text, '-', ''), 6))::bit(24)::int % 10000)::text, 4, '0') end)
    returning * into l;
  else
    -- le rôle ne change pas : un lien déjà envoyé ne doit pas s'ouvrir sur autre chose
    update public.liens set nom = left(coalesce(p->>'nom', ''), 40), langue = coalesce(p->>'langue', 'fr'), logements = lg, du = (p->>'du')::date, au = (p->>'au')::date
    where id = (p->>'id')::uuid and user_id = u returning * into l;
    if not found then raise exception 'lien inconnu' using errcode = '22023'; end if;
  end if;
  return prive.lien_json(l);
end $$;
create function public.sp_lien_couper(p_id uuid) returns void language sql volatile security definer set search_path = '' as $$
  delete from public.liens where id = p_id and user_id = prive.moi() $$;
create function public.sp_lien_renouveler(p_id uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare l public.liens;
begin
  update public.liens set jeton = prive.jeton(), essais = 0, bloque_jusqu = null, ouvert_le = null where id = p_id and user_id = prive.moi() returning * into l;
  if not found then raise exception 'lien inconnu' using errcode = '22023'; end if; return prive.lien_json(l);
end $$;

create function public.sp_mission(p jsonb) returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := prive.moi(); i uuid; q uuid := (p->>'lien')::uuid;
begin
  if q is not null and not exists (select 1 from public.liens where id = q and user_id = u and role = 'menage' and p->>'logement' = any (logements)) then
    raise exception 'accès inconnu' using errcode = '22023'; end if;
  if p->>'id' is null then
    if (select count(*) from public.missions where user_id = u) >= 1000 then raise exception 'trop de ménages' using errcode = '54000'; end if;
    insert into public.missions (user_id, logement, lien_id, jour, avant) values (u, p->>'logement', q, (p->>'jour')::date, p->>'avant') returning id into i;
  else
    update public.missions set lien_id = q, jour = (p->>'jour')::date, avant = p->>'avant' where id = (p->>'id')::uuid and user_id = u returning id into i;
  end if;
  return i;
end $$;
create function public.sp_mission_supprimer(p_id uuid) returns void language sql volatile security definer set search_path = '' as $$
  delete from public.missions where id = p_id and user_id = prive.moi() $$;
create function public.sp_demande_traitee(p_id uuid, p_traitee boolean) returns void language sql volatile security definer set search_path = '' as $$
  update public.demandes set traitee_le = case when p_traitee then now() end where id = p_id and user_id = prive.moi() $$;

create function public.sp_photo_ajouter(p_id text, p_image text) returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := prive.moi();
begin
  if (select count(*) from public.photos where user_id = u) >= 300 then return false; end if;
  insert into public.photos (user_id, id, image) values (u, p_id, p_image) on conflict do nothing; return true;
end $$;
create function public.sp_photo(p_id text) returns text language sql stable security definer set search_path = '' as $$
  select image from public.photos where user_id = prive.moi() and id = p_id $$;
create function public.sp_supprimer_compte() returns void language plpgsql volatile security definer set search_path = '' as $$
begin delete from auth.users where id = prive.moi(); end $$;

-- ---------- avec un lien, sans compte ----------
create function public.sp_ouvrir(p_jeton text, p_code text default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v record; l public.liens;
begin
  v := prive.verifier(p_jeton, p_code); l := v.l;
  if v.etat <> 'ok' then return jsonb_build_object('etat', v.etat, 'langue', coalesce(l.langue, 'fr')); end if;
  update public.liens set ouvert_le = now() where id = l.id and (ouvert_le is null or ouvert_le < now() - interval '1 hour');
  return jsonb_build_object('etat', 'ok', 'role', l.role, 'nom', l.nom, 'langue', l.langue, 'du', l.du, 'au', l.au,
    'logements', coalesce((select jsonb_agg(jsonb_build_object('id', w.logement, 'vue', w.vue,
        -- le ménage voit la date de la prochaine arrivée, jamais le nom
        'arrivee', case when l.role = 'menage' then (select min(s.du) from public.liens s where s.user_id = l.user_id and s.role = 'locataire' and s.au is not null and w.logement = any (s.logements) and s.du >= prive.aujourdhui()) end)
        order by array_position(l.logements, w.logement))
      from public.vues w where w.user_id = l.user_id and w.role = l.role and w.logement = any (l.logements)), '[]'),
    'missions', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'logement', m.logement, 'jour', m.jour, 'avant', m.avant, 'fait', m.fait_le is not null) order by m.jour)
      from public.missions m where l.role = 'menage' and m.lien_id = l.id and m.logement = any (l.logements) and m.jour between prive.aujourdhui() and prive.aujourdhui() + 60), '[]'),
    'coches', coalesce((select jsonb_agg(c.cle) from public.coches c where c.lien_id = l.id), '[]'));
end $$;

create function public.sp_photo_lien(p_jeton text, p_code text, p_id text) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v record;
begin
  v := prive.verifier(p_jeton, p_code); if v.etat <> 'ok' or p_id !~ '^[0-9a-f]{40}$' then return null; end if;
  return (select p.image from public.photos p where p.user_id = (v.l).user_id and p.id = p_id and exists (select 1 from public.vues w
    where w.user_id = (v.l).user_id and w.role = (v.l).role and w.logement = any ((v.l).logements) and position(p_id in w.vue::text) > 0));
end $$;

create function public.sp_demander(p_jeton text, p_code text, p jsonb) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v record; l public.liens; k text := p->>'type'; t text := left(btrim(coalesce(p->>'txt', '')), 300);
begin
  v := prive.verifier(p_jeton, p_code); l := v.l; if v.etat <> 'ok' then return v.etat; end if;
  if k not in ('cherche', 'souci') or t = '' or not (p->>'logement' = any (l.logements)) then return 'refuse'; end if;
  -- un même objet cherché plusieurs fois ne fait qu'une demande
  if k = 'cherche' then
    update public.demandes set n = n + 1 where user_id = l.user_id and logement = p->>'logement' and type = k and lower(txt) = lower(t) and traitee_le is null and n < 99;
    if found then return 'ok'; end if;
  end if;
  if (select count(*) from public.demandes d where d.lien_id = l.id and d.cree_le > now() - interval '1 day') >= 20 then return 'trop'; end if;
  insert into public.demandes (user_id, logement, type, txt, orig, langue, piece, qui, lien_id)
  values (l.user_id, p->>'logement', k, t, left(coalesce(p->>'orig', ''), 300), left(coalesce(p->>'langue', 'fr'), 2), left(coalesce(p->>'piece', ''), 60), l.nom, l.id);
  return 'ok';
end $$;

create function public.sp_cocher(p_jeton text, p_code text, p_cle text, p_fait boolean) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v record;
begin
  v := prive.verifier(p_jeton, p_code); if v.etat <> 'ok' then return v.etat; end if;
  if p_cle is null or length(p_cle) not between 1 and 260 then return 'refuse'; end if;
  if p_fait then
    if (select count(*) from public.coches where lien_id = (v.l).id) >= 2000 then return 'trop'; end if;
    insert into public.coches (lien_id, cle) values ((v.l).id, p_cle) on conflict do nothing;
  else delete from public.coches where lien_id = (v.l).id and cle = p_cle; end if;
  return 'ok';
end $$;

create function public.sp_pret(p_jeton text, p_code text, p_mission uuid) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v record; m public.missions;
begin
  v := prive.verifier(p_jeton, p_code); if v.etat <> 'ok' then return v.etat; end if;
  update public.missions set fait_le = now() where id = p_mission and lien_id = (v.l).id and fait_le is null returning * into m;
  if found then insert into public.demandes (user_id, logement, type, qui, lien_id) values (m.user_id, m.logement, 'pret', (v.l).nom, (v.l).id); end if;
  return 'ok';
end $$;

-- une fiche vient d'être ouverte. Seulement une fiche que ce lien peut voir, une fois par jour, quarante au plus.
create function public.sp_trouve(p_jeton text, p_code text, p_logement text, p_cle text) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v record; l public.liens; w jsonb;
begin
  v := prive.verifier(p_jeton, p_code); l := v.l; if v.etat <> 'ok' then return v.etat; end if;
  select x.vue into w from public.vues x where x.user_id = l.user_id and x.role = l.role and x.logement = p_logement and x.logement = any (l.logements);
  if w is null or p_cle is null or not (case when p_cle like 'i:%' then coalesce(w->'pro'->'infos' ? substr(p_cle, 3), false)
    else coalesce(w->'s'->'objets' @> jsonb_build_array(jsonb_build_object('id', p_cle)), false) end) then return 'refuse'; end if;
  if (select count(*) from public.reponses r where r.lien_id = l.id and r.jour = prive.aujourdhui()) >= 40 then return 'trop'; end if;
  insert into public.reponses (user_id, logement, cle, lien_id, jour) values (l.user_id, p_logement, p_cle, l.id, prive.aujourdhui()) on conflict do nothing;
  return 'ok';
end $$;

-- ---------- qui peut appeler quoi ----------
revoke execute on all functions in schema prive from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.sp_compte(), public.sp_ecrire(integer, jsonb, jsonb), public.sp_lien(jsonb), public.sp_lien_couper(uuid), public.sp_lien_renouveler(uuid),
  public.sp_mission(jsonb), public.sp_mission_supprimer(uuid), public.sp_demande_traitee(uuid, boolean), public.sp_photo_ajouter(text, text), public.sp_photo(text), public.sp_supprimer_compte() to authenticated;
grant execute on function public.sp_ouvrir(text, text), public.sp_photo_lien(text, text, text), public.sp_demander(text, text, jsonb), public.sp_cocher(text, text, text, boolean), public.sp_pret(text, text, uuid), public.sp_trouve(text, text, text, text) to anon, authenticated;
