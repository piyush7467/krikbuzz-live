import React from 'react';
import { ErrorState, Skeleton } from '../../../components/ui';
import { useMatches } from '../hooks/useMatches';
import { MatchCentreHero } from '../components/MatchCentreHero';
import { MatchFilters } from '../components/MatchFilters';
import { FeaturedMatch } from '../components/FeaturedMatch';
import { LiveMatchesSection } from '../components/LiveMatchesSection';
import { UpcomingFixturesSection } from '../components/UpcomingFixturesSection';
import { RecentResultsSection } from '../components/RecentResultsSection';
import { MatchSidebar } from '../components/MatchSidebar';
import { MatchEmptyState } from '../components/MatchEmptyState';
import { LatestNewsSection } from '../components/LatestNewsSection';

export function MatchesPage() {
  const {
    teams,
    teamMeta,
    tournaments,
    counts,
    loading,
    error,
    reload,
    statusTab,
    setStatusTab,
    formatFilter,
    setFormatFilter,
    tournamentFilter,
    setTournamentFilter,
    onlyFollowed,
    setOnlyFollowed,
    search,
    setSearch,
    followedTeams,
    toggleFollowTeam,
    featuredMatch,
    otherLiveMatches,
    upcomingMatches,
    completedMatches,
    filteredMatches,
  } = useMatches();

  const liveMatches = [featuredMatch, ...otherLiveMatches].filter(Boolean);
  const primaryMatchId = featuredMatch?.matchId || filteredMatches[0]?.matchId || 'demo';

  function scrollToDiscovery(nextTab) {
    setStatusTab(nextTab);
    const el = document.getElementById('match-discovery');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="space-y-6">
      <MatchCentreHero
        liveCount={counts.LIVE}
        liveMatches={liveMatches}
        onExploreLive={() => scrollToDiscovery('LIVE')}
        onExploreUpcoming={() => scrollToDiscovery('UPCOMING')}
      />

      <div id="match-discovery" className="kb-stagger-item" style={{ animationDelay: '60ms' }}>
        <MatchFilters
          statusTab={statusTab}
          onStatusChange={setStatusTab}
          counts={counts}
          formatFilter={formatFilter}
          onFormatChange={setFormatFilter}
          tournaments={tournaments}
          tournamentFilter={tournamentFilter}
          onTournamentChange={setTournamentFilter}
          search={search}
          onSearchChange={setSearch}
          onlyFollowed={onlyFollowed}
          onToggleOnlyFollowed={() => setOnlyFollowed((v) => !v)}
          hasFollowedTeams={followedTeams.length > 0}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
          <div className="space-y-4">
            <Skeleton className="h-52" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          {/* Main Content (~70%) */}
          <div className="space-y-6 min-w-0">
            {filteredMatches.length === 0 ? (
              <MatchEmptyState
                title={
                  search.trim()
                    ? 'No matches found for your search.'
                    : statusTab === 'LIVE'
                      ? 'No live matches right now.'
                      : statusTab === 'UPCOMING'
                        ? 'No upcoming fixtures.'
                        : 'No completed results yet.'
                }
                description={
                  search.trim()
                    ? 'Try clearing your search or switching format/tournament filters.'
                    : 'Explore upcoming fixtures or revisit recent results.'
                }
              />
            ) : (
              <>
                {featuredMatch && (
                  <div className="kb-stagger-item" style={{ animationDelay: '120ms' }}>
                    <FeaturedMatch match={featuredMatch} teamMeta={teamMeta} />
                  </div>
                )}

                <LiveMatchesSection matches={otherLiveMatches} teamMeta={teamMeta} />

                <UpcomingFixturesSection
                  matches={upcomingMatches}
                  teamMeta={teamMeta}
                  showEmpty={statusTab === 'UPCOMING'}
                />

                <RecentResultsSection
                  matches={completedMatches}
                  teamMeta={teamMeta}
                  showEmpty={statusTab === 'COMPLETED'}
                />
              </>
            )}

            <LatestNewsSection />
          </div>

          {/* Right Sidebar (~30%) */}
          <div className="min-w-0 kb-stagger-item" style={{ animationDelay: '180ms' }}>
            <MatchSidebar
              upcomingMatches={upcomingMatches}
              completedMatches={completedMatches}
              teams={teams}
              teamMeta={teamMeta}
              followedTeams={followedTeams}
              onToggleTeam={toggleFollowTeam}
              primaryMatchId={primaryMatchId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
