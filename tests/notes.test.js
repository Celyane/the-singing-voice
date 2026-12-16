import {
  ecartCents,
  frequenceDeMidi,
  libelleExercice,
  midiDeNom,
  noteProche,
  notesExercice,
  notesGamme,
} from '../src/features/musique/notes';

describe('notes', () => {
  test('la 4 vaut 440 Hz', () => {
    expect(midiDeNom('A4')).toBe(69);
    expect(frequenceDeMidi(69)).toBeCloseTo(440);
    expect(noteProche(440)).toEqual({ midi: 69, nom: 'la4', cents: 0 });
  });

  test('écart en cents', () => {
    expect(Math.round(ecartCents(frequenceDeMidi(60.25), 60))).toBe(25);
    expect(noteProche(frequenceDeMidi(60.3)).cents).toBe(30);
  });

  test('noms invalides refusés', () => {
    expect(midiDeNom('H4')).toBeNull();
    expect(midiDeNom('C9')).toBeNull();
    expect(midiDeNom(undefined)).toBeNull();
    expect(notesExercice('inconnue:C4')).toBeNull();
  });

  test('gamme majeure aller-retour', () => {
    expect(notesGamme('majeure', 'C4')).toEqual([
      60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60,
    ]);
    expect(notesExercice('pentatonique-mineure:A3')).toHaveLength(11);
    expect(libelleExercice('majeure:D4')).toBe('Gamme majeure de ré');
  });
});
