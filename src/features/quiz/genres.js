// Quiz de départ : à partir des 5 groupes ou artistes préférés, on déduit des genres
// puis on met en avant les cours qui leur correspondent. Tout est calculé sur le téléphone.

export const GENRES = {
  pop: { nom: 'Pop', categories: ['passages-de-voix', 'emotions', 'riffs'] },
  rock: { nom: 'Rock', categories: ['passages-de-voix', 'respiration', 'sante-vocale'] },
  metal: { nom: 'Metal', categories: ['sante-vocale', 'respiration', 'passages-de-voix'] },
  'soul-rnb': { nom: 'Soul et R&B', categories: ['riffs', 'emotions', 'gammes'] },
  gospel: { nom: 'Gospel', categories: ['riffs', 'respiration', 'passages-de-voix'] },
  jazz: { nom: 'Jazz', categories: ['gammes', 'interpretation', 'emotions'] },
  variete: {
    nom: 'Chanson et variété française',
    categories: ['interpretation', 'emotions', 'respiration'],
  },
  'rap-urbain': { nom: 'Rap et urbain', categories: ['respiration', 'interpretation', 'riffs'] },
  lyrique: { nom: 'Lyrique et classique', categories: ['respiration', 'larynx', 'anatomie'] },
  'comedie-musicale': {
    nom: 'Comédie musicale',
    categories: ['passages-de-voix', 'emotions', 'interpretation'],
  },
  folk: { nom: 'Folk et acoustique', categories: ['emotions', 'respiration', 'echauffement'] },
};

// Petit dictionnaire d'artistes connus. Pour un artiste absent, on demande le genre.
const ARTISTES = {
  adele: ['pop', 'soul-rnb'],
  'ariana grande': ['pop', 'soul-rnb'],
  beyonce: ['soul-rnb', 'pop'],
  'billie eilish': ['pop'],
  'bruno mars': ['pop', 'soul-rnb'],
  coldplay: ['pop', 'rock'],
  'dua lipa': ['pop'],
  'ed sheeran': ['pop', 'folk'],
  'lady gaga': ['pop'],
  'taylor swift': ['pop', 'folk'],
  'the weeknd': ['soul-rnb', 'pop'],
  rihanna: ['pop', 'soul-rnb'],
  'sam smith': ['pop', 'soul-rnb'],
  'whitney houston': ['soul-rnb', 'pop', 'gospel'],
  'mariah carey': ['soul-rnb', 'pop'],
  'aretha franklin': ['soul-rnb', 'gospel'],
  'alicia keys': ['soul-rnb'],
  'amy winehouse': ['soul-rnb', 'jazz'],
  'stevie wonder': ['soul-rnb'],
  'h.e.r.': ['soul-rnb'],
  sza: ['soul-rnb'],
  'kirk franklin': ['gospel'],
  'ella fitzgerald': ['jazz'],
  'norah jones': ['jazz', 'folk'],
  'nina simone': ['jazz', 'soul-rnb'],
  'frank sinatra': ['jazz'],
  'michael buble': ['jazz', 'pop'],
  queen: ['rock'],
  muse: ['rock'],
  'imagine dragons': ['rock', 'pop'],
  'linkin park': ['rock', 'metal'],
  nirvana: ['rock'],
  'foo fighters': ['rock'],
  'arctic monkeys': ['rock'],
  'guns n roses': ['rock'],
  'led zeppelin': ['rock'],
  'the beatles': ['rock', 'pop'],
  'pink floyd': ['rock'],
  'red hot chili peppers': ['rock'],
  evanescence: ['rock', 'metal'],
  metallica: ['metal'],
  'iron maiden': ['metal'],
  gojira: ['metal'],
  'system of a down': ['metal'],
  ghost: ['metal', 'rock'],
  indochine: ['rock', 'variete'],
  telephone: ['rock', 'variete'],
  'edith piaf': ['variete'],
  'jacques brel': ['variete'],
  aznavour: ['variete'],
  'charles aznavour': ['variete'],
  'celine dion': ['pop', 'variete'],
  'jean-jacques goldman': ['variete', 'pop'],
  'mylene farmer': ['pop', 'variete'],
  zaz: ['variete', 'jazz'],
  stromae: ['pop', 'rap-urbain'],
  angele: ['pop', 'variete'],
  louane: ['pop', 'variete'],
  vianney: ['variete', 'folk'],
  'christine and the queens': ['pop'],
  'clara luciani': ['pop', 'variete'],
  'juliette armanet': ['variete', 'pop'],
  aya: ['rap-urbain', 'soul-rnb'],
  'aya nakamura': ['rap-urbain', 'soul-rnb'],
  eminem: ['rap-urbain'],
  'kendrick lamar': ['rap-urbain'],
  drake: ['rap-urbain', 'soul-rnb'],
  orelsan: ['rap-urbain'],
  nekfeu: ['rap-urbain'],
  pnl: ['rap-urbain'],
  'maria callas': ['lyrique'],
  'luciano pavarotti': ['lyrique'],
  'andrea bocelli': ['lyrique', 'pop'],
  'natalie dessay': ['lyrique'],
  'les miserables': ['comedie-musicale'],
  'notre-dame de paris': ['comedie-musicale', 'variete'],
  hamilton: ['comedie-musicale', 'rap-urbain'],
  wicked: ['comedie-musicale'],
  'the greatest showman': ['comedie-musicale', 'pop'],
  'idina menzel': ['comedie-musicale', 'pop'],
  'bob dylan': ['folk'],
  'joni mitchell': ['folk'],
  'cat stevens': ['folk'],
  'mumford and sons': ['folk', 'rock'],
  'bon iver': ['folk'],
  hozier: ['folk', 'soul-rnb'],
};

export function normaliser(nom) {
  return String(nom ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9.\- ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function genresConnus(nomArtiste) {
  const cle = normaliser(nomArtiste);
  if (!cle) return null;
  return ARTISTES[cle] ?? ARTISTES[`the ${cle}`] ?? ARTISTES[cle.replace(/^the /, '')] ?? null;
}

// groupes : [{ nom, genres: [ids] }] -> genres classés par poids (le premier groupe compte plus).
export function analyserGenres(groupes) {
  const poids = {};
  groupes.forEach((groupe, rang) => {
    const valeur = 5 - Math.min(rang, 4);
    (groupe.genres ?? []).forEach((g, i) => {
      if (!GENRES[g]) return;
      poids[g] = (poids[g] ?? 0) + valeur / (i + 1);
    });
  });
  const total = Object.values(poids).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(poids)
    .sort((a, b) => b[1] - a[1])
    .map(([id, p]) => ({ id, nom: GENRES[id].nom, part: Math.round((p / total) * 100) }));
}

// Score de chaque catégorie de cours selon les genres préférés.
export function poidsCategories(genresClasses) {
  const poids = {};
  for (const { id, part } of genresClasses) {
    GENRES[id].categories.forEach((categorie, i) => {
      poids[categorie] = (poids[categorie] ?? 0) + part / (i + 1);
    });
  }
  return poids;
}

const RANG_NIVEAU = { debutant: 0, intermediaire: 1, avance: 2 };

// Cours recommandés : non terminés, du niveau le plus accessible, catégories préférées d'abord.
export function recommanderCours(cours, genresClasses, terminesIds = new Set(), nombre = 3) {
  const poids = poidsCategories(genresClasses);
  return cours
    .filter((c) => !terminesIds.has(c.id) && (poids[c.categorie] ?? 0) > 0)
    .sort(
      (a, b) =>
        (RANG_NIVEAU[a.niveau] ?? 0) - (RANG_NIVEAU[b.niveau] ?? 0) ||
        (poids[b.categorie] ?? 0) - (poids[a.categorie] ?? 0) ||
        a.ordre - b.ordre,
    )
    .slice(0, nombre);
}
