import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiRequest, getWsBaseUrl } from '../../services/api';

const MatchContext = createContext(null);
const DEMO_MATCH_ID = 'demo';

export function MatchProvider({ matchId = DEMO_MATCH_ID, children }) {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [teams, setTeams] = useState([]);
  const [squads, setSquads] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState(
    navigator.onLine ? 'reconnecting' : 'offline'
  );

  const lastSeqRef = useRef(0);
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const retryAttemptRef = useRef(0);
  const isUnmountedRef = useRef(false);

  const mergeBalls = useCallback((incomingList) => {
    if (!incomingList || incomingList.length === 0) return;
    setBalls((prev) => {
      const bySeq = new Map(prev.map((b) => [b.seq, b]));
      for (const b of incomingList) {
        const existing = bySeq.get(b.seq);
        bySeq.set(b.seq, existing ? { ...existing, ...b } : b);
        if (b.seq > lastSeqRef.current) {
          lastSeqRef.current = b.seq;
        }
      }
      return Array.from(bySeq.values()).sort((a, b) => a.seq - b.seq);
    });
  }, []);

  const recoverGap = useCallback(
    async (fromSeq) => {
      try {
        const data = await apiRequest(`/matches/${matchId}/balls?since=${fromSeq}`);
        if (data.balls?.length) {
          mergeBalls(data.balls);
        }
      } catch {
        // Will recover on next reconnect if network is down
      }
    },
    [matchId, mergeBalls]
  );

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [matchRes, ballsRes, chatRes, teamsRes, squadsRes] = await Promise.all([
        apiRequest(`/matches/${matchId}`),
        apiRequest(`/matches/${matchId}/balls?since=0`),
        apiRequest(`/matches/${matchId}/chat`).catch(() => ({ messages: [] })),
        apiRequest('/teams').catch(() => ({ teams: [] })),
        apiRequest(`/matches/${matchId}/squads`).catch(() => null),
      ]);

      setMatch(matchRes.match || null);
      mergeBalls(ballsRes.balls || []);
      setChatMessages(chatRes.messages || []);
      setTeams(teamsRes.teams || []);
      setSquads(squadsRes);
    } catch (err) {
      setError(err.message || 'Failed to load match data');
    } finally {
      setLoading(false);
    }
  }, [matchId, mergeBalls]);

  const connectWebSocket = useCallback(() => {
    if (isUnmountedRef.current) return;
    if (!navigator.onLine) {
      setConnectionStatus('offline');
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setConnectionStatus('reconnecting');
    const wsUrl = `${getWsBaseUrl()}?matchId=${encodeURIComponent(matchId)}&since=${lastSeqRef.current}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      retryAttemptRef.current = 0;
      setConnectionStatus('live');
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'ball') {
        if (msg.seq <= lastSeqRef.current) {
          return; // Deduplicate stale or duplicate event
        }
        const isLiveStep = lastSeqRef.current > 0 && msg.seq === lastSeqRef.current + 1;
        if (msg.seq > lastSeqRef.current + 1 && lastSeqRef.current > 0) {
          recoverGap(lastSeqRef.current);
        }

        mergeBalls([msg]);

        if (
          isLiveStep &&
          msg.wicket &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted' &&
          localStorage.getItem('kb_wicket_alerts_enabled') === 'true'
        ) {
          const title = `WICKET! ${msg.batter || 'Batter'} out (${msg.dismissalType || 'out'})`;
          const body = `${msg.score?.runs ?? 0}/${msg.score?.wickets ?? 0} (${msg.score?.overs ?? '0.0'} ov) · Bowler: ${msg.bowler || 'Bowler'}`;
          try {
            new Notification(title, { body, tag: `kb-wicket-${matchId}-${msg.seq}` });
          } catch {
            // Ignore notification errors in restricted contexts
          }
        }
        setMatch((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            lastSeq: msg.seq,
            currentInnings: msg.currentInnings ?? msg.innings ?? prev.currentInnings,
            score: msg.score ?? prev.score,
            striker: msg.batter || prev.striker,
            bowler: msg.bowler || prev.bowler,
          };
        });
      } else if (msg.type === 'commentary') {
        setBalls((prev) =>
          prev.map((b) => (b.seq === msg.seq ? { ...b, commentary: msg.commentary } : b))
        );
      } else if (msg.type === 'chat' && msg.message) {
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === msg.message.id)) return prev;
          return [...prev, msg.message].slice(-100);
        });
      } else if (msg.type === 'innings_summary' && msg.summary) {
        setMatch((prev) => {
          if (!prev) return prev;
          const existing = Array.isArray(prev.inningsSummaries) ? prev.inningsSummaries : [];
          const filtered = existing.filter((s) => s.innings !== msg.summary.innings);
          return {
            ...prev,
            inningsSummaries: [...filtered, msg.summary].sort((a, b) => a.innings - b.innings),
          };
        });
      }
    };

    ws.onclose = () => {
      if (isUnmountedRef.current) return;
      if (!navigator.onLine) {
        setConnectionStatus('offline');
        return;
      }
      setConnectionStatus('reconnecting');
      const delay = Math.min(10000, 1000 * 2 ** retryAttemptRef.current);
      retryAttemptRef.current += 1;
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = setTimeout(connectWebSocket, delay);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [matchId, mergeBalls, recoverGap]);

  useEffect(() => {
    isUnmountedRef.current = false;
    loadInitialData().then(() => {
      connectWebSocket();
    });

    const handleOnline = () => {
      connectWebSocket();
    };
    const handleOffline = () => {
      setConnectionStatus('offline');
      if (wsRef.current) wsRef.current.close();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      isUnmountedRef.current = true;
      clearTimeout(reconnectTimerRef.current);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [loadInitialData, connectWebSocket]);

  const appendChatMessage = useCallback((message) => {
    setChatMessages((prev) => {
      if (prev.some((m) => m.id === message.id)) return prev;
      return [...prev, message].slice(-100);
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

  const value = useMemo(
    () => ({
      matchId,
      match,
      balls,
      chatMessages,
      teams,
      teamMeta,
      squads,
      loading,
      error,
      connectionStatus,
      retry: loadInitialData,
      appendChatMessage,
    }),
    [
      matchId,
      match,
      balls,
      chatMessages,
      teams,
      teamMeta,
      squads,
      loading,
      error,
      connectionStatus,
      loadInitialData,
      appendChatMessage,
    ]
  );

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
}

export function useMatch() {
  const ctx = useContext(MatchContext);
  if (!ctx) {
    throw new Error('useMatch must be used inside MatchProvider');
  }
  return ctx;
}

