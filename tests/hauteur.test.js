import { analyserVoix, decouperPhrases } from '../src/features/voix/analyse';
import { creerFenetreur, detecterHauteur, versEchantillons } from '../src/features/voix/hauteur';
import { frequenceDeMidi } from '../src/features/musique/notes';

function sinus(frequence, fe, n, amplitude = 0.5) {
  const s = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const t = i / fe;
    s[i] =
      amplitude *
      (Math.sin(2 * Math.PI * frequence * t) + 0.4 * Math.sin(4 * Math.PI * frequence * t));
  }
  return s;
}

describe('détection de hauteur', () => {
  test.each([82.4, 110, 220, 261.63, 440, 659.25, 987.77])('%f Hz', (f) => {
    const detectee = detecterHauteur(sinus(f, 24000, 1536), 24000);
    expect(Math.abs(1200 * Math.log2(detectee / f))).toBeLessThan(5);
  });

  test('silence et bruit faible ignorés', () => {
    expect(detecterHauteur(new Float32Array(1536), 24000)).toBeNull();
    expect(detecterHauteur(sinus(220, 24000, 1536, 0.001), 24000)).toBeNull();
  });

  test('conversion int16 et sous-échantillonnage', () => {
    const brut = new Int16Array([16384, 0, -16384, 0]);
    expect(Array.from(versEchantillons(brut.buffer, { encoding: 'int16', facteur: 2 }))).toEqual([
      0.5, -0.5,
    ]);
  });

  test('fenêtrage avec recouvrement', () => {
    const ajouter = creerFenetreur(4, 0.5);
    expect(ajouter(new Float32Array([1, 2, 3]))).toHaveLength(0);
    const fenetres = ajouter(new Float32Array([4, 5, 6]));
    expect(fenetres.map((f) => Array.from(f))).toEqual([
      [1, 2, 3, 4],
      [3, 4, 5, 6],
    ]);
  });
});

describe('analyse de la voix', () => {
  const mesures = (frequence, debut, duree, pas = 0.05) =>
    Array.from({ length: Math.round(duree / pas) }, (_, i) => ({ t: debut + i * pas, frequence }));

  test('note tenue juste', () => {
    const bilan = analyserVoix(mesures(frequenceDeMidi(57), 0, 8), { midiCible: 57 });
    expect(bilan.justesse.ecartMoyenCents).toBe(0);
    expect(bilan.justesse.appreciation).toBe('Très juste');
    expect(bilan.hauteur.noteCentrale).toBe('la3');
    expect(bilan.souffle.tenueMaxSecondes).toBeGreaterThan(7.5);
  });

  test('tendance trop haut', () => {
    const bilan = analyserVoix(mesures(frequenceDeMidi(57.3), 0, 3), { midiCible: 57 });
    expect(bilan.justesse.tendance).toBe('Tu chantes un peu trop haut');
  });

  test('pas assez de voix', () => {
    expect(analyserVoix([{ t: 0, frequence: null }])).toBeNull();
  });

  test('phrases séparées par un silence', () => {
    const m = [...mesures(220, 0, 2), { t: 2.5, frequence: null }, ...mesures(220, 3, 1)];
    expect(decouperPhrases(m)).toHaveLength(2);
  });
});
