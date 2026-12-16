import { StyleSheet, Text, View } from 'react-native';

import { couleurs, espaces } from './theme';
import { decouperTexte } from '../features/cours/texte';

export function TexteCours({ texte }) {
  return (
    <View style={styles.conteneur}>
      {decouperTexte(texte).map((bloc, i) => {
        if (bloc.type === 'titre')
          return (
            <Text key={i} style={styles.titre} accessibilityRole="header">
              {bloc.texte}
            </Text>
          );
        if (bloc.type === 'puce')
          return (
            <View key={i} style={styles.puce}>
              <Text style={styles.texte}>•</Text>
              <Text style={[styles.texte, styles.puceTexte]}>{bloc.texte}</Text>
            </View>
          );
        return (
          <Text key={i} style={styles.texte}>
            {bloc.texte}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { gap: espaces.s },
  titre: { fontSize: 18, fontWeight: '700', color: couleurs.texte, marginTop: espaces.m },
  texte: { fontSize: 16, lineHeight: 25, color: couleurs.texte },
  puce: { flexDirection: 'row', gap: espaces.s, paddingLeft: espaces.xs },
  puceTexte: { flex: 1 },
});
