import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TexteCours } from '../../src/components/TexteCours';
import { Bouton, Ecran, Paragraphe, Titre } from '../../src/components/ui';
import { espaces } from '../../src/components/theme';
import { LecteurChanson } from '../../src/features/chansons/LecteurChanson';
import { useCatalogue } from '../../src/features/cours/CatalogueProvider';
import { LIBELLES_CATEGORIES, LIBELLES_NIVEAUX } from '../../src/features/cours/texte';
import { BoutonExercice } from '../../src/features/musique/BoutonExercice';
import { useProgression } from '../../src/features/progression/ProgressionProvider';

export default function UnCours() {
  const { id } = useLocalSearchParams();
  const { coursParId, chansonParId, chargement } = useCatalogue();
  const { estTermine, estFavori, basculerTermine, basculerFavori, termines } = useProgression();
  const cours = coursParId(String(id));

  if (!cours) {
    return (
      <Ecran>
        <Paragraphe>{chargement ? 'Chargement…' : "Ce cours n'est pas disponible."}</Paragraphe>
      </Ecran>
    );
  }

  const termine = estTermine(cours.id);
  const favori = estFavori(cours.id);
  const dateFin = termine ? new Date(termines[cours.id]).toLocaleDateString('fr-FR') : null;

  return (
    <Ecran>
      <Stack.Screen options={{ title: cours.type === 'theorie' ? 'Théorie' : 'Chant' }} />
      <Titre>{cours.titre}</Titre>
      <Paragraphe doux>
        {LIBELLES_CATEGORIES[cours.categorie] ?? cours.categorie} ·{' '}
        {LIBELLES_NIVEAUX[cours.niveau] ?? ''}
      </Paragraphe>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Bouton
            titre={termine ? '✓ Terminé' : 'Marquer terminé'}
            variante={termine ? 'secondaire' : 'principal'}
            onPress={() => basculerTermine(cours.id)}
          />
        </View>
        <View style={styles.action}>
          <Bouton
            titre={favori ? '★ Favori' : 'Ajouter aux favoris'}
            variante="secondaire"
            onPress={() => basculerFavori(cours.id)}
          />
        </View>
      </View>
      {dateFin ? <Paragraphe doux>Terminé le {dateFin}</Paragraphe> : null}
      <LecteurChanson chanson={chansonParId(cours.chanson_id)} />
      {cours.exercice ? <BoutonExercice exercice={cours.exercice} /> : null}
      <TexteCours texte={cours.texte} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: espaces.s, marginVertical: espaces.s },
  action: { flex: 1 },
});
