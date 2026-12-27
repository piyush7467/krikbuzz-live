import React from 'react';
import { Award, Crown, Medal } from 'lucide-react';
import { AnimatedCount } from '../../../components/motion';

const PODIUM_META = {
  1: {
    label: '1st',
    ring: 'var(--color-gold)',
    badgeBg: 'var(--color-gold-bg)',
    badgeText: 'var(--color-gold-text)',
    Icon: Crown,
    orderClass: 'order-1 sm:order-2 sm:-mt-3',
  },
  2: {
    label: '2nd',
    ring: 'var(--color-silver)',
    badgeBg: 'var(--color-silver-bg)',
    badgeText: 'var(--color-silver-text)',
    Icon: Medal,
    orderClass: 'order-2 sm:order-1',
  },
  3: {
    label: '3rd',
    ring: 'var(--color-bronze)',
    badgeBg: 'var(--color-bronze-bg)',
    badgeText: 'var(--color-bronze-text)',
    Icon: Award,
    orderClass: 'order-3',
  },
};

function PodiumSlot({ rank, entry, isCurrentUser }) {
  const meta = PODIUM_META[rank];
  const Icon = meta.Icon;

  if (!entry) {
    return (
      <div
        style={{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
        className={`border border-dashed p-4 flex flex-col items-center justify-center text-center min-h-[144px] ${meta.orderClass}`}
      >
        <Icon className="w-5 h-5 mb-1.5" style={{ color: 'var(--color-text-secondary)' }} aria-hidden="true" />
        <div className="text-xs font-bold" style={{ color: 'var(--color-text-secondary)' }}>
          {meta.label} Place Open
        </div>
        <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
          Predict an over to claim
        </div>
      </div>
    );
  }

  const initials = (entry.name || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      style={{
        backgroundColor: isCurrentUser ? 'var(--color-accent-subtle)' : 'var(--color-surface)',
        borderColor: rank === 1 ? meta.ring : 'var(--color-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: rank === 1 ? 'var(--shadow-elevated)' : 'var(--shadow-card)',
      }}
      className={`border p-4 flex flex-col items-center text-center ${meta.orderClass}`}
    >
      <Icon className="w-5 h-5 mb-2" style={{ color: meta.ring }} aria-hidden="true" />

      <div
        style={{
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-text-inverse)',
          borderColor: meta.ring,
        }}
        className="w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-sm"
      >
        {initials}
      </div>

      <div
        className="mt-2.5 text-sm font-bold truncate max-w-full"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {entry.name}
        {isCurrentUser && (
          <span className="ml-1 text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
            (You)
          </span>
        )}
      </div>

      <span
        style={{
          backgroundColor: meta.badgeBg,
          color: meta.badgeText,
        }}
        className="mt-2 px-3 py-0.5 rounded-full text-xs font-bold tabular-nums"
      >
        #{entry.rank} · <AnimatedCount value={entry.points} /> pts
      </span>
    </div>
  );
}

export function LeaderboardPodium({ rows, currentUserId }) {
  const first = rows[0] || null;
  const second = rows[1] || null;
  const third = rows[2] || null;

  return (
    <section
      aria-label="Top three podium"
      style={{
        backgroundColor: 'var(--color-surface-secondary)',
        borderColor: 'var(--color-border)',
      }}
      className="p-4 sm:p-6 border-b grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end"
    >
      <PodiumSlot
        rank={2}
        entry={second}
        isCurrentUser={Boolean(second && currentUserId && second.userId === currentUserId)}
      />
      <PodiumSlot
        rank={1}
        entry={first}
        isCurrentUser={Boolean(first && currentUserId && first.userId === currentUserId)}
      />
      <PodiumSlot
        rank={3}
        entry={third}
        isCurrentUser={Boolean(third && currentUserId && third.userId === currentUserId)}
      />
    </section>
  );
}

