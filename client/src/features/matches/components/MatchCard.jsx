import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Badge, Card, TeamCrest } from '../../../components/ui';

export function MatchStatusBadge({ status, isSimulated }) {
  const isLive = status === 'live';
  const isCompleted = status === 'completed';

  return (
    <div className="flex items-center gap-1.5">
      <Badge tone={isLive ? 'live' : isCompleted ? 'neutral' : 'warning'}>
        {isLive ? 'LIVE' : isCompleted ? 'RESULT' : 'UPCOMING'}
      </Badge>
      <Badge tone="neutral">{isSimulated ? 'Simulated' : 'Official'}</Badge>
    </div>
  );
}

export function TeamIdentity({ name, shortCode, flag }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <TeamCrest code={shortCode || name} flag={flag} />
      <div className="min-w-0">
        <div
          className="text-xs sm:text-sm font-bold truncate"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {shortCode || name}
        </div>
        <div
          className="text-[11px] truncate"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {name}
        </div>
      </div>
    </div>
  );
}

export function MatchScore({ match }) {
  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  if (match.status === 'scheduled') {
    return (
      <div className="text-center tabular-nums">
        <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
          vs
        </div>
        <div className="text-xs font-semibold mt-1" style={{ color: 'var(--color-primary)' }}>
          {match.scheduledAt
            ? new Date(match.scheduledAt).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Time TBD'}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center tabular-nums">
      <div
        className="text-xl sm:text-2xl font-bold leading-none"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {runs}/{wickets}
      </div>
      <div
        className="text-[11px] font-semibold mt-1"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        ({overs} ov) · Inn {match.currentInnings || 1}
      </div>
      {match.status === 'live' && (
        <div
          className="text-[11px] font-semibold mt-0.5"
          style={{ color: 'var(--color-primary)' }}
        >
          CRR {crr}
        </div>
      )}
    </div>
  );
}

export function MatchMeta({ match }) {
  const isUpcoming = match.status === 'scheduled';
  return (
    <div
      className="flex items-center gap-1.5 text-xs min-w-0"
      style={{ color: 'var(--color-text-secondary)' }}
    >
      {isUpcoming ? (
        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">{match.venue || 'Krikbuzz Arena'}</span>
    </div>
  );
}

export function MatchResultSummary({ match }) {
  if (match.status !== 'completed' || !match.result) return null;
  return (
    <div
      style={{
        backgroundColor: 'var(--color-accent)',
        color: 'var(--color-primary)',
        borderRadius: 'var(--radius-sm)',
      }}
      className="px-3 py-1.5 text-xs font-semibold text-center truncate"
    >
      {match.result}
    </div>
  );
}

export function MatchCardAction({ match }) {
  const label =
    match.status === 'live'
      ? 'View Match'
      : match.status === 'completed'
        ? 'View Scorecard'
        : 'View Details';

  return (
    <Link
      to={`/matches/${match.matchId}`}
      style={{
        backgroundColor: match.status === 'live' ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
        color: match.status === 'live' ? 'var(--color-text-inverse)' : 'var(--color-primary)',
        borderColor: match.status === 'live' ? 'var(--color-primary)' : 'var(--color-border-strong)',
        borderRadius: 'var(--radius-sm)',
      }}
      className="kb-focus min-h-[36px] border inline-flex items-center gap-1.5 px-3 text-xs font-semibold hover:opacity-90 shrink-0"
    >
      <span className="kb-focus-text">{label}</span>
      <ArrowRight className="w-3.5 h-3.5 kb-card-arrow" aria-hidden="true" />
    </Link>
  );
}

export function MatchCard({ match, teamMeta = {}, index = 0 }) {
  const metaA = teamMeta[match.teamA] || teamMeta[match.teamACode] || {};
  const metaB = teamMeta[match.teamB] || teamMeta[match.teamBCode] || {};

  return (
    <Card
      style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
      className="p-4 flex flex-col justify-between gap-3.5 kb-card-interactive kb-stagger-item"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MatchStatusBadge status={match.status} isSimulated={match.isSimulated} />
        <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
          {match.format || 'T20'} · {match.competition || 'International'}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 py-1">
        <TeamIdentity
          name={match.teamA}
          shortCode={metaA.shortCode || match.teamACode}
          flag={metaA.flag}
        />
        <MatchScore match={match} />
        <TeamIdentity
          name={match.teamB}
          shortCode={metaB.shortCode || match.teamBCode}
          flag={metaB.flag}
        />
      </div>

      <MatchResultSummary match={match} />

      <div
        style={{ borderColor: 'var(--color-border)' }}
        className="pt-2.5 border-t flex items-center justify-between gap-2"
      >
        <MatchMeta match={match} />
        <MatchCardAction match={match} />
      </div>
    </Card>
  );
}

