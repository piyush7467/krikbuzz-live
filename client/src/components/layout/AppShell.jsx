import React from 'react';
import { TopBar } from './TopBar';

export function AppShell({ connectionStatus, user, onLogout, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#070D19] text-[#F8FAFC]">
      <TopBar
        connectionStatus={connectionStatus}
        user={user}
        onLogout={onLogout}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {children}
      </main>
    </div>
  );
}
