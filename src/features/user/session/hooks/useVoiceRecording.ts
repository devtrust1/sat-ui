import { useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { useUserDataStore } from '@/features/user/store/userDataStore';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';

interface UseVoiceRecordingProps {
  onTranscriptChange?: (transcript: string) => void;
  onRecordingComplete?: (transcript: string) => void;
}

// Primary language codes with fallback support
const languageCodeMap: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  hi: 'hi-IN',
  zh: 'zh-CN',
};

export const useVoiceRecording = ({
  onTranscriptChange,
  onRecordingComplete,
}: UseVoiceRecordingProps = {}) => {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    // isMicrophoneAvailable and recognition are not available in the hook return
  } = useSpeechRecognition();

  const { userData } = useUserDataStore();
  const settings = userData?.settings;
  const { currentLocale } = useLocalizedNavigation();

  // Create our own ref to track recognition instance
  const recognitionRef = useRef<any>(null);

  const getSpeechLanguage = () => {
    const userLang = settings?.language || currentLocale || 'en';
    const speechLang = languageCodeMap[userLang] || 'en-US';
    return speechLang;
  };

  // const getSpeechLanguageFallbacks = (userLang: string): string[] => {
  //   return languageFallbacks[userLang] || [languageCodeMap[userLang] || 'en-US'];
  // };

  // Enhanced browser support check
  const checkBrowserSupport = () => {
    const browserInfo = {
      userAgent: navigator.userAgent,
      isChrome: /chrome|chromium/i.test(navigator.userAgent),
      isFirefox: /firefox|fxios/i.test(navigator.userAgent),
      isSafari:
        /safari/i.test(navigator.userAgent) && !/chrome|chromium/i.test(navigator.userAgent),
      isEdge: /edg/i.test(navigator.userAgent),
    };
    return browserInfo;
  };

  // Check microphone availability
  const checkMicrophoneAvailability = async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop all tracks to release the microphone
      stream.getTracks().forEach((track) => track.stop());
      return true;
    } catch (error) {
      console.error('🎤 Microphone not available or permission denied:', error);
      return false;
    }
  };

  // Test language support
  const testLanguageSupport = async (language: string) => {
    try {
      // Access the global SpeechRecognition object
      const SpeechRecognitionAPI =
        window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognitionAPI) {
        const testRecognition = new SpeechRecognitionAPI();
        testRecognition.lang = language;
        testRecognition.continuous = false;
        testRecognition.interimResults = false;

        // Store for later use
        recognitionRef.current = testRecognition;

        return true;
      } else {
        console.warn('❌ SpeechRecognition API not available in window object');
        return false;
      }
    } catch (error) {
      console.error(`❌ Language ${language} test failed:`, error);
      return false;
    }
  };

  useEffect(() => {
    if (transcript) {
      if (onTranscriptChange) {
        onTranscriptChange(transcript);
      }
    }
  }, [transcript, onTranscriptChange]);

  useEffect(() => {
    if (!listening && transcript && onRecordingComplete) {
      onRecordingComplete(transcript);
    }
  }, [listening, transcript, onRecordingComplete]);

  // Setup recognition event listeners for debugging
  useEffect(() => {
    // Try to access the recognition instance through the library's internal methods
    // This is a bit hacky but helps with debugging
    const setupDebugListeners = () => {
      const SpeechRecognitionAPI =
        window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognitionAPI) {
        const debugRecognition = new SpeechRecognitionAPI();

        debugRecognition.onstart = () => {
          console.log('🎤 Speech recognition STARTED (Debug)');
        };

        debugRecognition.onend = () => {
          console.log('🛑 Speech recognition ENDED (Debug)');
        };

        debugRecognition.onerror = (event: any) => {
          console.error('❌ Speech recognition ERROR (Debug):', {
            error: event.error,
            message: event.message,
          });
        };

        recognitionRef.current = debugRecognition;
      }
    };

    setupDebugListeners();
  }, []);

  const startRecording = async () => {
    try {
      // Check basic support
      if (!browserSupportsSpeechRecognition) {
        console.error('❌ Speech recognition not supported in this browser');
        console.groupEnd();
        return;
      }

      // Check microphone availability
      const isMicAvailable = await checkMicrophoneAvailability();
      if (!isMicAvailable) {
        console.error('❌ Microphone not available or permission denied');
        console.groupEnd();
        return;
      }

      // Check browser details
      const browserInfo = checkBrowserSupport();

      resetTranscript();

      const userLang = settings?.language || currentLocale || 'en';
      const speechLang = getSpeechLanguage();

      // Test language support
      const languageSupported = await testLanguageSupport(speechLang);
      if (!languageSupported) {
        console.warn(`⚠️ Language ${speechLang} might not be supported`);
      }

      // Browser-specific warnings and tips
      if ((userLang === 'es' || userLang === 'zh') && browserInfo.isFirefox) {
        console.warn(
          `⚠️ ${userLang === 'es' ? 'Spanish' : 'Chinese'} may have limited support in Firefox. Consider using Chrome for better accuracy.`
        );
      }

      if (userLang === 'zh' && browserInfo.isSafari) {
        console.warn(
          '⚠️ Chinese may have limited support in Safari. Consider using Chrome for better accuracy.'
        );
      }

      if (userLang === 'zh') {
        console.info(
          '💡 Tip: For Chinese, speak clearly and ensure your system language matches the speech language for better recognition.'
        );
      }

      if (userLang === 'es') {
        console.info(
          '💡 Tip: For Spanish, the system will try multiple regional variants for better recognition.'
        );
      }

      // Start listening with the primary language
      await SpeechRecognition.startListening({
        continuous: true,
        language: speechLang,
      });

      console.groupEnd();
    } catch (error) {
      console.error('❌ Error starting recording:', error);
      console.groupEnd();
      throw error;
    }
  };

  const stopRecording = () => {
    try {
      // Use abortListening to immediately stop (more forceful than stopListening)
      SpeechRecognition.abortListening();
    } catch (error) {
      console.error('❌ Error stopping recording:', error);
      // Fallback to stopListening if abort fails
      try {
        SpeechRecognition.stopListening();
      } catch (fallbackError) {
        console.error('❌ Fallback stop also failed:', fallbackError);
      }
    }
  };

  const toggleRecording = async () => {
    if (listening) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  // Get detailed support information
  const getSupportDetails = async () => {
    const speechLang = getSpeechLanguage();
    const browserInfo = checkBrowserSupport();
    const isMicAvailable = await checkMicrophoneAvailability();

    return {
      language: {
        input: settings?.language || currentLocale,
        mapped: speechLang,
      },
      browser: browserInfo,
      support: {
        basic: browserSupportsSpeechRecognition,
        microphone: isMicAvailable,
        recording: listening,
      },
      transcript: {
        current: transcript,
        length: transcript?.length || 0,
      },
      state: {
        isRecording: listening,
        hasTranscript: !!transcript,
      },
    };
  };

  return {
    transcript,
    isRecording: listening,
    isSupported: browserSupportsSpeechRecognition,
    startRecording,
    stopRecording,
    toggleRecording,
    resetTranscript,
    getSupportDetails,
  };
};
