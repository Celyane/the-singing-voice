# The singing voice

Application web installable (PWA) pour apprendre à chanter avec un suivi personnel :
exercices guidés, accordeur, enregistrements, reviews et théorie.

La fiche projet, le plan et le suivi des tâches sont tenus dans Notion.

## État actuel

Squelette de l'appli et page de test du micro (enregistrer 5 secondes puis réécouter),
pour vérifier que l'enregistrement marche sur un téléphone Android.

## Lancer en local

```bash
npm install
npm run dev
```

Le micro demande une adresse sécurisée : `localhost` sur ordinateur, ou une adresse `https` sur téléphone.

## Technos

- Vite + React + TypeScript
- Web Audio API et MediaRecorder (intégrés au navigateur)
