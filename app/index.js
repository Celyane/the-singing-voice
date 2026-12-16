import { useRouter } from 'expo-router';
import { useMemo } from 'react';

import { Carte, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { EtatCatalogue } from '../src/features/cours/EtatCatalogue';
import { prochainCours } from '../src/features/cours/texte';
import { useProgression } from '../src/features/progression/ProgressionProvider';
import { recommanderCours } from '../src/features/quiz/genres';

export default function Accueil() {
  const router = useRouter();
  const { cours } = useCatalogue();
  const { estTermine, termines, profil } = useProgression();

  const suivant = prochainCours(cours, estTermine);
  const nbTermines = cours.filter((c) => termines[c.id]).length;
  const recommandes = useMemo(
    () =>
      profil?.genres?.length
        ? recommanderCours(cours, profil.genres, new Set(Object.keys(termines)))
        : [],
    [cours, profil, termines],
  );
  const ouvrir = (id) => router.push({ pathname: '/cours/[id]', params: { id } });

  return (
    <Ecran>
      <EtatCatalogue />
      <SousTitre>Mon parcours</SousTitre>
      {cours.length ? (
        <Paragraphe doux>
          {nbTermines} cours terminé(s) sur {cours.length}
        </Paragraphe>
      ) : null}
      {suivant ? (
        <Carte
          titre={`Continuer : ${suivant.titre}`}
          sousTitre="Prochain cours du parcours"
          droite="▶"
          onPress={() => ouvrir(suivant.id)}
        />
      ) : cours.length ? (
        <Paragraphe>Bravo, tu as terminé tous les cours disponibles !</Paragraphe>
      ) : null}

      {recommandes.length ? (
        <>
          <SousTitre>Recommandé pour toi</SousTitre>
          {recommandes.map((c) => (
            <Carte
              key={c.id}
              titre={c.titre}
              sousTitre="Selon tes goûts musicaux"
              droite="›"
              onPress={() => ouvrir(c.id)}
            />
          ))}
        </>
      ) : null}

      <SousTitre>Cours</SousTitre>
      <Carte
        titre="Théorie"
        sousTitre="Respiration, posture, larynx…"
        droite="›"
        onPress={() => router.push('/theorie')}
      />
      <Carte
        titre="Chant"
        sousTitre="Exercices et chansons"
        droite="›"
        onPress={() => router.push('/chant')}
      />
      <Carte titre="Favoris" droite="★" onPress={() => router.push('/favoris')} />
      <Carte
        titre="Santé vocale"
        sousTitre="Pauses et signes d'alerte"
        droite="›"
        onPress={() => router.push('/sante-vocale')}
      />

      <SousTitre>Outils</SousTitre>
      <Carte
        titre="Accordeur"
        sousTitre="Vois la note que tu chantes"
        droite="›"
        onPress={() => router.push('/accordeur')}
      />
      <Carte
        titre="Notes et gammes"
        sousTitre="L'appli joue les notes"
        droite="›"
        onPress={() => router.push('/notes')}
      />
      <Carte
        titre="Analyse de la voix"
        sousTitre="Justesse, hauteur, souffle"
        droite="›"
        onPress={() => router.push('/analyse')}
      />
      <Carte
        titre="Quiz de départ"
        sousTitre={profil ? 'Refaire le quiz de tes goûts' : 'Adapte les cours à tes goûts'}
        droite="›"
        onPress={() => router.push('/quiz')}
      />

      <SousTitre>Réglages</SousTitre>
      <Carte
        titre="Compte et données"
        sousTitre="Synchroniser, confidentialité, déconnexion"
        droite="›"
        onPress={() => router.push('/parametres')}
      />
    </Ecran>
  );
}
