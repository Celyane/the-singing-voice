import { StyleSheet, Text, View } from 'react-native';

// Écran d'accueil provisoire : sert au premier test (l'appli se lance sur Android).
export default function Accueil() {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>The singing voice</Text>
      <Text style={styles.texte}>Apprendre à chanter, à portée de main.</Text>
      <Text style={styles.note}>
        Si tu lis ce texte sur ton téléphone, le premier test est réussi.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  titre: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  texte: { fontSize: 16, color: '#444', marginBottom: 24, textAlign: 'center' },
  note: { fontSize: 14, color: '#888', textAlign: 'center' },
});
