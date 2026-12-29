# Topo Bastille : plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** site web installable sur téléphone : toucher un secteur du plan affiche les démos YouTube de ce secteur, mises à jour par un bouton.

**Architecture:** page statique (HTML/CSS/JS en modules ES, sans framework ni dépendance). Le SVG du plan est chargé et injecté dans la page. Logique pure (lecture des titres, regroupement) isolée et testée avec `node --test` ; appel API YouTube et stockage local séparés de l'interface.

**Tech Stack:** HTML, CSS, JavaScript ES modules, API YouTube Data v3, Web App Manifest + service worker, Node 24 (`node:test`) pour les tests.

**Spec:** `docs/2026-12-29-application-design.md`

## Global Constraints

- Ne pas modifier le tracé de `topo-bastille-v3.svg` ; aucun texte ajouté sur le plan.
- Couleurs : cadre `#0b0b0d`, sol `#232229`, murs `#8f8a82`, mur central `#4a4742`, numéros `#f1eee8`.
- Playlist : `PLgQvES-eTzR9ESlULIwWVdGHEoHOYtkcy`.
- Libellé d'une ligne : le titre YouTube tel quel ; ordre : celui de la playlist (pas de tri par couleur).
- Clé API gardée dans `localStorage`, jamais dans le code.
- Interface en français.

## Review Focus

- Titre avec majuscules/espaces irréguliers (« secteur  7 jaune ») : doit être reconnu.
- Vidéos « Deleted video » / « Private video » dans la playlist : ignorées, pas en « Non classées ».
- Clé invalide ou pas de réseau au clic sur « Mettre à jour » : message clair, l'ancienne liste reste.
- Playlist de plus de 50 vidéos : toutes les pages lues.
- Vidéo refusant la lecture intégrée : le lien « Ouvrir sur YouTube » reste visible.

---

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page unique |
| `css/app.css` | style |
| `js/parse.js` | `parseTitle`, `buildIndex` (pur, testé) |
| `js/youtube.js` | `fetchPlaylist(apiKey)` |
| `js/store.js` | lecture/écriture `localStorage` |
| `js/app.js` | interface |
| `data/seed.json` | liste initiale (relevée le 29/12/2026) pour fonctionner avant la clé |
| `manifest.webmanifest`, `sw.js`, `icons/` | installation, hors ligne |
| `tests/parse.test.js` | tests |

### Task 1: lecture des titres et regroupement

**Interfaces — Produces:**
- `parseTitle(title: string) -> {sectors: number[], color: string, bis: boolean} | null` ; `color` en minuscules (`"jaune"`…). `null` si le modèle ne correspond pas.
- `buildIndex(videos: {videoId, title, publishedAt}[]) -> {bySector: {[n]: Entry[]}, unclassified: {videoId,title}[]}` avec `Entry = {videoId, label, color, bis}` triés par ordre des couleurs puis bis.
- `COLORS: {name, hex}[]` dans l'ordre imposé.

- [ ] Tests : `"Secteur 8 Vert"` → `{sectors:[8], color:"vert", bis:false}` ; `"Secteur 7 Jaune Bis"` → bis true ; `"Secteur 5:6 Rose"` → sectors `[5,6]` ; `"secteur  7 jaune"` reconnu ; `"Bloc du jour"` → null ; `buildIndex` : deux « Secteur 11 Vert » → garde le `publishedAt` le plus récent ; « Deleted video » et « Private video » ignorés ; tri `[noir, bleu, jaune]` → `[jaune, bleu, noir]` ; label `"Secteur 7 - Jaune bis"`.
- [ ] `node --test tests/` échoue, implémenter `js/parse.js`, `node --test tests/` passe. Commit.

### Task 2: données initiales, API, stockage

**Interfaces — Produces:**
- `fetchPlaylist(apiKey: string) -> Promise<{videoId,title,publishedAt}[]>` : `playlistItems?part=snippet,contentDetails&maxResults=50`, boucle sur `nextPageToken` ; `publishedAt` = `contentDetails.videoPublishedAt` sinon `snippet.publishedAt`. Rejette avec un message français (clé refusée / réseau).
- `store.getKey()/setKey(k)`, `store.getVideos() -> {videos, updatedAt}|null`, `store.setVideos(videos)`.
- `data/seed.json` : `{updatedAt, videos:[…]}` généré depuis la page de la playlist.

- [ ] Générer `data/seed.json` (90 vidéos), vérifier que `buildIndex(seed)` donne 15 secteurs non vides. Commit.

### Task 3: interface, lecteur, installation

- [ ] `index.html` + `css/app.css` + `js/app.js` : plan en haut (SVG injecté, secteur choisi : mur coloré en `#f1eee8`, autres inchangés), liste en bas (pastille couleur + libellé), « Aucune démo pour l'instant » si vide, rubrique « Non classées » si non vide, bouton « Mettre à jour » + date, écran Réglages (clé). Toucher une ligne : lecteur vertical `youtube.com/embed/<id>?autoplay=1&playsinline=1` + lien `https://youtube.com/shorts/<id>`.
- [ ] Manifest + service worker (cache des fichiers du site, pas des vidéos), icône.
- [ ] Vérifier dans un navigateur au format téléphone : toucher les 15 secteurs, lire une vidéo, recharger hors ligne. Commit.
