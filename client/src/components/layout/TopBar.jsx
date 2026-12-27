import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Activity, LogOut, MessageSquare, Sparkles, Target, Trophy } from 'lucide-react';
import { Button, ConnectionPill } from '../ui';

export const NAV_ITEMS = [
  { to: '/', label: 'Live', icon: Activity },
  { to: '/predictions', label: 'Predictions', icon: Target },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/chat', label: 'Fan Zone', icon: MessageSquare },
  { to: '/ask', label: 'Ask AI', icon: Sparkles },
];

export function TopBar({ connectionStatus, user, onLogout }) {
  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U';

  return (
    <header
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
      className="sticky top-0 z-40 border-b"
    >
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-3">
        {/* Left: Wordmark + Desktop Nav */}
        <div className="flex items-center gap-7 min-w-0">
          <Link
            to="/"
            className="kb-focus flex items-center gap-2.5 shrink-0 rounded-lg"
          >
            <span
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
              }}
              className="w-7 h-7 rounded-[var(--radius-sm)] flex items-center justify-center font-bold text-xs tracking-tight"
              aria-hidden="true"
            >
              KB
            </span>
            <span
              className="font-bold tracking-tight text-base"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Krikbuzz <span style={{ color: 'var(--color-primary)' }}>Live</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--color-accent)' : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                })}
                className="kb-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-semibold transition-colors hover:opacity-85"
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Connection indicator + Profile / Auth */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ConnectionPill status={connectionStatus} />

          {user ? (
            <div className="flex items-center gap-2">
              <div
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border"
                title={user.name}
              >
                <span
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-text-inverse)',
                  }}
                  className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
                >
                  {userInitial}
                </span>
                <span
                  className="hidden sm:inline text-xs font-semibold max-w-[110px] truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {user.name}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Link
              to="/auth"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus min-h-[36px] inline-flex items-center px-3.5 text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      {/* Compact Sticky Mobile/Tablet 5-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
        className="lg:hidden border-t"
      >
        <div className="max-w-[1320px] mx-auto grid grid-cols-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderColor: isActive ? 'var(--color-primary)' : 'transparent',
                backgroundColor: isActive ? 'var(--color-accent-subtle)' : 'transparent',
              })}
              className="kb-focus flex flex-col items-center justify-center gap-1 min-h-[48px] py-1.5 text-[11px] font-semibold border-b-2 transition-colors"
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
