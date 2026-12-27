import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Send } from 'lucide-react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Button, ConnectionPill, EmptyState } from '../../../components/ui';

export function FanChatPage() {
  const { matchId, chatMessages, appendChatMessage, connectionStatus } = useMatch();
  const { token, user, isAuthenticated } = useAuth();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !token) return;

    setSending(true);
    setErrorMsg('');
    try {
      const data = await apiRequest(`/matches/${matchId}/chat`, {
        method: 'POST',
        token,
        body: { text: trimmed },
      });
      if (data.message) {
        appendChatMessage(data.message);
      }
      setText('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="surface-card rounded-xl overflow-hidden flex flex-col min-h-[70vh]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0B1222]/80 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-white">Fan Zone</h1>
          <p className="text-xs text-slate-400">
            AI-moderated live chat · Limit 5 messages per 10 seconds
          </p>
        </div>
        <ConnectionPill status={connectionStatus} />
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[56vh]" aria-live="polite">
        {chatMessages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="Start the conversation"
            description="No chat messages yet. Share your reaction to the match."
          />
        ) : (
          chatMessages.map((msg) => {
            const isOwn = user && msg.userId === user.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[70%] rounded-xl px-3.5 py-2.5 border ${
                    isOwn
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-slate-100'
                      : 'bg-[#142038] border-slate-700/50 text-slate-100'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3 mb-1">
                    <span className="text-xs font-semibold text-emerald-400">
                      {msg.userName}
                    </span>
                    <span className="tabular-nums text-[10px] text-slate-400">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-sm break-words leading-relaxed">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Composer */}
      <div className="p-3 sm:p-4 border-t border-slate-800/80 bg-[#0B1222]/90">
        {errorMsg && (
          <p className="text-xs text-red-400 mb-2 font-medium" role="alert">
            {errorMsg}
          </p>
        )}

        {!isAuthenticated ? (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">Sign in to post in Fan Zone.</span>
            <Link
              to="/auth"
              className="min-h-[40px] inline-flex items-center px-4 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <label htmlFor="chat-input" className="sr-only">
              Chat message
            </label>
            <input
              id="chat-input"
              type="text"
              maxLength={500}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message..."
              className="min-h-[44px] flex-1 rounded-lg bg-[#09101E] border border-slate-700/70 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70"
            />
            <Button type="submit" disabled={sending || !text.trim()} aria-label="Send message">
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
