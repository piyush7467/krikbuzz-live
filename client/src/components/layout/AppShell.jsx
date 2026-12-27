import React from 'react';
import { TopBar } from './TopBar';
import { PageTransition } from '../motion';

export function AppShell({ connectionStatus, user, onLogout, children }) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text-primary)',
      }}
    >
      <TopBar
        connectionStatus={connectionStatus}
        user={user}
        onLogout={onLogout}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
