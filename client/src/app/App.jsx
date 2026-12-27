import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './providers/AuthProvider';
import { MatchProvider, useMatch } from './providers/MatchProvider';
import { AppShell } from '../components/layout/AppShell';
import { MatchesPage } from '../features/matches/pages/MatchesPage';
import { LiveMatchPage } from '../features/match/pages/LiveMatchPage';
import { PredictionsPage } from '../features/predictions/pages/PredictionsPage';
import { LeaderboardPage } from '../features/leaderboard/pages/LeaderboardPage';
import { FanChatPage } from '../features/chat/pages/FanChatPage';
import { AskMatchPage } from '../features/ask-match/pages/AskMatchPage';
import { AuthPage } from '../features/auth/pages/AuthPage';
import { AdminMatchesPage } from '../features/admin/pages/AdminMatchesPage';
import { AdminMatchWizardPage } from '../features/admin/pages/AdminMatchWizardPage';

function MatchScopedShell({ children }) {
  const { matchId } = useParams();
  const resolvedId = matchId || 'demo';

  return (
    <MatchProvider key={resolvedId} matchId={resolvedId}>
      <MatchShellInner>{children}</MatchShellInner>
    </MatchProvider>
  );
}

function MatchShellInner({ children }) {
  const { connectionStatus } = useMatch();
  const { user, logout } = useAuth();

  return (
    <AppShell connectionStatus={connectionStatus} user={user} onLogout={logout}>
      {children}
    </AppShell>
  );
}

function GlobalShell({ children }) {
  const { user, logout } = useAuth();
  return (
    <AppShell connectionStatus={null} user={user} onLogout={logout}>
      {children}
    </AppShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/matches" replace />} />
          <Route
            path="/matches"
            element={
              <GlobalShell>
                <MatchesPage />
              </GlobalShell>
            }
          />

          {/* Match-Scoped Routes */}
          <Route
            path="/matches/:matchId"
            element={
              <MatchScopedShell>
                <LiveMatchPage />
              </MatchScopedShell>
            }
          />
          <Route
            path="/matches/:matchId/predictions"
            element={
              <MatchScopedShell>
                <PredictionsPage />
              </MatchScopedShell>
            }
          />
          <Route
            path="/matches/:matchId/leaderboard"
            element={
              <MatchScopedShell>
                <LeaderboardPage />
              </MatchScopedShell>
            }
          />
          <Route
            path="/matches/:matchId/fan-zone"
            element={
              <MatchScopedShell>
                <FanChatPage />
              </MatchScopedShell>
            }
          />
          <Route
            path="/matches/:matchId/ask"
            element={
              <MatchScopedShell>
                <AskMatchPage />
              </MatchScopedShell>
            }
          />

          {/* Legacy Direct Aliases */}
          <Route path="/predictions" element={<Navigate to="/matches/demo/predictions" replace />} />
          <Route path="/leaderboard" element={<Navigate to="/matches/demo/leaderboard" replace />} />
          <Route path="/chat" element={<Navigate to="/matches/demo/fan-zone" replace />} />
          <Route path="/ask" element={<Navigate to="/matches/demo/ask" replace />} />

          {/* Auth */}
          <Route
            path="/auth"
            element={
              <GlobalShell>
                <AuthPage />
              </GlobalShell>
            }
          />

          {/* Admin Match Manager */}
          <Route
            path="/admin/matches"
            element={
              <GlobalShell>
                <AdminMatchesPage />
              </GlobalShell>
            }
          />
          <Route
            path="/admin/matches/create"
            element={
              <GlobalShell>
                <AdminMatchWizardPage />
              </GlobalShell>
            }
          />
          <Route
            path="/admin/matches/:id/edit"
            element={
              <GlobalShell>
                <AdminMatchWizardPage />
              </GlobalShell>
            }
          />

          <Route path="*" element={<Navigate to="/matches" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
