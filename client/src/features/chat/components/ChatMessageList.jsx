import React, { useEffect, useRef } from 'react';
import { ChatEmptyState } from './ChatEmptyState';
import { ChatMessage } from './ChatMessage';

export function ChatMessageList({ messages, currentUserId, teamA, onPickStarter }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div
      className="flex-1 p-4 space-y-4 overflow-y-auto min-h-[340px] max-h-[58vh] flex flex-col"
      aria-live="polite"
    >
      {messages.length === 0 ? (
        <ChatEmptyState teamA={teamA} onPickStarter={onPickStarter} />
      ) : (
        <>
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isOwn={Boolean(currentUserId && msg.userId === currentUserId)}
            />
          ))}
          <div ref={bottomRef} />
        </>
      )}
    </div>
  );
}

