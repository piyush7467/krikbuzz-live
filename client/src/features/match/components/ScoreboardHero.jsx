import React from 'react';
import { Badge, ScoreIndicator, TeamCrest } from '../../../components/ui';
import { getDeliveryBadge } from '../utils/matchStats';

export function ScoreboardHero({ match, balls, stats, teamMeta = {} }) {
  const recentBalls = balls.slice(-12);
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  const teamAMeta = teamMeta[match.teamA] || {};
  const teamBMeta = teamMeta[match.teamB] || {};

  return (
    <section aria-label="Live scoreboard" className="kb-scoreboard overflow-hidden">
      {/* Top Broadcast Meta Bar */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Badge tone="live">{match.status === 'live' ? 'LIVE' : match.status}</Badge>
          <span
            className="text-xs sm:text-sm font-semibold truncate"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {match.title}
          </span>
        </div>
        <div
          className="flex items-center gap-2 text-xs tabular-nums shrink-0"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {match.isSimulated && <Badge tone="neutral">Simulated</Badge>}
          <span className="font-medium">Innings {match.currentInnings || 1} of 2</span>
        </div>
      </div>

      {/* Main Score Row */}
      <div className="px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <TeamCrest code={teamAMeta.shortCode || match.teamA} flag={teamAMeta.flag} />
            <div className="min-w-0">
              <div
                className="font-bold text-sm sm:text-base truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {match.teamA}
              </div>
              <div
                className="text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: 'var(--color-primary)' }}
              >
                Batting
              </div>
            </div>
          </div>

          <div className="text-right sm:text-left">
            <ScoreIndicator runs={runs} wickets={wickets} overs={overs} />
            <div
              className="mt-1 flex items-center justify-end sm:justify-start gap-3 text-xs tabular-nums"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <span>
                CRR <strong style={{ color: 'var(--color-text-primary)' }}>{crr}</strong>
              </span>
              {stats.requiredRunRate && (
                <span>
                  RRR <strong style={{ color: 'var(--color-warning)' }}>{stats.requiredRunRate}</strong>
                </span>
              )}
              {match.targetRuns && (
                <span>
                  Target <strong style={{ color: 'var(--color-text-primary)' }}>{match.targetRuns}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Opponent */}
        <div className="hidden sm:flex items-center gap-3 justify-end">
          <div className="text-right">
            <div
              className="font-bold text-base"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {match.teamB}
            </div>
            <div
              className="text-[11px] font-medium uppercase tracking-wide"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Bowling
            </div>
          </div>
          <TeamCrest code={teamBMeta.shortCode || match.teamB} flag={teamBMeta.flag} />
        </div>
      </div>

      {/* Crease Batters & Bowler */}
      <div
        style={{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 sm:px-6 py-3.5 border-t grid grid-cols-1 md:grid-cols-12 gap-5 text-xs sm:text-sm"
      >
        <div className="md:col-span-7">
          <div
            style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}
            className="grid grid-cols-12 text-[11px] uppercase tracking-wider font-semibold pb-1.5 border-b"
          >
            <span className="col-span-6">Batters</span>
            <span className="col-span-1 text-right">R</span>
            <span className="col-span-1 text-right">B</span>
            <span className="col-span-1 text-right">4s</span>
            <span className="col-span-1 text-right">6s</span>
            <span className="col-span-2 text-right">SR</span>
          </div>
          {stats.activeBatters.length === 0 ? (
            <div className="py-2" style={{ color: 'var(--color-text-secondary)' }}>
              Waiting for batters...
            </div>
          ) : (
            <div className="kb-divide-y">
              {stats.activeBatters.map((bat, idx) => (
                <div key={bat.name} className="grid grid-cols-12 py-2 items-center tabular-nums">
                  <span
                    className="col-span-6 font-semibold truncate pr-2 flex items-center gap-1.5"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {idx === 0 && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">
                      {bat.name}
                      {idx === 0 ? ' *' : ''}
                    </span>
                  </span>
                  <span
                    className="col-span-1 text-right font-bold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {bat.runs}
                  </span>
                  <span className="col-span-1 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                    {bat.balls}
                  </span>
                  <span className="col-span-1 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                    {bat.fours}
                  </span>
                  <span className="col-span-1 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                    {bat.sixes}
                  </span>
                  <span className="col-span-2 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                    {bat.strikeRate}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="md:col-span-5 md:border-l md:pl-5"
        >
          <div
            style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}
            className="grid grid-cols-12 text-[11px] uppercase tracking-wider font-semibold pb-1.5 border-b"
          >
            <span className="col-span-5">Bowler</span>
            <span className="col-span-2 text-right">O</span>
            <span className="col-span-2 text-right">R</span>
            <span className="col-span-1 text-right">W</span>
            <span className="col-span-2 text-right">Eco</span>
          </div>
          {!stats.currentBowler ? (
            <div className="py-2" style={{ color: 'var(--color-text-secondary)' }}>
              Waiting for bowler...
            </div>
          ) : (
            <div className="grid grid-cols-12 py-2 items-center tabular-nums">
              <span
                className="col-span-5 font-semibold truncate pr-2"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {stats.currentBowler.name}
              </span>
              <span className="col-span-2 text-right" style={{ color: 'var(--color-text-primary)' }}>
                {stats.currentBowler.overs}
              </span>
              <span className="col-span-2 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                {stats.currentBowler.runs}
              </span>
              <span
                className="col-span-1 text-right font-bold"
                style={{ color: 'var(--color-primary)' }}
              >
                {stats.currentBowler.wickets}
              </span>
              <span className="col-span-2 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                {stats.currentBowler.economy}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Recent Deliveries Strip */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 sm:px-6 py-2.5 border-t flex items-center gap-3"
      >
        <span
          className="text-[11px] uppercase tracking-wider font-semibold shrink-0"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Recent
        </span>
        {recentBalls.length === 0 ? (
          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Waiting for first delivery...
          </span>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {recentBalls.map((b, idx) => {
              const badge = getDeliveryBadge(b);
              const isNewest = idx === recentBalls.length - 1;
              return (
                <span
                  key={b.seq}
                  style={badge.style}
                  title={`Over ${b.over}.${b.ball}: ${badge.aria}`}
                  aria-label={`Over ${b.over}.${b.ball}, ${badge.aria}`}
                  className={`tabular-nums shrink-0 min-w-[28px] h-7 px-1.5 rounded-full border text-xs font-bold inline-flex items-center justify-center ${
                    isNewest ? 'kb-ball-pop' : ''
                  }`}
                >
                  {badge.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
