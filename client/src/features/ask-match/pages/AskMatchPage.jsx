import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { apiRequest } from '../../../services/api';
import { Button } from '../../../components/ui';
import { computeLiveMatchStats } from '../../match/utils/matchStats';
import { AIWelcome } from '../components/AIWelcome';
import { SuggestedQuestions } from '../components/SuggestedQuestions';
import { ChatMessage } from '../components/ChatMessage';
import { AIResponseLoader } from '../components/AIResponseLoader';
import { ChatComposer } from '../components/ChatComposer';
import { MatchContextPanel } from '../components/MatchContextPanel';

function buildFollowUps(question) {
  const q = question.toLowerCase();
  if (q.includes('scorer') || q.includes('batter')) {
    return ['Who has the best economy rate?', 'How many boundaries have been hit?'];
  }
  if (q.includes('bowler') || q.includes('wicket') || q.includes('economy')) {
    return ['Who is the top scorer?', 'Analyze the last five overs.'];
  }
  return ['Who is the top scorer?', 'Which bowler has taken the most wickets?'];
}

export function AskMatchPage() {
  const { matchId, match, balls, connectionStatus, teamMeta } = useMatch();
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const stats = useMemo(() => computeLiveMatchStats(match, balls), [match, balls]);

  async function submitQuestion(qText) {
    const trimmed = qText.trim();
    if (trimmed.length < 2 || loading) return;

    const entryId = Date.now();
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setQuestion('');
    setLoading(true);

    try {
      const data = await apiRequest(`/matches/${matchId}/ask`, {
        method: 'POST',
        body: { question: trimmed },
      });
      setHistory((prev) => [
        ...prev,
        {
          id: entryId,
          question: trimmed,
          answer: data.answer || '',
          error: null,
          timestamp,
          followUps: buildFollowUps(trimmed),
        },
      ]);
    } catch (err) {
      setHistory((prev) => [
        ...prev,
        {
          id: entryId,
          question: trimmed,
          answer: '',
          error: err.message || 'Unable to reach Krikbuzz AI right now.',
          timestamp,
          followUps: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main AI Conversation Workspace (~70%) */}
      <div className="lg:col-span-8 space-y-5 min-w-0">
        <AIWelcome match={match} />

        {history.length === 0 && (
          <SuggestedQuestions onSelect={submitQuestion} disabled={loading} />
        )}

        {history.length > 0 && (
          <section aria-label="AI conversation" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Analysis Session ({history.length})
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHistory([])}
                disabled={loading}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear conversation</span>
              </Button>
            </div>

            <div className="space-y-5">
              {history.map((item, idx) => (
                <ChatMessage
                  key={item.id}
                  item={item}
                  isLatest={idx === history.length - 1}
                  onRetry={submitQuestion}
                  onFollowUp={submitQuestion}
                  disabled={loading}
                />
              ))}
            </div>
          </section>
        )}

        {loading && <AIResponseLoader />}

        <div className="sticky bottom-3 z-20 pt-1">
          <ChatComposer
            value={question}
            onChange={setQuestion}
            onSubmit={() => submitQuestion(question)}
            disabled={loading}
          />
        </div>
      </div>

      {/* Right-Side Live Match Context (~30%) */}
      <div className="lg:col-span-4 min-w-0">
        <MatchContextPanel
          match={match}
          stats={stats}
          connectionStatus={connectionStatus}
          teamMeta={teamMeta}
        />
      </div>
    </div>
  );
}
