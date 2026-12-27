import React from 'react';

export function LeaderboardHero() {
  return (
    <header
      style={{ borderColor: 'var(--color-border)' }}
      className="pb-5 border-b flex flex-col sm:flex-row sm:items-end justify-between gap-3 kb-hero-fade-up"
    >
      <div className="space-y-1.5">
        <span
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--color-primary)' }}
        >
          Match Standings
        </span>
        <h1
          className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight kb-hero-stagger-1"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Rise Through the Ranks.
        </h1>
        <p
          className="text-sm max-w-xl kb-hero-stagger-2"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Live prediction accuracy and verified match points across participating fans.
        </p>
      </div>
    </header>
  );
}
