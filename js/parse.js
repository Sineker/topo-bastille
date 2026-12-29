// Lecture des titres de la playlist et regroupement par secteur.
// Aucun accès au navigateur ici : testé avec `node --test tests/`.

export const SECTOR_COUNT = 15;

export const COLORS = [
  { name: 'jaune', hex: '#f2c94c' },
  { name: 'vert', hex: '#3fae5a' },
  { name: 'bleu', hex: '#2f80ed' },
  { name: 'rose', hex: '#f07ab4' },
  { name: 'orange', hex: '#f2994a' },
  { name: 'rouge', hex: '#e04545' },
  { name: 'violet', hex: '#9b5de5' },
  { name: 'noir', hex: '#111114' },
];

// Sert seulement à la pastille de couleur : l'ordre et le libellé viennent de YouTube.
export const COLOR_HEX = Object.fromEntries(COLORS.map(c => [c.name, c.hex]));
const IGNORED = /^(deleted video|private video|vidéo supprimée|vidéo privée)$/i;
const PATTERN = /^secteur\s+(\d+(?:\s*:\s*\d+)*)\s+(\p{L}+)(?:\s+(bis))?$/iu;

export function parseTitle(title) {
  const m = String(title).trim().match(PATTERN);
  if (!m) return null;
  const word = m[2].toLowerCase();
  const color = word in COLOR_HEX ? word : null;
  const sectors = m[1].split(':').map(s => Number(s.trim()));
  if (sectors.some(n => n < 1 || n > SECTOR_COUNT)) return null;
  return { sectors, color, bis: Boolean(m[3]) };
}

export function buildIndex(videos) {
  const bySector = {};
  for (let n = 1; n <= SECTOR_COUNT; n++) bySector[n] = [];
  const unclassified = [];

  // Un même titre en double : on garde la vidéo la plus récente,
  // à la place de la première occurrence (Map conserve l'ordre d'insertion).
  const latest = new Map();
  for (const video of videos) {
    const title = String(video.title).trim();
    if (IGNORED.test(title)) continue;
    const key = title.toLowerCase().replace(/\s+/g, ' ');
    const prev = latest.get(key);
    if (!prev || String(video.publishedAt) > String(prev.publishedAt)) latest.set(key, video);
  }

  for (const video of latest.values()) {
    const parsed = parseTitle(video.title);
    if (!parsed) {
      unclassified.push({ videoId: video.videoId, title: String(video.title).trim() });
      continue;
    }
    for (const n of parsed.sectors) {
      bySector[n].push({ videoId: video.videoId, title: String(video.title).trim(), color: parsed.color, publishedAt: video.publishedAt });
    }
  }
  return { bySector, unclassified };
}

const DATE_FR = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric' });

// « Secteur 6 Violet - 18/12/2026 » ; titre seul si la date manque.
export function lineLabel({ title, publishedAt }) {
  const d = publishedAt ? new Date(publishedAt) : null;
  return d && !isNaN(d) ? `${title} - ${DATE_FR.format(d)}` : title;
}
