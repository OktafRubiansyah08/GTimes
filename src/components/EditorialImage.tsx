import { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  plateCode?: string;
  plateLabel?: string;
  category?: string;
  scoreBadge?: string;
  priority?: boolean;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  aspectClass = 'aspect-[16/9]',
  plateCode = 'GT',
  plateLabel = 'EDITORIAL DISPATCH',
  category = 'ARCHIVE',
  scoreBadge,
  priority = false,
  className = '',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden border border-[var(--rule)] bg-[var(--surface)] flex flex-col justify-between p-5 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--ink) 1px, transparent 1px), linear-gradient(to bottom, var(--ink) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative flex items-center justify-between text-[11px] font-mono tracking-[0.08em] uppercase text-[var(--muted)]">
          <span>{category}</span>
          <span>{plateCode}</span>
        </div>
        <div className="relative my-auto py-2">
          <div className="w-8 h-[1px] bg-[var(--accent)] mb-3" />
          <p className="font-display text-2xl leading-tight tracking-tight text-[var(--ink)]">
            {plateLabel}
          </p>
        </div>
        <div className="relative flex items-center justify-between border-t border-[var(--rule)] pt-2.5 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--muted)]">
          <span>GTIMES ARCHIVE</span>
          {scoreBadge ? (
            <span className="text-[var(--ink)] font-medium tabular-nums">
              {scoreBadge}
            </span>
          ) : (
            <span>EDITION 2026</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${aspectClass} w-full overflow-hidden bg-[var(--surface)] border border-[var(--rule)] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
