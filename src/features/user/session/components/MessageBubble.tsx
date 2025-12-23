import { useEffect, useRef } from 'react';
import { SoundwaveAnimation } from '@/components/ui/SoundwaveAnimation';
import BookmarkButton from '@/features/user/bookmark/components/BookmarkButton';
import type { Message } from '../../types/session.types';
import { useSession } from '@/context/SessionContext';
import { useTTS } from '../hooks/useTTS';
import { useUserDataStore } from '../../store/userDataStore';
import DOMPurify from 'dompurify';
import { useUser } from '@clerk/nextjs';
import { getUserInitials } from '@/lib/user-utils';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const { currentSessionId, playingMessageId, messages } = useSession();
  const { userData } = useUserDataStore();
  const { speakMessage } = useTTS();
  const { user } = useUser();
  const initials = getUserInitials(user);
  const isUser = message.sender === 'user';
  const isBot = message.sender === 'bot';

  const lastTextRef = useRef(message.text);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Detect when typing stops (text hasn't changed for 150ms)
  useEffect(() => {
    if (!isBot) return;

    // If text changed, reset typing state
    if (message.text !== lastTextRef.current) {
      lastTextRef.current = message.text;

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [message.text, isBot]);

  const formatTimestamp = (timestamp: string | Date) => {
    if (typeof timestamp === 'string') return timestamp;
    return timestamp.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // Check if message is from whiteboard submission (has an attached image from the whiteboard)
  const isWhiteboardSubmission = isUser && !!message.image;

  // Extract and sanitize content for whiteboard submissions
  const getMessageContent = () => {
    if (isWhiteboardSubmission && isUser) {
      // Get the message content (user's typed message)
      const htmlContent = message.text;

      // Extract video sources from HTML before sanitization
      const videoRegex = /<img[^>]+src=["']([^"']+\.(?:mp4|webm|ogg|mov))["'][^>]*>/gi;
      const videoUrls: string[] = [];
      let match;
      while ((match = videoRegex.exec(htmlContent)) !== null) {
        videoUrls.push(match[1]);
      }

      // Also check for actual video tags
      const videoTagRegex =
        /<video[^>]*>[\s\S]*?<source[^>]+src=["']([^"']+)["'][^>]*>[\s\S]*?<\/video>/gi;
      while ((match = videoTagRegex.exec(htmlContent)) !== null) {
        videoUrls.push(match[1]);
      }

      // Remove video tags and video-as-img tags from HTML (we'll render them separately)
      let cleanedHTML = htmlContent;
      cleanedHTML = cleanedHTML.replace(
        /<img[^>]+src=["'][^"']+\.(?:mp4|webm|ogg|mov)["'][^>]*>/gi,
        ''
      );
      cleanedHTML = cleanedHTML.replace(/<video[^>]*>[\s\S]*?<\/video>/gi, '');

      // Sanitize HTML to prevent XSS attacks (without video tags)
      const sanitizedHTML = DOMPurify.sanitize(cleanedHTML, {
        ALLOWED_TAGS: [
          'p',
          'br',
          'strong',
          'em',
          'u',
          's',
          'strike',
          'del',
          'b',
          'i',
          'blockquote',
          'ul',
          'ol',
          'li',
          'h1',
          'h2',
          'h3',
          'h4',
          'h5',
          'h6',
          'a',
          'img',
          'div',
          'span',
          'sub',
          'sup',
          'hr',
        ],
        ALLOWED_ATTR: [
          'href',
          'src',
          'alt',
          'title',
          'width',
          'height',
          'style',
          'class',
          'contenteditable',
          'data-uploaded',
        ],
        ADD_ATTR: ['target', 'rel'],
      });

      return { isHTML: true, content: sanitizedHTML, videoUrls };
    }

    return { isHTML: false, content: message.text, videoUrls: [] };
  };

  const messageContent = getMessageContent();

  // Convert LaTeX delimiters to dollar sign format for remarkMath
  const convertLatexDelimiters = (content: string): string => {
    if (!content) return content;

    let result = content;

    // Convert \[ ... \] to $$ ... $$ (display math)
    result = result.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');

    // Convert \( ... \) to $ ... $ (inline math)
    result = result.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');

    return result;
  };

  const cleanMessageContent = (content: string): string => {
    if (!content) return content;

    // Convert LaTeX delimiters to dollar format
    const convertedContent = convertLatexDelimiters(content);

    return convertedContent
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^[ \t]+/gm, '')
      .replace(/[ ]{4,}/g, '   ')
      .split('\n')
      .map((line) => line.trim())
      .join('\n')
      .trim();
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`flex max-w-[85%] sm:max-w-[75%] md:max-w-[65%] ${
          isUser ? 'flex-row-reverse' : 'flex-row'
        } items-start gap-3`}
      >
        {/* Avatar */}
        <div
          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium ${
            isUser
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
              : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white'
          }`}
        >
          {isUser ? initials : 'AI'}
        </div>

        {/* Message content container */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 flex-1`}>
          {/* Sender label and timestamp */}
          <div
            className={`mb-1 flex items-center gap-2 text-xs ${
              isUser ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <span
              className={`font-medium ${
                isUser ? 'text-blue-600 dark:text-blue-400' : 'text-teal-600 dark:text-teal-400'
              }`}
            >
              {isBot ? 'AI Tutor' : 'You'}
            </span>
            <span className="text-gray-500 dark:text-gray-400">
              {formatTimestamp(message.timestamp)}
            </span>
          </div>

          {/* Message bubble with actions */}
          <div
            className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'} w-full`}
          >
            {/* Message bubble */}
            <div
              className={`message-bubble relative rounded-2xl px-4 py-3 break-words shadow-sm ring-1 ${
                isBot
                  ? 'rounded-tl-md bg-white text-gray-900 ring-gray-200 dark:bg-gray-800 dark:text-white dark:ring-gray-700'
                  : 'rounded-br-md bg-gradient-to-r from-blue-500 to-purple-500 text-white ring-blue-500/20'
              }`}
              style={{
                whiteSpace: messageContent.isHTML ? 'normal' : 'pre-wrap',
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
              }}
            >
              {messageContent.isHTML ? (
                <>
                  {/* Display whiteboard sketch if present */}
                  {message.image && isWhiteboardSubmission && (
                    <div className="mb-3">
                      <img
                        src={message.image}
                        alt="Whiteboard sketch"
                        className="max-w-full rounded-lg border border-white/20"
                        style={{ maxHeight: '300px', objectFit: 'contain' }}
                      />
                    </div>
                  )}
                  {/* Display user's typed message if present */}
                  {messageContent.content && messageContent.content.trim() && (
                    <div
                      className="whiteboard-content m-0 text-sm leading-relaxed sm:text-base"
                      dangerouslySetInnerHTML={{ __html: messageContent.content }}
                      style={{
                        wordBreak: 'break-word',
                      }}
                    />
                  )}
                  {/* Display extracted videos (rendered as React components to prevent blinking) */}
                  {messageContent.videoUrls && messageContent.videoUrls.length > 0 && (
                    <div className="mt-3 flex flex-col gap-2">
                      {messageContent.videoUrls.map((videoUrl, index) => (
                        <div
                          key={`whiteboard-video-${message.id}-${index}`}
                          className="overflow-hidden rounded-lg border border-white/20"
                        >
                          <video
                            controls
                            preload="metadata"
                            className="max-w-full"
                            style={{ maxHeight: '300px' }}
                          >
                            <source src={videoUrl} type={`video/${videoUrl.split('.').pop()}`} />
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : isBot ? (
                <div className="markdown-content prose prose-sm dark:prose-invert m-0 max-w-none text-sm leading-normal sm:text-base">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath, remarkGfm]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {cleanMessageContent(messageContent.content)}
                  </ReactMarkdown>
                </div>
              ) : (
                // User messages - also render math with KaTeX
                <div className="markdown-content prose prose-sm dark:prose-invert prose-p:text-white m-0 max-w-none text-sm leading-normal sm:text-base">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath, remarkGfm]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {messageContent.content}
                  </ReactMarkdown>
                </div>
              )}

              {/* Display media attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {message.attachments.map((attachment, index) => {
                    const fileUrl =
                      attachment.url ||
                      `${process.env.NEXT_PUBLIC_API_URL}/v1/uploads/chat-media/${attachment.filename}`;

                    return (
                      <div
                        key={index}
                        className={`overflow-hidden rounded-lg ${isUser ? 'border border-white/20' : 'border border-gray-200 dark:border-gray-700'}`}
                      >
                        {attachment.type === 'image' ? (
                          <img
                            src={fileUrl}
                            alt={attachment.originalName}
                            className="max-w-full cursor-pointer transition-transform hover:scale-[1.02]"
                            style={{ maxHeight: '300px', objectFit: 'contain' }}
                            onClick={() => window.open(fileUrl, '_blank')}
                            title={`Click to open ${attachment.originalName}`}
                          />
                        ) : attachment.type === 'video' ? (
                          <video
                            key={`video-${message.id}-${index}-${attachment.filename}`}
                            controls
                            preload="metadata"
                            className="max-w-full"
                            style={{ maxHeight: '300px' }}
                            title={attachment.originalName}
                          >
                            <source
                              src={fileUrl}
                              type={`video/${attachment.filename.split('.').pop()}`}
                            />
                            Your browser does not support the video tag.
                          </video>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action buttons for bot messages */}
            {isBot && (
              <div className="mt-1 flex flex-col gap-1">
                {/* TTS Button */}
                <button
                  onClick={() => speakMessage(message.id, message.text)}
                  className={`flex items-center justify-center rounded-full p-2 transition-all duration-200 ${
                    playingMessageId === message.id
                      ? 'bg-orange-500 text-white shadow-lg hover:bg-orange-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                  title={playingMessageId === message.id ? 'Stop speaking' : 'Listen to message'}
                >
                  <SoundwaveAnimation isPlaying={playingMessageId === message.id} />
                </button>

                {/* Bookmark Button */}
                {userData?.settings?.dataRetention && currentSessionId && messages.length > 1 && (
                  <div className="flex items-center justify-center">
                    <BookmarkButton
                      resourceId={message.id}
                      sessionId={currentSessionId}
                      type="tutor_response"
                      title={`AI Tutor: ${message.text.substring(0, 50)}${message.text.length > 50 ? '...' : ''}`}
                      metadata={{
                        timestamp: message.timestamp,
                      }}
                      size="sm"
                      variant="ghost"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
