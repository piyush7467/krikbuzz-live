import React, { useState } from 'react';
import { useMatch } from '../../../app/providers/MatchProvider';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiRequest } from '../../../services/api';
import { Alert, Card } from '../../../components/ui';
import { FanZoneHeader } from '../components/FanZoneHeader';
import { CHANNELS, ChatChannelSidebar } from '../components/ChatChannelSidebar';
import { ChatHeader } from '../components/ChatHeader';
import { ChatMessageList } from '../components/ChatMessageList';
import { ChatComposer } from '../components/ChatComposer';
import { LiveMatchCard } from '../components/LiveMatchCard';
import { ChatGuidelines } from '../components/ChatGuidelines';
import { TrendingTopics } from '../components/TrendingTopics';

export function FanChatPage() {
  const { matchId, match, chatMessages, appendChatMessage, connectionStatus, teamMeta } =
    useMatch();
  const { token, user, isAuthenticated } = useAuth();

  const [activeChannel, setActiveChannel] = useState('match');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activeChannelObj = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];

  async function handleSend() {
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

  function handlePickTopic(tag) {
    setText((prev) => (prev.trim() ? `${prev.trim()} ${tag} ` : `${tag} `));
  }

  return (
    <div className="space-y-5">
      <FanZoneHeader match={match} />

      {/* Mobile compact Live Match collapsible card */}
      <div className="lg:hidden">
        <LiveMatchCard match={match} teamMeta={teamMeta} />
      </div>

      {/* 3-Column Desktop Layout: ~20% Left | ~55% Centre | ~25% Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)_280px] gap-5 items-start">
        <ChatChannelSidebar
          activeChannel={activeChannel}
          onSelectChannel={setActiveChannel}
          messageCount={chatMessages.length}
        />

        {/* Centre Live Chat Workspace */}
        <Card className="overflow-hidden flex flex-col">
          <ChatHeader
            match={match}
            connectionStatus={connectionStatus}
            messageCount={chatMessages.length}
            activeChannelLabel={activeChannelObj.label}
          />

          {activeChannel !== 'match' && (
            <div className="px-4 pt-3">
              <Alert tone="info">
                <strong>{activeChannelObj.label}</strong> shares the live match stream so all fans stay connected in one moderated conversation.
              </Alert>
            </div>
          )}

          <ChatMessageList
            messages={chatMessages}
            currentUserId={user?.id}
            teamA={match?.teamA || 'India'}
            onPickStarter={(starter) => setText(starter)}
          />

          <ChatComposer
            isAuthenticated={isAuthenticated}
            value={text}
            onChange={setText}
            onSubmit={handleSend}
            sending={sending}
            errorMsg={errorMsg}
          />
        </Card>

        {/* Right Community Sidebar */}
        <aside aria-label="Match and community info" className="space-y-4">
          <div className="hidden lg:block">
            <LiveMatchCard match={match} teamMeta={teamMeta} />
          </div>
          <ChatGuidelines />
          <TrendingTopics match={match} teamMeta={teamMeta} onPickTopic={handlePickTopic} />
        </aside>
      </div>
    </div>
  );
}
