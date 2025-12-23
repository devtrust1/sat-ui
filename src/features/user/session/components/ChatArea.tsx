import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { MessageList } from './MessageList';
import { WhiteboardTip } from './WhiteboardTip';
import { useSession } from '@/context/SessionContext';

export const ChatArea = () => {
  const t = useTranslations();
  const { messages, isSessionEnded, isAIResponding, isViewOnlyMode, targetMessageId } =
    useSession();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only auto-scroll to bottom for active sessions (not in view-only mode)
    // When in view-only mode, let MessageList handle scrolling to target message
    if (!isViewOnlyMode && !targetMessageId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isViewOnlyMode, targetMessageId]);

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white dark:bg-gray-950">
      <div className="flex-1 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-4xl">
          {/* Empty state */}
          {messages.length === 0 && isSessionEnded && (
            <div className="flex h-full min-h-[50vh] items-center justify-center">
              <div className="px-4 text-center">
                <div className="mb-4 text-5xl">🎓</div>
                <h3 className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300">
                  {t('sessions.noActiveSession')}
                </h3>
                <p className="text-gray-500 dark:text-gray-400">{t('sessions.clickToStart')}</p>
              </div>
            </div>
          )}

          {/* Whiteboard tip for new users */}
          {messages.length > 0 && !isViewOnlyMode && <WhiteboardTip />}

          {/* Messages */}
          {messages.length > 0 && <MessageList />}

          {/* AI typing indicator */}
          {isAIResponding && (
            <div className="mb-4 flex justify-start">
              <div className="flex max-w-[85%] items-start gap-3 sm:max-w-[75%] md:max-w-[65%]">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-sm font-medium text-white">
                  AI
                </div>

                <div className="flex flex-col">
                  <div className="mb-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                    AI Tutor is typing...
                  </div>
                  <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
                    <div className="flex space-x-1">
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"></div>
                      <div
                        className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"
                        style={{ animationDelay: '0.2s' }}
                      ></div>
                      <div
                        className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"
                        style={{ animationDelay: '0.4s' }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} className="h-1" />
        </div>
      </div>
    </div>
  );
};
