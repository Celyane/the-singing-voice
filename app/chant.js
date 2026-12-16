import { Ecran, Paragraphe } from '../src/components/ui';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { EtatCatalogue } from '../src/features/cours/EtatCatalogue';
import { ListeCours } from '../src/features/cours/ListeCours';

export default function CoursChant() {
  const { cours } = useCatalogue();
  return (
    <Ecran>
      <EtatCatalogue />
      <Paragraphe doux>Les cours sont rangés du débutant à l&apos;avancé.</Paragraphe>
      <ListeCours
        cours={cours.filter((c) => c.type === 'chant')}
        vide="Aucun cours de chant publié pour le moment."
      />
    </Ecran>
  );
}
