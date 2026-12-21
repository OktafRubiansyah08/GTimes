import type {
  Article,
  ArticleCategory,
  GameRelease,
  Locale,
  NavTab,
  PlatformFilter,
} from '../types';

export interface CountdownInfo {
  label: string;
  daysRemaining: number;
  isReleased: boolean;
  isToday: boolean;
}

function toLocalOrUtcMidnightMs(dateInput: string | Date): number {
  if (dateInput instanceof Date) {
    return Date.UTC(
      dateInput.getFullYear(),
      dateInput.getMonth(),
      dateInput.getDate()
    );
  }
  const datePart = dateInput.slice(0, 10);
  const [year, month, day] = datePart.split('-').map(Number);
  return Date.UTC(year, (month || 1) - 1, day || 1);
}

/**
 * Dynamically calculate the editorial countdown badge for a game release
 * relative to the user's current local calendar day.
 */
export function getReleaseCountdown(
  releaseDateIso: string,
  referenceDate: Date = new Date(),
  locale: Locale = 'en'
): CountdownInfo {
  const targetMs = toLocalOrUtcMidnightMs(releaseDateIso);
  const nowMs = toLocalOrUtcMidnightMs(referenceDate);
  const diffDays = Math.round((targetMs - nowMs) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return {
      label: locale === 'id' ? 'RILIS HARI INI' : 'OUT TODAY',
      daysRemaining: 0,
      isReleased: true,
      isToday: true,
    };
  }
  if (diffDays < 0) {
    return {
      label: locale === 'id' ? 'SUDAH RILIS' : 'OUT NOW',
      daysRemaining: diffDays,
      isReleased: true,
      isToday: false,
    };
  }
  if (diffDays === 1) {
    return {
      label: locale === 'id' ? '1 HARI LAGI' : 'IN 1 DAY',
      daysRemaining: 1,
      isReleased: false,
      isToday: false,
    };
  }
  return {
    label: locale === 'id' ? `${diffDays} HARI LAGI` : `IN ${diffDays} DAYS`,
    daysRemaining: diffDays,
    isReleased: false,
    isToday: false,
  };
}

/**
 * Format an ISO date string into concise uppercase edition date style.
 */
export function formatShortDate(isoDate: string, locale: Locale = 'en'): string {
  const clean = isoDate.trim();
  const datePart = clean.slice(0, 10);
  const bcp = locale === 'id' ? 'id-ID' : 'en-US';
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    const [year, month, day] = datePart.split('-').map(Number);
    const dt = new Date(year, (month || 1) - 1, day || 1);
    return dt
      .toLocaleDateString(bcp, {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
      .toUpperCase();
  }
  const parsed = new Date(clean.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return clean.toUpperCase();
  return parsed
    .toLocaleDateString(bcp, {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();
}

/**
 * Format a publication timestamp into crisp relative age (e.g., "14m ago", "2h ago", "3d ago").
 */
export function formatRelativeTime(
  isoDate: string,
  locale: Locale = 'en',
  nowMs: number = Date.now()
): string {
  const clean = isoDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return formatShortDate(clean, locale);
  }
  const parsedMs = new Date(clean.replace(' ', 'T')).getTime();
  if (Number.isNaN(parsedMs)) return formatShortDate(clean, locale);

  const diffSec = Math.floor((nowMs - parsedMs) / 1000);
  if (diffSec < 0) return formatShortDate(clean, locale);

  if (diffSec < 60) {
    return locale === 'id' ? 'Baru saja' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return locale === 'id' ? `${diffMin}m lalu` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return locale === 'id' ? `${diffHr}j lalu` : `${diffHr}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) {
    return locale === 'id' ? `${diffDay} hr lalu` : `${diffDay}d ago`;
  }
  return formatShortDate(clean, locale);
}

/**
 * Format the top bar edition header date using the user's real local current date
 * and a deterministic daily issue number.
 */
export function getEditionHeader(
  referenceDate: Date = new Date(),
  locale: Locale = 'en'
): {
  dateLabel: string;
  issueLabel: string;
} {
  const bcp = locale === 'id' ? 'id-ID' : 'en-US';
  const dateLabel = referenceDate
    .toLocaleDateString(bcp, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();

  const anchorMs = Date.UTC(2025, 9, 29);
  const nowMs = toLocalOrUtcMidnightMs(referenceDate);
  const issueNum = Math.max(1, 1 + Math.floor((nowMs - anchorMs) / 86_400_000));

  return {
    dateLabel,
    issueLabel: locale === 'id' ? `EDISI NO. ${issueNum}` : `ISSUE NO. ${issueNum}`,
  };
}

/**
 * Filter articles by active navigation tab (All, Category, or Saved bookmarks).
 */
export function filterArticlesByTab(
  articles: Article[],
  activeTab: NavTab,
  savedIds: string[]
): Article[] {
  if (activeTab === 'All') return articles;
  if (activeTab === 'Saved') {
    const savedSet = new Set(savedIds);
    return articles.filter((a) => savedSet.has(a.id));
  }
  return articles.filter((a) => a.category === activeTab);
}

/**
 * Filter release radar entries by platform.
 */
export function filterReleasesByPlatform(
  releases: GameRelease[],
  platform: PlatformFilter
): GameRelease[] {
  if (platform === 'All') return releases;
  return releases.filter((game) => game.platforms.includes(platform));
}

/**
 * Instant multi-field article search across title, deck, kicker, game tag,
 * category, author, and source name.
 */
export function searchArticles(articles: Article[], query: string): Article[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return articles;

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return articles.filter((article) => {
    const haystack = [
      article.title,
      article.deck,
      article.kicker,
      article.category,
      article.gameTag ?? '',
      article.author ?? '',
      article.sourceName,
      article.lead,
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Deduplicate articles by canonicalized URL and normalized lowercase title.
 */
export function deduplicateArticles(articles: Article[]): Article[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const unique: Article[] = [];

  for (const article of articles) {
    const normUrl = article.sourceUrl
      .trim()
      .toLowerCase()
      .replace(/[?#].*$/, '')
      .replace(/\/+$/, '');
    const normTitle = article.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

    if (normUrl && seenUrls.has(normUrl)) continue;
    if (normTitle.length >= 16 && seenTitles.has(normTitle)) continue;

    if (normUrl) seenUrls.add(normUrl);
    if (normTitle.length >= 16) seenTitles.add(normTitle);
    unique.push(article);
  }

  return unique;
}

/**
 * Calculate clamped reading progress ratio (0..1) inside a scrollable container.
 */
export function calculateReadingProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScrollable = scrollHeight - clientHeight;
  if (maxScrollable <= 0) return 1;
  const ratio = scrollTop / maxScrollable;
  return Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
}

/**
 * Safely toggle a bookmark ID inside an ordered list of saved article IDs.
 */
export function toggleSavedId(savedIds: string[], articleId: string): string[] {
  if (savedIds.includes(articleId)) {
    return savedIds.filter((id) => id !== articleId);
  }
  return [articleId, ...savedIds];
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => {
      return NAMED_HTML_ENTITIES[name.toLowerCase()] ?? match;
    });
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  const withoutBlocks = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|br)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const stripped = withoutBlocks.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(stripped)
    .replace(/[ \t\r\f]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

export function splitIntoCleanParagraphs(html: string): string[] {
  const cleaned = stripHtmlToText(html);
  if (!cleaned) return [];
  return cleaned
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 25 && !/^read more/i.test(p) && !/^continue reading/i.test(p));
}

export function extractFirstImageUrl(html: string): string | undefined {
  if (!html) return undefined;
  const match = html.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (!match?.[1]) return undefined;
  const url = decodeHtmlEntities(match[1].trim());
  if (/pixel|tracker|1x1|spacer|feedburner/i.test(url)) return undefined;
  return url;
}

/**
 * Strict headline-first keyword classification so unrelated game stories
 * (e.g., "007 First Light" announcements or studio features) do NOT falsely
 * land in Hardware or Esports.
 */
export function classifyArticleCategory(
  sourceName: string,
  title: string,
  categories: string[] = []
): ArticleCategory {
  const titleLower = title.toLowerCase();
  const tagsLower = categories
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  const tagSet = new Set(tagsLower);
  const sourceLower = sourceName.toLowerCase();

  // 1. Explicit Review verdict/scored review in headline or exact tag
  if (
    /\b(review|reviews|verdict|ulasan|skor)\b/.test(titleLower) ||
    tagSet.has('review') ||
    tagSet.has('reviews') ||
    tagSet.has('ulasan')
  ) {
    return 'Reviews';
  }

  // 2. Strict Hardware matching ONLY on genuine silicon, peripherals, displays, handhelds, or benchmark headlines
  const hardwareHeadlineRegex =
    /\b(rtx\s?\d{4}|rx\s?\d{4}|geforce|radeon|nvidia\s+(gpu|rtx|dlss|driver)|ryzen\s+\d|intel\s+core|graphics\s+cards?|gpu\b|cpu\b|qd-?oled|oled\s+monitor|gaming\s+monitor|monitor\s+gaming|gaming\s+keyboards?|mechanical\s+keyboard|gaming\s+mouse|mouse\s+gaming|gaming\s+headsets?|controller\s+review|handheld\s+pc|steam\s+deck|rog\s+ally|legion\s+go|benchmark(s|ing)?|dlss\s*\d?|fsr\s*\d?|ssd\b|nvme\b|ddr5\b|motherboard|power\s+supply|laptop\s+gaming|pc\s+hardware)\b/;
  if (
    hardwareHeadlineRegex.test(titleLower) ||
    tagSet.has('hardware') ||
    tagSet.has('pc hardware') ||
    tagSet.has('graphics cards')
  ) {
    return 'Hardware';
  }

  // 3. Strict Esports matching ONLY on verified competitive circuits, majors, rosters, or tournament results
  const esportsHeadlineRegex =
    /\b(esports|e-sports|vct\s+(pacific|americas|emea|china|masters|champions)|valorant\s+champions|cs2\s+major|iem\s+(katowice|cologne|dallas|rio|sydney|chengdu)|hltv|lck\b|lec\b|lcs\b|mpl\s*id|m[567]\s+world|mobile\s+legends\s+mpl|dota\s*2\s+ti\b|the\s+international|esl\s+one|blast\s+premier|grand\s+finals?|playoffs?\s+bracket|roster\s+(move|lock|update|reveal)|pro\s+scene|turnamen\s+esports|jadwal\s+mpl)\b/;
  if (
    esportsHeadlineRegex.test(titleLower) ||
    tagSet.has('esports') ||
    tagSet.has('e-sports') ||
    /dot esports/.test(sourceLower)
  ) {
    return 'Esports';
  }

  // 4. Explicit Release / announcement / launch / delay / trailer coverage
  const releasesHeadlineRegex =
    /\b(release\s+date|launches\s+today|launching|launch\s+window|coming\s+to|announces?|announced|reveal(s|ed)?|first\s+trailer|official\s+trailer|playable\s+demo|demo\s+gratis|showcase|delay(s|ed)?|pre-?orders?|open\s+beta|closed\s+beta|early\s+access|tanggal\s+rilis|resmi\s+rilis|diumumkan|segera\s+hadir|meluncur)\b/;
  if (
    releasesHeadlineRegex.test(titleLower) ||
    tagSet.has('releases') ||
    tagSet.has('release date') ||
    tagSet.has('trailers')
  ) {
    return 'Releases';
  }

  return 'Analysis';
}

export function isCacheFresh(
  updatedAt: number,
  maxAgeMs: number = 15 * 60 * 1000,
  nowMs: number = Date.now()
): boolean {
  if (!Number.isFinite(updatedAt) || updatedAt <= 0) return false;
  return nowMs - updatedAt >= 0 && nowMs - updatedAt < maxAgeMs;
}
