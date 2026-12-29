# Topo Climbing District Bastille : reprise du projet

Récap au 28/12/2026. Échanges en français.

## Objectif

1. **Fait :** un plan 2D de la salle d'escalade Climbing District Bastille, dans l'esprit du topo de l'application Arkose.
2. **À faire :** une application où l'on touche un secteur du plan pour voir les démos de blocs correspondantes, issues de la chaîne YouTube de Climbing District.

## Où on en est (29/12/2026)

Plan V3 validé. **Application codée** (site web installable, voir `docs/2026-12-29-application-design.md` et `docs/2026-12-29-application-plan.md`) : plan cliquable, liste des titres YouTube tels quels dans l'ordre de la playlist, lecteur intégré + lien « Ouvrir sur YouTube », bouton « Mettre à jour » (API YouTube, clé saisie dans ⚙), liste de départ de 90 vidéos dans `data/seed.json`, fonctionne hors ligne. Tests : `node --test tests/*.test.js` (17 OK). Vérifié dans Chrome au format téléphone.

**En ligne :** https://sineker.github.io/topo-bastille/ (code : github.com/Sineker/topo-bastille, compte GitHub « Sineker », outil `gh` installé et connecté sur le PC). Clé YouTube créée (projet Google Cloud « My First Project », restreinte à YouTube Data API v3), rangée dans le secret GitHub `YT_KEY`, jamais dans le code.

**Mise à jour automatique (décision 29/12) :** plus de bouton ni de clé côté utilisateur. Chaque matin à 7h (Paris), la tâche GitHub `.github/workflows/maj.yml` lance `scripts/maj.mjs`, qui relit la playlist et publie `data/videos.json` ; l'application charge ce fichier à l'ouverture. Mise à jour immédiate possible : GitHub → Actions → « Mise à jour des démos » → Run workflow.

**Reste à faire :** essayer sur le vrai téléphone ; ne pas limiter la clé à un site web (la tâche GitHub l'utilise depuis un serveur).

La playlist officielle (`PLgQvES-eTzR9ESlULIwWVdGHEoHOYtkcy`) titre chaque Short `Secteur N Couleur [Bis]` ; la couleur n'indique pas la difficulté.

## Fichiers

| Fichier | Rôle |
|---|---|
| `topo-bastille-v3.svg` | **Plan de référence, à utiliser dans l'application** |
| `topo-bastille-v3.png` | Même plan en image, 1566 × 1366, coins transparents |

Dossier du projet (plans et récap) :
`D:\Claude code\Climbing distrinct bastille TOPO`

Photos sources (52 photos de secteurs et 2 vues d'ensemble) :
`C:\Users\jacqu\OneDrive\Desktop\secteurs climbing district bastille`

Elles sont nommées `secteur N.png`, `secteur N.2.png`, etc. Le chiffre après le point n'indique pas une position dans le secteur.

## Structure du SVG

`viewBox="-61 -45 783 683"`. Chaque secteur est un groupe autonome :

```html
<g id="secteur-7" class="secteur" data-secteur="7">
  <title>Secteur 7</title>
  <polygon class="zone-tactile" />  <!-- invisible, plus large que le mur, pour le doigt -->
  <polygon class="mur" />           <!-- la forme à colorer quand le secteur est choisi -->
  <text class="numero">7</text>
</g>
```

Autres éléments : `#cadre`, `#sol`, `#mur-central`, `#fleche-entree`.
Couleurs : cadre `#0b0b0d`, sol `#232229`, murs `#8f8a82`, mur central `#4a4742`, numéros `#f1eee8`.

## Les 15 secteurs

Depuis l'entrée (en bas du plan), dans le sens inverse des aiguilles d'une montre :

- **1 :** petit retour à droite de l'entrée, pan oblique, mur du bas
- **2 :** angle en bas à droite, en facettes
- **3 :** mur droit, partie basse
- **4 :** les deux côtés de l'arête droite
- **5 :** pan oblique
- **6 :** mur droit, partie haute, et dessous de l'avancée
- **7 :** dessus de l'avancée, mur droit du fond et début du mur du fond
- **8, 9 :** mur du fond, de droite à gauche
- **10 :** angle en haut à gauche, des deux côtés
- **11, 12, 13 :** mur gauche, de haut en bas, jusqu'à l'arête gauche
- **14 :** après l'arête, bas du mur gauche, pan coupé et début du mur du bas
- **15 :** mur du bas et petit retour à gauche de l'entrée

Les proportions viennent d'un croquis fait à la main, pas de mesures. Les limites 2/3, 7/8, 8/9 et 14/15 sont estimées, mais le tracé a été validé.

## Décisions à respecter

- **Style minimaliste :** aplats, peu de couleurs. Une version réaliste (verrière, parquet, mobilier, ombres) a été refusée.
- **Pas de texte sur le plan**, à part les numéros de secteurs. « Verrière », « Bar » et « Échauffement » ont été retirés sur demande.
- **La structure de la salle prime** sur les dévers et les dalles, qui ne sont pas représentés.
- **Tracé des murs validé :** ne pas le modifier sans demande.
- **Barre des couleurs de difficulté** façon Arkose : reportée. Il manque l'ordre des couleurs de Climbing District et le nombre de blocs par couleur.
- Pas de logo ni d'élément de marque Arkose (choix proposé par Claude, sans objection).

## Prochaine étape

**Consulter la chaîne YouTube de Climbing District** pour savoir si les titres, descriptions ou playlists indiquent la salle, le secteur, la couleur du bloc et la date. C'est ce qui décide du reste :

- **Si le secteur est indiqué :** le classement des vidéos peut être en grande partie automatisé.
- **Sinon :** classement à la main, ou en comparant les images des vidéos aux photos des secteurs. Plusieurs photos semblent être des captures de vidéos (barre de lecture visible), donc la comparaison paraît possible, mais elle n'a pas été testée.

## Questions ouvertes

1. Usage personnel, entre amis ou public ?
2. Site web consultable sur téléphone, ou application à installer ?
3. Que faire des vidéos quand les blocs d'un secteur sont démontés et remplacés ?
4. Faut-il filtrer par couleur ou difficulté ?
5. Seulement Bastille, ou d'autres salles ensuite ?
