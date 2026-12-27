import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Badge, Button, EmptyState } from '../../../components/ui';
import { getDeliveryBadge } from '../utils/matchStats';

const PAGE_SIZE = 20;

export function CommentaryFeed({ balls, stats }) {
  const [activeTab, setActiveTab] = useState('commentary'); // 'commentary' | 'scorecard'
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const orderedBalls = [...balls].reverse();
  const visibleBalls = orderedBalls.slice(0, visibleCount);
  const hasMore = orderedBalls.length > visibleCount;

  return (
    <section aria-label="Match commentary and scorecard" className="surface-card rounded-xl overflow-hidden">
      {/* Sub-tabs header */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-[#0B1222]/80">
        <div className="flex items-center gap-1" role="tablist" aria-label="Match details">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'commentary'}
            onClick={() => setActiveTab('commentary')}
            className={`min-h-[36px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'commentary'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Ball-by-Ball
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scorecard'}
            onClick={() => setActiveTab('scorecard')}
            className={`min-h-[36px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'scorecard'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Scorecard
          </button>
        </div>

        <span className="tabular-nums text-xs text-slate-400 font-medium">
          {balls.length} {balls.length === 1 ? 'delivery' : 'deliveries'}
        </span>
      </div>

      {activeTab === 'commentary' ? (
        orderedBalls.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="No deliveries yet"
            description="Live deliveries will appear here automatically."
          />
        ) : (
          <div>
            <ol className="divide-y divide-slate-800/60">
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
                    className={`px-4 py-3.5 flex items-start gap-3 transition-colors hover:bg-[#142038]/50 ${
                      isLatest ? 'bg-emerald-500/[0.04]' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center shrink-0 w-11 pt-0.5">
                      <span className="tabular-nums text-xs font-bold text-slate-200">
                        {b.over}.{b.ball}
                      </span>
                      <span
                        aria-label={badge.aria}
                        className={`mt-1.5 tabular-nums min-w-[30px] h-6 px-1.5 rounded-full border text-[11px] font-bold inline-flex items-center justify-center ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-slate-100">
                          {b.bowler || 'Bowler'} to {b.batter || 'Batter'}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {isLatest && <Badge tone="live">Latest</Badge>}
                          <span className="tabular-nums text-[11px] text-slate-500">
                            #{b.seq}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                        {b.commentary || fallbackText}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {hasMore && (
              <div className="p-3 border-t border-slate-800/80 text-center bg-[#0B1222]/50">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleCount((c) => c + 25)}
                >
                  Load older deliveries ({orderedBalls.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="p-4 space-y-6 text-xs">
          {/* Full Batting Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Batting
            </h3>
            {stats.batters.length === 0 ? (
              <p className="text-slate-500">No batting records yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/60">
                <div className="grid grid-cols-12 py-1.5 text-[11px] text-slate-400 font-semibold">
                  <span className="col-span-6">Batter</span>
                  <span className="col-span-1 text-right">R</span>
                  <span className="col-span-1 text-right">B</span>
                  <span className="col-span-1 text-right">4s</span>
                  <span className="col-span-1 text-right">6s</span>
                  <span className="col-span-2 text-right">SR</span>
                </div>
                {stats.batters.map((bat) => (
                  <div key={bat.name} className="grid grid-cols-12 py-2 items-center tabular-nums">
                    <span className="col-span-6 font-medium text-slate-100 truncate pr-2">
                      {bat.name} {bat.out ? '(out)' : ''}
                    </span>
                    <span className="col-span-1 text-right font-bold text-white">{bat.runs}</span>
                    <span className="col-span-1 text-right text-slate-300">{bat.balls}</span>
                    <span className="col-span-1 text-right text-slate-400">{bat.fours}</span>
                    <span className="col-span-1 text-right text-slate-400">{bat.sixes}</span>
                    <span className="col-span-2 text-right text-slate-300">{bat.strikeRate}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full Bowling Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Bowling
            </h3>
            {stats.bowlers.length === 0 ? (
              <p className="text-slate-500">No bowling records yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/60">
                <div className="grid grid-cols-12 py-1.5 text-[11px] text-slate-400 font-semibold">
                  <span className="col-span-5">Bowler</span>
                  <span className="col-span-2 text-right">O</span>
                  <span className="col-span-2 text-right">R</span>
                  <span className="col-span-1 text-right">W</span>
                  <span className="col-span-2 text-right">Eco</span>
                </div>
                {stats.bowlers.map((bowl) => (
                  <div key={bowl.name} className="grid grid-cols-12 py-2 items-center tabular-nums">
                    <span className="col-span-5 font-medium text-slate-100 truncate pr-2">
                      {bowl.name}
                    </span>
                    <span className="col-span-2 text-right text-slate-200">{bowl.overs}</span>
                    <span className="col-span-2 text-right text-slate-300">{bowl.runs}</span>
                    <span className="col-span-1 text-right font-bold text-emerald-400">
                      {bowl.wickets}
                    </span>
                    <span className="col-span-2 text-right text-slate-300">{bowl.economy}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

