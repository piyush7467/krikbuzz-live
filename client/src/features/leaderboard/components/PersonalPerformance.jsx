import React from 'react';
import { Award } from 'lucide-react';
import { Card } from '../../../components/ui';

export function PersonalPerformance({ user, myPredictions, leaderboardRows }) {
  if (!user) return null;

  const myRow = leaderboardRows.find((r) => r.userId === user.id);
  const scored = myPredictions.filter((p) => Boolean(p.scoredAt));
  const exactPicks = scored.filter((p) => p.pointsAwarded === 10).length;
  const totalPoints = myRow
    ? myRow.points
    : scored.reduce((sum, p) => sum + (p.pointsAwarded || 0), 0);
  const accuracy = scored.length > 0 ? `${Math.round((exactPicks / scored.length) * 100)}%` : '—';

  return (
    <Card className="p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Your Performance
          </h2>
        </div>
        <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          {user.name}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="kb-surface-secondary p-3">
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Current Rank
          </div>
          <div
            className="tabular-nums text-lg font-bold mt-0.5"
            style={{ color: 'var(--color-primary)' }}
          >
            {myRow ? `#${myRow.rank}` : 'Unranked'}
          </div>
        </div>

        <div className="kb-surface-secondary p-3">
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Total Points
          </div>
          <div
            className="tabular-nums text-lg font-bold mt-0.5"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {totalPoints}
          </div>
        </div>

        <div className="kb-surface-secondary p-3">
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Exact Picks
          </div>
          <div
            className="tabular-nums text-lg font-bold mt-0.5"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {exactPicks}
            <span className="text-xs font-normal" style={{ color: 'var(--color-text-secondary)' }}>
              /{scored.length}
            </span>
          </div>
        </div>

        <div className="kb-surface-secondary p-3">
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Accuracy
          </div>
          <div
            className="tabular-nums text-lg font-bold mt-0.5"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {accuracy}
          </div>
        </div>
      </div>
    </Card>
  );
}

