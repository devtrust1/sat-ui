/**
 * ASR (Automatic Speech Recognition) Service Factory
 * Provides speech-to-text functionality using different providers
 */

export type ASRProvider = 'whisper' | 'google' | 'azure' | 'deepgram' | 'assembly' | 'vosk';

export interface ASRService {
  transcribe(audioBlob: Blob): Promise<string>;
  isSupported(): boolean;
}

/**
 * Whisper (OpenAI) ASR Service
 */
class WhisperASRService implements ASRService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    const formData = new FormData();
    formData.append('file', audioBlob, 'audio.webm');
    formData.append('model', 'whisper-1');
    formData.append('language', 'en');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Whisper transcription failed');
    }

    const data = await response.json();
    return data.text || '';
  }

  isSupported(): boolean {
    return !!this.apiKey;
  }
}

/**
 * Google Speech-to-Text Service (Browser API)
 */
class GoogleASRService implements ASRService {
  async transcribe(): Promise<string> {
    // Use browser's built-in Speech Recognition (Web Speech API - Google)
    return new Promise((resolve, reject) => {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        reject(new Error('Speech Recognition not supported'));
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        resolve(transcript);
      };

      recognition.onerror = (event: any) => {
        reject(new Error(event.error));
      };

      // For audio blob, we'd need to play it through an audio element
      // For now, this starts fresh recording
      recognition.start();
    });
  }

  isSupported(): boolean {
    return !!(
      typeof window !== 'undefined' &&
      ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    );
  }
}

/**
 * Azure Speech Service
 */
class AzureASRService implements ASRService {
  async transcribe(): Promise<string> {
    // Placeholder for Azure Speech SDK integration
    // You would need to install @microsoft/cognitiveservices-speech-sdk
    console.warn('Azure ASR not fully implemented yet');
    throw new Error('Azure ASR requires Azure Speech SDK configuration');
  }

  isSupported(): boolean {
    return false; // Set to true when Azure SDK is configured
  }
}

/**
 * Deepgram Speech Recognition
 */
class DeepgramASRService implements ASRService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY || '';
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Deepgram API key not configured');
    }

    const response = await fetch('https://api.deepgram.com/v1/listen', {
      method: 'POST',
      headers: {
        Authorization: `Token ${this.apiKey}`,
        'Content-Type': 'audio/*',
      },
      body: audioBlob,
    });

    if (!response.ok) {
      throw new Error('Deepgram transcription failed');
    }

    const data = await response.json();
    return data.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
  }

  isSupported(): boolean {
    return !!this.apiKey;
  }
}

/**
 * AssemblyAI Speech Recognition
 */
class AssemblyASRService implements ASRService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY || '';
  }

  async transcribe(): Promise<string> {
    if (!this.apiKey) {
      throw new Error('AssemblyAI API key not configured');
    }

    // AssemblyAI requires uploading the file first, then transcribing
    // This is a simplified version
    throw new Error('AssemblyAI requires full implementation');
  }

  isSupported(): boolean {
    return !!this.apiKey;
  }
}

/**
 * Vosk (on-device) Speech Recognition
 */
class VoskASRService implements ASRService {
  async transcribe(_audioBlob: Blob): Promise<string> {
    // Vosk requires vosk-browser package
    console.warn('Vosk ASR not fully implemented yet');
    throw new Error('Vosk requires vosk-browser package');
  }

  isSupported(): boolean {
    return false; // Set to true when Vosk is configured
  }
}

/**
 * ASR Service Factory
 * Creates the appropriate ASR service based on provider
 */
export class ASRServiceFactory {
  private static services: Map<ASRProvider, ASRService> = new Map([
    ['whisper', new WhisperASRService()],
    ['google', new GoogleASRService()],
    ['azure', new AzureASRService()],
    ['deepgram', new DeepgramASRService()],
    ['assembly', new AssemblyASRService()],
    ['vosk', new VoskASRService()],
  ]);

  /**
   * Get ASR service for the specified provider
   */
  static getService(provider: ASRProvider): ASRService {
    const service = this.services.get(provider);
    if (!service) {
      // Fallback to Google (browser default)
      console.warn(`ASR provider ${provider} not found, falling back to Google`);
      return this.services.get('google')!;
    }
    return service;
  }

  /**
   * Check if provider is supported and configured
   */
  static isProviderSupported(provider: ASRProvider): boolean {
    const service = this.services.get(provider);
    return service?.isSupported() || false;
  }

  /**
   * Get first supported provider from list
   */
  static getFirstSupportedProvider(providers: ASRProvider[]): ASRProvider | null {
    for (const provider of providers) {
      if (this.isProviderSupported(provider)) {
        return provider;
      }
    }
    return null;
  }
}

// Export singleton instance
export const asrService = ASRServiceFactory;
