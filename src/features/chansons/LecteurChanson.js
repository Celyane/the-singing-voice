import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { StyleSheet, View } from 'react-native';

import { audioDisponible, fichierAudioLocal } from '../../services/cacheHorsLigne';
import { Bouton, Paragraphe } from '../../components/ui';
import { couleurs, espaces } from '../../components/theme';

function formatDuree(secondes) {
  const s = Math.max(0, Math.floor(secondes || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Lit la chanson depuis la copie sur le téléphone : fonctionne en mode avion.
export function LecteurChanson({ chanson }) {
  const disponible = chanson ? audioDisponible(chanson) : false;
  const lecteur = useAudioPlayer(disponible ? { uri: fichierAudioLocal(chanson).uri } : null);
  const statut = useAudioPlayerStatus(lecteur);

  if (!chanson) return null;
  return (
    <View style={styles.boite}>
      <Paragraphe>
        🎵 {chanson.titre}
        {chanson.artiste ? ` · ${chanson.artiste}` : ''}
      </Paragraphe>
      {disponible ? (
        <>
          <Paragraphe doux>
            {formatDuree(statut.currentTime)} /{' '}
            {formatDuree(statut.duration || chanson.duree_secondes)}
          </Paragraphe>
          <View style={styles.ligne}>
            <View style={styles.bouton}>
              <Bouton
                titre={statut.playing ? 'Pause' : 'Écouter'}
                onPress={() => (statut.playing ? lecteur.pause() : lecteur.play())}
              />
            </View>
            <View style={styles.bouton}>
              <Bouton
                titre="Recommencer"
                variante="secondaire"
                onPress={() => {
                  lecteur.seekTo(0);
                  lecteur.play();
                }}
              />
            </View>
          </View>
        </>
      ) : (
        <Paragraphe doux>
          La chanson n&apos;est pas encore sur le téléphone. Elle sera téléchargée à la prochaine
          connexion au réseau.
        </Paragraphe>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  boite: {
    backgroundColor: couleurs.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    padding: espaces.m,
    gap: espaces.s,
  },
  ligne: { flexDirection: 'row', gap: espaces.s },
  bouton: { flex: 1 },
});
