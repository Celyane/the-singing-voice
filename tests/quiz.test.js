import { analyserGenres, genresConnus, recommanderCours } from '../src/features/quiz/genres';

describe('quiz de départ', () => {
  test('artistes reconnus malgré accents et majuscules', () => {
    expect(genresConnus('Céline Dion')).toEqual(['pop', 'variete']);
    expect(genresConnus('  ADELE ')).toEqual(['pop', 'soul-rnb']);
    expect(genresConnus('Beatles')).toEqual(['rock', 'pop']);
    expect(genresConnus('Groupe inconnu')).toBeNull();
    expect(genresConnus('')).toBeNull();
  });

  test('le premier groupe pèse plus', () => {
    const genres = analyserGenres([
      { nom: 'a', genres: ['jazz'] },
      { nom: 'b', genres: ['rock'] },
    ]);
    expect(genres[0].id).toBe('jazz');
    expect(genres.reduce((s, g) => s + g.part, 0)).toBeGreaterThanOrEqual(99);
  });

  test('genres inconnus ignorés', () => {
    expect(analyserGenres([{ nom: 'x', genres: ['__proto__', 'inexistant'] }])).toEqual([]);
  });

  test('recommandations : non terminés, débutant d’abord', () => {
    const cours = [
      { id: '1', categorie: 'riffs', niveau: 'avance', ordre: 1 },
      { id: '2', categorie: 'riffs', niveau: 'debutant', ordre: 2 },
      { id: '3', categorie: 'emotions', niveau: 'debutant', ordre: 3 },
      { id: '4', categorie: 'larynx', niveau: 'debutant', ordre: 4 },
    ];
    const reco = recommanderCours(cours, [{ id: 'soul-rnb', part: 100 }], new Set(['3']));
    expect(reco.map((c) => c.id)).toEqual(['2', '1']);
  });
});
