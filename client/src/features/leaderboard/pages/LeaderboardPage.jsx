import React, { useCallback, useEffect, useState } from 'react';
import { Award, Trophy } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { apiRequest } from '../../../services/api';
import { EmptyState, ErrorState, Spinner } from '../../../components/ui';

export function LeaderboardPage() {
  const { matchId } = useMatch();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest(`/matches/${matchId}/leaderboard`);
      setRows(data.leaderboard || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  if (loading) return <Spinner label="Loading leaderboard..." />;
  if (error) return <ErrorState message={error} onRetry={loadLeaderboard} />;

  const topThree = rows.slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Leaderboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">Live match prediction standings</p>
        </div>
        <span className="tabular-nums text-xs text-slate-400">{rows.length} ranked fans</span>
      </div>

      {rows.length === 0 ? (
        <div className="surface-card rounded-xl">
          <EmptyState
            icon={Trophy}
            title="No rankings yet"
            description="Rankings appear once fans submit predictions and overs complete."
          />
        </div>
      ) : (
        <>
          {/* Highlighted Top 3 */}
          <section aria-label="Top three predictors" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {topThree.map((entry) => (
              <div
                key={entry.userId}
                className={`rounded-xl p-4 border ${
                  entry.rank === 1
                    ? 'scoreboard-banner border-emerald-500/40'
                    : 'surface-card'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="tabular-nums text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Rank #{entry.rank}
                  </span>
                  <Award
                    className={`w-4 h-4 ${
                      entry.rank === 1 ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="text-sm font-semibold text-white truncate">{entry.name}</div>
                <div className="tabular-nums text-2xl font-extrabold text-white mt-1">
                  {entry.points}{' '}
                  <span className="text-xs font-normal text-slate-400">pts</span>
                </div>
              </div>
            ))}
          </section>

          {/* Responsive Ranking Table */}
          <section aria-label="Full standings" className="surface-card rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 px-4 py-2.5 border-b border-slate-800/80 bg-[#0B1222]/80 text-[11px] uppercase tracking-wider font-semibold text-slate-400">
              <span className="col-span-2">Rank</span>
              <span className="col-span-7">Fan</span>
              <span className="col-span-3 text-right">Points</span>
            </div>
            <ol className="divide-y divide-slate-800/60">
              {rows.map((entry) => (
                <li
                  key={entry.userId}
                  className="grid grid-cols-12 px-4 py-3 items-center hover:bg-[#142038]/50 transition-colors"
                >
                  <span className="col-span-2 tabular-nums text-sm font-bold text-slate-300">
                    #{entry.rank}
                  </span>
                  <span className="col-span-7 text-sm font-medium text-slate-100 truncate pr-2">
                    {entry.name}
                  </span>
                  <span className="col-span-3 text-right tabular-nums text-sm font-bold text-emerald-400">
                    {entry.points}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
