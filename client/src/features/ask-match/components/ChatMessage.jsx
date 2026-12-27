import React, { useState } from 'react';
import { ArrowRight, Check, CheckCheck, Copy, Info, RotateCcw, Sparkles } from 'lucide-react';
import { Alert, Button } from '../../../components/ui';
import { useAuth } from '../../../app/providers/AuthProvider';

const REFUSAL_FRAGMENT = 'available match data cannot answer';

function renderInlineBold(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedAIContent({ text }) {
  const lines = String(text || '').split(/\r?\n/);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return null;

        if (line.startsWith('### ') || line.startsWith('## ')) {
          const heading = line.replace(/^#{2,3}\s+/, '');
          return (
            <h4
              key={idx}
              className="text-xs font-bold uppercase tracking-wider pt-1"
              style={{ color: 'var(--color-primary)' }}
            >
              {heading}
            </h4>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                style={{ backgroundColor: 'var(--color-primary)' }}
                aria-hidden="true"
              />
              <span>{renderInlineBold(line.slice(2))}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function ChatMessage({
  item,
  isLatest = false,
  onRetry,
  onFollowUp,
  disabled = false,
}) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'F';
  const isRefusal =
    item.answer && item.answer.toLowerCase().includes(REFUSAL_FRAGMENT);

  async function handleCopy() {
    if (!item.answer) return;
    try {
      await navigator.clipboard.writeText(item.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  }

  return (
    <div className="space-y-4">
      {/* User Question (Right-Aligned with User Initial Avatar) */}
      <div className="flex items-center justify-end gap-2.5">
        <div
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'rgba(23, 107, 69, 0.2)',
            color: 'var(--color-text-primary)',
          }}
          className="border rounded-full px-4 py-2 max-w-[82%] flex items-center gap-3"
        >
          <span className="text-sm sm:text-[15px] font-medium break-words">{item.question}</span>
          <span
            className="inline-flex items-center gap-1 text-[10px] tabular-nums shrink-0"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {item.timestamp}
            <CheckCheck className="w-3 h-3" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          </span>
        </div>

        <span
          style={{
            backgroundColor: 'var(--color-secondary)',
            color: 'var(--color-text-inverse)',
          }}
          className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {userInitial}
        </span>
      </div>

      {/* Error State or AI Answer (Left-Aligned with KB Avatar) */}
      {item.error ? (
        <div className="flex items-start gap-2.5">
          <span
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-text-inverse)',
            }}
            className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
            aria-hidden="true"
          >
            KB
          </span>
          <div className="space-y-2 max-w-[88%]">
            <Alert tone="error">{item.error}</Alert>
            {onRetry && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onRetry(item.question)}
                disabled={disabled}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry question</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-2.5">
            <span
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
              }}
              className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              KB
            </span>

            <div className="kb-card p-4 sm:p-5 flex-1 min-w-0 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span
                  className="text-xs font-bold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  Krikbuzz AI
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className="tabular-nums text-[11px]"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {item.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy AI answer"
                    style={{ color: 'var(--color-text-secondary)' }}
                    className="kb-focus p-1 rounded hover:opacity-80 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5" style={{ color: 'var(--color-success)' }} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {isRefusal ? (
                <div className="space-y-2">
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {item.answer}
                  </p>
                  <div
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      color: 'var(--color-text-secondary)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                    className="p-3 text-xs flex items-start gap-2"
                  >
                    <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--color-primary)' }} />
                    <span>
                      Krikbuzz AI only answers using verified persisted deliveries and match statistics. Try asking about current score, run rate, top batters, wickets, or recent overs.
                    </span>
                  </div>
                </div>
              ) : (
                <FormattedAIContent text={item.answer} />
              )}
            </div>
          </div>

          {isLatest && !isRefusal && item.followUps?.length > 0 && (
            <div className="pl-10 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold mr-1"
                style={{ color: 'var(--color-primary)' }}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Suggested follow-ups
              </span>
              {item.followUps.map((fq) => (
                <button
                  key={fq}
                  type="button"
                  disabled={disabled}
                  onClick={() => onFollowUp(fq)}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text-primary)',
                  }}
                  className="kb-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium hover:border-[var(--color-primary)] cursor-pointer disabled:opacity-50"
                >
                  <span>{fq}</span>
                  <ArrowRight className="w-3 h-3" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
