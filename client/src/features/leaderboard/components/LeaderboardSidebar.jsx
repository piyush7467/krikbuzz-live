import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Radio, Target, Trophy, XCircle } from 'lucide-react';
import { Badge, Card, TeamCrest } from '../../../components/ui';

export function LeaderboardSidebar({ match, teamMeta = {} }) {
  const teamAMeta = teamMeta[match?.teamA] || {};
  const teamBMeta = teamMeta[match?.teamB] || {};
  const runs = match?.score?.runs ?? 0;
  const wickets = match?.score?.wickets ?? 0;
  const overs = match?.score?.overs ?? '0.0';
  const crr = (match?.score?.runRate ?? 0).toFixed(2);

  return (
    <aside aria-label="Match and scoring info" className="space-y-4">
      {/* Live Match Card */}
      {match && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h2 className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Live Match
              </h2>
            </div>
            <Badge tone="live">{match.status === 'live' ? 'LIVE' : match.status}</Badge>
          </div>

          <p className="text-[11px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
            {match.isSimulated ? 'Simulated T20' : 'T20'} · Innings {match.currentInnings || 1} of 2
          </p>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex flex-col items-center gap-1 min-w-[54px]">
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

            <div className="flex flex-col items-center gap-1 min-w-[54px]">
              <TeamCrest code={teamBMeta.shortCode || match.teamB} flag={teamBMeta.flag} />
              <span className="text-xs font-bold truncate max-w-[70px]" style={{ color: 'var(--color-text-primary)' }}>
                {teamBMeta.shortCode || match.teamB}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Scoring Rules */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h2 className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Scoring Rules
          </h2>
        </div>

        <ul className="space-y-2 text-xs">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--color-success)' }} aria-hidden="true" />
            <span style={{ color: 'var(--color-text-primary)' }}>
              <strong className="tabular-nums">+10 pts</strong> Exact bucket (0–5, 6–10, 11+)
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--color-secondary)' }} aria-hidden="true" />
            <span style={{ color: 'var(--color-text-primary)' }}>
              <strong className="tabular-nums">+3 pts</strong> Adjacent bucket
            </span>
          </li>
          <li className="flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--color-danger)' }} aria-hidden="true" />
            <span style={{ color: 'var(--color-text-secondary)' }}>
              <strong className="tabular-nums">0 pts</strong> Otherwise
            </span>
          </li>
          <li className="flex items-start gap-2 pt-1 border-t kb-divider">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--color-text-secondary)' }} aria-hidden="true" />
            <span style={{ color: 'var(--color-text-secondary)' }}>
              Submit before the target over starts. Standings are for the selected match.
            </span>
          </li>
        </ul>
      </Card>

      {/* Make Your Next Prediction CTA */}
      <div
        style={{
          backgroundColor: 'var(--color-accent)',
          borderColor: 'rgba(23, 107, 69, 0.25)',
          borderRadius: 'var(--radius-md)',
        }}
        className="border p-4 space-y-3"
      >
        <div className="flex items-start gap-2.5">
          <Target className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Make your next prediction!
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              Head to Predictions and earn points on the next over.
            </p>
          </div>
        </div>

        <Link
          to={`/matches/${match?.matchId || 'demo'}/predictions`}
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
            borderRadius: 'var(--radius-sm)',
          }}
          className="kb-focus min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-4 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <span>Predict Now</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

