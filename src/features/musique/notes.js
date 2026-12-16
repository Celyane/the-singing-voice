// Notes, fréquences et gammes (la 4 = 440 Hz).

const NOMS_ANGLAIS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOMS_FRANCAIS = [
  'do',
  'do♯',
  'ré',
  'ré♯',
  'mi',
  'fa',
  'fa♯',
  'sol',
  'sol♯',
  'la',
  'la♯',
  'si',
];

export const TONIQUES = NOMS_ANGLAIS;

export const GAMMES = {
  majeure: { nom: 'Gamme majeure', intervalles: [0, 2, 4, 5, 7, 9, 11, 12] },
  'mineure-naturelle': { nom: 'Gamme mineure', intervalles: [0, 2, 3, 5, 7, 8, 10, 12] },
  'pentatonique-majeure': { nom: 'Pentatonique majeure', intervalles: [0, 2, 4, 7, 9, 12] },
  'pentatonique-mineure': { nom: 'Pentatonique mineure', intervalles: [0, 3, 5, 7, 10, 12] },
  blues: { nom: 'Gamme blues', intervalles: [0, 3, 5, 6, 7, 10, 12] },
  'arpege-majeur': { nom: 'Arpège majeur', intervalles: [0, 4, 7, 12] },
  'arpege-mineur': { nom: 'Arpège mineur', intervalles: [0, 3, 7, 12] },
  chromatique: {
    nom: 'Gamme chromatique',
    intervalles: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
};

export function frequenceDeMidi(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function midiDeFrequence(frequence) {
  return 69 + 12 * Math.log2(frequence / 440);
}

// « C4 », « F#3 » -> numéro MIDI. Renvoie null si la note est invalide.
export function midiDeNom(nom) {
  const m = /^([A-G]#?)([0-8])$/.exec(nom ?? '');
  if (!m) return null;
  const index = NOMS_ANGLAIS.indexOf(m[1]);
  if (index < 0) return null;
  return (Number(m[2]) + 1) * 12 + index;
}

export function nomDeMidi(midi, { francais = true } = {}) {
  const arrondi = Math.round(midi);
  const noms = francais ? NOMS_FRANCAIS : NOMS_ANGLAIS;
  const octave = Math.floor(arrondi / 12) - 1;
  return `${noms[((arrondi % 12) + 12) % 12]}${octave}`;
}

// Note la plus proche d'une fréquence, avec l'écart en centièmes de demi-ton (cents).
export function noteProche(frequence) {
  const midiExact = midiDeFrequence(frequence);
  const midi = Math.round(midiExact);
  return { midi, nom: nomDeMidi(midi), cents: Math.round((midiExact - midi) * 100) };
}

export function ecartCents(frequence, midiCible) {
  return (midiDeFrequence(frequence) - midiCible) * 100;
}

// « majeure:C4 » -> notes MIDI de la gamme montante puis descendante.
export function notesExercice(exercice) {
  const [type, tonique] = String(exercice ?? '').split(':');
  return notesGamme(type, tonique);
}

export function notesGamme(type, tonique, { allerRetour = true } = {}) {
  const gamme = GAMMES[type];
  const base = midiDeNom(tonique);
  if (!gamme || base === null) return null;
  const montee = gamme.intervalles.map((i) => base + i);
  if (!allerRetour) return montee;
  return [...montee, ...montee.slice(0, -1).reverse()];
}

export function libelleExercice(exercice) {
  const [type, tonique] = String(exercice ?? '').split(':');
  const gamme = GAMMES[type];
  const midi = midiDeNom(tonique);
  if (!gamme || midi === null) return null;
  return `${gamme.nom} de ${nomDeMidi(midi).replace(/\d+$/, '')}`;
}
