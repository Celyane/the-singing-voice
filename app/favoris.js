import { Ecran } from '../src/components/ui';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { ListeCours } from '../src/features/cours/ListeCours';
import { useProgression } from '../src/features/progression/ProgressionProvider';

export default function Favoris() {
  const { cours } = useCatalogue();
  const { favoris } = useProgression();
  return (
    <Ecran>
      <ListeCours
        cours={cours.filter((c) => favoris.includes(c.id))}
        vide="Pas encore de favori. Touche « Ajouter aux favoris » dans un cours."
      />
    </Ecran>
  );
}
