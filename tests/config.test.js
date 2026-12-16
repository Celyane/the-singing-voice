import { estCleAdministration, validerConfig } from '../src/config/env';
import { masquer } from '../src/lib/journal';

const jwt = (role) =>
  `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role })).replace(/=+$/, '')}.signature`;

describe('configuration', () => {
  test('configuration correcte', () => {
    expect(validerConfig({ url: 'https://abc.supabase.co', anonKey: jwt('anon') })).toEqual([]);
    expect(
      validerConfig({ url: 'https://abc.supabase.co', anonKey: 'sb_publishable_xyz' }),
    ).toEqual([]);
  });

  test('valeurs manquantes ou non https', () => {
    expect(validerConfig({ url: '', anonKey: '' })).toHaveLength(2);
    expect(validerConfig({ url: 'http://abc.supabase.co', anonKey: 'x' })).toHaveLength(1);
  });

  test("la clé d'administration est refusée", () => {
    expect(estCleAdministration(jwt('service_role'))).toBe(true);
    expect(estCleAdministration('sb_secret_abc')).toBe(true);
    expect(estCleAdministration(jwt('anon'))).toBe(false);
    expect(
      validerConfig({ url: 'https://abc.supabase.co', anonKey: jwt('service_role') }),
    ).toHaveLength(1);
  });

  test('les journaux masquent e-mails et jetons', () => {
    expect(masquer('échec pour lea@exemple.fr avec eyJa.eyJb.c et ?token=abc')).toBe(
      'échec pour <e-mail> avec <jeton> et ?token=<masqué>',
    );
  });
});
