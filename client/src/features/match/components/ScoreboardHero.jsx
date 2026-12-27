import React from 'react';
import { Badge, TeamCrest } from '../../../components/ui';
import { getDeliveryBadge } from '../utils/matchStats';

export function ScoreboardHero({ match, balls, stats }) {
  const recentBalls = balls.slice(-12);
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  return (
    <section aria-label="Live scoreboard" className="scoreboard-banner rounded-xl overflow-hidden">
      {/* Header strip */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-[#0B1222]/80">
        <div className="flex items-center gap-2 min-w-0">
          <Badge tone="live">{match.status === 'live' ? 'LIVE' : match.status}</Badge>
          <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">
            {match.title}
          </span>
        </div>
        <span className="text-xs text-slate-400 font-medium tabular-nums shrink-0">
          Innings {match.currentInnings || 1} of 2
        </span>
      </div>

      {/* Main Score Row */}
      <div className="px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <TeamCrest code={match.teamA} accent="emerald" />
          <span className="font-bold text-sm sm:text-base text-white truncate">
            {match.teamA}
          </span>
        </div>

        <div className="text-center shrink-0">
          <div className="flex items-baseline justify-center gap-2">
            <span className="tabular-nums text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              {runs}/{wickets}
            </span>
            <span className="tabular-nums text-sm sm:text-lg font-semibold text-emerald-400">
              ({overs} ov)
            </span>
          </div>
          <div className="mt-1 flex items-center justify-center gap-3 text-xs text-slate-400 tabular-nums">
            <span>
              CRR <strong className="text-slate-200">{crr}</strong>
            </span>
            {stats.requiredRunRate && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  RRR <strong className="text-amber-300">{stats.requiredRunRate}</strong>
                </span>
              </>
            )}
            {match.targetRuns && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Target <strong className="text-slate-200">{match.targetRuns}</strong>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 min-w-0 justify-end">
          <span className="font-bold text-sm sm:text-base text-slate-200 truncate text-right">
            {match.teamB}
          </span>
          <TeamCrest code={match.teamB} accent="sky" />
        </div>
      </div>

      {/* Active Batters & Bowler Stats Strip */}
      <div className="px-4 sm:px-6 py-3 border-t border-slate-800/80 bg-[#0A101E]/70 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
        {/* Batters */}
        <div className="md:col-span-7">
          <div className="grid grid-cols-12 text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-800/60">
            <span className="col-span-6">Batters</span>
            <span className="col-span-1 text-right">R</span>
            <span className="col-span-1 text-right">B</span>
            <span className="col-span-1 text-right">4s</span>
            <span className="col-span-1 text-right">6s</span>
            <span className="col-span-2 text-right">SR</span>
          </div>
          {stats.activeBatters.length === 0 ? (
            <div className="py-2 text-slate-500">Waiting for batters...</div>
          ) : (
            <div className="divide-y divide-slate-800/40">
              {stats.activeBatters.map((bat, idx) => (
                <div key={bat.name} className="grid grid-cols-12 py-1.5 items-center tabular-nums">
                  <span className="col-span-6 font-medium text-slate-100 truncate pr-2 flex items-center gap-1.5">
                    {idx === 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {bat.name}
                      {idx === 0 ? ' *' : ''}
                    </span>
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

        {/* Current Bowler */}
        <div className="md:col-span-5 md:border-l md:border-slate-800/70 md:pl-4">
          <div className="grid grid-cols-12 text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-800/60">
            <span className="col-span-5">Bowler</span>
            <span className="col-span-2 text-right">O</span>
            <span className="col-span-2 text-right">R</span>
            <span className="col-span-1 text-right">W</span>
            <span className="col-span-2 text-right">Eco</span>
          </div>
          {!stats.currentBowler ? (
            <div className="py-2 text-slate-500">Waiting for bowler...</div>
          ) : (
            <div className="grid grid-cols-12 py-1.5 items-center tabular-nums">
              <span className="col-span-5 font-medium text-slate-100 truncate pr-2">
                {stats.currentBowler.name}
              </span>
              <span className="col-span-2 text-right text-slate-200">
                {stats.currentBowler.overs}
              </span>
              <span className="col-span-2 text-right text-slate-300">
                {stats.currentBowler.runs}
              </span>
              <span className="col-span-1 text-right font-bold text-emerald-400">
                {stats.currentBowler.wickets}
              </span>
              <span className="col-span-2 text-right text-slate-300">
                {stats.currentBowler.economy}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Recent Deliveries Strip */}
      <div className="px-4 sm:px-6 py-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-[#0C1425]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold shrink-0">
            Recent
          </span>
          {recentBalls.length === 0 ? (
            <span className="text-xs text-slate-500">Waiting for first delivery...</span>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {recentBalls.map((b) => {
                const badge = getDeliveryBadge(b);
                return (
                  <span
                    key={b.seq}
                    title={`Over ${b.over}.${b.ball}: ${badge.aria}`}
                    aria-label={`Over ${b.over}.${b.ball}, ${badge.aria}`}
                    className={`tabular-nums shrink-0 min-w-[30px] h-7 px-1.5 rounded-full border text-xs font-bold inline-flex items-center justify-center ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="hidden sm:block text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-md tabular-nums shrink-0">
          {match.teamA} {runs}/{wickets} ({overs} ov)
        </div>
      </div>
    </section>
  );
}

