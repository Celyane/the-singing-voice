jest.mock('../src/services/supabase', () => ({ supabase: null, CLE_SESSION: 'tsv-session' }));
jest.mock('../src/services/stockageSecurise', () => ({ stockageSecurise: {} }));
import { AuthRetryableFetchError, AuthApiError } from '@supabase/supabase-js';

import { chargerSession, messageErreurConnexion } from '../src/features/connexion/SessionProvider';

const enregistree = JSON.stringify({ access_token: 'a', refresh_token: 'r', user: { id: 'u' } });
const stockage = { getItem: async () => enregistree };
const client = (resultat) => ({ auth: { getSession: async () => resultat } });

describe('session au lancement', () => {
  test('session valide', async () => {
    const s = { access_token: 'ok' };
    expect(await chargerSession(client({ data: { session: s }, error: null }), stockage)).toBe(s);
  });

  test('jeton expiré en mode avion : on reste connectée', async () => {
    const erreur = new AuthRetryableFetchError('Failed to fetch', 0);
    const s = await chargerSession(client({ data: { session: null }, error: erreur }), stockage);
    expect(s.refresh_token).toBe('r');
  });

  test('session refusée par Supabase : retour à la connexion', async () => {
    const erreur = new AuthApiError('Invalid Refresh Token', 400, 'refresh_token_not_found');
    expect(
      await chargerSession(client({ data: { session: null }, error: erreur }), stockage),
    ).toBeNull();
  });

  test('messages d’erreur compréhensibles', () => {
    expect(messageErreurConnexion({ message: 'Invalid login credentials' })).toBe(
      'E-mail ou mot de passe incorrect.',
    );
    expect(messageErreurConnexion({ status: 429, message: '' })).toMatch(/Trop de tentatives/);
  });
});
