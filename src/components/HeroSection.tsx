import { ArrowUpRight, Bookmark } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { Article, Locale } from '../types';
import { formatRelativeTime } from '../utils/editorialLogic';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  leadArticle: Article;
  dispatches: Article[];
  locale: Locale;
  savedIds: string[];
  onOpenArticle: (article: Article) => void;
  onToggleSave: (articleId: string) => void;
}

export function HeroSection({
  leadArticle,
  dispatches,
  locale,
  savedIds,
  onOpenArticle,
  onToggleSave,
}: HeroSectionProps) {
  const t = TRANSLATIONS[locale];
  const isLeadSaved = savedIds.includes(leadArticle.id);

  return (
    <section
      aria-label="Front page lead and dispatches"
      className="mx-auto max-w-[1360px] px-4 md:px-8 pt-8 md:pt-10 pb-14 md:pb-16 border-b border-[var(--rule)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0">
        {/* Left / Main Column (~65% = 8 of 12 cols) */}
        <article className="lg:col-span-8 lg:pr-10 flex flex-col">
          <div className="group flex-1 flex flex-col">
            <button
              type="button"
              onClick={() => onOpenArticle(leadArticle)}
              className="w-full text-left cursor-pointer"
              aria-label={`Read featured article: ${leadArticle.title}`}
            >
              <EditorialImage
                src={leadArticle.imageUrl}
                alt={leadArticle.title}
                aspectClass="aspect-[16/9]"
                plateCode={leadArticle.plateCode}
                plateLabel={leadArticle.plateLabel}
                category={t.nav[leadArticle.category]}
                scoreBadge={leadArticle.scoreBadge}
                priority
              />
            </button>

            {leadArticle.imageCaption && (
              <p className="mt-2 font-display italic text-[12px] text-[var(--muted)]">
                {leadArticle.imageCaption}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
                <span className="text-[var(--accent)] font-medium">
                  {leadArticle.kicker}
                </span>
                <span aria-hidden="true" className="text-[var(--muted)]">
                  ·
                </span>
                <span className="text-[var(--muted)]">
                  {t.nav[leadArticle.category]}
                </span>
                {leadArticle.scoreBadge && (
                  <>
                    <span aria-hidden="true" className="text-[var(--muted)]">
                      ·
                    </span>
                    <span className="text-[var(--ink)] tabular-nums border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] leading-none">
                      {leadArticle.scoreBadge}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => onToggleSave(leadArticle.id)}
                className={`flex h-8 w-8 items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isLeadSaved
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
                aria-label={
                  isLeadSaved
                    ? `Remove bookmark for ${leadArticle.title}`
                    : `Bookmark ${leadArticle.title}`
                }
                aria-pressed={isLeadSaved}
              >
                <Bookmark
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  fill={isLeadSaved ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenArticle(leadArticle)}
              className="mt-1.5 text-left cursor-pointer"
            >
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--ink)] text-balance group-hover:opacity-85 transition-opacity">
                {leadArticle.title}
              </h2>
            </button>

            <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.55] text-[var(--ink-secondary)]">
              {leadArticle.deck}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] tracking-[0.04em] text-[var(--muted)]">
              {leadArticle.author && (
                <>
                  <span className="text-[var(--ink)] font-medium">
                    {leadArticle.author}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="tabular-nums">
                {formatRelativeTime(leadArticle.publishedAt, locale)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {leadArticle.readTimeMin} {t.minRead}
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={leadArticle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-0.5 text-[var(--ink)] hover:text-[var(--accent)] underline-offset-4 hover:underline transition-colors uppercase"
              >
                <span>
                  {t.sourcePrefix}: {leadArticle.sourceName}
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </article>

        {/* Right / Side Column (~35% = 4 of 12 cols) */}
        <aside
          aria-label={t.analysisDispatches}
          className="lg:col-span-4 lg:border-l lg:border-[var(--rule)] lg:pl-8 pt-8 lg:pt-0 border-t lg:border-t-0 border-[var(--rule)] flex flex-col"
        >
          <div className="flex items-baseline justify-between border-b border-[var(--rule-strong)] pb-2.5">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
              {t.analysisDispatches}
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em] text-[var(--muted)] tabular-nums">
              {t.itemsCount(dispatches.length)}
            </span>
          </div>

          <div className="divide-y divide-[var(--rule)] flex-1">
            {dispatches.map((item) => {
              const saved = savedIds.includes(item.id);
              return (
                <article key={item.id} className="py-5 first:pt-4 last:pb-0 group">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase">
                      <span className="text-[var(--accent)] font-medium">
                        {item.kicker}
                      </span>
                      {item.scoreBadge && (
                        <span className="text-[var(--ink)] tabular-nums border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 leading-none">
                          {item.scoreBadge}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      className={`p-1 transition-colors cursor-pointer shrink-0 ${
                        saved
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                      aria-label={
                        saved
                          ? `Remove bookmark for ${item.title}`
                          : `Bookmark ${item.title}`
                      }
                      aria-pressed={saved}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenArticle(item)}
                    className="mt-2 block text-left cursor-pointer"
                  >
                    <h4 className="font-display text-[21px] font-medium leading-[1.2] tracking-[-0.015em] text-[var(--ink)] text-balance group-hover:text-[var(--accent)] transition-colors">
                      {item.title}
                    </h4>
                  </button>

                  <p className="mt-2 text-[13px] leading-[1.5] text-[var(--ink-secondary)] line-clamp-2">
                    {item.deck}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] tracking-[0.05em] uppercase text-[var(--muted)]">
                    <span className="tabular-nums">
                      {formatRelativeTime(item.publishedAt, locale)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-0.5 text-[var(--ink-secondary)] hover:text-[var(--accent)] underline-offset-4 hover:underline transition-colors"
                    >
                      <span>
                        {t.sourcePrefix}: {item.sourceName}
                      </span>
                      <ArrowUpRight className="h-2.5 w-2.5 shrink-0" strokeWidth={1.75} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
