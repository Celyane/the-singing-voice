import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

import { creerFenetreur, detecterHauteur, versEchantillons, volumeEfficace } from './hauteur';
import { journaliserErreur } from '../../lib/journal';

const FREQUENCE_ANALYSE = 24000;
const TAILLE_FENETRE = 1536;

// Écoute le micro et donne la hauteur chantée en direct.
// Le son n'est ni enregistré dans un fichier ni envoyé : seules les hauteurs sont calculées.
export function useHauteurMicro({ surMesure } = {}) {
  const [actif, setActif] = useState(false);
  const [frequence, setFrequence] = useState(null);
  const [volume, setVolume] = useState(0);
  const [erreur, setErreur] = useState(null);
  const fenetreur = useRef(creerFenetreur(TAILLE_FENETRE));
  const debut = useRef(0);
  const surMesureRef = useRef(surMesure);
  const historique = useRef([]);
  const [frequenceLissee, setFrequenceLissee] = useState(null);
  useEffect(() => {
    surMesureRef.current = surMesure;
  }, [surMesure]);

  const onBuffer = useCallback((tampon) => {
    const facteur = Math.max(1, Math.round(tampon.sampleRate / FREQUENCE_ANALYSE));
    const echantillons = versEchantillons(tampon.data, {
      encoding: 'float32',
      channels: tampon.channels,
      facteur,
    });
    const frequenceAnalyse = tampon.sampleRate / facteur;
    for (const fenetre of fenetreur.current(echantillons)) {
      const f = detecterHauteur(fenetre, frequenceAnalyse);
      const v = volumeEfficace(fenetre);
      setFrequence(f);
      setVolume(v);
      // Affichage plus stable : médiane des 5 dernières hauteurs.
      historique.current = f ? [...historique.current.slice(-4), f] : [];
      setFrequenceLissee(mediane(historique.current));
      surMesureRef.current?.({ t: (Date.now() - debut.current) / 1000, frequence: f, volume: v });
    }
  }, []);

  const { stream } = useAudioStream({
    sampleRate: 48000,
    channels: 1,
    encoding: 'float32',
    onBuffer,
  });

  const demarrer = useCallback(async () => {
    setErreur(null);
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setErreur(
        "L'accès au micro est refusé. Tu peux l'autoriser dans les réglages Android de l'appli.",
      );
      return false;
    }
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      fenetreur.current = creerFenetreur(TAILLE_FENETRE);
      debut.current = Date.now();
      await stream.start();
      setActif(true);
      return true;
    } catch (e) {
      journaliserErreur('micro', e);
      setErreur("Impossible d'utiliser le micro pour le moment.");
      return false;
    }
  }, [stream]);

  const arreter = useCallback(() => {
    try {
      if (stream.isStreaming) stream.stop();
    } catch (e) {
      journaliserErreur('micro', e);
    }
    setActif(false);
    setFrequence(null);
    setFrequenceLissee(null);
    historique.current = [];
    setVolume(0);
    setAudioModeAsync({ allowsRecording: false }).catch(() => {});
  }, [stream]);

  // Coupe le micro en quittant l'écran.
  useEffect(() => () => arreter(), [arreter]);

  return { actif, frequence, frequenceLissee, volume, erreur, demarrer, arreter };
}

function mediane(valeurs) {
  if (!valeurs.length) return null;
  const tries = [...valeurs].sort((a, b) => a - b);
  return tries[Math.floor(tries.length / 2)];
}
