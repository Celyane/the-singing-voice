import { ecartCents, midiDeFrequence, nomDeMidi } from '../musique/notes';

// Calcule un bilan à partir des mesures { t (secondes), frequence (Hz ou null) }.
// Rien n'est enregistré : le bilan reste en mémoire le temps de l'écran.

const TROU_MAX = 0.3; // secondes de silence tolérées dans une même phrase

export function analyserVoix(mesures, { midiCible = null } = {}) {
  const chantees = mesures.filter((m) => m.frequence);
  if (chantees.length < 5) return null;

  const midis = chantees.map((m) => midiDeFrequence(m.frequence));
  const ecarts = chantees.map((m) =>
    midiCible === null
      ? (midiDeFrequence(m.frequence) - Math.round(midiDeFrequence(m.frequence))) * 100
      : ecartCents(m.frequence, midiCible),
  );
  const ecartMoyen = moyenne(ecarts.map(Math.abs));
  const partJuste = ecarts.filter((e) => Math.abs(e) <= 25).length / ecarts.length;

  const tries = [...midis].sort((a, b) => a - b);
  const grave = quantile(tries, 0.05);
  const aigu = quantile(tries, 0.95);
  const mediane = quantile(tries, 0.5);

  const phrases = decouperPhrases(mesures);
  const durees = phrases.map((p) => p.fin - p.debut);

  return {
    justesse: {
      ecartMoyenCents: Math.round(ecartMoyen),
      partJuste: Math.round(partJuste * 100),
      appreciation: apprecierJustesse(ecartMoyen),
      tendance: midiCible === null ? null : tendance(moyenne(ecarts)),
    },
    hauteur: {
      noteCentrale: nomDeMidi(mediane),
      grave: nomDeMidi(grave),
      aigu: nomDeMidi(aigu),
      etendueDemiTons: Math.round(aigu - grave),
    },
    souffle: {
      tenueMaxSecondes: arrondi(Math.max(0, ...durees)),
      phraseMoyenneSecondes: arrondi(moyenne(durees)),
      nombrePhrases: phrases.length,
      appreciation: apprecierSouffle(Math.max(0, ...durees)),
    },
  };
}

export function decouperPhrases(mesures) {
  const phrases = [];
  let courante = null;
  for (const m of mesures) {
    if (m.frequence) {
      if (courante && m.t - courante.fin <= TROU_MAX) courante.fin = m.t;
      else {
        courante = { debut: m.t, fin: m.t };
        phrases.push(courante);
      }
    }
  }
  return phrases.filter((p) => p.fin - p.debut >= 0.2);
}

function apprecierJustesse(ecartMoyen) {
  if (ecartMoyen <= 12) return 'Très juste';
  if (ecartMoyen <= 25) return 'Juste';
  if (ecartMoyen <= 40) return 'Presque juste, à affiner';
  return 'À travailler';
}

function apprecierSouffle(tenue) {
  if (tenue >= 12) return 'Très bonne tenue';
  if (tenue >= 7) return 'Bonne tenue';
  if (tenue >= 4) return 'Tenue correcte, à allonger';
  return 'Tenue courte : travaille la respiration';
}

function tendance(ecartSigne) {
  if (ecartSigne > 15) return 'Tu chantes un peu trop haut';
  if (ecartSigne < -15) return 'Tu chantes un peu trop bas';
  return 'Bien centrée sur la note';
}

function moyenne(valeurs) {
  return valeurs.length ? valeurs.reduce((a, b) => a + b, 0) / valeurs.length : 0;
}

function quantile(tries, q) {
  return tries[Math.min(tries.length - 1, Math.max(0, Math.round(q * (tries.length - 1))))];
}

function arrondi(x) {
  return Math.round(x * 10) / 10;
}
