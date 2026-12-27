import React from 'react';
import { Trophy } from 'lucide-react';
import { MatchCard } from './MatchCard';
import { MatchEmptyState } from './MatchEmptyState';

export function RecentResultsSection({ matches, teamMeta, showEmpty = false }) {
  if ((!matches || matches.length === 0) && !showEmpty) return null;

  return (
    <section aria-label="Recent results" className="space-y-3">
      <div className="flex items-center gap-2">
        <Trophy className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
        <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Recent Results
        </h2>
      </div>

      {!matches || matches.length === 0 ? (
        <MatchEmptyState
          title="No completed results yet."
          description="Completed matches and final scorecards will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => (
            <MatchCard key={m.matchId} match={m} teamMeta={teamMeta} />
          ))}
        </div>
      )}
    </section>
  );
}

