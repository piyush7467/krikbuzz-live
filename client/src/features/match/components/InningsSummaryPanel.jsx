import React from 'react';
import { FileText } from 'lucide-react';

export function InningsSummaryPanel({ summaries = [] }) {
  if (!Array.isArray(summaries) || summaries.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Innings summaries"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        borderRadius: 'var(--radius-md)',
      }}
      className="border p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--color-primary)' }}
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Innings Summary
          </h2>
        </div>
        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Grounded AI recap
        </span>
      </div>

      <div className="space-y-4 kb-divide-y">
        {summaries.map((summary, idx) => (
          <div key={summary.innings} className={idx > 0 ? 'pt-4' : ''}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                Innings {summary.innings} · {summary.battingTeam}
              </span>
              {summary.score && (
                <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
                  {summary.score.runs}/{summary.score.wickets}{' '}
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    ({summary.score.overs} ov · RR {Number(summary.score.runRate || 0).toFixed(2)})
                  </span>
                </span>
              )}
            </div>

            <ul className="space-y-1.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>
              {(summary.highlights || []).slice(0, 3).map((highlight, hIdx) => (
                <li key={hIdx} className="flex items-start gap-2.5 leading-relaxed">
                  <span
                    className="tabular-nums text-xs font-bold mt-0.5 shrink-0"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    0{hIdx + 1}
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

