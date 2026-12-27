import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Info, Sparkles, Target } from 'lucide-react';
import { Badge } from '../../../components/ui';

export function MatchSidebar({ match, stats }) {
  const crr = (match.score?.runRate ?? 0).toFixed(2);
  const currentOver = Math.floor((match.score?.legalBalls || 0) / 6);

  return (
    <aside className="space-y-4">
      {/* Match Info */}
      <section aria-label="Match information" className="surface-card rounded-xl p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-100 mb-3">
          <Info className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <h2>Match Info</h2>
        </div>
        <dl className="divide-y divide-slate-800/60 text-xs">
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-slate-400">Match ID</dt>
            <dd className="font-semibold text-slate-200">{match.matchId}</dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-slate-400">Format</dt>
            <dd className="font-semibold text-slate-200">
              {match.isSimulated ? 'T20 (Simulated)' : 'T20'}
            </dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-slate-400">Status</dt>
            <dd>
              <Badge tone="live">{match.status}</Badge>
            </dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <dt className="text-slate-400">Latest Sequence</dt>
            <dd className="tabular-nums font-semibold text-slate-200">#{match.lastSeq ?? 0}</dd>
          </div>
        </dl>
      </section>

      {/* Match Stats 2x2 Grid */}
      <section aria-label="Match statistics" className="surface-card rounded-xl p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-100 mb-3">
          <BarChart3 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <h2>Match Stats</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="surface-elevated rounded-lg p-3">
            <div className="text-[11px] text-slate-400">Run Rate</div>
            <div className="tabular-nums text-lg font-bold text-white mt-0.5">{crr}</div>
          </div>
          <div className="surface-elevated rounded-lg p-3">
            <div className="text-[11px] text-slate-400">Boundaries</div>
            <div className="tabular-nums text-lg font-bold text-white mt-0.5">
              {stats.boundaries}{' '}
              <span className="text-[11px] font-normal text-slate-400">
                ({stats.fours}×4, {stats.sixes}×6)
              </span>
            </div>
          </div>
          <div className="surface-elevated rounded-lg p-3">
            <div className="text-[11px] text-slate-400">Wickets</div>
            <div className="tabular-nums text-lg font-bold text-white mt-0.5">
              {match.score?.wickets ?? 0}
            </div>
          </div>
          <div className="surface-elevated rounded-lg p-3">
            <div className="text-[11px] text-slate-400">Extras</div>
            <div className="tabular-nums text-lg font-bold text-white mt-0.5">{stats.extras}</div>
          </div>
        </div>
      </section>

      {/* Quick Actions: Predictions & Ask AI */}
      <section aria-label="Interactive features" className="surface-card rounded-xl p-4 space-y-3">
        <Link
          to="/predictions"
          className="flex items-center justify-between gap-3 p-3 rounded-lg surface-elevated hover:bg-[#192844] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Target className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white">Predict Over {currentOver + 1}</div>
              <div className="text-[11px] text-slate-400 truncate">Win up to 10 points</div>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-400 shrink-0">Open →</span>
        </Link>

        <Link
          to="/ask"
          className="flex items-center justify-between gap-3 p-3 rounded-lg surface-elevated hover:bg-[#192844] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white">Ask AI Analyst</div>
              <div className="text-[11px] text-slate-400 truncate">Grounded in live stats</div>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-400 shrink-0">Ask →</span>
        </Link>
      </section>
    </aside>
  );
}

