import React from 'react';
import { BarChart3, ChevronRight, Flame, Target, TrendingUp } from 'lucide-react';

const QUESTION_CATEGORIES = [
  {
    category: 'Performance',
    icon: TrendingUp,
    headerBg: 'var(--color-accent)',
    accentColor: 'var(--color-primary)',
    items: [
      'Who is the top scorer?',
      'Which batter has the best strike rate?',
      'Compare both current batters.',
    ],
  },
  {
    category: 'Bowling',
    icon: Target,
    headerBg: 'var(--color-warning-bg)',
    accentColor: 'var(--color-warning)',
    items: [
      'Which bowler has taken the most wickets?',
      'Who has the best economy rate?',
      'Analyze the current bowler.',
    ],
  },
  {
    category: 'Match Analysis',
    icon: BarChart3,
    headerBg: 'var(--color-surface-secondary)',
    accentColor: 'var(--color-primary)',
    items: [
      'How is the current run rate?',
      'Analyze the last five overs.',
      'What is the current match momentum?',
    ],
  },
];

export function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <section aria-label="Try asking about" className="space-y-3">
      <h2
        className="text-base font-bold"
        style={{ color: 'var(--color-text-primary)' }}
      >
        Try asking about
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {QUESTION_CATEGORIES.map(({ category, icon: CatIcon, headerBg, accentColor, items }) => (
          <div key={category} className="kb-card overflow-hidden">
            <div
              style={{
                backgroundColor: headerBg,
                borderColor: 'var(--color-border)',
              }}
              className="px-3.5 py-2.5 border-b flex items-center gap-2"
            >
              <CatIcon className="w-4 h-4" style={{ color: accentColor }} aria-hidden="true" />
              <span className="text-sm font-bold" style={{ color: accentColor }}>
                {category}
              </span>
            </div>

            <div className="p-2 space-y-1">
              {items.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(question)}
                  style={{
                    color: 'var(--color-text-primary)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                  className="kb-focus w-full flex items-center justify-between gap-2 px-2.5 py-2.5 text-left text-sm font-medium transition-colors hover:bg-[var(--color-surface-secondary)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Flame
                      className="w-3 h-3 shrink-0"
                      style={{ color: accentColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{question}</span>
                  </span>
                  <ChevronRight
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: 'var(--color-text-secondary)' }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
