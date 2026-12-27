import React from 'react';

export function FanZoneHeader({ match }) {
  return (
    <header
      style={{ borderColor: 'var(--color-border)' }}
      className="pb-4 border-b flex flex-col sm:flex-row sm:items-end justify-between gap-2 kb-hero-fade-up"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-primary)' }}
          >
            Fan Lounge
          </span>
          {match && (
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              · {match.teamA} vs {match.teamB}
            </span>
          )}
        </div>

        <h1
          className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight kb-hero-stagger-1"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Every Fan Has a Voice.
        </h1>
      </div>

      <p
        className="text-xs sm:text-sm max-w-md kb-hero-stagger-2"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        Live match commentary and reactions from supporters.
      </p>
    </header>
  );
}
