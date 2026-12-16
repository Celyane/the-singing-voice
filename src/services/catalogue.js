import * as cacheParDefaut from './cacheHorsLigne';
import { BUCKET_CHANSONS, supabase } from './supabase';
import { journaliserErreur } from '../lib/journal';

// Accès aux cours et aux chansons : Supabase d'abord, copie locale en repli.
// Les écrans ne passent que par ce service.

const COLONNES_COURS =
  'id, titre, type, categorie, niveau, ordre, texte, exercice, chanson_id, mis_a_jour_le';
const COLONNES_CHANSONS = 'id, titre, artiste, fichier_audio, duree_secondes, mis_a_jour_le';
const DUREE_URL_SIGNEE = 120; // secondes : juste le temps de lancer le téléchargement

export const MESSAGE_HORS_LIGNE =
  "Pas de connexion à Supabase : l'appli utilise la copie enregistrée sur ton téléphone.";
export const MESSAGE_AUCUNE_COPIE =
  'Impossible de charger les cours : pas de connexion et aucune copie sur le téléphone. Reconnecte-toi au réseau une première fois.';

export function trierParcours(cours) {
  return [...cours].sort((a, b) => a.ordre - b.ordre || a.titre.localeCompare(b.titre, 'fr'));
}

export function creerCatalogue({ client = supabase, cache = cacheParDefaut } = {}) {
  async function lireDistant() {
    if (!client) throw new Error('Supabase non configuré');
    const [cours, chansons] = await Promise.all([
      client.from('cours').select(COLONNES_COURS).eq('statut', 'publie').order('ordre'),
      client.from('chansons').select(COLONNES_CHANSONS),
    ]);
    if (cours.error) throw cours.error;
    if (chansons.error) throw chansons.error;
    return { cours: cours.data ?? [], chansons: chansons.data ?? [] };
  }

  // Charge le catalogue. Renvoie { cours, chansons, source: 'reseau' | 'local', message }.
  async function charger() {
    const local = await cache.lireCatalogueLocal();
    try {
      const distant = await lireDistant();
      const audios = { ...(local?.audios ?? {}) };
      await cache.ecrireCatalogueLocal({ ...distant, audios });
      return {
        cours: trierParcours(distant.cours),
        chansons: distant.chansons,
        source: 'reseau',
        message: null,
      };
    } catch (erreur) {
      journaliserErreur('catalogue', erreur);
      if (local) {
        return {
          cours: trierParcours(local.cours),
          chansons: local.chansons,
          source: 'local',
          message: MESSAGE_HORS_LIGNE,
        };
      }
      throw new Error(MESSAGE_AUCUNE_COPIE);
    }
  }

  // Télécharge les chansons absentes ou modifiées depuis le dernier téléchargement.
  async function synchroniserAudios(chansons, surProgression) {
    if (!client) return { telechargees: 0, echecs: 0 };
    const local = await cache.lireCatalogueLocal();
    const audios = { ...(local?.audios ?? {}) };
    const aTelecharger = chansons.filter(
      (c) => !cache.audioDisponible(c) || audios[c.id] !== c.mis_a_jour_le,
    );
    let telechargees = 0;
    let echecs = 0;
    for (const chanson of aTelecharger) {
      try {
        const { data, error } = await client.storage
          .from(BUCKET_CHANSONS)
          .createSignedUrl(chanson.fichier_audio, DUREE_URL_SIGNEE);
        if (error) throw error;
        await cache.telechargerAudio(chanson, data.signedUrl);
        audios[chanson.id] = chanson.mis_a_jour_le;
        telechargees += 1;
      } catch (erreur) {
        journaliserErreur('audio', erreur);
        echecs += 1;
      }
      surProgression?.(telechargees + echecs, aTelecharger.length);
    }
    cache.nettoyerAudios(chansons);
    for (const id of Object.keys(audios)) {
      if (!chansons.some((c) => c.id === id)) delete audios[id];
    }
    if (local || telechargees > 0) {
      await cache.ecrireCatalogueLocal({
        cours: local?.cours ?? [],
        chansons: local?.chansons ?? chansons,
        audios,
      });
    }
    return { telechargees, echecs };
  }

  return { charger, synchroniserAudios };
}

export const catalogue = creerCatalogue();
