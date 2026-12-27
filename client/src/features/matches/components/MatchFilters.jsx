import React from 'react';
import { Calendar, Radio, Search, Trophy } from 'lucide-react';

const STATUS_TABS = [
  { id: 'ALL', label: 'All Matches', icon: null },
  { id: 'LIVE', label: 'Live', icon: Radio },
  { id: 'UPCOMING', label: 'Upcoming', icon: Calendar },
  { id: 'COMPLETED', label: 'Results', icon: Trophy },
];

const FORMATS = ['ALL', 'T20', 'ODI', 'Test'];

export function MatchFilters({
  statusTab,
  onStatusChange,
  counts,
  formatFilter,
  onFormatChange,
  tournaments,
  tournamentFilter,
  onTournamentChange,
  search,
  onSearchChange,
  onlyFollowed,
  onToggleOnlyFollowed,
  hasFollowedTeams,
}) {
  return (
    <div className="space-y-3">
      {/* Row 1: Status Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STATUS_TABS.map(({ id, label, icon: Icon }) => {
            const active = statusTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onStatusChange(id)}
                style={{
                  backgroundColor: active ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: active ? 'var(--color-text-inverse)' : 'var(--color-text-primary)',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                }}
                className="kb-focus min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer tabular-nums shrink-0"
              >
                {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{label}</span>
                <span className="opacity-85">({counts[id] ?? 0})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--color-text-secondary)' }}
            aria-hidden="true"
          />
          <label htmlFor="matches-search-input" className="sr-only">
            Search team, tournament or venue
          </label>
          <input
            id="matches-search-input"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search team, tournament or venue..."
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="kb-focus min-h-[40px] w-full border pl-9 pr-3 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Row 2: Format Pills + Tournament Selector + Followed Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {FORMATS.map((fmt) => {
            const active = formatFilter === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => onFormatChange(fmt)}
                style={{
                  backgroundColor: active ? 'var(--color-accent)' : 'var(--color-surface)',
                  color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                }}
                className="kb-focus min-h-[34px] px-3 border text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {fmt === 'ALL' ? 'All Formats' : fmt}
              </button>
            );
          })}
        </div>

        {tournaments.length > 0 && (
          <div>
            <label htmlFor="tournament-filter" className="sr-only">
              Filter by tournament
            </label>
            <select
              id="tournament-filter"
              value={tournamentFilter}
              onChange={(e) => onTournamentChange(e.target.value)}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus min-h-[34px] border px-2.5 text-xs font-semibold"
            >
              <option value="ALL">All Tournaments</option>
              {tournaments.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}

        {hasFollowedTeams && (
          <button
            type="button"
            onClick={onToggleOnlyFollowed}
            style={{
              backgroundColor: onlyFollowed ? 'var(--color-accent)' : 'var(--color-surface)',
              borderColor: onlyFollowed ? 'var(--color-primary)' : 'var(--color-border)',
              color: onlyFollowed ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="kb-focus min-h-[34px] px-3 border text-xs font-semibold cursor-pointer"
          >
            Followed Teams Only
          </button>
        )}
      </div>
    </div>
  );
}

