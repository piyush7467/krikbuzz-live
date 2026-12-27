import React, { useEffect, useState } from 'react';
import { Settings2 } from 'lucide-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Button, Select } from '../../../components/ui';

export function AdminSimulatorPanel({ match, teams, onConfigured }) {
  const { token, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [teamACode, setTeamACode] = useState(match?.teamACode || 'IND');
  const [teamBCode, setTeamBCode] = useState(match?.teamBCode || 'AUS');
  const [squadA, setSquadA] = useState([]);
  const [squadB, setSquadB] = useState([]);
  const [selectedA, setSelectedA] = useState([]);
  const [selectedB, setSelectedB] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!open) return;
    apiRequest(`/teams/${teamACode}/players`)
      .then((res) => {
        const players = res.players || [];
        setSquadA(players);
        setSelectedA(players.slice(0, 11).map((p) => p.fullName));
      })
      .catch(() => {});
  }, [open, teamACode]);

  useEffect(() => {
    if (!open) return;
    apiRequest(`/teams/${teamBCode}/players`)
      .then((res) => {
        const players = res.players || [];
        setSquadB(players);
        setSelectedB(players.slice(0, 11).map((p) => p.fullName));
      })
      .catch(() => {});
  }, [open, teamBCode]);

  if (user?.role !== 'admin') return null;

  function togglePlayer(list, setList, name) {
    if (list.includes(name)) {
      setList(list.filter((n) => n !== name));
    } else if (list.length < 11) {
      setList([...list, name]);
    }
  }

  async function handleApply(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      await apiRequest(`/matches/${match.matchId}/simulate`, {
        method: 'POST',
        token,
        body: {
          action: 'configure',
          teamACode,
          teamBCode,
          teamAXI: selectedA,
          teamBXI: selectedB,
        },
      });
      setFeedback('Match teams & Playing XIs updated.');
      if (onConfigured) onConfigured();
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ borderColor: 'var(--color-border)' }} className="pt-5 border-t">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{ color: 'var(--color-text-primary)' }}
        className="kb-focus flex items-center justify-between w-full text-xs font-bold cursor-pointer py-1"
      >
        <span className="flex items-center gap-2">
          <Settings2 className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          Admin Simulator Setup
        </span>
        <span style={{ color: 'var(--color-primary)' }}>{open ? 'Hide' : 'Configure'}</span>
      </button>

      {open && (
        <form onSubmit={handleApply} className="mt-3 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <Select
              id="sim-team-a"
              label="Team A"
              value={teamACode}
              onChange={(e) => setTeamACode(e.target.value)}
            >
              {teams.map((t) => (
                <option key={t.shortCode} value={t.shortCode}>
                  {t.flag} {t.name}
                </option>
              ))}
            </Select>
            <Select
              id="sim-team-b"
              label="Team B"
              value={teamBCode}
              onChange={(e) => setTeamBCode(e.target.value)}
            >
              {teams.map((t) => (
                <option key={t.shortCode} value={t.shortCode}>
                  {t.flag} {t.name}
                </option>
              ))}
            </Select>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2.5 border"
          >
            <div>
              <div className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                {teamACode} XI ({selectedA.length}/11)
              </div>
              {squadA.map((p) => (
                <label
                  key={p.fullName}
                  className="flex items-center gap-1.5 py-0.5 cursor-pointer"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <input
                    type="checkbox"
                    checked={selectedA.includes(p.fullName)}
                    onChange={() => togglePlayer(selectedA, setSelectedA, p.fullName)}
                  />
                  <span className="truncate">{p.fullName}</span>
                </label>
              ))}
            </div>
            <div>
              <div className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                {teamBCode} XI ({selectedB.length}/11)
              </div>
              {squadB.map((p) => (
                <label
                  key={p.fullName}
                  className="flex items-center gap-1.5 py-0.5 cursor-pointer"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <input
                    type="checkbox"
                    checked={selectedB.includes(p.fullName)}
                    onChange={() => togglePlayer(selectedB, setSelectedB, p.fullName)}
                  />
                  <span className="truncate">{p.fullName}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" size="sm" disabled={saving} className="w-full">
            {saving ? 'Applying...' : 'Apply Teams & XI'}
          </Button>

          {feedback && <Alert tone="success">{feedback}</Alert>}
        </form>
      )}
    </div>
  );
}
