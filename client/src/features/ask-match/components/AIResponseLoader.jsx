import React from 'react';
import { BarChart3 } from 'lucide-react';

export function AIResponseLoader() {
  return (
    <div className="flex justify-start" role="status" aria-label="Krikbuzz Analyst is analyzing match data">
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
        className="border px-4 py-3 flex items-center gap-3"
      >
        <div
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-primary)' }}
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        >
          <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          <span>Analyzing verified match statistics</span>
          <span
            className="w-2 h-2 rounded-full kb-live-dot"
            style={{ backgroundColor: 'var(--color-primary)' }}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

