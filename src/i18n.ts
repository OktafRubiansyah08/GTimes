import type { Locale, NavTab } from './types';

export interface Translations {
  subtitle: string;
  liveTrackersLabel: string;
  saved: string;
  searchPlaceholder: string;
  searchLabel: string;
  escLabel: string;
  refresh: string;
  refreshFeed: string;
  syncing: string;
  liveApiFeed: string;
  liveRssFeed: string;
  cachedRssFeed: string;
  fallbackData: string;
  curatedFallback: string;
  rawgLiveApi: string;
  analysisDispatches: string;
  itemsCount: (n: number) => string;
  latestNews: string;
  editorialDesk: string;
  localReadingList: string;
  savedReadingList: string;
  storiesCount: (n: number) => string;
  sparseCategoryNote: (cat: string) => string;
  archiveSuffix: string;
  emptySavedTitle: string;
  emptySavedBody: string;
  emptyCategoryTitle: (cat: string) => string;
  emptyCategoryBody: string;
  returnAllStories: string;
  releaseRadar: string;
  calendarIndex: string;
  colTitleStudio: string;
  colGenre: string;
  colPlatforms: string;
  colReleaseDate: string;
  colStatus: string;
  colMetacritic: string;
  noReleasesFor: (platform: string) => string;
  searchAllRecent: string;
  searchMatching: string;
  searchNoResults: (q: string) => string;
  searchTryHint: string;
  save: string;
  savedBtn: string;
  minRead: string;
  sourcePrefix: string;
  liveRssDispatch: string;
  curatedFallbackRef: string;
  readFullStoryAt: (source: string) => string;
  returnFrontPage: string;
  reviewVerdict: string;
  testedOn: string;
  pros: string;
  cons: string;
  fromOriginalReport: string;
  footerBlurb: string;
  footerSections: string;
  footerTrackers: string;
  footerUtility: string;
  footerSearch: string;
  footerSaved: string;
  footerRadar: string;
  footerCopyright: (year: number) => string;
  footerNewsLabel: string;
  footerRadarLabel: string;
  outToday: string;
  outNow: string;
  inOneDay: string;
  inDays: (d: number) => string;
  nav: Record<NavTab, string>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    subtitle: 'Esports · Releases · Reviews',
    liveTrackersLabel: 'LIVE TRACKERS',
    saved: 'Saved',
    searchPlaceholder: 'Search headlines, games, categories, or sources…',
    searchLabel: 'Search GTimes archive',
    escLabel: 'Esc',
    refresh: 'Refresh',
    refreshFeed: 'Refresh Feed',
    syncing: 'Syncing',
    liveApiFeed: 'LIVE API FEED',
    liveRssFeed: 'LIVE RSS FEED',
    cachedRssFeed: 'LIVE RSS FEED · CACHED',
    fallbackData: 'FALLBACK DATA',
    curatedFallback: 'CURATED FALLBACK',
    rawgLiveApi: 'RAWG LIVE API',
    analysisDispatches: 'Analysis & Dispatches',
    itemsCount: (n) => `${n} ${n === 1 ? 'ITEM' : 'ITEMS'}`,
    latestNews: 'Latest Stories',
    editorialDesk: 'Editorial Desk',
    localReadingList: 'Local Reading List',
    savedReadingList: 'Saved Reading List',
    storiesCount: (n) => `${n} ${n === 1 ? 'STORY' : 'STORIES'}`,
    sparseCategoryNote: (cat) =>
      `Limited verified ${cat} dispatches in the latest feed window. Browse All Stories for full coverage or check the official trackers above.`,
    archiveSuffix: 'Archive',
    emptySavedTitle: 'Your reading list is currently empty.',
    emptySavedBody:
      'Use the bookmark control on any story or dispatch to keep it saved here across visits.',
    emptyCategoryTitle: (cat) => `No verified ${cat} dispatches in this feed window.`,
    emptyCategoryBody:
      'We never pad category tabs with unrelated stories. Return to All Stories for the latest reporting, or visit the official trackers above.',
    returnAllStories: 'Return to All Stories',
    releaseRadar: 'Release Radar',
    calendarIndex: 'Calendar & Index',
    colTitleStudio: 'Title & Studio',
    colGenre: 'Genre',
    colPlatforms: 'Platforms',
    colReleaseDate: 'Release Date',
    colStatus: 'Status',
    colMetacritic: 'Metacritic',
    noReleasesFor: (p) => `No releases indexed for ${p} in this window.`,
    searchAllRecent: 'All Recent Dispatches',
    searchMatching: 'Matching Results',
    searchNoResults: (q) => `No dispatches matched “${q}”.`,
    searchTryHint: 'Try searching for review, Steam, GPU, PC Gamer, or Eurogamer.',
    save: 'Save',
    savedBtn: 'Saved',
    minRead: 'MIN READ',
    sourcePrefix: 'SOURCE',
    liveRssDispatch: 'Live RSS Dispatch',
    curatedFallbackRef: 'Curated Fallback Reference',
    readFullStoryAt: (source) => `Read Full Story at ${source}`,
    returnFrontPage: 'Return to Front Page',
    reviewVerdict: 'Review Verdict',
    testedOn: 'Tested on',
    pros: 'Pros',
    cons: 'Cons',
    fromOriginalReport: 'From the Original Report',
    footerBlurb:
      'Independent broadsheet aggregator pulling live gaming and esports RSS feeds (with optional /api/news serverless endpoint and RAWG Release Radar sync). Every dispatch links directly to its original publication.',
    footerSections: 'Sections',
    footerTrackers: 'Official Trackers',
    footerUtility: 'Edition',
    footerSearch: 'Search Archive (⌘K)',
    footerSaved: 'Saved Reading List',
    footerRadar: 'Release Radar',
    footerCopyright: (year) => `© ${year} GTimes Editorial Edition`,
    footerNewsLabel: 'NEWS',
    footerRadarLabel: 'RADAR',
    outToday: 'OUT TODAY',
    outNow: 'OUT NOW',
    inOneDay: 'IN 1 DAY',
    inDays: (d) => `IN ${d} DAYS`,
    nav: {
      All: 'All',
      Esports: 'Esports',
      Releases: 'Releases',
      Reviews: 'Reviews',
      Analysis: 'Analysis',
      Hardware: 'Hardware',
      Saved: 'Saved',
    },
  },
  id: {
    subtitle: 'Esports · Rilis · Ulasan',
    liveTrackersLabel: 'PELACAK RESMI',
    saved: 'Simpan',
    searchPlaceholder: 'Cari berita, game, kategori, atau sumber…',
    searchLabel: 'Cari arsip GTimes',
    escLabel: 'Esc',
    refresh: 'Segarkan',
    refreshFeed: 'Segarkan Feed',
    syncing: 'Sinkronisasi',
    liveApiFeed: 'FEED API LANGSUNG',
    liveRssFeed: 'FEED RSS LANGSUNG',
    cachedRssFeed: 'FEED RSS · CACHE',
    fallbackData: 'DATA CADANGAN',
    curatedFallback: 'CADANGAN KURASI',
    rawgLiveApi: 'API RAWG LANGSUNG',
    analysisDispatches: 'Analisis & Laporan',
    itemsCount: (n) => `${n} ITEM`,
    latestNews: 'Berita Terbaru',
    editorialDesk: 'Meja Editorial',
    localReadingList: 'Daftar Bacaan Lokal',
    savedReadingList: 'Artikel Tersimpan',
    storiesCount: (n) => `${n} ARTIKEL`,
    sparseCategoryNote: (cat) =>
      `Laporan ${cat} terverifikasi masih terbatas pada feed terbaru. Buka Semua Berita untuk liputan lengkap atau pantau pelacak resmi di atas.`,
    archiveSuffix: 'Arsip',
    emptySavedTitle: 'Daftar bacaan Anda masih kosong.',
    emptySavedBody:
      'Gunakan tombol simpan pada artikel mana pun agar tersimpan di perangkat ini.',
    emptyCategoryTitle: (cat) => `Belum ada laporan ${cat} terverifikasi pada feed ini.`,
    emptyCategoryBody:
      'Kami tidak mencampur berita dari kategori lain. Kembali ke Semua Berita untuk membaca laporan terbaru atau kunjungi pelacak resmi di atas.',
    returnAllStories: 'Kembali ke Semua Berita',
    releaseRadar: 'Radar Rilis',
    calendarIndex: 'Kalender & Indeks',
    colTitleStudio: 'Judul & Studio',
    colGenre: 'Genre',
    colPlatforms: 'Platform',
    colReleaseDate: 'Tanggal Rilis',
    colStatus: 'Status',
    colMetacritic: 'Metacritic',
    noReleasesFor: (p) => `Belum ada jadwal rilis untuk ${p} pada periode ini.`,
    searchAllRecent: 'Semua Laporan Terbaru',
    searchMatching: 'Hasil Pencarian',
    searchNoResults: (q) => `Tidak ditemukan berita untuk “${q}”.`,
    searchTryHint: 'Coba cari review, Steam, GPU, JagatPlay, atau Gamebrott.',
    save: 'Simpan',
    savedBtn: 'Tersimpan',
    minRead: 'MNT BACA',
    sourcePrefix: 'SUMBER',
    liveRssDispatch: 'Laporan RSS Langsung',
    curatedFallbackRef: 'Referensi Cadangan Kurasi',
    readFullStoryAt: (source) => `Baca Selengkapnya di ${source}`,
    returnFrontPage: 'Kembali ke Halaman Utama',
    reviewVerdict: 'Kesimpulan Ulasan',
    testedOn: 'Diuji pada',
    pros: 'Kelebihan',
    cons: 'Kekurangan',
    fromOriginalReport: 'Dari Laporan Asli',
    footerBlurb:
      'Agregator berita editorial independen yang mengambil feed RSS game dan esports langsung (siap terhubung ke endpoint /api/news dan RAWG API). Setiap berita menautkan langsung ke publikasi aslinya.',
    footerSections: 'Rubrik',
    footerTrackers: 'Pelacak Resmi',
    footerUtility: 'Edisi',
    footerSearch: 'Cari Arsip (⌘K)',
    footerSaved: 'Daftar Tersimpan',
    footerRadar: 'Radar Rilis',
    footerCopyright: (year) => `© ${year} Edisi Editorial GTimes`,
    footerNewsLabel: 'BERITA',
    footerRadarLabel: 'RADAR',
    outToday: 'RILIS HARI INI',
    outNow: 'SUDAH RILIS',
    inOneDay: '1 HARI LAGI',
    inDays: (d) => `${d} HARI LAGI`,
    nav: {
      All: 'Semua',
      Esports: 'Esports',
      Releases: 'Rilis',
      Reviews: 'Ulasan',
      Analysis: 'Analisis',
      Hardware: 'Perangkat',
      Saved: 'Simpan',
    },
  },
};
