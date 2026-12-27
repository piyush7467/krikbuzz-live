import React from 'react';
import { Hash } from 'lucide-react';
import { Card } from '../../../components/ui';

export function TrendingTopics({ match, teamMeta = {}, onPickTopic }) {
  const codeA = teamMeta[match?.teamA]?.shortCode || 'IND';
  const codeB = teamMeta[match?.teamB]?.shortCode || 'AUS';

  const topics = [
    `#${codeA}vs${codeB}`,
    '#T20',
    '#MatchDay',
    '#MatchAnalysis',
    '#Predictions',
  ];

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Hash className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
        <h3 className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Topic Shortcuts
        </h3>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {topics.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onPickTopic(tag)}
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-primary)',
            }}
            className="kb-focus px-2.5 py-1 rounded-full border text-xs font-semibold hover:border-[var(--color-primary)] transition-colors cursor-pointer"
          >
            {tag}
          </button>
        ))}
      </div>
    </Card>
  );
}

