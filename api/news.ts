type Locale = 'en' | 'id';
type ArticleCategory = 'Esports' | 'Releases' | 'Reviews' | 'Analysis' | 'Hardware';

interface FeedSource {
  name: string;
  url: string;
  language: Locale;
}

interface ArticlePayload {
  id: string;
  slug: string;
  title: string;
  deck: string;
  kicker: string;
  category: ArticleCategory;
  author?: string;
  authorRole?: string;
  publishedAt: string;
  readTimeMin: number;
  imageUrl?: string;
  plateCode: string;
  plateLabel: string;
  gameTag?: string;
  isLiveRss: true;
  language: Locale;
  lead: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  sourceName: string;
  sourceUrl: string;
  sourceNote: string;
}

const INTERNATIONAL_FEEDS: FeedSource[] = [
  { name: 'PC Gamer', url: 'https://www.pcgamer.com/rss/', language: 'en' },
  { name: 'IGN', url: 'https://feeds.ign.com/ign/games-all', language: 'en' },
  { name: 'Eurogamer', url: 'https://www.eurogamer.net/feed', language: 'en' },
  { name: 'Polygon', url: 'https://www.polygon.com/rss/gaming/index.xml', language: 'en' },
  { name: 'Rock Paper Shotgun', url: 'https://www.rockpapershotgun.com/feed', language: 'en' },
  { name: 'Dot Esports', url: 'https://dotesports.com/feed', language: 'en' },
  { name: 'GamesRadar', url: 'https://www.gamesradar.com/rss/', language: 'en' },
  { name: 'VGC', url: 'https://www.videogameschronicle.com/feed/', language: 'en' },
  { name: 'Nintendo Life', url: 'https://www.nintendolife.com/feeds/latest', language: 'en' },
  { name: 'Kotaku', url: 'https://kotaku.com/rss', language: 'en' },
];

const INDONESIAN_FEEDS: FeedSource[] = [
  { name: 'JagatPlay', url: 'https://jagatplay.com/feed/', language: 'id' },
  { name: 'Gamebrott', url: 'https://gamebrott.com/feed/', language: 'id' },
  { name: 'Dunia Games', url: 'https://duniagames.co.id/feed', language: 'id' },
];

const NAMED_ENTITIES: Record<string, string> = {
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

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => {
      return NAMED_ENTITIES[name.toLowerCase()] ?? match;
    });
}

function stripHtml(html: string): string {
  if (!html) return '';
  return decodeEntities(
    html
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
      .replace(/<\/(p|div|li|h[1-6]|br)>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t\r\f]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

function splitParagraphs(html: string): string[] {
  return stripHtml(html)
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 25 && !/^read more/i.test(p) && !/^continue reading/i.test(p));
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match?.[1] ? match[1].trim() : '';
}

function extractAllTags(block: string, tagName: string): string[] {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(block)) !== null) {
    const val = decodeEntities(m[1]).replace(/<[^>]+>/g, '').trim();
    if (val) out.push(val);
  }
  return out;
}

function extractImageUrl(block: string): string | undefined {
  const decoded = decodeEntities(block);
  const srcsetMatch = decoded.match(/srcset=["'](https?:\/\/[^\s"',]+)/i)?.[1];
  const candidates: Array<string | undefined> = [
    block.match(/<media:content[^>]+url=["'](https?:\/\/[^"']+)["']/i)?.[1],
    block.match(/<media:thumbnail[^>]+url=["'](https?:\/\/[^"']+)["']/i)?.[1],
    block.match(/<enclosure[^>]+type=["']image\/[^"']*["'][^>]+url=["'](https?:\/\/[^"']+)["']/i)?.[1],
    block.match(/<enclosure[^>]+url=["'](https?:\/\/[^"']+)["'][^>]+type=["']image\/[^"']*["']/i)?.[1],
    decoded.match(/<img[^>]+data-src=["'](https?:\/\/[^"']+)["']/i)?.[1],
    decoded.match(/<img[^>]+data-lazy-src=["'](https?:\/\/[^"']+)["']/i)?.[1],
    decoded.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i)?.[1],
    srcsetMatch,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const url = decodeEntities(raw.trim());
    if (/pixel|tracker|1x1|spacer|feedburner|avatar|emoji/i.test(url)) continue;
    return url;
  }
  return undefined;
}

function extractAtomLink(block: string): string {
  const hrefMatch =
    block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["'](https?:\/\/[^"']+)["']/i) ??
    block.match(/<link[^>]+href=["'](https?:\/\/[^"']+)["']/i);
  if (hrefMatch?.[1]) return decodeEntities(hrefMatch[1].trim());
  return decodeEntities(extractTag(block, 'link')).trim();
}

function isNonGamingNoise(title: string, tags: string[]): boolean {
  const lower = `${title} ${tags.join(' ')}`.toLowerCase();
  const noiseRegex =
    /\b(comic strip|peanuts|charlie brown|snoopy|wordle|connections hints|crossword|strands hint|horoscope|box office|tv recap|cashback|enhypen|shining day)\b/;
  return noiseRegex.test(lower);
}

function classifyCategory(sourceName: string, title: string, tags: string[]): ArticleCategory {
  const t = title.toLowerCase();
  const tagSet = new Set(tags.map((c) => c.trim().toLowerCase()));
  const s = sourceName.toLowerCase();

  if (
    /\b(review|reviews|verdict|ulasan|skor)\b/.test(t) ||
    tagSet.has('review') ||
    tagSet.has('reviews') ||
    tagSet.has('ulasan')
  ) {
    return 'Reviews';
  }
  if (
    /\b(rtx\s?\d{4}|rx\s?\d{4}|geforce|radeon|nvidia\s+(gpu|rtx|dlss|driver)|ryzen\s+\d|intel\s+core|graphics\s+cards?|gpu\b|cpu\b|qd-?oled|oled\s+monitor|gaming\s+monitor|monitor\s+gaming|gaming\s+keyboards?|mechanical\s+keyboard|gaming\s+mouse|mouse\s+gaming|gaming\s+headsets?|controller\s+review|handheld\s+pc|steam\s+deck|rog\s+ally|legion\s+go|benchmark(s|ing)?|dlss\s*\d?|fsr\s*\d?|ssd\b|nvme\b|ddr5\b|motherboard|power\s+supply|laptop\s+gaming|pc\s+hardware)\b/.test(
      t
    ) ||
    tagSet.has('hardware') ||
    tagSet.has('pc hardware') ||
    tagSet.has('graphics cards')
  ) {
    return 'Hardware';
  }
  if (
    /\b(esports|e-sports|vct\s+(pacific|americas|emea|china|masters|champions)|valorant\s+champions|cs2\s+major|iem\s+(katowice|cologne|dallas|rio|sydney|chengdu)|hltv|lck\b|lec\b|lcs\b|mpl\s*id|m[567]\s+world|mobile\s+legends\s+mpl|dota\s*2\s+ti\b|the\s+international|esl\s+one|blast\s+premier|grand\s+finals?|playoffs?\s+bracket|roster\s+(move|lock|update|reveal)|pro\s+scene|turnamen\s+esports|jadwal\s+mpl)\b/.test(
      t
    ) ||
    tagSet.has('esports') ||
    tagSet.has('e-sports') ||
    s.includes('dot esports')
  ) {
    return 'Esports';
  }
  if (
    /\b(release\s+date|launches\s+today|launching|launch\s+window|coming\s+to|announces?|announced|reveal(s|ed)?|first\s+trailer|official\s+trailer|playable\s+demo|demo\s+gratis|showcase|delay(s|ed)?|pre-?orders?|open\s+beta|closed\s+beta|early\s+access|tanggal\s+rilis|resmi\s+rilis|diumumkan|segera\s+hadir|meluncur)\b/.test(
      t
    ) ||
    tagSet.has('releases') ||
    tagSet.has('release date') ||
    tagSet.has('trailers')
  ) {
    return 'Releases';
  }
  return 'Analysis';
}

function normalizeDate(raw: string): string {
  if (!raw) return new Date().toISOString();
  const dt = new Date(raw.trim());
  if (Number.isNaN(dt.getTime())) return new Date().toISOString();
  return dt.toISOString();
}

function estimateReadTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(12, Math.round(words / 180) || 3));
}

function parseFeedXml(xml: string, source: FeedSource): ArticlePayload[] {
  const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml);
  const blockRegex = isAtom ? /<entry[\s\S]*?<\/entry>/gi : /<item[\s\S]*?<\/item>/gi;
  const blocks = xml.match(blockRegex) ?? [];

  const articles: ArticlePayload[] = [];
  for (let i = 0; i < Math.min(blocks.length, 20); i++) {
    const block = blocks[i];
    const title = stripHtml(extractTag(block, 'title'));
    const sourceUrl = isAtom
      ? extractAtomLink(block)
      : decodeEntities(extractTag(block, 'link')).trim();

    if (!title || !/^https?:\/\//i.test(sourceUrl)) continue;

    const tags = extractAllTags(block, 'category').slice(0, 4);
    if (isNonGamingNoise(title, tags)) continue;

    const rawDesc = extractTag(block, 'description') || extractTag(block, 'summary');
    const rawContent = extractTag(block, 'content:encoded') || extractTag(block, 'content');
    const descParas = splitParagraphs(rawDesc);
    const contentParas = splitParagraphs(rawContent);
    const allParas = contentParas.length >= descParas.length ? contentParas : descParas;

    const deckRaw =
      allParas[0] ||
      stripHtml(rawDesc || rawContent) ||
      `Read the full report directly at ${source.name}.`;
    const deck = deckRaw.length > 220 ? `${deckRaw.slice(0, 220).replace(/\s+\S*$/, '')}…` : deckRaw;

    const lead = allParas[0] || deck;
    const remaining = allParas.slice(1, 5);
    const rawDate =
      extractTag(block, 'pubDate') ||
      extractTag(block, 'published') ||
      extractTag(block, 'updated');
    const rawAuthor = stripHtml(extractTag(block, 'dc:creator') || extractTag(block, 'author'));
    const cleanAuthor =
      rawAuthor && !rawAuthor.includes('@') && !/unknown|admin|staff/i.test(rawAuthor)
        ? rawAuthor.slice(0, 48)
        : undefined;

    const category = classifyCategory(source.name, title, tags);
    const guid = stripHtml(extractTag(block, 'guid') || extractTag(block, 'id')) || sourceUrl;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);

    articles.push({
      id: `api-${source.name.toLowerCase().replace(/\s+/g, '-')}-${guid}`,
      slug: slug || `story-${i}`,
      title,
      deck,
      kicker: (tags[0] || category).slice(0, 26),
      category,
      author: cleanAuthor,
      authorRole: source.name,
      publishedAt: normalizeDate(rawDate),
      readTimeMin: estimateReadTime(allParas.join(' ') || deck),
      imageUrl: extractImageUrl(block),
      plateCode: `RSS-${String(i + 1).padStart(2, '0')}`,
      plateLabel: source.name.toUpperCase(),
      gameTag: tags[0],
      isLiveRss: true,
      language: source.language,
      lead,
      sections:
        remaining.length > 0
          ? [
              {
                heading: source.language === 'id' ? 'Dari Laporan Asli' : 'From the Original Report',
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
    });
  }
  return articles;
}

function deduplicate(items: ArticlePayload[]): ArticlePayload[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const unique: ArticlePayload[] = [];

  for (const item of items) {
    const normUrl = item.sourceUrl.trim().toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
    const normTitle = item.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (normUrl && seenUrls.has(normUrl)) continue;
    if (normTitle.length >= 16 && seenTitles.has(normTitle)) continue;
    if (normUrl) seenUrls.add(normUrl);
    if (normTitle.length >= 16) seenTitles.add(normTitle);
    unique.push(item);
  }
  return unique;
}

async function fetchFeed(source: FeedSource): Promise<ArticlePayload[]> {
  const res = await fetch(source.url, {
    signal: AbortSignal.timeout(5500),
    headers: {
      'User-Agent': 'GTimes-Editorial-Reader/2.0 (+https://vercel.app)',
      Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
    },
  });
  if (!res.ok) return [];
  const xml = await res.text();
  return parseFeedXml(xml, source);
}

interface VercelRequestLike {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponseLike {
  setHeader(name: string, value: string): void;
  status(code: number): { json(body: unknown): void };
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  const rawLang = Array.isArray(req.query?.lang) ? req.query.lang[0] : req.query?.lang;
  const lang: Locale = rawLang === 'id' ? 'id' : 'en';

  const sources =
    lang === 'id'
      ? [...INDONESIAN_FEEDS, ...INTERNATIONAL_FEEDS.slice(0, 6)]
      : INTERNATIONAL_FEEDS;

  const settled = await Promise.allSettled(sources.map((s) => fetchFeed(s)));
  const collected: ArticlePayload[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') collected.push(...r.value);
  }

  const deduped = deduplicate(collected).sort((a, b) => {
    if (lang === 'id') {
      const aId = a.language === 'id' ? 1 : 0;
      const bId = b.language === 'id' ? 1 : 0;
      if (aId !== bId) return bId - aId;
    }
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  // Prioritize articles with valid thumbnails so the broadsheet grid looks crisp
  const withImages = deduped.filter((a) => Boolean(a.imageUrl));
  const finalArticles = (withImages.length >= 18 ? withImages : deduped).slice(0, 100);

  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  return res.status(200).json({
    articles: finalArticles,
    origin: 'api',
    lang,
    updatedAt: Date.now(),
    count: finalArticles.length,
  });
}
