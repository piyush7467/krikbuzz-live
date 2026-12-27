import React from 'react';
import { Compass } from 'lucide-react';

export function AIWelcome() {
  return (
    <header
      style={{ borderColor: 'var(--color-border)' }}
      className="pb-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 kb-hero-fade-up"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-1.5">
          <Compass
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--color-primary)' }}
            aria-hidden="true"
          />
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-primary)' }}
          >
            Krikbuzz Cricket Analyst
          </span>
        </div>

        <h1
          className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight kb-hero-stagger-1"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Your Cricket Intelligence.
        </h1>

        <p
          className="text-sm max-w-xl leading-relaxed kb-hero-stagger-2"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Ask about batters, bowlers, run rates, partnerships, or recent overs—every answer is grounded in persisted match statistics.
        </p>
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
        className="hidden sm:block w-36 h-20 border overflow-hidden shrink-0 kb-hero-image-in"
      >
        <img
          src="/images/cricket-pitch-hero.jpg"
          alt="Sunlit green cricket pitch and stadium outfield"
          className="w-full h-full object-cover"
          loading="eager"
        />
      </div>
    </header>
  );
}
