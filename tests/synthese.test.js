import { FREQUENCE_ECHANTILLONNAGE, genererWav } from '../src/features/musique/synthese';

test('fichier WAV valide', () => {
  const octets = genererWav([440, 880], { dureeNote: 0.1, silence: 0 });
  const vue = new DataView(octets.buffer);
  const texte = (o) => String.fromCharCode(...octets.slice(o, o + 4));
  expect(texte(0)).toBe('RIFF');
  expect(texte(8)).toBe('WAVE');
  expect(vue.getUint32(24, true)).toBe(FREQUENCE_ECHANTILLONNAGE);
  const echantillons = Math.round(0.1 * FREQUENCE_ECHANTILLONNAGE) * 2;
  expect(vue.getUint32(40, true)).toBe(echantillons * 2);
  expect(octets.length).toBe(44 + echantillons * 2);
});
