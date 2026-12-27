import React, { useState } from 'react';
import { Check, Heart } from 'lucide-react';
import { Card } from '../../../components/ui';

export function FollowTeamsPanel({ teams, followedTeams, onToggleTeam }) {
  const [expanded, setExpanded] = useState(false);

  if (!teams || teams.length === 0) return null;

  const visibleTeams = expanded ? teams : teams.slice(0, 6);

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Follow Your Teams
          </h3>
        </div>
        {followedTeams.length > 0 && (
          <span className="tabular-nums text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
            {followedTeams.length} selected
          </span>
        )}
      </div>

      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
        Select teams to filter your Match Centre feed.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {visibleTeams.map((t) => {
          const isFollowed = followedTeams.includes(t.shortCode);
          return (
            <button
              key={t.shortCode}
              type="button"
              onClick={() => onToggleTeam(t.shortCode)}
              aria-pressed={isFollowed}
              style={{
                backgroundColor: isFollowed ? 'var(--color-accent)' : 'var(--color-surface-secondary)',
                borderColor: isFollowed ? 'var(--color-primary)' : 'var(--color-border)',
                color: isFollowed ? 'var(--color-primary)' : 'var(--color-text-primary)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus flex items-center justify-between gap-1.5 px-2.5 py-2 border text-left cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base leading-none shrink-0">{t.flag}</span>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{t.shortCode}</div>
                  <div className="text-[10px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                    {t.name}
                  </div>
                </div>
              </div>
              {isFollowed && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {teams.length > 6 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs font-semibold hover:underline cursor-pointer"
          style={{ color: 'var(--color-primary)' }}
        >
          {expanded ? 'Show fewer teams' : `Show all ${teams.length} teams`}
        </button>
      )}
    </Card>
  );
}
