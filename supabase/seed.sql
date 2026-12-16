-- Brouillons des 10 premiers cours (5 de théorie, 5 de chant), rédigés par Claude.
-- Ils arrivent avec le statut « brouillon » : l'appli ne les montre pas tant qu'ils ne sont pas validés.
-- Après relecture, publier un cours dans Table Editor > cours (statut = publie),
-- ou tous d'un coup avec : update public.cours set statut = 'publie' where statut = 'brouillon';
-- Relancer ce script ne crée pas de doublons et n'écrase pas un cours déjà modifié.

insert into public.cours (id, titre, type, categorie, niveau, ordre, exercice, texte) values

('00000000-0000-4000-a000-000000000001', 'La respiration du chanteur', 'theorie', 'respiration', 'debutant', 10, null, $t$
Chanter, c'est d'abord gérer de l'air. La voix est un son produit par l'air qui sort des poumons et fait vibrer les cordes vocales.

## Le diaphragme
Le diaphragme est un muscle en forme de dôme situé sous les poumons. Quand il se contracte, il s'abaisse : les poumons se remplissent et le ventre avance légèrement. Quand il se relâche, l'air ressort.

## Respirer bas, pas haut
- Une respiration haute soulève les épaules et crispe le cou : à éviter pour chanter.
- Une respiration basse, dite costo-abdominale, élargit le bas des côtes et le ventre : c'est celle que l'on cherche.

## Exercice : sentir sa respiration
- Allonge-toi sur le dos, une main sur le ventre, l'autre sur la poitrine.
- Inspire par le nez en 4 temps : seule la main du ventre doit monter.
- Expire en 6 temps sur un « sss » régulier.
- Répète 5 fois, sans forcer. Si la tête tourne, fais une pause.

## À retenir
L'inspiration est souple et silencieuse ; c'est l'expiration contrôlée qui porte la voix.
$t$),

('00000000-0000-4000-a000-000000000002', 'La cage thoracique et la posture', 'theorie', 'anatomie', 'debutant', 20, null, $t$
La posture conditionne la respiration et donc la voix.

## La cage thoracique
Les côtes sont reliées par des muscles, les intercostaux. En chant, on cherche à garder les côtes ouvertes pendant l'expiration : l'air sort plus lentement et le son est plus stable. C'est ce qu'on appelle souvent l'appui ou le soutien.

## La posture de base
- Pieds écartés à la largeur du bassin, genoux souples, jamais verrouillés.
- Bassin neutre, dos long, sans cambrer.
- Épaules basses et détendues, sternum légèrement ouvert.
- Tête dans l'axe : le menton ne monte pas pour les aigus et ne s'écrase pas pour les graves.

## Exercice : garder les côtes ouvertes
- Pose les mains sur les côtes basses, sur les côtés.
- Inspire : sens les côtes s'écarter sous tes mains.
- Expire sur un « fff » en essayant de garder cet écartement le plus longtemps possible.
- 5 répétitions, puis secoue les épaules pour relâcher.
$t$),

('00000000-0000-4000-a000-000000000003', 'Le larynx et les cordes vocales', 'theorie', 'larynx', 'debutant', 30, null, $t$
Le larynx est l'organe de la voix. On le sent sous la peau du cou : c'est la « pomme d'Adam ».

## Les cordes vocales
À l'intérieur du larynx se trouvent deux replis, les cordes (ou plis) vocales. Quand on parle ou chante, elles se rapprochent et l'air qui passe les fait vibrer, des centaines de fois par seconde.

## La hauteur du son
- Plus les cordes sont tendues et fines, plus le son est aigu.
- Plus elles sont épaisses et relâchées, plus le son est grave.

## Un larynx libre
Le larynx monte naturellement un peu dans les aigus et descend dans les graves. On cherche à éviter qu'il soit coincé tout en haut, ce qui donne une voix serrée.

## Exercice : le bâillement
- Commence à bâiller, bouche fermée : tu sens l'arrière de la gorge s'ouvrir et le larynx descendre doucement.
- Garde cette sensation d'espace et dis « ah » sur une note confortable.
- Ne force jamais le larynx vers le bas : la sensation doit rester agréable.
$t$),

('00000000-0000-4000-a000-000000000004', 'Voix de tête, voix de poitrine', 'theorie', 'passages-de-voix', 'intermediaire', 40, null, $t$
On parle de registres pour décrire les grandes façons dont les cordes vocales vibrent.

## La voix de poitrine
Les cordes vibrent sur toute leur épaisseur. Le son est riche et puissant, avec des vibrations que l'on sent dans la poitrine. C'est la voix parlée et celle des graves.

## La voix de tête
Les cordes vibrent surtout sur leurs bords, plus fines. Le son est plus léger, on le ressent dans le visage et la tête. C'est le registre des aigus.

## Le passage
Entre les deux se trouve une zone de passage où la voix peut « casser ». Le travail consiste à passer d'un registre à l'autre sans rupture, en dosant progressivement : c'est la voix mixte.

## Exercice : la sirène
- Sur un « ou » léger, glisse lentement du grave vers l'aigu puis redescends, comme une sirène.
- Reste doux : le but n'est pas la puissance mais la continuité.
- Note l'endroit où la voix change : c'est ton passage.
$t$),

('00000000-0000-4000-a000-000000000005', 'Prendre soin de sa voix', 'theorie', 'sante-vocale', 'debutant', 50, null, $t$
La voix est un instrument vivant : elle se fatigue et se récupère.

## Les bonnes habitudes
- Boire de l'eau régulièrement dans la journée.
- S'échauffer 5 à 10 minutes avant de chanter.
- Faire des pauses : par exemple 10 minutes de repos après 20 à 30 minutes de chant.
- Éviter de crier ou de chanter fort quand on est malade ou fatigué.

## Les signes d'alerte
- Douleur ou gêne en chantant ou en parlant.
- Voix enrouée qui dure plus de deux semaines.
- Perte d'aigus ou voix qui casse de façon inhabituelle.

Dans ces cas, arrête de chanter et consulte un médecin ORL. Ce cours donne des repères généraux et ne remplace pas un avis médical.
$t$),

('00000000-0000-4000-a000-000000000011', 'Échauffement vocal en 5 minutes', 'chant', 'echauffement', 'debutant', 15, 'majeure:C4', $t$
Un échauffement court avant chaque séance prépare la voix et évite de la forcer.

## Les étapes
- Détente : roule les épaules, masse doucement les joues et la mâchoire.
- Lèvres qui vibrent : fais « brrr » comme un petit moteur, en glissant du grave à l'aigu.
- Bouche fermée : chante « mmm » sur la gamme jouée par l'appli, en montant puis en descendant.
- Voyelles : reprends la gamme sur « mi », « mé », « ma », « mo », « mou ».

## Avec l'appli
Touche « Écouter l'exercice » pour entendre la gamme de do majeur, puis chante-la à ton tour. Si c'est trop grave ou trop aigu, choisis une autre tonique dans l'outil Notes et gammes.
$t$),

('00000000-0000-4000-a000-000000000012', 'Chanter juste : les gammes', 'chant', 'gammes', 'debutant', 25, 'majeure:D4', $t$
Une gamme est une suite de notes qui monte ou descend. Travailler les gammes entraîne l'oreille et la justesse.

## La gamme majeure
Do, ré, mi, fa, sol, la, si, do : c'est la gamme majeure, joyeuse et familière.

## Exercice
- Écoute la gamme jouée par l'appli.
- Chante-la sur « la », lentement, une note par respiration si besoin.
- Puis chante-la d'un seul souffle, en gardant les côtes ouvertes.
- Vérifie ta justesse avec l'accordeur : l'aiguille doit rester près du centre.

## Conseil
Mieux vaut chanter doucement et juste que fort et faux. Le volume viendra ensuite.
$t$),

('00000000-0000-4000-a000-000000000013', 'Premiers riffs', 'chant', 'riffs', 'intermediaire', 45, 'pentatonique-mineure:A3', $t$
Un riff (ou run) est une suite rapide de notes chantées sur une seule syllabe, très présente en soul, R&B et pop.

## La gamme pentatonique
La plupart des riffs utilisent la gamme pentatonique : cinq notes qui sonnent bien ensemble. Écoute la pentatonique mineure de la jouée par l'appli.

## Méthode
- Chante la gamme lentement sur « ah », note par note.
- Regroupe les notes par trois : la-do-ré, do-ré-mi, ré-mi-sol…
- Accélère petit à petit, sans jamais sacrifier la précision.
- Garde la voix légère : un riff se chante avec souplesse, pas avec force.
$t$),

('00000000-0000-4000-a000-000000000014', 'Mettre de l''émotion dans le chant', 'chant', 'emotions', 'intermediaire', 55, null, $t$
Chanter juste ne suffit pas : une chanson raconte quelque chose.

## Comprendre le texte
- Lis les paroles à voix haute, comme un texte parlé.
- Demande-toi : qui parle, à qui, et pour dire quoi ?
- Repère les mots importants de chaque phrase.

## Les outils de l'émotion
- Les nuances : chanter plus doux ou plus fort selon le sens.
- Le souffle : un peu d'air dans la voix donne de l'intimité.
- Le rythme : retenir ou pousser légèrement une phrase.
- La couleur des voyelles : plus ouverte pour la joie, plus sombre pour la tristesse.

## Exercice
Choisis une phrase de ta chanson et chante-la trois fois : joyeuse, triste, en colère. Écoute ce qui change.
$t$),

('00000000-0000-4000-a000-000000000015', 'Passer en douceur de la poitrine à la tête', 'chant', 'passages-de-voix', 'avance', 65, 'majeure:G4', $t$
Ce cours met en pratique le cours de théorie sur les registres.

## Exercice 1 : les « ng »
Chante « ng » (comme à la fin de « parking ») en glissant du grave à l'aigu. Ce son aide à garder la voix connectée.

## Exercice 2 : la gamme sur « ou »
- Écoute la gamme jouée par l'appli.
- Chante-la sur « ou », qui facilite le passage.
- Allège la voix en montant au lieu de pousser.

## Exercice 3 : vers les voyelles ouvertes
Reprends la gamme sur « o », puis sur « a », en gardant la même légèreté.

## Attention
Si la gorge serre ou fait mal, arrête et reviens à un exercice plus facile. Le passage se travaille sur des semaines.
$t$)

on conflict (id) do nothing;
