import AsyncStorage from '@react-native-async-storage/async-storage';

// Stockage simple sur le téléphone : cours terminés, favoris et profil du quiz.
// Ces données ne quittent jamais le téléphone.

export const CLES = {
  termines: 'tsv.termines.v1',
  favoris: 'tsv.favoris.v1',
  profil: 'tsv.profil.v1',
};

export async function lireJson(cle, valeurParDefaut) {
  try {
    const brut = await AsyncStorage.getItem(cle);
    return brut === null ? valeurParDefaut : JSON.parse(brut);
  } catch {
    return valeurParDefaut;
  }
}

export async function ecrireJson(cle, valeur) {
  await AsyncStorage.setItem(cle, JSON.stringify(valeur));
}

export async function effacerStockageLocal() {
  await AsyncStorage.multiRemove(Object.values(CLES));
}
