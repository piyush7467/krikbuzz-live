import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Radio } from 'lucide-react';
import { Badge, Card, TeamCrest } from '../../../components/ui';

export function LiveMatchCard({ match, teamMeta = {} }) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  if (!match) return null;

  const teamAMeta = teamMeta[match.teamA] || {};
  const teamBMeta = teamMeta[match.teamB] || {};
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  const content = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Live Match
          </span>
        </div>
        <Badge tone="live">{match.status === 'live' ? 'LIVE' : match.status}</Badge>
      </div>

      <p className="text-[11px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
        {match.isSimulated ? 'Simulated T20' : 'T20'} · Innings {match.currentInnings || 1} of 2
      </p>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex flex-col items-center gap-1 min-w-[56px]">
          <TeamCrest code={teamAMeta.shortCode || match.teamA} flag={teamAMeta.flag} />
          <span className="text-xs font-bold truncate max-w-[70px]" style={{ color: 'var(--color-text-primary)' }}>
            {teamAMeta.shortCode || match.teamA}
          </span>
        </div>

        <div className="text-center tabular-nums">
          <div className="text-2xl font-bold leading-none" style={{ color: 'var(--color-text-primary)' }}>
            {runs}/{wickets}
          </div>
          <div className="text-xs font-semibold mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            ({overs} ov)
          </div>
          <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--color-primary)' }}>
            CRR {crr}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 min-w-[56px]">
          <TeamCrest code={teamBMeta.shortCode || match.teamB} flag={teamBMeta.flag} />
          <span className="text-xs font-bold truncate max-w-[70px]" style={{ color: 'var(--color-text-primary)' }}>
            {teamBMeta.shortCode || match.teamB}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile collapsible compact match strip */}
      <Card className="lg:hidden overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
          style={{ color: 'var(--color-text-primary)' }}
        >
          <span className="tabular-nums truncate">
            {teamAMeta.shortCode || match.teamA} {runs}/{wickets} ({overs}) vs{' '}
            {teamBMeta.shortCode || match.teamB}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0" style={{ color: 'var(--color-primary)' }}>
            {mobileExpanded ? 'Hide' : 'Match'}
            {mobileExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>
        {mobileExpanded && (
          <div style={{ borderColor: 'var(--color-border)' }} className="p-4 border-t">
            {content}
          </div>
        )}
      </Card>

      {/* Desktop full card */}
      <Card className="hidden lg:block p-4">{content}</Card>
    </>
  );
}

