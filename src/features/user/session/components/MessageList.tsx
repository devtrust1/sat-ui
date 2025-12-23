import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { useSession } from '@/context/SessionContext';

export const MessageList = () => {
  const { messages, targetMessageId, setTargetMessage } = useSession();
  const messageRefsMap = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    if (targetMessageId && messages.length > 0) {
      let highlightTimer: NodeJS.Timeout;
      let clearTimer: NodeJS.Timeout;
      let retryTimer: NodeJS.Timeout;

      const attemptScroll = (retryCount = 0) => {
        const targetElement = messageRefsMap.current.get(targetMessageId);

        if (targetElement) {
          // Wait for messages to render, then scroll to target
          const scrollTimer = setTimeout(() => {
            targetElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });

            // Add highlight animation
            targetElement.classList.add('message-highlight');

            // Remove highlight after 2 seconds
            highlightTimer = setTimeout(() => {
              targetElement.classList.remove('message-highlight');
            }, 2000);

            // Clear targetMessage after scroll completes (after animation duration ~600ms)
            clearTimer = setTimeout(() => {
              setTargetMessage(null);
            }, 600);
          }, 100);

          return scrollTimer;
        } else if (retryCount < 3) {
          // Message not found yet, retry after a short delay
          retryTimer = setTimeout(() => attemptScroll(retryCount + 1), 100);
          return retryTimer;
        } else {
          // Message not found after retries
          console.warn(`Message with ID ${targetMessageId} not found in DOM`);
          setTargetMessage(null);
          return undefined;
        }
      };

      const mainTimer = attemptScroll();

      // Cleanup function - clear all timers
      return () => {
        if (mainTimer) clearTimeout(mainTimer);
        if (highlightTimer) clearTimeout(highlightTimer);
        if (clearTimer) clearTimeout(clearTimer);
        if (retryTimer) clearTimeout(retryTimer);
      };
    }
  }, [messages, targetMessageId, setTargetMessage]);

  return (
    <div className="space-y-6">
      {messages.map((message, index) => {
        const isUser = message.sender === 'user';
        messages[index + 1]?.sender !== message.sender;

        return (
          <div
            key={message.id}
            ref={(el) => {
              if (el) {
                messageRefsMap.current.set(message.id, el);
              }
            }}
            className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            <MessageBubble message={message} />
          </div>
        );
      })}
    </div>
  );
};
