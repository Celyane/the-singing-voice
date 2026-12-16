jest.mock('expo-secure-store', () => ({ WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1 }));
import { creerStockageSecurise } from '../src/services/stockageSecurise';

function faussesCles() {
  const donnees = new Map();
  return {
    donnees,
    getItemAsync: async (k) => (donnees.has(k) ? donnees.get(k) : null),
    setItemAsync: async (k, v) => void donnees.set(k, v),
    deleteItemAsync: async (k) => void donnees.delete(k),
  };
}

test('découpe, relit et efface une longue session', async () => {
  const store = faussesCles();
  const stockage = creerStockageSecurise(store);
  const longue = 'x'.repeat(5000);
  await stockage.setItem('sb-abc-auth-token', longue);
  expect(await stockage.getItem('sb-abc-auth-token')).toBe(longue);
  for (const v of store.donnees.values()) expect(v.length).toBeLessThanOrEqual(1800);

  await stockage.setItem('sb-abc-auth-token', 'court');
  expect(await stockage.getItem('sb-abc-auth-token')).toBe('court');
  expect(store.donnees.size).toBe(2); // un morceau + le compteur, anciens morceaux supprimés

  await stockage.removeItem('sb-abc-auth-token');
  expect(store.donnees.size).toBe(0);
  expect(await stockage.getItem('sb-abc-auth-token')).toBeNull();
});
