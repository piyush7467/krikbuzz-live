import React from 'react';
import { Users } from 'lucide-react';
import { Badge, EmptyState } from '../../../components/ui';

export function SquadsView({ match, squads }) {
  const teamAPlayers = squads?.teamAPlayers || [];
  const teamBPlayers = squads?.teamBPlayers || [];

  if (teamAPlayers.length === 0 && teamBPlayers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Squads loading"
        description="Playing XI rosters for both teams will appear here."
      />
    );
  }

  const renderRoster = (teamName, players) => (
    <div>
      <div
        style={{ borderColor: 'var(--color-border)' }}
        className="flex items-center justify-between mb-3 pb-2 border-b"
      >
        <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {teamName}
        </h3>
        <span
          className="tabular-nums text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {players.length} players
        </span>
      </div>
      <ul className="kb-divide-y">
        {players.map((p) => (
          <li key={p._id || p.fullName} className="py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {p.imageUrl ? (
                <img
                  src={p.imageUrl}
                  alt={p.fullName}
                  style={{ borderColor: 'var(--color-border-strong)' }}
                  className="w-8 h-8 rounded-full object-cover border shrink-0"
                />
              ) : (
                <div
                  style={{
                    backgroundColor: 'var(--color-accent)',
                    color: 'var(--color-primary)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="w-8 h-8 rounded-full border flex items-center justify-center text-[11px] font-bold shrink-0"
                >
                  {p.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div
                  className="text-sm font-semibold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {p.fullName}
                </div>
                <div
                  className="text-[11px] truncate"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {p.battingStyle}
                  {p.bowlingStyle && p.bowlingStyle !== 'None' ? ` · ${p.bowlingStyle}` : ''}
                </div>
              </div>
            </div>
            <Badge tone="neutral" className="shrink-0">
              {p.role}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="py-5 grid grid-cols-1 md:grid-cols-2 gap-8">
      {renderRoster(match.teamA, teamAPlayers)}
      {renderRoster(match.teamB, teamBPlayers)}
    </div>
  );
}
