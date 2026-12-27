import React from 'react';
import { Radio } from 'lucide-react';
import { Badge, Card, TeamCrest } from '../../../components/ui';

export function LiveMatchBanner({ match, teamMeta = {} }) {
  if (!match) return null;

  const teamAMeta = teamMeta[match.teamA] || {};
  const teamBMeta = teamMeta[match.teamB] || {};
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  return (
    <Card className="p-4 sm:p-5 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Live Match
          </span>
          <span className="text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
            · {match.isSimulated ? 'Simulated T20' : 'T20'} · Innings {match.currentInnings || 1} of 2
          </span>
        </div>
        <Badge tone="live">{match.status === 'live' ? 'LIVE' : match.status}</Badge>
      </div>

      <div className="flex items-center justify-between sm:justify-start gap-6 sm:gap-10 py-2">
        <div className="flex flex-col items-center gap-1.5 min-w-[68px]">
          <TeamCrest code={teamAMeta.shortCode || match.teamA} flag={teamAMeta.flag} />
          <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {teamAMeta.shortCode || match.teamA}
          </span>
        </div>

        <div className="text-center tabular-nums">
          <div className="text-3xl font-bold leading-none" style={{ color: 'var(--color-text-primary)' }}>
            {runs}/{wickets}
          </div>
          <div className="text-xs font-semibold mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            ({overs} ov)
          </div>
          <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--color-primary)' }}>
            CRR {crr}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 min-w-[68px]">
          <TeamCrest code={teamBMeta.shortCode || match.teamB} flag={teamBMeta.flag} />
          <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {teamBMeta.shortCode || match.teamB}
          </span>
        </div>
      </div>

      {/* Subtle cricket batter silhouette accent on desktop */}
      <div
        className="hidden sm:block absolute right-4 bottom-0 opacity-10 pointer-events-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 90 100" className="w-24 h-24" fill="var(--color-primary)">
          <circle cx="46" cy="18" r="8" />
          <path d="M38 30 L56 30 L62 58 L54 96 L45 96 L42 64 L32 96 L24 96 L32 56 Z" />
          <path d="M56 32 L78 10 L82 14 L60 38 Z" />
        </svg>
      </div>
    </Card>
  );
}

