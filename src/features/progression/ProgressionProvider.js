import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { CLES, ecrireJson, lireJson } from '../../services/stockageLocal';
import { journaliserErreur } from '../../lib/journal';

// Cours terminés (avec la date), favoris et profil du quiz, gardés sur le téléphone.
const ProgressionContext = createContext(null);

function lireTout() {
  return Promise.all([
    lireJson(CLES.termines, {}),
    lireJson(CLES.favoris, []),
    lireJson(CLES.profil, null),
  ]);
}

export function ProgressionProvider({ children }) {
  const [termines, setTermines] = useState({});
  const [favoris, setFavoris] = useState([]);
  const [profil, setProfil] = useState(null);
  const [pret, setPret] = useState(false);

  const appliquer = useCallback(([t, f, p]) => {
    setTermines(t && typeof t === 'object' && !Array.isArray(t) ? t : {});
    setFavoris(Array.isArray(f) ? f : []);
    setProfil(p && typeof p === 'object' ? p : null);
    setPret(true);
  }, []);

  const recharger = useCallback(() => lireTout().then(appliquer), [appliquer]);

  useEffect(() => {
    lireTout().then(appliquer);
  }, [appliquer]);

  const sauver = (cle, valeur) =>
    ecrireJson(cle, valeur).catch((e) => journaliserErreur('stockage', e));

  const basculerTermine = useCallback((id) => {
    setTermines((actuels) => {
      const suivants = { ...actuels };
      if (suivants[id]) delete suivants[id];
      else suivants[id] = new Date().toISOString();
      sauver(CLES.termines, suivants);
      return suivants;
    });
  }, []);

  const basculerFavori = useCallback((id) => {
    setFavoris((actuels) => {
      const suivants = actuels.includes(id) ? actuels.filter((x) => x !== id) : [...actuels, id];
      sauver(CLES.favoris, suivants);
      return suivants;
    });
  }, []);

  const enregistrerProfil = useCallback((nouveau) => {
    setProfil(nouveau);
    sauver(CLES.profil, nouveau);
  }, []);

  const valeur = useMemo(
    () => ({
      pret,
      termines,
      favoris,
      profil,
      estTermine: (id) => Boolean(termines[id]),
      estFavori: (id) => favoris.includes(id),
      basculerTermine,
      basculerFavori,
      enregistrerProfil,
      recharger,
    }),
    [
      pret,
      termines,
      favoris,
      profil,
      basculerTermine,
      basculerFavori,
      enregistrerProfil,
      recharger,
    ],
  );
  return <ProgressionContext.Provider value={valeur}>{children}</ProgressionContext.Provider>;
}

export function useProgression() {
  const contexte = useContext(ProgressionContext);
  if (!contexte) throw new Error('useProgression doit être utilisé dans ProgressionProvider');
  return contexte;
}
