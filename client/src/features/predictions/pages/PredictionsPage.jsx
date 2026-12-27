import React, { useCallback, useEffect, useState } from 'react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { PredictionsHero } from '../components/PredictionsHero';
import { LiveMatchBanner } from '../components/LiveMatchBanner';
import { PredictOverWorkspace } from '../components/PredictOverWorkspace';
import { PredictionHistoryPanel } from '../components/PredictionHistoryPanel';
import { ScoringRulesCard } from '../components/ScoringRulesCard';
import { LeaderboardPromoCard } from '../components/LeaderboardPromoCard';

export function PredictionsPage() {
  const { matchId, match, teamMeta } = useMatch();
  const { token, isAuthenticated } = useAuth();

  const currentInnings = match?.currentInnings || 1;
  const currentOver = Math.floor((match?.score?.legalBalls || 0) / 6);
  const targetOver = currentOver + 1;

  const [selectedBucket, setSelectedBucket] = useState('6-10');
  const [myPredictions, setMyPredictions] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadMyPredictions = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const data = await apiRequest(`/matches/${matchId}/predictions/me`, { token });
      setMyPredictions(data.predictions || []);
    } catch {
      // ignore initial load error
    } finally {
      setLoadingList(false);
    }
  }, [matchId, token]);

  useEffect(() => {
    loadMyPredictions();
  }, [loadMyPredictions]);

  const existingForTarget = myPredictions.find(
    (p) => p.innings === currentInnings && p.over === targetOver
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setFeedback({ type: '', text: '' });

    try {
      await apiRequest(`/matches/${matchId}/predictions`, {
        method: 'POST',
        token,
        body: {
          innings: currentInnings,
          over: targetOver,
          bucket: selectedBucket,
        },
      });
      setFeedback({
        type: 'success',
        text: `Prediction locked in for Innings ${currentInnings}, Over ${targetOver} (${selectedBucket}).`,
      });
      await loadMyPredictions();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PredictionsHero targetOver={targetOver} />

      {/* Desktop 65% / 35% Split | Mobile Stacked */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          <LiveMatchBanner match={match} teamMeta={teamMeta} />

          <PredictOverWorkspace
            currentInnings={currentInnings}
            currentOver={currentOver}
            targetOver={targetOver}
            existingForTarget={existingForTarget}
            selectedBucket={selectedBucket}
            onSelectBucket={setSelectedBucket}
            onSubmit={handleSubmit}
            submitting={submitting}
            feedback={feedback}
            isAuthenticated={isAuthenticated}
          />
        </div>

        <aside aria-label="Prediction history and scoring" className="lg:col-span-4 space-y-5 min-w-0">
          <PredictionHistoryPanel
            isAuthenticated={isAuthenticated}
            loading={loadingList}
            predictions={myPredictions}
          />
          <ScoringRulesCard />
          <LeaderboardPromoCard matchId={matchId} />
        </aside>
      </div>
    </div>
  );
}
