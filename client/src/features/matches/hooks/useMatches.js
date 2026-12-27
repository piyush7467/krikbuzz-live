import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMatches, fetchTeams } from '../services/matchesService';

const FOLLOWED_KEY = 'krikbuzz_followed_teams';
const LIVE_POLL_MS = 5000;

function loadFollowedTeams() {
  try {
    const raw = localStorage.getItem(FOLLOWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useMatches() {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statusTab, setStatusTab] = useState('ALL');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [tournamentFilter, setTournamentFilter] = useState('ALL');
  const [onlyFollowed, setOnlyFollowed] = useState(false);
  const [search, setSearch] = useState('');
  const [followedTeams, setFollowedTeams] = useState(loadFollowedTeams);

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const [mRes, tRes] = await Promise.all([
        fetchMatches(),
        fetchTeams().catch(() => ({ teams: [] })),
      ]);
      setMatches(mRes.matches || []);
      setTeams(tRes.teams || []);
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(err.message || 'Unable to load matches');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  // Periodic background refresh when live matches exist so match cards stay fresh
  // without opening N separate WebSocket connections.
  useEffect(() => {
    const hasLive = matches.some((m) => m.status === 'live');
    if (!hasLive) return undefined;

    const timer = setInterval(() => {
      loadAll(true);
    }, LIVE_POLL_MS);

    return () => clearInterval(timer);
  }, [matches, loadAll]);

  const toggleFollowTeam = useCallback((shortCode) => {
    setFollowedTeams((prev) => {
      const next = prev.includes(shortCode)
        ? prev.filter((c) => c !== shortCode)
        : [...prev, shortCode];
      try {
        localStorage.setItem(FOLLOWED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const teamMeta = useMemo(() => {
    const map = {};
    for (const t of teams) {
      map[t.name] = t;
      map[t.shortCode] = t;
    }
    return map;
  }, [teams]);

  const tournaments = useMemo(() => {
    const set = new Set();
    for (const m of matches) {
      if (m.competition) set.add(m.competition);
    }
    return Array.from(set).sort();
  }, [matches]);

  const counts = useMemo(
    () => ({
      ALL: matches.length,
      LIVE: matches.filter((m) => m.status === 'live').length,
      UPCOMING: matches.filter((m) => m.status === 'scheduled').length,
      COMPLETED: matches.filter((m) => m.status === 'completed').length,
    }),
    [matches]
  );

  const filteredMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return matches.filter((m) => {
      if (statusTab === 'LIVE' && m.status !== 'live') return false;
      if (statusTab === 'UPCOMING' && m.status !== 'scheduled') return false;
      if (statusTab === 'COMPLETED' && m.status !== 'completed') return false;
      if (formatFilter !== 'ALL' && (m.format || 'T20') !== formatFilter) return false;
      if (tournamentFilter !== 'ALL' && m.competition !== tournamentFilter) return false;
      if (onlyFollowed && followedTeams.length > 0) {
        const hasA = followedTeams.includes(m.teamACode);
        const hasB = followedTeams.includes(m.teamBCode);
        if (!hasA && !hasB) return false;
      }
      if (q) {
        const hay = `${m.title} ${m.teamA} ${m.teamB} ${m.teamACode || ''} ${m.teamBCode || ''} ${m.venue || ''} ${m.competition || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, statusTab, formatFilter, tournamentFilter, onlyFollowed, followedTeams, search]);

  // Deterministic featured match: 'demo' if live, else first live match.
  const featuredMatch = useMemo(() => {
    const liveList = filteredMatches.filter((m) => m.status === 'live');
    if (liveList.length === 0) return null;
    return liveList.find((m) => m.matchId === 'demo') || liveList[0];
  }, [filteredMatches]);

  const otherLiveMatches = useMemo(() => {
    return filteredMatches.filter(
      (m) => m.status === 'live' && (!featuredMatch || m.matchId !== featuredMatch.matchId)
    );
  }, [filteredMatches, featuredMatch]);

  const upcomingMatches = useMemo(() => {
    return filteredMatches
      .filter((m) => m.status === 'scheduled')
      .sort((a, b) => {
        const ta = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
        const tb = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
        return ta - tb;
      });
  }, [filteredMatches]);

  const completedMatches = useMemo(() => {
    return filteredMatches
      .filter((m) => m.status === 'completed')
      .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  }, [filteredMatches]);

  return {
    matches,
    teams,
    teamMeta,
    tournaments,
    counts,
    loading,
    error,
    reload: () => loadAll(false),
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
  };
}

