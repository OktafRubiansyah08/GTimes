import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { Article, Locale } from '../types';
import { formatRelativeTime, searchArticles } from '../utils/editorialLogic';

interface SearchOverlayProps {
  isOpen: boolean;
  articles: Article[];
  locale: Locale;
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
}

export function SearchOverlay({
  isOpen,
  articles,
  locale,
  onClose,
  onSelectArticle,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = searchArticles(articles, query);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={t.searchLabel}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-[var(--overlay)] animate-fade-in cursor-pointer"
        aria-label="Close search overlay"
      />

      <div className="relative z-10 w-full max-w-[680px] border border-[var(--rule-strong)] bg-[var(--bg)] animate-slide-up">
        <div className="flex items-center gap-3 border-b border-[var(--rule)] px-5 py-4">
          <Search
            className="h-4 w-4 text-[var(--accent)] shrink-0"
            strokeWidth={1.75}
          />
          <label htmlFor="gtimes-search-input" className="sr-only">
            {t.searchLabel}
          </label>
          <input
            ref={inputRef}
            id="gtimes-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 border border-[var(--rule)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            aria-label="Close search"
          >
            <span>{t.escLabel}</span>
            <X className="h-3 w-3" strokeWidth={1.75} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--rule)]">
          <div className="flex items-center justify-between bg-[var(--surface)] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            <span>{query.trim() ? t.searchMatching : t.searchAllRecent}</span>
            <span className="tabular-nums">{results.length}</span>
          </div>

          {results.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-display text-xl text-[var(--ink)]">
                {t.searchNoResults(query)}
              </p>
              <p className="mt-1 text-[13px] text-[var(--muted)]">
                {t.searchTryHint}
              </p>
            </div>
          ) : (
            results.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => {
                  onSelectArticle(article);
                  onClose();
                }}
                className="group w-full px-5 py-4 text-left hover:bg-[var(--surface)] transition-colors flex items-start justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase">
                    <span className="text-[var(--accent)] font-medium">
                      {t.nav[article.category]}
                    </span>
                    <span aria-hidden="true" className="text-[var(--muted)]">
                      ·
                    </span>
                    <span className="text-[var(--muted)]">
                      {article.kicker}
                    </span>
                    {article.scoreBadge && (
                      <span className="text-[var(--ink)] tabular-nums border border-[var(--rule)] px-1 py-0.5 leading-none">
                        {article.scoreBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-display text-[19px] font-medium leading-[1.2] text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {article.title}
                  </p>
                  <p className="mt-1 text-[13px] text-[var(--muted)] line-clamp-1">
                    {article.deck}
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.04em] uppercase text-[var(--muted)] tabular-nums">
                    {formatRelativeTime(article.publishedAt, locale)} ·{' '}
                    {t.sourcePrefix}: {article.sourceName}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--ink)] mt-1"
                  strokeWidth={1.5}
                />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
