import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/features/user/api/userApi';
import { openAIService, ChatMessage } from '../services/openai.service';
import type { Message } from '../../types/session.types';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useSession } from '@/context/SessionContext';
import { useUserDataStore } from '@/features/user/store/userDataStore';
import { getFormattedTimestamp } from '@/lib/dateUtils';

export const useSessionOperations = () => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const {
    currentSessionId,
    messages,
    sessionTime,
    whiteboardData,
    isSessionEnded,
    setSession,
    setMessages,
    setSessionTime,
    setWhiteboardData,
    setAIResponding,
    addMessage,
    setViewOnlyMode,
  } = useSession();

  const { userData } = useUserDataStore();
  const settings = userData?.settings;
  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const session = await userApi.createSession({});
      return session;
    },
    onSuccess: (session) => {
      // Safety check: Ensure session is not null
      if (!session || !session.id) {
        console.error('❌ Session creation returned null or invalid session');
        toast.error(
          'Unable to start session. Please check admin data retention settings or try again.'
        );
        return;
      }

      setSession(session.id, false);
      setSessionTime(0);
      setMessages([
        {
          id: '1',
          text: t('sessions.aiGreetingFull'),
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }),
        },
      ]);
      setWhiteboardData(null);
      setViewOnlyMode(false); // Reset view-only mode for new session
    },
    onError: (error) => {
      console.error('❌ Failed to start new session:', error);
      toast.error(t('sessions.failedToStart'));
    },
  });

  const saveSessionMutation = useMutation({
    mutationFn: async (params: { saveLastPoint?: boolean; forceComplete?: boolean }) => {
      if (!currentSessionId || isSessionEnded) return;

      const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
      const hasWhiteboard = whiteboardData !== null;

      if (!hasConversation && !hasWhiteboard && !params.forceComplete) {
        return;
      }

      const lastMessage = messages[messages.length - 1];
      const lastPoint =
        params.saveLastPoint && lastMessage && !params.forceComplete
          ? `${lastMessage.sender === 'user' ? 'You asked' : 'AI responded'}: "${lastMessage.text.substring(0, 100)}${lastMessage.text.length > 100 ? '...' : ''}"`
          : undefined;

      const updateData = {
        duration: sessionTime,
        lastPoint: params.forceComplete ? undefined : lastPoint,
        completed: params.forceComplete,
        data: {
          messages,
          whiteboard: whiteboardData,
          timestamp: new Date().toISOString(),
        },
      };
      return await userApi.updateSession(currentSessionId, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessionCounts'] });
    },
    onError: (error) => {
      console.error('❌ Failed to save session data:', error);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      if (currentSessionId) {
        await userApi.logAIInteraction(currentSessionId);
      }

      const conversationHistory: ChatMessage[] = messages
        .filter((msg) => msg.id !== '1')
        .map((msg) => {
          // Build message content with attachments if they exist
          let content: any = msg.text;

          // If message has attachments (images/videos), format for OpenAI Vision API
          if (msg.attachments && msg.attachments.length > 0) {
            const contentArray: any[] = [];

            // Add text if present
            if (msg.text) {
              contentArray.push({
                type: 'text',
                text: msg.text,
              });
            }

            // Add all image attachments
            msg.attachments.forEach((attachment) => {
              if (attachment.type === 'image') {
                const imageUrl =
                  attachment.url ||
                  `${process.env.NEXT_PUBLIC_API_URL}/v1/uploads/chat-media/${attachment.filename}`;

                contentArray.push({
                  type: 'image_url',
                  image_url: {
                    url: imageUrl,
                    detail: 'high', // Use high detail for better analysis
                  },
                });
              } else if (attachment.type === 'video') {
                const videoUrl =
                  attachment.url ||
                  `${process.env.NEXT_PUBLIC_API_URL}/v1/uploads/chat-media/${attachment.filename}`;

                contentArray.push({
                  type: 'text',
                  text: `[Video attachment: ${attachment.originalName} - ${videoUrl}]`,
                });
              }
            });

            content = contentArray;
          }

          return {
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: content,
          } as ChatMessage;
        });

      // Stream the response with smooth typing effect
      let fullResponse = '';
      let displayedLength = 0;
      const botMessageId = Date.now().toString();
      let isFirstChunk = true;
      let typingIntervalId: ReturnType<typeof setInterval> | null = null;
      let streamingComplete = false;
      let resolveTypingComplete: (() => void) | null = null;

      const updateMessage = (text: string, isFinal: boolean = false) => {
        setMessages((prev) => {
          const existing = prev.find((msg) => msg.id === botMessageId);
          if (existing) {
            return prev.map((msg) =>
              msg.id === botMessageId ? { ...msg, text: text, isStreaming: !isFinal } : msg
            );
          } else {
            return [
              ...prev,
              {
                id: botMessageId,
                text: text,
                sender: 'bot' as const,
                timestamp: getFormattedTimestamp(),
                isStreaming: !isFinal,
              },
            ];
          }
        });
      };

      // Finalize message and cleanup
      const finalizeMessage = () => {
        if (typingIntervalId) {
          clearInterval(typingIntervalId);
          typingIntervalId = null;
        }
        displayedLength = fullResponse.length;
        updateMessage(fullResponse, true);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (resolveTypingComplete) {
          resolveTypingComplete();
          resolveTypingComplete = null;
        }
      };

      // Handle visibility change - show full response immediately when tab becomes hidden
      const handleVisibilityChange = () => {
        if (document.hidden && fullResponse.length > 0) {
          // Tab is hidden - immediately show full response to prevent data loss
          finalizeMessage();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Smooth typing effect - reveals characters gradually
      const startTypingEffect = () => {
        if (typingIntervalId) return;

        typingIntervalId = setInterval(() => {
          if (displayedLength < fullResponse.length) {
            // Add 2 characters at a time for slightly faster typing
            const charsToAdd = Math.min(2, fullResponse.length - displayedLength);
            displayedLength += charsToAdd;
            updateMessage(fullResponse.slice(0, displayedLength), false);
          } else if (streamingComplete && displayedLength >= fullResponse.length) {
            // Only stop when streaming is done AND we've displayed everything
            finalizeMessage();
          }
        }, 30); // 30ms interval with 2 chars = ~67 chars/sec, slower smooth typing
      };

      try {
        await openAIService.streamTextResponse(
          userMessage,
          conversationHistory,
          (chunk: string) => {
            fullResponse += chunk;

            // Hide loader and start typing on first chunk
            if (isFirstChunk) {
              isFirstChunk = false;
              setAIResponding(false);
              startTypingEffect();
            }
          },
          settings
        );

        // Mark streaming as complete
        streamingComplete = true;

        // Wait for typing effect to complete before resolving
        // This ensures the full message is in state before onSuccess triggers save
        if (typingIntervalId && displayedLength < fullResponse.length) {
          await new Promise<void>((resolve) => {
            resolveTypingComplete = resolve;
          });
        } else {
          // No typing in progress or already caught up - finalize immediately
          finalizeMessage();
        }
      } catch (error) {
        console.error('Streaming failed:', error);
        setAIResponding(false);

        // Cleanup
        finalizeMessage();

        // Check for specific error types and show appropriate toast
        if (error instanceof Error) {
          if (error.message === 'QUOTA_EXCEEDED') {
            toast.error('OpenAI API quota exceeded. Please check your plan and billing details.', {
              duration: 5000,
            });

            // Add error message to chat
            const errorMsg =
              '⚠️ API quota exceeded. Please check your OpenAI billing or contact support.';
            setMessages((prev) => {
              const existing = prev.find((msg) => msg.id === botMessageId);
              if (!existing) {
                return [
                  ...prev,
                  {
                    id: botMessageId,
                    text: errorMsg,
                    sender: 'bot' as const,
                    timestamp: getFormattedTimestamp(),
                    isError: true,
                  },
                ];
              }
              return prev.map((msg) =>
                msg.id === botMessageId ? { ...msg, text: errorMsg, isError: true } : msg
              );
            });
            throw error; // Re-throw to trigger onError
          } else if (error.message === 'RATE_LIMIT') {
            toast.error('Too many requests. Please wait a moment before trying again.', {
              duration: 4000,
            });

            // Add error message to chat
            const errorMsg =
              '⚠️ Rate limit reached. Please wait a few moments before trying again.';
            setMessages((prev) => {
              const existing = prev.find((msg) => msg.id === botMessageId);
              if (!existing) {
                return [
                  ...prev,
                  {
                    id: botMessageId,
                    text: errorMsg,
                    sender: 'bot' as const,
                    timestamp: getFormattedTimestamp(),
                    isError: true,
                  },
                ];
              }
              return prev.map((msg) =>
                msg.id === botMessageId ? { ...msg, text: errorMsg, isError: true } : msg
              );
            });
            throw error; // Re-throw to trigger onError
          }
        }

        // For other errors, try fallback to non-streaming
        try {
          fullResponse = await openAIService.getTextResponse(
            userMessage,
            conversationHistory,
            settings
          );

          // Add the message if it doesn't exist yet
          setMessages((prev) => {
            const existing = prev.find((msg) => msg.id === botMessageId);
            if (!existing) {
              return [
                ...prev,
                {
                  id: botMessageId,
                  text: fullResponse,
                  sender: 'bot' as const,
                  timestamp: getFormattedTimestamp(),
                },
              ];
            }
            return prev.map((msg) =>
              msg.id === botMessageId ? { ...msg, text: fullResponse } : msg
            );
          });

          // Hide loader after fallback completes
          setAIResponding(false);
        } catch (fallbackError) {
          // If fallback also fails, show error
          console.error('Fallback also failed:', fallbackError);
          setAIResponding(false);
          toast.error('Failed to get AI response. Please try again later.');
          throw fallbackError;
        }
      }

      return fullResponse;
    },
    onMutate: () => {
      setAIResponding(true);
    },
    onSuccess: () => {
      setTimeout(() => {
        saveSessionMutation.mutate({ saveLastPoint: true, forceComplete: false });
      }, 500);
    },
    onError: (error) => {
      console.error('Error getting AI response:', error);
      setAIResponding(false);

      // Don't add generic error message if we already handled specific errors
      if (error instanceof Error) {
        if (error.message === 'QUOTA_EXCEEDED' || error.message === 'RATE_LIMIT') {
          // Already handled with specific messages and toasts
          return;
        }
      }

      // For other errors, show generic error message
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: 'Sorry, there was an error processing your request. Please try again.',
        sender: 'bot',
        timestamp: getFormattedTimestamp(),
      };
      addMessage(errorMessage);
    },
    onSettled: () => {
      // Don't reset here - it's already set to false on first chunk or on error
    },
  });

  // Whiteboard analysis mutation
  const analyzeWhiteboardMutation = useMutation({
    mutationFn: async (params: {
      canvasData: string;
      textContent: string;
      userMessage?: string;
    }) => {
      if (!currentSessionId || isSessionEnded) throw new Error('No active session');

      setWhiteboardData({ canvasData: params.canvasData, textContent: params.textContent });
      await userApi.logWhiteboardSubmission(currentSessionId);

      // Show user's typed message if provided, otherwise show default submission text
      const displayText = params.userMessage?.trim() ? params.userMessage.trim() : '';

      const submissionMessage: Message = {
        id: Date.now().toString(),
        text: displayText,
        sender: 'user',
        timestamp: getFormattedTimestamp(),
        image: params.canvasData, // Store the canvas image for display in chat
      };
      addMessage(submissionMessage);

      // Stream the analysis with smooth typing effect
      let fullAnalysis = '';
      let displayedLength = 0;
      const botMessageId = (Date.now() + 1).toString();
      let isFirstChunk = true;
      let typingIntervalId: ReturnType<typeof setInterval> | null = null;
      let streamingComplete = false;
      let resolveTypingComplete: (() => void) | null = null;

      const updateMessage = (text: string, isFinal: boolean = false) => {
        setMessages((prev) => {
          const existing = prev.find((msg) => msg.id === botMessageId);
          if (existing) {
            return prev.map((msg) =>
              msg.id === botMessageId ? { ...msg, text: text, isStreaming: !isFinal } : msg
            );
          } else {
            return [
              ...prev,
              {
                id: botMessageId,
                text: text,
                sender: 'bot' as const,
                timestamp: getFormattedTimestamp(),
                isStreaming: !isFinal,
              },
            ];
          }
        });
      };

      // Finalize message and cleanup
      const finalizeMessage = () => {
        if (typingIntervalId) {
          clearInterval(typingIntervalId);
          typingIntervalId = null;
        }
        displayedLength = fullAnalysis.length;
        updateMessage(fullAnalysis, true);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (resolveTypingComplete) {
          resolveTypingComplete();
          resolveTypingComplete = null;
        }
      };

      // Handle visibility change - show full response immediately when tab becomes hidden
      const handleVisibilityChange = () => {
        if (document.hidden && fullAnalysis.length > 0) {
          // Tab is hidden - immediately show full response to prevent data loss
          finalizeMessage();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Smooth typing effect - reveals characters gradually
      const startTypingEffect = () => {
        if (typingIntervalId) return;

        typingIntervalId = setInterval(() => {
          if (displayedLength < fullAnalysis.length) {
            // Add 2 characters at a time for slightly faster typing
            const charsToAdd = Math.min(2, fullAnalysis.length - displayedLength);
            displayedLength += charsToAdd;
            updateMessage(fullAnalysis.slice(0, displayedLength), false);
          } else if (streamingComplete && displayedLength >= fullAnalysis.length) {
            // Only stop when streaming is done AND we've displayed everything
            finalizeMessage();
          }
        }, 30); // 30ms interval with 2 chars = ~67 chars/sec, slower smooth typing
      };

      try {
        await userApi.streamWhiteboardAnalysis(
          currentSessionId,
          params.canvasData || undefined,
          params.textContent || undefined,
          (chunk: string) => {
            fullAnalysis += chunk;

            // Hide loader and start typing on first chunk
            if (isFirstChunk) {
              isFirstChunk = false;
              setAIResponding(false);
              startTypingEffect();
            }
          }
        );

        // Mark streaming as complete
        streamingComplete = true;

        // Wait for typing effect to complete before resolving
        // This ensures the full message is in state before onSuccess triggers save
        if (typingIntervalId && displayedLength < fullAnalysis.length) {
          await new Promise<void>((resolve) => {
            resolveTypingComplete = resolve;
          });
        } else {
          // No typing in progress or already caught up - finalize immediately
          finalizeMessage();
        }
      } catch (error) {
        console.error('Streaming whiteboard failed:', error);
        setAIResponding(false);

        // Cleanup
        finalizeMessage();

        // Check for specific error types and show appropriate toast
        if (error instanceof Error) {
          if (error.message === 'QUOTA_EXCEEDED') {
            toast.error('OpenAI API quota exceeded. Please check your plan and billing details.', {
              duration: 5000,
            });

            // Add error message to chat
            const errorMsg =
              '⚠️ API quota exceeded. Please check your OpenAI billing or contact support.';
            setMessages((prev) => {
              const existing = prev.find((msg) => msg.id === botMessageId);
              if (!existing) {
                return [
                  ...prev,
                  {
                    id: botMessageId,
                    text: errorMsg,
                    sender: 'bot' as const,
                    timestamp: getFormattedTimestamp(),
                    isError: true,
                  },
                ];
              }
              return prev.map((msg) =>
                msg.id === botMessageId ? { ...msg, text: errorMsg, isError: true } : msg
              );
            });
            throw error; // Re-throw to trigger onError
          } else if (error.message === 'RATE_LIMIT') {
            toast.error('Too many requests. Please wait a moment before trying again.', {
              duration: 4000,
            });

            // Add error message to chat
            const errorMsg =
              '⚠️ Rate limit reached. Please wait a few moments before trying again.';
            setMessages((prev) => {
              const existing = prev.find((msg) => msg.id === botMessageId);
              if (!existing) {
                return [
                  ...prev,
                  {
                    id: botMessageId,
                    text: errorMsg,
                    sender: 'bot' as const,
                    timestamp: getFormattedTimestamp(),
                    isError: true,
                  },
                ];
              }
              return prev.map((msg) =>
                msg.id === botMessageId ? { ...msg, text: errorMsg, isError: true } : msg
              );
            });
            throw error; // Re-throw to trigger onError
          }
        }

        // For other errors, try fallback to non-streaming
        try {
          const result = await userApi.analyzeWhiteboard(
            currentSessionId,
            params.canvasData || undefined,
            params.textContent || undefined
          );
          fullAnalysis = result.analysis;

          // Add the message if it doesn't exist yet
          setMessages((prev) => {
            const existing = prev.find((msg) => msg.id === botMessageId);
            if (!existing) {
              return [
                ...prev,
                {
                  id: botMessageId,
                  text: fullAnalysis,
                  sender: 'bot' as const,
                  timestamp: getFormattedTimestamp(),
                },
              ];
            }
            return prev.map((msg) =>
              msg.id === botMessageId ? { ...msg, text: fullAnalysis } : msg
            );
          });

          // Hide loader after fallback completes
          setAIResponding(false);
        } catch (fallbackError) {
          // If fallback also fails, show error
          console.error('Fallback also failed:', fallbackError);
          setAIResponding(false);
          toast.error('Failed to analyze whiteboard. Please try again later.');
          throw fallbackError;
        }
      }

      return { analysis: fullAnalysis };
    },
    onMutate: () => {
      setAIResponding(true);
    },
    onSuccess: () => {
      setTimeout(() => {
        saveSessionMutation.mutate({ saveLastPoint: true, forceComplete: false });
      }, 500);
    },
    onError: (error) => {
      console.error('Failed to submit whiteboard:', error);
      setAIResponding(false);

      // Don't add generic error message if we already handled specific errors
      if (error instanceof Error) {
        if (error.message === 'QUOTA_EXCEEDED' || error.message === 'RATE_LIMIT') {
          // Already handled with specific messages and toasts
          return;
        }
      }

      // For other errors, show generic error message
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: 'Sorry, there was an error processing your whiteboard submission. Please try again.',
        sender: 'bot',
        timestamp: getFormattedTimestamp(),
      };
      addMessage(errorMessage);
    },
    onSettled: () => {
      // Don't reset here - it's already set to false on first chunk or on error
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await userApi.deleteSession(sessionId);
      return sessionId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incompleteSessions'] });
      queryClient.invalidateQueries({ queryKey: ['completeSessions'] });
      toast.success(t('sessions.sessionDeletedSuccess'));
    },
    onError: () => {
      toast.error(t('sessions.sessionDeleteFailed'));
    },
  });

  return {
    createSession: createSessionMutation.mutate,
    isCreatingSession: createSessionMutation.isPending,
    saveSession: saveSessionMutation.mutate,
    isSavingSession: saveSessionMutation.isPending,
    sendMessage: sendMessageMutation.mutate,
    isSendingMessage: sendMessageMutation.isPending,
    analyzeWhiteboard: analyzeWhiteboardMutation.mutate,
    isAnalyzingWhiteboard: analyzeWhiteboardMutation.isPending,
    deleteSession: deleteSessionMutation.mutate,
    isDeleting: deleteSessionMutation.isPending,
  };
};
