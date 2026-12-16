import { StyleSheet, Text, View } from 'react-native';

import { Bandeau, Bouton, Ecran, Paragraphe } from '../src/components/ui';
import { couleurs, espaces } from '../src/components/theme';
import { noteProche } from '../src/features/musique/notes';
import { useHauteurMicro } from '../src/features/voix/useHauteurMicro';

export default function Accordeur() {
  const { actif, frequenceLissee: lisse, erreur, demarrer, arreter } = useHauteurMicro();
  const note = lisse ? noteProche(lisse) : null;
  const juste = note && Math.abs(note.cents) <= 10;
  const position = note ? Math.max(-50, Math.min(50, note.cents)) : 0;

  return (
    <Ecran>
      <Paragraphe doux>
        Chante une note tenue : l&apos;accordeur affiche la note la plus proche et l&apos;écart en
        cents (100 cents = un demi-ton). Le son du micro est analysé en direct et n&apos;est jamais
        enregistré.
      </Paragraphe>
      {erreur ? <Bandeau type="erreur">{erreur}</Bandeau> : null}
      <View style={styles.cadran} accessibilityLiveRegion="polite">
        <Text style={[styles.note, juste && styles.juste]}>
          {note ? note.nom : actif ? '…' : '—'}
        </Text>
        <Text style={styles.detail}>
          {note
            ? `${lisse.toFixed(1)} Hz · ${note.cents > 0 ? '+' : ''}${note.cents} cents`
            : actif
              ? 'Chante une note'
              : 'Micro coupé'}
        </Text>
        <View style={styles.jauge}>
          <View style={styles.centre} />
          {note ? (
            <View
              style={[
                styles.aiguille,
                juste && styles.aiguilleJuste,
                { left: `${50 + position}%` },
              ]}
            />
          ) : null}
        </View>
        <View style={styles.legende}>
          <Text style={styles.detail}>trop bas</Text>
          <Text style={styles.detail}>trop haut</Text>
        </View>
      </View>
      <Bouton
        titre={actif ? 'Arrêter' : 'Démarrer le micro'}
        onPress={actif ? arreter : demarrer}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  cadran: {
    backgroundColor: couleurs.surface,
    borderRadius: 16,
    padding: espaces.l,
    alignItems: 'center',
    gap: espaces.s,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    marginVertical: espaces.m,
  },
  note: { fontSize: 64, fontWeight: '700', color: couleurs.texte },
  juste: { color: couleurs.succes },
  detail: { fontSize: 15, color: couleurs.texteDoux },
  jauge: {
    width: '100%',
    height: 24,
    backgroundColor: couleurs.accentClair,
    borderRadius: 12,
    marginTop: espaces.m,
  },
  centre: {
    position: 'absolute',
    left: '50%',
    width: 2,
    height: 24,
    backgroundColor: couleurs.succes,
  },
  aiguille: {
    position: 'absolute',
    width: 6,
    height: 24,
    marginLeft: -3,
    borderRadius: 3,
    backgroundColor: couleurs.accent,
  },
  aiguilleJuste: { backgroundColor: couleurs.succes },
  legende: { width: '100%', flexDirection: 'row', justifyContent: 'space-between' },
});
