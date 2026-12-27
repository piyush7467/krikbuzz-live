import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Compass, MessageSquare, Target, Trophy } from 'lucide-react';
import { Badge, Card } from '../../../components/ui';
import { FollowTeamsPanel } from './FollowTeamsPanel';

export function MatchSidebar({
  upcomingMatches,
  completedMatches,
  teams,
  teamMeta,
  followedTeams,
  onToggleTeam,
  primaryMatchId = 'demo',
}) {
  return (
    <aside aria-label="Match centre sidebar" className="space-y-4">
      {/* A. Upcoming Fixtures Compact List */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Upcoming Fixtures
          </h3>
        </div>

        {upcomingMatches.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            No upcoming fixtures scheduled yet.
          </p>
        ) : (
          <ul className="kb-divide-y">
            {upcomingMatches.slice(0, 4).map((m) => (
              <li key={m.matchId} className="py-2.5">
                <Link
                  to={`/matches/${m.matchId}`}
                  className="flex items-center justify-between gap-2 hover:opacity-80"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {teamMeta[m.teamA]?.flag || ''} {m.teamACode || m.teamA} vs{' '}
                      {teamMeta[m.teamB]?.flag || ''} {m.teamBCode || m.teamB}
                    </div>
                    <div className="text-[11px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                      {m.format || 'T20'} ·{' '}
                      {m.scheduledAt
                        ? new Date(m.scheduledAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Time TBD'}
                    </div>
                  </div>
                  <Badge tone="neutral">{m.format || 'T20'}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* B. Recent Results Compact List */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Recent Results
          </h3>
        </div>

        {completedMatches.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            No completed results yet.
          </p>
        ) : (
          <ul className="kb-divide-y">
            {completedMatches.slice(0, 4).map((m) => (
              <li key={m.matchId} className="py-2.5">
                <Link
                  to={`/matches/${m.matchId}`}
                  className="flex items-center justify-between gap-2 hover:opacity-80"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {m.teamACode || m.teamA} vs {m.teamBCode || m.teamB}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--color-primary)' }}>
                      {m.result || 'Completed'}
                    </div>
                  </div>
                  <Badge tone="neutral">{m.format || 'T20'}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* C. Follow Your Teams */}
      <FollowTeamsPanel
        teams={teams}
        followedTeams={followedTeams}
        onToggleTeam={onToggleTeam}
      />

      {/* D. Quick Actions */}
      <Card className="p-4 space-y-2.5">
        <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <Link
            to={`/matches/${primaryMatchId}/predictions`}
            className="kb-surface-secondary px-3 py-2.5 flex items-center gap-2 font-semibold hover:opacity-85"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <Target className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span>Predict</span>
          </Link>
          <Link
            to={`/matches/${primaryMatchId}/leaderboard`}
            className="kb-surface-secondary px-3 py-2.5 flex items-center gap-2 font-semibold hover:opacity-85"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span>Rankings</span>
          </Link>
          <Link
            to={`/matches/${primaryMatchId}/fan-zone`}
            className="kb-surface-secondary px-3 py-2.5 flex items-center gap-2 font-semibold hover:opacity-85"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span>Fan Zone</span>
          </Link>
          <Link
            to={`/matches/${primaryMatchId}/ask`}
            className="kb-surface-secondary px-3 py-2.5 flex items-center gap-2 font-semibold hover:opacity-85"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span>Ask AI</span>
          </Link>
        </div>
      </Card>
    </aside>
  );
}

