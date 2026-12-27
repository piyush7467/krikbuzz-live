import React from 'react';
import { MessageSquare } from 'lucide-react';

export function FanZoneHeader() {
  return (
    <section
      aria-label="Fan Zone header"
      className="kb-card overflow-hidden relative"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 items-center">
        {/* Subtle left stadium thumbnail */}
        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="hidden md:block md:col-span-3 h-full min-h-[96px] border-r overflow-hidden"
        >
          <img
            src="/images/cricket-pitch-hero.jpg"
            alt="Cricket stadium pitch"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Center Title & Subtitle */}
        <div className="md:col-span-7 px-4 sm:px-6 py-4 flex items-center gap-3.5">
          <div
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-text-inverse)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="w-10 h-10 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1
              className="text-xl sm:text-2xl font-bold tracking-tight"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Fan Zone
            </h1>
            <p
              className="text-xs sm:text-sm mt-0.5 leading-snug"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Join the conversation. Share your reactions and celebrate every moment of cricket.
            </p>
          </div>
        </div>

        {/* Subtle crowd silhouette */}
        <div
          className="hidden md:flex md:col-span-2 h-full items-end justify-end pr-2 opacity-20 pointer-events-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 180 70" className="w-full h-16" fill="var(--color-primary)">
            <path d="M0 70 L0 48 Q12 36 22 48 L28 32 Q34 22 40 32 L46 46 Q56 34 66 46 L74 28 Q80 18 86 28 L94 46 Q104 34 114 46 L122 30 Q128 20 134 30 L142 46 Q154 34 166 46 L180 38 L180 70 Z" />
          </svg>
        </div>
      </div>
    </section>
  );
}

