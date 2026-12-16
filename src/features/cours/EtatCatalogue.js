import { Bandeau, Bouton, Chargement } from '../../components/ui';
import { useCatalogue } from './CatalogueProvider';

// Affiche le chargement, les erreurs et le repli hors ligne, de façon identique sur chaque écran.
export function EtatCatalogue() {
  const { chargement, erreur, message, cours, audio, recharger } = useCatalogue();
  if (chargement && !cours.length) return <Chargement texte="Chargement des cours…" />;
  return (
    <>
      {erreur ? (
        <>
          <Bandeau type="erreur">{erreur}</Bandeau>
          <Bouton titre="Réessayer" variante="secondaire" onPress={recharger} />
        </>
      ) : null}
      {message ? <Bandeau type="attention">{message}</Bandeau> : null}
      {audio.enCours && audio.total > 0 ? (
        <Bandeau>
          Copie des chansons sur le téléphone : {audio.fait} / {audio.total}
        </Bandeau>
      ) : null}
      {!audio.enCours && audio.echecs > 0 ? (
        <Bandeau type="attention">
          {audio.echecs} chanson(s) n&apos;ont pas pu être copiées. Nouvel essai au prochain
          lancement.
        </Bandeau>
      ) : null}
    </>
  );
}
