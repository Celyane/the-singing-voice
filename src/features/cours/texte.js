// Découpe le texte d'un cours en blocs simples : titres (## ...), puces (- ...) et paragraphes.
// Le texte est affiché comme du texte brut : aucun HTML ni lien n'est interprété.

export function decouperTexte(texte) {
  const blocs = [];
  let paragraphe = [];
  const finirParagraphe = () => {
    if (paragraphe.length) blocs.push({ type: 'paragraphe', texte: paragraphe.join(' ') });
    paragraphe = [];
  };
  for (const ligneBrute of String(texte ?? '').split(/\r?\n/)) {
    const ligne = ligneBrute.trim();
    if (!ligne) {
      finirParagraphe();
    } else if (ligne.startsWith('## ')) {
      finirParagraphe();
      blocs.push({ type: 'titre', texte: ligne.slice(3).trim() });
    } else if (/^[-•] /.test(ligne)) {
      finirParagraphe();
      blocs.push({ type: 'puce', texte: ligne.slice(2).trim() });
    } else {
      paragraphe.push(ligne);
    }
  }
  finirParagraphe();
  return blocs;
}

export const LIBELLES_CATEGORIES = {
  respiration: 'Respiration',
  anatomie: 'Anatomie',
  larynx: 'Larynx',
  gammes: 'Gammes',
  riffs: 'Riffs',
  emotions: 'Émotions',
  'passages-de-voix': 'Passages de voix',
  'sante-vocale': 'Santé vocale',
  echauffement: 'Échauffement',
  interpretation: 'Interprétation',
};

export const LIBELLES_NIVEAUX = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
};

export function prochainCours(cours, estTermine) {
  return cours.find((c) => !estTermine(c.id)) ?? null;
}
