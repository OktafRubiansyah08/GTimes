export type Locale = 'en' | 'id';

export type ArticleCategory =
  | 'Esports'
  | 'Releases'
  | 'Reviews'
  | 'Analysis'
  | 'Hardware';

export type NavTab = 'All' | ArticleCategory | 'Saved';

export type Platform = 'PC' | 'PS5' | 'Switch' | 'Mobile';
export type PlatformFilter = 'All' | Platform;

export type ThemeMode = 'dark' | 'paper';

export type FeedStatus = 'live' | 'cached' | 'fallback';

export type FeedOrigin = 'api' | 'rss' | 'fallback';

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
}

export interface ReviewCardData {
  score: number;
  maxScore: number;
  verdict: string;
  pros: string[];
  cons: string[];
  testedOn: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  deck: string;
  kicker: string;
  category: ArticleCategory;
  author?: string;
  authorRole?: string;
  publishedAt: string; // ISO date string or full ISO timestamp
  readTimeMin: number;
  imageUrl?: string;
  imageCaption?: string;
  plateCode?: string;
  plateLabel?: string;
  gameTag?: string;
  scoreBadge?: string;
  isFeatured?: boolean;
  isDispatch?: boolean;
  isLiveRss?: boolean;
  language?: Locale;
  pullQuote?: string;
  lead: string;
  sections: ArticleSection[];
  review?: ReviewCardData;
  sourceName: string;
  sourceUrl: string;
  sourceNote?: string;
}

export interface OfficialTracker {
  id: string;
  label: string;
  gameHint?: string;
  url: string;
}

export interface GameRelease {
  id: string;
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string; // ISO YYYY-MM-DD
  platforms: Platform[];
  genre: string;
  coverImage?: string;
  metacritic?: number;
  rating?: number;
  statusNote: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
}

export interface ArticlesLoadResult {
  articles: Article[];
  status: FeedStatus;
  origin: FeedOrigin;
  updatedAt: number;
  feedCount: number;
  locale: Locale;
}

export interface ReleasesLoadResult {
  releases: GameRelease[];
  status: 'rawg' | 'fallback';
  updatedAt: number;
}
