// Configuration lue au moment de la fabrication de l'appli (fichier .env, voir .env.example).
// Seules les variables qui commencent par EXPO_PUBLIC_ sont intégrées à l'appli :
// n'y mets jamais la clé d'administration (service_role) de Supabase.

const url = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
const anonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

export function validerConfig(config) {
  const erreurs = [];
  if (!config.url) {
    erreurs.push('EXPO_PUBLIC_SUPABASE_URL est vide.');
  } else if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+\/?$/i.test(config.url)) {
    erreurs.push(
      'EXPO_PUBLIC_SUPABASE_URL doit être une adresse https, par exemple https://xxxx.supabase.co',
    );
  }
  if (!config.anonKey) {
    erreurs.push('EXPO_PUBLIC_SUPABASE_ANON_KEY est vide.');
  } else if (estCleAdministration(config.anonKey)) {
    erreurs.push(
      "EXPO_PUBLIC_SUPABASE_ANON_KEY contient la clé d'administration : mets la clé publique (anon ou publishable).",
    );
  }
  return erreurs;
}

// Refuse la clé service_role ou secret, qui donnerait tous les droits à quiconque lit l'appli.
export function estCleAdministration(cle) {
  if (cle.startsWith('sb_secret_')) return true;
  const morceaux = cle.split('.');
  if (morceaux.length !== 3) return false;
  try {
    const json = decodeBase64Url(morceaux[1]);
    return JSON.parse(json).role === 'service_role';
  } catch {
    return false;
  }
}

function decodeBase64Url(texte) {
  const base64 = texte.replace(/-/g, '+').replace(/_/g, '/');
  return globalThis.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
}

export const config = { url: url.replace(/\/$/, ''), anonKey };
export const erreursConfig = validerConfig(config);
