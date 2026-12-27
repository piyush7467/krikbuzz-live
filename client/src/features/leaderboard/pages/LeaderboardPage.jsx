import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Badge, Card, EmptyState, ErrorState, Select, Spinner } from '../../../components/ui';
import { LeaderboardHero } from '../components/LeaderboardHero';
import { LeaderboardPodium } from '../components/LeaderboardPodium';
import { LeaderboardTable } from '../components/LeaderboardTable';
import { PersonalPerformance } from '../components/PersonalPerformance';
import { LeaderboardSidebar } from '../components/LeaderboardSidebar';

export function LeaderboardPage() {
  const { matchId, match, teamMeta } = useMatch();
  const { token, user } = useAuth();

  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState(matchId);
  const [rows, setRows] = useState([]);
  const [myPredictions, setMyPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiRequest('/matches')
      .then((res) => setMatches(res.matches || []))
      .catch(() => {});
  }, []);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lbRes, predRes] = await Promise.all([
        apiRequest(`/matches/${selectedMatchId}/leaderboard`),
        token
          ? apiRequest(`/matches/${selectedMatchId}/predictions/me`, { token }).catch(() => ({
              predictions: [],
            }))
          : Promise.resolve({ predictions: [] }),
      ]);
      setRows(lbRes.leaderboard || []);
      setMyPredictions(predRes.predictions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedMatchId, token]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  return (
    <div className="space-y-6">
      <LeaderboardHero />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Leaderboard (~75%) */}
        <div className="lg:col-span-9 space-y-5 min-w-0">
          <PersonalPerformance
            user={user}
            myPredictions={myPredictions}
            leaderboardRows={rows}
          />

          <Card className="overflow-hidden">
            {/* Controls Header */}
            <div
              style={{ borderColor: 'var(--color-border)' }}
              className="px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <Badge tone="live">Current Match</Badge>
                <span
                  className="tabular-nums text-xs font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {rows.length} {rows.length === 1 ? 'ranked fan' : 'ranked fans'}
                </span>
              </div>

              {matches.length > 1 ? (
                <div className="w-full sm:w-64">
                  <Select
                    id="leaderboard-match-select"
                    aria-label="Select match leaderboard"
                    value={selectedMatchId}
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                  >
                    {matches.map((m) => (
                      <option key={m.matchId} value={m.matchId}>
                        {m.teamA} vs {m.teamB} ({m.matchId})
                      </option>
                    ))}
                  </Select>
                </div>
              ) : (
                match && (
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {match.teamA} vs {match.teamB}
                  </span>
                )
              )}
            </div>

            {loading ? (
              <Spinner label="Loading leaderboard..." />
            ) : error ? (
              <div className="p-4">
                <ErrorState message={error} onRetry={loadLeaderboard} />
              </div>
            ) : rows.length === 0 ? (
              <EmptyState
                icon={Trophy}
                title="No rankings yet"
                description="Rankings appear once fans submit predictions and overs complete."
                action={
                  <Link
                    to="/predictions"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-text-inverse)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                    className="kb-focus min-h-[40px] inline-flex items-center px-4 text-xs font-semibold hover:opacity-90"
                  >
                    Make First Prediction
                  </Link>
                }
              />
            ) : (
              <>
                <LeaderboardPodium rows={rows} currentUserId={user?.id} />
                <LeaderboardTable rows={rows} currentUserId={user?.id} />
              </>
            )}
          </Card>
        </div>

        {/* Right Sidebar (~25%) */}
        <div className="lg:col-span-3 min-w-0">
          <LeaderboardSidebar match={match} teamMeta={teamMeta} />
        </div>
      </div>
    </div>
  );
}
