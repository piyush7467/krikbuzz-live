import React from 'react';
import { BarChart3, MessageSquare, Users } from 'lucide-react';
import { Card } from '../../../components/ui';

export const CHANNELS = [
  {
    id: 'match',
    label: 'Match Chat',
    description: 'Live match discussion',
    icon: MessageSquare,
    live: true,
  },
  {
    id: 'general',
    label: 'General',
    description: 'Casual cricket chat',
    icon: Users,
    live: false,
  },
  {
    id: 'talk',
    label: 'Cricket Talk',
    description: 'News & analysis',
    icon: BarChart3,
    live: false,
  },
];

export function ChatChannelSidebar({ activeChannel, onSelectChannel, messageCount = 0 }) {
  return (
    <aside aria-label="Chat channels">
      {/* Desktop vertical sidebar */}
      <Card className="hidden lg:block p-2.5 space-y-1">
        <div
          className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Channels
        </div>
        {CHANNELS.map(({ id, label, description, icon: Icon, live }) => {
          const isActive = activeChannel === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectChannel(id)}
              style={{
                backgroundColor: isActive ? 'var(--color-accent)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-primary)',
                borderRadius: 'var(--radius-sm)',
              }}
              className="kb-focus w-full flex items-center justify-between gap-2 px-2.5 py-2.5 text-left transition-colors hover:bg-[var(--color-surface-secondary)] cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{label}</div>
                  <div
                    className="text-[11px] truncate"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {description}
                  </div>
                </div>
              </div>
              {live && messageCount > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-text-inverse)',
                  }}
                  className="tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                >
                  {messageCount}
                </span>
              )}
            </button>
          );
        })}
      </Card>

      {/* Mobile/Tablet compact channel selector */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
        {CHANNELS.map(({ id, label, icon: Icon }) => {
          const isActive = activeChannel === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectChannel(id)}
              style={{
                backgroundColor: isActive ? 'var(--color-accent)' : 'var(--color-surface)',
                borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
              className="kb-focus inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

