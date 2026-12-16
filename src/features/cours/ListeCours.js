import { useRouter } from 'expo-router';

import { LIBELLES_CATEGORIES, LIBELLES_NIVEAUX } from './texte';
import { Carte, Paragraphe } from '../../components/ui';
import { useProgression } from '../progression/ProgressionProvider';

export function ListeCours({ cours, vide = 'Aucun cours pour le moment.' }) {
  const router = useRouter();
  const { estTermine, estFavori } = useProgression();
  if (!cours.length) return <Paragraphe doux>{vide}</Paragraphe>;
  return cours.map((c, i) => (
    <Carte
      key={c.id}
      titre={`${i + 1}. ${c.titre}`}
      sousTitre={`${LIBELLES_CATEGORIES[c.categorie] ?? c.categorie} · ${LIBELLES_NIVEAUX[c.niveau] ?? ''}`}
      droite={`${estFavori(c.id) ? '★' : ''}${estTermine(c.id) ? ' ✓' : ''}`.trim() || '›'}
      onPress={() => router.push({ pathname: '/cours/[id]', params: { id: c.id } })}
    />
  ));
}
