import React from 'react';
import { MessageSquarePlus } from 'lucide-react';

export function ChatEmptyState({ teamA = 'India', onPickStarter }) {
  const starters = [
    'What a great shot!',
    'Who is your player of the match?',
    `Can ${teamA} defend this score?`,
  ];

  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4 my-auto">
      <div
        style={{
          backgroundColor: 'var(--color-accent)',
          color: 'var(--color-primary)',
        }}
        className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
        aria-hidden="true"
      >
        <MessageSquarePlus className="w-6 h-6" />
      </div>

      <h3
        className="text-base font-bold"
        style={{ color: 'var(--color-text-primary)' }}
      >
        Be the first to join the conversation.
      </h3>
      <p
        className="text-xs sm:text-sm mt-1 max-w-sm"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        Share your thoughts about the match and connect with fellow cricket fans.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {starters.map((starter) => (
          <button
            key={starter}
            type="button"
            onClick={() => onPickStarter(starter)}
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
            }}
            className="kb-focus px-3 py-1.5 rounded-full border text-xs font-medium hover:border-[var(--color-primary)] transition-colors cursor-pointer"
          >
            {starter}
          </button>
        ))}
      </div>
    </div>
  );
}

