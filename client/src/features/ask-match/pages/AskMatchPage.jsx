import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { apiRequest } from '../../../services/api';
import { Button, Skeleton } from '../../../components/ui';

const SUGGESTED_QUESTIONS = [
  'Who is the top scorer so far?',
  'How many fours and sixes have been hit?',
  'What is the current run rate and score?',
  'Which bowlers have taken wickets?',
];

export function AskMatchPage() {
  const { matchId } = useMatch();
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function submitQuestion(qText) {
    const trimmed = qText.trim();
    if (trimmed.length < 2) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest(`/matches/${matchId}/ask`, {
        method: 'POST',
        body: { question: trimmed },
      });
      setHistory((prev) => [
        ...prev,
        { id: Date.now(), question: trimmed, answer: data.answer || '' },
      ]);
      setQuestion('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitQuestion(question);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="surface-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <h1 className="text-lg sm:text-xl font-bold text-white">Ask the Match</h1>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Answers are computed deterministically from persisted match data and phrased by AI. Unsupported questions are refused.
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => submitQuestion(q)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#142038] text-slate-200 hover:bg-[#192844] border border-slate-700/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="ask-input" className="sr-only">
            Ask a question about the match
          </label>
          <input
            id="ask-input"
            type="text"
            maxLength={300}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about scores, batters, wickets, or boundaries..."
            className="min-h-[44px] flex-1 rounded-lg bg-[#09101E] border border-slate-700/70 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70"
          />
          <Button type="submit" disabled={loading || question.trim().length < 2}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Analyzing...' : 'Ask AI'}</span>
          </Button>
        </form>

        {errorMsg && (
          <p className="text-sm text-red-400 mt-3" role="alert">
            {errorMsg}
          </p>
        )}
      </div>

      {loading && <Skeleton className="h-28 w-full rounded-xl" />}

      {history.length > 0 && (
        <div className="space-y-3">
          {[...history].reverse().map((item) => (
            <div key={item.id} className="surface-card rounded-xl p-4 space-y-3">
              <div className="flex justify-end">
                <div className="bg-[#142038] border border-slate-700/60 rounded-lg px-3.5 py-2 text-sm text-slate-100 max-w-[85%]">
                  {item.question}
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-slate-100 max-w-[90%]">
                  <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold mb-1">
                    Verified Match Answer
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">{item.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
