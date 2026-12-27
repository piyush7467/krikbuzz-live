import React from 'react';
import { BarChart3, Star, Target, Trophy } from 'lucide-react';
import { Card } from '../../../components/ui';

const HIGHLIGHTS = [
  { icon: Target, label: 'Predict on each over' },
  { icon: BarChart3, label: 'Earn points for exact & adjacent picks' },
  { icon: Star, label: 'Climb the live standings' },
];

export function LeaderboardHero() {
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="w-11 h-11 flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1
                className="text-xl sm:text-2xl font-bold tracking-tight"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Leaderboard
              </h1>
              <p
                className="text-sm mt-1"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Predict, compete and climb the ranks in real time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium"
              >
                <Icon className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
          }}
          className="hidden md:block md:col-span-4 border-l overflow-hidden min-h-[140px]"
        >
          <img
            src="/images/leaderboard-trophy.jpg"
            alt="Championship cricket trophy on sunlit stadium grass"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </Card>
  );
}

