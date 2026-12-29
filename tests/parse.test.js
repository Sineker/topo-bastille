import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTitle, buildIndex, lineLabel } from '../js/parse.js';

test('titre simple', () => {
  assert.deepEqual(parseTitle('Secteur 8 Vert'), { sectors: [8], color: 'vert', bis: false });
});

test('bis', () => {
  assert.deepEqual(parseTitle('Secteur 7 Jaune Bis'), { sectors: [7], color: 'jaune', bis: true });
});

test('bloc à cheval 5:6', () => {
  assert.deepEqual(parseTitle('Secteur 5:6 Rose'), { sectors: [5, 6], color: 'rose', bis: false });
});

test('casse et espaces irréguliers', () => {
  assert.deepEqual(parseTitle('  secteur  7 jaune '), { sectors: [7], color: 'jaune', bis: false });
});

test('titre hors modèle', () => {
  assert.equal(parseTitle('Bloc du jour'), null);
  assert.equal(parseTitle('Secteur 22 Vert'), null);
});

test('couleur inconnue : classé quand même, sans couleur', () => {
  assert.deepEqual(parseTitle('Secteur 7 Turquoise'), { sectors: [7], color: null, bis: false });
});

const v = (videoId, title, publishedAt = '2026-12-01T00:00:00Z') => ({ videoId, title, publishedAt });

test('doublon : garde le plus récent', () => {
  const idx = buildIndex([
    v('old', 'Secteur 11 Vert', '2026-10-01T00:00:00Z'),
    v('new', 'Secteur 11 Vert', '2026-12-20T00:00:00Z'),
  ]);
  assert.equal(idx.bySector[11].length, 1);
  assert.equal(idx.bySector[11][0].videoId, 'new');
});

test('vidéos supprimées ou privées ignorées', () => {
  const idx = buildIndex([v('a', 'Deleted video'), v('b', 'Private video'), v('c', 'Vidéo supprimée'), v('d', 'Vidéo privée')]);
  assert.deepEqual(idx.unclassified, []);
});

test('titre hors modèle rangé dans non classées', () => {
  const idx = buildIndex([v('x', 'Bloc du jour')]);
  assert.deepEqual(idx.unclassified, [{ videoId: 'x', title: 'Bloc du jour' }]);
});

test('titres repris tels quels, dans l\'ordre de la playlist', () => {
  const idx = buildIndex([
    v('n', 'Secteur 7 Noir'), v('jb', 'Secteur 7 Jaune Bis'), v('b', 'Secteur 7 Bleu'), v('j', 'Secteur 7 Jaune'),
  ]);
  assert.deepEqual(idx.bySector[7].map(e => e.title),
    ['Secteur 7 Noir', 'Secteur 7 Jaune Bis', 'Secteur 7 Bleu', 'Secteur 7 Jaune']);
  assert.equal(idx.bySector[7][1].color, 'jaune');
});

test('bloc 5:6 présent dans les deux secteurs avec son titre', () => {
  const idx = buildIndex([v('r', 'Secteur 5:6 Rose')]);
  assert.equal(idx.bySector[5][0].title, 'Secteur 5:6 Rose');
  assert.equal(idx.bySector[6][0].title, 'Secteur 5:6 Rose');
});

test('doublon : garde la place de la première occurrence', () => {
  const idx = buildIndex([
    v('a', 'Secteur 8 Vert'), v('new', 'Secteur 8 Jaune', '2026-12-20T00:00:00Z'),
    v('c', 'Secteur 8 Noir'), v('old', 'Secteur 8 Jaune', '2026-10-01T00:00:00Z'),
  ]);
  assert.deepEqual(idx.bySector[8].map(e => e.videoId), ['a', 'new', 'c']);
});

test('tous les secteurs existent, même vides', () => {
  const idx = buildIndex([]);
  for (let n = 1; n <= 15; n++) assert.deepEqual(idx.bySector[n], []);
});

test('date de la vidéo jointe à chaque ligne', () => {
  const idx = buildIndex([v('a', 'Secteur 6 Violet', '2026-12-18T11:31:07Z')]);
  assert.equal(idx.bySector[6][0].publishedAt, '2026-12-18T11:31:07Z');
});

test('libellé avec date au format français (heure de Paris)', () => {
  assert.equal(lineLabel({ title: 'Secteur 6 Violet', publishedAt: '2026-12-18T11:31:07Z' }), 'Secteur 6 Violet - 18/12/2026');
  // 23h30 UTC le 31/12 = 0h30 le 01/01 à Paris
  assert.equal(lineLabel({ title: 'Secteur 1 Noir', publishedAt: '2026-12-31T23:30:00Z' }), 'Secteur 1 Noir - 01/01/2027');
  assert.equal(lineLabel({ title: 'Secteur 1 Noir', publishedAt: '' }), 'Secteur 1 Noir');
});
