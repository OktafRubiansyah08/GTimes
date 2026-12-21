import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { GameRelease, Locale, PlatformFilter } from '../types';
import {
  filterReleasesByPlatform,
  formatShortDate,
  getReleaseCountdown,
} from '../utils/editorialLogic';

const PLATFORM_TABS: PlatformFilter[] = ['All', 'PC', 'PS5', 'Switch', 'Mobile'];

function GameCoverThumb({ src, title }: { src?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={src}
      alt={`${title} cover art`}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-12 w-16 shrink-0 object-cover border border-[var(--rule)] bg-[var(--surface)]"
    />
  );
}

interface ReleaseRadarProps {
  releases: GameRelease[];
  releaseStatus: 'rawg' | 'fallback';
  locale: Locale;
  activePlatform: PlatformFilter;
  onSelectPlatform: (platform: PlatformFilter) => void;
}

export function ReleaseRadar({
  releases,
  releaseStatus,
  locale,
  activePlatform,
  onSelectPlatform,
}: ReleaseRadarProps) {
  const t = TRANSLATIONS[locale];
  const filtered = filterReleasesByPlatform(releases, activePlatform);
  const now = new Date();

  return (
    <section
      id="release-radar"
      aria-label={t.releaseRadar}
      className="mx-auto max-w-[1360px] px-4 md:px-8 py-14 md:py-16 border-b border-[var(--rule)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--rule-strong)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1">
            <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent)]">
              {t.calendarIndex}
            </p>
            <span aria-hidden="true" className="text-[var(--rule)] text-[10px]">
              |
            </span>
            <span
              data-testid="release-source-badge"
              className={`font-mono text-[10px] tracking-[0.08em] uppercase ${
                releaseStatus === 'rawg'
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              {releaseStatus === 'rawg' ? t.rawgLiveApi : t.curatedFallback}
            </span>
          </div>
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            {t.releaseRadar}
          </h2>
        </div>

        {/* Platform Filter Tabs */}
        <div
          className="flex items-center gap-1 overflow-x-auto no-scrollbar border border-[var(--rule)] bg-[var(--surface)] p-0.5 self-start sm:self-auto"
          role="tablist"
          aria-label="Filter releases by platform"
        >
          {PLATFORM_TABS.map((platform) => {
            const active = activePlatform === platform;
            return (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectPlatform(platform)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)] font-medium'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {platform === 'All' ? t.nav.All : platform}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop broadsheet ledger table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--rule)] font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
              <th className="py-3 pr-4 font-medium">{t.colTitleStudio}</th>
              <th className="py-3 px-4 font-medium">{t.colGenre}</th>
              <th className="py-3 px-4 font-medium">{t.colPlatforms}</th>
              <th className="py-3 px-4 font-medium">{t.colReleaseDate}</th>
              <th className="py-3 px-4 font-medium">{t.colStatus}</th>
              <th className="py-3 pl-4 font-medium text-right">{t.colMetacritic}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--rule)]">
            {filtered.map((game) => {
              const countdown = getReleaseCountdown(game.releaseDate, now, locale);
              return (
                <tr
                  key={game.id}
                  className="hover:bg-[var(--surface)] transition-colors"
                >
                  <td className="py-4 pr-4 align-middle">
                    <div className="flex items-center gap-3.5">
                      <GameCoverThumb src={game.coverImage} title={game.title} />
                      <div className="min-w-0">
                        <a
                          href={game.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-display text-[19px] font-medium text-[var(--ink)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1"
                        >
                          <span>{game.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
                        </a>
                        <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                          {game.developer} · {game.sourceName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 align-middle font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--ink-secondary)] whitespace-nowrap">
                    {game.genre}
                  </td>
                  <td className="py-4 px-4 align-middle font-mono text-[11px] text-[var(--muted)] whitespace-nowrap">
                    {game.platforms.join(' / ')}
                  </td>
                  <td className="py-4 px-4 align-middle font-mono text-[11px] tabular-nums text-[var(--ink-secondary)] whitespace-nowrap">
                    {formatShortDate(game.releaseDate, locale)}
                  </td>
                  <td className="py-4 px-4 align-middle whitespace-nowrap">
                    <span
                      className={`inline-block font-mono text-[10px] tracking-[0.06em] uppercase px-1.5 py-0.5 border tabular-nums ${
                        countdown.isToday
                          ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                          : countdown.isReleased
                          ? 'border-[var(--rule)] text-[var(--ink)] bg-[var(--surface)]'
                          : 'border-[var(--rule)] text-[var(--muted)]'
                      }`}
                    >
                      {countdown.label}
                    </span>
                  </td>
                  <td className="py-4 pl-4 align-middle text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                    {typeof game.metacritic === 'number' ? (
                      <span className="text-[var(--ink)] font-medium border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px]">
                        {game.metacritic}
                      </span>
                    ) : typeof game.rating === 'number' ? (
                      <span className="text-[var(--ink)] font-medium">
                        {game.rating.toFixed(1)} / 10
                      </span>
                    ) : (
                      <span className="text-[var(--muted)]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile hairline rows */}
      <div className="md:hidden divide-y divide-[var(--rule)]">
        {filtered.map((game) => {
          const countdown = getReleaseCountdown(game.releaseDate, now, locale);
          return (
            <div key={game.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <GameCoverThumb src={game.coverImage} title={game.title} />
                  <div className="min-w-0">
                    <a
                      href={game.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-display text-[19px] font-medium text-[var(--ink)] inline-flex items-center gap-1"
                    >
                      <span>{game.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-50 shrink-0" strokeWidth={1.5} />
                    </a>
                    <p className="text-[12px] text-[var(--muted)] mt-0.5">
                      {game.developer} · {game.genre}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-mono text-[10px] tracking-[0.06em] uppercase px-1.5 py-0.5 border tabular-nums ${
                    countdown.isToday
                      ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                      : countdown.isReleased
                      ? 'border-[var(--rule)] text-[var(--ink)] bg-[var(--surface)]'
                      : 'border-[var(--rule)] text-[var(--muted)]'
                  }`}
                >
                  {countdown.label}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[var(--muted)] tabular-nums">
                <span>
                  {game.platforms.join(' / ')} · {formatShortDate(game.releaseDate, locale)}
                </span>
                <span className="text-[var(--ink)] font-medium">
                  {typeof game.metacritic === 'number'
                    ? `MC ${game.metacritic}`
                    : typeof game.rating === 'number'
                    ? `${game.rating.toFixed(1)} / 10`
                    : 'TBD'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center font-mono text-[12px] text-[var(--muted)]">
          {t.noReleasesFor(activePlatform)}
        </div>
      )}
    </section>
  );
}
