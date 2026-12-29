import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchPlaylist, PLAYLIST_ID } from '../js/youtube.js';

const item = (id, title, date) => ({
  snippet: { title, publishedAt: '2026-01-01T00:00:00Z', resourceId: { videoId: id } },
  contentDetails: { videoId: id, videoPublishedAt: date },
});

const reply = (status, body) => async () => ({ ok: status === 200, status, json: async () => body });

test('lit toutes les pages', async () => {
  const urls = [];
  const pages = [
    { items: [item('a', 'Secteur 1 Vert', '2026-12-01T00:00:00Z')], nextPageToken: 'P2' },
    { items: [item('b', 'Secteur 2 Noir')] },
  ];
  const fakeFetch = async url => { urls.push(url); return reply(200, pages[urls.length - 1])(); };
  const videos = await fetchPlaylist('KEY', fakeFetch);
  assert.deepEqual(videos, [
    { videoId: 'a', title: 'Secteur 1 Vert', publishedAt: '2026-12-01T00:00:00Z' },
    { videoId: 'b', title: 'Secteur 2 Noir', publishedAt: '2026-01-01T00:00:00Z' },
  ]);
  assert.match(urls[0], new RegExp(`playlistId=${PLAYLIST_ID}`));
  assert.match(urls[0], /maxResults=50/);
  assert.match(urls[0], /key=KEY/);
  assert.match(urls[1], /pageToken=P2/);
});

test('clé refusée : message clair', async () => {
  await assert.rejects(fetchPlaylist('BAD', reply(400, { error: { message: 'API key not valid' } })),
    /clé YouTube est refusée/);
});

test('pas de réseau : message clair', async () => {
  await assert.rejects(fetchPlaylist('KEY', async () => { throw new TypeError('Failed to fetch'); }),
    /Pas de connexion/);
});

test('sans clé : refuse avant tout appel', async () => {
  await assert.rejects(fetchPlaylist('', async () => assert.fail('aucun appel attendu')), /Ajoute ta clé/);
});
