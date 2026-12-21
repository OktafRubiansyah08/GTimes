/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArticleReader } from './components/ArticleReader';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Masthead } from './components/Masthead';
import { ReleaseRadar } from './components/ReleaseRadar';
import { SearchOverlay } from './components/SearchOverlay';
import { StoriesGrid } from './components/StoriesGrid';
import { TickerBar } from './components/TickerBar';
import { TrailersSection } from './components/TrailersSection';
import {
  CURATED_RELEASE_FALLBACK,
  FALLBACK_ARTICLES,
} from './data/editorialData';
import {
  fetchEditorialArticles,
  fetchReleaseRadar,
} from './services/dataService';
import type {
  Article,
  FeedOrigin,
  FeedStatus,
  GameRelease,
  Locale,
  NavTab,
  PlatformFilter,
  ThemeMode,
} from './types';
import { filterArticlesByTab, toggleSavedId } from './utils/editorialLogic';

const STORAGE_BOOKMARKS_KEY = 'gtimes_saved_articles_v1';
const STORAGE_THEME_KEY = 'gtimes_theme_mode_v1';
const STORAGE_LOCALE_KEY = 'gtimes_locale_v1';

function readInitialSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (stored === 'paper' || stored === 'dark') return stored;
    return 'dark';
  } catch {
    return 'dark';
  }
}

function readInitialLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_LOCALE_KEY);
    if (stored === 'id' || stored === 'en') return stored;
    return 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const [articles, setArticles] = useState<Article[]>(FALLBACK_ARTICLES);
  const [feedStatus, setFeedStatus] = useState<FeedStatus>('fallback');
  const [feedOrigin, setFeedOrigin] = useState<FeedOrigin>('fallback');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [releases, setReleases] = useState<GameRelease[]>(CURATED_RELEASE_FALLBACK);
  const [releaseStatus, setReleaseStatus] = useState<'rawg' | 'fallback'>('fallback');

  const [activeTab, setActiveTab] = useState<NavTab>('All');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('All');
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const [savedIds, setSavedIds] = useState<string[]>(readInitialSavedIds);

  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const activeLocaleRequestRef = useRef(0);

  const loadFeeds = useCallback(
    async (targetLocale: Locale, forceRefresh = false) => {
      const requestId = ++activeLocaleRequestRef.current;
      setIsRefreshing(true);
      try {
        const [articlesResult, releasesResult] = await Promise.all([
          fetchEditorialArticles(targetLocale, forceRefresh),
          fetchReleaseRadar(forceRefresh),
        ]);
        if (requestId !== activeLocaleRequestRef.current) return;
        setArticles(articlesResult.articles);
        setFeedStatus(articlesResult.status);
        setFeedOrigin(articlesResult.origin);
        setReleases(releasesResult.releases);
        setReleaseStatus(releasesResult.status);
      } finally {
        if (requestId === activeLocaleRequestRef.current) {
          setIsRefreshing(false);
        }
      }
    },
    []
  );

  // Reload feed whenever locale changes (per-locale cache + /api/news priority)
  useEffect(() => {
    void loadFeeds(locale, false);
  }, [locale, loadFeeds]);

  // Sync locale attribute on <html> and persist preference
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_LOCALE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale]);

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Persist bookmarks to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_BOOKMARKS_KEY,
        JSON.stringify(savedIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  // Global Command+K / Ctrl+K shortcut for instant search
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleSave = useCallback((articleId: string) => {
    setSavedIds((prev) => toggleSavedId(prev, articleId));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'paper' : 'dark'));
  }, []);

  const handleChangeLocale = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
  }, []);

  const handleOpenSaved = useCallback(() => {
    setActiveTab('Saved');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRefreshFeeds = useCallback(() => {
    void loadFeeds(locale, true);
  }, [loadFeeds, locale]);

  const filteredArticles = useMemo(
    () => filterArticlesByTab(articles, activeTab, savedIds),
    [articles, activeTab, savedIds]
  );

  const leadArticle = useMemo(() => {
    if (activeTab !== 'All') return null;
    return articles.find((a) => a.isFeatured) ?? articles[0] ?? null;
  }, [articles, activeTab]);

  const dispatches = useMemo(() => {
    if (activeTab !== 'All' || !leadArticle) return [];
    const flagged = articles.filter(
      (a) => a.isDispatch && a.id !== leadArticle.id
    );
    return (flagged.length >= 3
      ? flagged
      : articles.filter((a) => a.id !== leadArticle.id)
    ).slice(0, 4);
  }, [articles, activeTab, leadArticle]);

  const gridArticles = useMemo(() => {
    if (activeTab !== 'All') return filteredArticles;
    const rest = articles.filter((a) => a.id !== leadArticle?.id);
    return rest;
  }, [activeTab, filteredArticles, articles, leadArticle]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <TickerBar
        theme={theme}
        locale={locale}
        savedCount={savedIds.length}
        onToggleTheme={handleToggleTheme}
        onChangeLocale={handleChangeLocale}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSaved={handleOpenSaved}
      />

      <Masthead
        activeTab={activeTab}
        locale={locale}
        savedCount={savedIds.length}
        feedStatus={feedStatus}
        feedOrigin={feedOrigin}
        isRefreshing={isRefreshing}
        onSelectTab={setActiveTab}
        onRefreshFeeds={handleRefreshFeeds}
      />

      <main className="flex-1 animate-fade-in" key={activeTab}>
        {activeTab === 'All' && leadArticle && (
          <HeroSection
            leadArticle={leadArticle}
            dispatches={dispatches}
            locale={locale}
            savedIds={savedIds}
            onOpenArticle={setActiveArticle}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeTab === 'All' && <TrailersSection locale={locale} />}

        {activeTab === 'All' && (
          <ReleaseRadar
            releases={releases}
            releaseStatus={releaseStatus}
            locale={locale}
            activePlatform={platformFilter}
            onSelectPlatform={setPlatformFilter}
          />
        )}

        <StoriesGrid
          articles={gridArticles}
          activeTab={activeTab}
          locale={locale}
          savedIds={savedIds}
          onOpenArticle={setActiveArticle}
          onToggleSave={handleToggleSave}
          onResetTab={() => setActiveTab('All')}
        />
      </main>

      <Footer
        feedStatus={feedStatus}
        feedOrigin={feedOrigin}
        releaseStatus={releaseStatus}
        isRefreshing={isRefreshing}
        locale={locale}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onRefreshFeeds={handleRefreshFeeds}
      />

      <ArticleReader
        article={activeArticle}
        locale={locale}
        isSaved={activeArticle ? savedIds.includes(activeArticle.id) : false}
        onClose={() => setActiveArticle(null)}
        onToggleSave={handleToggleSave}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        articles={articles}
        locale={locale}
        onClose={() => setIsSearchOpen(false)}
        onSelectArticle={setActiveArticle}
      />
    </div>
  );
}
