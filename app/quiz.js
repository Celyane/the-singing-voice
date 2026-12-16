import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Choix } from '../src/components/Choix';
import { Bandeau, Bouton, Carte, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { couleurs, espaces } from '../src/components/theme';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { useProgression } from '../src/features/progression/ProgressionProvider';
import {
  GENRES,
  analyserGenres,
  genresConnus,
  recommanderCours,
} from '../src/features/quiz/genres';

const OPTIONS_GENRES = Object.entries(GENRES).map(([id, g]) => ({ id, nom: g.nom }));

export default function Quiz() {
  const router = useRouter();
  const { cours } = useCatalogue();
  const { profil, enregistrerProfil, termines } = useProgression();
  const [noms, setNoms] = useState(['', '', '', '', '']);
  const [genresManuels, setGenresManuels] = useState([[], [], [], [], []]);
  const [resultat, setResultat] = useState(null);

  const groupes = noms.map((nom, i) => {
    const connus = genresConnus(nom);
    return { nom: nom.trim(), connus, genres: connus ?? genresManuels[i] };
  });
  const remplis = groupes.filter((g) => g.nom);
  const incomplet = remplis.some((g) => !g.genres.length);

  const valider = () => {
    const genres = analyserGenres(remplis);
    // Seuls les genres sont gardés sur le téléphone, pas les noms des groupes.
    enregistrerProfil({ genres, faitLe: new Date().toISOString() });
    setResultat(genres);
  };

  const affiches = resultat ?? (profil?.genres?.length ? profil.genres : null);
  const recommandes = affiches
    ? recommanderCours(cours, affiches, new Set(Object.keys(termines)), 5)
    : [];

  return (
    <Ecran>
      <Paragraphe doux>
        Donne jusqu&apos;à 5 groupes ou artistes que tu aimes chanter, du préféré au moins préféré.
        L&apos;appli en déduit tes genres et met en avant les cours utiles. Tout reste sur ton
        téléphone, et seuls les genres sont gardés.
      </Paragraphe>
      {noms.map((nom, i) => (
        <View key={i} style={styles.groupe}>
          <Text style={styles.label}>Groupe ou artiste {i + 1}</Text>
          <TextInput
            style={styles.champ}
            value={nom}
            maxLength={80}
            onChangeText={(t) => setNoms((n) => n.map((x, j) => (j === i ? t : x)))}
            accessibilityLabel={`Groupe ou artiste ${i + 1}`}
          />
          {groupes[i].nom && groupes[i].connus ? (
            <Text style={styles.detecte}>
              Genre : {groupes[i].connus.map((g) => GENRES[g].nom).join(', ')}
            </Text>
          ) : null}
          {groupes[i].nom && !groupes[i].connus ? (
            <>
              <Text style={styles.detecte}>
                Artiste inconnu de l&apos;appli : choisis son ou ses genres.
              </Text>
              <Choix
                multiple
                options={OPTIONS_GENRES}
                valeur={genresManuels[i]}
                onChange={(v) => setGenresManuels((g) => g.map((x, j) => (j === i ? v : x)))}
              />
            </>
          ) : null}
        </View>
      ))}
      {incomplet ? (
        <Bandeau type="attention">Choisis un genre pour chaque artiste inconnu.</Bandeau>
      ) : null}
      <Bouton
        titre="Analyser mes goûts"
        desactive={!remplis.length || incomplet}
        onPress={valider}
      />

      {affiches ? (
        <>
          <SousTitre>{resultat ? 'Tes genres' : 'Tes genres (dernier quiz)'}</SousTitre>
          {affiches.map((g) => (
            <Paragraphe key={g.id}>
              {g.nom} : {g.part} %
            </Paragraphe>
          ))}
          <SousTitre>Cours conseillés</SousTitre>
          {recommandes.length ? (
            recommandes.map((c) => (
              <Carte
                key={c.id}
                titre={c.titre}
                droite="›"
                onPress={() => router.push({ pathname: '/cours/[id]', params: { id: c.id } })}
              />
            ))
          ) : (
            <Paragraphe doux>Aucun cours correspondant pour le moment.</Paragraphe>
          )}
        </>
      ) : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  groupe: { gap: espaces.xs, marginTop: espaces.s },
  label: { fontSize: 15, fontWeight: '600', color: couleurs.texte },
  champ: {
    backgroundColor: couleurs.surface,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: espaces.m,
    paddingVertical: 10,
    fontSize: 16,
    color: couleurs.texte,
  },
  detecte: { fontSize: 14, color: couleurs.texteDoux },
});
