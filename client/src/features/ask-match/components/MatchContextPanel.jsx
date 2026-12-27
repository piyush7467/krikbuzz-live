import React from 'react';
import { Activity, Radio, TrendingUp, User } from 'lucide-react';
import { Badge, Card, EmptyState, TeamCrest } from '../../../components/ui';

export function MatchContextPanel({ match, stats, connectionStatus, teamMeta = {} }) {
  if (!match) {
    return (
      <Card className="p-4">
        <EmptyState
          icon={Activity}
          title="Match context unavailable"
          description="Live match statistics will appear here once connected."
        />
      </Card>
    );
  }

  const teamAMeta = teamMeta[match.teamA] || {};
  const teamBMeta = teamMeta[match.teamB] || {};
  const crr = (match.score?.runRate ?? 0).toFixed(2);
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const ballsRemaining = Math.max(0, 120 - (match.score?.legalBalls || 0));

  return (
    <aside aria-label="Live Match Context" className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <Radio
                className="w-4 h-4"
                style={{ color: 'var(--color-primary)' }}
                aria-hidden="true"
              />
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Live Match Context
              </h2>
            </div>
            <p className="text-[11px] mt-0.5 tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
              {match.isSimulated ? 'Simulated T20' : 'T20'} · Innings {match.currentInnings || 1} of 2
            </p>
          </div>
          <Badge tone={connectionStatus === 'live' ? 'live' : 'warning'}>
            {connectionStatus === 'live' ? 'LIVE' : connectionStatus}
          </Badge>
        </div>

        {/* Centered Scoreboard Summary */}
        <div className="flex items-center justify-between gap-2 py-2">
          <div className="flex flex-col items-center gap-1.5 min-w-[68px]">
            <TeamCrest code={teamAMeta.shortCode || match.teamA} flag={teamAMeta.flag} />
            <span
              className="text-xs font-bold text-center truncate max-w-[80px]"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {teamAMeta.shortCode || match.teamA}
            </span>
          </div>

          <div className="text-center tabular-nums">
            <div
              className="text-3xl font-bold tracking-tight leading-none"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {runs}/{wickets}
            </div>
            <div
              className="text-xs font-semibold mt-1"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              ({overs} ov)
            </div>
            <div
              className="text-xs font-semibold mt-0.5"
              style={{ color: 'var(--color-primary)' }}
            >
              CRR {crr}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 min-w-[68px]">
            <TeamCrest code={teamBMeta.shortCode || match.teamB} flag={teamBMeta.flag} />
            <span
              className="text-xs font-bold text-center truncate max-w-[80px]"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {teamBMeta.shortCode || match.teamB}
            </span>
          </div>
        </div>

        {/* Key Players */}
        <div style={{ borderColor: 'var(--color-border)' }} className="pt-4 border-t space-y-2.5">
          <div className="flex items-center gap-1.5">
            <User className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Key Players
            </h3>
          </div>

          <ul className="kb-divide-y text-sm tabular-nums">
            {stats.activeBatters.map((bat, idx) => (
              <li key={bat.name} className="py-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      color: 'var(--color-primary)',
                    }}
                    className="w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
                  >
                    {bat.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  <span
                    className="font-semibold truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {bat.name}
                    {idx === 0 ? ' *' : ''}
                  </span>
                </span>
                <span style={{ color: 'var(--color-text-primary)' }} className="font-semibold shrink-0">
                  {bat.runs} <span style={{ color: 'var(--color-text-secondary)' }}>({bat.balls})</span>
                </span>
              </li>
            ))}

            {stats.currentBowler && (
              <li className="py-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-primary)',
                    }}
                    className="w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
                  >
                    {stats.currentBowler.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  <span
                    className="font-semibold truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {stats.currentBowler.name}
                  </span>
                </span>
                <span style={{ color: 'var(--color-text-primary)' }} className="font-semibold shrink-0">
                  {stats.currentBowler.overs} - {stats.currentBowler.runs} - {stats.currentBowler.wickets}
                </span>
              </li>
            )}
          </ul>
        </div>

        {/* Match Stats */}
        <div style={{ borderColor: 'var(--color-border)' }} className="pt-4 border-t space-y-2.5">
          <h3 className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Match Stats
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-xs">
            <div className="kb-surface-secondary p-2.5">
              <div className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Run Rate
              </div>
              <div
                className="tabular-nums font-bold text-base mt-0.5"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {crr}
              </div>
            </div>
            <div className="kb-surface-secondary p-2.5">
              <div className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Wickets
              </div>
              <div
                className="tabular-nums font-bold text-base mt-0.5"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {wickets}
              </div>
            </div>
            <div className="kb-surface-secondary p-2.5">
              <div className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Boundaries
              </div>
              <div
                className="tabular-nums font-bold text-base mt-0.5"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {stats.boundaries}
              </div>
              <div className="text-[10px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                ({stats.fours}×4, {stats.sixes}×6)
              </div>
            </div>
            <div className="kb-surface-secondary p-2.5">
              <div className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Extras
              </div>
              <div
                className="tabular-nums font-bold text-base mt-0.5"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {stats.extras}
              </div>
            </div>
          </div>
        </div>

        {/* Grounded Quick Insight */}
        <div
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'rgba(23, 107, 69, 0.2)',
            borderRadius: 'var(--radius-sm)',
          }}
          className="p-3.5 border space-y-1"
        >
          <div className="flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>Quick Insight</span>
          </div>
          <p className="text-sm leading-relaxed tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
            {match.teamA} are scoring at <strong>{crr} RPO</strong> with{' '}
            <strong>{ballsRemaining}</strong> legal balls remaining in this T20 innings.
          </p>
        </div>
      </Card>
    </aside>
  );
}
