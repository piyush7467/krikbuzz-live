import React from 'react';
import { Trophy } from 'lucide-react';
import { Badge, Card } from '../../../components/ui';

export function ScoringRulesCard() {
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Trophy className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
        <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Scoring Rules
        </h2>
      </div>

      <div className="space-y-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-3 py-1">
          <Badge tone="live">+10 pts</Badge>
          <span className="flex-1" style={{ color: 'var(--color-text-primary)' }}>
            Exact bucket (e.g. 6–10)
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 py-1">
          <Badge tone="teal">+3 pts</Badge>
          <span className="flex-1" style={{ color: 'var(--color-text-primary)' }}>
            Adjacent bucket (e.g. 6–10 vs 11+)
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 py-1">
          <Badge tone="danger">0 pts</Badge>
          <span className="flex-1" style={{ color: 'var(--color-text-secondary)' }}>
            Otherwise
          </span>
        </div>
      </div>
    </Card>
  );
}

