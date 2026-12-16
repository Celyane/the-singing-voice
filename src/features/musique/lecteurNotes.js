import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';

import { frequenceDeMidi } from './notes';
import { genererWav } from './synthese';

// Joue une suite de notes fabriquées par l'appli (aucun fichier à télécharger).
let lecteur = null;
let compteur = 0;

export async function jouerNotes(midis, options) {
  arreterNotes();
  await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
  const octets = genererWav(midis.map(frequenceDeMidi), options);
  compteur += 1;
  const fichier = new File(Paths.cache, `notes-${compteur % 2}.wav`);
  await fichier.write(octets);
  lecteur = createAudioPlayer({ uri: fichier.uri });
  lecteur.play();
}

export function arreterNotes() {
  if (lecteur) {
    try {
      lecteur.pause();
      lecteur.remove();
    } catch {
      // déjà libéré
    }
    lecteur = null;
  }
}
