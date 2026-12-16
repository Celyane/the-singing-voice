import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { couleurs, espaces } from './theme';

export function Ecran({ children, defilable = true }) {
  if (!defilable) return <View style={styles.ecran}>{children}</View>;
  return (
    <ScrollView style={styles.fond} contentContainerStyle={styles.contenu}>
      {children}
    </ScrollView>
  );
}

export function Titre({ children }) {
  return (
    <Text style={styles.titre} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function SousTitre({ children }) {
  return (
    <Text style={styles.sousTitre} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Paragraphe({ children, doux = false }) {
  return <Text style={[styles.paragraphe, doux && styles.doux]}>{children}</Text>;
}

export function Bouton({
  titre,
  onPress,
  variante = 'principal',
  desactive = false,
  chargement = false,
}) {
  const secondaire = variante === 'secondaire';
  const danger = variante === 'danger';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desactive || chargement }}
      disabled={desactive || chargement}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bouton,
        secondaire && styles.boutonSecondaire,
        danger && styles.boutonDanger,
        (desactive || chargement) && styles.boutonDesactive,
        pressed && styles.boutonPresse,
      ]}
    >
      {chargement ? (
        <ActivityIndicator color={secondaire ? couleurs.accent : '#fff'} />
      ) : (
        <Text style={[styles.boutonTexte, secondaire && styles.boutonTexteSecondaire]}>
          {titre}
        </Text>
      )}
    </Pressable>
  );
}

export function Carte({ titre, sousTitre, droite, onPress }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.carte, pressed && onPress && styles.boutonPresse]}
    >
      <View style={styles.carteTexte}>
        <Text style={styles.carteTitre}>{titre}</Text>
        {sousTitre ? <Text style={styles.carteSousTitre}>{sousTitre}</Text> : null}
      </View>
      {droite ? <Text style={styles.carteDroite}>{droite}</Text> : null}
    </Pressable>
  );
}

export function Bandeau({ children, type = 'info' }) {
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.bandeau,
        type === 'erreur' && styles.bandeauErreur,
        type === 'attention' && styles.bandeauAttention,
      ]}
    >
      <Text style={styles.bandeauTexte}>{children}</Text>
    </View>
  );
}

export function Chargement({ texte = 'Chargement…' }) {
  return (
    <View style={styles.centre}>
      <ActivityIndicator color={couleurs.accent} size="large" />
      <Text style={[styles.paragraphe, styles.doux]}>{texte}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: couleurs.fond },
  ecran: { flex: 1, backgroundColor: couleurs.fond, padding: espaces.m },
  contenu: { padding: espaces.m, paddingBottom: espaces.xl * 2, gap: espaces.s },
  titre: { fontSize: 26, fontWeight: '700', color: couleurs.texte, marginBottom: espaces.s },
  sousTitre: { fontSize: 19, fontWeight: '700', color: couleurs.texte, marginTop: espaces.m },
  paragraphe: { fontSize: 16, lineHeight: 24, color: couleurs.texte },
  doux: { color: couleurs.texteDoux },
  bouton: {
    backgroundColor: couleurs.accent,
    paddingVertical: 14,
    paddingHorizontal: espaces.m,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  boutonSecondaire: { backgroundColor: couleurs.accentClair },
  boutonDanger: { backgroundColor: couleurs.alerte },
  boutonDesactive: { opacity: 0.5 },
  boutonPresse: { opacity: 0.75 },
  boutonTexte: { color: '#fff', fontSize: 16, fontWeight: '600' },
  boutonTexteSecondaire: { color: couleurs.accent },
  carte: {
    backgroundColor: couleurs.surface,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 12,
    padding: espaces.m,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  carteTexte: { flex: 1, gap: 2 },
  carteTitre: { fontSize: 16, fontWeight: '600', color: couleurs.texte },
  carteSousTitre: { fontSize: 14, color: couleurs.texteDoux },
  carteDroite: { fontSize: 18, color: couleurs.accent, marginLeft: espaces.s },
  bandeau: { backgroundColor: couleurs.accentClair, padding: espaces.m, borderRadius: 10 },
  bandeauErreur: { backgroundColor: '#FBE4E2' },
  bandeauAttention: { backgroundColor: '#FFF1D6' },
  bandeauTexte: { fontSize: 15, lineHeight: 21, color: couleurs.texte },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaces.m,
    padding: espaces.l,
  },
});
