import React from 'react';
import { BarChart3 } from 'lucide-react';
import { EmptyState } from '../../../components/ui';

export function StatsView({ stats }) {
  const { oversSummary, dots, onesTwosThrees, fours, sixes, totalDeliveriesInnings, extras } =
    stats;

  if (totalDeliveriesInnings === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No analytics yet"
        description="Over-by-over Manhattan chart and scoring breakdown will appear once deliveries begin."
      />
    );
  }

  const maxRuns = Math.max(12, ...oversSummary.map((o) => o.runs));
  const chartHeight = 140;
  const barWidth = 22;
  const gap = 10;
  const svgWidth = Math.max(320, oversSummary.length * (barWidth + gap) + 24);

  const totalOutcomes = Math.max(1, dots + onesTwosThrees + fours + sixes);
  const segments = [
    { label: 'Dots', count: dots, pct: (dots / totalOutcomes) * 100, color: 'var(--color-chart-dot)' },
    {
      label: '1s–3s',
      count: onesTwosThrees,
      pct: (onesTwosThrees / totalOutcomes) * 100,
      color: 'var(--color-text-secondary)',
    },
    { label: '4s', count: fours, pct: (fours / totalOutcomes) * 100, color: 'var(--color-secondary)' },
    { label: '6s', count: sixes, pct: (sixes / totalOutcomes) * 100, color: 'var(--color-primary)' },
  ];

  return (
    <div className="py-5 space-y-8">
      {/* Manhattan Over-by-Over Chart */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Manhattan — Runs per Over
            </h3>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Markers above bars indicate wickets fallen in that over
            </p>
          </div>
          <span
            className="tabular-nums text-xs font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {oversSummary.length} {oversSummary.length === 1 ? 'over' : 'overs'}
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <svg
            width={svgWidth}
            height={chartHeight + 28}
            className="block"
            role="img"
            aria-label="Manhattan over by over runs chart"
          >
            <line
              x1="0"
              y1={chartHeight}
              x2={svgWidth}
              y2={chartHeight}
              stroke="var(--color-border-strong)"
              strokeWidth="1"
            />
            {oversSummary.map((o, i) => {
              const x = 12 + i * (barWidth + gap);
              const barH = Math.max(4, Math.round((o.runs / maxRuns) * (chartHeight - 24)));
              const y = chartHeight - barH;
              const fill =
                o.runs >= 11
                  ? 'var(--color-primary)'
                  : o.runs >= 6
                    ? 'var(--color-secondary)'
                    : 'var(--color-chart-bar-muted)';

              return (
                <g key={o.over}>
                  <rect x={x} y={y} width={barWidth} height={barH} rx="4" fill={fill} />
                  <text
                    x={x + barWidth / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fill="var(--color-text-primary)"
                    fontSize="10"
                    fontWeight="600"
                    className="tabular-nums"
                  >
                    {o.runs}
                  </text>
                  {o.wickets > 0 && (
                    <circle
                      cx={x + barWidth / 2}
                      cy={Math.max(8, y - 16)}
                      r="4"
                      fill="var(--color-danger)"
                    />
                  )}
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 16}
                    textAnchor="middle"
                    fill="var(--color-text-secondary)"
                    fontSize="10"
                    className="tabular-nums"
                  >
                    {o.over + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Scoring Distribution */}
      <div style={{ borderColor: 'var(--color-border)' }} className="pt-6 border-t">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Scoring Distribution
          </h3>
          <span className="tabular-nums text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Extras: <strong style={{ color: 'var(--color-warning)' }}>{extras}</strong>
          </span>
        </div>

        <div
          style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          className="h-3 w-full rounded-full overflow-hidden flex mb-4"
        >
          {segments.map((seg) =>
            seg.pct > 0 ? (
              <div
                key={seg.label}
                style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                title={`${seg.label}: ${seg.count}`}
              />
            ) : null
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className="kb-surface-secondary flex items-center justify-between py-2 px-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span style={{ color: 'var(--color-text-secondary)' }}>{seg.label}</span>
              </div>
              <span className="tabular-nums font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {seg.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
