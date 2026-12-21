import { ArrowUpRight, Bookmark, Moon, Search, Sun } from 'lucide-react';
import { OFFICIAL_TRACKERS } from '../data/editorialData';
import { TRANSLATIONS } from '../i18n';
import type { Locale, ThemeMode } from '../types';
import { getEditionHeader } from '../utils/editorialLogic';

interface TickerBarProps {
  theme: ThemeMode;
  locale: Locale;
  savedCount: number;
  onToggleTheme: () => void;
  onChangeLocale: (locale: Locale) => void;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
}

export function TickerBar({
  theme,
  locale,
  savedCount,
  onToggleTheme,
  onChangeLocale,
  onOpenSearch,
  onOpenSaved,
}: TickerBarProps) {
  const t = TRANSLATIONS[locale];
  const { dateLabel, issueLabel } = getEditionHeader(new Date(), locale);

  const renderTrackerLinks = () => (
    <>
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--accent)] whitespace-nowrap shrink-0 mr-1.5">
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
          aria-hidden="true"
        />
        {t.liveTrackersLabel}:
      </span>
      {OFFICIAL_TRACKERS.map((tracker, idx) => (
        <span key={tracker.id} className="inline-flex items-center shrink-0">
          {idx > 0 && (
            <span
              aria-hidden="true"
              className="mx-2 text-[var(--muted)] opacity-45 font-mono text-[10px]"
            >
              ·
            </span>
          )}
          <a
            href={tracker.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-0.5 py-1 font-mono text-[10px] xl:text-[11px] tracking-[0.04em] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="group-hover:underline underline-offset-4 decoration-[var(--accent)]">
              {tracker.label}
              {tracker.gameHint ? ` (${tracker.gameHint})` : ''}
            </span>
            <ArrowUpRight
              className="h-2.5 w-2.5 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors"
              strokeWidth={1.75}
            />
          </a>
        </span>
      ))}
    </>
  );

  const renderUtilities = () => (
    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
      {/* Compact bilingual switch: EN | ID */}
      <div
        role="group"
        aria-label="Language switch"
        className="flex items-center border border-[var(--rule)] bg-[var(--surface)] font-mono text-[10px] tracking-[0.06em] shrink-0"
      >
        <button
          type="button"
          data-testid="lang-en"
          onClick={() => onChangeLocale('en')}
          aria-pressed={locale === 'en'}
          className={`px-2 py-1 leading-none transition-colors cursor-pointer ${
            locale === 'en'
              ? 'bg-[var(--ink)] text-[var(--bg)] font-semibold'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          EN
        </button>
        <span aria-hidden="true" className="w-[1px] h-3.5 bg-[var(--rule)]" />
        <button
          type="button"
          data-testid="lang-id"
          onClick={() => onChangeLocale('id')}
          aria-pressed={locale === 'id'}
          className={`px-2 py-1 leading-none transition-colors cursor-pointer ${
            locale === 'id'
              ? 'bg-[var(--ink)] text-[var(--bg)] font-semibold'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          ID
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        className="flex h-8 w-8 items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        aria-label={
          theme === 'dark' ? 'Switch to Paper Mode' : 'Switch to Dark Broadsheet'
        }
        title={theme === 'dark' ? 'Paper Mode' : 'Dark Broadsheet'}
      >
        {theme === 'dark' ? (
          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
        ) : (
          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
        )}
      </button>

      <button
        type="button"
        onClick={onOpenSaved}
        className="flex h-8 items-center gap-1 px-1.5 font-mono text-[11px] tracking-[0.04em] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={`${t.saved}, ${savedCount}`}
      >
        <Bookmark className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden sm:inline">{t.saved}</span>
        <span className="tabular-nums text-[var(--ink)] font-medium">
          {savedCount}
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-8 items-center gap-1.5 border border-[var(--rule)] bg-[var(--surface)] px-2 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={t.searchLabel}
      >
        <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden md:inline text-[var(--muted)]">⌘K</span>
      </button>
    </div>
  );

  return (
    <div className="sticky top-0 z-30 w-full border-b border-[var(--rule)] bg-[var(--bg)]">
      {/* Mobile layout: separated slim utility bar + scrollable Official Trackers Bar */}
      <div className="lg:hidden">
        <div className="flex h-10 items-center justify-between gap-2 px-4 border-b border-[var(--rule)]">
          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10px] tracking-[0.03em] text-[var(--muted)] whitespace-nowrap truncate">
            <span>{dateLabel.replace(/^[A-Z]+,\s*/, '')}</span>
            <span aria-hidden="true" className="opacity-50 hidden sm:inline">
              ·
            </span>
            <span className="tabular-nums hidden sm:inline">{issueLabel}</span>
          </div>
          {renderUtilities()}
        </div>

        <div className="relative flex h-9 items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-4 bg-gradient-to-r from-[var(--bg)] to-transparent"
          />
          <nav
            className="flex w-full items-center overflow-x-auto no-scrollbar px-4 scroll-px-4"
            aria-label={t.liveTrackersLabel}
          >
            {renderTrackerLinks()}
            <span aria-hidden="true" className="w-6 shrink-0" />
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-7 bg-gradient-to-l from-[var(--bg)] to-transparent"
          />
        </div>
      </div>

      {/* Desktop layout: single slim row with dynamic local date, Official Trackers, and utilities */}
      <div className="hidden lg:flex mx-auto h-11 max-w-[1360px] items-center justify-between gap-4 px-6 xl:px-8">
        <div className="flex items-center gap-2 shrink-0 font-mono text-[10px] xl:text-[11px] tracking-[0.04em] text-[var(--muted)] whitespace-nowrap">
          <span className="xl:hidden">{dateLabel.replace(/^[A-Z]+,\s*/, '')}</span>
          <span className="hidden xl:inline">{dateLabel}</span>
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <span className="tabular-nums">{issueLabel}</span>
        </div>

        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-4 bg-gradient-to-r from-[var(--bg)] to-transparent"
          />
          <nav
            className="flex w-full items-center overflow-x-auto no-scrollbar px-3 scroll-px-3 xl:justify-center"
            aria-label={t.liveTrackersLabel}
          >
            {renderTrackerLinks()}
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-4 bg-gradient-to-l from-[var(--bg)] to-transparent"
          />
        </div>

        {renderUtilities()}
      </div>
    </div>
  );
}
