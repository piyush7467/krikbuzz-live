import React from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '../../../components/ui';

const MAX_LENGTH = 300;

export function ChatComposer({ value, onChange, onSubmit, disabled = false }) {
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim().length >= 2) {
        onSubmit();
      }
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim().length >= 2) {
          onSubmit();
        }
      }}
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border-strong)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-card)',
      }}
      className="border px-3.5 py-2.5 flex items-end gap-3"
    >
      <MessageSquare
        className="w-4 h-4 shrink-0 mb-2.5 hidden sm:block"
        style={{ color: 'var(--color-text-secondary)' }}
        aria-hidden="true"
      />

      <div className="flex-1 min-w-0">
        <label htmlFor="krikbuzz-ai-composer" className="sr-only">
          Ask Krikbuzz AI a question about the match
        </label>
        <textarea
          id="krikbuzz-ai-composer"
          rows={1}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about scores, players, partnerships, or match analysis..."
          style={{
            color: 'var(--color-text-primary)',
            backgroundColor: 'transparent',
          }}
          className="w-full resize-none py-1.5 text-[15px] focus:outline-none placeholder:opacity-65 disabled:opacity-60"
        />
      </div>

      <Button
        type="submit"
        size="sm"
        disabled={disabled || value.trim().length < 2}
        aria-label="Send question"
        className="shrink-0"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
