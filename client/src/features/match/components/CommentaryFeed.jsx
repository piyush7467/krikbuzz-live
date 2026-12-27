import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Badge, Button, EmptyState, Tabs } from '../../../components/ui';
import { getDeliveryBadge } from '../utils/matchStats';
import { StatsView } from './StatsView';
import { SquadsView } from './SquadsView';

const PAGE_SIZE = 20;

export function CommentaryFeed({ match, balls, stats, squads }) {
  const [activeTab, setActiveTab] = useState('commentary');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const orderedBalls = [...balls].reverse();
  const visibleBalls = orderedBalls.slice(0, visibleCount);
  const hasMore = orderedBalls.length > visibleCount;

  const tabs = [
    { id: 'commentary', label: 'Commentary' },
    { id: 'scorecard', label: 'Scorecard' },
    { id: 'stats', label: 'Stats' },
    { id: 'squads', label: 'Squads' },
  ];

  return (
    <section aria-label="Match feed and analytics">
      {/* Clean Sub-Navigation Tabs */}
      <div
        style={{ borderColor: 'var(--color-border)' }}
        className="border-b flex flex-wrap items-center justify-between gap-2 pb-1"
      >
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} ariaLabel="Match views" />

        <span
          className="tabular-nums text-xs font-medium px-1"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {balls.length} {balls.length === 1 ? 'delivery' : 'deliveries'}
        </span>
      </div>

      {/* Tab Content */}
      {activeTab === 'commentary' && (
        orderedBalls.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="No deliveries yet"
            description="Live deliveries will appear here automatically."
          />
        ) : (
          <div>
            <ol className="kb-divide-y">
              {visibleBalls.map((b, index) => {
                const badge = getDeliveryBadge(b);
                const isLatest = index === 0;
                const fallbackText = b.wicket
                  ? `OUT! ${b.batter || 'Batter'} is out (${(b.dismissalType || 'out').replace('_', ' ')}) to ${b.bowler || 'Bowler'}.`
                  : `${b.runs} run${b.runs === 1 ? '' : 's'}${
                      b.extraType && b.extraType !== 'none'
                        ? ` (${b.extraType.replace('_', ' ')})`
                        : ''
                    }.`;

                return (
                  <li
                    key={b.seq}
                    style={{
                      backgroundColor: isLatest ? 'var(--color-accent-subtle)' : 'transparent',
                    }}
                    className={`py-3.5 px-2.5 sm:px-3.5 flex items-start gap-3.5 transition-colors rounded-[var(--radius-sm)] ${
                      isLatest ? 'kb-ball-pop' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center shrink-0 w-11 pt-0.5">
                      <span
                        className="tabular-nums text-xs font-bold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {b.over}.{b.ball}
                      </span>
                      <span
                        style={badge.style}
                        aria-label={badge.aria}
                        className="mt-1.5 tabular-nums min-w-[30px] h-6 px-1.5 rounded-full border text-[11px] font-bold inline-flex items-center justify-center"
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-sm sm:text-[15px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {b.bowler || 'Bowler'} to {b.batter || 'Batter'}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {isLatest && <Badge tone="live">Latest</Badge>}
                          <span
                            className="tabular-nums text-xs"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            #{b.seq}
                          </span>
                        </div>
                      </div>
                      <p
                        className="text-sm sm:text-[15px] mt-1 leading-relaxed"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {b.commentary || fallbackText}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {hasMore && (
              <div
                style={{ borderColor: 'var(--color-border)' }}
                className="py-4 text-center border-t"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleCount((c) => c + 25)}
                >
                  Show older deliveries ({orderedBalls.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </div>
        )
      )}

      {activeTab === 'scorecard' && (
        <div className="py-5 space-y-8 text-xs">
          <div>
            <h3
              className="text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Batting — {match.teamA}
            </h3>
            {stats.batters.length === 0 ? (
              <p style={{ color: 'var(--color-text-secondary)' }}>No batting records yet.</p>
            ) : (
              <div className="kb-divide-y">
                <div
                  style={{ color: 'var(--color-text-secondary)' }}
                  className="grid grid-cols-12 py-2 text-[11px] font-semibold"
                >
                  <span className="col-span-6">Batter</span>
                  <span className="col-span-1 text-right">R</span>
                  <span className="col-span-1 text-right">B</span>
                  <span className="col-span-1 text-right">4s</span>
                  <span className="col-span-1 text-right">6s</span>
                  <span className="col-span-2 text-right">SR</span>
                </div>
                {stats.batters.map((bat) => (
                  <div key={bat.name} className="grid grid-cols-12 py-2.5 items-center tabular-nums">
                    <span
                      className="col-span-6 font-semibold truncate pr-2"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {bat.name}{' '}
                      <span
                        className="font-normal"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {bat.out ? 'out' : 'not out'}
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

          <div>
            <h3
              className="text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Bowling — {match.teamB}
            </h3>
            {stats.bowlers.length === 0 ? (
              <p style={{ color: 'var(--color-text-secondary)' }}>No bowling records yet.</p>
            ) : (
              <div className="kb-divide-y">
                <div
                  style={{ color: 'var(--color-text-secondary)' }}
                  className="grid grid-cols-12 py-2 text-[11px] font-semibold"
                >
                  <span className="col-span-5">Bowler</span>
                  <span className="col-span-2 text-right">O</span>
                  <span className="col-span-2 text-right">R</span>
                  <span className="col-span-1 text-right">W</span>
                  <span className="col-span-2 text-right">Eco</span>
                </div>
                {stats.bowlers.map((bowl) => (
                  <div key={bowl.name} className="grid grid-cols-12 py-2.5 items-center tabular-nums">
                    <span
                      className="col-span-5 font-semibold truncate pr-2"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {bowl.name}
                    </span>
                    <span className="col-span-2 text-right" style={{ color: 'var(--color-text-primary)' }}>
                      {bowl.overs}
                    </span>
                    <span className="col-span-2 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                      {bowl.runs}
                    </span>
                    <span
                      className="col-span-1 text-right font-bold"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {bowl.wickets}
                    </span>
                    <span className="col-span-2 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                      {bowl.economy}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stats' && <StatsView stats={stats} />}

      {activeTab === 'squads' && <SquadsView match={match} squads={squads} />}
    </section>
  );
}
