import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './providers/AuthProvider';
import { MatchProvider, useMatch } from './providers/MatchProvider';
import { AppShell } from '../components/layout/AppShell';
import { LiveMatchPage } from '../features/match/pages/LiveMatchPage';
import { PredictionsPage } from '../features/predictions/pages/PredictionsPage';
import { LeaderboardPage } from '../features/leaderboard/pages/LeaderboardPage';
import { FanChatPage } from '../features/chat/pages/FanChatPage';
import { AskMatchPage } from '../features/ask-match/pages/AskMatchPage';
import { AuthPage } from '../features/auth/pages/AuthPage';

function ShellLayout() {
  const { connectionStatus } = useMatch();
  const { user, logout } = useAuth();

  return (
    <AppShell
      connectionStatus={connectionStatus}
      user={user}
      onLogout={logout}
    >
      <Routes>
        <Route path="/" element={<LiveMatchPage />} />
        <Route path="/predictions" element={<PredictionsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/chat" element={<FanChatPage />} />
        <Route path="/ask" element={<AskMatchPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MatchProvider matchId="demo">
          <ShellLayout />
        </MatchProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

