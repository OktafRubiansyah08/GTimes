import { ArrowUpRight, Play, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Locale } from '../types';
import { formatRelativeTime } from '../utils/editorialLogic';

export interface TrailerVideo {
  id: string;
  title: string;
  channel: string;
  publishedAt: string;
  thumbnail: string;
  url: string;
}

interface TrailersSectionProps {
  locale: Locale;
}

export function TrailersSection({ locale }: TrailersSectionProps) {
  const [videos, setVideos] = useState<TrailerVideo[]>([]);
  const [activeVideo, setActiveVideo] = useState<TrailerVideo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/videos', { signal: AbortSignal.timeout(6000) })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { videos?: TrailerVideo[] } | null) => {
        if (!cancelled && Array.isArray(data?.videos) && data.videos.length > 0) {
          setVideos(data.videos.slice(0, 9));
        }
      })
      .catch(() => {
        // Silently skip in static previews without /api/videos
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVideo]);

  if (videos.length === 0) return null;

  return (
    <section
      aria-label={locale === 'id' ? 'Trailer & Acara Resmi' : 'Trailers & Live Events'}
      className="bg-[#0B0B0C] text-[#F2F0EA] border-y border-[#2A2A2C]"
    >
      <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-12 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2C] pb-4 mb-8">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#D9381E] mb-1.5 flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 bg-[#D9381E] rounded-full animate-pulse" />
              {locale === 'id' ? 'SCREENING ROOM · YOUTUBE RESMI' : 'SCREENING ROOM · OFFICIAL YOUTUBE'}
            </p>
            <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-[#F2F0EA]">
              {locale === 'id' ? 'Trailer & Showcase Terbaru' : 'Latest Trailers & Events'}
            </h2>
          </div>
          <a
            href="https://www.youtube.com/@thegameawards"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.08em] uppercase text-[#A3A19B] hover:text-[#D9381E] transition-colors"
          >
            <span>The Game Awards</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActiveVideo(video)}
              className="group text-left flex flex-col border-b border-[#2A2A2C] pb-5 cursor-pointer"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#2A2A2C] bg-[#161618]">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                  <span className="h-11 w-11 border border-[#F2F0EA]/80 bg-black/70 text-[#F2F0EA] group-hover:bg-[#D9381E] group-hover:border-[#D9381E] transition-colors flex items-center justify-center">
                    <Play className="h-4 w-4 ml-0.5" fill="currentColor" />
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.08em] uppercase text-[#A3A19B]">
                <span className="text-[#D9381E]">{video.channel}</span>
                <span className="tabular-nums">{formatRelativeTime(video.publishedAt, locale)}</span>
              </div>
              <h3 className="mt-1.5 font-display text-[19px] leading-[1.24] text-[#F2F0EA] group-hover:text-[#D9381E] transition-colors line-clamp-2">
                {video.title}
              </h3>
            </button>
          ))}
        </div>
      </div>

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-4xl border border-[#2A2A2C] bg-[#111112] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#2A2A2C] px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#D9381E]">
                  {activeVideo.channel}
                </p>
                <p className="font-display text-lg text-[#F2F0EA] truncate">
                  {activeVideo.title}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 border border-[#2A2A2C] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F2F0EA] hover:border-[#D9381E] hover:text-[#D9381E] transition-colors"
                >
                  <span>YouTube</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="border border-[#2A2A2C] p-1.5 text-[#F2F0EA] hover:border-[#D9381E] hover:text-[#D9381E] transition-colors cursor-pointer"
                  aria-label="Close video"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="aspect-[16/9] w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
