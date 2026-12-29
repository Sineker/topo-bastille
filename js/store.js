// Ce qui reste sur le téléphone : la clé YouTube et la dernière liste.

const KEY = 'topo-bastille.apiKey';
const VIDEOS = 'topo-bastille.videos';

export const store = {
  getKey: () => localStorage.getItem(KEY) ?? '',
  setKey: k => (k ? localStorage.setItem(KEY, k.trim()) : localStorage.removeItem(KEY)),
  getVideos() {
    try { return JSON.parse(localStorage.getItem(VIDEOS)); } catch { return null; }
  },
  setVideos(videos) {
    const saved = { updatedAt: new Date().toISOString(), videos };
    localStorage.setItem(VIDEOS, JSON.stringify(saved));
    return saved;
  },
};
