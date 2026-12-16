jest.mock('../src/services/supabase', () => ({ supabase: null, BUCKET_CHANSONS: 'chansons' }));
jest.mock('../src/services/cacheHorsLigne', () => ({}));
import {
  MESSAGE_AUCUNE_COPIE,
  MESSAGE_HORS_LIGNE,
  creerCatalogue,
} from '../src/services/catalogue';

function fauxClient({ echec = false } = {}) {
  const cours = [
    { id: 'b', titre: 'B', ordre: 2 },
    { id: 'a', titre: 'A', ordre: 1 },
  ];
  const chansons = [{ id: 's1', fichier_audio: 's1.mp3', mis_a_jour_le: 'v2' }];
  const requete = (data) => {
    const r = {
      select: () => r,
      eq: () => r,
      order: () => r,
      then: (ok, ko) =>
        (echec
          ? Promise.reject(new Error('Failed to fetch'))
          : Promise.resolve({ data, error: null })
        ).then(ok, ko),
    };
    return r;
  };
  return {
    from: (table) => requete(table === 'cours' ? cours : chansons),
    storage: {
      from: () => ({
        createSignedUrl: jest.fn(async (chemin) => ({
          data: { signedUrl: `https://x/${chemin}` },
          error: null,
        })),
      }),
    },
  };
}

function fauxCache(initial = null) {
  let local = initial;
  const fichiers = new Set();
  return {
    lireCatalogueLocal: jest.fn(async () => local),
    ecrireCatalogueLocal: jest.fn(async (c) => {
      local = { version: 1, ...c };
      return local;
    }),
    audioDisponible: (c) => fichiers.has(c.id),
    telechargerAudio: jest.fn(async (c) => fichiers.add(c.id)),
    nettoyerAudios: jest.fn(),
    get local() {
      return local;
    },
  };
}

beforeAll(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));

describe('catalogue', () => {
  test('réseau disponible : trié par parcours et copié sur le téléphone', async () => {
    const cache = fauxCache();
    const resultat = await creerCatalogue({ client: fauxClient(), cache }).charger();
    expect(resultat.source).toBe('reseau');
    expect(resultat.cours.map((c) => c.id)).toEqual(['a', 'b']);
    expect(cache.ecrireCatalogueLocal).toHaveBeenCalled();
  });

  test('réseau ou Supabase indisponible : repli sur la copie locale', async () => {
    const cache = fauxCache({
      version: 1,
      cours: [{ id: 'x', titre: 'X', ordre: 1 }],
      chansons: [],
      audios: {},
    });
    const resultat = await creerCatalogue({ client: fauxClient({ echec: true }), cache }).charger();
    expect(resultat).toMatchObject({ source: 'local', message: MESSAGE_HORS_LIGNE });
    expect(resultat.cours).toHaveLength(1);
  });

  test('ni réseau ni copie : message clair', async () => {
    await expect(
      creerCatalogue({ client: fauxClient({ echec: true }), cache: fauxCache() }).charger(),
    ).rejects.toThrow(MESSAGE_AUCUNE_COPIE);
  });

  test('chansons téléchargées une fois, puis seulement si modifiées', async () => {
    const cache = fauxCache();
    const catalogue = creerCatalogue({ client: fauxClient(), cache });
    const { chansons } = await catalogue.charger();
    expect(await catalogue.synchroniserAudios(chansons)).toEqual({ telechargees: 1, echecs: 0 });
    expect(cache.local.audios).toEqual({ s1: 'v2' });
    expect(await catalogue.synchroniserAudios(chansons)).toEqual({ telechargees: 0, echecs: 0 });
    const modifiees = [{ ...chansons[0], mis_a_jour_le: 'v3' }];
    expect(await catalogue.synchroniserAudios(modifiees)).toEqual({ telechargees: 1, echecs: 0 });
  });
});
