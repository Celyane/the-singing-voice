import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useSession } from '../connexion/SessionProvider';
import { catalogue } from '../../services/catalogue';

// Cours et chansons, chargés au lancement : Supabase si possible, sinon la copie locale.
const CatalogueContext = createContext(null);
const VIDE = { cours: [], chansons: [], source: null, message: null };

export function CatalogueProvider({ children }) {
  const { connecte } = useSession();
  const [etatCharge, setEtat] = useState(VIDE);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [audio, setAudio] = useState({ enCours: false, fait: 0, total: 0, echecs: 0 });
  const enCours = useRef(false);

  const recharger = useCallback(async () => {
    if (enCours.current) return;
    enCours.current = true;
    setChargement(true);
    setErreur(null);
    try {
      const resultat = await catalogue.charger();
      setEtat(resultat);
      if (resultat.source === 'reseau') {
        setAudio({ enCours: true, fait: 0, total: 0, echecs: 0 });
        const bilan = await catalogue.synchroniserAudios(resultat.chansons, (fait, total) =>
          setAudio((a) => ({ ...a, fait, total })),
        );
        setAudio({ enCours: false, fait: bilan.telechargees, total: 0, echecs: bilan.echecs });
      }
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
      enCours.current = false;
    }
  }, []);

  useEffect(() => {
    if (!connecte) return undefined;
    // Chargement lancé juste après l'affichage, pour montrer l'écran sans attendre.
    const minuteur = setTimeout(recharger, 0);
    return () => clearTimeout(minuteur);
  }, [connecte, recharger]);

  const valeur = useMemo(() => {
    // Après une déconnexion, plus rien n'est affiché.
    const etat = connecte ? etatCharge : VIDE;
    const chansonsParId = new Map(etat.chansons.map((c) => [c.id, c]));
    return {
      ...etat,
      chargement,
      erreur,
      audio,
      recharger,
      coursParId: (id) => etat.cours.find((c) => c.id === id) ?? null,
      chansonParId: (id) => (id ? (chansonsParId.get(id) ?? null) : null),
    };
  }, [connecte, etatCharge, chargement, erreur, audio, recharger]);

  return <CatalogueContext.Provider value={valeur}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const contexte = useContext(CatalogueContext);
  if (!contexte) throw new Error('useCatalogue doit être utilisé dans CatalogueProvider');
  return contexte;
}
