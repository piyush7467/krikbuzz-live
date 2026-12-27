import React from 'react';
import { Award, Crown, Medal } from 'lucide-react';
import { Badge } from '../../../components/ui';

export function LeaderboardTable({ rows, currentUserId }) {
  return (
    <div className="overflow-x-auto">
      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-secondary)',
        }}
        className="grid grid-cols-12 px-4 sm:px-5 py-2.5 border-b text-xs uppercase tracking-wider font-semibold"
      >
        <span className="col-span-2">Rank</span>
        <span className="col-span-7">Fan</span>
        <span className="col-span-3 text-right">Points</span>
      </div>

      <ol className="kb-divide-y">
        {rows.map((entry) => {
          const isMe = Boolean(currentUserId && entry.userId === currentUserId);
          const initials = (entry.name || 'F')
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <li
              key={entry.userId}
              style={{
                backgroundColor: isMe ? 'var(--color-accent-subtle)' : 'transparent',
              }}
              className="grid grid-cols-12 px-4 sm:px-5 py-3.5 items-center text-sm"
            >
              <div className="col-span-2 flex items-center gap-1.5 tabular-nums font-bold">
                {entry.rank === 1 && (
                  <Crown className="w-4 h-4 shrink-0" style={{ color: 'var(--color-gold)' }} aria-hidden="true" />
                )}
                {entry.rank === 2 && (
                  <Medal className="w-4 h-4 shrink-0" style={{ color: 'var(--color-silver)' }} aria-hidden="true" />
                )}
                {entry.rank === 3 && (
                  <Award className="w-4 h-4 shrink-0" style={{ color: 'var(--color-bronze)' }} aria-hidden="true" />
                )}
                <span style={{ color: 'var(--color-text-primary)' }}>#{entry.rank}</span>
              </div>

              <div className="col-span-7 flex items-center gap-2.5 min-w-0 pr-2">
                <span
                  style={{
                    backgroundColor: isMe ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
                    color: isMe ? 'var(--color-text-inverse)' : 'var(--color-primary)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="w-8 h-8 rounded-full border text-xs font-bold flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <span
                  className="font-semibold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {entry.name}
                </span>
                {isMe && <Badge tone="live">You</Badge>}
              </div>

              <div
                className="col-span-3 text-right tabular-nums font-bold text-base"
                style={{ color: 'var(--color-primary)' }}
              >
                {entry.points}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

