import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Target } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Badge, Button, EmptyState, Spinner } from '../../../components/ui';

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-5">
        <section className="scoreboard-banner rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">Predict Next Over</h1>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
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

          <div className="text-xs text-slate-300 mb-5 flex items-center gap-2 surface-elevated rounded-lg px-3 py-2.5">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>
              Locks automatically at the start of Over {targetOver}. One prediction per fan per over.
            </span>
          </div>

          {!isAuthenticated ? (
            <div className="py-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-slate-300">
                Sign in as a fan to submit over predictions and earn leaderboard points.
              </p>
              <Link
                to="/auth"
                className="min-h-[44px] inline-flex items-center justify-center px-4 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-colors"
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
                      className={`min-h-[64px] p-3.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-400 text-white'
                          : 'bg-[#09101E] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="tabular-nums text-base font-bold">{b.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{b.hint}</div>
                    </button>
                  );
                })}
              </div>

              {feedback.text && (
                <p
                  role="status"
                  className={`text-sm font-medium ${
                    feedback.type === 'error' ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {feedback.text}
                </p>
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
        <section aria-label="Scoring rules" className="surface-card rounded-xl p-4 sm:p-5">
          <h2 className="text-sm font-bold text-slate-100 mb-3">Scoring Rules</h2>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="surface-elevated rounded-lg p-3">
              <div className="tabular-nums text-lg font-bold text-emerald-400">10 pts</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Exact bucket</div>
            </div>
            <div className="surface-elevated rounded-lg p-3">
              <div className="tabular-nums text-lg font-bold text-teal-300">3 pts</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Adjacent bucket</div>
            </div>
            <div className="surface-elevated rounded-lg p-3">
              <div className="tabular-nums text-lg font-bold text-slate-400">0 pts</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Otherwise</div>
            </div>
          </div>
        </section>
      </div>

      {/* Prediction History */}
      <section aria-label="Your predictions" className="lg:col-span-5 surface-card rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0B1222]/80 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100">Your Predictions</h2>
          <span className="tabular-nums text-xs text-slate-400">{myPredictions.length} total</span>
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
            <ul className="divide-y divide-slate-800/60">
              {[...myPredictions].reverse().map((p) => (
                <li key={p._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-100 tabular-nums">
                      Innings {p.innings} · Over {p.over}
                    </div>
                    <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                      Bucket: <span className="text-slate-200 font-medium">{p.bucket}</span>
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
      </section>
    </div>
  );
}
