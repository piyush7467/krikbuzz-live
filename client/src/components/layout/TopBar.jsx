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
    <header className="sticky top-0 z-40 bg-[#070D19]/95 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left: Wordmark + Desktop Nav */}
        <div className="flex items-center gap-6 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            </span>
            <span className="font-bold tracking-tight text-base text-white">
              Krikbuzz <span className="text-emerald-400">Live</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`
                }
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
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#142038] border border-slate-700/60"
                title={user.name}
              >
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[110px] truncate">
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
              className="min-h-[36px] inline-flex items-center px-3.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      {/* Compact Sticky Mobile/Tablet 5-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-slate-800/70 bg-[#0A1120]"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 min-h-[48px] py-1.5 text-[11px] font-medium border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isActive
                    ? 'border-emerald-400 text-emerald-400 bg-emerald-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`
              }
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
