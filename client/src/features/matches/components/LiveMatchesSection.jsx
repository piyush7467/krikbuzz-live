import React from 'react';
import { MatchCard } from './MatchCard';

export function LiveMatchesSection({ matches, teamMeta }) {
  if (!matches || matches.length === 0) return null;

  return (
    <section aria-label="More live matches" className="space-y-3">
      <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
        Live Matches ({matches.length})
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map((m) => (
          <MatchCard key={m.matchId} match={m} teamMeta={teamMeta} />
        ))}
      </div>
    </section>
  );
}

