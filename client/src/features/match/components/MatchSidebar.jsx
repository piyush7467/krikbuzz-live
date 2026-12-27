import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Compass, Target } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Button } from '../../../components/ui';
import { AdminSimulatorPanel } from './AdminSimulatorPanel';

const PULSE_BUCKETS = ['0-5', '6-10', '11+'];

export function MatchSidebar({ match, stats, teams = [], onConfigured }) {
  const { token, isAuthenticated } = useAuth();
  const crr = (match.score?.runRate ?? 0).toFixed(2);
  const currentInnings = match.currentInnings || 1;
  const currentOver = Math.floor((match.score?.legalBalls || 0) / 6);
  const targetOver = currentOver + 1;

  const [quickQ, setQuickQ] = useState('');
  const [quickAnswer, setQuickAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  const [predBucket, setPredBucket] = useState('6-10');
  const [predStatus, setPredStatus] = useState('');
  const [submittingPred, setSubmittingPred] = useState(false);

  async function handleQuickAsk(e) {
    e.preventDefault();
    if (quickQ.trim().length < 2) return;
    setAsking(true);
    try {
      const res = await apiRequest(`/matches/${match.matchId}/ask`, {
        method: 'POST',
        body: { question: quickQ.trim() },
      });
      setQuickAnswer(res.answer || '');
    } catch (err) {
      setQuickAnswer(err.message);
    } finally {
      setAsking(false);
    }
  }

  async function handleQuickPredict() {
    if (!token) return;
    setSubmittingPred(true);
    setPredStatus('');
    try {
      await apiRequest(`/matches/${match.matchId}/predictions`, {
        method: 'POST',
        token,
        body: { innings: currentInnings, over: targetOver, bucket: predBucket },
      });
      setPredStatus(`Locked ${predBucket} for Over ${targetOver}`);
    } catch (err) {
      setPredStatus(err.message);
    } finally {
      setSubmittingPred(false);
    }
  }

  return (
    <aside
      style={{ borderColor: 'var(--color-border)' }}
      className="space-y-6 lg:border-l lg:pl-6"
    >
      {/* Match Pulse Metrics */}
      <section aria-label="Match pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <Activity className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2>Match Pulse</h2>
          </div>
          <span className="tabular-nums text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
            Seq #{match.lastSeq ?? 0}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="kb-card p-3">
            <div style={{ color: 'var(--color-text-secondary)' }}>Run Rate</div>
            <div className="tabular-nums text-lg font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
              {crr}
            </div>
          </div>
          <div className="kb-card p-3">
            <div style={{ color: 'var(--color-text-secondary)' }}>Boundaries</div>
            <div className="tabular-nums text-lg font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
              {stats.boundaries}{' '}
              <span className="text-[11px] font-normal" style={{ color: 'var(--color-text-secondary)' }}>
                ({stats.fours}×4, {stats.sixes}×6)
              </span>
            </div>
          </div>
          <div className="kb-card p-3">
            <div style={{ color: 'var(--color-text-secondary)' }}>Wickets</div>
            <div className="tabular-nums text-lg font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
              {match.score?.wickets ?? 0}
            </div>
          </div>
          <div className="kb-card p-3">
            <div style={{ color: 'var(--color-text-secondary)' }}>Extras</div>
            <div className="tabular-nums text-lg font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
              {stats.extras}
            </div>
          </div>
        </div>
      </section>

      {/* Integrated Next Over Prediction */}
      <section aria-label="Quick over prediction" style={{ borderColor: 'var(--color-border)' }} className="pt-5 border-t">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <Target className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2>Predict Over {targetOver}</h2>
          </div>
          <Link
            to={`/matches/${match.matchId}/predictions`}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--color-primary)' }}
          >
            All →
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-2.5">
          {PULSE_BUCKETS.map((b) => {
            const active = predBucket === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setPredBucket(b)}
                style={{
                  backgroundColor: active ? 'var(--color-accent)' : 'var(--color-surface)',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border-strong)',
                  color: active ? 'var(--color-primary)' : 'var(--color-text-primary)',
                  borderRadius: 'var(--radius-sm)',
                }}
                className="kb-focus min-h-[38px] border text-xs font-bold tabular-nums transition-colors cursor-pointer"
              >
                {b}
              </button>
            );
          })}
        </div>

        {isAuthenticated ? (
          <Button
            size="sm"
            onClick={handleQuickPredict}
            disabled={submittingPred}
            className="w-full"
          >
            {submittingPred ? 'Locking...' : `Submit ${predBucket} for Over ${targetOver}`}
          </Button>
        ) : (
          <Link
            to="/auth"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="min-h-[38px] w-full inline-flex items-center justify-center border text-xs font-semibold hover:opacity-85"
          >
            Sign in to predict
          </Link>
        )}

        {predStatus && (
          <Alert tone="info" className="mt-2.5">
            {predStatus}
          </Alert>
        )}
      </section>

      {/* Integrated Ask AI */}
      <section aria-label="Quick Ask AI" style={{ borderColor: 'var(--color-border)' }} className="pt-5 border-t">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <Compass className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2>AI Match Insights</h2>
          </div>
          <Link
            to={`/matches/${match.matchId}/ask`}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--color-primary)' }}
          >
            Full view →
          </Link>
        </div>

        <form onSubmit={handleQuickAsk} className="flex gap-2">
          <label htmlFor="pulse-ask" className="sr-only">
            Ask AI about the match
          </label>
          <input
            id="pulse-ask"
            type="text"
            value={quickQ}
            onChange={(e) => setQuickQ(e.target.value)}
            placeholder="Who is top scorer?"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="kb-focus min-h-[38px] flex-1 border px-3 text-xs"
          />
          <Button type="submit" size="sm" disabled={asking || quickQ.trim().length < 2}>
            {asking ? '...' : 'Ask'}
          </Button>
        </form>

        {quickAnswer && (
          <div
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="mt-2.5 text-xs leading-relaxed p-3 border"
          >
            {quickAnswer}
          </div>
        )}
      </section>

      <AdminSimulatorPanel match={match} teams={teams} onConfigured={onConfigured} />
    </aside>
  );
}
