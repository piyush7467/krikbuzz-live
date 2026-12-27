import React, { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';

export const WICKET_ALERTS_KEY = 'kb_wicket_alerts_enabled';

export function WicketAlertToggle() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [enabled, setEnabled] = useState(() => {
    if (!supported) return false;
    return (
      localStorage.getItem(WICKET_ALERTS_KEY) === 'true' &&
      Notification.permission === 'granted'
    );
  });

  if (!supported) return null;

  async function handleToggle() {
    if (enabled) {
      localStorage.setItem(WICKET_ALERTS_KEY, 'false');
      setEnabled(false);
      return;
    }

    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'granted') {
      localStorage.setItem(WICKET_ALERTS_KEY, 'true');
      setEnabled(true);
    } else {
      localStorage.setItem(WICKET_ALERTS_KEY, 'false');
      setEnabled(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={enabled}
      style={{
        backgroundColor: enabled ? 'var(--color-accent)' : 'var(--color-surface)',
        borderColor: enabled ? 'var(--color-primary)' : 'var(--color-border-strong)',
        color: enabled ? 'var(--color-primary)' : 'var(--color-text-secondary)',
        borderRadius: 'var(--radius-sm)',
      }}
      className="kb-focus min-h-[36px] inline-flex items-center gap-1.5 px-3 border text-xs font-semibold transition-colors cursor-pointer"
      title={enabled ? 'Disable wicket push notifications' : 'Enable wicket push notifications'}
    >
      {enabled ? (
        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{enabled ? 'Wicket alerts on' : 'Wicket alerts'}</span>
    </button>
  );
}

