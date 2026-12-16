// Fabrique un fichier WAV (16 bits, mono) qui joue une suite de notes, sans aucun service externe.

export const FREQUENCE_ECHANTILLONNAGE = 22050;

export function genererWav(frequences, { dureeNote = 0.55, silence = 0.06, volume = 0.5 } = {}) {
  const fe = FREQUENCE_ECHANTILLONNAGE;
  const echantillonsNote = Math.round(dureeNote * fe);
  const echantillonsSilence = Math.round(silence * fe);
  const total = frequences.length * (echantillonsNote + echantillonsSilence);
  const pcm = new Int16Array(total);

  let position = 0;
  for (const f of frequences) {
    for (let i = 0; i < echantillonsNote; i += 1) {
      const t = i / fe;
      // Son doux proche d'un piano électrique : fondamentale et deux harmoniques.
      const onde =
        Math.sin(2 * Math.PI * f * t) +
        0.35 * Math.sin(4 * Math.PI * f * t) +
        0.12 * Math.sin(6 * Math.PI * f * t);
      const attaque = Math.min(1, t / 0.015);
      const declin = Math.exp(-2.8 * t);
      const fin = Math.min(1, (echantillonsNote - i) / (0.03 * fe));
      const valeur = (onde / 1.47) * attaque * declin * fin * volume;
      pcm[position + i] = Math.max(-32767, Math.min(32767, Math.round(valeur * 32767)));
    }
    position += echantillonsNote + echantillonsSilence;
  }
  return encoderWav(pcm, fe);
}

export function encoderWav(pcm, frequenceEchantillonnage) {
  const octetsDonnees = pcm.length * 2;
  const tampon = new ArrayBuffer(44 + octetsDonnees);
  const vue = new DataView(tampon);
  const ecrireTexte = (offset, texte) => {
    for (let i = 0; i < texte.length; i += 1) vue.setUint8(offset + i, texte.charCodeAt(i));
  };
  ecrireTexte(0, 'RIFF');
  vue.setUint32(4, 36 + octetsDonnees, true);
  ecrireTexte(8, 'WAVE');
  ecrireTexte(12, 'fmt ');
  vue.setUint32(16, 16, true);
  vue.setUint16(20, 1, true); // PCM
  vue.setUint16(22, 1, true); // mono
  vue.setUint32(24, frequenceEchantillonnage, true);
  vue.setUint32(28, frequenceEchantillonnage * 2, true);
  vue.setUint16(32, 2, true);
  vue.setUint16(34, 16, true);
  ecrireTexte(36, 'data');
  vue.setUint32(40, octetsDonnees, true);
  for (let i = 0; i < pcm.length; i += 1) vue.setInt16(44 + i * 2, pcm[i], true);
  return new Uint8Array(tampon);
}
