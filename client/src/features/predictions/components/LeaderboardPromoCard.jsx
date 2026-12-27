import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trophy } from 'lucide-react';

export function LeaderboardPromoCard({ matchId = 'demo' }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-accent)',
        borderColor: 'rgba(23, 107, 69, 0.25)',
        borderRadius: 'var(--radius-md)',
      }}
      className="border p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-start gap-3">
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-warning)',
            borderRadius: 'var(--radius-sm)',
          }}
          className="w-10 h-10 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Boost Your Rank!
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Keep predicting in every over and score more points.
          </p>
        </div>
      </div>

      <Link
        to={`/matches/${matchId}/leaderboard`}
        style={{
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-text-inverse)',
          borderRadius: 'var(--radius-sm)',
        }}
        className="kb-focus min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-4 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
      >
        <span>View Leaderboard</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

