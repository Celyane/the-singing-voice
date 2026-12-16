-- À exécuter APRÈS avoir créé ton compte (Authentication > Users > Add user).
-- Remplace l'adresse ci-dessous par la tienne (dans Supabase seulement : ne l'enregistre pas dans le dépôt).
insert into public.lecteurs (user_id)
select id from auth.users where email = lower('ton-adresse@exemple.fr')
on conflict (user_id) do nothing;

-- Vérification : doit afficher une ligne.
select l.user_id, u.email from public.lecteurs l join auth.users u on u.id = l.user_id;
