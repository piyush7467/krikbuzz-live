import React from 'react';
import { Target } from 'lucide-react';
import { Badge } from '../../../components/ui';

export function PredictionsHero({ targetOver = 1 }) {
  return (
    <header
      style={{ borderColor: 'var(--color-border)' }}
      className="pb-5 border-b flex flex-col sm:flex-row sm:items-end justify-between gap-4 kb-hero-fade-up"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <Badge tone="live">
            <Target className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Target Over {targetOver}</span>
          </Badge>
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Over Predictions
          </span>
        </div>

        <h1
          className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight kb-hero-stagger-1"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Make Your Call.
        </h1>

        <p
          className="text-sm max-w-xl kb-hero-stagger-2"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Lock in your run-bucket forecast before the over begins.
        </p>
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-sm)',
        }}
        className="px-3.5 py-2 border text-xs tabular-nums shrink-0 self-start sm:self-end"
      >
        <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>
          10 pts
        </span>{' '}
        <span style={{ color: 'var(--color-text-secondary)' }}>exact · </span>
        <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          3 pts
        </span>{' '}
        <span style={{ color: 'var(--color-text-secondary)' }}>adjacent</span>
      </div>
    </header>
  );
}
