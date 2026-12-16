Tables (`cours`, `chansons`, `lecteurs`), règles d'accès et stockage privé `chansons`.

- `migrations/001_schema.sql` : à exécuter en premier (relançable sans risque).
- `migrations/002_autoriser_mon_compte.sql` : autorise ton compte à lire le contenu (remplacer l'e-mail dans Supabase).
- `seed.sql` : 10 brouillons de cours à relire, puis publier (`statut = 'publie'`).

Règles : lecture seule, réservée aux comptes listés dans `lecteurs` ; seuls les cours publiés sont visibles ;
aucune écriture possible depuis l'appli. Le texte des cours accepte `## titre` et `- puce`.
Exercice facultatif d'un cours : `gamme:tonique`, par exemple `majeure:C4` ou `pentatonique-mineure:A3`.
