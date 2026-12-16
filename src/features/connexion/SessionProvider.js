import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { isAuthRetryableFetchError } from '@supabase/supabase-js';

import { stockageSecurise } from '../../services/stockageSecurise';
import { CLE_SESSION, supabase } from '../../services/supabase';
import { journaliserErreur } from '../../lib/journal';

const SessionContext = createContext(null);

export function messageErreurConnexion(erreur) {
  const texte = String(erreur?.message ?? '').toLowerCase();
  if (texte.includes('invalid login credentials')) return 'E-mail ou mot de passe incorrect.';
  if (texte.includes('email not confirmed'))
    return "Ton adresse e-mail n'est pas encore confirmée dans Supabase.";
  if (texte.includes('rate limit') || erreur?.status === 429)
    return 'Trop de tentatives. Attends quelques minutes avant de réessayer.';
  if (texte.includes('network') || texte.includes('fetch'))
    return 'Pas de connexion au réseau. La première connexion demande internet.';
  return 'Connexion impossible pour le moment. Réessaie plus tard.';
}

// Session au lancement. Si le jeton a expiré et que le réseau manque (mode avion, Supabase en pause),
// on garde la session enregistrée pour utiliser la copie locale ; elle sera renouvelée au retour du réseau.
export async function chargerSession(client = supabase, stockage = stockageSecurise) {
  const { data, error } = await client.auth.getSession();
  if (data?.session) return data.session;
  if (error && isAuthRetryableFetchError(error)) {
    const brut = await stockage.getItem(CLE_SESSION);
    if (brut) {
      try {
        const enregistree = JSON.parse(brut);
        if (enregistree?.refresh_token) return enregistree;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null);
  const [chargement, setChargement] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return undefined;
    let actif = true;
    chargerSession()
      .then((s) => actif && setSession(s))
      .catch((e) => journaliserErreur('session', e))
      .finally(() => actif && setChargement(false));
    const { data } = supabase.auth.onAuthStateChange((evenement, nouvelle) => {
      // La session de départ est gérée par chargerSession (qui sait rester connecté hors ligne).
      if (evenement === 'INITIAL_SESSION') return;
      if (evenement === 'SIGNED_OUT') setSession(null);
      else if (nouvelle) setSession(nouvelle);
    });
    return () => {
      actif = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const seConnecter = useCallback(async (email, motDePasse) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: motDePasse,
    });
    if (error) {
      journaliserErreur('connexion', error);
      throw new Error(messageErreurConnexion(error));
    }
  }, []);

  const seDeconnecter = useCallback(async () => {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch (e) {
      journaliserErreur('deconnexion', e);
    }
    setSession(null);
  }, []);

  const valeur = useMemo(
    () => ({ session, connecte: Boolean(session), chargement, seConnecter, seDeconnecter }),
    [session, chargement, seConnecter, seDeconnecter],
  );
  return <SessionContext.Provider value={valeur}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const contexte = useContext(SessionContext);
  if (!contexte) throw new Error('useSession doit être utilisé dans SessionProvider');
  return contexte;
}
