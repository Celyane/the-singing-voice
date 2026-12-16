import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Chargement, Ecran, Paragraphe, Titre } from '../src/components/ui';
import { couleurs } from '../src/components/theme';
import { erreursConfig } from '../src/config/env';
import { CatalogueProvider } from '../src/features/cours/CatalogueProvider';
import { SessionProvider, useSession } from '../src/features/connexion/SessionProvider';
import { ProgressionProvider } from '../src/features/progression/ProgressionProvider';

const optionsEcran = {
  headerStyle: { backgroundColor: couleurs.fond },
  headerTintColor: couleurs.accent,
  headerTitleStyle: { color: couleurs.texte },
  contentStyle: { backgroundColor: couleurs.fond },
};

function Navigation() {
  const { connecte, chargement } = useSession();
  if (chargement) return <Chargement />;
  return (
    <Stack screenOptions={optionsEcran}>
      <Stack.Protected guard={!connecte}>
        <Stack.Screen name="connexion" options={{ title: 'Connexion', headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={connecte}>
        <Stack.Screen name="index" options={{ title: 'The singing voice' }} />
        <Stack.Screen name="theorie" options={{ title: 'Cours de théorie' }} />
        <Stack.Screen name="chant" options={{ title: 'Cours de chant' }} />
        <Stack.Screen name="favoris" options={{ title: 'Favoris' }} />
        <Stack.Screen name="cours/[id]" options={{ title: 'Cours' }} />
        <Stack.Screen name="sante-vocale" options={{ title: 'Santé vocale' }} />
        <Stack.Screen name="accordeur" options={{ title: 'Accordeur' }} />
        <Stack.Screen name="notes" options={{ title: 'Notes et gammes' }} />
        <Stack.Screen name="analyse" options={{ title: 'Analyse de la voix' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz de départ' }} />
        <Stack.Screen name="parametres" options={{ title: 'Compte et données' }} />
      </Stack.Protected>
    </Stack>
  );
}

function ConfigManquante() {
  return (
    <Ecran>
      <Titre>Configuration à compléter</Titre>
      <Paragraphe>L&apos;appli ne trouve pas sa configuration Supabase :</Paragraphe>
      {erreursConfig.map((e) => (
        <Paragraphe key={e}>• {e}</Paragraphe>
      ))}
      <Paragraphe doux>
        Remplis le fichier .env à la racine du projet (voir .env.example et le README), puis relance
        la fabrication de l&apos;appli.
      </Paragraphe>
    </Ecran>
  );
}

export default function RootLayout() {
  return (
    <>
      {erreursConfig.length > 0 ? (
        <ConfigManquante />
      ) : (
        <SessionProvider>
          <ProgressionProvider>
            <CatalogueProvider>
              <Navigation />
            </CatalogueProvider>
          </ProgressionProvider>
        </SessionProvider>
      )}
      <StatusBar style="dark" />
    </>
  );
}
