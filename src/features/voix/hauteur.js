// Détection de la hauteur d'une voix (algorithme YIN), entièrement sur le téléphone.

export const FREQ_MIN = 70; // Hz, environ ré♭2
export const FREQ_MAX = 1100; // Hz, environ do♯6
const SEUIL_YIN = 0.15;
export const SEUIL_SILENCE = 0.01; // volume efficace sous lequel on considère qu'on ne chante pas

export function volumeEfficace(echantillons) {
  let somme = 0;
  for (let i = 0; i < echantillons.length; i += 1) somme += echantillons[i] * echantillons[i];
  return Math.sqrt(somme / echantillons.length);
}

// Renvoie la fréquence fondamentale en Hz, ou null si aucun son chanté n'est détecté.
export function detecterHauteur(echantillons, frequenceEchantillonnage) {
  if (volumeEfficace(echantillons) < SEUIL_SILENCE) return null;
  const tauMin = Math.floor(frequenceEchantillonnage / FREQ_MAX);
  const tauMax = Math.min(
    Math.floor(frequenceEchantillonnage / FREQ_MIN),
    Math.floor(echantillons.length / 2),
  );
  if (tauMax <= tauMin + 2) return null;
  const n = echantillons.length - tauMax;

  // Fonction de différence et sa normalisation cumulée.
  const d = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau += 1) {
    let somme = 0;
    for (let i = 0; i < n; i += 1) {
      const ecart = echantillons[i] - echantillons[i + tau];
      somme += ecart * ecart;
    }
    d[tau] = somme;
  }
  const dn = new Float32Array(tauMax + 1);
  dn[0] = 1;
  let cumul = 0;
  for (let tau = 1; tau <= tauMax; tau += 1) {
    cumul += d[tau];
    dn[tau] = cumul === 0 ? 1 : (d[tau] * tau) / cumul;
  }

  let tauTrouve = -1;
  for (let tau = tauMin; tau <= tauMax; tau += 1) {
    if (dn[tau] < SEUIL_YIN) {
      while (tau + 1 <= tauMax && dn[tau + 1] < dn[tau]) tau += 1;
      tauTrouve = tau;
      break;
    }
  }
  if (tauTrouve < 0) return null;

  // Interpolation parabolique pour gagner en précision.
  let tauPrecis = tauTrouve;
  if (tauTrouve > 1 && tauTrouve < tauMax) {
    const a = dn[tauTrouve - 1];
    const b = dn[tauTrouve];
    const c = dn[tauTrouve + 1];
    const denominateur = a + c - 2 * b;
    if (denominateur !== 0) tauPrecis = tauTrouve + (a - c) / (2 * denominateur);
  }
  const frequence = frequenceEchantillonnage / tauPrecis;
  return frequence >= FREQ_MIN && frequence <= FREQ_MAX ? frequence : null;
}

// Convertit un tampon PCM du micro en nombres entre -1 et 1 (mono, sous-échantillonné).
export function versEchantillons(buffer, { encoding = 'float32', channels = 1, facteur = 1 } = {}) {
  const source = encoding === 'int16' ? new Int16Array(buffer) : new Float32Array(buffer);
  const echelle = encoding === 'int16' ? 1 / 32768 : 1;
  const pas = channels * facteur;
  const sortie = new Float32Array(Math.floor(source.length / pas));
  for (let i = 0; i < sortie.length; i += 1) sortie[i] = source[i * pas] * echelle;
  return sortie;
}

// Accumule les tampons du micro et produit des fenêtres d'analyse de taille fixe.
export function creerFenetreur(taille, recouvrement = 0.5) {
  let reserve = new Float32Array(0);
  const avance = Math.max(1, Math.floor(taille * (1 - recouvrement)));
  return function ajouter(echantillons) {
    const tout = new Float32Array(reserve.length + echantillons.length);
    tout.set(reserve);
    tout.set(echantillons, reserve.length);
    const fenetres = [];
    let debut = 0;
    while (debut + taille <= tout.length) {
      fenetres.push(tout.subarray(debut, debut + taille));
      debut += avance;
    }
    reserve = tout.slice(debut);
    return fenetres;
  };
}
