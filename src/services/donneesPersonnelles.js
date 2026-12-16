import { effacerCacheHorsLigne } from './cacheHorsLigne';
import { effacerStockageLocal } from './stockageLocal';
import { supabase } from './supabase';
import { journaliserErreur } from '../lib/journal';

// Efface tout ce que l'appli a enregistré sur le téléphone et ferme la session.
export async function effacerToutesMesDonnees() {
  try {
    await supabase?.auth.signOut({ scope: 'local' });
  } catch (erreur) {
    journaliserErreur('deconnexion', erreur);
  }
  await effacerStockageLocal();
  effacerCacheHorsLigne();
}
