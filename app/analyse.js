import { useEffect, useRef, useState } from 'react';

import { Choix } from '../src/components/Choix';
import { Bandeau, Bouton, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { arreterNotes, jouerNotes } from '../src/features/musique/lecteurNotes';
import { midiDeNom, nomDeMidi, noteProche } from '../src/features/musique/notes';
import { analyserVoix } from '../src/features/voix/analyse';
import { useHauteurMicro } from '../src/features/voix/useHauteurMicro';

const DUREE_MAX = 30; // secondes
const MODES = [
  { id: 'tenue', nom: 'Tenir une note' },
  { id: 'libre', nom: 'Chant libre' },
];
const CIBLES = ['C3', 'E3', 'G3', 'A3', 'C4', 'E4', 'G4', 'A4', 'C5'].map((id) => ({
  id,
  nom: nomDeMidi(midiDeNom(id)),
}));

export default function AnalyseVoix() {
  const [mode, setMode] = useState('tenue');
  const [cible, setCible] = useState('A3');
  const [bilan, setBilan] = useState(null);
  const [message, setMessage] = useState(null);
  const [secondes, setSecondes] = useState(0);
  const mesures = useRef([]);

  const { actif, frequence, erreur, demarrer, arreter } = useHauteurMicro({
    surMesure: (m) => {
      mesures.current.push({ t: m.t, frequence: m.frequence });
    },
  });

  useEffect(() => {
    if (!actif) return undefined;
    const minuteur = setInterval(() => setSecondes((s) => s + 1), 1000);
    return () => clearInterval(minuteur);
  }, [actif]);

  useEffect(() => () => arreterNotes(), []);

  const terminer = () => {
    arreter();
    const resultat = analyserVoix(mesures.current, {
      midiCible: mode === 'tenue' ? midiDeNom(cible) : null,
    });
    mesures.current = []; // les mesures ne sont pas gardées
    setBilan(resultat);
    setMessage(
      resultat
        ? null
        : 'Pas assez de voix détectée. Rapproche-toi du micro et chante un peu plus fort.',
    );
  };

  useEffect(() => {
    if (actif && secondes >= DUREE_MAX) terminer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actif, secondes]);

  const commencer = async () => {
    arreterNotes();
    setBilan(null);
    setMessage(null);
    setSecondes(0);
    mesures.current = [];
    await demarrer();
  };

  const note = frequence ? noteProche(frequence) : null;

  return (
    <Ecran>
      <Paragraphe doux>
        L&apos;analyse se fait entièrement sur ton téléphone : ta voix n&apos;est ni enregistrée ni
        envoyée. Seul le bilan s&apos;affiche, et il disparaît quand tu quittes l&apos;écran.
      </Paragraphe>
      <SousTitre>Exercice</SousTitre>
      <Choix options={MODES} valeur={mode} onChange={setMode} />
      {mode === 'tenue' ? (
        <>
          <Paragraphe>
            Écoute la note, puis tiens-la le plus longtemps possible sur « a », sans forcer.
          </Paragraphe>
          <Choix options={CIBLES} valeur={cible} onChange={setCible} />
          <Bouton
            titre="Écouter la note"
            variante="secondaire"
            desactive={actif}
            onPress={() => jouerNotes([midiDeNom(cible)], { dureeNote: 2 }).catch(() => {})}
          />
        </>
      ) : (
        <Paragraphe>Chante une phrase ou un couplet (30 secondes au plus).</Paragraphe>
      )}
      {erreur ? <Bandeau type="erreur">{erreur}</Bandeau> : null}
      {actif ? (
        <>
          <Bandeau>
            Écoute en cours : {secondes} s / {DUREE_MAX} s{note ? ` · ${note.nom}` : ''}
          </Bandeau>
          <Bouton titre="Terminer et voir le bilan" onPress={terminer} />
        </>
      ) : (
        <Bouton titre="Commencer" onPress={commencer} />
      )}
      {message ? <Bandeau type="attention">{message}</Bandeau> : null}
      {bilan ? <Bilan bilan={bilan} /> : null}
    </Ecran>
  );
}

function Bilan({ bilan }) {
  const { justesse, hauteur, souffle } = bilan;
  return (
    <>
      <SousTitre>Justesse</SousTitre>
      <Paragraphe>
        {justesse.appreciation} : écart moyen de {justesse.ecartMoyenCents} cents,{' '}
        {justesse.partJuste} % du temps à moins d&apos;un quart de demi-ton.
      </Paragraphe>
      {justesse.tendance ? <Paragraphe doux>{justesse.tendance}.</Paragraphe> : null}
      <SousTitre>Hauteur</SousTitre>
      <Paragraphe>
        Note centrale : {hauteur.noteCentrale}. Notes chantées de {hauteur.grave} à {hauteur.aigu} (
        {hauteur.etendueDemiTons} demi-tons).
      </Paragraphe>
      <SousTitre>Souffle</SousTitre>
      <Paragraphe>
        {souffle.appreciation} : note tenue au plus {souffle.tenueMaxSecondes} s, phrases de{' '}
        {souffle.phraseMoyenneSecondes} s en moyenne ({souffle.nombrePhrases} phrase(s)).
      </Paragraphe>
      <Paragraphe doux>
        Ce bilan est une indication calculée par un algorithme, pas l&apos;avis d&apos;un
        professeur. Le micro du téléphone et le bruit autour peuvent le fausser.
      </Paragraphe>
    </>
  );
}
