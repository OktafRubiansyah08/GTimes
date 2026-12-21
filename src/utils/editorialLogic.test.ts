import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingProgress,
  classifyArticleCategory,
  deduplicateArticles,
  extractFirstImageUrl,
  filterArticlesByTab,
  filterReleasesByPlatform,
  formatRelativeTime,
  formatShortDate,
  getEditionHeader,
  getReleaseCountdown,
  isCacheFresh,
  searchArticles,
  splitIntoCleanParagraphs,
  stripHtmlToText,
  toggleSavedId,
} from './editorialLogic';
import type { Article, GameRelease } from '../types';

const sampleArticles: Article[] = [
  {
    id: 'a1',
    slug: 'vct-pacific',
    title: 'VCT Pacific Grand Final Preview',
    deck: 'How disciplined eco rounds dismantled Seoul favorites.',
    kicker: 'VCT Pacific',
    category: 'Esports',
    author: 'Kenji Takahashi',
    publishedAt: '2026-12-20T12:00:00Z',
    readTimeMin: 6,
    gameTag: 'Valorant',
    lead: 'It came down to a single smoke.',
    sections: [],
    sourceName: 'VLR.gg',
    sourceUrl: 'https://www.vlr.gg/article-1',
  },
  {
    id: 'a2',
    slug: 'pro-controller',
    title: 'RTX 5080 OLED Monitor Review',
    deck: 'Measured luminance and latency testing.',
    kicker: 'Hardware Review',
    category: 'Reviews',
    author: 'Elena Vance',
    publishedAt: '2026-12-19T12:00:00Z',
    readTimeMin: 8,
    gameTag: 'Hardware',
    scoreBadge: '9.2 / 10',
    lead: 'Restraint is rare in pro peripherals.',
    sections: [],
    sourceName: 'Eurogamer',
    sourceUrl: 'https://www.eurogamer.net/article-2',
  },
];

const sampleReleases: GameRelease[] = [
  {
    id: 'r1',
    title: 'Monster Hunter Wilds',
    developer: 'Capcom',
    publisher: 'Capcom',
    releaseDate: '2027-01-01',
    platforms: ['PC', 'PS5'],
    genre: 'Action RPG',
    statusNote: 'Pre-order open',
    summary: 'Action RPG.',
    sourceName: 'IGN',
    sourceUrl: 'https://www.ign.com',
  },
  {
    id: 'r2',
    title: 'Balatro',
    developer: 'LocalThunk',
    publisher: 'Playstack',
    releaseDate: '2026-12-10',
    platforms: ['Switch', 'Mobile'],
    genre: 'Strategy',
    rating: 9.0,
    metacritic: 90,
    statusNote: 'Available',
    summary: 'Deckbuilder.',
    sourceName: 'Eurogamer',
    sourceUrl: 'https://www.eurogamer.net',
  },
];

test('getReleaseCountdown handles bilingual EN and ID labels', () => {
  const ref = new Date(2026, 11, 20, 12, 0, 0);
  assert.equal(getReleaseCountdown('2027-01-01', ref, 'en').label, 'IN 12 DAYS');
  assert.equal(getReleaseCountdown('2027-01-01', ref, 'id').label, '12 HARI LAGI');
  assert.equal(getReleaseCountdown('2026-12-20', ref, 'id').label, 'RILIS HARI INI');
  assert.equal(getReleaseCountdown('2026-12-10', ref, 'id').label, 'SUDAH RILIS');
});

test('formatRelativeTime produces crisp relative EN and ID timestamps', () => {
  const now = new Date('2026-12-20T14:00:00Z').getTime();
  assert.equal(formatRelativeTime('2026-12-20T13:46:00Z', 'en', now), '14m ago');
  assert.equal(formatRelativeTime('2026-12-20T12:00:00Z', 'en', now), '2h ago');
  assert.equal(formatRelativeTime('2026-12-20T12:00:00Z', 'id', now), '2j lalu');
  assert.equal(formatRelativeTime('2026-12-18T14:00:00Z', 'en', now), '2d ago');
});

test('getEditionHeader formats local date and localized issue label', () => {
  const ref = new Date(2026, 11, 20, 9, 0, 0);
  assert.match(getEditionHeader(ref, 'en').issueLabel, /^ISSUE NO\. \d+$/);
  assert.match(getEditionHeader(ref, 'id').issueLabel, /^EDISI NO\. \d+$/);
});

test('formatShortDate converts ISO string and timestamps cleanly', () => {
  assert.equal(formatShortDate('2026-12-20', 'en'), 'DEC 20, 2026');
  assert.equal(formatShortDate('2026-12-18 14:30:00', 'en'), 'DEC 18, 2026');
});

test('deduplicateArticles removes duplicate URLs and normalized titles', () => {
  const dupes: Article[] = [
    ...sampleArticles,
    { ...sampleArticles[0], id: 'a1-dup-url', title: 'Different Headline' },
    {
      ...sampleArticles[1],
      id: 'a2-dup-title',
      sourceUrl: 'https://other.com/mirror',
      title: 'RTX 5080 OLED Monitor Review!',
    },
  ];
  const unique = deduplicateArticles(dupes);
  assert.equal(unique.length, 2);
});

test('strict classifyArticleCategory avoids false Hardware/Esports tagging', () => {
  assert.equal(
    classifyArticleCategory('IGN', '007 First Light brings a younger Bond to consoles', ['News', 'PS5']),
    'Analysis'
  );
  assert.equal(
    classifyArticleCategory('PC Gamer', '007 First Light reveals official trailer and release date', ['News']),
    'Releases'
  );
  assert.equal(
    classifyArticleCategory('IGN', 'New cozy farming game launches today on Steam', ['PC', 'Indie']),
    'Releases'
  );
  assert.equal(
    classifyArticleCategory('PC Gamer', 'Why Hooded Horse thinks niche strategy games help everyone', ['Strategy']),
    'Analysis'
  );
  assert.equal(
    classifyArticleCategory('JagatPlay', 'MSI Umumkan 4 Monitor Gaming Dengan 5th-Gen QD-OLED RGB Stripe', ['News']),
    'Hardware'
  );
  assert.equal(
    classifyArticleCategory('Eurogamer', 'RTX 5080 GPU benchmark and DLSS testing', ['Hardware']),
    'Hardware'
  );
  assert.equal(
    classifyArticleCategory('HLTV', 'VCT Pacific Grand Final roster lock ahead of tournament', ['Valorant']),
    'Esports'
  );
  assert.equal(
    classifyArticleCategory('Polygon', 'Monster Hunter Wilds Review: A triumph', ['Games']),
    'Reviews'
  );
});

test('filterArticlesByTab, filterReleasesByPlatform, searchArticles, progress, and bookmarks', () => {
  assert.equal(filterArticlesByTab(sampleArticles, 'All', []).length, 2);
  assert.equal(filterArticlesByTab(sampleArticles, 'Esports', []).length, 1);
  assert.equal(filterArticlesByTab(sampleArticles, 'Saved', ['a2']).length, 1);
  assert.equal(filterReleasesByPlatform(sampleReleases, 'Mobile').length, 1);
  assert.equal(searchArticles(sampleArticles, 'eurogamer').length, 1);
  assert.equal(calculateReadingProgress(250, 1000, 500), 0.5);
  assert.deepEqual(toggleSavedId(['a1', 'a2'], 'a1'), ['a2']);
});

test('stripHtmlToText, splitIntoCleanParagraphs, extractFirstImageUrl, and isCacheFresh', () => {
  const html =
    '<p>First paragraph with &amp; <strong>bold</strong> text and more details here.</p><script>alert(1)</script><p>Read more</p>';
  assert.equal(stripHtmlToText(html).includes('<script>'), false);
  assert.equal(splitIntoCleanParagraphs(html).length, 1);
  assert.equal(
    extractFirstImageUrl('<img src="https://cdn.example.com/photo.jpg" />'),
    'https://cdn.example.com/photo.jpg'
  );
  assert.equal(extractFirstImageUrl('<img src="https://example.com/pixel.gif" />'), undefined);
  assert.equal(isCacheFresh(1000, 5000, 3000), true);
  assert.equal(isCacheFresh(1000, 5000, 9000), false);
});
