import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Button, Card, EmptyState, Input, Select, Spinner } from '../../../components/ui';

const STEPS = [
  'Match Info',
  'Teams',
  'Playing XI',
  'Scheduling',
  'Simulation',
  'Review',
];

export function AdminMatchWizardPage() {
  const { id: editId } = useParams();
  const isEdit = Boolean(editId);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [teams, setTeams] = useState([]);
  const [squadA, setSquadA] = useState([]);
  const [squadB, setSquadB] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    format: 'T20',
    venue: 'Krikbuzz Arena',
    competition: 'International Series',
    teamACode: 'IND',
    teamBCode: 'AUS',
    teamAXI: [],
    teamBXI: [],
    captainA: '',
    captainB: '',
    keeperA: '',
    keeperB: '',
    scheduledDate: '',
    scheduledTime: '',
    timezone: 'UTC',
    status: 'scheduled',
    isSimulated: true,
  });

  useEffect(() => {
    async function init() {
      setLoadingInit(true);
      try {
        const teamsRes = await apiRequest('/teams');
        setTeams(teamsRes.teams || []);

        if (isEdit) {
          const matchRes = await apiRequest(`/matches/${editId}`);
          const m = matchRes.match;
          if (m) {
            const dt = m.scheduledAt ? new Date(m.scheduledAt) : null;
            setForm({
              title: m.title || '',
              format: m.format || 'T20',
              venue: m.venue || 'Krikbuzz Arena',
              competition: m.competition || 'International Series',
              teamACode: m.teamACode || 'IND',
              teamBCode: m.teamBCode || 'AUS',
              teamAXI: m.playingXI?.teamA || [],
              teamBXI: m.playingXI?.teamB || [],
              captainA: m.captainA || '',
              captainB: m.captainB || '',
              keeperA: m.keeperA || '',
              keeperB: m.keeperB || '',
              scheduledDate: dt ? dt.toISOString().slice(0, 10) : '',
              scheduledTime: dt ? dt.toISOString().slice(11, 16) : '',
              timezone: m.timezone || 'UTC',
              status: m.status || 'scheduled',
              isSimulated: Boolean(m.isSimulated),
            });
          }
        }
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setLoadingInit(false);
      }
    }
    init();
  }, [editId, isEdit]);

  useEffect(() => {
    if (!form.teamACode) return;
    apiRequest(`/teams/${form.teamACode}/players`)
      .then((res) => {
        const players = res.players || [];
        setSquadA(players);
        setForm((prev) => ({
          ...prev,
          teamAXI:
            prev.teamAXI.length > 0 && players.some((p) => prev.teamAXI.includes(p.fullName))
              ? prev.teamAXI
              : players.slice(0, 11).map((p) => p.fullName),
        }));
      })
      .catch(() => {});
  }, [form.teamACode]);

  useEffect(() => {
    if (!form.teamBCode) return;
    apiRequest(`/teams/${form.teamBCode}/players`)
      .then((res) => {
        const players = res.players || [];
        setSquadB(players);
        setForm((prev) => ({
          ...prev,
          teamBXI:
            prev.teamBXI.length > 0 && players.some((p) => prev.teamBXI.includes(p.fullName))
              ? prev.teamBXI
              : players.slice(0, 11).map((p) => p.fullName),
        }));
      })
      .catch(() => {});
  }, [form.teamBCode]);

  if (user?.role !== 'admin') {
    return (
      <Card className="p-8 max-w-lg mx-auto">
        <EmptyState
          icon={ShieldAlert}
          title="Administrator access required"
          description="Only authorized administrators can create or edit fixtures."
        />
      </Card>
    );
  }

  if (loadingInit) return <Spinner label="Loading match setup..." />;

  function toggleXI(sideKey, name) {
    setForm((prev) => {
      const list = prev[sideKey];
      if (list.includes(name)) {
        return { ...prev, [sideKey]: list.filter((n) => n !== name) };
      }
      if (list.length >= 11) return prev;
      return { ...prev, [sideKey]: [...list, name] };
    });
  }

  function validateCurrentStep() {
    setErrorMsg('');
    if (step === 0 && form.title.trim().length < 3) {
      setErrorMsg('Please enter a match title (at least 3 characters).');
      return false;
    }
    if (step === 1 && form.teamACode === form.teamBCode) {
      setErrorMsg('Team A and Team B cannot be the same team.');
      return false;
    }
    if (step === 2 && (form.teamAXI.length < 2 || form.teamBXI.length < 2)) {
      setErrorMsg('Select at least 2 players per team (11 recommended).');
      return false;
    }
    return true;
  }

  async function handleSave() {
    setSaving(true);
    setErrorMsg('');
    try {
      let scheduledAt = null;
      if (form.scheduledDate) {
        const timeStr = form.scheduledTime || '14:00';
        scheduledAt = new Date(`${form.scheduledDate}T${timeStr}:00Z`).toISOString();
      }

      const payload = {
        title: form.title.trim(),
        format: form.format,
        venue: form.venue.trim(),
        competition: form.competition.trim(),
        teamACode: form.teamACode,
        teamBCode: form.teamBCode,
        teamAXI: form.teamAXI,
        teamBXI: form.teamBXI,
        captainA: form.captainA,
        captainB: form.captainB,
        keeperA: form.keeperA,
        keeperB: form.keeperB,
        scheduledAt,
        timezone: form.timezone,
        status: form.status,
        isSimulated: form.isSimulated,
      };

      if (isEdit) {
        await apiRequest(`/matches/${editId}`, { method: 'PATCH', token, body: payload });
      } else {
        await apiRequest('/matches', { method: 'POST', token, body: payload });
      }
      navigate('/admin/matches');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {isEdit ? `Edit Fixture (${editId})` : 'Create Match Fixture'}
          </h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </p>
        </div>
        <Link
          to="/admin/matches"
          className="text-xs font-semibold hover:underline"
          style={{ color: 'var(--color-primary)' }}
        >
          ← Back to Manager
        </Link>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {STEPS.map((label, idx) => {
          const active = idx === step;
          const done = idx < step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              style={{
                backgroundColor: active
                  ? 'var(--color-primary)'
                  : done
                    ? 'var(--color-accent)'
                    : 'var(--color-surface)',
                color: active
                  ? 'var(--color-text-inverse)'
                  : done
                    ? 'var(--color-primary)'
                    : 'var(--color-text-secondary)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="px-2.5 py-2 border text-xs font-semibold truncate cursor-pointer"
            >
              {idx + 1}. {label}
            </button>
          );
        })}
      </div>

      {errorMsg && <Alert tone="error">{errorMsg}</Alert>}

      <Card className="p-5 sm:p-6 space-y-5">
        {step === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                id="wiz-title"
                label="Match Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="India vs England 1st T20I"
              />
            </div>
            <Select
              id="wiz-format"
              label="Format"
              value={form.format}
              onChange={(e) => setForm({ ...form, format: e.target.value })}
            >
              <option value="T20">T20</option>
              <option value="ODI">ODI</option>
              <option value="Test">Test</option>
            </Select>
            <Input
              id="wiz-venue"
              label="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
            <Input
              id="wiz-comp"
              label="Competition"
              value={form.competition}
              onChange={(e) => setForm({ ...form, competition: e.target.value })}
            />
            <Select
              id="wiz-type"
              label="Match Data Source"
              value={form.isSimulated ? 'sim' : 'real'}
              onChange={(e) => setForm({ ...form, isSimulated: e.target.value === 'sim' })}
            >
              <option value="sim">Simulated Match</option>
              <option value="real">Real-Data Backed</option>
            </Select>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="wiz-team-a"
              label="Team A"
              value={form.teamACode}
              onChange={(e) => setForm({ ...form, teamACode: e.target.value, teamAXI: [] })}
            >
              {teams.map((t) => (
                <option key={t.shortCode} value={t.shortCode}>
                  {t.flag} {t.name} ({t.shortCode})
                </option>
              ))}
            </Select>
            <Select
              id="wiz-team-b"
              label="Team B"
              value={form.teamBCode}
              onChange={(e) => setForm({ ...form, teamBCode: e.target.value, teamBXI: [] })}
            >
              {teams.map((t) => (
                <option key={t.shortCode} value={t.shortCode}>
                  {t.flag} {t.name} ({t.shortCode})
                </option>
              ))}
            </Select>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { code: form.teamACode, squad: squadA, xiKey: 'teamAXI', capKey: 'captainA', wkKey: 'keeperA' },
              { code: form.teamBCode, squad: squadB, xiKey: 'teamBXI', capKey: 'captainB', wkKey: 'keeperB' },
            ].map(({ code, squad, xiKey, capKey, wkKey }) => (
              <div key={code} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {code} Playing XI ({form[xiKey].length}/11)
                  </h3>
                </div>
                <div className="max-h-60 overflow-y-auto border kb-divider rounded-lg p-2.5 space-y-1">
                  {squad.map((p) => (
                    <label
                      key={p.fullName}
                      className="flex items-center justify-between gap-2 py-1 text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={form[xiKey].includes(p.fullName)}
                          onChange={() => toggleXI(xiKey, p.fullName)}
                        />
                        <span style={{ color: 'var(--color-text-primary)' }}>{p.fullName}</span>
                      </span>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{p.role}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Select
                    id={`cap-${code}`}
                    label="Captain"
                    value={form[capKey]}
                    onChange={(e) => setForm({ ...form, [capKey]: e.target.value })}
                  >
                    <option value="">Select</option>
                    {form[xiKey].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id={`wk-${code}`}
                    label="Wicket-Keeper"
                    value={form[wkKey]}
                    onChange={(e) => setForm({ ...form, [wkKey]: e.target.value })}
                  >
                    <option value="">Select</option>
                    {form[xiKey].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              id="wiz-date"
              label="Scheduled Date"
              type="date"
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
            />
            <Input
              id="wiz-time"
              label="Scheduled Time (UTC)"
              type="time"
              value={form.scheduledTime}
              onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
            />
            <Select
              id="wiz-status"
              label="Initial Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="scheduled">Upcoming (Scheduled)</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3 text-sm">
            <p style={{ color: 'var(--color-text-primary)' }}>
              Simulation Mode:{' '}
              <strong>{form.isSimulated ? 'Enabled (Simulated Match)' : 'Disabled (Real-Data Match)'}</strong>
            </p>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Creating a simulated fixture saves it without starting the simulator automatically. You can start, pause, or step deliveries from the Admin Match Manager at any time.
            </p>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm">
            <h2 className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
              Review Match Configuration
            </h2>
            <dl className="kb-divide-y text-xs sm:text-sm">
              <div className="py-2 flex justify-between">
                <dt style={{ color: 'var(--color-text-secondary)' }}>Title</dt>
                <dd className="font-semibold">{form.title}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt style={{ color: 'var(--color-text-secondary)' }}>Matchup</dt>
                <dd className="font-semibold">
                  {form.teamACode} ({form.teamAXI.length} players) vs {form.teamBCode} ({form.teamBXI.length} players)
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt style={{ color: 'var(--color-text-secondary)' }}>Format & Venue</dt>
                <dd className="font-semibold">
                  {form.format} · {form.venue}
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt style={{ color: 'var(--color-text-secondary)' }}>Status & Type</dt>
                <dd className="font-semibold">
                  {form.status} · {form.isSimulated ? 'Simulated' : 'Real-data'}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Wizard Footer */}
        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="pt-4 border-t flex items-center justify-between gap-3"
        >
          <Button
            variant="secondary"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => {
                if (validateCurrentStep()) setStep((s) => s + 1);
              }}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={handleSave} disabled={saving}>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Confirm & Create Match'}</span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

