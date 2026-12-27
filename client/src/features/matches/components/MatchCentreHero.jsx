import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Calendar, Radio } from 'lucide-react';

export function MatchCentreHero({
  liveCount = 0,
  liveMatches = [],
  onExploreLive,
  onExploreUpcoming,
}) {
  const [videoAvailable, setVideoAvailable] = useState(true);
  const [allowAutoplay, setAllowAutoplay] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = Boolean(navigator.connection?.saveData);
    setAllowAutoplay(!mq.matches && !saveData);

    const onChange = (e) => setAllowAutoplay(!e.matches && !saveData);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const topLive = liveMatches[0] || null;

  return (
    <section
      aria-label="Cricket Match Centre Hero"
      style={{
        borderRadius: '20px',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-elevated)',
      }}
      className="relative overflow-hidden border min-h-[340px] sm:min-h-[380px] lg:h-[416px] flex items-center"
    >
      {/* Full-Bleed Background Video / Poster Fallback (object-position keeps ball & stumps visible) */}
      {videoAvailable && allowAutoplay ? (
        <video
          src="/videos/cricket-stadium-hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero-stadium-poster.jpg"
          onError={() => setVideoAvailable(false)}
          className="absolute inset-0 w-full h-full object-cover object-[80%_65%] kb-hero-image-in"
          aria-hidden="true"
        />
      ) : (
        <img
          src="/images/hero-stadium-poster.jpg"
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-[80%_65%] ${
            allowAutoplay ? 'kb-ken-burns' : ''
          }`}
          aria-hidden="true"
        />
      )}

      {/* Multi-Directional Forest-Green Overlay: deep on left for contrast, transparent toward right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(92deg, rgba(16, 72, 48, 0.95) 0%, rgba(20, 88, 60, 0.84) 36%, rgba(23, 107, 69, 0.38) 66%, rgba(23, 107, 69, 0.05) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 sm:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 72, 48, 0.72) 0%, rgba(16, 72, 48, 0.55) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 w-full px-5 sm:px-9 lg:px-12 py-8 flex flex-col justify-between gap-6">
        <div className="max-w-xl space-y-3.5">
          {/* Eyebrow + Live Count */}
          <div className="flex flex-wrap items-center gap-2.5 kb-hero-fade-up">
            <span
              style={{
                backgroundColor: 'rgba(20, 88, 60, 0.72)',
                borderColor: 'rgba(255, 255, 255, 0.28)',
                color: 'var(--color-text-inverse)',
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider"
            >
              <Radio className="w-3 h-3 kb-live-dot" aria-hidden="true" />
              <span className="tabular-nums">{liveCount} Live</span>
            </span>
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
              THE CRICKET MATCH CENTRE
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold tracking-tight text-white leading-[1.08] kb-hero-stagger-1">
            Every match. Every moment.
          </h1>

          {/* Supporting Text */}
          <p className="text-sm sm:text-base text-white/90 max-w-md leading-relaxed kb-hero-stagger-2">
            Follow the action, discover upcoming fixtures and experience every delivery.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1 kb-hero-stagger-3">
            <button
              type="button"
              onClick={onExploreLive}
              style={{
                backgroundColor: 'var(--color-text-inverse)',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus min-h-[44px] inline-flex items-center gap-2 px-5 text-sm font-bold hover:opacity-95 transition-all cursor-pointer group"
            >
              <span>Explore Live Matches</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExploreUpcoming}
              style={{
                backgroundColor: 'rgba(20, 88, 60, 0.65)',
                borderColor: 'rgba(255, 255, 255, 0.42)',
                color: 'var(--color-text-inverse)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus min-h-[44px] inline-flex items-center gap-2 px-4 border text-sm font-semibold hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Upcoming Fixtures</span>
            </button>
          </div>
        </div>

        {/* Live Match Ticker Pill */}
        {topLive && (
          <div className="flex flex-wrap items-center gap-2 kb-hero-stagger-4">
            <Link
              to={`/matches/${topLive.matchId}`}
              style={{
                backgroundColor: 'rgba(247, 248, 242, 0.95)',
                color: 'var(--color-text-primary)',
                borderRadius: 'var(--radius-pill)',
              }}
              className="kb-focus inline-flex items-center gap-2.5 px-3.5 py-1.5 text-xs font-semibold shadow-sm hover:bg-white transition-colors tabular-nums"
            >
              <span
                className="w-2 h-2 rounded-full kb-live-dot"
                style={{ backgroundColor: 'var(--color-primary)' }}
                aria-hidden="true"
              />
              <span>
                {topLive.teamACode || topLive.teamA} vs {topLive.teamBCode || topLive.teamB}:{' '}
                <strong style={{ color: 'var(--color-primary)' }}>
                  {topLive.score?.runs ?? 0}/{topLive.score?.wickets ?? 0}
                </strong>{' '}
                ({topLive.score?.overs ?? '0.0'} ov)
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
