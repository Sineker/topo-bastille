// Lecture de la playlist officielle via l'API YouTube Data v3.

export const PLAYLIST_ID = 'PLgQvES-eTzR9ESlULIwWVdGHEoHOYtkcy';
const API = 'https://www.googleapis.com/youtube/v3/playlistItems';

export async function fetchPlaylist(apiKey, fetchFn = globalThis.fetch.bind(globalThis)) {
  if (!apiKey) throw new Error('Ajoute ta clé YouTube dans les réglages (⚙).');
  const videos = [];
  let pageToken = '';
  do {
    const params = new URLSearchParams({
      part: 'snippet,contentDetails', maxResults: '50', playlistId: PLAYLIST_ID, key: apiKey,
    });
    if (pageToken) params.set('pageToken', pageToken);

    let res;
    try {
      res = await fetchFn(`${API}?${params}`);
    } catch {
      throw new Error('Pas de connexion à internet : la liste précédente est conservée.');
    }
    if (!res.ok) {
      if (res.status === 400 || res.status === 403) {
        throw new Error('La clé YouTube est refusée ou son quota du jour est épuisé. Vérifie-la dans les réglages (⚙).');
      }
      throw new Error(`YouTube ne répond pas (erreur ${res.status}). Réessaie plus tard.`);
    }

    const data = await res.json();
    for (const it of data.items ?? []) {
      videos.push({
        videoId: it.contentDetails?.videoId ?? it.snippet.resourceId.videoId,
        title: it.snippet.title,
        publishedAt: it.contentDetails?.videoPublishedAt ?? it.snippet.publishedAt,
      });
    }
    pageToken = data.nextPageToken ?? '';
  } while (pageToken);
  return videos;
}
