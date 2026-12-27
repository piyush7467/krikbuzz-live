import React from 'react';

export function ChatMessage({ message, isOwn = false }) {
  const initials = (message.userName || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`flex items-start gap-2.5 transition-opacity duration-200 ${
        isOwn ? 'flex-row-reverse' : ''
      }`}
    >
      <div
        style={{
          backgroundColor: isOwn ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
          color: isOwn ? 'var(--color-text-inverse)' : 'var(--color-primary)',
          borderColor: 'var(--color-border)',
        }}
        className="w-8 h-8 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
        aria-hidden="true"
      >
        {initials}
      </div>

      <div className={`min-w-0 max-w-[82%] sm:max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`flex items-baseline gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
          <span
            className="text-xs font-bold"
            style={{ color: isOwn ? 'var(--color-primary)' : 'var(--color-text-primary)' }}
          >
            {message.userName}
          </span>
          <span
            className="tabular-nums text-[11px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        <div
          style={{
            backgroundColor: isOwn ? 'var(--color-accent)' : 'var(--color-surface-secondary)',
            borderColor: isOwn ? 'rgba(23, 107, 69, 0.25)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
            borderRadius: 'var(--radius-md)',
          }}
          className="px-3.5 py-2.5 border text-sm sm:text-[15px] leading-relaxed break-words whitespace-pre-wrap"
        >
          {message.text}
        </div>
      </div>
    </div>
  );
}

