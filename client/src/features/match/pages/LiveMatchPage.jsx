import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui';
import { computeLiveMatchStats } from '../utils/matchStats';
import { ScoreboardHero } from '../components/ScoreboardHero';
import { CommentaryFeed } from '../components/CommentaryFeed';
import { MatchSidebar } from '../components/MatchSidebar';

export function LiveMatchPage() {
  const { match, balls, teams, teamMeta, squads, loading, error, retry } = useMatch();

  const stats = useMemo(() => computeLiveMatchStats(match, balls), [match, balls]);

  if (loading && !match) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <Skeleton className="h-56 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error && !match) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  if (!match) {
    return (
      <EmptyState
        icon={Activity}
        title="No live match found"
        description="Waiting for the demo match stream to initialize."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-6 min-w-0">
        <ScoreboardHero match={match} balls={balls} stats={stats} teamMeta={teamMeta} />
        <CommentaryFeed match={match} balls={balls} stats={stats} squads={squads} />
      </div>

      <div className="lg:col-span-4 min-w-0">
        <MatchSidebar match={match} stats={stats} teams={teams} onConfigured={retry} />
      </div>
    </div>
  );
}
