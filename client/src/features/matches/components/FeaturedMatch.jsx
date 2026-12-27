import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Radio, Star } from 'lucide-react';
import { Badge, TeamCrest } from '../../../components/ui';
import { apiRequest, getWsBaseUrl } from '../../../services/api';
import { getDeliveryBadge } from '../../match/utils/matchStats';

export function FeaturedMatch({ match: initialMatch, teamMeta = {} }) {
  const [liveMatch, setLiveMatch] = useState(initialMatch);
  const [recentBalls, setRecentBalls] = useState([]);
  const lastSeqRef = useRef(0);

  useEffect(() => {
    setLiveMatch(initialMatch);
  }, [initialMatch]);

  // Subscribe to native /ws for the single featured match so its score & recent balls
  // update smoothly in real time without opening WebSockets for every card.
  useEffect(() => {
    if (!initialMatch?.matchId || initialMatch.status !== 'live') return undefined;

    let active = true;
    let ws = null;

    apiRequest(`/matches/${initialMatch.matchId}/balls?since=0`)
      .then((res) => {
        if (!active) return;
        const balls = res.balls || [];
        setRecentBalls(balls.slice(-6));
        if (balls.length > 0) {
          lastSeqRef.current = balls[balls.length - 1].seq;
        }

        const wsUrl = `${getWsBaseUrl()}?matchId=${encodeURIComponent(initialMatch.matchId)}&since=${lastSeqRef.current}`;
        ws = new WebSocket(wsUrl);
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'ball' && msg.seq > lastSeqRef.current) {
              lastSeqRef.current = msg.seq;
              setRecentBalls((prev) => [...prev, msg].slice(-6));
              if (msg.score) {
                setLiveMatch((prev) =>
                  prev
                    ? {
                        ...prev,
                        score: msg.score,
                        currentInnings: msg.currentInnings ?? msg.innings ?? prev.currentInnings,
                      }
                    : prev
                );
              }
            }
          } catch {
            // ignore malformed frame
          }
        };
      })
      .catch(() => {});

    return () => {
      active = false;
      if (ws) ws.close();
    };
  }, [initialMatch?.matchId, initialMatch?.status]);

  const match = liveMatch || initialMatch;
  if (!match) return null;

  const metaA = teamMeta[match.teamA] || teamMeta[match.teamACode] || {};
  const metaB = teamMeta[match.teamB] || teamMeta[match.teamBCode] || {};

  const runs = match.score?.runs ?? 0;
  const wickets = match.score?.wickets ?? 0;
  const overs = match.score?.overs ?? '0.0';
  const crr = (match.score?.runRate ?? 0).toFixed(2);

  return (
    <section aria-label="Featured live match" className="kb-scoreboard overflow-hidden">
      {/* Broadcast Top Strip */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Star className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h2 className="text-xs sm:text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Featured Match
          </h2>
          <span className="text-xs truncate hidden sm:inline" style={{ color: 'var(--color-text-secondary)' }}>
            · {match.competition || 'International Series'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Badge tone="live">
            <Radio className="w-3 h-3 kb-live-dot" aria-hidden="true" />
            <span>LIVE</span>
          </Badge>
          <Badge tone="neutral">{match.isSimulated ? 'SIMULATED' : 'REAL DATA'}</Badge>
          <Badge tone="neutral">{match.format || 'T20'}</Badge>
        </div>
      </div>

      {/* Opposite Teams & Centered Score (only score numeral animates on change) */}
      <div className="px-4 sm:px-6 py-6 grid grid-cols-1 sm:grid-cols-12 items-center gap-5">
        <div className="sm:col-span-4 flex items-center gap-3 min-w-0">
          <TeamCrest code={metaA.shortCode || match.teamACode || match.teamA} flag={metaA.flag} />
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {metaA.shortCode || match.teamACode || match.teamA}
            </div>
            <div className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
              {match.teamA}
            </div>
          </div>
        </div>

        <div className="sm:col-span-4 text-left sm:text-center tabular-nums">
          <div className="flex items-baseline sm:justify-center gap-2">
            <span
              key={`${runs}-${wickets}`}
              className="text-4xl sm:text-5xl font-bold tracking-tight leading-none kb-score-tick"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {runs}/{wickets}
            </span>
            <span className="text-base font-semibold" style={{ color: 'var(--color-primary)' }}>
              ({overs} ov)
            </span>
          </div>
          <div className="mt-1.5 flex items-center sm:justify-center gap-3 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            <span>
              CRR <strong style={{ color: 'var(--color-primary)' }}>{crr}</strong>
            </span>
            <span>·</span>
            <span>Innings {match.currentInnings || 1} of 2</span>
          </div>

          {recentBalls.length > 0 && (
            <div className="mt-3 flex items-center sm:justify-center gap-1.5">
              {recentBalls.map((b, idx) => {
                const badge = getDeliveryBadge(b);
                const isNewest = idx === recentBalls.length - 1;
                return (
                  <span
                    key={b.seq}
                    style={badge.style}
                    title={`Over ${b.over}.${b.ball}: ${badge.aria}`}
                    className={`tabular-nums min-w-[26px] h-6 px-1.5 rounded-full border text-[11px] font-bold inline-flex items-center justify-center ${
                      isNewest ? 'kb-ball-pop' : ''
                    }`}
                  >
                    {badge.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="sm:col-span-4 flex items-center sm:justify-end gap-3 min-w-0">
          <div className="sm:text-right min-w-0 order-2 sm:order-1">
            <div className="text-base sm:text-lg font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {metaB.shortCode || match.teamBCode || match.teamB}
            </div>
            <div className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
              {match.teamB}
            </div>
          </div>
          <div className="order-1 sm:order-2">
            <TeamCrest code={metaB.shortCode || match.teamBCode || match.teamB} flag={metaB.flag} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-border)',
        }}
        className="px-4 sm:px-6 py-3 border-t flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 text-xs min-w-0" style={{ color: 'var(--color-text-secondary)' }}>
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{match.venue || 'Krikbuzz Arena'}</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline font-medium" style={{ color: 'var(--color-primary)' }}>
            Live in progress
          </span>
        </div>

        <Link
          to={`/matches/${match.matchId}`}
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
            borderRadius: 'var(--radius-sm)',
          }}
          className="kb-focus min-h-[40px] inline-flex items-center gap-2 px-4 text-xs sm:text-sm font-semibold hover:opacity-90 shrink-0 group"
        >
          <span>View Match Centre</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
