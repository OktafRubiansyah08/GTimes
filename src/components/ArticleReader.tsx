import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Minus, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { Article, Locale } from '../types';
import {
  calculateReadingProgress,
  formatRelativeTime,
} from '../utils/editorialLogic';
import { EditorialImage } from './EditorialImage';

interface ArticleReaderProps {
  article: Article | null;
  locale: Locale;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (articleId: string) => void;
}

export function ArticleReader({
  article,
  locale,
  isSaved,
  onClose,
  onToggleSave,
}: ArticleReaderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    if (!article) return;

    setProgress(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [article, onClose]);

  if (!article) return null;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setProgress(
      calculateReadingProgress(el.scrollTop, el.scrollHeight, el.clientHeight)
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-article-title"
    >
      {/* Top reader toolbar with pinned vermilion reading progress bar */}
      <div className="relative shrink-0 border-b border-[var(--rule)] bg-[var(--bg)]">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-3 min-w-0 font-mono text-[11px] tracking-[0.06em] uppercase text-[var(--muted)]">
            <span className="text-[var(--ink)] font-semibold font-display text-[17px] tracking-[-0.02em] normal-case shrink-0">
              GTimes
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline truncate text-[var(--accent)]">
              {t.nav[article.category]} / {article.sourceName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.04em] uppercase transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
              aria-pressed={isSaved}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                fill={isSaved ? 'currentColor' : 'none'}
              />
              <span>{isSaved ? t.savedBtn : t.save}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center border border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="Close reader view"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Reading progress indicator (compositor transform scaleX) */}
        <div
          className="h-[2px] w-full bg-[var(--rule)]/40 overflow-hidden"
          aria-hidden="true"
        >
          <div
            data-testid="reader-progress-bar"
            className="h-full w-full origin-left bg-[var(--accent)] transition-transform duration-75 ease-out"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>

      {/* Distraction-free single-column scroll viewport */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 sm:px-8 py-10 md:py-14"
      >
        <article className="mx-auto max-w-[680px]">
          {/* Article header */}
          <header className="border-b border-[var(--rule)] pb-7">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
              <span className="text-[var(--accent)] font-medium">
                {article.kicker}
              </span>
              <span aria-hidden="true" className="text-[var(--muted)]">
                ·
              </span>
              <span className="text-[var(--muted)]">{t.nav[article.category]}</span>
              <span aria-hidden="true" className="text-[var(--muted)]">
                ·
              </span>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--ink)] hover:text-[var(--accent)] border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] leading-none transition-colors"
              >
                <span>
                  {t.sourcePrefix}: {article.sourceName}
                </span>
                <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={1.75} />
              </a>
            </div>

            <h1
              id="reader-article-title"
              className="mt-3 font-display text-3xl sm:text-4xl md:text-[44px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--ink)] text-balance"
            >
              {article.title}
            </h1>

            <p className="mt-4 text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
              {article.deck}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--rule)] font-mono text-[11px] tracking-[0.04em] text-[var(--muted)]">
              <div className="flex flex-wrap items-center gap-2">
                {article.author ? (
                  <>
                    <span className="text-[var(--ink)] font-medium">
                      {article.author}
                    </span>
                    <span aria-hidden="true" className="opacity-50">
                      —
                    </span>
                    <span>{article.sourceName}</span>
                  </>
                ) : (
                  <span className="text-[var(--ink)] font-medium">
                    {article.sourceName}
                  </span>
                )}
              </div>
              <div className="tabular-nums">
                {formatRelativeTime(article.publishedAt, locale)} ·{' '}
                {article.readTimeMin} {t.minRead}
              </div>
            </div>
          </header>

          {/* Editorial thumbnail / plate */}
          <figure className="my-8">
            <EditorialImage
              src={article.imageUrl}
              alt={article.title}
              aspectClass="aspect-[16/9]"
              plateCode={article.plateCode}
              plateLabel={article.plateLabel}
              category={article.category}
              scoreBadge={article.scoreBadge}
              priority
            />
            {article.imageCaption && (
              <figcaption className="mt-2.5 font-display italic text-[13px] text-[var(--muted)]">
                {article.imageCaption}
              </figcaption>
            )}
          </figure>

          {/* Clean formatted lead excerpt from RSS / fallback */}
          <p className="editorial-dropcap text-[17px] leading-[1.8] text-[var(--ink)]">
            {article.lead}
          </p>

          {/* Body sections (only rendered if additional paragraphs exist) */}
          {article.sections.map((section, idx) => (
            <div key={section.heading ?? idx} className="mt-9">
              {section.heading && (
                <h2 className="font-display text-[26px] font-medium leading-[1.2] tracking-[-0.015em] text-[var(--ink)] mb-4">
                  {section.heading}
                </h2>
              )}
              <div className="space-y-5 text-[16px] leading-[1.8] text-[var(--ink-secondary)]">
                {section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>

              {idx === 0 && article.pullQuote && (
                <blockquote className="my-10 border-y border-[var(--rule)] py-7 px-2 text-center">
                  <p className="font-display italic text-[23px] sm:text-[26px] leading-[1.35] tracking-[-0.01em] text-[var(--ink)] text-balance">
                    “{article.pullQuote}”
                  </p>
                </blockquote>
              )}
            </div>
          ))}

          {/* Review Score Card (if present) */}
          {article.review && (
            <section
              aria-label="Review Score Card"
              className="my-12 border border-[var(--rule-strong)] bg-[var(--surface)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--rule)] px-6 py-5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent)]">
                    {t.reviewVerdict}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                    {t.testedOn} {article.review.testedOn}
                  </p>
                </div>
                <div className="flex items-baseline gap-1 font-mono tabular-nums">
                  <span className="text-4xl font-semibold text-[var(--ink)] leading-none">
                    {article.review.score.toFixed(1)}
                  </span>
                  <span className="text-[14px] text-[var(--muted)]">
                    / {article.review.maxScore}
                  </span>
                </div>
              </div>

              <div className="px-6 py-5 border-b border-[var(--rule)]">
                <p className="font-display text-[19px] leading-[1.4] text-[var(--ink)]">
                  {article.review.verdict}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
                <div className="p-6">
                  <h3 className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink)] font-semibold mb-3">
                    {t.pros}
                  </h3>
                  <ul className="space-y-2.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                    {article.review.pros.map((pro) => (
                      <li key={pro} className="flex items-start gap-2">
                        <Check
                          className="h-3.5 w-3.5 text-[var(--accent)] shrink-0 mt-0.5"
                          strokeWidth={2}
                        />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-6">
                  <h3 className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink)] font-semibold mb-3">
                    {t.cons}
                  </h3>
                  <ul className="space-y-2.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                    {article.review.cons.map((con) => (
                      <li key={con} className="flex items-start gap-2">
                        <Minus
                          className="h-3.5 w-3.5 text-[var(--muted)] shrink-0 mt-0.5"
                          strokeWidth={2}
                        />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Prominent external source CTA + attribution */}
          <section
            aria-label="Verified source attribution"
            className="mt-12 border border-[var(--rule-strong)] bg-[var(--surface)] p-6"
          >
            <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
              {article.isLiveRss ? t.liveRssDispatch : t.curatedFallbackRef}
            </p>
            <p className="mt-1 font-display text-[22px] font-medium text-[var(--ink)]">
              {article.sourceName}
            </p>
            {article.sourceNote && (
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--muted)]">
                {article.sourceNote}
              </p>
            )}

            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 py-3 font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-white hover:bg-[var(--accent-hover)] transition-colors"
            >
              <span>{t.readFullStoryAt(article.sourceName)}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            </a>
          </section>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              {t.returnFrontPage}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
