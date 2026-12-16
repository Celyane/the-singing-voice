import * as SecureStore from 'expo-secure-store';

// Stockage de la session de connexion dans le coffre chiffré du téléphone (Android Keystore),
// découpé en morceaux car une valeur du coffre est limitée à environ 2 ko.

const TAILLE_MORCEAU = 1800;
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

function cleSure(cle) {
  return cle.replace(/[^A-Za-z0-9._-]/g, '_');
}

export function creerStockageSecurise(store = SecureStore) {
  async function supprimerMorceaux(base, depuis) {
    for (let i = depuis; ; i += 1) {
      const cle = `${base}.${i}`;
      const valeur = await store.getItemAsync(cle, options);
      if (valeur === null) break;
      await store.deleteItemAsync(cle, options);
    }
  }

  return {
    async getItem(cle) {
      const base = cleSure(cle);
      const nombre = await store.getItemAsync(`${base}.n`, options);
      if (nombre === null) return null;
      const morceaux = [];
      for (let i = 0; i < Number(nombre); i += 1) {
        const morceau = await store.getItemAsync(`${base}.${i}`, options);
        if (morceau === null) return null;
        morceaux.push(morceau);
      }
      return morceaux.join('');
    },
    async setItem(cle, valeur) {
      const base = cleSure(cle);
      const morceaux = [];
      for (let i = 0; i < valeur.length; i += TAILLE_MORCEAU) {
        morceaux.push(valeur.slice(i, i + TAILLE_MORCEAU));
      }
      for (let i = 0; i < morceaux.length; i += 1) {
        await store.setItemAsync(`${base}.${i}`, morceaux[i], options);
      }
      await supprimerMorceaux(base, morceaux.length);
      await store.setItemAsync(`${base}.n`, String(morceaux.length), options);
    },
    async removeItem(cle) {
      const base = cleSure(cle);
      await store.deleteItemAsync(`${base}.n`, options);
      await supprimerMorceaux(base, 0);
    },
  };
}

export const stockageSecurise = creerStockageSecurise();
