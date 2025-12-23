/**
 * TTS (Text-to-Speech) Service Factory
 * Provides text-to-speech functionality using different providers
 */

export type TTSProvider = 'azure' | 'elevenlabs' | 'playht' | 'polly' | 'coqui';

export interface TTSService {
  speak(text: string): Promise<void>;
  stop(): void;
  isSupported(): boolean;
}

/**
 * Azure Neural TTS Service
 */
class AzureTTSService implements TTSService {
  private apiKey: string;
  private region: string;
  private audio: HTMLAudioElement | null = null;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_AZURE_SPEECH_KEY || '';
    this.region = process.env.NEXT_PUBLIC_AZURE_SPEECH_REGION || 'eastus';
  }

  async speak(text: string): Promise<void> {
    if (!this.apiKey) {
      throw new Error('Azure Speech API key not configured');
    }

    const url = `https://${this.region}.tts.speech.microsoft.com/cognitiveservices/v1`;

    const ssml = `
      <speak version='1.0' xml:lang='en-US'>
        <voice xml:lang='en-US' name='en-US-JennyNeural'>
          ${text}
        </voice>
      </speak>
    `;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': this.apiKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
      },
      body: ssml,
    });

    if (!response.ok) {
      throw new Error('Azure TTS failed');
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    return new Promise((resolve, reject) => {
      this.audio = new Audio(audioUrl);
      this.audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      this.audio.onerror = reject;
      this.audio.play();
    });
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  isSupported(): boolean {
    return !!this.apiKey;
  }
}

/**
 * ElevenLabs TTS Service
 */
class ElevenLabsTTSService implements TTSService {
  private apiKey: string;
  private audio: HTMLAudioElement | null = null;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || '';
  }

  async speak(text: string): Promise<void> {
    if (!this.apiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    const voiceId = 'EXAVITQu4vr4xnSDxMaL'; // Default voice
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      throw new Error('ElevenLabs TTS failed');
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    return new Promise((resolve, reject) => {
      this.audio = new Audio(audioUrl);
      this.audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      this.audio.onerror = reject;
      this.audio.play();
    });
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  isSupported(): boolean {
    return !!this.apiKey;
  }
}

/**
 * PlayHT TTS Service
 */
class PlayHTTTSService implements TTSService {
  private apiKey: string;
  private userId: string;
  private audio: HTMLAudioElement | null = null;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_PLAYHT_API_KEY || '';
    this.userId = process.env.NEXT_PUBLIC_PLAYHT_USER_ID || '';
  }

  async speak(text: string): Promise<void> {
    if (!this.apiKey || !this.userId) {
      throw new Error('PlayHT API credentials not configured');
    }

    const response = await fetch('https://api.play.ht/api/v2/tts', {
      method: 'POST',
      headers: {
        'X-USER-ID': this.userId,
        AUTHORIZATION: this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voice: 'en-US-JennyNeural',
        output_format: 'mp3',
      }),
    });

    if (!response.ok) {
      throw new Error('PlayHT TTS failed');
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    return new Promise((resolve, reject) => {
      this.audio = new Audio(audioUrl);
      this.audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      this.audio.onerror = reject;
      this.audio.play();
    });
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  isSupported(): boolean {
    return !!this.apiKey && !!this.userId;
  }
}

/**
 * Amazon Polly TTS Service
 */
class PollyTTSService implements TTSService {
  private audio: HTMLAudioElement | null = null;

  async speak(): Promise<void> {
    // Amazon Polly requires AWS SDK
    console.warn('Amazon Polly TTS not fully implemented yet');
    throw new Error('Amazon Polly requires AWS SDK configuration');
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  isSupported(): boolean {
    return false; // Set to true when AWS SDK is configured
  }
}

/**
 * Coqui TTS Service
 */
class CoquiTTSService implements TTSService {
  private audio: HTMLAudioElement | null = null;

  async speak(): Promise<void> {
    // Coqui TTS requires backend service
    console.warn('Coqui TTS not fully implemented yet');
    throw new Error('Coqui TTS requires backend service');
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  isSupported(): boolean {
    return false; // Set to true when Coqui backend is configured
  }
}

/**
 * Browser Built-in TTS Service (Fallback)
 */
class BrowserTTSService implements TTSService {
  private utterance: SpeechSynthesisUtterance | null = null;

  async speak(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.speechSynthesis) {
        reject(new Error('Speech Synthesis not supported'));
        return;
      }

      this.utterance = new SpeechSynthesisUtterance(text);
      this.utterance.lang = 'en-US';
      this.utterance.rate = 1.0;
      this.utterance.pitch = 1.0;

      this.utterance.onend = () => resolve();
      this.utterance.onerror = (event) => reject(event);

      window.speechSynthesis.speak(this.utterance);
    });
  }

  stop(): void {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && !!window.speechSynthesis;
  }
}

/**
 * TTS Service Factory
 * Creates the appropriate TTS service based on provider
 */
export class TTSServiceFactory {
  private static services: Map<TTSProvider | 'browser', TTSService> = new Map<
    TTSProvider | 'browser',
    TTSService
  >([
    ['azure', new AzureTTSService()],
    ['elevenlabs', new ElevenLabsTTSService()],
    ['playht', new PlayHTTTSService()],
    ['polly', new PollyTTSService()],
    ['coqui', new CoquiTTSService()],
    ['browser', new BrowserTTSService()],
  ]);

  /**
   * Get TTS service for the specified provider
   */
  static getService(provider: TTSProvider): TTSService {
    const service = this.services.get(provider);
    if (!service || !service.isSupported()) {
      // Fallback to browser TTS
      console.warn(`TTS provider ${provider} not available, falling back to browser TTS`);
      return this.services.get('browser')!;
    }
    return service;
  }

  /**
   * Check if provider is supported and configured
   */
  static isProviderSupported(provider: TTSProvider): boolean {
    const service = this.services.get(provider);
    return service?.isSupported() || false;
  }

  /**
   * Get first supported provider from list
   */
  static getFirstSupportedProvider(
    providers: (TTSProvider | 'browser')[]
  ): TTSProvider | 'browser' | null {
    for (const provider of providers) {
      if (this.isProviderSupported(provider as TTSProvider)) {
        return provider as TTSProvider;
      }
    }
    // Always fallback to browser
    return 'browser';
  }
}

// Export singleton instance
export const ttsService = TTSServiceFactory;
