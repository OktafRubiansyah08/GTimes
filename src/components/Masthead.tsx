import { RefreshCw } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { FeedOrigin, FeedStatus, Locale, NavTab } from '../types';

const NAV_TABS: NavTab[] = [
  'All',
  'Esports',
  'Releases',
  'Reviews',
  'Analysis',
  'Hardware',
  'Saved',
];

interface MastheadProps {
  activeTab: NavTab;
  locale: Locale;
  savedCount: number;
  feedStatus: FeedStatus;
  feedOrigin: FeedOrigin;
  isRefreshing: boolean;
  onSelectTab: (tab: NavTab) => void;
  onRefreshFeeds: () => void;
}

export function Masthead({
  activeTab,
  locale,
  savedCount,
  feedStatus,
  feedOrigin,
  isRefreshing,
  onSelectTab,
  onRefreshFeeds,
}: MastheadProps) {
  const t = TRANSLATIONS[locale];

  const statusLabel =
    feedStatus === 'live'
      ? feedOrigin === 'api'
        ? t.liveApiFeed
        : t.liveRssFeed
      : feedStatus === 'cached'
      ? t.cachedRssFeed
      : t.fallbackData;

  return (
    <header className="w-full border-b border-[var(--rule)] bg-[var(--bg)]">
      <div className="mx-auto max-w-[1360px]">
        {/* Centered stately broadsheet masthead */}
        <div className="px-4 md:px-8 py-6 md:py-8 text-center">
          <h1 className="font-display text-5xl sm:text-6xl md:text-[66px] font-semibold leading-[0.94] tracking-[-0.03em] text-[var(--ink)]">
            <button
              type="button"
              onClick={() => onSelectTab('All')}
              className="cursor-pointer hover:opacity-85 transition-opacity"
              aria-label="GTimes Home"
            >
              GTimes
            </button>
          </h1>
          <p className="mt-2.5 font-mono text-[10px] md:text-[11px] tracking-[0.26em] uppercase text-[var(--muted)]">
            {t.subtitle}
          </p>

          {/* Compact live feed status indicator */}
          <div className="mt-3 flex items-center justify-center gap-2.5 font-mono text-[10px] tracking-[0.1em] uppercase">
            <span
              className={`inline-flex items-center gap-1.5 ${
                feedStatus === 'fallback'
                  ? 'text-[var(--muted)]'
                  : 'text-[var(--accent)]'
              }`}
              data-testid="feed-status-badge"
            >
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  feedStatus === 'fallback'
                    ? 'bg-[var(--muted)]'
                    : 'bg-[var(--accent)]'
                }`}
                aria-hidden="true"
              />
              {statusLabel}
            </span>
            <span aria-hidden="true" className="text-[var(--rule)]">
              |
            </span>
            <button
              type="button"
              onClick={onRefreshFeeds}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-50 transition-colors cursor-pointer"
              aria-label={t.refreshFeed}
            >
              <RefreshCw
                className={`h-2.5 w-2.5 ${isRefreshing ? 'animate-spin' : ''}`}
                strokeWidth={1.75}
              />
              <span>{isRefreshing ? t.syncing : t.refresh}</span>
            </button>
          </div>
        </div>

        {/* Hairline category navigation with safe scroll padding & subtle edge fade indicators */}
        <div className="relative border-t border-[var(--rule)] md:mx-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-5 bg-gradient-to-r from-[var(--bg)] to-transparent md:hidden"
          />
          <nav
            className="overflow-x-auto no-scrollbar px-4 md:px-0 scroll-px-4 scroll-smooth"
            aria-label="Editorial sections"
          >
            <div className="flex min-w-max items-center justify-start md:justify-center gap-6 sm:gap-8 lg:gap-10">
              {NAV_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    data-testid={`nav-tab-${tab}`}
                    onClick={() => onSelectTab(tab)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative py-3 text-[12px] font-medium tracking-[0.07em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-[var(--ink)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span>{t.nav[tab]}</span>
                      {tab === 'Saved' && savedCount > 0 && (
                        <span className="font-mono text-[10px] tabular-nums text-[var(--accent)]">
                          {savedCount}
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)] transition-opacity duration-150 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
              {/* Trailing spacer on mobile so final item clears right fade indicator */}
              <span aria-hidden="true" className="w-4 shrink-0 md:hidden" />
            </div>
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-7 bg-gradient-to-l from-[var(--bg)] to-transparent md:hidden"
          />
        </div>
      </div>
    </header>
  );
}
