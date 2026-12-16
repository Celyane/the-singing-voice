import { useEffect, useState } from 'react';

import { Choix } from '../src/components/Choix';
import { Bandeau, Bouton, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { arreterNotes, jouerNotes } from '../src/features/musique/lecteurNotes';
import { GAMMES, TONIQUES, midiDeNom, nomDeMidi, notesGamme } from '../src/features/musique/notes';
import { journaliserErreur } from '../src/lib/journal';

const OPTIONS_GAMMES = Object.entries(GAMMES).map(([id, g]) => ({ id, nom: g.nom }));
const OPTIONS_TONIQUES = TONIQUES.map((t) => ({
  id: t,
  nom: nomDeMidi(midiDeNom(`${t}4`)).replace(/\d+$/, ''),
}));
const OPTIONS_OCTAVES = [2, 3, 4, 5].map((o) => ({ id: o, nom: `Octave ${o}` }));
const OPTIONS_TEMPO = [
  { id: 0.8, nom: 'Lent' },
  { id: 0.55, nom: 'Moyen' },
  { id: 0.35, nom: 'Rapide' },
];

export default function NotesEtGammes() {
  const [gamme, setGamme] = useState('majeure');
  const [tonique, setTonique] = useState('C');
  const [octave, setOctave] = useState(4);
  const [tempo, setTempo] = useState(0.55);
  const [erreur, setErreur] = useState(null);

  useEffect(() => () => arreterNotes(), []);

  const jouer = async (midis) => {
    setErreur(null);
    try {
      await jouerNotes(midis, { dureeNote: tempo });
    } catch (e) {
      journaliserErreur('notes', e);
      setErreur('Impossible de jouer les notes.');
    }
  };
  const nomTonique = `${tonique}${octave}`;

  return (
    <Ecran>
      <Paragraphe doux>
        Choisis une gamme et sa note de départ : l&apos;appli la joue en montant puis en descendant.
        Les notes sont fabriquées sur le téléphone, sans réseau.
      </Paragraphe>
      <SousTitre>Gamme</SousTitre>
      <Choix options={OPTIONS_GAMMES} valeur={gamme} onChange={setGamme} />
      <SousTitre>Note de départ</SousTitre>
      <Choix options={OPTIONS_TONIQUES} valeur={tonique} onChange={setTonique} />
      <Choix options={OPTIONS_OCTAVES} valeur={octave} onChange={setOctave} />
      <SousTitre>Vitesse</SousTitre>
      <Choix options={OPTIONS_TEMPO} valeur={tempo} onChange={setTempo} />
      {erreur ? <Bandeau type="erreur">{erreur}</Bandeau> : null}
      <Bouton titre="Jouer la gamme" onPress={() => jouer(notesGamme(gamme, nomTonique))} />
      <Bouton
        titre="Jouer la note de départ"
        variante="secondaire"
        onPress={() =>
          jouerNotes([midiDeNom(nomTonique)], { dureeNote: 1.5 }).catch(() =>
            setErreur('Impossible de jouer la note.'),
          )
        }
      />
      <Bouton titre="Arrêter" variante="secondaire" onPress={arreterNotes} />
    </Ecran>
  );
}
