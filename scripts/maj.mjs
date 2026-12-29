// Relit la playlist officielle et écrit data/videos.json.
// Lancé chaque matin par GitHub (.github/workflows/maj.yml) avec la clé dans YT_KEY.
import { writeFileSync } from 'node:fs';
import { fetchPlaylist } from '../js/youtube.js';

const videos = await fetchPlaylist(process.env.YT_KEY);
if (!videos.length) throw new Error('Playlist vide : liste précédente conservée.');
const out = new URL('../data/videos.json', import.meta.url);
writeFileSync(out, JSON.stringify({ updatedAt: new Date().toISOString(), videos }, null, 1) + '\n');
console.log(`${videos.length} vidéos enregistrées.`);
