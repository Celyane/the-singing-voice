// Journaux seulement en développement, et jamais de données personnelles :
// on n'écrit que le contexte et un message d'erreur court, pas les objets complets
// (qui peuvent contenir un e-mail, un jeton ou une adresse signée).

export function journaliserErreur(contexte, erreur) {
  if (!__DEV__) return;
  const message =
    typeof erreur?.message === 'string'
      ? erreur.message
      : typeof erreur === 'string'
        ? erreur
        : 'erreur';
  console.warn(`[${contexte}] ${masquer(message)}`);
}

export function masquer(texte) {
  return texte
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '<e-mail>')
    .replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '<jeton>')
    .replace(/token=[^&\s]+/gi, 'token=<masqué>');
}
