# The singing voice

Application mobile (Android d'abord) pour apprendre à chanter gratuitement :
cours théoriques et cours de chant, utilisables hors ligne.

Le cahier des charges, les tâches et le suivi sont tenus dans Notion, dans la page du projet
« The singing voice » : [Cahier des charges](https://app.notion.com/p/431520112f8e815aa32dcf098049c919) et [Tâches et suivi](https://app.notion.com/p/431520112f8e81a38c4cef2d75a8a75a).

## Fonctionnalités

**V1**

- Connexion par e-mail et mot de passe, une seule fois : l'appli reste connectée (session chiffrée sur le téléphone).
- Cours de théorie et cours de chant, lus depuis Supabase, rangés du débutant à l'avancé (parcours progressif).
- Écran d'un cours : texte, chanson liée (lecture), exercice joué par l'appli, « terminé » et « favori ».
- Favoris et cours terminés gardés sur le téléphone, accueil « Continuer » vers le prochain cours du parcours.
- Hors ligne : copie locale des cours et des chansons, utilisée automatiquement sans réseau ou si Supabase est en pause.
- Santé vocale : conseils intégrés (pauses, signes d'alerte) et cours de la catégorie santé vocale.

**V2**

- Accordeur : la note chantée et l'écart en cents, en direct.
- Notes et gammes jouées par l'appli (8 gammes, toutes les toniques, 3 vitesses), fabriquées sur le téléphone.
- Quiz de départ : 5 groupes ou artistes préférés, analyse des genres, cours recommandés.
- Analyse de la voix sur le téléphone : justesse, hauteur (note centrale, étendue) et souffle (tenue des notes).

## Mise en service : ce que tu as à remplir

Il n'y a que deux choses à fournir : **la clé publique Supabase** (dans le fichier `.env`) et **ton mot de passe**
(créé dans Supabase, tapé une seule fois dans l'appli, jamais écrit dans un fichier).

### 1. Supabase (une fois, environ 15 minutes)

1. Crée un projet gratuit sur [supabase.com](https://supabase.com).
2. **Ferme les inscriptions** : Authentication > Sign In / Providers > désactive « Allow new users to sign up ».
3. **Crée ton compte** : Authentication > Users > Add user > Create new user, avec ton e-mail et un mot de passe
   long (12 caractères ou plus), et coche « Auto Confirm User ». C'est ce mot de passe que tu taperas dans l'appli.
4. **Crée les tables** : SQL Editor > New query, colle le contenu de `supabase/migrations/001_schema.sql`, Run.
5. **Autorise ton compte** : colle `supabase/migrations/002_autoriser_mon_compte.sql`, remplace l'adresse d'exemple
   par la tienne **dans l'éditeur Supabase seulement**, Run. Une ligne avec ton e-mail doit s'afficher.
6. **Ajoute les brouillons de cours** : colle `supabase/seed.sql`, Run. Les 10 cours arrivent en brouillon.
7. **Relis puis publie** chaque cours : Table Editor > cours > colonne `statut` = `publie`.
8. **Chansons** (facultatif) : Storage > bucket `chansons` > Upload (mp3, m4a, ogg ou wav, 50 Mo au plus).
   Puis Table Editor > chansons > Insert row (titre, artiste, `fichier_audio` = nom exact du fichier).
   Pour lier une chanson à un cours, copie l'`id` de la chanson dans la colonne `chanson_id` du cours.

### 2. La clé dans le projet

1. Copie `.env.example` en `.env` à la racine du projet.
2. Dans Supabase > Project Settings > API (ou « API Keys ») :
   - `EXPO_PUBLIC_SUPABASE_URL` = l'adresse du projet (`https://xxxx.supabase.co`) ;
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = la clé **publique** (`anon public` ou `sb_publishable_…`).
3. Ne mets jamais la clé `service_role` / `secret` : l'appli refuse de démarrer si tu le fais.
   Le fichier `.env` est ignoré par git et n'est jamais envoyé sur GitHub.

La clé publique est faite pour être dans l'appli : la sécurité repose sur les règles d'accès de Supabase
(seul ton compte, autorisé à l'étape 5, peut lire cours et chansons ; personne ne peut rien modifier depuis l'appli).

### 3. Lancer l'appli sur ton Android

Il faut sur l'ordinateur : Node.js (version LTS), Android Studio avec un SDK Android installé,
et ton téléphone en mode développeur avec le débogage USB activé, branché en USB.

```bash
npm install
npx expo run:android
```

Ou, depuis Android Studio : `npx expo prebuild --platform android`, ouvre le dossier `android`, attends Gradle,
lance `npx expo start` dans un terminal, puis **Run** sur ton téléphone.
Après toute modification du `.env`, relance la fabrication (`npx expo run:android`).

Le dossier `android` est généré : il n'est pas suivi dans le dépôt et peut être régénéré à tout moment.

## Données personnelles

- **Sur Supabase** : uniquement ton e-mail de connexion (géré par Supabase Auth). Aucune donnée d'usage n'y est envoyée.
- **Sur le téléphone** : cours terminés (avec date), favoris, genres musicaux du quiz (pas les noms des groupes),
  copie des cours et chansons, session de connexion (chiffrée dans le coffre Android). Sauvegarde Android désactivée.
- **Micro** : utilisé seulement par l'accordeur et l'analyse, quand tu les démarres. Le son est analysé en direct
  puis oublié : rien n'est enregistré ni envoyé.
- **Aucun** outil de mesure d'audience, publicité ou service tiers. Les journaux n'existent qu'en développement et
  masquent e-mails et jetons.
- **Effacement** : Compte et données > « Effacer mes données de ce téléphone ». Pour supprimer le compte lui-même :
  Supabase > Authentication > Users > supprimer l'utilisateur.
- Droits d'auteur : les chansons sont pour un usage personnel ; à revoir avant toute ouverture au public.

## Organisation du code

- `app/` : les écrans (Expo Router). Les écrans protégés ne sont accessibles qu'une fois connecté.
- `src/features/` : un dossier par fonctionnalité (`cours`, `chansons`, `progression`, `sante-vocale`, `connexion`,
  `musique`, `voix`, `quiz`).
- `src/services/` : Supabase, stockage chiffré de la session, stockage simple, cache hors ligne, catalogue.
  Les écrans ne passent que par ici.
- `src/components/` : éléments d'interface partagés.
- `supabase/` : tables, règles d'accès, autorisation du compte et brouillons de cours.
- `tests/` : tests automatiques (logique, sécurité de la configuration, hors ligne, parcours dans l'appli).

## Vérifications

```bash
npm run check   # lint + format + tests
```
