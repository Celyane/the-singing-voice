import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { config, erreursConfig } from '../config/env';
import { stockageSecurise } from './stockageSecurise';

export const CLE_SESSION = 'tsv-session';

// Client Supabase unique. La session est gardée chiffrée sur le téléphone : on reste connecté.
export const supabase =
  erreursConfig.length === 0
    ? createClient(config.url, config.anonKey, {
        auth: {
          storage: stockageSecurise,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
          storageKey: CLE_SESSION,
        },
      })
    : null;

// Rafraîchit le jeton seulement quand l'appli est au premier plan.
if (supabase) {
  AppState.addEventListener('change', (etat) => {
    if (etat === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export const BUCKET_CHANSONS = 'chansons';
