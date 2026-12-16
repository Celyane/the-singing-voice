import { Directory, File, Paths } from 'expo-file-system';

// Copie locale des cours et des chansons, pour utiliser l'appli sans réseau
// ou quand Supabase est en pause. Tout reste dans l'espace privé de l'appli.

const VERSION_FORMAT = 1;

function dossierRacine() {
  return new Directory(Paths.document, 'hors-ligne');
}
function dossierAudio() {
  return new Directory(dossierRacine(), 'audio');
}
function fichierCatalogue() {
  return new File(dossierRacine(), 'catalogue.json');
}

function preparerDossiers() {
  dossierRacine().create({ intermediates: true, idempotent: true });
  dossierAudio().create({ intermediates: true, idempotent: true });
}

export async function lireCatalogueLocal() {
  const fichier = fichierCatalogue();
  if (!fichier.exists) return null;
  try {
    const donnees = JSON.parse(await fichier.text());
    if (donnees?.version !== VERSION_FORMAT) return null;
    return donnees;
  } catch {
    // Copie abîmée : on la considère absente, elle sera refaite à la prochaine connexion.
    return null;
  }
}

export async function ecrireCatalogueLocal({ cours, chansons, audios }) {
  preparerDossiers();
  const temporaire = new File(dossierRacine(), 'catalogue.json.tmp');
  const contenu = {
    version: VERSION_FORMAT,
    enregistreLe: new Date().toISOString(),
    cours,
    chansons,
    audios,
  };
  await temporaire.write(JSON.stringify(contenu));
  await temporaire.move(fichierCatalogue(), { overwrite: true });
  return contenu;
}

// Nom de fichier local sûr : l'identifiant de la chanson et une extension audio connue.
export function nomFichierAudio(chanson) {
  const extension = /\.(mp3|m4a|aac|mp4|ogg|wav)$/i.exec(chanson.fichier_audio ?? '')?.[1] ?? 'mp3';
  const id = String(chanson.id).replace(/[^A-Za-z0-9-]/g, '');
  return `${id}.${extension.toLowerCase()}`;
}

export function fichierAudioLocal(chanson) {
  return new File(dossierAudio(), nomFichierAudio(chanson));
}

export function audioDisponible(chanson) {
  return fichierAudioLocal(chanson).exists;
}

export async function telechargerAudio(chanson, urlSignee) {
  preparerDossiers();
  const destination = fichierAudioLocal(chanson);
  const temporaire = new File(dossierAudio(), `${nomFichierAudio(chanson)}.part`);
  if (temporaire.exists) temporaire.delete();
  try {
    await File.downloadFileAsync(urlSignee, temporaire, { idempotent: true });
    await temporaire.move(destination, { overwrite: true });
  } catch (erreur) {
    if (temporaire.exists) temporaire.delete();
    throw erreur;
  }
  return destination;
}

// Supprime les fichiers audio des chansons qui ne sont plus dans le catalogue.
export function nettoyerAudios(chansonsGardees) {
  const dossier = dossierAudio();
  if (!dossier.exists) return;
  const noms = new Set(chansonsGardees.map(nomFichierAudio));
  for (const element of dossier.list()) {
    if (element instanceof File && !noms.has(element.name)) element.delete();
  }
}

export function effacerCacheHorsLigne() {
  const racine = dossierRacine();
  if (racine.exists) racine.delete();
}
