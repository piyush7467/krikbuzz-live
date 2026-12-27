import React from 'react';
import { Activity, Database, Sparkles } from 'lucide-react';

const FEATURES = [
  { icon: Activity, label: 'Connected to live match' },
  { icon: Database, label: 'Grounded match statistics' },
  { icon: Sparkles, label: 'AI-powered analysis' },
];

export function AIWelcome() {
  return (
    <section aria-label="Krikbuzz AI welcome" className="kb-card overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        {/* Left: Real Editorial Cricket Image */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
          }}
          className="md:col-span-4 relative min-h-[150px] md:min-h-full border-b md:border-b-0 md:border-r overflow-hidden"
        >
          <img
            src="/images/cricket-pitch-hero.jpg"
            alt="Sunlit green cricket pitch and stadium outfield"
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>

        {/* Right: Heading, Subtitle & Feature Pills */}
        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles
                className="w-4 h-4"
                style={{ color: 'var(--color-primary)' }}
                aria-hidden="true"
              />
              <span
                className="text-sm font-bold tracking-tight"
                style={{ color: 'var(--color-primary)' }}
              >
                Krikbuzz AI
              </span>
            </div>

            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Understand Every Moment of the Game.
            </h1>

            <p
              className="text-sm sm:text-base mt-2 leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Your personal cricket analyst. Ask questions about live scores, players, partnerships, bowling and match statistics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FEATURES.map(({ icon: Icon, label }) => (
              <span
                key={label}
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border text-xs font-medium"
              >
                <Icon
                  className="w-3.5 h-3.5"
                  style={{ color: 'var(--color-primary)' }}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
