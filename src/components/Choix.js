import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, espaces } from './theme';

// Liste de pastilles à choix unique ou multiple.
export function Choix({ options, valeur, onChange, multiple = false }) {
  const estChoisi = (id) => (multiple ? valeur.includes(id) : valeur === id);
  const basculer = (id) => {
    if (!multiple) return onChange(id);
    onChange(valeur.includes(id) ? valeur.filter((v) => v !== id) : [...valeur, id]);
  };
  return (
    <View style={styles.ligne}>
      {options.map((o) => (
        <Pressable
          key={o.id}
          accessibilityRole={multiple ? 'checkbox' : 'radio'}
          accessibilityState={{ checked: estChoisi(o.id) }}
          onPress={() => basculer(o.id)}
          style={[styles.pastille, estChoisi(o.id) && styles.choisie]}
        >
          <Text style={[styles.texte, estChoisi(o.id) && styles.texteChoisi]}>{o.nom}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', flexWrap: 'wrap', gap: espaces.s },
  pastille: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    backgroundColor: couleurs.surface,
    minHeight: 40,
    justifyContent: 'center',
  },
  choisie: { backgroundColor: couleurs.accent, borderColor: couleurs.accent },
  texte: { fontSize: 15, color: couleurs.texte },
  texteChoisi: { color: '#fff', fontWeight: '600' },
});
