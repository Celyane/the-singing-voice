import { Bandeau, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { ListeCours } from '../src/features/cours/ListeCours';
import { CONSEILS_SANTE } from '../src/features/sante-vocale/conseils';

export default function SanteVocale() {
  const { cours } = useCatalogue();
  return (
    <Ecran>
      {CONSEILS_SANTE.map((section) => (
        <SanteSection key={section.titre} {...section} />
      ))}
      <Bandeau type="attention">
        Ces conseils sont généraux et ne remplacent pas un avis médical. En cas de douleur ou
        d&apos;enrouement qui dure, consulte un médecin ORL.
      </Bandeau>
      <SousTitre>Cours sur la santé vocale</SousTitre>
      <ListeCours
        cours={cours.filter((c) => c.categorie === 'sante-vocale')}
        vide="Aucun cours publié sur ce thème."
      />
    </Ecran>
  );
}

function SanteSection({ titre, points }) {
  return (
    <>
      <SousTitre>{titre}</SousTitre>
      {points.map((p) => (
        <Paragraphe key={p}>• {p}</Paragraphe>
      ))}
    </>
  );
}
