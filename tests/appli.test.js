// Parcours complet dans l'appli, avec Supabase, le stockage de fichiers et l'audio simulés.
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('../src/config/env', () => ({
  config: { url: 'https://exemple.supabase.co', anonKey: 'sb_publishable_test' },
  erreursConfig: [],
}));

jest.mock('expo-audio', () => {
  const lecteur = { play: jest.fn(), pause: jest.fn(), seekTo: jest.fn(), remove: jest.fn() };
  return {
    useAudioPlayer: () => lecteur,
    useAudioPlayerStatus: () => ({ playing: false, currentTime: 0, duration: 60 }),
    createAudioPlayer: () => lecteur,
    setAudioModeAsync: jest.fn(async () => {}),
    requestRecordingPermissionsAsync: jest.fn(async () => ({ granted: false })),
    useAudioStream: () => ({ stream: { start: jest.fn(), stop: jest.fn(), isStreaming: false } }),
  };
});

jest.mock('expo-file-system', () => ({
  File: class {
    constructor(...p) {
      this.uri = p.map(String).join('/');
    }
    write() {
      return Promise.resolve();
    }
  },
  Paths: { cache: 'cache' },
}));

jest.mock('../src/services/cacheHorsLigne', () => {
  let local = null;
  return {
    lireCatalogueLocal: async () => local,
    ecrireCatalogueLocal: async (c) => (local = { version: 1, ...c }),
    audioDisponible: () => true,
    fichierAudioLocal: (c) => ({ uri: `file:///audio/${c.id}.mp3` }),
    telechargerAudio: async () => {},
    nettoyerAudios: () => {},
    effacerCacheHorsLigne: () => {
      local = null;
    },
  };
});

jest.mock('../src/services/supabase', () => {
  let session = null;
  const abonnes = new Set();
  const notifier = () => abonnes.forEach((f) => f('EVENT', session));
  const donnees = {
    cours: [
      {
        id: 'c1',
        titre: 'La respiration du chanteur',
        type: 'theorie',
        categorie: 'respiration',
        niveau: 'debutant',
        ordre: 10,
        texte: 'Intro\n## Le diaphragme\n- point',
        exercice: null,
        chanson_id: null,
        mis_a_jour_le: '1',
      },
      {
        id: 'c2',
        titre: 'Chanter juste : les gammes',
        type: 'chant',
        categorie: 'gammes',
        niveau: 'debutant',
        ordre: 20,
        texte: 'Texte du cours de chant',
        exercice: 'majeure:D4',
        chanson_id: 's1',
        mis_a_jour_le: '1',
      },
    ],
    chansons: [
      {
        id: 's1',
        titre: 'Ma chanson',
        artiste: 'Moi',
        fichier_audio: 's1.mp3',
        mis_a_jour_le: '1',
      },
    ],
  };
  const requete = (table) => {
    const r = { select: () => r, eq: () => r, order: () => r };
    r.then = (ok, ko) => Promise.resolve({ data: donnees[table], error: null }).then(ok, ko);
    return r;
  };
  return {
    BUCKET_CHANSONS: 'chansons',
    supabase: {
      from: requete,
      storage: {
        from: () => ({ createSignedUrl: async () => ({ data: { signedUrl: 'https://x' } }) }),
      },
      auth: {
        getSession: async () => ({ data: { session } }),
        onAuthStateChange: (f) => {
          abonnes.add(f);
          return { data: { subscription: { unsubscribe: () => abonnes.delete(f) } } };
        },
        signInWithPassword: async ({ email, password }) => {
          if (password !== 'bon-mot-de-passe')
            return { error: { message: 'Invalid login credentials' } };
          session = { user: { email } };
          notifier();
          return { error: null };
        },
        signOut: async () => {
          session = null;
          notifier();
          return { error: null };
        },
      },
    },
  };
});

jest.setTimeout(20000);
beforeAll(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));

test('connexion, cours, terminé et favori, outils', async () => {
  await renderRouter('./app');

  // Écran de connexion d'abord.
  await screen.findByText('Se connecter');
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'Moi@Exemple.fr');
  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'mauvais');
  await fireEvent.press(screen.getByText('Se connecter'));
  await screen.findByText('E-mail ou mot de passe incorrect.');

  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'bon-mot-de-passe');
  await fireEvent.press(screen.getByText('Se connecter'));

  // Accueil avec le parcours.
  await screen.findByText('Continuer : La respiration du chanteur');
  expect(screen.getByText('0 cours terminé(s) sur 2')).toBeTruthy();

  // Ouvrir le cours, le marquer terminé et favori.
  await fireEvent.press(screen.getByText('Continuer : La respiration du chanteur'));
  await screen.findByText('Le diaphragme');
  await fireEvent.press(screen.getByText('Marquer terminé'));
  await fireEvent.press(screen.getByText('Ajouter aux favoris'));
  await screen.findByText('✓ Terminé');
  await screen.findByText('★ Favori');
});

test('outils V2 : notes, quiz, accordeur et analyse s’affichent', async () => {
  for (const [url, texte] of [
    ['/notes', 'Jouer la gamme'],
    ['/quiz', 'Analyser mes goûts'],
    ['/accordeur', 'Démarrer le micro'],
    ['/analyse', 'Commencer'],
    ['/sante-vocale', "Signes d'alerte : arrête de chanter"],
    ['/parametres', 'Effacer mes données de ce téléphone'],
  ]) {
    await renderRouter('./app', { initialUrl: url });
    await waitFor(() => expect(screen.getByText(texte)).toBeTruthy());
    await screen.unmount();
  }
});

test('le quiz reconnaît un artiste et recommande des cours', async () => {
  await renderRouter('./app', { initialUrl: '/quiz' });
  await screen.findByText('Analyser mes goûts');
  await fireEvent.changeText(screen.getByLabelText('Groupe ou artiste 1'), 'Adele');
  await screen.findByText('Genre : Pop, Soul et R&B');
  await fireEvent.press(screen.getByText('Analyser mes goûts'));
  await screen.findByText('Tes genres');
  await screen.findByText('Chanter juste : les gammes');
});

test('le micro refusé affiche un message clair', async () => {
  await renderRouter('./app', { initialUrl: '/accordeur' });
  await await fireEvent.press(await screen.findByText('Démarrer le micro'));
  await screen.findByText(/L'accès au micro est refusé/);
});
