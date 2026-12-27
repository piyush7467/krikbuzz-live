import React from 'react';
import { Sparkles } from 'lucide-react';

export function AIResponseLoader() {
  return (
    <div className="flex justify-start" role="status" aria-label="Krikbuzz AI is analyzing match data">
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
        className="border px-4 py-3 flex items-center gap-3 shadow-sm"
      >
        <div
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-primary)' }}
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          <span>Analyzing verified match statistics</span>
          <span className="inline-flex gap-1" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: 'var(--color-primary)' }} />
            <span className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:120ms]" style={{ backgroundColor: 'var(--color-secondary)' }} />
            <span className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:240ms]" style={{ backgroundColor: 'var(--color-primary)' }} />
          </span>
        </div>
      </div>
    </div>
  );
}

