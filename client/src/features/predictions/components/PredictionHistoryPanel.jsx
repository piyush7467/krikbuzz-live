import React from 'react';
import { History, Target } from 'lucide-react';
import { Badge, Card, EmptyState, Spinner } from '../../../components/ui';

function getPredictionStatusBadge(prediction) {
  if (!prediction.scoredAt) {
    return { tone: 'warning', label: 'Pending' };
  }
  if (prediction.pointsAwarded > 0) {
    return { tone: 'live', label: `Correct · +${prediction.pointsAwarded} pts` };
  }
  return { tone: 'danger', label: 'Incorrect · 0 pts' };
}

export function PredictionHistoryPanel({ isAuthenticated, loading, predictions }) {
  return (
    <Card className="overflow-hidden">
      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 py-3 border-b flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <History className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Your Predictions
          </h2>
        </div>
        <span className="tabular-nums text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {predictions.length} total
        </span>
      </div>

      <div className="p-4">
        {!isAuthenticated ? (
          <EmptyState
            icon={Target}
            title="Sign in to track predictions"
            description="Your submitted over predictions and earned points will appear here."
          />
        ) : loading ? (
          <Spinner label="Loading predictions..." />
        ) : predictions.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No predictions yet"
            description="Submit your first over prediction on the left."
          />
        ) : (
          <ul className="kb-divide-y">
            {[...predictions].reverse().map((p) => {
              const badge = getPredictionStatusBadge(p);
              return (
                <li key={p._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      Innings {p.innings} · Over {p.over}
                    </div>
                    <div
                      className="text-xs tabular-nums mt-0.5"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      Bucket: <strong style={{ color: 'var(--color-text-primary)' }}>{p.bucket}</strong>
                    </div>
                  </div>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}

