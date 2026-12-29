import { buildIndex, COLOR_HEX, lineLabel } from './parse.js?v=5';

const $ = id => document.getElementById(id);
const plan = $('plan'), liste = $('liste'), statut = $('statut');
const lecteur = $('lecteur'), video = $('video');

let index = buildIndex([]);
let updatedAt = null;
let secteurChoisi = null;

const dateCourte = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function afficherStatut(texte, erreur = false) {
  statut.textContent = texte;
  statut.classList.toggle('erreur', erreur);
}

function statutNormal() {
  afficherStatut(updatedAt ? `Liste du ${dateCourte(updatedAt)}` : '');
}

function utiliser(saved) {
  index = buildIndex(saved.videos);
  updatedAt = saved.updatedAt;
  statutNormal();
  if (secteurChoisi) afficherSecteur(secteurChoisi);
}

function ligne(entree) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bloc';
  const p = document.createElement('span');
  p.className = 'pastille';
  p.style.background = COLOR_HEX[entree.color] ?? '#5a5862';
  b.append(p, document.createTextNode(lineLabel(entree)));
  b.addEventListener('click', () => ouvrirVideo(entree));
  return b;
}

function afficherSecteur(n) {
  secteurChoisi = n;
  plan.querySelectorAll('.secteur').forEach(g => g.classList.toggle('choisi', g.dataset.secteur === String(n)));
  const entrees = index.bySector[n] ?? [];
  const titre = document.createElement('h2');
  titre.textContent = `Secteur ${n}`;
  liste.replaceChildren(titre);
  if (!entrees.length) {
    const vide = document.createElement('p');
    vide.className = 'indice';
    vide.textContent = 'Aucune démo pour l\'instant.';
    liste.append(vide);
  }
  entrees.forEach(e => liste.append(ligne(e)));
  if (index.unclassified.length) {
    const t = document.createElement('h2');
    t.textContent = 'Non classées';
    liste.append(t, ...index.unclassified.map(e => ligne({ ...e, color: null })));
  }
}

function ouvrirVideo({ videoId, title }) {
  $('lecteur-titre').textContent = title;
  $('lien-youtube').href = `https://www.youtube.com/shorts/${encodeURIComponent(videoId)}`;
  lecteur.showModal();
  // Chargé après l'ouverture : le lecteur YouTube prend alors la vraie taille du cadre.
  requestAnimationFrame(() => {
    video.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&playsinline=1&rel=0`;
  });
}

function fermerVideo() {
  lecteur.close();
}
lecteur.addEventListener('close', () => { video.src = 'about:blank'; });
$('btn-fermer').addEventListener('click', fermerVideo);

async function chargerPlan() {
  const svg = await (await fetch('topo-bastille-v3.svg')).text();
  plan.innerHTML = svg;
  const el = plan.querySelector('svg');
  el.removeAttribute('width');
  el.removeAttribute('height');
  el.querySelector(':scope > title')?.remove(); // évite l'infobulle au survol
  plan.addEventListener('click', ev => {
    const g = ev.target.closest('.secteur');
    if (g) afficherSecteur(Number(g.dataset.secteur));
  });
}

async function demarrer() {
  await chargerPlan();
  // Liste publiée chaque matin à 7h par GitHub (voir .github/workflows/maj.yml).
  const res = await fetch('data/videos.json', { cache: 'no-cache' });
  utiliser(await res.json());
  afficherSecteur(1); // secteur 1 choisi d'office : montre qu'on peut toucher le plan
  // Restes de l'ancienne version (bouton et clé personnelle).
  localStorage.removeItem('topo-bastille.apiKey');
  localStorage.removeItem('topo-bastille.videos');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}

demarrer().catch(e => afficherStatut(`Erreur au démarrage : ${e.message}`, true));
