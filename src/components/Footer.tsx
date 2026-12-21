import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { OFFICIAL_TRACKERS } from '../data/editorialData';
import { TRANSLATIONS } from '../i18n';
import type { FeedOrigin, FeedStatus, Locale, NavTab } from '../types';
import { getEditionHeader } from '../utils/editorialLogic';

interface FooterProps {
  feedStatus: FeedStatus;
  feedOrigin: FeedOrigin;
  releaseStatus: 'rawg' | 'fallback';
  isRefreshing: boolean;
  locale: Locale;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  onRefreshFeeds: () => void;
}

const FOOTER_SECTIONS: NavTab[] = [
  'Esports',
  'Releases',
  'Reviews',
  'Analysis',
  'Hardware',
];

export function Footer({
  feedStatus,
  feedOrigin,
  releaseStatus,
  isRefreshing,
  locale,
  onSelectTab,
  onOpenSearch,
  onRefreshFeeds,
}: FooterProps) {
  const t = TRANSLATIONS[locale];
  const { dateLabel, issueLabel } = getEditionHeader(new Date(), locale);

  const feedLabel =
    feedStatus === 'live'
      ? feedOrigin === 'api'
        ? t.liveApiFeed
        : t.liveRssFeed
      : feedStatus === 'cached'
      ? t.cachedRssFeed
      : t.fallbackData;

  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--bg)] mt-12">
      <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-12 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[var(--rule)]">
          {/* Masthead & Edition Attribution */}
          <div className="md:col-span-5 max-w-[46ch]">
            <p className="font-display text-3xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
              GTimes
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--muted)]">
              {t.subtitle}
            </p>
            <p className="mt-4 text-[13px] leading-[1.65] text-[var(--muted)]">
              {t.footerBlurb}
            </p>
            <p className="mt-4 font-mono text-[10px] tracking-[0.06em] uppercase text-[var(--muted)]">
              {dateLabel} · {issueLabel}
            </p>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="flex flex-col gap-2.5">
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink)] mb-0.5">
                {t.footerSections}
              </p>
              {FOOTER_SECTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    onSelectTab(sec);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left text-[13px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                >
                  {t.nav[sec]}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink)] mb-0.5">
                {t.footerTrackers}
              </p>
              {OFFICIAL_TRACKERS.map((tracker) => (
                <a
                  key={tracker.id}
                  href={tracker.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                >
                  <span>{tracker.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60 shrink-0" strokeWidth={1.6} />
                </a>
              ))}
            </div>

            <div className="flex flex-col gap-2.5 col-span-2 sm:col-span-1">
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink)] mb-0.5">
                {t.footerUtility}
              </p>
              <button
                type="button"
                onClick={onOpenSearch}
                className="text-left text-[13px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {t.footerSearch}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('Saved');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[13px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {t.footerSaved}
              </button>
              <a
                href="#release-radar"
                onClick={() => onSelectTab('All')}
                className="text-[13px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
              >
                {t.footerRadar}
              </a>
              <button
                type="button"
                onClick={onRefreshFeeds}
                disabled={isRefreshing}
                className="mt-1 inline-flex items-center gap-1.5 w-fit border border-[var(--rule)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
                  strokeWidth={1.75}
                />
                <span>{isRefreshing ? t.syncing : t.refreshFeed}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom colophon */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[10px] tracking-[0.06em] uppercase text-[var(--muted)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{t.footerCopyright(new Date().getFullYear())}</span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="normal-case tracking-[0.02em] text-[var(--ink-secondary)]">
              Design &amp; Code by Oktaf Rubiansyah
            </span>
          </div>
          <span>
            {t.footerNewsLabel}: {feedLabel} · {t.footerRadarLabel}:{' '}
            {releaseStatus === 'rawg' ? t.rawgLiveApi : t.curatedFallback}
          </span>
        </div>
      </div>
    </footer>
  );
}
