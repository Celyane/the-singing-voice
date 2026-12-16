import { useState } from 'react';
import { Alert } from 'react-native';

import { Bandeau, Bouton, Ecran, Paragraphe, SousTitre } from '../src/components/ui';
import { useSession } from '../src/features/connexion/SessionProvider';
import { useCatalogue } from '../src/features/cours/CatalogueProvider';
import { useProgression } from '../src/features/progression/ProgressionProvider';
import { effacerToutesMesDonnees } from '../src/services/donneesPersonnelles';

function masquerEmail(email) {
  if (!email) return '';
  const [nom, domaine] = email.split('@');
  return `${nom.slice(0, 2)}***@${domaine}`;
}

export default function Parametres() {
  const { session, seDeconnecter } = useSession();
  const { recharger, chargement, source } = useCatalogue();
  const { recharger: rechargerProgression } = useProgression();
  const [effacement, setEffacement] = useState(false);

  const confirmerEffacement = () =>
    Alert.alert(
      'Effacer mes données ?',
      'Cours terminés, favoris, quiz, copie hors ligne des cours et chansons, et session de connexion seront supprimés de ce téléphone.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout effacer',
          style: 'destructive',
          onPress: async () => {
            setEffacement(true);
            try {
              await effacerToutesMesDonnees();
              await rechargerProgression();
              await seDeconnecter();
            } finally {
              setEffacement(false);
            }
          },
        },
      ],
    );

  return (
    <Ecran>
      <SousTitre>Compte</SousTitre>
      <Paragraphe>Connectée avec {masquerEmail(session?.user?.email)}</Paragraphe>
      <Bouton titre="Se déconnecter" variante="secondaire" onPress={seDeconnecter} />

      <SousTitre>Cours hors ligne</SousTitre>
      <Paragraphe doux>
        {source === 'local'
          ? 'Les cours affichés viennent de la copie sur le téléphone.'
          : 'Les cours sont à jour et copiés sur le téléphone.'}
      </Paragraphe>
      <Bouton
        titre="Mettre à jour les cours et chansons"
        onPress={recharger}
        chargement={chargement}
      />

      <SousTitre>Tes données</SousTitre>
      <Paragraphe>
        • Sur Supabase : seulement ton adresse e-mail, pour la connexion. Les cours et chansons sont
        lisibles uniquement par ton compte.
      </Paragraphe>
      <Paragraphe>
        • Sur ce téléphone : cours terminés (avec la date), favoris, genres musicaux du quiz, copie
        des cours et chansons, et la session de connexion (chiffrée).
      </Paragraphe>
      <Paragraphe>
        • Micro : utilisé seulement par l&apos;accordeur et l&apos;analyse, quand tu les démarres.
        Le son est analysé en direct puis oublié : rien n&apos;est enregistré ni envoyé.
      </Paragraphe>
      <Paragraphe>
        • Aucune publicité, aucun outil de mesure d&apos;audience, aucun partage avec des tiers.
      </Paragraphe>
      <Bandeau>
        Pour supprimer ton compte Supabase lui-même (ton e-mail), supprime l&apos;utilisateur dans
        le tableau de bord Supabase : Authentication &gt; Users.
      </Bandeau>
      <Bouton
        titre="Effacer mes données de ce téléphone"
        variante="danger"
        onPress={confirmerEffacement}
        chargement={effacement}
      />
    </Ecran>
  );
}
