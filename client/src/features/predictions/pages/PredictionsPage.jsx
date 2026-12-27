import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Target } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Badge, Button, Card, EmptyState, Spinner } from '../../../components/ui';

const BUCKETS = [
  { value: '0-5', label: '0–5 Runs', hint: 'Tight over / wicket' },
  { value: '6-10', label: '6–10 Runs', hint: 'Steady rotation' },
  { value: '11+', label: '11+ Runs', hint: 'Big hitting over' },
];

export function PredictionsPage() {
  const { matchId, match } = useMatch();
  const { token, isAuthenticated } = useAuth();

  const currentInnings = match?.currentInnings || 1;
  const currentOver = Math.floor((match?.score?.legalBalls || 0) / 6);
  const targetOver = currentOver + 1;

  const [selectedBucket, setSelectedBucket] = useState('6-10');
  const [myPredictions, setMyPredictions] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadMyPredictions = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const data = await apiRequest(`/matches/${matchId}/predictions/me`, { token });
      setMyPredictions(data.predictions || []);
    } catch {
      // ignore initial load error
    } finally {
      setLoadingList(false);
    }
  }, [matchId, token]);

  useEffect(() => {
    loadMyPredictions();
  }, [loadMyPredictions]);

  const existingForTarget = myPredictions.find(
    (p) => p.innings === currentInnings && p.over === targetOver
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setFeedback({ type: '', text: '' });

    try {
      await apiRequest(`/matches/${matchId}/predictions`, {
        method: 'POST',
        token,
        body: {
          innings: currentInnings,
          over: targetOver,
          bucket: selectedBucket,
        },
      });
      setFeedback({
        type: 'success',
        text: `Prediction locked in for Innings ${currentInnings}, Over ${targetOver} (${selectedBucket}).`,
      });
      await loadMyPredictions();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-5">
        <section className="kb-scoreboard p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Predict Next Over
              </h1>
              <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                Innings {currentInnings} · Target Over {targetOver} (Current: {currentOver})
              </p>
            </div>
            <Badge tone={existingForTarget ? 'neutral' : 'live'}>
              {existingForTarget ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Submitted</span>
                </>
              ) : (
                <>
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open · Over {targetOver}</span>
                </>
              )}
            </Badge>
          </div>

          <div className="kb-surface-secondary text-xs mb-5 flex items-center gap-2.5 px-3.5 py-2.5">
            <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span style={{ color: 'var(--color-text-primary)' }}>
              Locks automatically at the start of Over {targetOver}. One prediction per fan per over.
            </span>
          </div>

          {!isAuthenticated ? (
            <div
              style={{ borderColor: 'var(--color-border)' }}
              className="py-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
                className="kb-focus min-h-[44px] inline-flex items-center justify-center px-4 font-semibold text-sm hover:opacity-90"
              >
                Sign in to predict
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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
                      disabled={Boolean(existingForTarget) || submitting}
                      onClick={() => setSelectedBucket(b.value)}
                      aria-pressed={isSelected}
                      style={{
                        backgroundColor: isSelected ? 'var(--color-accent)' : 'var(--color-surface)',
                        borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border-strong)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                      className="kb-focus min-h-[64px] p-3.5 border text-left transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <div
                        className="tabular-nums text-base font-bold"
                        style={{ color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}
                      >
                        {b.label}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {b.hint}
                      </div>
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
                disabled={Boolean(existingForTarget) || submitting}
                className="w-full sm:w-auto"
              >
                {existingForTarget
                  ? `Submitted (${existingForTarget.bucket})`
                  : submitting
                    ? 'Submitting...'
                    : `Submit Prediction for Over ${targetOver}`}
              </Button>
            </form>
          )}
        </section>

        {/* Scoring Rules */}
        <Card className="p-4 sm:p-5">
          <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
            Scoring Rules
          </h2>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="kb-surface-secondary p-3">
              <div className="tabular-nums text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
                10 pts
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                Exact bucket
              </div>
            </div>
            <div className="kb-surface-secondary p-3">
              <div className="tabular-nums text-lg font-bold" style={{ color: 'var(--color-secondary)' }}>
                3 pts
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                Adjacent bucket
              </div>
            </div>
            <div className="kb-surface-secondary p-3">
              <div className="tabular-nums text-lg font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                0 pts
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                Otherwise
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Prediction History */}
      <Card className="lg:col-span-5 overflow-hidden">
        <div
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
          }}
          className="px-4 py-3 border-b flex items-center justify-between"
        >
          <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Your Predictions
          </h2>
          <span className="tabular-nums text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {myPredictions.length} total
          </span>
        </div>

        <div className="p-4">
          {!isAuthenticated ? (
            <EmptyState
              icon={Target}
              title="Sign in to track predictions"
              description="Your submitted over predictions and awarded points will appear here."
            />
          ) : loadingList ? (
            <Spinner label="Loading predictions..." />
          ) : myPredictions.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No predictions yet"
              description="Submit your first over prediction on the left."
            />
          ) : (
            <ul className="kb-divide-y">
              {[...myPredictions].reverse().map((p) => (
                <li key={p._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      Innings {p.innings} · Over {p.over}
                    </div>
                    <div
                      className="text-xs tabular-nums mt-0.5"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      Bucket:{' '}
                      <strong style={{ color: 'var(--color-text-primary)' }}>{p.bucket}</strong>
                    </div>
                  </div>
                  <Badge tone={p.scoredAt ? (p.pointsAwarded > 0 ? 'live' : 'neutral') : 'warning'}>
                    {p.scoredAt ? `${p.pointsAwarded} pts` : 'Pending'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  );
}
