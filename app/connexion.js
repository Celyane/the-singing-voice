import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Bandeau, Bouton, Paragraphe, Titre } from '../src/components/ui';
import { couleurs, espaces } from '../src/components/theme';
import { useSession } from '../src/features/connexion/SessionProvider';

export default function Connexion() {
  const { seConnecter } = useSession();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const valide = /^\S+@\S+\.\S+$/.test(email.trim()) && motDePasse.length > 0;

  async function envoyer() {
    if (!valide || envoi) return;
    setEnvoi(true);
    setErreur(null);
    try {
      await seConnecter(email, motDePasse);
      setMotDePasse('');
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.ecran}>
      <View style={styles.boite}>
        <Titre>The singing voice</Titre>
        <Paragraphe doux>
          Connecte-toi une fois : l&apos;appli reste connectée ensuite, même hors ligne.
        </Paragraphe>
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.champ}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="username"
          accessibilityLabel="E-mail"
          maxLength={254}
        />
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.champ}
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          accessibilityLabel="Mot de passe"
          onSubmitEditing={envoyer}
          maxLength={200}
        />
        {erreur ? <Bandeau type="erreur">{erreur}</Bandeau> : null}
        <Bouton titre="Se connecter" onPress={envoyer} desactive={!valide} chargement={envoi} />
        <Paragraphe doux>
          Seule ton adresse e-mail sert à te connecter. Tes cours terminés, favoris et réglages
          restent sur ce téléphone.
        </Paragraphe>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond, justifyContent: 'center' },
  boite: { padding: espaces.l, gap: espaces.s },
  label: { fontSize: 15, fontWeight: '600', color: couleurs.texte, marginTop: espaces.s },
  champ: {
    backgroundColor: couleurs.surface,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: espaces.m,
    paddingVertical: 12,
    fontSize: 16,
    color: couleurs.texte,
  },
});
