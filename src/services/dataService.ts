import {
  CURATED_RELEASE_FALLBACK,
  FALLBACK_ARTICLES,
} from '../data/editorialData';
import type {
  Article,
  ArticlesLoadResult,
  GameRelease,
  Locale,
  Platform,
  ReleasesLoadResult,
} from '../types';
import {
  classifyArticleCategory,
  decodeHtmlEntities,
  deduplicateArticles,
  extractFirstImageUrl,
  isCacheFresh,
  splitIntoCleanParagraphs,
  stripHtmlToText,
} from '../utils/editorialLogic';

const RAWG_API_KEY = import.meta.env.VITE_RAWG_API_KEY as string | undefined;
const CUSTOM_NEWS_RSS_URL = import.meta.env.VITE_NEWS_RSS_URL as string | undefined;

const RAWG_CACHE_KEY = 'gtimes_rawg_releases_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface RssSourceConfig {
  name: string;
  url: string;
  language: Locale;
}

const INTERNATIONAL_RSS_SOURCES: RssSourceConfig[] = [
  { name: 'PC Gamer', url: 'https://www.pcgamer.com/rss/', language: 'en' },
  { name: 'IGN', url: 'https://feeds.ign.com/ign/games-all', language: 'en' },
  { name: 'Eurogamer', url: 'https://www.eurogamer.net/feed', language: 'en' },
  { name: 'Polygon', url: 'https://www.polygon.com/rss/gaming/index.xml', language: 'en' },
  { name: 'Rock Paper Shotgun', url: 'https://www.rockpapershotgun.com/feed', language: 'en' },
];

const INDONESIAN_RSS_SOURCES: RssSourceConfig[] = [
  { name: 'JagatPlay', url: 'https://jagatplay.com/feed/', language: 'id' },
  { name: 'Gamebrott', url: 'https://gamebrott.com/feed/', language: 'id' },
  { name: 'Dunia Games', url: 'https://duniagames.co.id/feed', language: 'id' },
];

interface Rss2JsonItem {
  title?: string;
  pubDate?: string;
  link?: string;
  guid?: string;
  author?: string;
  thumbnail?: string;
  description?: string;
  content?: string;
  enclosure?: { link?: string; type?: string };
  categories?: string[];
}

interface Rss2JsonResponse {
  status?: string;
  feed?: { title?: string; link?: string };
  items?: Rss2JsonItem[];
}

interface RawgGame {
  id: number;
  name: string;
  released?: string;
  rating?: number;
  metacritic?: number | null;
  background_image?: string | null;
  platforms?: Array<{ platform: { name: string } }>;
  genres?: Array<{ name: string }>;
  slug: string;
}

function rssCacheKey(locale: Locale): string {
  return `gtimes_rss_articles_cache_${locale}_v4`;
}

function readCache<T>(key: string): { data: T; updatedAt: number } | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: T; updatedAt?: number };
    if (!parsed || !parsed.data || typeof parsed.updatedAt !== 'number') return null;
    if (!isCacheFresh(parsed.updatedAt, CACHE_TTL_MS)) return null;
    return { data: parsed.data, updatedAt: parsed.updatedAt };
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): number {
  const updatedAt = Date.now();
  try {
    window.localStorage.setItem(key, JSON.stringify({ data, updatedAt }));
  } catch {
    // Ignore storage quota or private mode failures
  }
  return updatedAt;
}

function mapRawgPlatforms(raw?: Array<{ platform: { name: string } }>): Platform[] {
  const result = new Set<Platform>();
  for (const item of raw ?? []) {
    const name = item.platform.name.toLowerCase();
    if (name.includes('pc') || name.includes('mac') || name.includes('linux')) result.add('PC');
    if (name.includes('playstation')) result.add('PS5');
    if (name.includes('switch') || name.includes('nintendo')) result.add('Switch');
    if (name.includes('ios') || name.includes('android')) result.add('Mobile');
  }
  return result.size > 0 ? Array.from(result) : ['PC'];
}

function estimateReadTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(12, Math.round(words / 180) || 3));
}

function normalizeRssDate(pubDate?: string): string {
  if (!pubDate) return new Date().toISOString();
  const parsed = new Date(pubDate.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) {
    return pubDate.slice(0, 10);
  }
  return parsed.toISOString();
}

function resolveRssThumbnail(item: Rss2JsonItem): string | undefined {
  const direct = item.thumbnail?.trim();
  if (direct && /^https?:\/\//i.test(direct) && !/pixel|feedburner/i.test(direct)) {
    return direct;
  }
  const enclosureUrl = item.enclosure?.link?.trim();
  if (
    enclosureUrl &&
    /^https?:\/\//i.test(enclosureUrl) &&
    (!item.enclosure?.type || item.enclosure.type.startsWith('image/'))
  ) {
    return enclosureUrl;
  }
  return (
    extractFirstImageUrl(item.content ?? '') ??
    extractFirstImageUrl(item.description ?? '')
  );
}

function mapRssItemToArticle(
  item: Rss2JsonItem,
  source: RssSourceConfig,
  index: number
): Article | null {
  const rawTitle = decodeHtmlEntities((item.title ?? '').trim());
  const sourceUrl = (item.link ?? '').trim();
  if (!rawTitle || !/^https?:\/\//i.test(sourceUrl)) return null;
  if (/\b(comic strip|peanuts|charlie brown|snoopy|wordle|connections hints|crossword|strands hint|horoscope|box office|tv recap|cashback|enhypen|shining day)\b/i.test(`${rawTitle} ${(item.categories ?? []).join(' ')}`)) {
    return null;
  }

  const descriptionParas = splitIntoCleanParagraphs(item.description ?? '');
  const contentParas = splitIntoCleanParagraphs(item.content ?? '');
  const allParas =
    contentParas.length >= descriptionParas.length ? contentParas : descriptionParas;

  const plainExcerpt = stripHtmlToText(item.description ?? item.content ?? '');
  const deck =
    allParas[0]?.slice(0, 220) ||
    plainExcerpt.slice(0, 220) ||
    `Read the full report directly at ${source.name}.`;

  const lead = allParas[0] || deck;
  const remaining = allParas.slice(1, 6);
  const categories = Array.isArray(item.categories) ? item.categories : [];
  const category = classifyArticleCategory(source.name, rawTitle, categories);
  const kicker = (categories[0] || category).slice(0, 26);

  const rawAuthor = decodeHtmlEntities((item.author ?? '').trim());
  const parenMatch = rawAuthor.match(/\(([^)]+)\)/);
  const extractedAuthor = parenMatch?.[1]?.trim() || rawAuthor;
  const cleanAuthor =
    extractedAuthor.length > 0 &&
    !extractedAuthor.includes('@') &&
    !/unknown|admin|staff/i.test(extractedAuthor)
      ? extractedAuthor
      : undefined;

  const imageUrl = resolveRssThumbnail(item);
  const slugBase = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

  return {
    id: `rss-${source.name.toLowerCase().replace(/\s+/g, '-')}-${item.guid || sourceUrl}`,
    slug: slugBase || `story-${index}`,
    title: rawTitle,
    deck: deck.length >= 220 ? `${deck.replace(/\s+\S*$/, '')}…` : deck,
    kicker,
    category,
    author: cleanAuthor,
    authorRole: source.name,
    publishedAt: normalizeRssDate(item.pubDate),
    readTimeMin: estimateReadTime(allParas.join(' ') || plainExcerpt),
    imageUrl,
    plateCode: `RSS-${String(index + 1).padStart(2, '0')}`,
    plateLabel: source.name.toUpperCase(),
    gameTag: categories[0],
    isLiveRss: true,
    language: source.language,
    lead,
    sections:
      remaining.length > 0
        ? [
            {
              heading:
                source.language === 'id'
                  ? 'Dari Laporan Asli'
                  : 'From the Original Report',
              paragraphs: remaining,
            },
          ]
        : [],
    sourceName: source.name,
    sourceUrl,
    sourceNote:
      source.language === 'id'
        ? `Laporan RSS langsung dari ${source.name}. Buka tautan artikel asli di bawah untuk berita lengkap dan dokumentasi visual.`
        : `Live dispatch syndicated via RSS from ${source.name}. Open the original article link below for complete reporting, media, and updates.`,
  };
}

function isValidArticleShape(value: unknown): value is Article {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Article>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.sourceUrl === 'string' &&
    typeof candidate.sourceName === 'string' &&
    typeof candidate.category === 'string'
  );
}

/**
 * Vercel serverless ready hook: tries `/api/news?lang={locale}` first.
 * When no backend route is deployed (e.g., static preview), returns null silently
 * so we fall back seamlessly to the RSS proxy without noisy console errors.
 */
async function tryFetchServerlessNews(locale: Locale): Promise<Article[] | null> {
  try {
    const response = await fetch(`/api/news?lang=${encodeURIComponent(locale)}`, {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;

    const payload = (await response.json()) as { articles?: unknown } | unknown[];
    const list = Array.isArray(payload)
      ? payload
      : payload && typeof payload === 'object' && Array.isArray(payload.articles)
      ? payload.articles
      : null;
    if (!list || list.length === 0) return null;

    const valid = list.filter(isValidArticleShape);
    if (valid.length === 0) return null;
    return deduplicateArticles(valid);
  } catch {
    return null;
  }
}

async function fetchSingleRssSource(
  source: RssSourceConfig
): Promise<Article[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    source.url
  )}`;
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(6500) });
  if (!response.ok) return [];
  const payload = (await response.json()) as Rss2JsonResponse;
  if (payload.status !== 'ok' || !Array.isArray(payload.items)) return [];

  return payload.items
    .slice(0, 20)
    .map((item, idx) => mapRssItemToArticle(item, source, idx))
    .filter((a): a is Article => a !== null);
}

function finalizeEditorialArticles(
  articles: Article[],
  locale: Locale
): Article[] {
  const sorted = [...articles].sort((a, b) => {
    if (locale === 'id') {
      const aId = a.language === 'id' ? 1 : 0;
      const bId = b.language === 'id' ? 1 : 0;
      if (aId !== bId) return bId - aId;
    }
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  return sorted.slice(0, 100).map((item, idx) => ({
    ...item,
    isFeatured: idx === 0,
    isDispatch: idx >= 1 && idx <= 4,
  }));
}

/**
 * Fetch real gaming & esports articles with a Vercel-ready waterfall:
 *   1. Try `/api/news?lang={locale}` (serverless auto-update endpoint)
 *   2. Fall back to live RSS-to-JSON feeds (per-locale priority + 15m cache)
 *   3. Fall back to curated real-publication reference index if offline
 */
export async function fetchEditorialArticles(
  locale: Locale = 'en',
  forceRefresh = false
): Promise<ArticlesLoadResult> {
  const cacheKey = rssCacheKey(locale);

  if (!forceRefresh) {
    const cached = readCache<Article[]>(cacheKey);
    if (cached && cached.data.length >= 4) {
      return {
        articles: cached.data,
        status: 'cached',
        origin: 'rss',
        updatedAt: cached.updatedAt,
        feedCount: cached.data.length,
        locale,
      };
    }
  }

  // 1. Try Vercel serverless `/api/news` first
  const apiArticles = await tryFetchServerlessNews(locale);
  if (apiArticles && apiArticles.length > 0) {
    const curated = finalizeEditorialArticles(apiArticles, locale);
    const updatedAt = writeCache(cacheKey, curated);
    return {
      articles: curated,
      status: 'live',
      origin: 'api',
      updatedAt,
      feedCount: curated.length,
      locale,
    };
  }

  // 2. Gracefully fall back to live RSS proxy
  const customSource: RssSourceConfig[] = CUSTOM_NEWS_RSS_URL
    ? [{ name: 'Custom RSS', url: CUSTOM_NEWS_RSS_URL, language: locale }]
    : [];

  const primarySources =
    locale === 'id'
      ? [...customSource, ...INDONESIAN_RSS_SOURCES, ...INTERNATIONAL_RSS_SOURCES.slice(0, 3)]
      : [...customSource, ...INTERNATIONAL_RSS_SOURCES];

  try {
    const settled = await Promise.allSettled(
      primarySources.map((source) => fetchSingleRssSource(source))
    );

    const collected: Article[] = [];
    for (const result of settled) {
      if (result.status !== 'fulfilled') continue;
      collected.push(...result.value);
    }

    const deduped = deduplicateArticles(collected);
    if (deduped.length > 0) {
      const curated = finalizeEditorialArticles(deduped, locale);
      const updatedAt = writeCache(cacheKey, curated);
      return {
        articles: curated,
        status: 'live',
        origin: 'rss',
        updatedAt,
        feedCount: curated.length,
        locale,
      };
    }
  } catch {
    // Fall through cleanly to curated fallback
  }

  // 3. Curated offline fallback index
  return {
    articles: FALLBACK_ARTICLES,
    status: 'fallback',
    origin: 'fallback',
    updatedAt: Date.now(),
    feedCount: FALLBACK_ARTICLES.length,
    locale,
  };
}

export async function fetchReleaseRadar(
  forceRefresh = false
): Promise<ReleasesLoadResult> {
  if (!RAWG_API_KEY) {
    return {
      releases: CURATED_RELEASE_FALLBACK,
      status: 'fallback',
      updatedAt: Date.now(),
    };
  }

  if (!forceRefresh) {
    const cached = readCache<GameRelease[]>(RAWG_CACHE_KEY);
    if (cached && cached.data.length > 0) {
      return {
        releases: cached.data,
        status: 'rawg',
        updatedAt: cached.updatedAt,
      };
    }
  }

  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      .toISOString()
      .slice(0, 10);
    const end = new Date(now.getFullYear(), now.getMonth() + 4, 28)
      .toISOString()
      .slice(0, 10);

    const endpoint = `https://api.rawg.io/api/games?key=${encodeURIComponent(
      RAWG_API_KEY
    )}&ordering=-added&page_size=10&dates=${start},${end}`;

    const response = await fetch(endpoint, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) {
      return {
        releases: CURATED_RELEASE_FALLBACK,
        status: 'fallback',
        updatedAt: Date.now(),
      };
    }

    const data = (await response.json()) as { results?: RawgGame[] };
    if (!data.results || data.results.length === 0) {
      return {
        releases: CURATED_RELEASE_FALLBACK,
        status: 'fallback',
        updatedAt: Date.now(),
      };
    }

    const mapped: GameRelease[] = data.results.map((g) => ({
      id: `rawg-${g.id}`,
      title: g.name,
      developer: 'RAWG Catalog',
      publisher: 'Verified Listing',
      releaseDate: g.released || end,
      platforms: mapRawgPlatforms(g.platforms),
      genre: g.genres?.[0]?.name || 'Action',
      coverImage:
        g.background_image && /^https?:\/\//i.test(g.background_image)
          ? g.background_image
          : undefined,
      metacritic: typeof g.metacritic === 'number' ? g.metacritic : undefined,
      rating: g.rating ? Number((g.rating * 2).toFixed(1)) : undefined,
      statusNote: 'Live RAWG API Listing',
      summary: 'Official release date, platforms, and cover metadata synced from RAWG.',
      sourceName: 'RAWG',
      sourceUrl: `https://rawg.io/games/${g.slug}`,
    }));

    const updatedAt = writeCache(RAWG_CACHE_KEY, mapped);
    return {
      releases: mapped,
      status: 'rawg',
      updatedAt,
    };
  } catch {
    return {
      releases: CURATED_RELEASE_FALLBACK,
      status: 'fallback',
      updatedAt: Date.now(),
    };
  }
}
