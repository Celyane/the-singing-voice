# The singing voice

Application mobile (Android d'abord) pour apprendre à chanter gratuitement :
cours théoriques et cours de chant, utilisables hors ligne.

Le cahier des charges, les tâches et le suivi sont tenus dans Notion, dans la page du projet
« The singing voice » : [Cahier des charges](https://app.notion.com/p/431520112f8e815aa32dcf098049c919) et [Tâches et suivi](https://app.notion.com/p/431520112f8e81a38c4cef2d75a8a75a).

## Technos

Expo (React Native) en JavaScript, Expo Router pour les écrans, ESLint et Prettier.

## Lancer l'appli sur ton Android depuis Android Studio

Il faut sur l'ordinateur : Node.js (version LTS), Android Studio avec un SDK Android installé,
et ton téléphone en mode développeur avec le débogage USB activé, branché en USB.

1. Récupérer le code puis installer les dépendances :
   ```bash
   npm install
   ```
2. Générer le projet Android :
   ```bash
   npx expo prebuild --platform android
   ```
3. Dans Android Studio : **Open**, choisir le dossier `android` du projet, attendre la fin de la synchronisation Gradle.
4. Dans un terminal, à la racine du projet, démarrer le serveur de code :
   ```bash
   npx expo start
   ```
5. Dans Android Studio, choisir ton téléphone dans la liste des appareils et cliquer sur **Run**.

Raccourci sans ouvrir Android Studio : `npx expo run:android` fait les étapes 2 à 5 d'un coup.

Le dossier `android` est généré : il n'est pas suivi dans le dépôt et peut être régénéré à tout moment.

## Organisation du code

- `app/` : les écrans.
- `src/features/` : un dossier par fonctionnalité.
- `src/services/` : accès à Supabase, au stockage simple et au cache hors ligne.
- `src/components/` : éléments d'interface partagés.
- `supabase/` : tables et règles d'accès.

## Vérifications

```bash
npm run lint
npm run format:check
```
