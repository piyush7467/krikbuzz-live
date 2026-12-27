import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Consistent 250-350ms route transition wrapper (transform + opacity only).
 * Resets scroll position smoothly on route change without reanimating TopBar.
 */
export function PageTransition({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div key={pathname} className="kb-page-enter">
      {children}
    </div>
  );
}

/**
 * Counts up a numeric value on initial mount only, respecting prefers-reduced-motion.
 */
export function AnimatedCount({ value, duration = 500 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(target);
      return undefined;
    }

    let frameId;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return <>{display}</>;
}

