import React from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { Alert, Button } from '../../../components/ui';

const MAX_LENGTH = 500;

export function ChatComposer({
  isAuthenticated,
  value,
  onChange,
  onSubmit,
  sending = false,
  errorMsg = '',
}) {
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sending && value.trim().length > 0) {
        onSubmit();
      }
    }
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
      className="p-3 sm:p-4 border-t space-y-2.5"
    >
      {errorMsg && <Alert tone="error">{errorMsg}</Alert>}

      {!isAuthenticated ? (
        <div className="flex items-center justify-between gap-3 py-1">
          <span className="text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Sign in as a fan to post in the Fan Zone.
          </span>
          <Link
            to="/auth"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-text-inverse)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="kb-focus min-h-[40px] inline-flex items-center px-4 text-xs font-semibold hover:opacity-90 shrink-0"
          >
            Sign in
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!sending && value.trim().length > 0) {
              onSubmit();
            }
          }}
          className="space-y-1.5"
        >
          <div
            style={{
              backgroundColor: 'var(--color-background)',
              borderColor: 'var(--color-border-strong)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="border px-3 py-2 flex items-end gap-2.5"
          >
            <label htmlFor="fan-chat-composer" className="sr-only">
              Write a message to the fan zone
            </label>
            <textarea
              id="fan-chat-composer"
              rows={1}
              maxLength={MAX_LENGTH}
              disabled={sending}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a message to the fan zone... (Enter to send)"
              style={{
                color: 'var(--color-text-primary)',
                backgroundColor: 'transparent',
              }}
              className="flex-1 resize-none py-1 text-sm sm:text-[15px] focus:outline-none placeholder:opacity-65 disabled:opacity-60"
            />

            <Button
              type="submit"
              size="sm"
              disabled={sending || !value.trim()}
              aria-label="Send message"
              className="shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
            </Button>
          </div>

          <div
            className="flex items-center justify-between text-[11px] tabular-nums px-1"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span>Shift+Enter for new line</span>
            <span>
              {value.length}/{MAX_LENGTH}
            </span>
          </div>
        </form>
      )}
    </div>
  );
}

