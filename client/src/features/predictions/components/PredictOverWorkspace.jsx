import React from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Clock, Lock, Send, Target } from 'lucide-react';
import { Alert, Badge, Button } from '../../../components/ui';

const BUCKETS = [
  { value: '0-5', label: '0–5 Runs', hint: 'Tight over / wicket' },
  { value: '6-10', label: '6–10 Runs', hint: 'Steady rotation' },
  { value: '11+', label: '11+ Runs', hint: 'Big hitting over' },
];

export function PredictOverWorkspace({
  currentInnings,
  currentOver,
  targetOver,
  existingForTarget,
  selectedBucket,
  onSelectBucket,
  onSubmit,
  submitting,
  feedback,
  isAuthenticated,
}) {
  const isLockedOrSubmitted = Boolean(existingForTarget);

  return (
    <section aria-label="Predict next over" className="kb-scoreboard p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <Target className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Predict Next Over
            </h2>
            <p className="text-xs sm:text-sm tabular-nums mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              Innings {currentInnings} · Target: Over {targetOver} (Current: {currentOver})
            </p>
          </div>
        </div>

        <Badge tone={existingForTarget ? 'neutral' : 'live'}>
          {existingForTarget ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Submitted · Over {targetOver}</span>
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open · Over {targetOver}</span>
            </>
          )}
        </Badge>
      </div>

      <div className="kb-surface-secondary px-3.5 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm">
        <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
        <span style={{ color: 'var(--color-text-primary)' }}>
          Locks automatically at the start of Over {targetOver}. One prediction per fan per over.
        </span>
      </div>

      {!isAuthenticated ? (
        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Sign in as a fan to submit over predictions and earn leaderboard points.
          </p>
          <Link
            to="/auth"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-text-inverse)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="kb-focus min-h-[44px] inline-flex items-center justify-center px-5 font-semibold text-sm hover:opacity-90 shrink-0"
          >
            Sign in to predict
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-label="Runs bucket"
          >
            {BUCKETS.map((b) => {
              const isSelected = (existingForTarget?.bucket || selectedBucket) === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  disabled={isLockedOrSubmitted || submitting}
                  onClick={() => onSelectBucket(b.value)}
                  aria-pressed={isSelected}
                  style={{
                    backgroundColor: isSelected ? 'var(--color-accent)' : 'var(--color-surface)',
                    borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border-strong)',
                    borderRadius: 'var(--radius-md)',
                  }}
                  className="kb-focus min-h-[76px] p-4 border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="flex items-start gap-3">
                    <span
                      style={{
                        borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border-strong)',
                        backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                      }}
                      className="w-4 h-4 rounded-full border-2 mt-1 shrink-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                    <div>
                      <div
                        className="tabular-nums text-base font-bold"
                        style={{ color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}
                      >
                        {b.label}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {b.hint}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <span
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-text-inverse)',
                      }}
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {feedback.text && (
            <Alert tone={feedback.type === 'error' ? 'error' : 'success'}>
              {feedback.text}
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isLockedOrSubmitted || submitting}
            className="w-full sm:w-auto"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>
              {existingForTarget
                ? `Submitted (${existingForTarget.bucket})`
                : submitting
                  ? 'Submitting...'
                  : `Submit Prediction for Over ${targetOver}`}
            </span>
          </Button>
        </form>
      )}
    </section>
  );
}

