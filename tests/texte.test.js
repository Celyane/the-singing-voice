import { decouperTexte, prochainCours } from '../src/features/cours/texte';

test('découpage du texte des cours', () => {
  const blocs = decouperTexte('Intro ligne 1\nligne 2\n\n## Titre\n- puce un\n• puce deux\nFin');
  expect(blocs).toEqual([
    { type: 'paragraphe', texte: 'Intro ligne 1 ligne 2' },
    { type: 'titre', texte: 'Titre' },
    { type: 'puce', texte: 'puce un' },
    { type: 'puce', texte: 'puce deux' },
    { type: 'paragraphe', texte: 'Fin' },
  ]);
  expect(decouperTexte(null)).toEqual([]);
});

test('prochain cours du parcours', () => {
  const cours = [{ id: 'a' }, { id: 'b' }];
  expect(prochainCours(cours, (id) => id === 'a').id).toBe('b');
  expect(prochainCours(cours, () => true)).toBeNull();
});
