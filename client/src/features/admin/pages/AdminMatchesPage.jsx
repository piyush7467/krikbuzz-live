import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Edit3, Pause, Play, Plus, ShieldAlert, StepForward } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Badge, Button, Card, EmptyState, ErrorState, Spinner } from '../../../components/ui';

const FILTERS = ['ALL', 'live', 'scheduled', 'completed'];

export function AdminMatchesPage() {
  const { token, user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/matches');
      setMatches(res.matches || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  if (user?.role !== 'admin') {
    return (
      <Card className="p-8 max-w-lg mx-auto">
        <EmptyState
          icon={ShieldAlert}
          title="Administrator access required"
          description="Only authorized administrators can access the Match Manager."
          action={
            <Link
              to="/matches"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus min-h-[40px] inline-flex items-center px-4 text-xs font-semibold"
            >
              Back to Match Centre
            </Link>
          }
        />
      </Card>
    );
  }

  async function runSimAction(matchId, action) {
    setActionMsg('');
    try {
      const res = await apiRequest(`/matches/${matchId}/simulate`, {
        method: 'POST',
        token,
        body: { action },
      });
      setActionMsg(`${matchId}: ${res.status}`);
      await loadMatches();
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  async function handleComplete(matchId) {
    setActionMsg('');
    try {
      await apiRequest(`/matches/${matchId}/complete`, {
        method: 'POST',
        token,
        body: {},
      });
      setActionMsg(`${matchId} marked completed.`);
      await loadMatches();
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  const visible = matches.filter((m) => (filter === 'ALL' ? true : m.status === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Admin Match Manager
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Create fixtures, manage Playing XIs, and control match simulations.
          </p>
        </div>

        <Link
          to="/admin/matches/create"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
            borderRadius: 'var(--radius-sm)',
          }}
          className="kb-focus min-h-[42px] inline-flex items-center gap-2 px-4 text-sm font-semibold hover:opacity-90"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Fixture</span>
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = filter === f;
          const label =
            f === 'ALL' ? 'All' : f === 'live' ? 'Live' : f === 'scheduled' ? 'Upcoming' : 'Completed';
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              style={{
                backgroundColor: active ? 'var(--color-primary)' : 'var(--color-surface)',
                color: active ? 'var(--color-text-inverse)' : 'var(--color-text-primary)',
                borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
              }}
              className="kb-focus min-h-[38px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer"
            >
              {label}
            </button>
          );
        })}
      </div>

      {actionMsg && <Alert tone="info">{actionMsg}</Alert>}

      {loading ? (
        <Spinner label="Loading fixtures..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMatches} />
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState title="No matches in this filter" description="Create a new fixture to get started." />
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((m) => (
            <Card key={m.matchId} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={m.status === 'live' ? 'live' : m.status === 'completed' ? 'neutral' : 'warning'}>
                    {m.status}
                  </Badge>
                  <Badge tone="neutral">{m.format || 'T20'}</Badge>
                  {m.isSimulated && <Badge tone="neutral">Simulated</Badge>}
                  <span className="text-xs font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                    {m.matchId}
                  </span>
                </div>
                <div className="text-base font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {m.title}
                </div>
                <div className="text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                  {m.teamA} vs {m.teamB} · {m.score?.runs ?? 0}/{m.score?.wickets ?? 0} ({m.score?.overs ?? '0.0'} ov) · {m.venue}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/admin/matches/${m.matchId}/edit`}
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    color: 'var(--color-text-primary)',
                    borderColor: 'var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                  className="kb-focus min-h-[36px] inline-flex items-center gap-1.5 px-3 border text-xs font-semibold"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>

                {m.isSimulated && m.status !== 'completed' && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => runSimAction(m.matchId, 'start')}>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Start</span>
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => runSimAction(m.matchId, 'stop')}>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => runSimAction(m.matchId, 'step')}>
                      <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Step</span>
                    </Button>
                  </>
                )}

                {m.status !== 'completed' && (
                  <Button size="sm" variant="secondary" onClick={() => handleComplete(m.matchId)}>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Complete</span>
                  </Button>
                )}

                <Link
                  to={`/matches/${m.matchId}`}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-text-inverse)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                  className="kb-focus min-h-[36px] inline-flex items-center px-3 text-xs font-semibold"
                >
                  Open
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

