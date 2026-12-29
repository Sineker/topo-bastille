# Topo Climbing District Bastille : conception de l'application

29/12/2026. Usage personnel, sur téléphone, salle de Bastille uniquement.

## Intention

Toucher un secteur du plan pour voir immédiatement les démos YouTube des blocs de ce secteur, sans chercher dans la playlist officielle.

## Objectifs

- Le plan `topo-bastille-v3.svg` occupe le haut de l'écran. Toucher un secteur le colore et ouvre une liste en bas avec les titres des vidéos repris tels quels depuis YouTube (« Secteur 1 Bleu »…), dans l'ordre de la playlist, avec une pastille de la couleur.
- Toucher une ligne lance la démo **dans l'application** (lecteur YouTube intégré, format vertical). Un lien « Ouvrir sur YouTube » est toujours présent, en secours si une vidéo refuse la lecture intégrée.
- Un bouton **« Mettre à jour »** relit la playlist officielle et remplace la liste : les vidéos retirées disparaissent, les nouvelles apparaissent. La date de la dernière mise à jour est affichée.
- La dernière liste est gardée sur le téléphone : l'application s'ouvre et affiche la liste même sans réseau (seule la lecture des vidéos demande internet).

## Hors sujet

- Autres salles, comptes utilisateurs, partage, notes ou suivi des blocs réussis.
- Barre des couleurs de difficulté façon Arkose (reportée, voir RECAP).
- Garder les anciennes vidéos : la salle les supprime, l'application suit la playlist.

## À éviter absolument

- Modifier le tracé du plan ou ajouter du texte dessus (décisions du RECAP).
- Un classement manuel à refaire à chaque changement de blocs.

## Approches envisagées

1. **Retenue : site web installable (ajouté à l'écran d'accueil), bouton qui interroge YouTube directement** grâce à une clé YouTube gratuite. Liste toujours exacte au moment du clic.
2. Site web + relecture automatique chaque nuit, sans clé : plus simple, mais jusqu'à 24 h de retard et fragile (YouTube bloque parfois ce type de lecture).
3. Application native à installer : stores payants et compliqués, aucun gain pour cet usage.

## Fonctionnement

- **Source :** playlist `PLgQvES-eTzR9ESlULIwWVdGHEoHOYtkcy` (90 Shorts au 29/12/2026), lue via l'API YouTube Data v3 (`playlistItems`).
- **Lecture des titres :** modèle `Secteur <N> <Couleur> [Bis]`.
  - Le titre YouTube est affiché tel quel ; seul le numéro de secteur sert au classement, la couleur ne sert qu'à la pastille (couleur inconnue : pastille grise, vidéo quand même classée).
  - `Secteur 5:6 Rose` : bloc à cheval, affiché dans les secteurs 5 et 6.
  - Doublons exacts (ex. « 11 Vert » deux fois) : on garde la vidéo la plus récente, à la place du premier.
  - Titre qui ne suit pas le modèle : rangé dans une rubrique « Non classées » accessible depuis la liste, pour ne rien perdre.
- **Ordre de la liste** *(décision 29/12)* : celui de la playlist ; la couleur n'indique pas la difficulté, aucun tri par couleur.
- **Secteurs sans vidéo** : le secteur reste touchable et affiche « Aucune démo pour l'instant ».
- **Clé YouTube** *(choix de Claude)* : saisie une fois dans un petit écran Réglages et gardée sur le téléphone, pas écrite dans le code publié. Limitée à l'API YouTube.
- **Hébergement** : GitHub Pages, gratuit (compte GitHub nécessaire).
- **Technique** *(choix de Claude)* : HTML, CSS et JavaScript simples, sans framework ; le SVG du plan est intégré tel quel ; manifeste et service worker pour l'installation et l'ouverture hors ligne.

## Laissé au constructeur

Mise en page exacte de la liste et du lecteur, animations, icône de l'application, en restant dans le style minimaliste du plan (aplats, couleurs du RECAP).

## Changement du 29/12 : mise à jour automatique

Le bouton « Mettre à jour » et la clé dans ⚙ sont retirés. La clé est un secret GitHub ; une tâche GitHub relit la playlist chaque jour à 7h (Paris) et publie `data/videos.json`, chargé par l'application à l'ouverture. Ainsi aucun utilisateur n'a de clé à créer.
