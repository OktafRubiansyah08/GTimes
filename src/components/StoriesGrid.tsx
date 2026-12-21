import { ArrowUpRight, Bookmark, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n';
import type { Article, Locale, NavTab } from '../types';
import { formatRelativeTime } from '../utils/editorialLogic';
import { EditorialImage } from './EditorialImage';

interface StoriesGridProps {
  articles: Article[];
  activeTab: NavTab;
  locale: Locale;
  savedIds: string[];
  onOpenArticle: (article: Article) => void;
  onToggleSave: (articleId: string) => void;
  onResetTab: () => void;
}

const INITIAL_VISIBLE = 14;
const LOAD_STEP = 12;

export function StoriesGrid({
  articles,
  activeTab,
  locale,
  savedIds,
  onOpenArticle,
  onToggleSave,
  onResetTab,
}: StoriesGridProps) {
  const t = TRANSLATIONS[locale];
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [activeTab, locale]);

  const isCategoryTab = activeTab !== 'All' && activeTab !== 'Saved';
  const showSparseEmptyBanner = isCategoryTab && articles.length === 1;
  const visibleArticles = articles.slice(0, visibleCount);
  const remainingCount = Math.max(0, articles.length - visibleArticles.length);

  const headingLabel =
    activeTab === 'All'
      ? t.latestNews
      : activeTab === 'Saved'
      ? t.savedReadingList
      : `${t.nav[activeTab]} ${t.archiveSuffix}`;

  const renderCard = (article: Article, isWideFeature: boolean) => {
    const isSaved = savedIds.includes(article.id);
    return (
      <article
        key={article.id}
        className={`group flex flex-col border-b border-[var(--rule)] pb-7 ${
          isWideFeature ? 'lg:col-span-3' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenArticle(article)}
          className="w-full text-left cursor-pointer"
          aria-label={`Read article: ${article.title}`}
        >
          <EditorialImage
            src={article.imageUrl}
            alt={article.title}
            aspectClass={isWideFeature ? 'aspect-[16/9] sm:aspect-[21/11]' : 'aspect-[16/9]'}
            plateCode={article.plateCode}
            plateLabel={article.plateLabel}
            category={t.nav[article.category]}
            scoreBadge={article.scoreBadge}
          />
        </button>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase min-w-0">
            <span className="text-[var(--accent)] font-medium truncate">
              {article.kicker}
            </span>
            {article.scoreBadge && (
              <span className="text-[var(--ink)] tabular-nums border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 leading-none shrink-0">
                {article.scoreBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(article.id)}
            className={`p-1 transition-colors cursor-pointer shrink-0 ${
              isSaved
                ? 'text-[var(--accent)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
            aria-label={
              isSaved
                ? `Remove bookmark for ${article.title}`
                : `Bookmark ${article.title}`
            }
            aria-pressed={isSaved}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenArticle(article)}
          className="mt-2 text-left cursor-pointer"
        >
          <h3
            className={`font-display font-medium tracking-[-0.015em] text-[var(--ink)] text-balance group-hover:text-[var(--accent)] transition-colors ${
              isWideFeature
                ? 'text-[26px] md:text-[30px] leading-[1.14]'
                : 'text-[22px] leading-[1.18]'
            }`}
          >
            {article.title}
          </h3>
        </button>

        <p
          className={`mt-2.5 text-[14px] leading-[1.58] text-[var(--ink-secondary)] flex-1 ${
            isWideFeature ? 'line-clamp-3 md:text-[15px]' : 'line-clamp-3'
          }`}
        >
          {article.deck}
        </p>

        <div className="mt-5 pt-3 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.05em] uppercase text-[var(--muted)]">
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-0.5 text-[var(--ink-secondary)] hover:text-[var(--accent)] underline-offset-4 hover:underline transition-colors"
          >
            <span>
              {t.sourcePrefix}: {article.sourceName}
            </span>
            <ArrowUpRight className="h-2.5 w-2.5 shrink-0" strokeWidth={1.75} />
          </a>
          <span className="tabular-nums">
            {formatRelativeTime(article.publishedAt, locale)}
          </span>
        </div>
      </article>
    );
  };

  const featuredPair =
    activeTab === 'All' && visibleArticles.length >= 2
      ? visibleArticles.slice(0, 2)
      : [];
  const restArticles =
    featuredPair.length > 0 ? visibleArticles.slice(2) : visibleArticles;

  return (
    <section
      aria-label={headingLabel}
      className="mx-auto max-w-[1360px] px-4 md:px-8 py-14 md:py-16"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--rule-strong)] pb-3.5 mb-10">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent)] mb-1">
            {activeTab === 'Saved' ? t.localReadingList : t.editorialDesk}
          </p>
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            {headingLabel}
          </h2>
        </div>
        <span className="font-mono text-[11px] tracking-[0.06em] uppercase text-[var(--muted)] tabular-nums shrink-0">
          {t.storiesCount(articles.length)}
        </span>
      </div>

      {articles.length === 0 ? (
        <div
          data-testid="category-empty-state"
          className="border border-[var(--rule)] bg-[var(--surface)] px-6 py-16 md:py-20 text-center"
        >
          <div className="mx-auto w-8 h-[1px] bg-[var(--accent)] mb-5" />
          <p className="font-display text-2xl sm:text-[28px] font-medium text-[var(--ink)] text-balance">
            {activeTab === 'Saved'
              ? t.emptySavedTitle
              : t.emptyCategoryTitle(t.nav[activeTab])}
          </p>
          <p className="mt-3 mx-auto max-w-[48ch] text-[14px] leading-[1.6] text-[var(--muted)]">
            {activeTab === 'Saved' ? t.emptySavedBody : t.emptyCategoryBody}
          </p>
          <button
            type="button"
            onClick={onResetTab}
            className="mt-7 border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-white transition-colors cursor-pointer"
          >
            {t.returnAllStories}
          </button>
        </div>
      ) : (
        <>
          {featuredPair.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-6 gap-x-8 gap-y-12 mb-12">
              {featuredPair.map((article) => renderCard(article, true))}
            </div>
          )}

          {restArticles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {restArticles.map((article) => renderCard(article, false))}
            </div>
          )}

          {remainingCount > 0 && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
                className="inline-flex items-center gap-2 border border-[var(--rule-strong)] bg-[var(--surface)] px-7 py-3 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <span>
                  {locale === 'id'
                    ? `Muat Lebih Banyak (+${Math.min(LOAD_STEP, remainingCount)} · sisa ${remainingCount})`
                    : `Load More Stories (+${Math.min(LOAD_STEP, remainingCount)} · ${remainingCount} left)`}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {showSparseEmptyBanner && (
            <div
              data-testid="sparse-category-note"
              className="mt-10 border border-[var(--rule)] bg-[var(--surface)] px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <p className="text-[13px] leading-[1.55] text-[var(--muted)] max-w-[56ch]">
                {t.sparseCategoryNote(t.nav[activeTab])}
              </p>
              <button
                type="button"
                onClick={onResetTab}
                className="border border-[var(--rule-strong)] px-4 py-2 font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.returnAllStories}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
