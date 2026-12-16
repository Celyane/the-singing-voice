-- The singing voice : tables, règles d'accès et stockage privé.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Le script peut être relancé sans risque (il ne supprime aucune donnée).

-- Chansons : fichiers audio fournis par Célyane, rangés dans le stockage privé « chansons ».
create table if not exists public.chansons (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (char_length(titre) between 1 and 200),
  artiste text not null default '' check (char_length(artiste) <= 200),
  -- Chemin du fichier dans le bucket « chansons », par exemple « ma-chanson.mp3 ».
  fichier_audio text not null check (
    char_length(fichier_audio) <= 300
    and fichier_audio ~ '^[A-Za-z0-9._/-]+$'
    and fichier_audio !~ '\.\.'
  ),
  duree_secondes integer check (duree_secondes is null or duree_secondes between 0 and 36000),
  mis_a_jour_le timestamptz not null default now()
);

-- Cours : théorie ou chant, ordonnés dans le parcours, publiés après validation.
create table if not exists public.cours (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (char_length(titre) between 1 and 200),
  type text not null check (type in ('theorie', 'chant')),
  categorie text not null check (
    categorie in (
      'respiration', 'anatomie', 'larynx', 'gammes', 'riffs',
      'emotions', 'passages-de-voix', 'sante-vocale', 'echauffement', 'interpretation'
    )
  ),
  niveau text not null default 'debutant' check (niveau in ('debutant', 'intermediaire', 'avance')),
  ordre integer not null default 0,
  texte text not null default '' check (char_length(texte) <= 50000),
  -- Exercice facultatif joué par l'appli, par exemple « majeure:C4 » (gamme de do majeur).
  exercice text check (exercice is null or exercice ~ '^[a-z-]{3,30}:[A-G]#?[2-6]$'),
  chanson_id uuid references public.chansons (id) on delete set null,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'publie')),
  mis_a_jour_le timestamptz not null default now()
);

create index if not exists cours_parcours_idx on public.cours (statut, type, ordre);

-- Date de mise à jour tenue automatiquement.
create or replace function public.maj_date() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.mis_a_jour_le = now();
  return new;
end;
$$;

drop trigger if exists cours_maj_date on public.cours;
create trigger cours_maj_date before update on public.cours
  for each row execute function public.maj_date();
drop trigger if exists chansons_maj_date on public.chansons;
create trigger chansons_maj_date before update on public.chansons
  for each row execute function public.maj_date();

-- Comptes autorisés à lire les cours et les chansons (sécurité en plus de la fermeture des inscriptions) :
-- même si quelqu'un réussissait à créer un compte, il ne verrait rien.
create table if not exists public.lecteurs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ajoute_le timestamptz not null default now()
);
alter table public.lecteurs enable row level security;
revoke all on public.lecteurs from anon, authenticated;

create or replace function public.est_lecteur() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lecteurs where user_id = (select auth.uid()));
$$;
revoke all on function public.est_lecteur() from public, anon;
grant execute on function public.est_lecteur() to authenticated;

-- Règles d'accès : lecture seule, et seulement pour un compte connecté et autorisé.
-- Aucune écriture depuis l'appli : le contenu se gère dans le tableau de bord Supabase.
alter table public.cours enable row level security;
alter table public.chansons enable row level security;

revoke all on public.cours, public.chansons from anon;
revoke insert, update, delete, truncate on public.cours, public.chansons from authenticated;
grant select on public.cours, public.chansons to authenticated;

drop policy if exists "cours publies lisibles par un compte connecte" on public.cours;
create policy "cours publies lisibles par un compte connecte" on public.cours
  for select to authenticated using (statut = 'publie' and (select public.est_lecteur()));

drop policy if exists "chansons lisibles par un compte connecte" on public.chansons;
create policy "chansons lisibles par un compte connecte" on public.chansons
  for select to authenticated using ((select public.est_lecteur()));

-- Stockage privé des fichiers audio (50 Mo maximum par fichier, formats audio seulement).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chansons', 'chansons', false, 52428800,
        array['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/x-wav'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "audio lisible par un compte connecte" on storage.objects;
create policy "audio lisible par un compte connecte" on storage.objects
  for select to authenticated using (bucket_id = 'chansons' and (select public.est_lecteur()));
