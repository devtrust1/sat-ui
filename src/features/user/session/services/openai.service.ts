declare global {
  interface Window {
    Clerk?: {
      session: {
        getToken(): Promise<string>;
      };
    };
  }
}

export type ChatMessageContent =
  | string
  | Array<{
      type: 'text' | 'image_url';
      text?: string;
      image_url?: {
        url: string;
        detail?: 'low' | 'high' | 'auto';
      };
    }>;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: ChatMessageContent;
}

export interface ChatOptions {
  // Core AI generation settings
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  language?: string;

  aiSystemPrompt?: string[];
  safetyMode?: boolean;
  subjects?: Record<string, boolean>;
  toneSelectors?: Record<string, boolean>;

  voiceType?: string;
  speechSpeed?: string;
  theme?: string;
  fontSize?: string;
  accentColor?: string;
  voiceEngine?: string;
}

let activeRequests = 0;
const MAX_CONCURRENT_REQUESTS = 2; // limit to 2 when safetyMode is ON

async function waitForTurn() {
  while (activeRequests >= MAX_CONCURRENT_REQUESTS) {
    await new Promise((r) => setTimeout(r, 200)); // wait 200ms and retry
  }
  activeRequests++;
}

function releaseTurn() {
  activeRequests = Math.max(0, activeRequests - 1);
}
export class OpenAIService {
  private apiKey: string;
  private chatApiUrl = 'https://api.openai.com/v1/chat/completions';
  private transcriptionApiUrl = 'https://api.openai.com/v1/audio/transcriptions';
  private ttsApiUrl = 'https://api.openai.com/v1/audio/speech';

  constructor() {
    // Get API key from environment variable
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
    if (!this.apiKey) {
      console.error('OpenAI API key not found in environment variables');
    }
  }

  async getChatCompletion(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    try {
      // Language names
      const languageNames: Record<string, string> = {
        en: 'English',
        es: 'Spanish',
        hi: 'Hindi',
        zh: 'Chinese',
      };

      const userLanguage = options?.language || 'en';
      const languageName = languageNames[userLanguage] || 'English';

      // === Safety Mode Pre-filter ===
      if (options?.safetyMode) {
        const lastMessage = messages[messages.length - 1];
        let lastUserMsg = '';

        if (lastMessage?.content) {
          if (typeof lastMessage.content === 'string') {
            lastUserMsg = lastMessage.content.toLowerCase();
          } else if (Array.isArray(lastMessage.content)) {
            // Extract text from array content
            const textParts = lastMessage.content
              .filter((part) => part.type === 'text' && part.text)
              .map((part) => part.text || '');
            lastUserMsg = textParts.join(' ').toLowerCase();
          }
        }

        const unsafePatterns = [/adult|sex|porn|nude|explicit|violence|drugs|suicide|kill/i];

        if (unsafePatterns.some((p) => p.test(lastUserMsg))) {
          return "⚠️ I'm sorry, but I can't respond to that kind of content due to safety restrictions.";
        }

        // Wait for concurrency slot
        await waitForTurn();
      }

      // === Build system prompt ===
      let systemPrompt = '';

      if (Array.isArray(options?.aiSystemPrompt) && options.aiSystemPrompt.length > 0) {
        systemPrompt += options.aiSystemPrompt.join(' ') + '\n';
      } else {
        systemPrompt +=
          'You are a helpful CognitaZ tutor assistant. Provide clear, concise, and educational responses to help students with their learning journey.\n';
      }

      if (options?.safetyMode) {
        systemPrompt +=
          'You must strictly avoid generating adult, explicit, violent, or unsafe content. Keep all responses educational and appropriate for students.\n' +
          'Limit your response length to 500 characters maximum per message for safety.\n';
      }

      if (options?.subjects) {
        const disabledSubjects = Object.entries(options.subjects)
          .filter(([_, enabled]) => !enabled)
          .map(([subject]) => subject);
        if (disabledSubjects.length > 0) {
          systemPrompt += `Do not respond to questions related to these subjects: ${disabledSubjects.join(', ')}.\n`;
        }
      }

      if (options?.toneSelectors) {
        const activeTones = Object.entries(options.toneSelectors)
          .filter(([_, active]) => active)
          .map(([tone]) => tone);
        if (activeTones.length > 0) {
          systemPrompt += `Your response tone should be ${activeTones.join(', ')}.\n`;
        }
      }

      if (userLanguage !== 'en') {
        systemPrompt += `IMPORTANT: Always respond in ${languageName}. The user's preferred language is ${languageName}, so all responses must be in ${languageName}.\n`;
      }

      // === Call API ===
      const response = await fetch(this.chatApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 500,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      let content = data.choices[0]?.message?.content || 'Sorry, I could not generate a response.';

      // === Post-process: safety char limit ===
      if (options?.safetyMode && content.length > 500) {
        content = content.slice(0, 500) + '... [truncated for safety]';
      }

      return content;
    } catch (error) {
      console.error('Error calling OpenAI Chat API:', error);
      throw error;
    } finally {
      if (options?.safetyMode) releaseTurn();
    }
  }

  async getTextResponse(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    options?: ChatOptions
  ): Promise<string> {
    try {
      // Call OpenAI directly from frontend (no backend redundancy)
      let messages: ChatMessage[];

      // If conversationHistory already includes the user message (e.g., with attachments),
      // don't add it again. Otherwise, add the plain text message.
      const lastMessage = conversationHistory[conversationHistory.length - 1];
      const lastMessageIsUser = lastMessage?.role === 'user';

      if (lastMessageIsUser && conversationHistory.length > 0) {
        // The last message in history is already the user's message (possibly with attachments)
        messages = conversationHistory;
      } else {
        // Add the user message as plain text
        messages = [...conversationHistory, { role: 'user', content: userMessage }];
      }

      return await this.getChatCompletion(messages, options);
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      throw error;
    }
  }

  /**
   * Stream text response using backend SSE endpoint
   * @param userMessage - User's message
   * @param conversationHistory - Previous conversation
   * @param onChunk - Callback for each streamed chunk
   * @param options - Chat options
   */
  async streamTextResponse(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    onChunk: (chunk: string) => void,
    options?: ChatOptions
  ): Promise<void> {
    console.log('🚀 [STREAM] Starting stream...', options);
    try {
      const token = await window.Clerk?.session?.getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }

      // Build conversation history
      const history = conversationHistory
        .filter((msg) => msg.role !== 'system')
        .map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
        }));

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      console.log('🌐 [STREAM] Connecting to:', `${apiUrl}/chat/stream`);

      const response = await fetch(`${apiUrl}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: history,
        }),
      });

      console.log('📡 [STREAM] Response status:', response.status);
      console.log('📡 [STREAM] Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [STREAM] HTTP error:', response.status, errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        console.error('❌ [STREAM] Response body is null');
        throw new Error('Response body is null');
      }

      console.log('✅ [STREAM] Reader obtained, starting to read chunks...');

      const decoder = new TextDecoder();
      let buffer = '';
      let chunkCount = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          console.log('✅ [STREAM] Stream completed. Total chunks:', chunkCount);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;
          if (trimmed === 'data: [DONE]') {
            console.log('🏁 [STREAM] Received [DONE] signal');
            continue;
          }

          try {
            const data = JSON.parse(trimmed.slice(6));
            if (data.content) {
              chunkCount++;
              console.log(`📦 [STREAM] Chunk ${chunkCount}:`, data.content.substring(0, 50));
              onChunk(data.content);
            } else if (data.error) {
              console.error('❌ [STREAM] Error in chunk:', data.error);

              // Check for specific error types
              if (
                data.error.includes('insufficient_quota') ||
                data.error.includes('exceeded your current quota')
              ) {
                throw new Error('QUOTA_EXCEEDED');
              } else if (data.error.includes('Too Many Requests')) {
                throw new Error('RATE_LIMIT');
              }

              throw new Error(data.error);
            }
          } catch (e) {
            console.error('❌ [STREAM] Error parsing SSE chunk:', e, 'Line:', trimmed);

            // Re-throw if it's a known error we want to handle
            if (
              e instanceof Error &&
              (e.message === 'QUOTA_EXCEEDED' || e.message === 'RATE_LIMIT')
            ) {
              throw e;
            }
          }
        }
      }
    } catch (error) {
      console.error('❌ [STREAM] Fatal error:', error);
      throw error;
    }
  }

  /**
   * Transcribe audio using OpenAI Whisper API
   * @param audioBlob - Audio blob (WebM, MP3, WAV, etc.)
   * @param language - ISO language code (en, es, hi, zh)
   * @returns Transcribed text
   */
  async transcribeAudio(audioBlob: Blob, language: string = 'en'): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      formData.append('model', 'whisper-1');
      formData.append('language', language); // Use user's preferred language
      formData.append('response_format', 'json');

      const response = await fetch(this.transcriptionApiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Whisper API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      return data.text || '';
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw error;
    }
  }

  /**
   * Convert text to speech using OpenAI TTS API
   * @param text - Text to convert to speech
   * @param voice - Voice to use (alloy, echo, fable, onyx, nova, shimmer)
   * @returns Audio blob
   */
  async textToSpeech(
    text: string,
    voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer' = 'nova'
  ): Promise<Blob> {
    try {
      const response = await fetch(this.ttsApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: voice,
          response_format: 'mp3',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`TTS API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error converting text to speech:', error);
      throw error;
    }
  }

  /**
   * Play audio blob
   * @param audioBlob - Audio blob to play
   * @returns Promise that resolves when audio finishes playing
   */
  async playAudio(audioBlob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };

      audio.onerror = (error) => {
        URL.revokeObjectURL(audioUrl);
        reject(error);
      };

      audio.play().catch(reject);
    });
  }
}

export const openAIService = new OpenAIService();
