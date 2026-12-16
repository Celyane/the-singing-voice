import { useEffect, useState } from 'react';

import { arreterNotes, jouerNotes } from './lecteurNotes';
import { libelleExercice, notesExercice } from './notes';
import { Bouton, Paragraphe } from '../../components/ui';
import { journaliserErreur } from '../../lib/journal';

export function BoutonExercice({ exercice }) {
  const [erreur, setErreur] = useState(null);
  const notes = notesExercice(exercice);
  useEffect(() => () => arreterNotes(), []);
  if (!notes) return null;
  return (
    <>
      <Paragraphe doux>Exercice : {libelleExercice(exercice)}</Paragraphe>
      <Bouton
        titre="Écouter l'exercice"
        variante="secondaire"
        onPress={() =>
          jouerNotes(notes).catch((e) => {
            journaliserErreur('notes', e);
            setErreur("Impossible de jouer l'exercice.");
          })
        }
      />
      {erreur ? <Paragraphe doux>{erreur}</Paragraphe> : null}
    </>
  );
}
