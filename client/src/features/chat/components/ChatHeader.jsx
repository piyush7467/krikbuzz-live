import React from 'react';
import { ConnectionStatus } from './ConnectionStatus';

export function ChatHeader({ match, connectionStatus, messageCount = 0, activeChannelLabel = 'Live Chat' }) {
  const title = match ? `${match.teamA} vs ${match.teamB} — ${activeChannelLabel}` : activeChannelLabel;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface-secondary)',
        borderColor: 'var(--color-border)',
      }}
      className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{
            backgroundColor:
              connectionStatus === 'live'
                ? 'var(--color-success)'
                : connectionStatus === 'reconnecting'
                  ? 'var(--color-warning)'
                  : 'var(--color-danger)',
          }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h2
            className="text-sm sm:text-base font-bold truncate"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {title}
          </h2>
          <p className="text-[11px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
            {messageCount} {messageCount === 1 ? 'message' : 'messages'} · AI-moderated · 5 msgs / 10s
          </p>
        </div>
      </div>

      <ConnectionStatus status={connectionStatus} />
    </div>
  );
}

